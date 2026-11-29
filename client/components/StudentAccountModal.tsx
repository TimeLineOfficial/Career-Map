import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Bell,
  Bookmark,
  CheckCircle2,
  Trash2,
  Lock,
  Sparkles,
  X,
  Search,
  Plus,
  LogIn,
  LogOut,
  UserPlus,
  KeyRound,
  AlertCircle,
  Target,
} from "lucide-react";
import { loadInstitutes, Institute } from "@/lib/institutes-dataset";
import { useNavigate } from "react-router-dom";
import {
  StudentProfile,
  EMPTY_STUDENT_PROFILE,
  loadActiveStudentProfile,
  setActiveStudentProfile,
  saveStudentProfile,
  registerStudentAccount,
  loginStudentAccount,
  consumePendingGoalSaveDraft,
  mergeStudentDraft,
} from "@/lib/student-account";

export type { StudentProfile };

interface StudentAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectInstitute?: (institute: Institute) => void;
}

const ALL_INDIAN_CITIES = [
  "Delhi NCR",
  "New Delhi",
  "Noida",
  "Greater Noida",
  "Ghaziabad",
  "Faridabad",
  "Gurgaon / Gurugram",
  "Lucknow",
  "Kanpur",
  "Varanasi",
  "Prayagraj",
  "Mirzapur",
  "Agra",
  "Gorakhpur",
  "Meerut",
  "Bareilly",
  "Aligarh",
  "Mumbai",
  "Pune",
  "Nagpur",
  "Nashik",
  "Bangalore / Bengaluru",
  "Hyderabad",
  "Chennai",
  "Coimbatore",
  "Kolkata",
  "Jaipur",
  "Kota",
  "Jodhpur",
  "Udaipur",
  "Chandigarh",
  "Dehradun",
  "Roorkee",
  "Patna",
  "Gaya",
  "Bhopal",
  "Indore",
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Bhubaneswar",
  "Cuttack",
  "Ranchi",
  "Jamshedpur",
  "Dhanbad",
  "Guwahati",
  "Silchar",
  "Kochi",
  "Kozhikode",
  "Thiruvananthapuram",
  "Visakhapatnam",
  "Jammu",
  "Srinagar",
  "Panaji / Goa",
  "Abroad (USA, UK, Canada, Singapore, Germany, Australia)",
];

const STAGES_LIST = [
  "Class 8th–9th (Foundation)",
  "Class 10 Passed (Matriculation)",
  "Class 11th (Stream Selected)",
  "Class 12th Passed (Intermediate)",
  "Undergraduate Student",
  "Postgraduate Student",
  "ITI / Polytechnic",
  "PhD / Research",
  "Working Professional",
];

const STREAM_OPTIONS = [
  "Engineering / Technology",
  "Medical / Healthcare",
  "Commerce / Management",
  "Arts / Humanities",
  "Polytechnic / Vocational",
  "Law / Civil Services",
];

