import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDataStore, getStageColor } from "@/lib/data-service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Search,
  Compass,
  Sparkles,
  CheckCircle2,
  BookmarkCheck,
  Target,
  ArrowRight,
  Layers,
  X,
} from "lucide-react";
import ProfessionDetailModal from "@/components/career/ProfessionDetailModal";
import StudentAccountModal from "@/components/StudentAccountModal";
import {
  loadActiveStudentProfile,
  saveStudentProfile,
  setPendingGoalSaveDraft,
} from "@/lib/student-account";

interface ExtendedProfessionSpec {
  id: string;
  title: string;
  subtitle: string;
  field: string;
  level: string;
  color: string;
  salary: string;
  growth: string;
  demand: string;
  description: string;
}

const EXTRA_PROFESSIONS: ExtendedProfessionSpec[] = [
  {
    id: "medical-doctor",
    title: "Medical Doctor (MBBS / MD)",
    subtitle: "Clinical Practice & Surgery",
    field: "healthcare",
    level: "undergraduate",
    color: "from-rose-500 to-pink-600",
    salary: "₹10 - 55+ LPA",
    growth: "High Stability (+16%)",
    demand: "Very High",
    description:
      "Qualify NEET-UG for AIIMS, IMS-BHU, KGMU or CMC Vellore, complete 5.5-year MBBS + internship, and specialize via NEET-PG/INI-CET.",
  },
  {
    id: "lawyer-judiciary",
    title: "Corporate Lawyer / Judiciary",
    subtitle: "CLAT, NLUs & Legal Advisory",
    field: "education",
    level: "undergraduate",
    color: "from-amber-600 to-orange-600",
    salary: "₹8 - 45 LPA",
    growth: "High Growth (+14%)",
    demand: "High",
    description:
      "Clear CLAT or AILET after Class 12 for 5-year BA LLB (NLUs, BHU, DU) entering Tier-1 law firms, litigation, or judicial services.",
  },
  {
    id: "cybersecurity-architect",
    title: "Cybersecurity & Cloud Security",
    subtitle: "SOC, AppSec & Zero Trust",
    field: "technology",
    level: "undergraduate",
    color: "from-cyan-600 to-blue-700",
    salary: "₹9 - 42 LPA",
    growth: "Very High (+28%)",
    demand: "Very High",
    description:
      "Master Linux, networking, cloud IAM, ethical hacking (OSCP/CEH), and secure architecture across fintech, SaaS, and defense teams.",
  },
  {
    id: "aerospace-robotics",
    title: "Aerospace & Robotics Engineer",
    subtitle: "Autonomous Drones & Avionics",
    field: "technology",
    level: "undergraduate",
    color: "from-indigo-600 to-violet-700",
    salary: "₹8 - 38 LPA",
    growth: "High Growth (+20%)",
    demand: "High",
    description:
      "Study Aerospace/Mechanical/Mechatronics at IIT Madras, IIT Bombay, IIT Kanpur, or BITS — work with ISRO, defense startups, and EV robotics.",
  },
  {
    id: "ux-product-designer",
    title: "UI/UX & Product Designer",
    subtitle: "Human-Computer Interaction",
    field: "creative",
    level: "undergraduate",
    color: "from-fuchsia-500 to-purple-600",
    salary: "₹7 - 36 LPA",
    growth: "Fast Growth (+22%)",
    demand: "Very High",
    description:
      "Crack UCEED/NID for B.Des or transition from CS/Arts with Figma design systems, user research, and interactive product prototyping.",
  },
  {
    id: "biotech-pharma",
    title: "Biotechnology & Bio-Researcher",
    subtitle: "Genomics, Pharma & Clinical R&D",
    field: "healthcare",
    level: "postgraduate",
    color: "from-emerald-500 to-teal-600",
    salary: "₹6 - 28 LPA",
    growth: "Steady Growth (+15%)",
    demand: "High",
    description:
      "Pursue B.Tech Biotech, B.Pharm, or BS-MS via IISER/IAT and IIT JAM/GATE into biologics, bioinformatics, and vaccine R&D.",
  },
  {
    id: "cloud-devops-sre",
    title: "Cloud & DevOps / SRE Engineer",
    subtitle: "Kubernetes, AWS & Platform Scale",
    field: "technology",
    level: "undergraduate",
    color: "from-sky-500 to-indigo-600",
    salary: "₹10 - 45 LPA",
    growth: "Very High (+24%)",
    demand: "Very High",
    description:
      "Automate CI/CD pipelines, distributed infrastructure, observability, and Kubernetes clusters for global SaaS engineering teams.",
  },
  {
    id: "investment-banker-finance",
    title: "Finance, CA & Investment Banking",
    subtitle: "Valuation, M&A & FinTech",
    field: "commerce",
    level: "undergraduate",
    color: "from-yellow-600 to-amber-700",
    salary: "₹10 - 65 LPA",
    growth: "High Growth (+17%)",
    demand: "Very High",
    description:
      "Combine B.Com (Hons)/BBA (SRCC, NMIMS, Christ), CA/CFA, or MBA (IIM C/L, XLRI) for equity research, PE/VC, and corporate finance.",
  },
];

