import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Calculator,
  Calendar,
  CheckCircle2,
  Compass,
  FileCheck,
  Globe,
  Home,
  NotebookPen,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";

type ToolId =
  | "predictor"
  | "emi"
  | "stream_switch"
  | "abroad"
  | "exams"
  | "living"
  | "parent_fit"
  | "fake_check"
  | "prep_tracker"
  | "notes_vault";

const TOOLS_META: Array<{ id: ToolId; label: string; icon: any; short: string }> = [
  { id: "predictor", label: "1. Rank & Cutoff Predictor", icon: Target, short: "Cutoff" },
  { id: "emi", label: "2. Loan EMI & Payback", icon: Calculator, short: "EMI" },
  { id: "stream_switch", label: "3. Stream Switch Planner", icon: Compass, short: "Switch" },
  { id: "abroad", label: "4. Study Abroad Matrix", icon: Globe, short: "Abroad" },
  { id: "exams", label: "5. 2026 Exam Calendar", icon: Calendar, short: "Exams" },
  { id: "living", label: "6. City Hostel Estimator", icon: Home, short: "Living" },
  { id: "parent_fit", label: "7. Parent-Student Fit", icon: Users, short: "Alignment" },
  { id: "fake_check", label: "8. College Red-Flag Audit", icon: ShieldAlert, short: "Verify" },
  { id: "prep_tracker", label: "9. Skill & Prep Tracker", icon: CheckCircle2, short: "Tracker" },
  { id: "notes_vault", label: "10. Campus Visit Notes", icon: NotebookPen, short: "Notes" },
];

const EXAM_CALENDAR = [
  { exam: "JEE Main (Session 1 & 2)", window: "Jan & Apr", eligibility: "12th PCM (75% norm for NITs)", fee: "₹1,000", target: "NITs, IIITs, GFTIs, JEE Adv qualifier" },
  { exam: "JEE Advanced", window: "May", eligibility: "Top 2.5L JEE Main rankers", fee: "₹3,200", target: "23 IITs & IISc" },
  { exam: "NEET UG", window: "May", eligibility: "12th PCB (17+ yrs)", fee: "₹1,700", target: "AIIMS, MBBS, BDS, BAMS Govt/Private" },
  { exam: "CUET UG", window: "May–Jun", eligibility: "12th Any Stream", fee: "₹1,000+", target: "DU, BHU, JNU, Central & State Univs" },
  { exam: "CLAT UG", window: "December", eligibility: "12th Any Stream (45%+)", fee: "₹4,000", target: "24 National Law Universities (NLUs)" },
  { exam: "CAT (MBA)", window: "November", eligibility: "Graduate (50%+)", fee: "₹2,500", target: "IIMs, FMS, XLRI/MDI/SPJIMR" },
  { exam: "GATE", window: "February", eligibility: "B.Tech / Science Grad / 3rd Yr", fee: "₹1,800", target: "M.Tech IITs/NITs & PSUs (ONGC, NTPC, ISRO)" },
  { exam: "NDA (UPSC)", window: "Apr & Sep", eligibility: "12th Passing/Passed (Unmarried)", fee: "₹100", target: "Indian Army, Navy, Air Force Academy" },
  { exam: "SAT & IELTS", window: "Year-Round Monthly", eligibility: "High School / Grad", fee: "$110 / ₹17,000", target: "US, UK, Europe, Canada, Singapore, Australia" },
];

