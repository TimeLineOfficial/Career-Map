import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Institute,
  InstitutePhoto,
  PhotoCategory,
  OwnershipType,
  InstitutionCategory,
  InstituteType,
  StudentPlacementRecord,
} from "@/lib/institutes-dataset";
import {
  Building,
  Camera,
  Plus,
  Trash2,
  CheckCircle2,
  Pencil,
  Check,
  X,
  Briefcase,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface InstituteEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  institute: Institute | null;
  onSave: (saved: Institute) => void;
  initialTab?: string;
}

interface EditableStringListProps {
  label: string;
  labelClassName?: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addButtonClassName?: string;
  bulletClassName?: string;
  draftKey?: string;
  onDraftChange?: (key: string, val: string) => void;
}

function EditableStringList({
  label,
  labelClassName = "text-xs font-semibold text-slate-300",
  items,
  onChange,
  placeholder,
  addButtonClassName = "bg-blue-600 hover:bg-blue-700 text-xs text-white",
  bulletClassName = "text-blue-400 font-bold",
  draftKey,
  onDraftChange,
}: EditableStringListProps) {
  const [draftNew, setDraftNew] = useState("");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingVal, setEditingVal] = useState("");

  const syncDraft = (val: string) => {
    setDraftNew(val);
    if (draftKey && onDraftChange) onDraftChange(draftKey, val);
  };

  const handleAdd = () => {
    const clean = draftNew.trim();
    if (!clean) return;
    if (!items.includes(clean)) {
      onChange([...items, clean]);
    }
    syncDraft("");
  };

  const startEdit = (idx: number) => {
    setEditingIdx(idx);
    setEditingVal(items[idx] || "");
  };

  const commitEdit = () => {
    if (editingIdx === null) return;
    const clean = editingVal.trim();
    if (!clean) {
      setEditingIdx(null);
      setEditingVal("");
      return;
    }
    const next = [...items];
    next[editingIdx] = clean;
    onChange(next);
    setEditingIdx(null);
    setEditingVal("");
  };

  return (
    <div className="space-y-2.5">
      <Label className={labelClassName}>{label}</Label>
      <div className="space-y-1.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2 rounded bg-slate-800/80 border border-slate-700 text-xs"
          >
            <span className={bulletClassName}>•</span>
            {editingIdx === idx ? (
              <>
                <Input
                  value={editingVal}
                  onChange={(e) => setEditingVal(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitEdit();
                    } else if (e.key === "Escape") {
                      setEditingIdx(null);
                    }
                  }}
                  className="h-7 text-xs bg-slate-900 border-slate-600 text-white flex-1"
                  autoFocus
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={commitEdit}
                  className="h-7 px-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                  title="Save item"
                >
                  <Check className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingIdx(null)}
                  className="h-7 px-2 text-slate-400 hover:text-white"
                  title="Cancel"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <>
                <span className="flex-1 text-slate-200 break-words">{item}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => startEdit(idx)}
                  className="h-6 w-6 p-0 text-blue-400 hover:text-blue-300 hover:bg-blue-950/40"
                  title="Edit text"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onChange(items.filter((_, i) => i !== idx))}
                  className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-950/40"
                  title="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={draftNew}
          onChange={(e) => syncDraft(e.target.value)}
          onBlur={handleAdd}
          placeholder={placeholder}
          className="bg-slate-800 border-slate-700 text-white text-xs"
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAdd())}
        />
        <Button
          type="button"
          size="sm"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleAdd}
          className={addButtonClassName}
        >
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>
    </div>
  );
}

type RatingFieldKey =
  | "overall"
  | "faculty"
  | "infrastructure"
  | "studentCaliber"
  | "sportsAndExtracurricular"
  | "techLevel";

const RATING_FIELDS: { key: RatingFieldKey; label: string; placeholder: string }[] = [
  { key: "overall", label: "Overall Rating (0.0 – 10.0)", placeholder: "e.g. 8.2 or 0.1" },
  { key: "faculty", label: "Faculty Quality (0.0 – 10.0)", placeholder: "e.g. 8.5" },
  { key: "infrastructure", label: "Infrastructure (0.0 – 10.0)", placeholder: "e.g. 9.1" },
  { key: "studentCaliber", label: "Student Caliber (0.0 – 10.0)", placeholder: "e.g. 8.8" },
  { key: "sportsAndExtracurricular", label: "Sports & Extra (0.0 – 10.0)", placeholder: "e.g. 8.0" },
  { key: "techLevel", label: "Labs & Tech Level (0.0 – 10.0)", placeholder: "e.g. 9.0" },
];