export default function InteractiveCareerMap() {
  const { careerMapData } = useDataStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedField, setSelectedField] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [activeStudent, setActiveStudent] = useState(() => loadActiveStudentProfile());
  const [targetProfessions, setTargetProfessions] = useState<string[]>(
    () => loadActiveStudentProfile()?.targetProfessions || []
  );
  const [prefsSavedFeedback, setPrefsSavedFeedback] = useState(false);

  useEffect(() => {
    const syncStudent = () => {
      const s = loadActiveStudentProfile();
      setActiveStudent(s);
      if (s?.targetProfessions && s.targetProfessions.length > 0) {
        setTargetProfessions(s.targetProfessions);
      }
    };
    window.addEventListener("student-account-updated", syncStudent);
    return () => window.removeEventListener("student-account-updated", syncStudent);
  }, []);

  const careerFields = [
    { value: "technology", label: "Technology & Engineering", color: "from-blue-500 to-indigo-500" },
    { value: "healthcare", label: "Healthcare & Biotech", color: "from-red-500 to-pink-500" },
    { value: "commerce", label: "Commerce, Finance & MBA", color: "from-yellow-500 to-orange-500" },
    { value: "creative", label: "Creative & Product Design", color: "from-purple-500 to-pink-500" },
    { value: "education", label: "Law, Civil Services & Edu", color: "from-green-500 to-emerald-500" },
  ];

  const educationLevels = [
    { value: "school", label: "School Level (10th-12th)" },
    { value: "undergraduate", label: "Undergraduate" },
    { value: "postgraduate", label: "Postgraduate" },
    { value: "professional", label: "Professional Level" },
  ];

  const getCareerSubtitle = (id: string): string => {
    const subtitles: Record<string, string> = {
      "software-engineer": "Build Scalable Systems",
      "data-scientist": "AI & Machine Learning",
      "chartered-accountant": "Financial Mastery",
      "medical-doctor": "Heal & Save Lives",
      "digital-marketer": "Connect Brands & People",
      "civil-servant": "IAS, IPS & Governance",
      "graphic-designer": "Visual Storytelling",
      "teacher-educator": "Shape Future Minds",
      entrepreneur: "Startups & Leadership",
    };
    return subtitles[id] || "High-Impact Career Path";
  };

  const getCareerField = (stream: string, title = ""): string => {
    const s = `${stream} ${title}`.toLowerCase();
    if (s.includes("med") || s.includes("doctor") || s.includes("bio") || s.includes("health")) return "healthcare";
    if (s.includes("commerce") || s.includes("bank") || s.includes("account") || s.includes("fin")) return "commerce";
    if (s.includes("art") || s.includes("design") || s.includes("market")) return "creative";
    if (s.includes("civil") || s.includes("teach") || s.includes("law")) return "education";
    return "technology";
  };

  const getGradientFromColor = (color: string): string => {
    if (color.includes("blue")) return "from-blue-500 to-indigo-600";
    if (color.includes("green")) return "from-green-500 to-emerald-600";
    if (color.includes("purple")) return "from-purple-500 to-pink-600";
    if (color.includes("orange")) return "from-yellow-500 to-orange-600";
    return "from-blue-500 to-purple-600";
  };

  const generateCareerNodes = () => {
    const centerNode = {
      id: "center",
      title: "You",
      subtitle: activeStudent?.educationLevel ? activeStudent.educationLevel.split(" ")[0] : "Start Your Journey",
      x: 50,
      y: 50,
      type: "center" as const,
      field: "center",
      level: "center",
      color: "bg-gradient-to-r from-career-primary to-career-secondary",
      salary: "",
      growth: "N/A",
      demand: "N/A",
      description: "Your central launchpad — click any profession node to explore degrees, exams, and salaries.",
    };

    const baseCareers = (careerMapData?.careers || []).map((career) => {
      const stageColor = getStageColor(career.preferred_stream);
      return {
        id: career.id,
        title: career.title,
        subtitle: getCareerSubtitle(career.id),
        field: getCareerField(career.preferred_stream, career.title),
        level: "undergraduate",
        color: getGradientFromColor(stageColor),
        salary: (career as any).salary_range_inr || "₹8 - 35 LPA",
        growth: (career as any).growth_projection || "High Growth (+18%)",
        demand: (career as any).market_demand || "High",
        description: (career as any).description || "Professional career path with high industry impact.",
      };
    });

    const existingTitles = new Set(baseCareers.map((c) => c.title.toLowerCase()));
    const mergedList = [
      ...baseCareers,
      ...EXTRA_PROFESSIONS.filter((p) => !existingTitles.has(p.title.toLowerCase())),
    ];

    const positionedNodes = mergedList.map((career, index) => {
      // Two concentric rings so 14+ professions don't collide in desktop radial universe
      const isInner = index < 6;
      const ringCount = isInner ? Math.min(6, mergedList.length) : mergedList.length - 6;
      const ringIndex = isInner ? index : index - 6;
      const angle = (ringIndex * 2 * Math.PI) / Math.max(1, ringCount) + (isInner ? 0 : Math.PI / ringCount);
      const radius = isInner ? 24 : 42;
      const x = 50 + radius * Math.cos(angle);
      const y = 50 + radius * Math.sin(angle);

      return {
        id: career.id,
        title: career.title,
        subtitle: career.subtitle,
        x: Math.max(9, Math.min(91, x)),
        y: Math.max(10, Math.min(90, y)),
        type: "career" as const,
        field: career.field,
        level: career.level,
        color: `bg-gradient-to-r ${career.color}`,
        salary: career.salary,
        growth: career.growth,
        demand: career.demand,
        description: career.description,
      };
    });

    return [centerNode, ...positionedNodes];
  };

  const allNodes = generateCareerNodes();
  const professionOnlyNodes = allNodes.filter((n) => n.type === "career");

  const activeRoleId = searchParams.get("role");
  const activeStageParam = searchParams.get("stage");
  const selectedProfessionForDetail = activeRoleId
    ? professionOnlyNodes.find((n) => n.id === activeRoleId) || null
    : null;
  const selectedStageIndex =
    activeStageParam !== null && !Number.isNaN(Number(activeStageParam))
      ? Number(activeStageParam)
      : null;

  const openProfessionDetail = (node: { id: string }) => {
    setSearchParams({ role: node.id });
  };

  const handleSelectStage = (idx: number | null) => {
    if (!activeRoleId) return;
    if (idx === null) {
      if (activeStageParam !== null) {
        navigate(-1);
      } else {
        setSearchParams({ role: activeRoleId });
      }
    } else {
      setSearchParams({ role: activeRoleId, stage: String(idx) });
    }
  };

  const closeProfessionDetail = () => {
    if (activeStageParam !== null) {
      setSearchParams({});
    } else if (activeRoleId) {
      navigate(-1);
    }
  };

  const isTargetProfession = (title: string) =>
    targetProfessions.some((tp) => tp.trim().toLowerCase() === title.trim().toLowerCase());

  const toggleTargetProfession = (title: string) => {
    setPrefsSavedFeedback(false);
    setTargetProfessions((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const handleSaveTargetProfessions = async () => {
    const active = loadActiveStudentProfile();
    if (active) {
      const updated = await saveStudentProfile({
        ...active,
        targetProfessions,
      });
      setActiveStudent(updated);
      setPrefsSavedFeedback(true);
      setTimeout(() => setPrefsSavedFeedback(false), 3000);
    } else {
      setPendingGoalSaveDraft({ targetProfessions });
      setIsAccountModalOpen(true);
    }
  };

  const filteredNodes = allNodes.filter((node) => {
    if (node.type === "center") return true;
    const matchesSearch =
      node.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.subtitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesField = selectedField === "all" || node.field === selectedField;
    const matchesLevel = selectedLevel === "all" || node.level === selectedLevel;
    return matchesSearch && matchesField && matchesLevel;
  });

  const pathways = filteredNodes
    .filter((node) => node.type === "career")
    .map((node) => ({
      from: "center",
      to: node.id,
      highlighted: isTargetProfession(node.title),
    }));

  const selectedPersonalizedNodes = professionOnlyNodes.filter((n) => isTargetProfession(n.title));

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header Bar (Compact on phone) */}
      <div className="border-b bg-background/95 backdrop-blur-sm py-2.5 sm:py-4 px-3 sm:px-4">
        <div className="container max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-career-primary to-purple-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-foreground">
                  Interactive Career Map
                </h1>
                <Badge variant="secondary" className="text-[10px] py-0 font-medium">
                  {professionOnlyNodes.length} Professions
                </Badge>
              </div>
              <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-1">
                Compare career paths or tap any profession card for full milestones.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsAccountModalOpen(true)}
              variant="outline"
              className="text-[11px] sm:text-xs h-7 sm:h-8 border-blue-500/40 text-blue-600 dark:text-blue-400 font-semibold"
            >
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 text-amber-500" />
              {activeStudent ? `Synced: ${activeStudent.name || activeStudent.studentId}` : "Sign In to Sync"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <section className="py-3 sm:py-6 px-3 sm:px-4">
        <div className="container max-w-7xl mx-auto space-y-3 sm:space-y-6">
          {/* Multi-Profession Preference Picker & Personalization (Compact horizontal scroll on mobile) */}
          <Card className="border border-blue-200 dark:border-blue-900 bg-gradient-to-r from-blue-50/70 via-indigo-50/60 to-purple-50/60 dark:from-blue-950/30 dark:via-indigo-950/20 dark:to-purple-950/20">
            <CardContent className="p-3 sm:p-5 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600 shrink-0" />
                    Pick Target Professions (Multi-Select)
                  </h2>
                  <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-1 sm:line-clamp-none">
                    {activeStudent?.targetProfessions && activeStudent.targetProfessions.length > 0
                      ? "Showing your saved preferences below."
                      : "Tap 2–4 professions to compare & save to your Student ID."}
                  </p>
                </div>

                {targetProfessions.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    {prefsSavedFeedback ? (
                      <Badge className="bg-emerald-600 text-white text-[11px] gap-1 py-0.5 px-2">
                        <CheckCircle2 className="h-3 w-3" /> Saved
                      </Badge>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleSaveTargetProfessions}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] h-7 sm:h-8 gap-1"
                      >
                        <BookmarkCheck className="h-3 w-3" />
                        {activeStudent ? "Save Selected" : "Save via Login"}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1">
                {professionOnlyNodes.map((prof) => {
                  const selected = isTargetProfession(prof.title);
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => toggleTargetProfession(prof.title)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                        selected
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-background/80 hover:bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {selected && <CheckCircle2 className="h-3 w-3" />}
                      {prof.title}
                    </button>
                  );
                })}
              </div>

              {/* Personalized Multi-Profession Highlights */}
              {selectedPersonalizedNodes.length > 0 && (
                <div className="pt-2 border-t border-border/60">
                  <div className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-indigo-600" />
                    Your Personalized Multi-Profession Roadmap ({selectedPersonalizedNodes.length} Selected)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {selectedPersonalizedNodes.map((node) => (
                      <div
                        key={`pref_${node.id}`}
                        onClick={() => openProfessionDetail(node)}
                        className="p-3 rounded-xl border border-blue-300 dark:border-blue-800 bg-card hover:shadow-md transition-all cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs text-foreground">{node.title}</span>
                          <Badge className="bg-emerald-600 text-white text-[10px] shrink-0">{node.salary}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2">{node.description}</p>
                        <div className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                          Open Milestones & Top Colleges <ArrowRight className="h-3 w-3" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Controls Bar */}
          <div className="bg-card p-4 rounded-2xl shadow-sm border space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Search professions, skills or packages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-8 text-xs h-9"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      setSearchTerm("");
                      e.currentTarget.parentElement?.querySelector("input")?.focus();
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full hover:bg-muted"
                    aria-label="Clear profession search"
                    title="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div>
                <Select value={selectedField} onValueChange={setSelectedField}>
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue placeholder="All Career Fields" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Fields</SelectItem>
                    {careerFields.map((field) => (
                      <SelectItem key={field.value} value={field.value}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue placeholder="All Education Levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    {educationLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Map Layout Grid */}
          <div className="grid lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Mobile Compact Domain Strip */}
            <div className="lg:hidden flex overflow-x-auto gap-1.5 pb-1">
              <button
                type="button"
                onClick={() => setSelectedField("all")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                  selectedField === "all"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-card text-muted-foreground border-border"
                }`}
              >
                All Domains ({professionOnlyNodes.length})
              </button>
              {careerFields.map((field) => (
                <button
                  type="button"
                  key={`m_${field.value}`}
                  onClick={() => setSelectedField(field.value)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    selectedField === field.value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-card text-muted-foreground border-border"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${field.color} shrink-0`} />
                  {field.label}
                </button>
              ))}
            </div>

            {/* Sidebar Guide (Desktop only so mobile stays compact) */}
            <div className="hidden lg:block space-y-4">
              <Card className="border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-blue-600" /> Map Navigation Guide
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs text-muted-foreground">
                  <p>• <strong>Multi-Target:</strong> Check 2+ professions above to highlight your personalized links.</p>
                  <p>• <strong>Profession Dossier:</strong> Click any node or card to open degree path, exams & top colleges.</p>
                </CardContent>
              </Card>

              <Card className="border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold">Career Domains</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedField("all")}
                    className={`w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedField === "all" ? "bg-muted font-bold text-foreground" : "hover:bg-muted/50 text-muted-foreground"
                    }`}
                  >
                    All Domains ({professionOnlyNodes.length})
                  </button>
                  {careerFields.map((field) => (
                    <button
                      type="button"
                      key={field.value}
                      onClick={() => setSelectedField(field.value)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
                        selectedField === field.value
                          ? "bg-muted font-bold text-foreground"
                          : "hover:bg-muted/50 text-muted-foreground"
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${field.color} shrink-0`} />
                      <span>{field.label}</span>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Interactive Map Canvas (Desktop/Tablet) + Clean Card Grid (All screens, primary on Mobile) */}
            <div className="lg:col-span-3 space-y-6">
              {/* Visual Universe hidden on narrow phones (< 768px) to avoid node collisions */}
              <Card className="hidden md:block border shadow-xl overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                      <MapPin className="h-4 w-4 text-blue-600" />
                      Visual Career Universe
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">
                      Click any node to open full profession roadmap
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="relative h-[660px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 overflow-hidden border-t">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      {pathways.map((path, index) => {
                        const fromNode = filteredNodes.find((n) => n.id === path.from);
                        const toNode = filteredNodes.find((n) => n.id === path.to);
                        if (!fromNode || !toNode) return null;

                        return (
                          <line
                            key={index}
                            x1={`${fromNode.x}%`}
                            y1={`${fromNode.y}%`}
                            x2={`${toNode.x}%`}
                            y2={`${toNode.y}%`}
                            className={
                              path.highlighted
                                ? "stroke-amber-500 stroke-[3] opacity-80"
                                : "stroke-career-primary stroke-2 opacity-25"
                            }
                            strokeDasharray={path.highlighted ? undefined : "5,5"}
                          />
                        );
                      })}
                    </svg>

                    {filteredNodes.map((node) => {
                      const highlighted = node.type === "career" && isTargetProfession(node.title);
                      return (
                        <div
                          key={node.id}
                          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-110 hover:z-20"
                          style={{ left: `${node.x}%`, top: `${node.y}%` }}
                          onMouseEnter={() => setHoveredNode(node.id)}
                          onMouseLeave={() => setHoveredNode(null)}
                          onClick={() => {
                            if (node.type !== "center") {
                              openProfessionDetail(node);
                            }
                          }}
                        >
                          {hoveredNode === node.id && node.type !== "center" && (
                            <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap bg-slate-900/95 text-white text-[10px] font-semibold py-1 px-2.5 rounded-full shadow-lg border border-slate-700 pointer-events-none flex items-center gap-1.5">
                              <Sparkles className="h-3 w-3 text-amber-400" />
                              <span>{node.title}</span>
                              <span className="opacity-50">•</span>
                              <span className="text-emerald-400">{node.salary}</span>
                            </div>
                          )}

                          <div
                            className={`relative ${node.color} text-white rounded-xl p-2.5 shadow-lg text-center select-none ${
                              node.type === "center"
                                ? "w-20 h-20 flex items-center justify-center rounded-2xl"
                                : "w-[138px]"
                            } ${highlighted ? "ring-4 ring-amber-400 shadow-amber-500/30" : ""}`}
                          >
                            {node.type === "center" ? (
                              <div>
                                <div className="text-lg font-black">You</div>
                                <div className="text-[10px] opacity-85 line-clamp-1">{node.subtitle}</div>
                              </div>
                            ) : (
                              <div>
                                <h3 className="font-bold text-[11px] leading-tight line-clamp-2">{node.title}</h3>
                                {node.salary && (
                                  <div className="text-[10px] mt-1 bg-white/20 rounded px-1.5 py-0.5 font-semibold">
                                    {node.salary}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Responsive Card Directory of All Filtered Professions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground">
                    All Career Profiles ({filteredNodes.filter((n) => n.type === "career").length})
                  </h2>
                  <span className="text-[11px] text-muted-foreground">Tap any card for milestones & salary</span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {filteredNodes
                    .filter((n) => n.type === "career")
                    .map((node) => {
                      const highlighted = isTargetProfession(node.title);
                      return (
                        <Card
                          key={`card_${node.id}`}
                          onClick={() => openProfessionDetail(node)}
                          className={`cursor-pointer transition-all hover:shadow-md flex flex-col justify-between ${
                            highlighted ? "border-2 border-blue-500 bg-blue-50/40 dark:bg-blue-950/20" : ""
                          }`}
                        >
                          <CardContent className="p-2.5 sm:p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                            <div className="space-y-1 min-w-0">
                              <h3 className="font-bold text-xs sm:text-sm text-foreground leading-snug line-clamp-2">
                                {node.title}
                              </h3>
                              <div>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {node.salary}
                                </Badge>
                              </div>
                            </div>
                            <p className="hidden sm:line-clamp-2 text-[11px] text-muted-foreground">{node.description}</p>
                            <div className="flex items-center justify-between pt-1 text-[10px] sm:text-[11px] gap-1">
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold truncate">{node.growth}</span>
                              <span className="text-blue-600 dark:text-blue-400 font-medium shrink-0">View →</span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProfessionDetailModal
        isOpen={!!selectedProfessionForDetail}
        onClose={closeProfessionDetail}
        selectedStageIndex={selectedStageIndex}
        onSelectStage={handleSelectStage}
        onOpenAccountLogin={() => setIsAccountModalOpen(true)}
        isStudentLoggedIn={!!activeStudent}
        profession={selectedProfessionForDetail}
      />

      <StudentAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </div>
  );
}
