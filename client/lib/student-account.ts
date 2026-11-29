import { callSupabaseRpc, isSupabaseConfigured } from "./supabase-admin";

export interface SavedCareerGoalStatus {
  professionId: string;
  professionName: string;
  stageId: string;
  stageName: string;
  streamOrCourse: string;
  lastExamMarks?: string;
  updatedAt: string;
}

export interface StudentProfile {
  studentId?: string;
  name: string;
  email: string;
  phone: string;
  preferredCities: string[];
  stream: string;
  educationLevel: string;
  marksPercentage?: number;
  alertOnPlacementVerified: boolean;
  alertOnAuditCompleted: boolean;
  alertOnNewInstitutesInArea: boolean;
  savedInstituteIds: string[];
  targetProfessions?: string[];
  careerGoalStatus?: SavedCareerGoalStatus;
  interestQuizAnswers?: Record<string, string>;
  interestQuizCustom?: string;
  completedOnboardingQuiz?: boolean;
}

export const EMPTY_STUDENT_PROFILE: StudentProfile = {
  studentId: "",
  name: "",
  email: "",
  phone: "",
  preferredCities: [],
  stream: "",
  educationLevel: "",
  marksPercentage: undefined,
  alertOnPlacementVerified: true,
  alertOnAuditCompleted: true,
  alertOnNewInstitutesInArea: true,
  savedInstituteIds: [],
  targetProfessions: [],
  interestQuizAnswers: {},
  interestQuizCustom: "",
  completedOnboardingQuiz: false,
};

const ACTIVE_STUDENT_KEY = "careermap_student_account";
const LOCAL_DIRECTORY_KEY = "careermap_student_directory_fallback_v1";
const PENDING_GOAL_KEY = "careermap_pending_goal_status_v1";

interface LocalDirectoryEntry {
  studentId: string;
  passwordHash: string;
  profile: StudentProfile;
}

function simpleLocalHash(password: string): string {
  // Used only when Supabase student_accounts RPC has not been provisioned yet
  let hash = 2166136261;
  for (let i = 0; i < password.length; i++) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `loc_${(hash >>> 0).toString(16)}`;
}