const ABROAD_MATRIX = [
  { country: "Germany (Public Univs)", tuitionINR: "₹0 – ₹1.5L / yr", livingINR: "₹10.5L / yr (Blocked Acct)", stayBack: "18 Months Job Seeker", scholarships: "DAAD, Deutschlandstipendium" },
  { country: "United States", tuitionINR: "₹24L – ₹54L / yr", livingINR: "₹12L – ₹18L / yr", stayBack: "12 Mo OPT + 24 Mo STEM", scholarships: "Fulbright-Nehru, Tata Scholarship, TA/RA" },
  { country: "United Kingdom & Scotland", tuitionINR: "₹22L – ₹44L / yr", livingINR: "₹11L – ₹16L / yr", stayBack: "2 Years Graduate Route", scholarships: "Chevening, Commonwealth, GREAT" },
  { country: "Canada", tuitionINR: "₹17L – ₹36L / yr", livingINR: "₹12.5L / yr (GIC)", stayBack: "Up to 3 Years PGWP", scholarships: "Vanier CGS, Lester B. Pearson" },
  { country: "Australia", tuitionINR: "₹21L – ₹32L / yr", livingINR: "₹13L – ₹16L / yr", stayBack: "2–4 Years Temporary Grad", scholarships: "Australia Awards, Destination Australia" },
  { country: "Switzerland (ETH / EPFL)", tuitionINR: "₹1.45L / yr", livingINR: "₹18L – ₹22L / yr", stayBack: "6 Months + Permit", scholarships: "Swiss Excellence, ETH Excellence" },
  { country: "Japan & South Korea", tuitionINR: "₹3.2L – ₹7.5L / yr", livingINR: "₹7.5L – ₹10L / yr", stayBack: "1–2 Years Job Hunting", scholarships: "MEXT (100% funded), GKS Global Korea" },
  { country: "Singapore", tuitionINR: "₹22L – ₹29L / yr", livingINR: "₹10L – ₹14L / yr", stayBack: "1 Yr LTVP / EP Sponsorship", scholarships: "MOE Tuition Grant, ASEAN/SINGA PhD" },
];

const CITY_LIVING: Record<string, { hostel: number; food: number; transport: number; misc: number }> = {
  "New Delhi / North Campus": { hostel: 11500, food: 5000, transport: 1500, misc: 2000 },
  "Noida / Greater Noida": { hostel: 8500, food: 4200, transport: 1200, misc: 1800 },
  "Mumbai": { hostel: 16500, food: 6500, transport: 2000, misc: 3000 },
  "Bengaluru": { hostel: 13000, food: 5500, transport: 1800, misc: 2500 },
  "Pune": { hostel: 9500, food: 4500, transport: 1200, misc: 1800 },
  "Varanasi": { hostel: 5500, food: 3500, transport: 700, misc: 1200 },
  "Lucknow / Kanpur": { hostel: 6500, food: 3800, transport: 900, misc: 1400 },
  "Hyderabad": { hostel: 9000, food: 4500, transport: 1300, misc: 1800 },
  "Kota (Coaching Hub)": { hostel: 8000, food: 4000, transport: 600, misc: 1200 },
};

const PREP_STORAGE_KEY = "cm_student_prep_tasks_v1";
const NOTES_STORAGE_KEY = "cm_student_campus_notes_v1";