export default function InstituteEditorModal({
  isOpen,
  onClose,
  institute,
  onSave,
  initialTab = "basic",
}: InstituteEditorModalProps) {
  const isEditing = !!institute;

  const [formData, setFormData] = useState<Partial<Institute>>({});
  const [activeTab, setActiveTab] = useState(initialTab);
  const pendingListDraftsRef = useRef<Record<string, string>>({});

  const syncListDraft = (key: string, val: string) => {
    pendingListDraftsRef.current[key] = val;
  };

  const mergeListWithPending = (list: string[] | undefined, key: string): string[] => {
    const clean = (list || []).map((s) => s.trim()).filter(Boolean);
    const pending = (pendingListDraftsRef.current[key] || "").trim();
    if (pending && !clean.includes(pending)) {
      clean.push(pending);
    }
    return clean;
  };

  // String draft maps so users/admins can backspace '0' completely and enter '0.1', '8.2', etc. smoothly
  const [ratingDrafts, setRatingDrafts] = useState<Record<RatingFieldKey, string>>({
    overall: "",
    faculty: "",
    infrastructure: "",
    studentCaliber: "",
    sportsAndExtracurricular: "",
    techLevel: "",
  });

  const [feeSeatDrafts, setFeeSeatDrafts] = useState({
    totalStudentsEnrolled: "",
    availableSeats: "",
    totalSeats: "",
    tuitionPerYear: "",
    hostelPerYear: "",
    establishedYear: "",
  });

  const [placementNumDrafts, setPlacementNumDrafts] = useState({
    highestPackageLPA: "",
    averagePackageLPA: "",
    medianPackageLPA: "",
    lowestPackageLPA: "",
    claimedPlacementRate: "",
    lastYearPlacementRate: "",
    allTimePlacementRate: "",
  });

  // Photo add / edit state
  const [newPhotoTitle, setNewPhotoTitle] = useState("");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCategory, setNewPhotoCategory] = useState<PhotoCategory>("campus");
  const [newPhotoType, setNewPhotoType] = useState<"highlight" | "ground_reality">("highlight");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);

  // Candidate placement add / edit state
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [candName, setCandName] = useState("");
  const [candCompany, setCandCompany] = useState("");
  const [candPackage, setCandPackage] = useState("");
  const [candRole, setCandRole] = useState("");
  const [candPlacedDate, setCandPlacedDate] = useState("");
  const [candYear, setCandYear] = useState("2025");
  const [candVerified, setCandVerified] = useState(true);
  const [candSource, setCandSource] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    pendingListDraftsRef.current = {};
    setActiveTab(initialTab || "basic");
    setEditingPhotoId(null);
    resetCandidateForm();

    if (institute) {
      const cloned: Partial<Institute> = JSON.parse(JSON.stringify(institute));
      setFormData(cloned);
      setRatingDrafts({
        overall: cloned.ratings?.overall !== undefined ? String(cloned.ratings.overall) : "",
        faculty: cloned.ratings?.faculty !== undefined ? String(cloned.ratings.faculty) : "",
        infrastructure: cloned.ratings?.infrastructure !== undefined ? String(cloned.ratings.infrastructure) : "",
        studentCaliber: cloned.ratings?.studentCaliber !== undefined ? String(cloned.ratings.studentCaliber) : "",
        sportsAndExtracurricular:
          cloned.ratings?.sportsAndExtracurricular !== undefined ? String(cloned.ratings.sportsAndExtracurricular) : "",
        techLevel: cloned.ratings?.techLevel !== undefined ? String(cloned.ratings.techLevel) : "",
      });
      setFeeSeatDrafts({
        totalStudentsEnrolled:
          cloned.totalStudentsEnrolled !== undefined ? String(cloned.totalStudentsEnrolled) : "",
        availableSeats:
          cloned.seatMatrix?.availableSeats !== undefined ? String(cloned.seatMatrix.availableSeats) : "",
        totalSeats: cloned.seatMatrix?.totalSeats !== undefined ? String(cloned.seatMatrix.totalSeats) : "",
        tuitionPerYear:
          cloned.feeStructure?.tuitionPerYear !== undefined ? String(cloned.feeStructure.tuitionPerYear) : "",
        hostelPerYear:
          cloned.feeStructure?.hostelPerYear !== undefined ? String(cloned.feeStructure.hostelPerYear) : "",
        establishedYear: cloned.establishedYear !== undefined ? String(cloned.establishedYear) : "",
      });
      setPlacementNumDrafts({
        highestPackageLPA:
          cloned.placement?.highestPackageLPA !== undefined ? String(cloned.placement.highestPackageLPA) : "",
        averagePackageLPA:
          cloned.placement?.averagePackageLPA !== undefined ? String(cloned.placement.averagePackageLPA) : "",
        medianPackageLPA:
          cloned.placement?.medianPackageLPA !== undefined ? String(cloned.placement.medianPackageLPA) : "",
        lowestPackageLPA:
          cloned.placement?.lowestPackageLPA !== undefined ? String(cloned.placement.lowestPackageLPA) : "",
        claimedPlacementRate:
          (cloned.placement?.claimedPlacementRate ?? cloned.placement?.lastYearPlacementRate) !== undefined
            ? String(cloned.placement?.claimedPlacementRate ?? cloned.placement?.lastYearPlacementRate)
            : "",
        lastYearPlacementRate:
          cloned.placement?.lastYearPlacementRate !== undefined ? String(cloned.placement.lastYearPlacementRate) : "",
        allTimePlacementRate:
          cloned.placement?.allTimePlacementRate !== undefined ? String(cloned.placement.allTimePlacementRate) : "",
      });
    } else {
      setFormData({
        id: "inst_" + Date.now(),
        name: "",
        shortName: "",
        type: "" as any,
        ownershipType: "" as any,
        institutionCategory: "" as any,
        totalStudentsEnrolled: undefined,
        seatMatrix: { availableSeats: 0, totalSeats: 0 },
        levels: ["ug"],
        streams: [],
        coursesOffered: [],
        domainsOffered: [],
        facultyHighlights: [],
        publicDisclosureNote: "",
        location: {
          area: "",
          city: "",
          district: "",
          state: "",
          country: "India",
          pincode: "",
          address: "",
          geo: { lat: 20.5937, lng: 78.9629 },
          googleMapsUrl: "",
        },
        establishedYear: undefined,
        yearsInOperation: undefined,
        website: "",
        contact: { email: "", phone: "", whatsapp: "" },
        feeStructure: {
          tuitionPerYear: 0,
          hostelPerYear: 0,
          totalEstimated: 0,
          scholarshipAvailable: false,
          notes: "",
        },
        ratings: {
          overall: 0,
          faculty: 0,
          infrastructure: 0,
          studentCaliber: 0,
          sportsAndExtracurricular: 0,
          techLevel: 0,
        },
        advantages: [],
        disadvantages: [],
        placement: {
          status: "unverified",
          badgeNotice: "Placement records pending formal verification.",
          lastYearPlacementRate: 0,
          claimedPlacementRate: 0,
          allTimePlacementRate: 0,
          averagePackageLPA: 0,
          highestPackageLPA: 0,
          medianPackageLPA: 0,
          lowestPackageLPA: 0,
          topRecruiters: [],
          students: [],
          publicStudentsNotice: "",
        },
        audit: {
          status: "unverified",
          badgeNotice: "On-site campus audit pending.",
          studentSamplingConducted: false,
          randomStudentInterviewCount: 0,
          topStudentInterviewCount: 0,
        },
        photos: [],
        reviews: [],
        rankScore: 50,
        featured: false,
      });
      setRatingDrafts({
        overall: "",
        faculty: "",
        infrastructure: "",
        studentCaliber: "",
        sportsAndExtracurricular: "",
        techLevel: "",
      });
      setFeeSeatDrafts({
        totalStudentsEnrolled: "",
        availableSeats: "",
        totalSeats: "",
        tuitionPerYear: "",
        hostelPerYear: "",
        establishedYear: "",
      });
      setPlacementNumDrafts({
        highestPackageLPA: "",
        averagePackageLPA: "",
        medianPackageLPA: "",
        lowestPackageLPA: "",
        claimedPlacementRate: "",
        lastYearPlacementRate: "",
        allTimePlacementRate: "",
      });
    }
  }, [institute, isOpen, initialTab]);

  function resetCandidateForm() {
    setEditingStudentId(null);
    setCandName("");
    setCandCompany("");
    setCandPackage("");
    setCandRole("");
    setCandPlacedDate("");
    setCandYear("2025");
    setCandVerified(true);
    setCandSource("");
  }

  // Decimal handler for 0.0 - 10.0 ratings (allows deleting '0' cleanly & typing '0.1', '8.2', etc.)
  const handleRatingDraftChange = (key: RatingFieldKey, raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    // Prevent multiple decimals
    const parts = cleaned.split(".");
    const normalized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;

    if (normalized !== "") {
      const num = parseFloat(normalized);
      if (!Number.isNaN(num) && num > 10) return;
    }

    setRatingDrafts((prev) => ({ ...prev, [key]: normalized }));
    const parsed = parseFloat(normalized);
    setFormData((prev) => ({
      ...prev,
      ratings: {
        overall: prev.ratings?.overall ?? 0,
        faculty: prev.ratings?.faculty ?? 0,
        infrastructure: prev.ratings?.infrastructure ?? 0,
        studentCaliber: prev.ratings?.studentCaliber ?? 0,
        sportsAndExtracurricular: prev.ratings?.sportsAndExtracurricular ?? 0,
        techLevel: prev.ratings?.techLevel ?? 0,
        [key]: normalized === "" || Number.isNaN(parsed) ? 0 : Math.min(10, Math.round(parsed * 10) / 10),
      },
    }));
  };

  // Decimal handler for placement numbers (LPA & %) allowing empty string
  const handlePlacementNumChange = (
    key: keyof typeof placementNumDrafts,
    raw: string
  ) => {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
    setPlacementNumDrafts((prev) => ({ ...prev, [key]: normalized }));

    const num = normalized === "" ? 0 : parseFloat(normalized) || 0;
    setFormData((prev) => ({
      ...prev,
      placement: {
        ...(prev.placement as any),
        [key]: num,
        ...(key === "claimedPlacementRate" && !placementNumDrafts.lastYearPlacementRate ? { lastYearPlacementRate: num } : {}),
      },
    }));
  };

  // Client-side auto compression via HTML5 Canvas
  const compressImageFile = (file: File, callback: (compressedUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const rawDataUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 1200;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            callback(canvas.toDataURL("image/jpeg", 0.72));
          } else {
            callback(rawDataUrl);
          }
        };
        img.src = rawDataUrl;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, (compressedUrl) => setNewPhotoUrl(compressedUrl));
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, (compressedUrl) => {
      const coverPhoto: InstitutePhoto = {
        id: "cover_" + Date.now(),
        category: "campus",
        title: "Campus Cover Wallpaper",
        url: compressedUrl,
        type: "highlight",
        status: "verified",
        caption: "Official Campus Cover",
      };
      setFormData((prev) => ({
        ...prev,
        heroImageUrl: compressedUrl,
        photos: [coverPhoto, ...(prev.photos || []).filter((p) => !p.id.startsWith("cover_"))],
      }));
    });
  };

  const handleAddOrUpdatePhoto = () => {
    if (!newPhotoUrl.trim()) return;
    if (editingPhotoId) {
      setFormData((prev) => ({
        ...prev,
        photos: (prev.photos || []).map((p) =>
          p.id === editingPhotoId
            ? {
                ...p,
                category: newPhotoCategory,
                type: newPhotoType,
                title: newPhotoTitle.trim() || `${newPhotoCategory.toUpperCase()} Photo`,
                url: newPhotoUrl.trim(),
                caption: newPhotoCaption.trim() || p.caption,
              }
            : p
        ),
      }));
      setEditingPhotoId(null);
    } else {
      const photo: InstitutePhoto = {
        id: "p_" + Date.now(),
        category: newPhotoCategory,
        type: newPhotoType,
        title: newPhotoTitle.trim() || `${newPhotoCategory.toUpperCase()} Photo`,
        url: newPhotoUrl.trim(),
        caption: newPhotoCaption.trim() || "Uploaded campus facility photo",
        status: "verified",
      };
      setFormData((prev) => ({
        ...prev,
        photos: [...(prev.photos || []), photo],
      }));
    }
    setNewPhotoUrl("");
    setNewPhotoTitle("");
    setNewPhotoCaption("");
  };

  const handleStartEditPhoto = (photo: InstitutePhoto) => {
    setEditingPhotoId(photo.id);
    setNewPhotoTitle(photo.title);
    setNewPhotoUrl(photo.url);
    setNewPhotoCategory(photo.category);
    setNewPhotoType(photo.type);
    setNewPhotoCaption(photo.caption);
  };

  const handleRemovePhoto = (id: string) => {
    if (editingPhotoId === id) setEditingPhotoId(null);
    setFormData((prev) => ({
      ...prev,
      photos: (prev.photos || []).filter((p) => p.id !== id),
    }));
  };

  const handleSaveCandidate = () => {
    if (!candName.trim() || !candCompany.trim()) {
      alert("Candidate Name and Company Placed are required.");
      return;
    }
    const pkgNum = parseFloat(candPackage) || 0;
    const yrNum = parseInt(candYear, 10) || new Date().getFullYear();

    const record: StudentPlacementRecord = {
      id: editingStudentId || `adm_st_${Date.now()}`,
      studentName: candName.trim(),
      company: candCompany.trim(),
      packageLPA: pkgNum,
      year: yrNum,
      placedDate: candPlacedDate.trim() || `${yrNum}`,
      role: candRole.trim() || "Associate / Engineer",
      verified: candVerified,
      verificationSource: candSource.trim() || (candVerified ? "Verified by CareerMap Admin" : "Institution Claimed"),
    };

    setFormData((prev) => {
      const list = prev.placement?.students || [];
      const nextList = editingStudentId
        ? list.map((s) => (s.id === editingStudentId ? record : s))
        : [record, ...list];
      return {
        ...prev,
        placement: {
          ...(prev.placement as any),
          students: nextList,
        },
      };
    });
    resetCandidateForm();
  };

  const handleStartEditCandidate = (st: StudentPlacementRecord) => {
    setEditingStudentId(st.id);
    setCandName(st.studentName);
    setCandCompany(st.company);
    setCandPackage(String(st.packageLPA ?? ""));
    setCandRole(st.role || "");
    setCandPlacedDate(st.placedDate || String(st.year || ""));
    setCandYear(String(st.year || 2025));
    setCandVerified(Boolean(st.verified));
    setCandSource(st.verificationSource || "");
  };

  const handleDeleteCandidate = (id: string) => {
    if (editingStudentId === id) resetCandidateForm();
    setFormData((prev) => ({
      ...prev,
      placement: {
        ...(prev.placement as any),
        students: (prev.placement?.students || []).filter((s) => s.id !== id),
      },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert("Please provide the institute name.");
      return;
    }

    const tuition = parseInt(feeSeatDrafts.tuitionPerYear || "0", 10) || 0;
    const hostel = parseInt(feeSeatDrafts.hostelPerYear || "0", 10) || 0;
    const estYear = feeSeatDrafts.establishedYear ? parseInt(feeSeatDrafts.establishedYear, 10) : formData.establishedYear;

    const mergedAdvantages = mergeListWithPending(formData.advantages, "advantages");
    const mergedDisadvantages = mergeListWithPending(formData.disadvantages, "disadvantages");
    const mergedCourses = mergeListWithPending(formData.coursesOffered, "coursesOffered");
    const mergedDomains = mergeListWithPending(formData.domainsOffered, "domainsOffered");
    const mergedFaculty = mergeListWithPending(formData.facultyHighlights, "facultyHighlights");
    const mergedRecruiters = mergeListWithPending(formData.placement?.topRecruiters, "topRecruiters");

    const completeInst = {
      ...formData,
      __adminEdited: true,
      advantages: mergedAdvantages,
      disadvantages: mergedDisadvantages,
      coursesOffered: mergedCourses,
      domainsOffered: mergedDomains,
      facultyHighlights: mergedFaculty,
      establishedYear: estYear,
      yearsInOperation: estYear ? Math.max(1, 2026 - estYear) : formData.yearsInOperation,
      totalStudentsEnrolled: feeSeatDrafts.totalStudentsEnrolled
        ? parseInt(feeSeatDrafts.totalStudentsEnrolled, 10)
        : formData.totalStudentsEnrolled,
      seatMatrix: {
        availableSeats: parseInt(feeSeatDrafts.availableSeats || "0", 10) || 0,
        totalSeats: parseInt(feeSeatDrafts.totalSeats || "0", 10) || 0,
      },
      feeStructure: {
        ...(formData.feeStructure || { scholarshipAvailable: false, notes: "" }),
        tuitionPerYear: tuition,
        hostelPerYear: hostel,
        totalEstimated: tuition + hostel,
      },
      placement: {
        ...(formData.placement as any),
        topRecruiters: mergedRecruiters,
        highestPackageLPA: parseFloat(placementNumDrafts.highestPackageLPA || "0") || 0,
        averagePackageLPA: parseFloat(placementNumDrafts.averagePackageLPA || "0") || 0,
        medianPackageLPA: parseFloat(placementNumDrafts.medianPackageLPA || "0") || 0,
        lowestPackageLPA: parseFloat(placementNumDrafts.lowestPackageLPA || "0") || 0,
        claimedPlacementRate: parseFloat(placementNumDrafts.claimedPlacementRate || "0") || 0,
        lastYearPlacementRate: parseFloat(placementNumDrafts.lastYearPlacementRate || placementNumDrafts.claimedPlacementRate || "0") || 0,
        allTimePlacementRate: parseFloat(placementNumDrafts.allTimePlacementRate || "0") || 0,
      },
      id:
        formData.id ||
        formData.name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Date.now().toString().slice(-4),
    } as Institute;

    pendingListDraftsRef.current = {};
    onSave(completeInst);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-0 border-0 shadow-2xl bg-slate-900 text-slate-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 p-5 sm:p-6 text-white rounded-t-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
                <Building className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-bold text-white">
                  {isEditing ? `Edit: ${institute?.name}` : "Add New School / College"}
                </DialogTitle>
                <DialogDescription className="text-blue-100 text-xs">
                  Edit photos, decimal 0.1–10.0 ratings, courses, recruiters, pros/cons, and placement candidates.
                </DialogDescription>
              </div>
            </div>
            <Badge className="bg-white/20 text-white border-white/30 text-xs">
              Scale 10.0 • Full Editor
            </Badge>
          </div>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 w-full h-auto bg-slate-800 p-1 gap-1">
              <TabsTrigger value="basic" className="text-[11px] sm:text-xs py-1.5">1. Identity</TabsTrigger>
              <TabsTrigger value="capacity" className="text-[11px] sm:text-xs py-1.5">2. Seats & Fees</TabsTrigger>
              <TabsTrigger value="ratings" className="text-[11px] sm:text-xs py-1.5">3. Ratings /10</TabsTrigger>
              <TabsTrigger value="proscons" className="text-[11px] sm:text-xs py-1.5">4. Lists & Pros</TabsTrigger>
              <TabsTrigger value="photos" className="text-[11px] sm:text-xs py-1.5">5. Photos</TabsTrigger>
              <TabsTrigger value="placement" className="text-[11px] sm:text-xs py-1.5">6. Placements</TabsTrigger>
            </TabsList>

            {/* TAB 1: IDENTITY & LOCATION */}
            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-300">Institute Full Name *</Label>
                  <Input
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Indian Institute of Technology Delhi"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-300">Short Name / Acronym *</Label>
                  <Input
                    value={formData.shortName || ""}
                    onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
                    placeholder="e.g. IIT Delhi"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Institution Type *</Label>
                  <select
                    value={formData.type || ""}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as InstituteType })}
                    className="w-full mt-1 px-3 py-2 border rounded-md bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  >
                    <option value="" disabled>-- Select Institute Type --</option>
                    <option value="college">College</option>
                    <option value="school">School (Class 8th-12th)</option>
                    <option value="university">University</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Sector / Category *</Label>
                  <select
                    value={formData.institutionCategory || ""}
                    onChange={(e) => setFormData({ ...formData, institutionCategory: e.target.value as InstitutionCategory })}
                    className="w-full mt-1 px-3 py-2 border rounded-md bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  >
                    <option value="" disabled>-- Select Government / Private --</option>
                    <option value="government">Government Institution</option>
                    <option value="private">Private Institution</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Specific Ownership *</Label>
                  <select
                    value={formData.ownershipType || ""}
                    onChange={(e) => setFormData({ ...formData, ownershipType: e.target.value as OwnershipType })}
                    className="w-full mt-1 px-3 py-2 border rounded-md bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  >
                    <option value="" disabled>-- Select Ownership Type --</option>
                    <option value="central_govt">Central Government (IIT, NIT, AIIMS, Central Univ)</option>
                    <option value="state_govt">State Government (State Univ, Govt Model)</option>
                    <option value="deemed">Deemed University</option>
                    <option value="private">Private</option>
                    <option value="international">International / Autonomous</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Established Year</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.establishedYear}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, establishedYear: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 1961"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Campus Locality / Area</Label>
                  <Input
                    value={formData.location?.area || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: { ...formData.location!, area: e.target.value } })
                    }
                    placeholder="e.g. Hauz Khas / Maldahiya"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">City / Town *</Label>
                  <Input
                    value={formData.location?.city || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: { ...formData.location!, city: e.target.value } })
                    }
                    placeholder="e.g. New Delhi, Varanasi, Mumbai"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">District</Label>
                  <Input
                    value={formData.location?.district || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: { ...formData.location!, district: e.target.value } })
                    }
                    placeholder="e.g. Varanasi, South Delhi"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">State / Region *</Label>
                  <Input
                    value={formData.location?.state || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: { ...formData.location!, state: e.target.value } })
                    }
                    placeholder="e.g. Uttar Pradesh, Delhi"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <Label className="text-xs text-slate-300">Full Street Address *</Label>
                  <Input
                    value={formData.location?.address || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: { ...formData.location!, address: e.target.value } })
                    }
                    placeholder="Complete postal campus address"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Official Website</Label>
                  <Input
                    type="url"
                    value={formData.website || ""}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://..."
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Contact Phone / Mobile</Label>
                  <Input
                    type="tel"
                    value={formData.contact?.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: { ...formData.contact!, phone: e.target.value } })
                    }
                    placeholder="e.g. +91-542-2585258"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Verified WhatsApp Mobile (Optional)</Label>
                  <Input
                    type="tel"
                    value={formData.contact?.whatsapp || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: { ...formData.contact!, whatsapp: e.target.value } })
                    }
                    placeholder="Leave blank if no official WhatsApp"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Home / Main Card Image URL (Single Link)</Label>
                  <Input
                    type="url"
                    value={formData.heroImageUrl || ""}
                    onChange={(e) => setFormData({ ...formData, heroImageUrl: e.target.value })}
                    placeholder="https://.../campus-main.jpg"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="sm:col-span-2 p-3 rounded-lg border border-slate-700 bg-slate-800/40">
                  <Label className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                    <span>Main Cover Wallpaper Upload (Auto-Compressed)</span>
                    <span className="text-[10px] text-slate-400">Or set single Image URL above / in Photos tab</span>
                  </Label>
                  <div className="flex gap-2 mt-2 items-center">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="text-xs bg-slate-900 border-slate-700 text-slate-300 file:bg-blue-600 file:text-white file:border-0 file:rounded file:px-2 file:py-1 file:text-xs"
                    />
                    {formData.photos && formData.photos.length > 0 && (
                      <span className="text-[11px] text-emerald-400 font-semibold whitespace-nowrap">
                        ✓ {formData.photos.length} photo(s) attached
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: SEATS & FEES */}
            <TabsContent value="capacity" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-slate-300">Total Enrolled Students</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.totalStudentsEnrolled}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, totalStudentsEnrolled: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 5200"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Available Admission Seats</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.availableSeats}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, availableSeats: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 240"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Total Approved Seats</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.totalSeats}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, totalSeats: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 1000"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Annual Tuition Fee (₹)</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.tuitionPerYear}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, tuitionPerYear: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 125000"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs text-slate-300">Hostel Fee Per Year (₹)</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={feeSeatDrafts.hostelPerYear}
                    onChange={(e) =>
                      setFeeSeatDrafts({ ...feeSeatDrafts, hostelPerYear: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="e.g. 60000"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="schCheck"
                    checked={formData.feeStructure?.scholarshipAvailable ?? false}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        feeStructure: { ...formData.feeStructure!, scholarshipAvailable: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded bg-slate-800 border-slate-700"
                  />
                  <Label htmlFor="schCheck" className="text-xs text-slate-300 cursor-pointer">
                    Scholarships Available
                  </Label>
                </div>

                <div className="sm:col-span-3">
                  <Label className="text-xs text-slate-300">Fee Notes & Concessions</Label>
                  <Textarea
                    value={formData.feeStructure?.notes || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        feeStructure: { ...formData.feeStructure!, notes: e.target.value },
                      })
                    }
                    placeholder="Details about waivers, installments or government quotas"
                    className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>

            {/* TAB 3: RATINGS OUT OF 10.0 (Decimal 0.1–10.0, backspace-friendly!) */}
            <TabsContent value="ratings" className="space-y-4">
              <div className="p-3 bg-blue-950/40 border border-blue-800 rounded-lg text-xs text-blue-200">
                All ratings are on a <strong>0.0 – 10.0 decimal scale</strong>. You can clear <code className="bg-slate-800 px-1 rounded">0</code> completely and type decimals like <code className="bg-slate-800 px-1 rounded">0.1</code>, <code className="bg-slate-800 px-1 rounded">0.2</code>, <code className="bg-slate-800 px-1 rounded">8.1</code>, or <code className="bg-slate-800 px-1 rounded">8.2</code>.
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {RATING_FIELDS.map((rf) => (
                  <div key={rf.key}>
                    <Label className="text-xs text-slate-300">{rf.label}</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={ratingDrafts[rf.key]}
                      onChange={(e) => handleRatingDraftChange(rf.key, e.target.value)}
                      placeholder={rf.placeholder}
                      className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB 4: TEXT LISTS (PROS/CONS, COURSES, DOMAINS, FACULTY, RECRUITERS — ALL ADD + INLINE EDIT) */}
            <TabsContent value="proscons" className="space-y-6">
              <div className="p-2.5 bg-emerald-950/30 border border-emerald-800/60 rounded-lg text-[11px] text-emerald-200">
                Type any Advantage or Disadvantage below and click <strong>+ Add</strong> (or simply save — typed items are committed automatically).
              </div>
              <EditableStringList
                label="Advantages / Key Strengths"
                labelClassName="text-xs font-semibold text-emerald-400"
                items={formData.advantages || []}
                onChange={(next) => setFormData((prev) => ({ ...prev, advantages: next }))}
                placeholder="Add an advantage (e.g. Industry partnerships, top faculty)"
                addButtonClassName="bg-emerald-600 hover:bg-emerald-700 text-xs text-white"
                bulletClassName="text-emerald-400 font-bold"
                draftKey="advantages"
                onDraftChange={syncListDraft}
              />

              <div className="pt-4 border-t border-slate-800">
                <EditableStringList
                  label="Disadvantages / Realistic Considerations"
                  labelClassName="text-xs font-semibold text-amber-400"
                  items={formData.disadvantages || []}
                  onChange={(next) => setFormData((prev) => ({ ...prev, disadvantages: next }))}
                  placeholder="Add a realistic drawback (e.g. Strict attendance, hostel waitlists)"
                  addButtonClassName="bg-amber-600 hover:bg-amber-700 text-xs text-white"
                  bulletClassName="text-amber-400 font-bold"
                  draftKey="disadvantages"
                  onDraftChange={syncListDraft}
                />
              </div>

              <div className="pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
                <EditableStringList
                  label="Official Courses Offered (B.Tech, BCA, BBA, MBBS, etc.)"
                  labelClassName="text-xs font-semibold text-blue-300"
                  items={formData.coursesOffered || []}
                  onChange={(next) => setFormData((prev) => ({ ...prev, coursesOffered: next }))}
                  placeholder="e.g. BCA, BBA, B.Tech CSE, MBA"
                  draftKey="coursesOffered"
                  onDraftChange={syncListDraft}
                />

                <EditableStringList
                  label="Academic Domains / Departments"
                  labelClassName="text-xs font-semibold text-indigo-300"
                  items={formData.domainsOffered || []}
                  onChange={(next) => setFormData((prev) => ({ ...prev, domainsOffered: next }))}
                  placeholder="e.g. Computer Applications & AI, Management"
                  draftKey="domainsOffered"
                  onDraftChange={syncListDraft}
                />
              </div>

              <div className="pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
                <EditableStringList
                  label="Verified Faculty & Department Highlights"
                  labelClassName="text-xs font-semibold text-purple-300"
                  items={formData.facultyHighlights || []}
                  onChange={(next) => setFormData((prev) => ({ ...prev, facultyHighlights: next }))}
                  placeholder="Add official faculty disclosure or department highlight"
                  draftKey="facultyHighlights"
                  onDraftChange={syncListDraft}
                />

                <EditableStringList
                  label="Top Recruiting Companies / Outcomes"
                  labelClassName="text-xs font-semibold text-cyan-300"
                  items={formData.placement?.topRecruiters || []}
                  onChange={(next) =>
                    setFormData((prev) => ({
                      ...prev,
                      placement: { ...(prev.placement as any), topRecruiters: next },
                    }))
                  }
                  placeholder="e.g. Google, Microsoft, TCS, ProDesk IT"
                  draftKey="topRecruiters"
                  onDraftChange={syncListDraft}
                />
              </div>

              <div className="pt-4 border-t border-slate-800">
                <Label className="text-xs font-semibold text-slate-300">Public Disclosure / Verification Note</Label>
                <Textarea
                  value={formData.publicDisclosureNote || ""}
                  onChange={(e) => setFormData({ ...formData, publicDisclosureNote: e.target.value })}
                  placeholder="Note explaining what records are publicly disclosed by this institute"
                  className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                  rows={2}
                />
              </div>
            </TabsContent>

            {/* TAB 5: PHOTOS MANAGER */}
            <TabsContent value="photos" className="space-y-6">
              <div className="p-3 bg-blue-950/40 border border-blue-800 rounded-lg text-xs text-blue-200">
                Manage main home card image (1 link) plus multiple Highlights & Ground Reality photo URLs. Click Edit on any photo card to modify its text or link.
              </div>

              <div className="p-4 rounded-xl border border-indigo-700/60 bg-indigo-950/30 space-y-2.5">
                <Label className="text-xs font-bold text-white block">
                  1. Main Home & Directory Card Photo (Single Image URL Only)
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div className="sm:col-span-2 space-y-1">
                    <Input
                      type="url"
                      value={formData.heroImageUrl || ""}
                      onChange={(e) => setFormData({ ...formData, heroImageUrl: e.target.value })}
                      placeholder="https://... (leave blank to auto-use first gallery photo)"
                      className="bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                  {(formData.heroImageUrl || formData.photos?.[0]?.url) && (
                    <img
                      src={formData.heroImageUrl || formData.photos?.[0]?.url}
                      alt="Main card preview"
                      className="h-20 w-full object-cover rounded-lg border border-slate-700"
                    />
                  )}
                </div>
              </div>

              {/* Existing Photos Grid with Edit + Delete */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold text-slate-300">
                  Attached Gallery Photos ({(formData.photos || []).length})
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {(formData.photos || []).map((photo) => (
                    <div
                      key={photo.id}
                      className={`relative rounded-lg overflow-hidden border bg-slate-800/60 ${
                        editingPhotoId === photo.id ? "border-blue-500 ring-2 ring-blue-500/40" : "border-slate-700"
                      }`}
                    >
                      <img src={photo.url} alt={photo.title} className="h-28 w-full object-cover" />
                      <div className="p-2 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-white truncate">{photo.title}</span>
                          <Badge variant="outline" className="text-[9px] uppercase border-slate-600 text-slate-300">
                            {photo.category}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <Badge
                            className={`text-[9px] ${
                              photo.type === "ground_reality" ? "bg-amber-500/20 text-amber-300" : "bg-blue-500/20 text-blue-300"
                            }`}
                          >
                            {photo.type === "ground_reality" ? "Ground Reality" : "Highlight"}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleStartEditPhoto(photo)}
                              className="h-6 w-6 p-0 text-blue-400 hover:text-blue-300"
                              title="Edit photo"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemovePhoto(photo.id)}
                              className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                              title="Delete photo"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add / Edit Photo Form */}
              <div className="border border-slate-700 rounded-xl p-4 bg-slate-800/40 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    <Camera className="h-4 w-4 text-blue-400" />
                    {editingPhotoId ? "Editing Selected Photo" : "Add Highlight or Ground Reality Photo"}
                  </h4>
                  {editingPhotoId && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingPhotoId(null);
                        setNewPhotoTitle("");
                        setNewPhotoUrl("");
                        setNewPhotoCaption("");
                      }}
                      className="h-6 text-[11px] text-slate-400"
                    >
                      Cancel Edit
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={newPhotoType === "highlight" ? "default" : "outline"}
                    onClick={() => setNewPhotoType("highlight")}
                    className={`text-xs ${newPhotoType === "highlight" ? "bg-blue-600 text-white" : "border-slate-700 text-slate-300"}`}
                  >
                    Highlight (Good) Photo
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={newPhotoType === "ground_reality" ? "default" : "outline"}
                    onClick={() => setNewPhotoType("ground_reality")}
                    className={`text-xs ${newPhotoType === "ground_reality" ? "bg-amber-600 text-white" : "border-slate-700 text-slate-300"}`}
                  >
                    Ground Reality Photo
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <Label className="text-[11px] text-slate-300">Photo Title</Label>
                    <Input
                      value={newPhotoTitle}
                      onChange={(e) => setNewPhotoTitle(e.target.value)}
                      placeholder="e.g. AI & Robotics Computing Lab"
                      className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Category</Label>
                    <select
                      value={newPhotoCategory}
                      onChange={(e) => setNewPhotoCategory(e.target.value as PhotoCategory)}
                      className="w-full mt-1 px-3 py-2 border rounded-md bg-slate-800 border-slate-700 text-white text-xs"
                    >
                      <option value="campus">Campus Building & Courtyard</option>
                      <option value="classrooms">Classrooms & Lecture Halls</option>
                      <option value="labs">Audited Labs & Research Centers</option>
                      <option value="grounds">Sports Grounds & Athletic Facilities</option>
                      <option value="sports">Indoor Gymnasium & Recreation</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Direct Device Upload</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Or Paste Image URL</Label>
                    <Input
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-[11px] text-slate-300">Caption / Description</Label>
                    <Input
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="Observation or details shown in photo"
                      className="mt-1 bg-slate-800 border-slate-700 text-white text-xs"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleAddOrUpdatePhoto}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5"
                >
                  <Plus className="h-4 w-4" /> {editingPhotoId ? "Update Photo" : "Add Photo to Institute"}
                </Button>
              </div>
            </TabsContent>

            {/* TAB 6: PLACEMENT PACKAGES, VERIFICATION TAG & CANDIDATES ROSTER */}
            <TabsContent value="placement" className="space-y-6">
              {/* Verification Tag Toggle & Stats */}
              <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4 text-emerald-400" />
                      Placement Verification Status & Package Summary
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Set Top, Average, Median & Lowest CTC (LPA), College Claimed Placement %, and CareerMap Verified Tag.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        placement: {
                          ...(prev.placement as any),
                          status: prev.placement?.status === "verified" ? "unverified" : "verified",
                        },
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${
                      formData.placement?.status === "verified"
                        ? "bg-emerald-600/20 text-emerald-300 border-emerald-500"
                        : "bg-amber-600/20 text-amber-300 border-amber-500"
                    }`}
                  >
                    {formData.placement?.status === "verified" ? (
                      <>
                        <ShieldCheck className="h-4 w-4" /> Verified by CareerMap
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4" /> Unverified Claim Only
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                  <div>
                    <Label className="text-[11px] text-slate-300">Top / Highest (LPA)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.highestPackageLPA}
                      onChange={(e) => handlePlacementNumChange("highestPackageLPA", e.target.value)}
                      placeholder="e.g. 54.0"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Average (LPA)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.averagePackageLPA}
                      onChange={(e) => handlePlacementNumChange("averagePackageLPA", e.target.value)}
                      placeholder="e.g. 12.5"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Median (LPA)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.medianPackageLPA}
                      onChange={(e) => handlePlacementNumChange("medianPackageLPA", e.target.value)}
                      placeholder="e.g. 10.2"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Lowest (LPA)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.lowestPackageLPA}
                      onChange={(e) => handlePlacementNumChange("lowestPackageLPA", e.target.value)}
                      placeholder="e.g. 3.6"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Claimed % Rate</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.claimedPlacementRate}
                      onChange={(e) => handlePlacementNumChange("claimedPlacementRate", e.target.value)}
                      placeholder="e.g. 85"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Verified Session %</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={placementNumDrafts.lastYearPlacementRate}
                      onChange={(e) => handlePlacementNumChange("lastYearPlacementRate", e.target.value)}
                      placeholder="e.g. 82"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] text-slate-300">Verification / Claim Badge Notice</Label>
                    <Input
                      value={formData.placement?.badgeNotice || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          placement: { ...(formData.placement as any), badgeNotice: e.target.value },
                        })
                      }
                      placeholder="e.g. Verified against official T&P / NIRF disclosure"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-slate-300">Public Student Roster Disclosure Note</Label>
                    <Input
                      value={formData.placement?.publicStudentsNotice || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          placement: { ...(formData.placement as any), publicStudentsNotice: e.target.value },
                        })
                      }
                      placeholder="Optional note when individual names aren't published"
                      className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Candidate Placement Records List + Editor */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-white">
                    Placed Candidate Details ({(formData.placement?.students || []).length})
                  </Label>
                </div>

                {(formData.placement?.students || []).length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {(formData.placement?.students || []).map((st) => (
                      <div
                        key={st.id}
                        className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border text-xs ${
                          editingStudentId === st.id
                            ? "border-blue-500 bg-blue-950/30"
                            : "border-slate-700 bg-slate-800/70"
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white">{st.studentName}</span>
                            <Badge className="bg-blue-600/20 text-blue-300 text-[10px]">{st.company}</Badge>
                            <Badge className="bg-emerald-600/20 text-emerald-300 text-[10px]">₹{st.packageLPA} LPA</Badge>
                            <Badge variant="outline" className="text-[10px] border-slate-600 text-slate-300">
                              {st.role}
                            </Badge>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Placed: <strong className="text-slate-200">{st.placedDate || st.year}</strong> •{" "}
                            {st.verified ? "✓ Verified" : "Unverified"} • {st.verificationSource}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStartEditCandidate(st)}
                            className="h-7 w-7 p-0 text-blue-400 hover:text-blue-300"
                            title="Edit candidate"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteCandidate(st.id)}
                            className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                            title="Delete candidate"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add / Edit Candidate Subform */}
                <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-emerald-300">
                      {editingStudentId ? "Edit Candidate Placement Record" : "+ Add Placed Candidate Record"}
                    </h5>
                    {editingStudentId && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={resetCandidateForm}
                        className="h-6 text-[11px] text-slate-400"
                      >
                        Cancel Edit
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <Label className="text-[11px] text-slate-300">Candidate Name *</Label>
                      <Input
                        value={candName}
                        onChange={(e) => setCandName(e.target.value)}
                        placeholder="e.g. Kavya Agrawal"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-slate-300">Company Placed *</Label>
                      <Input
                        value={candCompany}
                        onChange={(e) => setCandCompany(e.target.value)}
                        placeholder="e.g. Google / ProDesk IT"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-slate-300">Package (LPA)</Label>
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={candPackage}
                        onChange={(e) => setCandPackage(e.target.value.replace(/[^0-9.]/g, ""))}
                        placeholder="e.g. 26.75"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-slate-300">Post / Role</Label>
                      <Input
                        value={candRole}
                        onChange={(e) => setCandRole(e.target.value)}
                        placeholder="e.g. Software Engineer"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-slate-300">When Placed (Date / Drive)</Label>
                      <Input
                        value={candPlacedDate}
                        onChange={(e) => setCandPlacedDate(e.target.value)}
                        placeholder="e.g. May 2025 or 2025-04-12"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-slate-300">Placement Year</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        value={candYear}
                        onChange={(e) => setCandYear(e.target.value.replace(/\D/g, ""))}
                        placeholder="2025"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[11px] text-slate-300">Verification Source</Label>
                      <Input
                        value={candSource}
                        onChange={(e) => setCandSource(e.target.value)}
                        placeholder="e.g. Official Placement Cell / HR Confirmation"
                        className="mt-1 bg-slate-900 border-slate-700 text-white text-xs"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={candVerified}
                          onChange={(e) => setCandVerified(e.target.checked)}
                          className="h-4 w-4 rounded"
                        />
                        <span>Verified by CareerMap</span>
                      </label>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={handleSaveCandidate}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {editingStudentId ? "Save Candidate Changes" : "Add Candidate to Placement Table"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="border-t border-slate-800 pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-700 text-slate-300 hover:bg-slate-800 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold gap-2">
              <CheckCircle2 className="h-4 w-4" /> Save Institute Profile
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