function readLocalDirectory(): LocalDirectoryEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_DIRECTORY_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function writeLocalDirectory(entries: LocalDirectoryEntry[]) {
  try {
    localStorage.setItem(LOCAL_DIRECTORY_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadActiveStudentProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(ACTIVE_STUDENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || (!parsed.name && !parsed.email && !parsed.studentId)) return null;
    return {
      ...EMPTY_STUDENT_PROFILE,
      ...parsed,
      preferredCities: Array.isArray(parsed.preferredCities) ? parsed.preferredCities : [],
      savedInstituteIds: Array.isArray(parsed.savedInstituteIds) ? parsed.savedInstituteIds : [],
      targetProfessions: Array.isArray(parsed.targetProfessions) ? parsed.targetProfessions : [],
    };
  } catch {
    return null;
  }
}

export function setActiveStudentProfile(profile: StudentProfile | null) {
  try {
    if (!profile) {
      localStorage.removeItem(ACTIVE_STUDENT_KEY);
    } else {
      localStorage.setItem(ACTIVE_STUDENT_KEY, JSON.stringify(profile));
    }
    window.dispatchEvent(new CustomEvent("student-account-updated", { detail: profile }));
  } catch {
    // ignore
  }
}

export function setPendingGoalSaveDraft(draft: Partial<StudentProfile> | null) {
  try {
    if (!draft) sessionStorage.removeItem(PENDING_GOAL_KEY);
    else sessionStorage.setItem(PENDING_GOAL_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function consumePendingGoalSaveDraft(): Partial<StudentProfile> | null {
  try {
    const raw = sessionStorage.getItem(PENDING_GOAL_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_GOAL_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function mergeStudentDraft(base: StudentProfile, draft?: Partial<StudentProfile> | null): StudentProfile {
  if (!draft) return base;
  const mergedProfessions = Array.from(
    new Set([...(base.targetProfessions || []), ...(draft.targetProfessions || [])].filter(Boolean))
  );
  return {
    ...base,
    name: base.name || draft.name || "",
    email: base.email || draft.email || "",
    phone: base.phone || draft.phone || "",
    educationLevel: draft.educationLevel || base.educationLevel || "",
    stream: draft.stream || base.stream || "",
    marksPercentage:
      draft.marksPercentage !== undefined ? draft.marksPercentage : base.marksPercentage,
    careerGoalStatus: draft.careerGoalStatus || base.careerGoalStatus,
    targetProfessions: mergedProfessions,
  };
}

export async function registerStudentAccount(
  studentId: string,
  password: string,
  initialProfile: StudentProfile
): Promise<{ success: boolean; message: string; profile?: StudentProfile; cloudSynced?: boolean }> {
  const cleanId = studentId.trim();
  const cleanPass = password.trim();
  if (cleanId.length < 3) {
    return { success: false, message: "Student ID / Email must be at least 3 characters." };
  }
  if (cleanPass.length < 6) {
    return { success: false, message: "Password must be at least 6 characters long." };
  }

  const profileToSave: StudentProfile = {
    ...EMPTY_STUDENT_PROFILE,
    ...initialProfile,
    studentId: cleanId,
  };

  let cloudSynced = false;
  if (isSupabaseConfigured()) {
    try {
      const res = await callSupabaseRpc<any>("register_student_account", {
        p_student_id: cleanId,
        p_password: cleanPass,
        p_profile: profileToSave,
      });
      if (res && res.success) {
        const syncedProfile = { ...EMPTY_STUDENT_PROFILE, ...(res.profile || profileToSave), studentId: cleanId };
        setActiveStudentProfile(syncedProfile);
        return { success: true, message: res.message || "Registered in cloud!", profile: syncedProfile, cloudSynced: true };
      }
      if (res && res.success === false) {
        return { success: false, message: res.message || "Registration failed." };
      }
    } catch (err: any) {
      // If SQL migration hasn't run yet (404 PGRST202), fall through to local registry
      console.warn("Supabase student register fallback:", err?.message);
    }
  }

  // Fallback local registry
  const dir = readLocalDirectory();
  if (dir.some((u) => u.studentId.toLowerCase() === cleanId.toLowerCase())) {
    return { success: false, message: `Student ID '${cleanId}' is already registered on this device.` };
  }
  dir.push({ studentId: cleanId, passwordHash: simpleLocalHash(cleanPass), profile: profileToSave });
  writeLocalDirectory(dir);
  setActiveStudentProfile(profileToSave);
  return {
    success: true,
    message: cloudSynced ? "Account created and synced!" : "Student account created cleanly.",
    profile: profileToSave,
    cloudSynced: false,
  };
}

export async function loginStudentAccount(
  studentId: string,
  password: string,
  pendingDraft?: Partial<StudentProfile> | null
): Promise<{ success: boolean; message: string; profile?: StudentProfile; cloudSynced?: boolean }> {
  const cleanId = studentId.trim();
  const cleanPass = password.trim();
  if (!cleanId || !cleanPass) {
    return { success: false, message: "Please enter both Student ID / Email and Password." };
  }

  if (isSupabaseConfigured()) {
    try {
      const res = await callSupabaseRpc<any>("login_student_account", {
        p_student_id: cleanId,
        p_password: cleanPass,
      });
      if (res && res.success) {
        let finalProfile: StudentProfile = {
          ...EMPTY_STUDENT_PROFILE,
          ...(res.profile || {}),
          studentId: res.studentId || cleanId,
        };
        if (pendingDraft) {
          finalProfile = mergeStudentDraft(finalProfile, pendingDraft);
          await saveStudentProfile(finalProfile);
        } else {
          setActiveStudentProfile(finalProfile);
        }
        return { success: true, message: "Signed in from cloud!", profile: finalProfile, cloudSynced: true };
      }
      if (res && res.success === false) {
        // Also check local directory in case account was created offline before SQL run
        const dir = readLocalDirectory();
        const localHit = dir.find(
          (u) =>
            (u.studentId.toLowerCase() === cleanId.toLowerCase() ||
              (u.profile.email || "").toLowerCase() === cleanId.toLowerCase()) &&
            u.passwordHash === simpleLocalHash(cleanPass)
        );
        if (!localHit) {
          return { success: false, message: res.message || "Invalid Student ID or Password." };
        }
      }
    } catch (err: any) {
      console.warn("Supabase student login fallback:", err?.message);
    }
  }

  const dir = readLocalDirectory();
  const hit = dir.find(
    (u) =>
      u.studentId.toLowerCase() === cleanId.toLowerCase() ||
      (u.profile.email || "").toLowerCase() === cleanId.toLowerCase()
  );
  if (!hit) {
    return { success: false, message: `No student account found for '${cleanId}'. Create a new account first.` };
  }
  if (hit.passwordHash !== simpleLocalHash(cleanPass)) {
    return { success: false, message: "Incorrect password. Please try again." };
  }

  let finalProfile: StudentProfile = { ...EMPTY_STUDENT_PROFILE, ...hit.profile };
  if (pendingDraft) {
    finalProfile = mergeStudentDraft(finalProfile, pendingDraft);
    await saveStudentProfile(finalProfile);
  } else {
    setActiveStudentProfile(finalProfile);
  }
  return { success: true, message: "Signed in successfully.", profile: finalProfile, cloudSynced: false };
}

export async function saveStudentProfile(profile: StudentProfile): Promise<StudentProfile> {
  const normalized: StudentProfile = {
    ...EMPTY_STUDENT_PROFILE,
    ...profile,
    preferredCities: Array.isArray(profile.preferredCities) ? profile.preferredCities : [],
    savedInstituteIds: Array.isArray(profile.savedInstituteIds) ? profile.savedInstituteIds : [],
    targetProfessions: Array.isArray(profile.targetProfessions) ? profile.targetProfessions : [],
  };

  setActiveStudentProfile(normalized);

  // Sync local directory fallback if present
  if (normalized.studentId) {
    const dir = readLocalDirectory();
    const idx = dir.findIndex((u) => u.studentId.toLowerCase() === normalized.studentId!.toLowerCase());
    if (idx !== -1) {
      dir[idx].profile = normalized;
      writeLocalDirectory(dir);
    }
  }

  // Sync to Supabase if configured & studentId is set
  if (isSupabaseConfigured() && normalized.studentId) {
    try {
      await callSupabaseRpc("update_student_profile_rpc", {
        p_student_id: normalized.studentId,
        p_profile: normalized,
      });
    } catch (err: any) {
      console.warn("Supabase student profile sync skipped:", err?.message);
    }
  }

  return normalized;
}