export default function StudentTools() {
  const [activeTool, setActiveTool] = useState<ToolId>("predictor");

  // 1. Rank & Cutoff Predictor
  const [examType, setExamType] = useState<"jee" | "neet" | "cuet" | "boards">("jee");
  const [scoreInput, setScoreInput] = useState("92");

  // 2. Education Loan EMI & Break-Even
  const [loanAmountLakh, setLoanAmountLakh] = useState("10");
  const [interestPct, setInterestPct] = useState("9.5");
  const [tenureYears, setTenureYears] = useState("7");
  const [expectedCtcLpa, setExpectedCtcLpa] = useState("8.5");

  // 3. Stream Switch
  const [currentStream, setCurrentStream] = useState<"PCM" | "PCB" | "Commerce" | "Arts">("PCB");
  const [targetField, setTargetField] = useState<"Tech/AI" | "Business/MBA" | "Law" | "Design" | "Aviation" | "Biotech">("Tech/AI");

  // 4 & 5. Abroad & Exams search
  const [examQuery, setExamQuery] = useState("");

  // 6. Living Cost Estimator
  const [selectedCity, setSelectedCity] = useState<string>("Varanasi");
  const [acType, setAcType] = useState<"standard" | "ac_single">("standard");

  // 7. Parent vs Student Alignment
  const [interestScore, setInterestScore] = useState(8);
  const [jobDemandScore, setJobDemandScore] = useState(7);
  const [roiAffordability, setRoiAffordability] = useState(8);

  // 8. Verification Red-Flag Audit Checklist
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  // 9. Prep Streak & Task Tracker
  const [tasks, setTasks] = useState<Array<{ id: string; text: string; done: boolean }>>(() => {
    try {
      const raw = localStorage.getItem(PREP_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { id: "t1", text: "Solve 30 PYQ questions for target entrance", done: false },
      { id: "t2", text: "Compare top 3 colleges by net fee & placement", done: false },
      { id: "t3", text: "Verify NIRF/UGC status before paying seat lock", done: false },
    ];
  });
  const [newTaskText, setNewTaskText] = useState("");

  // 10. Shortlist Notes Vault
  const [notes, setNotes] = useState<Array<{ id: string; college: string; note: string; rating: string }>>(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [noteCollege, setNoteCollege] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteScore, setNoteScore] = useState("8.0");

  // Derived calculations
  const predictorOutput = useMemo(() => {
    const val = Math.max(0, Number(scoreInput) || 0);
    if (examType === "jee") {
      if (val >= 98.5) return { tier: "Tier-1 Top IITs / NIT Trichy, Surathkal, Warangal (CSE/ECE)", odds: "Very Strong" };
      if (val >= 94) return { tier: "Top IIITs / Core branches in Top 12 NITs / DTU / NSUT", odds: "Strong" };
      if (val >= 85) return { tier: "North-East NITs / State Govt Top Colleges (HBTU, IET, COEP)", odds: "Moderate" };
      return { tier: "Private Deemed Univs & State Counseling (Verify placements before locking)", odds: "Targeted Prep Recommended" };
    }
    if (examType === "neet") {
      if (val >= 650) return { tier: "AIIMS / Premier State Govt MBBS Quota", odds: "Very Strong" };
      if (val >= 580) return { tier: "State Govt MBBS / Central B.D.S. Seats", odds: "Good" };
      if (val >= 450) return { tier: "Govt BAMS/BHMS, Deemed Medical or Paramedical Allied Health", odds: "Fair" };
      return { tier: "B.Sc Nursing, B.Pharm, Biotech Research or Attempt Drop", odds: "Explore Alternatives" };
    }
    if (examType === "cuet") {
      if (val >= 750) return { tier: "DU North Campus (SRCC, Stephens, Hindu), BHU Main Campus", odds: "Very Strong" };
      if (val >= 620) return { tier: "DU South Campus, JNU Languages, Central University Honours", odds: "Strong" };
      return { tier: "State Universities & Evening Central Programs", odds: "Moderate" };
    }
    if (val >= 90) return { tier: "Eligible for almost all Merit Scholarships & Top UG Shortlists", odds: "Strong" };
    if (val >= 75) return { tier: "Meets 75% IIT/NIT Eligibility & Most State Admissions", odds: "Good" };
    return { tier: "Focus on Entrance Score (CUET/JEE/Skill Portfolio) to boost admission odds", odds: "Entrance-Focused" };
  }, [examType, scoreInput]);

  const emiResult = useMemo(() => {
    const principal = Math.max(50000, (Number(loanAmountLakh) || 0) * 100000);
    const annualRate = Math.max(0.1, Number(interestPct) || 9) / 100;
    const months = Math.max(12, Math.round((Number(tenureYears) || 5) * 12));
    const r = annualRate / 12;
    const pow = Math.pow(1 + r, months);
    const emi = (principal * r * pow) / (pow - 1);
    const totalPayable = emi * months;
    const monthlyTakeHome = ((Number(expectedCtcLpa) || 6) * 100000 * 0.78) / 12;
    const burdenPct = monthlyTakeHome > 0 ? Math.round((emi / monthlyTakeHome) * 100) : 0;
    return {
      emi: Math.round(emi),
      totalInterest: Math.round(totalPayable - principal),
      burdenPct,
    };
  }, [loanAmountLakh, interestPct, tenureYears, expectedCtcLpa]);

  const switchAdvice = useMemo(() => {
    if (targetField === "Tech/AI" && (currentStream === "PCB" || currentStream === "Commerce" || currentStream === "Arts")) {
      return {
        feasible: "Yes — via Bridge Routes",
        path: "Apply for BCA (many universities allow non-Math + bridge math), B.Sc Data Science (IIT Madras BS is open to ANY stream!), or NIT NIMCET (requires Math/Stats in BCA/UG).",
      };
    }
    if (targetField === "Aviation" && currentStream !== "PCM") {
      return {
        feasible: "Requires NIOS Physics & Math",
        path: "DGCA Commercial Pilot License (CPL) strictly requires 10+2 Physics & Math. Non-PCM students can clear NIOS On-Demand Physics & Math exams legally to become eligible.",
      };
    }
    if (targetField === "Biotech" && currentStream === "Arts") {
      return { feasible: "Not Direct", path: "Clinical biotech requires 10+2 Science. Consider Healthcare Management or Bioethics Policy instead." };
    }
    return {
      feasible: "100% Direct Eligibility",
      path: `${currentStream} transitions cleanly into ${targetField}. Focus on CUET/CLAT/CAT/NID or university entrance tests and domain portfolio.`,
    };
  }, [currentStream, targetField]);

  const cityBudget = useMemo(() => {
    const base = CITY_LIVING[selectedCity] || CITY_LIVING["Varanasi"];
    const hostel = acType === "ac_single" ? Math.round(base.hostel * 1.45) : base.hostel;
    const monthly = hostel + base.food + base.transport + base.misc;
    return { ...base, hostel, monthly, yearly: monthly * 11 };
  }, [selectedCity, acType]);

  const toggleTask = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(next);
    try { localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const addTask = () => {
    if (!newTaskText.trim()) return;
    const next = [{ id: `t_${Date.now()}`, text: newTaskText.trim(), done: false }, ...tasks];
    setTasks(next);
    setNewTaskText("");
    try { localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const saveNote = () => {
    if (!noteCollege.trim() || !noteBody.trim()) return;
    const next = [{ id: `n_${Date.now()}`, college: noteCollege.trim(), note: noteBody.trim(), rating: noteScore }, ...notes];
    setNotes(next);
    setNoteCollege("");
    setNoteBody("");
    try { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const auditChecklistItems = [
    "Verified listing on official UGC / AICTE / NMC / BCI portal",
    "Visited campus labs physically (did not rely only on brochure photos)",
    "Cross-checked at least 3 alumni on LinkedIn for real median salary",
    "Confirmed total 4-year fee + hidden hostel/exam fee schedule in writing",
    "Separated Highest International CTC outliers from Median in-hand CTC",
    "Checked CareerMap Placement Verification & Student Community Rating",
  ];
  const checkedAuditCount = auditChecklistItems.filter((item) => checks[item]).length;

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Compact Top Header */}
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-4 sm:py-6 px-3 sm:px-4 shadow-sm">
        <div className="container max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge className="bg-amber-400 text-slate-950 text-[10px] font-bold mb-1">
              10 Free Interactive Student Utilities
            </Badge>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              CareerMap Student Toolkit
            </h1>
          </div>
          <Link to="/institutes">
            <Button size="sm" variant="secondary" className="text-xs font-semibold h-8">
              Explore 2,600+ Colleges →
            </Button>
          </Link>
        </div>
      </section>

      <div className="container max-w-6xl mx-auto px-3 sm:px-4 mt-4 space-y-4">
        {/* Compact 2-col / 5-col Tool Switcher Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {TOOLS_META.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-left text-[11px] font-semibold transition-all ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-card hover:bg-muted/60 text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tool Panel */}
        <Card className="border shadow-sm">
          <CardHeader className="py-3.5 px-4 border-b bg-muted/20">
            <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              {TOOLS_META.find((t) => t.id === activeTool)?.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 text-xs space-y-4">
            {activeTool === "predictor" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Select Exam / Stage</label>
                    <select
                      value={examType}
                      onChange={(e) => setExamType(e.target.value as any)}
                      className="w-full mt-1 h-9 px-2.5 border rounded-md bg-background text-xs"
                    >
                      <option value="jee">JEE Main Percentile (0–100)</option>
                      <option value="neet">NEET UG Score (out of 720)</option>
                      <option value="cuet">CUET UG Raw Score (out of 800)</option>
                      <option value="boards">Class 12th Board Percentage (%)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Your Score / Percentile</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 space-y-1">
                  <div className="font-bold text-sm text-blue-900 dark:text-blue-200">{predictorOutput.tier}</div>
                  <div className="text-[11px] text-muted-foreground">Estimated Standing: <strong>{predictorOutput.odds}</strong></div>
                </div>
              </div>
            )}

            {activeTool === "emi" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Loan (Lakhs ₹)</label>
                    <Input type="number" step="0.5" value={loanAmountLakh} onChange={(e) => setLoanAmountLakh(e.target.value)} className="mt-1 h-9 text-xs" />
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Interest (% p.a.)</label>
                    <Input type="number" step="0.1" value={interestPct} onChange={(e) => setInterestPct(e.target.value)} className="mt-1 h-9 text-xs" />
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Tenure (Years)</label>
                    <Input type="number" value={tenureYears} onChange={(e) => setTenureYears(e.target.value)} className="mt-1 h-9 text-xs" />
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Expected CTC (LPA)</label>
                    <Input type="number" step="0.5" value={expectedCtcLpa} onChange={(e) => setExpectedCtcLpa(e.target.value)} className="mt-1 h-9 text-xs" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded-xl bg-muted/40 border">
                    <div className="text-[10px] text-muted-foreground">Monthly EMI</div>
                    <div className="text-base font-extrabold text-blue-600">₹{emiResult.emi.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/40 border">
                    <div className="text-[10px] text-muted-foreground">Total Interest</div>
                    <div className="text-base font-extrabold text-amber-600">₹{emiResult.totalInterest.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/40 border">
                    <div className="text-[10px] text-muted-foreground">EMI / Monthly Pay</div>
                    <div className={`text-base font-extrabold ${emiResult.burdenPct > 40 ? "text-red-600" : "text-emerald-600"}`}>
                      {emiResult.burdenPct}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTool === "stream_switch" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Current 11th/12th Stream</label>
                    <select value={currentStream} onChange={(e) => setCurrentStream(e.target.value as any)} className="w-full mt-1 h-9 px-2.5 border rounded-md bg-background text-xs">
                      <option value="PCM">Science (PCM)</option>
                      <option value="PCB">Science (PCB)</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Arts">Arts / Humanities</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Target Career Switch</label>
                    <select value={targetField} onChange={(e) => setTargetField(e.target.value as any)} className="w-full mt-1 h-9 px-2.5 border rounded-md bg-background text-xs">
                      <option value="Tech/AI">Software / Data Science / AI</option>
                      <option value="Business/MBA">Management / BBA / MBA</option>
                      <option value="Law">Law (CLAT / LLB)</option>
                      <option value="Design">UI/UX &amp; Product Design (NID/UCEED)</option>
                      <option value="Aviation">Commercial Pilot (CPL)</option>
                      <option value="Biotech">Biotech &amp; Pharma</option>
                    </select>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1">
                  <div className="font-bold text-sm text-emerald-700 dark:text-emerald-300">{switchAdvice.feasible}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{switchAdvice.path}</p>
                </div>
              </div>
            )}

            {activeTool === "abroad" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b bg-muted/40">
                      <th className="p-2 font-bold">Country</th>
                      <th className="p-2 font-bold">Avg Tuition</th>
                      <th className="p-2 font-bold">Annual Living</th>
                      <th className="p-2 font-bold">Post-Study Stay</th>
                      <th className="p-2 font-bold">Top Scholarships</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {ABROAD_MATRIX.map((row) => (
                      <tr key={row.country}>
                        <td className="p-2 font-semibold">{row.country}</td>
                        <td className="p-2 text-blue-600 dark:text-blue-400 font-medium">{row.tuitionINR}</td>
                        <td className="p-2">{row.livingINR}</td>
                        <td className="p-2">{row.stayBack}</td>
                        <td className="p-2 text-muted-foreground">{row.scholarships}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTool === "exams" && (
              <div className="space-y-3">
                <div className="relative">
                  <Input
                    value={examQuery}
                    onChange={(e) => setExamQuery(e.target.value)}
                    placeholder="Filter exams (JEE, NEET, CUET, CLAT, GATE, CAT, SAT)..."
                    className="h-9 pr-8 text-xs"
                  />
                  {examQuery && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        setExamQuery("");
                        e.currentTarget.parentElement?.querySelector("input")?.focus();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {EXAM_CALENDAR.filter(
                    (e) =>
                      !examQuery.trim() ||
                      e.exam.toLowerCase().includes(examQuery.toLowerCase()) ||
                      e.target.toLowerCase().includes(examQuery.toLowerCase())
                  ).map((ex) => (
                    <div key={ex.exam} className="p-3 rounded-lg border bg-muted/20 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs">{ex.exam}</span>
                        <Badge variant="outline" className="text-[10px]">{ex.window}</Badge>
                      </div>
                      <div className="text-[11px] text-muted-foreground">Eligibility: {ex.eligibility} • Fee: {ex.fee}</div>
                      <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400">{ex.target}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTool === "living" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Student Hub City</label>
                    <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="w-full mt-1 h-9 px-2.5 border rounded-md bg-background text-xs">
                      {Object.keys(CITY_LIVING).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] text-muted-foreground">Accommodation Room Type</label>
                    <select value={acType} onChange={(e) => setAcType(e.target.value as any)} className="w-full mt-1 h-9 px-2.5 border rounded-md bg-background text-xs">
                      <option value="standard">Shared PG / Non-AC Hostel</option>
                      <option value="ac_single">Single Room / AC PG</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-lg border bg-muted/30">
                    <div className="text-[10px] text-muted-foreground">Rent / Hostel</div>
                    <div className="font-bold">₹{cityBudget.hostel.toLocaleString("en-IN")}/mo</div>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-muted/30">
                    <div className="text-[10px] text-muted-foreground">Food &amp; Mess</div>
                    <div className="font-bold">₹{cityBudget.food.toLocaleString("en-IN")}/mo</div>
                  </div>
                  <div className="p-2.5 rounded-lg border bg-muted/30">
                    <div className="text-[10px] text-muted-foreground">Transit &amp; Misc</div>
                    <div className="font-bold">₹{(cityBudget.transport + cityBudget.misc).toLocaleString("en-IN")}/mo</div>
                  </div>
                  <div className="p-2.5 rounded-lg border border-blue-400 bg-blue-50/70 dark:bg-blue-950/30">
                    <div className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold">Est. Yearly (11 mo)</div>
                    <div className="font-extrabold text-blue-600">₹{cityBudget.yearly.toLocaleString("en-IN")}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTool === "parent_fit" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-[11px] flex justify-between">
                      <span>Student Passion &amp; Consistency</span><strong>{interestScore}/10</strong>
                    </label>
                    <input type="range" min={1} max={10} value={interestScore} onChange={(e) => setInterestScore(Number(e.target.value))} className="w-full mt-1" />
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] flex justify-between">
                      <span>Verified Hiring Demand</span><strong>{jobDemandScore}/10</strong>
                    </label>
                    <input type="range" min={1} max={10} value={jobDemandScore} onChange={(e) => setJobDemandScore(Number(e.target.value))} className="w-full mt-1" />
                  </div>
                  <div>
                    <label className="font-semibold text-[11px] flex justify-between">
                      <span>Family Budget Comfort</span><strong>{roiAffordability}/10</strong>
                    </label>
                    <input type="range" min={1} max={10} value={roiAffordability} onChange={(e) => setRoiAffordability(Number(e.target.value))} className="w-full mt-1" />
                  </div>
                </div>
                {(() => {
                  const combined = Math.round(((interestScore * 0.4 + jobDemandScore * 0.35 + roiAffordability * 0.25) / 10) * 100);
                  return (
                    <div className="p-3.5 rounded-xl border bg-muted/30 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm">Career Alignment Score: {combined}%</div>
                        <p className="text-[11px] text-muted-foreground">
                          {combined >= 75
                            ? "Strong balanced fit! Proceed with audited colleges and build a backup entrance plan."
                            : "Discuss reducing loan risk or strengthening domain backups so both student & family feel confident."}
                        </p>
                      </div>
                      <Badge className={combined >= 75 ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"}>
                        {combined >= 75 ? "Aligned" : "Review Fit"}
                      </Badge>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTool === "fake_check" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">Complete before paying any admission deposit:</span>
                  <Badge className={checkedAuditCount === auditChecklistItems.length ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"}>
                    {checkedAuditCount} / {auditChecklistItems.length} Checked
                  </Badge>
                </div>
                <div className="space-y-2">
                  {auditChecklistItems.map((item) => (
                    <label key={item} className="flex items-start gap-2.5 p-2.5 rounded-lg border hover:bg-muted/40 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(checks[item])}
                        onChange={() => setChecks((prev) => ({ ...prev, [item]: !prev[item] }))}
                        className="mt-0.5"
                      />
                      <span className={checks[item] ? "line-through text-muted-foreground" : "font-medium"}>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeTool === "prep_tracker" && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    placeholder="Add study milestone or application deadline..."
                    className="h-9 text-xs"
                  />
                  <Button size="sm" onClick={addTask} className="h-9 px-4 text-xs">Add</Button>
                </div>
                <div className="space-y-1.5">
                  {tasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-muted/20">
                      <label className="flex items-center gap-2 cursor-pointer flex-1">
                        <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                        <span className={t.done ? "line-through text-muted-foreground" : "font-medium"}>{t.text}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = tasks.filter((x) => x.id !== t.id);
                          setTasks(next);
                          try { localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(next)); } catch {}
                        }}
                        className="text-muted-foreground hover:text-red-500 text-xs px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTool === "notes_vault" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Input value={noteCollege} onChange={(e) => setNoteCollege(e.target.value)} placeholder="College / School name" className="h-9 text-xs" />
                  <Input value={noteScore} onChange={(e) => setNoteScore(e.target.value)} placeholder="Your 10-scale score" className="h-9 text-xs" />
                  <Button size="sm" onClick={saveNote} className="h-9 text-xs bg-blue-600 text-white">Save Campus Note</Button>
                </div>
                <Input value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Lab condition, hostel reality, senior feedback..." className="h-9 text-xs" />
                {notes.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground text-center py-4">No saved campus visit notes yet.</p>
                ) : (
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-lg border bg-muted/20 flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold">{n.college} <Badge variant="outline" className="ml-1 text-[10px]">★ {n.rating}/10</Badge></div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{n.note}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = notes.filter((x) => x.id !== n.id);
                            setNotes(next);
                            try { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next)); } catch {}
                          }}
                          className="text-muted-foreground hover:text-red-500 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
