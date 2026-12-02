import React, { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Building,
  Target,
  CheckCircle2,
  MapPin,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import {
  queryInstitutes,
  getAvailableCountries,
  formatPackageLPA,
  EducationLevel,
} from "@/lib/institutes-dataset";

interface ProfessionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStageIndex?: number | null;
  onSelectStage?: (index: number | null) => void;
  onOpenAccountLogin?: () => void;
  isStudentLoggedIn?: boolean;
  profession: {
    id: string;
    title: string;
    subtitle?: string;
    field?: string;
    salary?: string;
    growth?: string;
    demand?: string;
    description?: string;
    color?: string;
  } | null;
}

interface StageMilestone {
  stage: string;
  shortTag: string;
  action: string;
  whatToStudy: string[];
  courses: string[];
  exams: string[];
  levelFilter: "all" | EducationLevel;
}

function buildRoleMilestones(profession: NonNullable<ProfessionDetailModalProps["profession"]>): StageMilestone[] {
  const titleLower = profession.title.toLowerCase();
  const field = (profession.field || "technology").toLowerCase();

  if (field === "healthcare" || titleLower.includes("doctor") || titleLower.includes("mbbs")) {
    return [
      {
        stage: "Stage 1: Class 9th–10th Foundation",
        shortTag: "School Base",
        action: "Build conceptual clarity in NCERT Biology, Chemistry & Physics while maintaining 85%+ overall.",
        whatToStudy: ["NCERT Class 9–10 Science", "Human Physiology basics", "Basic Genetics & Cell Biology"],
        courses: ["CBSE / ICSE / IB Science", "NSEJS / Olympiad Foundations"],
        exams: ["CBSE / ICSE / State Board 10th", "NSEJS"],
        levelFilter: "class_8_10",
      },
      {
        stage: "Stage 2: Class 11th–12th (PCB Stream)",
        shortTag: "11th–12th PCB",
        action: "Master NCERT Physics, Organic Chemistry & Biology line-by-line with timed MCQ practice.",
        whatToStudy: ["Biology (Botany + Zoology)", "Organic & Physical Chemistry", "Mechanics & Modern Physics"],
        courses: ["Class 11–12 PCB", "Biotechnology / Applied Math elective"],
        exams: ["NEET-UG", "AIIMS / JIPMER (via NEET)", "CUET (B.Sc Allied Backup)"],
        levelFilter: "class_11_12",
      },
      {
        stage: "Stage 3: Medical Degree & Clinical Internship",
        shortTag: "UG Medical",
        action: "Complete 4.5 years coursework + 1 year compulsory rotating medical internship.",
        whatToStudy: ["Anatomy, Physiology, Biochemistry", "Pathology & Pharmacology", "Medicine, Surgery & Pediatrics"],
        courses: ["MBBS (5.5 yrs)", "BDS / BPT / B.Sc Nursing", "MD / BS-MD (US/UK)"],
        exams: ["NEET-UG", "UCAT / MCAT (Abroad)", "USMLE Step 1 / NEXT"],
        levelFilter: "ug",
      },
      {
        stage: "Stage 4: PG Specialization & Super-Specialty",
        shortTag: "PG / Residency",
        action: "Specialize via MD/MS residency, publish clinical research, or join premier hospital chains.",
        whatToStudy: ["Internal Medicine / General Surgery", "Cardiology / Neurology / Radiology", "Hospital Management"],
        courses: ["MD / MS (3 yrs)", "DM / M.Ch", "MPH / Fellowship"],
        exams: ["NEET-PG", "INI-CET", "MRCP / USMLE Step 2"],
        levelFilter: "pg",
      },
    ];
  }

  if (field === "commerce" || titleLower.includes("finance") || titleLower.includes("accountant")) {
    return [
      {
        stage: "Stage 1: Class 9th–10th Quantitative Base",
        shortTag: "School Base",
        action: "Focus on Mathematics, percentages, ratios, and basic economics comprehension.",
        whatToStudy: ["Class 9–10 Mathematics", "Financial Literacy basics", "Statistics & Data Interpretation"],
        courses: ["CBSE / ICSE Standard Math", "Economics Foundation"],
        exams: ["Class 10th Boards", "Commerce Olympiad"],
        levelFilter: "class_8_10",
      },
      {
        stage: "Stage 2: Class 11th–12th Commerce + Applied Math",
        shortTag: "11th–12th Commerce",
        action: "Choose Commerce with Core/Applied Mathematics so DU BMS, IIM IPMAT & finance doors stay open.",
        whatToStudy: ["Accountancy & Balance Sheets", "Macro & Indian Economics", "Business Studies & Applied Math"],
        courses: ["Class 11–12 Commerce + Math", "CA Foundation Parallel Prep"],
        exams: ["CUET-UG (SRCC / SSCBS)", "IPMAT (IIM Indore/Rohtak)", "CA Foundation / SAT"],
        levelFilter: "class_11_12",
      },
      {
        stage: "Stage 3: Undergraduate Finance & Global Certs",
        shortTag: "UG + Certs",
        action: "Combine a top B.Com(H)/BBA/Economics degree with CFA Level 1, CA Intermediate, or Financial Modeling.",
        whatToStudy: ["Corporate Finance & Valuation", "Financial Modeling & Excel", "Auditing, Tax & Derivatives"],
        courses: ["B.Com (Hons) / BBA Finance / BA Economics", "B.Sc Finance (LSE / NYU)", "CA Articleship"],
        exams: ["CA Intermediate / ACCA", "CFA Level 1", "FRM Part 1"],
        levelFilter: "ug",
      },
      {
        stage: "Stage 4: MBA Finance / Investment Banking & CFO Track",
        shortTag: "PG & Executive",
        action: "Crack Tier-1 B-schools or complete CA Final + CFA Charter for IB, PE/VC, and FP&A leadership.",
        whatToStudy: ["M&A Valuation & LBO Modeling", "Portfolio Theory & Risk", "Strategic Management"],
        courses: ["MBA Finance (IIM A/B/C, XLRI, ISB)", "CA Final", "MS Finance (Abroad)"],
        exams: ["CAT / XAT / GMAT", "CA Final", "CFA Level 2 & 3"],
        levelFilter: "pg",
      },
    ];
  }

  if (field === "education" || titleLower.includes("law") || titleLower.includes("civil")) {
    return [
      {
        stage: "Stage 1: Class 9th–10th Reading & Civics",
        shortTag: "School Base",
        action: "Build daily reading habits (editorials, history, civics) and clear logical reasoning basics.",
        whatToStudy: ["NCERT History, Polity & Geography", "English Comprehension", "Debate & Essay Writing"],
        courses: ["CBSE / ICSE Humanities or Mixed Track", "Model UN / Debate Clubs"],
        exams: ["Class 10th Boards"],
        levelFilter: "class_8_10",
      },
      {
        stage: "Stage 2: Class 11th–12th & National Entrances",
        shortTag: "11th–12th Prep",
        action: "Target CLAT/AILET/CUET right after Class 11 so you enter National Law Universities or DU North Campus.",
        whatToStudy: ["Legal Reasoning & Constitution", "Current Affairs & Logical Reasoning", "Quantitative Techniques"],
        courses: ["Class 11–12 Humanities / Commerce / Science", "CLAT / CUET Integrated Prep"],
        exams: ["CLAT-UG", "AILET (NLU Delhi)", "CUET-UG (DU / BHU)"],
        levelFilter: "class_11_12",
      },
      {
        stage: "Stage 3: Integrated Law / Policy Graduation",
        shortTag: "UG Degree",
        action: "Complete internships at law firms, High Courts, think-tanks, and moot court competitions.",
        whatToStudy: ["Constitutional & Corporate Law", "Public Policy & Economics", "Moot Court Drafting"],
        courses: ["5-Yr BA/BBA LL.B (Hons)", "BA (Hons) Pol Sci / Economics", "B.A. Public Policy"],
        exams: ["AIBE (All India Bar)", "DU LL.B / NLSAT", "LSAT (US/Canada)"],
        levelFilter: "ug",
      },
      {
        stage: "Stage 4: LL.M / Judiciary / UPSC Civil Services",
        shortTag: "PG / UPSC / Firm",
        action: "Appear for UPSC CSE, Judicial Services, or pursue corporate M&A / Global LL.M.",
        whatToStudy: ["General Studies I–IV & Optional", "Mergers, Arbitration & Tax Law", "Administrative Jurisprudence"],
        courses: ["LL.M (NLUs / Oxford / Harvard)", "MPA / Master in Public Policy"],
        exams: ["UPSC CSE (IAS/IPS/IFS)", "State PCS-J Judiciary", "CLAT-PG"],
        levelFilter: "pg",
      },
    ];
  }

  if (field === "creative" || titleLower.includes("design") || titleLower.includes("market")) {
    return [
      {
        stage: "Stage 1: Class 9th–10th Visual & Digital Fluency",
        shortTag: "School Base",
        action: "Experiment with sketching, visual storytelling, basic photography, and free design tools.",
        whatToStudy: ["Color Theory & Composition", "Storytelling & Copywriting", "Basic Figma / Canva"],
        courses: ["CBSE Applied Arts / IT", "Foundation Sketching"],
        exams: ["Class 10th Boards"],
        levelFilter: "class_8_10",
      },
      {
        stage: "Stage 2: Class 11th–12th + Design Portfolio",
        shortTag: "11th–12th + UCEED",
        action: "Pair ANY stream with strong UCEED/NID portfolio practice so you keep IIT & NID design degrees open.",
        whatToStudy: ["Design Thinking & Ergonomics", "3D Visualization & Perspective", "Digital Illustration"],
        courses: ["Class 11–12 (Any Stream + Fine Arts/CS)", "Design Portfolio Prep"],
        exams: ["UCEED (IIT B/D/G)", "NID DAT Prelims", "NIFT Entrance"],
        levelFilter: "class_11_12",
      },
      {
        stage: "Stage 3: B.Des / UX / Brand Management Degree",
        shortTag: "UG Design/Media",
        action: "Build 3+ end-to-end UI/UX or product case studies and ship live client/startup freelance projects.",
        whatToStudy: ["Figma Prototyping & Design Systems", "User Research & Interaction Design", "Motion & Brand Strategy"],
        courses: ["B.Des (IIT/NID/NIFT)", "BBA Marketing / BMS", "BFA / BA Mass Comm"],
        exams: ["CEED (PG Design)", "Google UX / Meta Marketing Certs"],
        levelFilter: "ug",
      },
      {
        stage: "Stage 4: Product Design Lead / Growth Director",
        shortTag: "PG / Senior Role",
        action: "Move into Senior UX Architect, Creative Director, or Product Management at tech companies.",
        whatToStudy: ["AI-Assisted Design Workflows", "Growth Experimentation & CRO", "Product Strategy"],
        courses: ["M.Des (IDC IIT Bombay / NID)", "MBA Product & Marketing"],
        exams: ["CEED", "CAT / GMAT"],
        levelFilter: "pg",
      },
    ];
  }

  // Technology, Engineering, Cybersecurity, Robotics, Data Science (Default Tech track)
  return [
    {
      stage: "Stage 1: Class 9th–10th STEM & Coding Start",
      shortTag: "School Base",
      action: "Build strong Algebra, Geometry & Logic fundamentals while writing small Python/Web programs.",
      whatToStudy: ["NCERT Class 9–10 Maths & Physics", "Python / JavaScript basics", "Problem Solving & Algorithms"],
      courses: ["CBSE / ICSE / IB Foundation", "IOQM / NSO / Coding Olympiads"],
      exams: ["Class 10th Boards", "IOQM / NSEJS"],
      levelFilter: "class_8_10",
    },
    {
      stage: "Stage 2: Class 11th–12th (PCM + CS/IT)",
      shortTag: "11th–12th PCM",
      action: "Target JEE Main/Advanced, BITSAT, and state CETs with strong Calculus, Physics & Programming.",
      whatToStudy: ["Calculus, Vectors & Probability", "Mechanics, Electrostatics & Optics", "Data Structures Intro (C++/Python)"],
      courses: ["Class 11–12 PCM + Computer Science", "AP / IB HL Math & CS"],
      exams: ["JEE Main & Advanced", "BITSAT / VITEEE / MHT-CET", "SAT / CUET"],
      levelFilter: "class_11_12",
    },
    {
      stage: "Stage 3: B.Tech / B.S. Engineering & Projects",
      shortTag: "UG Tech",
      action: "Master DSA, OS, DBMS, Cloud & GenAI; deploy 4+ GitHub production apps and complete GSoC/summer internships.",
      whatToStudy: ["DSA & System Design", "Full-Stack / AI-ML / Cloud (AWS)", "Computer Networks & Security"],
      courses: ["B.Tech CS / IT / AI-ML / ECE", "BS Data Science (IIT Madras)", "BCA / MCA Integrated"],
      exams: ["GATE CSE/DA (for M.Tech/PSU)", "AWS / GCP Certifications"],
      levelFilter: "ug",
    },
    {
      stage: "Stage 4: Staff Engineer / M.S. / DeepTech Leadership",
      shortTag: "PG & Senior Roles",
      action: "Scale into Senior SWE, AI Research Scientist, or MS/PhD at global tech hubs (India, US, EU, SG).",
      whatToStudy: ["Distributed Systems Architecture", "LLM Fine-tuning & MLOps", "Engineering Management"],
      courses: ["M.Tech / MS Computer Science", "MBA Tech Management"],
      exams: ["GATE", "GRE (Abroad MS)"],
      levelFilter: "pg",
    },
  ];
}