const CAREER_QUIZ_QUESTIONS = [
  {
    id: "q_work_type",
    question: "1. What kind of work excites you most?",
    options: [
      { id: "tech", label: "Coding, AI, engineering & building systems", stream: "Engineering / Technology" },
      { id: "medical", label: "Helping patients, biology & healthcare", stream: "Medical / Healthcare" },
      { id: "commerce", label: "Business, finance, CA & entrepreneurship", stream: "Commerce / Management" },
      { id: "govt", label: "IAS, IPS, Judiciary, Law & Civil Services", stream: "Law / Civil Services" },
      { id: "creative", label: "Design, UI/UX, media & creative storytelling", stream: "Arts / Humanities" },
      { id: "other", label: "Other (Write my own interest)", stream: "" },
    ],
  },
  {
    id: "q_subject_ease",
    question: "2. Which activity or subject feels most natural to you?",
    options: [
      { id: "maths", label: "Maths, logic puzzles & tech problem solving", stream: "Engineering / Technology" },
      { id: "science", label: "Biology, chemistry labs & health sciences", stream: "Medical / Healthcare" },
      { id: "accounts", label: "Numbers, markets, economics & management", stream: "Commerce / Management" },
      { id: "gk", label: "Civics, debate, current affairs & leadership", stream: "Law / Civil Services" },
      { id: "arts", label: "Drawing, writing, languages or teaching", stream: "Arts / Humanities" },
      { id: "other", label: "Other (Write my own strength)", stream: "" },
    ],
  },
  {
    id: "q_workplace",
    question: "3. Where do you picture yourself working?",
    options: [
      { id: "it_corp", label: "Modern tech company / R&D innovation team", stream: "Engineering / Technology" },
      { id: "hospital", label: "Hospital, clinic, biotech lab or pharma R&D", stream: "Medical / Healthcare" },
      { id: "startup", label: "Corporate boardroom, bank or my own startup", stream: "Commerce / Management" },
      { id: "public", label: "Government office, Courtroom or Defense unit", stream: "Law / Civil Services" },
      { id: "studio", label: "Design studio, university or media house", stream: "Arts / Humanities" },
      { id: "other", label: "Other (Describe your ideal workplace)", stream: "" },
    ],
  },
  {
    id: "q_priority",
    question: "4. What matters most for your career future?",
    options: [
      { id: "package", label: "High starting salary & global tech mobility", stream: "Engineering / Technology" },
      { id: "impact", label: "Saving lives & respected clinical practice", stream: "Medical / Healthcare" },
      { id: "wealth", label: "Financial independence, trading or venture growth", stream: "Commerce / Management" },
      { id: "authority", label: "Public authority, security & nation building", stream: "Law / Civil Services" },
      { id: "freedom", label: "Creative freedom & flexible career expression", stream: "Arts / Humanities" },
      { id: "other", label: "Other (Specify your priority)", stream: "" },
    ],
  },
];

function inferQuizSummary(answers: Record<string, string>): { recommendedStream: string; summaryText: string } | null {
  const counts: Record<string, number> = {};
  CAREER_QUIZ_QUESTIONS.forEach((q) => {
    const picked = answers[q.id];
    const opt = q.options.find((o) => o.id === picked);
    if (opt && opt.stream) {
      counts[opt.stream] = (counts[opt.stream] || 0) + 1;
    }
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return null;
  const topStream = sorted[0][0];
  return {
    recommendedStream: topStream,
    summaryText: `Best aligned stream from your quiz choices: ${topStream}`,
  };
}

const REMEMBER_ID_KEY = "careermap_remember_student_id";

export default function StudentAccountModal({
  isOpen,
  onClose,
  onSelectInstitute,
}: StudentAccountModalProps) {
  const navigate = useNavigate();

  const [isSignedIn, setIsSignedIn] = useState<boolean>(() => Boolean(loadActiveStudentProfile()));
  const [profile, setProfile] = useState<StudentProfile>(() => loadActiveStudentProfile() || EMPTY_STUDENT_PROFILE);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authId, setAuthId] = useState<string>(() => {
    try {
      return localStorage.getItem(REMEMBER_ID_KEY) || "";
    } catch {
      return "";
    }
  });
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [rememberId, setRememberId] = useState(true);
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [pendingDraftBanner, setPendingDraftBanner] = useState<Partial<StudentProfile> | null>(null);

  const [activeTab, setActiveTab] = useState<"profile" | "quiz" | "alerts" | "saved">("profile");
  const [justRegistered, setJustRegistered] = useState(false);
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState("");

  const [allInstitutes] = useState<Institute[]>(() => loadInstitutes());

  // Refresh state whenever modal opens or student-account-updated fires
  useEffect(() => {
    if (isOpen) {
      const active = loadActiveStudentProfile();
      const draft = consumePendingGoalSaveDraft();
      setAuthError("");
      if (active) {
        setIsSignedIn(true);
        if (draft) {
          const merged = mergeStudentDraft(active, draft);
          setProfile(merged);
          saveStudentProfile(merged);
          setIsSavedSuccess(true);
          setTimeout(() => setIsSavedSuccess(false), 3500);
        } else {
          setProfile(active);
        }
        setPendingDraftBanner(null);
      } else {
        setIsSignedIn(false);
        setPendingDraftBanner(draft);
        if (draft) {
          setProfile(mergeStudentDraft(EMPTY_STUDENT_PROFILE, draft));
          if (draft.name) setAuthName(draft.name);
        } else {
          setProfile(EMPTY_STUDENT_PROFILE);
        }
      }
    }
  }, [isOpen]);

  const savedInstitutes = allInstitutes.filter((inst) =>
    (profile.savedInstituteIds || []).includes(inst.id)
  );

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);

    try {
      if (rememberId && authId.trim()) {
        localStorage.setItem(REMEMBER_ID_KEY, authId.trim());
      } else if (!rememberId) {
        localStorage.removeItem(REMEMBER_ID_KEY);
      }

      if (authMode === "login") {
        const res = await loginStudentAccount(authId, authPassword, pendingDraftBanner);
        if (res.success && res.profile) {
          setProfile(res.profile);
          setIsSignedIn(true);
          setPendingDraftBanner(null);
          setAuthPassword("");
          setIsSavedSuccess(true);
          setTimeout(() => setIsSavedSuccess(false), 3500);
        } else {
          setAuthError(res.message);
        }
      } else {
        // Register new empty-by-default profile (only merging pending career status if student just filled CareerByGoal!)
        const initial: StudentProfile = mergeStudentDraft(
          {
            ...EMPTY_STUDENT_PROFILE,
            studentId: authId.trim(),
            name: authName.trim() || profile.name.trim(),
            email: authId.includes("@") ? authId.trim() : profile.email.trim(),
          },
          pendingDraftBanner
        );

        const res = await registerStudentAccount(authId, authPassword, initial);
        if (res.success && res.profile) {
          setProfile(res.profile);
          setIsSignedIn(true);
          setPendingDraftBanner(null);
          setAuthPassword("");
          setJustRegistered(true);
          setActiveTab("profile");
          setIsSavedSuccess(true);
          setTimeout(() => setIsSavedSuccess(false), 3500);
        } else {
          setAuthError(res.message);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = () => {
    setActiveStudentProfile(null);
    setIsSignedIn(false);
    setProfile(EMPTY_STUDENT_PROFILE);
    setAuthPassword("");
    setAuthMode("login");
  };

  const toggleCity = (city: string) => {
    setProfile((prev) => {
      const current = prev.preferredCities || [];
      const updated = current.includes(city)
        ? current.filter((c) => c !== city)
        : [...current, city];
      return { ...prev, preferredCities: updated };
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await saveStudentProfile(profile);
    setProfile(updated);
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  const handleRemoveSaved = async (instId: string) => {
    const updatedIds = (profile.savedInstituteIds || []).filter((id) => id !== instId);
    const updated = await saveStudentProfile({ ...profile, savedInstituteIds: updatedIds });
    setProfile(updated);
  };

  const filteredCitySuggestions = ALL_INDIAN_CITIES.filter(
    (c) =>
      c.toLowerCase().includes(citySearchQuery.toLowerCase()) &&
      !(profile.preferredCities || []).includes(c)
  ).slice(0, 12);

  const handleAddCustomCity = () => {
    const trimmed = citySearchQuery.trim();
    if (!trimmed) return;
    const current = profile.preferredCities || [];
    if (!current.includes(trimmed)) {
      setProfile({ ...profile, preferredCities: [...current, trimmed] });
    }
    setCitySearchQuery("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden p-0 border-0 shadow-2xl !z-[200]">
        <DialogTitle className="sr-only">Student Account Portal</DialogTitle>
        <DialogDescription className="sr-only">
          Sign in with your Student ID and Password to sync your career goals, saved institutes, and preferences across devices.
        </DialogDescription>

        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-3.5 sm:p-6 rounded-t-lg shadow-md flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-2xl font-bold text-white truncate">
                {isSignedIn ? (profile.name || profile.studentId || "Student Account") : "Student Login & Sync"}
              </h2>
              <p className="text-blue-100 text-[10px] sm:text-xs line-clamp-1">
                {isSignedIn
                  ? `Synced ID: ${profile.studentId || profile.email}`
                  : "Sign in or create an ID to sync across devices"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isSignedIn && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleSignOut}
                className="text-xs text-white/90 hover:text-white hover:bg-white/15 h-8 px-2 gap-1"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
              title="Close"
              aria-label="Close modal"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-6 min-w-0">
          {!isSignedIn ? (
            <div className="space-y-3.5 sm:space-y-4">
              {pendingDraftBanner && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold">Ready to save your filled career details!</div>
                    <p className="text-[11px] opacity-90">
                      Sign in or create your Student ID below — your selected stage, stream, and career target will auto-save into your profile for future visits.
                    </p>
                  </div>
                </div>
              )}

              {/* Switch Login vs Create Account */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted/60">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                  }}
                  className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    authMode === "register"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">New Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                  }}
                  className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    authMode === "login"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Existing Login</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} autoComplete="on" className="space-y-3.5">
                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {authMode === "register" && (
                  <div>
                    <label htmlFor="studentFullName" className="text-xs font-semibold text-foreground block mb-1">
                      Full Name *
                    </label>
                    <Input
                      id="studentFullName"
                      name="name"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="text-xs h-9"
                      required
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="studentLoginId" className="text-xs font-semibold text-foreground block mb-1">
                    Student ID or Email *
                  </label>
                  <Input
                    id="studentLoginId"
                    name="username"
                    autoComplete="username"
                    placeholder="e.g. aarav_2026 or aarav@gmail.com"
                    value={authId}
                    onChange={(e) => setAuthId(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="studentLoginPassword" className="text-xs font-semibold text-foreground flex items-center justify-between mb-1">
                    <span>Password *</span>
                    <span className="text-[10px] text-muted-foreground font-normal">
                      {authMode === "register" ? "Min 6 chars • Browser can save for 1-click login" : "Google / browser autofill supported"}
                    </span>
                  </label>
                  <Input
                    id="studentLoginPassword"
                    name="password"
                    type="password"
                    autoComplete={authMode === "register" ? "new-password" : "current-password"}
                    placeholder="Enter password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberId}
                    onChange={(e) => setRememberId(e.target.checked)}
                    className="h-3.5 w-3.5 rounded"
                  />
                  <span>Remember my Student ID on this device</span>
                </label>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs h-10 gap-1.5"
                >
                  {authMode === "register" ? (
                    <>
                      <KeyRound className="h-4 w-4" />
                      {isSubmitting ? "Creating Account..." : "Create Account & Continue"}
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      {isSubmitting ? "Signing In..." : "Sign In to Saved Account"}
                    </>
                  )}
                </Button>

                <p className="text-[11px] text-muted-foreground text-center pt-1">
                  All educational stage, stream, marks, and city fields start blank so you only fill what fits you.
                </p>
              </form>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4 sm:space-y-6">
              <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full h-auto gap-1 bg-muted/60 p-1">
                <TabsTrigger value="profile" className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold py-1.5">
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>My Profile</span>
                </TabsTrigger>
                <TabsTrigger value="quiz" className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold py-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>Interest Quiz</span>
                </TabsTrigger>
                <TabsTrigger value="alerts" className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold py-1.5">
                  <Bell className="h-3.5 w-3.5 shrink-0" />
                  <span>Alerts</span>
                </TabsTrigger>
                <TabsTrigger value="saved" className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold py-1.5">
                  <Bookmark className="h-3.5 w-3.5 shrink-0" />
                  <span>Saved ({(profile.savedInstituteIds || []).length})</span>
                </TabsTrigger>
              </TabsList>

              {justRegistered && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-blue-900 dark:text-blue-200">
                    Account created! Fill your academic details below and tap <strong>Next: Quick Interest Quiz</strong> to personalize your career matches.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveTab("quiz")}
                    className="h-7 text-[11px] bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Open Interest Quiz →
                  </Button>
                </div>
              )}

              {/* TAB 1: PROFILE */}
              <TabsContent value="profile" className="space-y-4">
                {profile.careerGoalStatus && (
                  <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-xs space-y-1">
                    <div className="font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <Target className="h-4 w-4" /> Saved Career Goal Roadmap
                    </div>
                    <p className="text-muted-foreground">
                      Goal: <strong className="text-foreground">{profile.careerGoalStatus.professionName}</strong> • Stage:{" "}
                      <strong className="text-foreground">{profile.careerGoalStatus.stageName}</strong> • Track:{" "}
                      <strong className="text-foreground">{profile.careerGoalStatus.streamOrCourse}</strong>
                    </p>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-foreground flex items-center gap-1 mb-1">
                        <User className="h-3.5 w-3.5 text-blue-500" /> Full Name *
                      </label>
                      <Input
                        placeholder="Enter your full name"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        className="text-xs h-9"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground flex items-center gap-1 mb-1">
                        <Mail className="h-3.5 w-3.5 text-blue-500" /> Email ID
                      </label>
                      <Input
                        type="email"
                        placeholder="student@example.com"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="text-xs h-9"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground flex items-center gap-1 mb-1">
                        <Phone className="h-3.5 w-3.5 text-blue-500" /> Phone Number (Optional)
                      </label>
                      <Input
                        type="tel"
                        placeholder="Enter 10-digit mobile number"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="text-xs h-9"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground mb-1 block">
                        Current Educational Stage
                      </label>
                      <select
                        value={profile.educationLevel || ""}
                        onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                        className="w-full text-xs p-2 border rounded-md bg-background"
                      >
                        <option value="">-- Select your educational stage --</option>
                        {STAGES_LIST.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground mb-1 block">
                        Target Stream / Discipline
                      </label>
                      <select
                        value={profile.stream || ""}
                        onChange={(e) => setProfile({ ...profile, stream: e.target.value })}
                        className="w-full text-xs p-2 border rounded-md bg-background"
                      >
                        <option value="">-- Select your target stream --</option>
                        {STREAM_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground mb-1 flex justify-between">
                        <span>Last Academic Score (%)</span>
                        {profile.marksPercentage !== undefined && (
                          <span className="font-bold text-blue-600">{profile.marksPercentage}%</span>
                        )}
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="Enter % (leave blank if N/A)"
                        value={profile.marksPercentage ?? ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            marksPercentage: e.target.value === "" ? undefined : Number(e.target.value),
                          })
                        }
                        className="text-xs h-9"
                      />
                    </div>
                  </div>

                  {/* Preferred Cities */}
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-blue-500" /> Preferred Cities ({(profile.preferredCities || []).length}):
                      </label>
                      <span className="text-[10px] text-muted-foreground">Type to search or add any city</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 bg-muted/20 border border-border/80 rounded-lg">
                      {(profile.preferredCities || []).map((city) => (
                        <Badge
                          key={city}
                          variant="secondary"
                          className="bg-blue-600 text-white hover:bg-blue-700 text-xs py-0.5 px-2.5 gap-1.5 cursor-pointer font-medium"
                          onClick={() => toggleCity(city)}
                        >
                          {city} <X className="h-3 w-3" />
                        </Badge>
                      ))}
                      {(profile.preferredCities || []).length === 0 && (
                        <span className="text-xs text-muted-foreground italic">
                          No cities selected yet. Search below to add your preferred cities.
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground pointer-events-none" />
                        <Input
                          value={citySearchQuery}
                          onChange={(e) => setCitySearchQuery(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCustomCity())}
                          placeholder="Search city across India or type region..."
                          className="text-xs h-8 pl-8 pr-7"
                        />
                        {citySearchQuery && (
                          <button
                            type="button"
                            onClick={() => setCitySearchQuery("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full"
                            aria-label="Clear city search"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      {citySearchQuery.trim() && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddCustomCity}
                          className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white gap-1"
                        >
                          <Plus className="h-3 w-3" /> Add "{citySearchQuery.trim()}"
                        </Button>
                      )}
                    </div>

                    {citySearchQuery.trim() && (
                      <div className="flex flex-wrap gap-1 pt-1 max-h-24 overflow-y-auto">
                        {filteredCitySuggestions.map((city) => (
                          <button
                            key={city}
                            type="button"
                            onClick={() => {
                              toggleCity(city);
                              setCitySearchQuery("");
                            }}
                            className="px-2 py-0.5 rounded text-[11px] bg-muted/60 hover:bg-blue-100 hover:text-blue-800 dark:hover:bg-blue-950 dark:hover:text-blue-300 border border-border"
                          >
                            + {city}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Personalized Recommendation only when student filled fields */}
                  {(profile.educationLevel || profile.stream || profile.marksPercentage !== undefined) && (
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 space-y-1">
                      <div className="font-semibold flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Personalized Pathway Summary:
                      </div>
                      <p className="leading-relaxed">
                        {profile.educationLevel ? `Stage: ${profile.educationLevel}. ` : ""}
                        {profile.stream ? `Stream: ${profile.stream}. ` : ""}
                        {profile.marksPercentage !== undefined ? `Score: ${profile.marksPercentage}%. ` : ""}
                        {(profile.preferredCities || []).length > 0
                          ? `Regions: ${profile.preferredCities.slice(0, 3).join(", ")}.`
                          : ""}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
                    {isSavedSuccess ? (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="h-4 w-4" /> Saved & synced!
                      </span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveTab("quiz")}
                        className="text-xs h-8 gap-1"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                        Next: Interest Quiz →
                      </Button>
                    )}
                    <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8">
                      Save Profile
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* TAB 2: MULTIPLE-CHOICE INTEREST DISCOVERY QUIZ */}
              <TabsContent value="quiz" className="space-y-4">
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1">
                  <div className="font-bold text-foreground flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    Tap-Only Interest & Career Finder Quiz
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Just tap what feels right — no typing needed unless you choose "Other (Write your own)".
                  </p>
                </div>

                <div className="space-y-3.5">
                  {CAREER_QUIZ_QUESTIONS.map((q) => {
                    const selectedOptId = (profile.interestQuizAnswers || {})[q.id] || "";
                    return (
                      <div key={q.id} className="p-3 rounded-xl border bg-muted/15 space-y-2">
                        <div className="text-xs font-bold text-foreground">{q.question}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {q.options.map((opt) => {
                            const active = selectedOptId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  const nextAnswers = {
                                    ...(profile.interestQuizAnswers || {}),
                                    [q.id]: opt.id,
                                  };
                                  const inferred = inferQuizSummary(nextAnswers);
                                  setProfile({
                                    ...profile,
                                    interestQuizAnswers: nextAnswers,
                                    stream: profile.stream || inferred?.recommendedStream || "",
                                  });
                                }}
                                className={`text-left px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-all ${
                                  active
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-background hover:bg-muted text-foreground border-border"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {Object.values(profile.interestQuizAnswers || {}).includes("other") && (
                    <div className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-1.5">
                      <label className="text-xs font-semibold text-foreground block">
                        Write your own career / interest preference (optional):
                      </label>
                      <Input
                        value={profile.interestQuizCustom || ""}
                        onChange={(e) => setProfile({ ...profile, interestQuizCustom: e.target.value })}
                        placeholder="e.g. Wildlife photography, Merchant Navy, Sports Coaching..."
                        className="text-xs h-9"
                      />
                    </div>
                  )}

                  {(() => {
                    const summary = inferQuizSummary(profile.interestQuizAnswers || {});
                    if (!summary) return null;
                    return (
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
                        <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          {summary.summaryText}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Save your quiz answers to apply this stream & personalize recommendations across CareerMap.
                        </p>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onClose();
                      navigate("/jobs/by-interest");
                    }}
                    className="text-xs h-8"
                  >
                    Explore Careers by Interest →
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={async () => {
                      const updated = await saveStudentProfile({
                        ...profile,
                        completedOnboardingQuiz: true,
                      });
                      setProfile(updated);
                      setJustRegistered(false);
                      setIsSavedSuccess(true);
                      setTimeout(() => setIsSavedSuccess(false), 3000);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
                  >
                    Save Quiz & Personalize
                  </Button>
                </div>
              </TabsContent>

              {/* TAB 3: ALERTS */}
              <TabsContent value="alerts" className="space-y-4">
                <div className="space-y-3">
                  <div className="p-4 rounded-xl border flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold">Placement Verification Notification</div>
                      <div className="text-[11px] text-muted-foreground">
                        Receive alerts when a saved college's placement record is verified.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={profile.alertOnPlacementVerified}
                      onChange={(e) =>
                        setProfile({ ...profile, alertOnPlacementVerified: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                  </div>

                  <div className="p-4 rounded-xl border flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold">Campus Audit Completion Notification</div>
                      <div className="text-[11px] text-muted-foreground">
                        Get notified when CareerMap completes an on-site lab & facility verification.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={profile.alertOnAuditCompleted}
                      onChange={(e) =>
                        setProfile({ ...profile, alertOnAuditCompleted: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                  </div>

                  <div className="p-4 rounded-xl border flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold">New Institution Alert in Preferred Areas</div>
                      <div className="text-[11px] text-muted-foreground">
                        {(profile.preferredCities || []).length > 0
                          ? `Tracking ${profile.preferredCities.join(", ")}`
                          : "Add preferred cities in My Profile to receive local alerts."}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={profile.alertOnNewInstitutesInArea}
                      onChange={(e) =>
                        setProfile({ ...profile, alertOnNewInstitutesInArea: e.target.checked })
                      }
                      className="h-4 w-4 rounded"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t">
                  <Button onClick={handleSaveProfile} size="sm" className="bg-blue-600 text-white text-xs">
                    Save Alert Settings
                  </Button>
                </div>
              </TabsContent>

              {/* TAB 3: SAVED INSTITUTES */}
              <TabsContent value="saved" className="space-y-4">
                {savedInstitutes.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Bookmark className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
                    <p className="text-xs text-muted-foreground">
                      You haven't saved any institutions yet. Explore the directory and bookmark institutions to track them here.
                    </p>
                    <Button
                      size="sm"
                      onClick={() => {
                        onClose();
                        navigate("/institutes");
                      }}
                      className="text-xs"
                    >
                      Explore Institutions Directory
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedInstitutes.map((inst) => (
                      <div
                        key={inst.id}
                        className="p-3.5 border rounded-xl flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-foreground">{inst.name}</span>
                            <Badge variant="outline" className="text-[10px]">
                              {inst.type}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                            <span>{inst.location.city}</span>
                            <span>Rating: ⭐ {inst.ratings.overall} / 10.0</span>
                            <span>Tuition: ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onClose();
                              if (onSelectInstitute) onSelectInstitute(inst);
                            }}
                            className="text-xs h-7"
                          >
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveSaved(inst.id)}
                            className="text-red-500 hover:text-red-600 h-7 w-7 p-0"
                            title="Remove bookmark"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