export default function ProfessionDetailModal({
  isOpen,
  onClose,
  selectedStageIndex = null,
  onSelectStage,
  onOpenAccountLogin,
  isStudentLoggedIn = false,
  profession,
}: ProfessionDetailModalProps) {
  const navigate = useNavigate();
  const [internalStageIdx, setInternalStageIdx] = useState<number | null>(null);
  const [preferredCountry, setPreferredCountry] = useState<string>("all");
  const [preferredCity, setPreferredCity] = useState<string>("all");
  const [maxBudgetINR, setMaxBudgetINR] = useState<number>(800000);

  const activeStageIdx =
    selectedStageIndex !== undefined ? selectedStageIndex : internalStageIdx;

  const setStage = (idx: number | null) => {
    setInternalStageIdx(idx);
    onSelectStage?.(idx);
  };

  const milestones = useMemo(
    () => (profession ? buildRoleMilestones(profession) : []),
    [profession]
  );

  const countries = useMemo(() => getAvailableCountries().slice(0, 14), []);

  const stageObj =
    activeStageIdx !== null && milestones[activeStageIdx]
      ? milestones[activeStageIdx]
      : null;

  const matchingInstitutes = useMemo(() => {
    if (!profession || !stageObj) return [];
    const results = queryInstitutes({
      country: preferredCountry !== "all" ? preferredCountry : "all",
      city: preferredCity !== "all" ? preferredCity : "all",
      level: stageObj.levelFilter,
      maxFee: maxBudgetINR > 0 ? maxBudgetINR : undefined,
      sortBy: "rank",
    });
    return results.slice(0, 6);
  }, [profession, stageObj, preferredCountry, preferredCity, maxBudgetINR]);

  const cityChoices = useMemo(() => {
    const sample = queryInstitutes({
      country: preferredCountry !== "all" ? preferredCountry : "all",
    });
    const map = new Map<string, number>();
    for (const inst of sample) {
      map.set(inst.location.city, (map.get(inst.location.city) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([c]) => c);
  }, [preferredCountry]);

  if (!profession) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-3xl max-h-[90vh] overflow-y-auto p-0 border-0 shadow-2xl bg-card">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-4 sm:p-6 pr-11 rounded-t-lg relative">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {stageObj ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setStage(null)}
                    className="h-6 px-2 text-[11px] font-semibold gap-1 bg-white/95 text-slate-900 hover:bg-white"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    Back to {profession.title}
                  </Button>
                ) : (
                  <Badge className="bg-white/20 text-white border-white/30 text-[10px]">
                    Career Pathway Dossier
                  </Badge>
                )}
                {profession.demand && (
                  <Badge className="bg-emerald-500/30 text-emerald-200 border-emerald-400/40 text-[10px]">
                    {profession.demand} Demand
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-lg sm:text-2xl font-black text-white leading-tight">
                {stageObj ? stageObj.stage : profession.title}
              </DialogTitle>
              <DialogDescription className="text-blue-100 text-xs">
                {stageObj ? `Milestone for ${profession.title}` : profession.subtitle}
              </DialogDescription>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 hidden sm:flex items-center justify-center border border-white/20 flex-shrink-0">
              <Briefcase className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
          </div>
        </div>

        {/* Body */}
        {stageObj ? (
          /* CLICKED STAGE DEEP-DIVE VIEW + CITY & BUDGET INSTITUTE FINDER */
          <div className="p-4 sm:p-6 space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-800 space-y-2">
              <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                <Target className="h-4 w-4 text-blue-600" />
                Action Plan for {stageObj.stage}
              </div>
              <p className="text-muted-foreground leading-relaxed">{stageObj.action}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border bg-muted/20 space-y-1.5">
                <div className="font-bold text-foreground">What to Study</div>
                <ul className="space-y-1 text-[11px] text-muted-foreground">
                  {stageObj.whatToStudy.map((s) => (
                    <li key={s} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-xl border bg-muted/20 space-y-1.5">
                <div className="font-bold text-foreground">Courses / Streams</div>
                <div className="flex flex-wrap gap-1">
                  {stageObj.courses.map((c) => (
                    <Badge key={c} variant="secondary" className="text-[10px]">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl border bg-muted/20 space-y-1.5">
                <div className="font-bold text-foreground">Key Exams</div>
                <div className="flex flex-wrap gap-1">
                  {stageObj.exams.map((ex) => (
                    <Badge key={ex} className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 text-[10px]">
                      {ex}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Preferred City/Country + Max Budget Range Slider */}
            <div className="p-3.5 rounded-xl border bg-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                  Institutes Matching Your City & Annual Budget
                </div>
                <Badge variant="outline" className="text-[10px]">
                  Max Budget: ₹{maxBudgetINR >= 100000 ? `${(maxBudgetINR / 100000).toFixed(1)}L` : `${(maxBudgetINR / 1000).toFixed(0)}K`}/yr
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                    Country
                  </label>
                  <select
                    value={preferredCountry}
                    onChange={(e) => {
                      setPreferredCountry(e.target.value);
                      setPreferredCity("all");
                    }}
                    className="w-full h-8 px-2.5 border rounded-md bg-background text-xs"
                  >
                    <option value="all">All Countries (India &amp; Global)</option>
                    {countries.map((c) => (
                      <option key={c.country} value={c.country}>
                        {c.country} ({c.count})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                    Preferred City
                  </label>
                  <select
                    value={preferredCity}
                    onChange={(e) => setPreferredCity(e.target.value)}
                    className="w-full h-8 px-2.5 border rounded-md bg-background text-xs"
                  >
                    <option value="all">Any City</option>
                    {cityChoices.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground flex justify-between mb-1">
                    <span>Annual Fee Limit</span>
                    <span className="font-bold text-blue-600">
                      ₹{maxBudgetINR >= 100000 ? `${(maxBudgetINR / 100000).toFixed(1)}L` : `${(maxBudgetINR / 1000).toFixed(0)}K`}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={50000}
                    max={5000000}
                    step={50000}
                    value={maxBudgetINR}
                    onChange={(e) => setMaxBudgetINR(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>

              {matchingInstitutes.length === 0 ? (
                <div className="p-3 rounded-lg bg-muted/40 text-center text-[11px] text-muted-foreground">
                  No listed institutes under ₹{maxBudgetINR.toLocaleString("en-IN")}/yr in this location filter. Slide budget higher or switch city to "Any City".
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matchingInstitutes.map((inst) => (
                    <div
                      key={inst.id}
                      onClick={() => {
                        onClose();
                        navigate(`/institute/${inst.id}`);
                      }}
                      className="p-2.5 rounded-lg border hover:border-blue-500 cursor-pointer transition-colors bg-muted/20 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-foreground truncate">{inst.name}</div>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-blue-500 shrink-0" />
                          <span className="truncate">{inst.location.city}, {inst.location.country || "India"}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-blue-700 dark:text-blue-300 text-[11px]">
                          ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                        </div>
                        {inst.type !== "school" && (
                          <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                            Avg: {formatPackageLPA(inst.placement.averagePackageLPA)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStage(null)}
                className="text-xs gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to All Stages
              </Button>
              <div className="flex flex-wrap gap-2">
                {onOpenAccountLogin && !isStudentLoggedIn && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onOpenAccountLogin}
                    className="text-xs gap-1 border-blue-400 text-blue-600"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Sign In to Save (Optional)
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() => {
                    onClose();
                    navigate(`/institutes?level=${stageObj.levelFilter}`);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5"
                >
                  <Building className="h-3.5 w-3.5" />
                  Browse Full Stage Directory
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-5 text-xs">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
                <span className="text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> Typical Package (CTC)
                </span>
                <div className="text-base font-bold text-emerald-900 dark:text-emerald-200 mt-1">
                  {profession.salary || "₹8 - 35 LPA"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                <span className="text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5 text-blue-600" /> Growth Projection
                </span>
                <div className="text-base font-bold text-blue-900 dark:text-blue-200 mt-1">
                  {profession.growth || "High Growth (+18%)"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 col-span-2 sm:col-span-1">
                <span className="text-muted-foreground flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-purple-600" /> Min. Education
                </span>
                <div className="text-base font-bold text-purple-900 dark:text-purple-200 mt-1">
                  Bachelor's / Professional Degree
                </div>
              </div>
            </div>

            {/* Overview */}
            {profession.description && (
              <div className="space-y-1.5">
                <h4 className="font-bold text-foreground">Role Overview & Responsibilities:</h4>
                <p className="text-muted-foreground leading-relaxed">
                  {profession.description}
                </p>
              </div>
            )}

            {/* Interactive Clickable Step-by-Step Progression */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-foreground flex items-center gap-1.5">
                  <Target className="h-4 w-4 text-blue-600" />
                  Interactive Progression Stages (Click any stage for courses, exams &amp; budget colleges)
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {milestones.map((m, idx) => (
                  <button
                    key={m.stage}
                    type="button"
                    onClick={() => setStage(idx)}
                    className="text-left p-3 rounded-xl border border-border hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all group space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-[10px] font-bold text-blue-600 border-blue-300">
                        {m.shortTag}
                      </Badge>
                      <span className="text-[10px] font-semibold text-blue-600 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                        Open Details &amp; Colleges <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="font-bold text-foreground text-xs">{m.stage}</div>
                    <div className="text-muted-foreground text-[11px] line-clamp-2">{m.action}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-muted-foreground text-[11px]">
                Tap any stage box above to filter matching colleges &amp; schools by city and fee budget.
              </span>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
                {onOpenAccountLogin && !isStudentLoggedIn && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onOpenAccountLogin}
                    className="text-xs gap-1 border-blue-400 text-blue-600"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Sign In to Save (Optional)
                  </Button>
                )}
                <Button
                  onClick={() => {
                    onClose();
                    navigate("/institutes");
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5"
                >
                  <Building className="h-3.5 w-3.5" />
                  Find Matching Institutes
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
