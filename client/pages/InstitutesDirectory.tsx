import React, { useState, useMemo, useEffect, useRef } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Institute,
  loadInstitutes,
  syncInstituteOverridesFromCloud,
  queryInstitutes,
  getAvailableCountries,
  InstituteFilterOptions,
  BoardType,
  StreamType,
  EducationLevel,
  analyzeStudentMarksAndPreferences,
  StudentRecommendation,
  OwnershipType,
  InstitutionCategory,
  getInstituteHeroImage,
  getOwnershipBadgeLabel,
  hasVerifiedWhatsapp,
  resolveAssetUrl,
  formatPackageLPA,
} from "@/lib/institutes-dataset";
import InstituteDetailModal from "@/components/institutes/InstituteDetailModal";
import AuditBookingModal from "@/components/institutes/AuditBookingModal";
import PlacementVerificationModal from "@/components/institutes/PlacementVerificationModal";
import NewInstituteModal from "@/components/institutes/NewInstituteModal";
import DirectApplyModal from "@/components/institutes/DirectApplyModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  MapPin,
  Search,
  Filter,
  ShieldCheck,
  AlertTriangle,
  GraduationCap,
  Building,
  School,
  ArrowRight,
  Compass,
  FileCheck,
  CheckCircle2,
  XCircle,
  Scale,
  Sparkles,
  ExternalLink,
  Plus,
  Phone,
  MessageCircle,
  SlidersHorizontal,
  RotateCcw,
  Award,
  BookOpen,
  X,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import {
  ALL_INDIA_CITIES,
  getCitySearchCounts,
  recordCitySearch,
  getRankedCities,
} from "@/lib/all-india-cities";

const CITY_SLUG_MAP: Record<string, string> = {
  "new-delhi": "New Delhi",
  delhi: "New Delhi",
  "delhi-ncr": "New Delhi",
  noida: "Noida",
  "greater-noida": "Greater Noida",
  gurgaon: "Gurgaon",
  gurugram: "Gurgaon",
  lucknow: "Lucknow",
  kanpur: "Kanpur",
  varanasi: "Varanasi",
  mirzapur: "Mirzapur",
  prayagraj: "Prayagraj",
  allahabad: "Prayagraj",
  dehradun: "Dehradun",
  roorkee: "Roorkee",
  pune: "Pune",
  mumbai: "Mumbai",
  goa: "Goa",
  bangalore: "Bangalore",
  bengaluru: "Bangalore",
  hyderabad: "Hyderabad",
  chennai: "Chennai",
  kochi: "Kochi",
  kozhikode: "Kozhikode",
  kolkata: "Kolkata",
  jaipur: "Jaipur",
  chandigarh: "Chandigarh",
  patna: "Patna",
  ranchi: "Ranchi",
  jamshedpur: "Jamshedpur",
  dhanbad: "Dhanbad",
  indore: "Indore",
  bhopal: "Bhopal",
  jammu: "Jammu",
  srinagar: "Srinagar",
  guwahati: "Guwahati",
  silchar: "Silchar",
  vellore: "Vellore",
};

export default function InstitutesDirectory() {
  const { citySlug, id: routeInstituteId } = useParams<{ citySlug?: string; id?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [allInstitutes, setAllInstitutes] = useState<Institute[]>(() => loadInstitutes());
  const resultsSectionRef = useRef<HTMLDivElement>(null);

  const scrollToResults = () => {
    setTimeout(() => {
      resultsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | "college" | "school">("all");
  const [selectedLevel, setSelectedLevel] = useState<"all" | EducationLevel>("all");
  const [selectedBoard, setSelectedBoard] = useState<"all" | BoardType>("all");
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<"all" | InstitutionCategory>("all");
  const [selectedOwnership, setSelectedOwnership] = useState<"all" | OwnershipType>("all");
  const [placementOnly, setPlacementOnly] = useState<boolean>(false);
  const [auditOnly, setAuditOnly] = useState<boolean>(false);
  const [maxFee, setMaxFee] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"rank" | "fee_low" | "placement" | "rating">("rank");
  const getBaseVisibleCount = () =>
    typeof window !== "undefined" && window.innerWidth < 768 ? 9 : 12;
  const [baseVisibleCount, setBaseVisibleCount] = useState<number>(getBaseVisibleCount);
  const [visibleCount, setVisibleCount] = useState<number>(getBaseVisibleCount);

  useEffect(() => {
    const onResize = () => {
      const nextBase = getBaseVisibleCount();
      setBaseVisibleCount((prevBase) => {
        if (prevBase !== nextBase) {
          setVisibleCount((prevVisible) => (prevVisible <= prevBase ? nextBase : prevVisible));
        }
        return nextBase;
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const refresh = () => {
      const fresh = loadInstitutes();
      setAllInstitutes(fresh);
      setSelectedInstituteForDetail((prev) =>
        prev ? fresh.find((item) => item.id === prev.id) || prev : null
      );
    };
    window.addEventListener("institutes-updated", refresh);
    window.addEventListener("storage", refresh);
    syncInstituteOverridesFromCloud();
    return () => {
      window.removeEventListener("institutes-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Comparison State (Array of selected institute IDs)
  const [comparedInstitutes, setComparedInstitutes] = useState<string[]>([]);

  // Modals State
  const [selectedInstituteForDetail, setSelectedInstituteForDetail] = useState<Institute | null>(null);
  const [auditModalInst, setAuditModalInst] = useState<Institute | null>(null);
  const [placementVerifyInst, setPlacementVerifyInst] = useState<Institute | null>(null);
  const [newInstModalOpen, setNewInstModalOpen] = useState(false);
  const [applyModalInst, setApplyModalInst] = useState<Institute | null>(null);

  // Sync URL params (/colleges/:citySlug, /institute/:id, ?level=..., ?action=...) with directory filters & page SEO title
  useEffect(() => {
    const levelParam = searchParams.get("level");
    if (
      levelParam &&
      ["all", "class_8_10", "class_11_12", "ug", "pg", "phd", "diploma"].includes(levelParam)
    ) {
      setSelectedLevel(levelParam as "all" | EducationLevel);
    }

    const actionParam = searchParams.get("action");
    if (actionParam === "verify" || actionParam === "audit") {
      if (actionParam === "verify") {
        setPlacementVerifyInst(allInstitutes[0] || null);
      } else {
        setAuditModalInst(allInstitutes[0] || null);
      }
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("action");
      setSearchParams(nextParams, { replace: true });
    }

    if (citySlug) {
      const mapped = CITY_SLUG_MAP[citySlug.toLowerCase()];
      if (mapped) {
        setSelectedCities([mapped]);
        document.title = `Best Colleges & Schools in ${mapped} (Fees, Placements & Reviews) | CareerMap`;
      }
    } else if (routeInstituteId) {
      const found = allInstitutes.find((inst) => inst.id === routeInstituteId);
      if (found) {
        setSelectedInstituteForDetail(found);
        document.title = `${found.name} — Fees, Placements & Audit | CareerMap`;
      }
    } else {
      setSelectedInstituteForDetail(null);
      document.title = "All Institutes (Verified Placements & Audits) | CareerMap";
    }
  }, [citySlug, routeInstituteId, allInstitutes, searchParams, setSearchParams]);

  const availableCountries = useMemo(() => getAvailableCountries(), [allInstitutes]);

  const openInstituteModal = (inst: Institute) => {
    setSelectedInstituteForDetail(inst);
    navigate(`/institute/${inst.id}`);
  };

  // Student Score & Guidance Calculator State (blank/unselected by default until user enters)
  const [showCalculator, setShowCalculator] = useState(false);
  const [currentClassInput, setCurrentClassInput] = useState<"" | "class_8" | "class_10" | "class_12">("");
  const [mathScore, setMathScore] = useState<string>("");
  const [scienceScore, setScienceScore] = useState<string>("");
  const [englishScore, setEnglishScore] = useState<string>("");
  const [socialScore, setSocialScore] = useState<string>("");
  const [techInterest, setTechInterest] = useState<boolean>(false);
  const [sportsInterest, setSportsInterest] = useState<boolean>(false);
  const [businessInterest, setBusinessInterest] = useState<boolean>(false);
  const [medicalInterest, setMedicalInterest] = useState<boolean>(false);
  const [analyzerError, setAnalyzerError] = useState<string>("");
  const [calculatorResult, setCalculatorResult] = useState<StudentRecommendation | null>(null);

  // Smart Cities State (Top 4 most-searched on top, expandable/contractible + All-India search)
  const [citySearchInput, setCitySearchInput] = useState("");
  const [showAllCities, setShowAllCities] = useState(false);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>(() => getCitySearchCounts());
  const rankedCities = useMemo(() => getRankedCities(cityCounts), [cityCounts]);

  const matchingCitySuggestions = useMemo(() => {
    const q = citySearchInput.trim().toLowerCase();
    if (!q) return [];
    const uniqueAll = Array.from(new Set([...ALL_INDIA_CITIES, ...rankedCities]));
    return uniqueAll
      .filter((c) => c.toLowerCase().includes(q) && !selectedCities.includes(c))
      .slice(0, 14);
  }, [citySearchInput, rankedCities, selectedCities]);

  // Toggle multi-select city & track popularity
  const toggleCity = (city: string) => {
    const isAdding = !selectedCities.includes(city);
    if (isAdding) {
      setCityCounts(recordCitySearch(city));
    }
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const handleSelectSearchedCity = (city: string) => {
    const clean = city.trim();
    if (!clean) return;
    setCityCounts(recordCitySearch(clean));
    if (!selectedCities.includes(clean)) {
      setSelectedCities((prev) => [...prev, clean]);
    }
    setCitySearchInput("");
  };

  // Query Results
  const filteredInstitutes = useMemo(() => {
    return queryInstitutes({
      searchQuery,
      type: selectedType,
      level: selectedLevel,
      board: selectedBoard,
      country: selectedCountry,
      cities: selectedCities.length > 0 ? selectedCities : undefined,
      category: selectedCategory,
      ownership: selectedOwnership,
      minPlacementStatus: placementOnly ? "verified_only" : "all",
      auditStatus: auditOnly ? "verified_only" : "all",
      maxFee: maxFee > 0 ? maxFee : undefined,
      sortBy,
    });
  }, [
    searchQuery,
    selectedType,
    selectedLevel,
    selectedBoard,
    selectedCountry,
    selectedCities,
    selectedCategory,
    selectedOwnership,
    placementOnly,
    auditOnly,
    maxFee,
    sortBy,
    allInstitutes,
  ]);

  useEffect(() => {
    setVisibleCount(baseVisibleCount);
  }, [
    searchQuery,
    selectedType,
    selectedLevel,
    selectedBoard,
    selectedCountry,
    selectedCities,
    selectedCategory,
    selectedOwnership,
    placementOnly,
    auditOnly,
    maxFee,
    sortBy,
    baseVisibleCount,
  ]);

  const toggleCompare = (inst: Institute) => {
    setComparedInstitutes((prev) => {
      if (prev.includes(inst.id)) {
        return prev.filter((id) => id !== inst.id);
      } else {
        if (prev.length >= 4) {
          alert("You can compare up to 4 institutes side by side.");
          return prev;
        }
        return [...prev, inst.id];
      }
    });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedLevel("all");
    setSelectedBoard("all");
    setSelectedCountry("all");
    setSelectedCities([]);
    setSelectedCategory("all");
    setSelectedOwnership("all");
    setPlacementOnly(false);
    setAuditOnly(false);
    setMaxFee(0);
    setSortBy("rank");
  };

  const handleRunAnalysis = () => {
    if (!currentClassInput) {
      setAnalyzerError("Please select your Current Stage (Class 8th, 10th, or 12th).");
      return;
    }
    if (!mathScore.trim() || !scienceScore.trim() || !englishScore.trim() || !socialScore.trim()) {
      setAnalyzerError("Please enter your subject percentages (enter 0 if not applicable).");
      return;
    }
    setAnalyzerError("");
    const res = analyzeStudentMarksAndPreferences({
      currentClass: currentClassInput,
      mathScore: Math.max(0, Math.min(100, Number(mathScore) || 0)),
      scienceScore: Math.max(0, Math.min(100, Number(scienceScore) || 0)),
      englishScore: Math.max(0, Math.min(100, Number(englishScore) || 0)),
      socialScore: Math.max(0, Math.min(100, Number(socialScore) || 0)),
      techInterest,
      sportsInterest,
      businessInterest,
      medicalInterest,
    });
    setCalculatorResult(res);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* COMPACT HEADER BANNER */}
      <section className="relative bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-2.5 sm:py-3.5 px-3 sm:px-4 shadow-md overflow-hidden">
        <div className="container max-w-7xl mx-auto relative z-10 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight leading-tight">
                All Institutes
              </h1>
              {/* Stage Selector Pills pulled directly under heading */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {[
                  { id: "all", label: "All" },
                  { id: "class_8_10", label: "8th–10th" },
                  { id: "class_11_12", label: "11th–12th" },
                  { id: "ug", label: "UG" },
                  { id: "pg", label: "PG" },
                  { id: "phd", label: "Ph.D" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedLevel(tab.id as any)}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                      selectedLevel === tab.id
                        ? "bg-white text-blue-900 shadow-sm font-bold"
                        : "bg-white/15 text-blue-100 hover:bg-white/25"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Marks Analyzer + Add locked to upper-right */}
            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
              <Button
                size="sm"
                onClick={() => setShowCalculator(!showCalculator)}
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-[11px] gap-1 shadow-sm h-7 px-2"
              >
                <Sparkles className="h-3 w-3" />
                {showCalculator ? "Hide" : "Marks Analyzer"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNewInstModalOpen(true)}
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 text-[11px] gap-1 h-7 px-2"
              >
                <Plus className="h-3 w-3" />
                Add
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* MARKS & STREAM ANALYZER (Compact & Neat) */}
      {showCalculator && (
        <section className="container max-w-4xl mx-auto px-4 -mt-4 relative z-20">
          <Card className="border border-amber-300 dark:border-amber-700 shadow-lg bg-gradient-to-br from-amber-50/80 via-white to-blue-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
            <CardHeader className="py-2.5 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <Sparkles className="h-4 w-4" />
                  <CardTitle className="text-sm font-bold">Marks & Stream Analyser</CardTitle>
                </div>
                <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 text-[10px] py-0 px-2">
                  Class 8th, 10th & 12th
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4 pt-0">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-semibold text-muted-foreground block">Current Stage</label>
                  <select
                    value={currentClassInput}
                    onChange={(e) => setCurrentClassInput(e.target.value as any)}
                    className="w-full mt-0.5 px-2 py-1 border rounded bg-background text-[11px] font-medium h-7"
                  >
                    <option value="">-- Select Stage --</option>
                    <option value="class_8">Class 8th</option>
                    <option value="class_10">Class 10th</option>
                    <option value="class_12">Class 12th</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block">Maths (%)</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="e.g. 85"
                    value={mathScore}
                    onChange={(e) => setMathScore(e.target.value)}
                    className="mt-0.5 h-7 text-[11px] px-2"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block">Science (%)</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="e.g. 82"
                    value={scienceScore}
                    onChange={(e) => setScienceScore(e.target.value)}
                    className="mt-0.5 h-7 text-[11px] px-2"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block">English (%)</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="e.g. 78"
                    value={englishScore}
                    onChange={(e) => setEnglishScore(e.target.value)}
                    className="mt-0.5 h-7 text-[11px] px-2"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block">Social Sci (%)</label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="e.g. 75"
                    value={socialScore}
                    onChange={(e) => setSocialScore(e.target.value)}
                    className="mt-0.5 h-7 text-[11px] px-2"
                  />
                </div>
              </div>

              {analyzerError && (
                <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">{analyzerError}</p>
              )}

              {/* Interests toggles - compact row */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[10px] font-semibold text-muted-foreground mr-1">Interests:</span>
                <button
                  type="button"
                  onClick={() => setTechInterest(!techInterest)}
                  className={`px-2 py-0.5 rounded-full border text-[11px] transition-all ${
                    techInterest ? "bg-blue-600 text-white border-blue-600 font-semibold" : "bg-muted/40 hover:bg-muted"
                  }`}
                >
                  💻 Tech
                </button>
                <button
                  type="button"
                  onClick={() => setMedicalInterest(!medicalInterest)}
                  className={`px-2 py-0.5 rounded-full border text-[11px] transition-all ${
                    medicalInterest ? "bg-red-600 text-white border-red-600 font-semibold" : "bg-muted/40 hover:bg-muted"
                  }`}
                >
                  🩺 Medicine
                </button>
                <button
                  type="button"
                  onClick={() => setBusinessInterest(!businessInterest)}
                  className={`px-2 py-0.5 rounded-full border text-[11px] transition-all ${
                    businessInterest ? "bg-amber-600 text-white border-amber-600 font-semibold" : "bg-muted/40 hover:bg-muted"
                  }`}
                >
                  📊 Business
                </button>
                <button
                  type="button"
                  onClick={() => setSportsInterest(!sportsInterest)}
                  className={`px-2 py-0.5 rounded-full border text-[11px] transition-all ${
                    sportsInterest ? "bg-emerald-600 text-white border-emerald-600 font-semibold" : "bg-muted/40 hover:bg-muted"
                  }`}
                >
                  ⚽ Sports
                </button>

                <div className="ml-auto">
                  <Button size="sm" onClick={handleRunAnalysis} className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold gap-1 h-7 px-3">
                    <Sparkles className="h-3 w-3" />
                    Analyse Marks
                  </Button>
                </div>
              </div>

              {/* Results Preview */}
              {calculatorResult && (
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 space-y-2 mt-2">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="p-2 rounded bg-blue-50 dark:bg-blue-950/30 border border-blue-200">
                      <div className="text-[10px] font-bold text-blue-900 dark:text-blue-200">Strong Subjects</div>
                      <ul className="mt-1 space-y-0.5 text-[11px]">
                        {calculatorResult.strongAreas.map((area, idx) => (
                          <li key={idx} className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-blue-600 flex-shrink-0" />
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-2 rounded bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200">
                      <div className="text-[10px] font-bold text-emerald-900 dark:text-emerald-200">Recommended Streams & Boards</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {calculatorResult.recommendedBoards.map((b) => (
                          <Badge key={b} className="bg-emerald-600 text-white text-[9px] py-0 px-1.5">Board: {b}</Badge>
                        ))}
                        {calculatorResult.recommendedStreams.map((s) => (
                          <Badge key={s} variant="outline" className="text-emerald-950 dark:text-emerald-200 text-[9px] py-0 px-1.5">{s}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="p-2 rounded bg-purple-50 dark:bg-purple-950/30 border border-purple-200">
                      <div className="text-[10px] font-bold text-purple-900 dark:text-purple-200">Suggested Careers</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {calculatorResult.careerPaths.map((cp) => (
                          <Badge key={cp} variant="secondary" className="text-[9px] py-0 px-1.5">{cp}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* Main Exploration Controls (compact vertical density) */}
      <section className="container max-w-7xl mx-auto px-3 sm:px-4 mt-3 space-y-3.5">
        {/* Search & Quick Filters Bar */}
        <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-sm border space-y-2.5">
          <div className="flex flex-col lg:flex-row items-center gap-2">
            {/* Dynamic Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={`Search ${allInstitutes.length}+ schools & colleges (name, city, country, board)...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                    scrollToResults();
                  }
                }}
                className="pl-9 pr-24 text-xs h-9 w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    setSearchQuery("");
                    e.currentTarget.parentElement?.querySelector("input")?.focus();
                  }}
                  className="absolute right-14 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
                  aria-label="Clear search"
                  title="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={scrollToResults}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2.5 text-[11px] font-semibold"
              >
                Find
              </Button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
              <Button
                variant={selectedType === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("all")}
                className="text-[11px] sm:text-xs flex-1 lg:flex-none h-8 px-2.5"
              >
                All ({allInstitutes.length})
              </Button>
              <Button
                variant={selectedType === "school" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("school")}
                className="text-[11px] sm:text-xs flex-1 lg:flex-none gap-1 h-8 px-2.5"
              >
                <School className="h-3.5 w-3.5 shrink-0" /> Schools ({allInstitutes.filter((i) => i.type === "school").length})
              </Button>
              <Button
                variant={selectedType === "college" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType("college")}
                className="text-[11px] sm:text-xs flex-1 lg:flex-none gap-1 h-8 px-2.5"
              >
                <Building className="h-3.5 w-3.5 shrink-0" /> Colleges ({allInstitutes.filter((i) => i.type === "college" || i.type === "university").length})
              </Button>
            </div>
          </div>

          {/* Granular Filter Row: Board, Country/Global, Ownership, Max Fee, Toggles, Sort */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2 pt-2 border-t text-xs">
            {/* Board Selector */}
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground">Board Affiliation</label>
              <select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value as any)}
                className="w-full mt-0.5 h-8 px-2 border rounded-md bg-background text-xs"
              >
                <option value="all">All Boards</option>
                <option value="CBSE">CBSE Board</option>
                <option value="ICSE">ICSE Board</option>
                <option value="UP Board">UP Board</option>
                <option value="State Board">State Boards</option>
                <option value="IB">IB / International</option>
              </select>
            </div>

            {/* Country / Global Selector */}
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground">Country / Global</label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full mt-0.5 h-8 px-2 border rounded-md bg-background text-xs"
              >
                <option value="all">All Countries ({allInstitutes.length})</option>
                <option value="International">🌍 Global / Outside India</option>
                {availableCountries.map((c) => (
                  <option key={c.country} value={c.country}>
                    {c.country} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Ownership */}
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground">Ownership</label>
              <select
                value={selectedOwnership}
                onChange={(e) => setSelectedOwnership(e.target.value as any)}
                className="w-full mt-0.5 h-8 px-2 border rounded-md bg-background text-xs"
              >
                <option value="all">All Ownerships</option>
                <option value="central_govt">Central Government</option>
                <option value="state_govt">State Government</option>
                <option value="deemed">Deemed University</option>
                <option value="private">Private Institution</option>
                <option value="international">International / Global</option>
              </select>
            </div>

            {/* Max Fee Budget (up to ₹1 Cr/yr) */}
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground">Max Fee / Yr</label>
              <select
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="w-full mt-0.5 h-8 px-2 border rounded-md bg-background text-xs"
              >
                <option value={0}>Any Budget</option>
                <option value={100000}>Under ₹1L/yr</option>
                <option value={250000}>Under ₹2.5L/yr</option>
                <option value={500000}>Under ₹5L/yr</option>
                <option value={1500000}>Under ₹15L/yr</option>
                <option value={3500000}>Under ₹35L/yr</option>
                <option value={5000000}>Under ₹50L/yr</option>
                <option value={10000000}>Under ₹1 Cr/yr</option>
              </select>
            </div>

            {/* Verified Placement Toggle (compact + brief 2s notification) */}
            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => {
                  const next = !placementOnly;
                  setPlacementOnly(next);
                  toast(next ? "Verified Placement On" : "Verified Placement Off", {
                    duration: 2000,
                  });
                }}
                className={`w-full h-8 px-2 rounded-md border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  placementOnly
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-muted/30 hover:bg-muted text-muted-foreground"
                }`}
              >
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span className="truncate">Verified Placement</span>
              </button>
            </div>

            {/* Audited Campus Toggle */}
            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => setAuditOnly(!auditOnly)}
                className={`w-full h-8 px-2 rounded-md border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  auditOnly
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-muted/30 hover:bg-muted text-muted-foreground"
                }`}
              >
                <FileCheck className="h-3 w-3 shrink-0" />
                <span className="truncate">Audited Campus</span>
              </button>
            </div>

            {/* Sort By & Reset */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-muted-foreground">Sort</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full mt-1 p-2 border rounded-md bg-background text-xs"
                >
                  <option value="rank">Overall Rank</option>
                  <option value="placement">Highest CTC</option>
                  <option value="rating">Rating (/10)</option>
                  <option value="fee_low">Lowest Fee</option>
                </select>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-8 mt-4 text-xs text-muted-foreground p-2"
                title="Reset all filters"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Smart Compact Cities Filter: Top 3-4 most-searched + Pinned + Expand/Contract + All-India Search */}
          <div className="pt-2 border-t space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                <span className="font-semibold text-[11px]">Cities</span>
                {selectedCities.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedCities([])}
                    className="text-blue-600 hover:underline font-medium text-[11px] ml-1"
                  >
                    Clear ({selectedCities.length})
                  </button>
                )}
              </div>

              {/* Search / Enter any Indian City or Town */}
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="h-3 w-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  value={citySearchInput}
                  onChange={(e) => setCitySearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && citySearchInput.trim()) {
                      e.preventDefault();
                      handleSelectSearchedCity(
                        matchingCitySuggestions[0] || citySearchInput.trim()
                      );
                    }
                  }}
                  placeholder={`Search city (${ALL_INDIA_CITIES.length}+ across India)...`}
                  className="h-7 text-[11px] pl-7 pr-7"
                />
                {citySearchInput && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      setCitySearchInput("");
                      e.currentTarget.parentElement?.querySelector("input")?.focus();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear city filter"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}

                {matchingCitySuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-40 rounded-lg border bg-popover text-popover-foreground shadow-lg p-1.5 max-h-44 overflow-y-auto flex flex-wrap gap-1">
                    {matchingCitySuggestions.map((city) => (
                      <button
                        key={`sug_${city}`}
                        type="button"
                        onClick={() => handleSelectSearchedCity(city)}
                        className="px-2 py-1 rounded-md text-[11px] bg-muted/60 hover:bg-blue-600 hover:text-white transition-colors"
                      >
                        + {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Top 4 Most-Searched Cities + Pinned + Expand/Contract */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(() => {
                const topSlice = rankedCities.slice(0, showAllCities ? 28 : 4);
                const pinnedAndTop = Array.from(new Set([...selectedCities, ...topSlice]));
                return pinnedAndTop.map((city) => {
                  const isSelected = selectedCities.includes(city);
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => toggleCity(city)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] transition-all border ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 font-bold shadow-sm"
                          : "bg-muted/40 hover:bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {city} {isSelected && "✓"}
                    </button>
                  );
                });
              })()}

              <button
                type="button"
                onClick={() => setShowAllCities((prev) => !prev)}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-dashed border-blue-400/60 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 inline-flex items-center gap-1"
              >
                <span>{showAllCities ? "Show Top 4" : "More Cities"}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${showAllCities ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Results Header */}
        <div
          ref={resultsSectionRef}
          className="scroll-mt-20 flex items-center justify-between text-xs text-muted-foreground px-1"
        >
          <div>
            Showing <strong className="text-foreground">{filteredInstitutes.length}</strong> institutions matching your map criteria
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" /> Corporate Verified
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 ml-2" /> Self-Reported
          </div>
        </div>

        {/* Institutions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInstitutes.slice(0, visibleCount).map((inst) => {
            const isCompared = comparedInstitutes.includes(inst.id);
            const isPlacementVerified = inst.placement.status === "verified";
            const isAuditVerified = inst.audit.status === "verified";
            const isSchool = inst.type === "school";

            return (
              <Card
                key={inst.id}
                onClick={() => openInstituteModal(inst)}
                className={`cursor-pointer overflow-hidden border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative flex flex-col justify-between ${
                  isCompared ? "ring-2 ring-blue-600 border-blue-600" : "border-slate-200 dark:border-slate-800"
                }`}
              >
                {/* Top Card Image & Badge Overlay */}
                <div className="relative aspect-[16/9] bg-muted overflow-hidden">
                  <img
                    src={getInstituteHeroImage(inst)}
                    alt={inst.name}
                    loading="lazy"
                    onError={(e) => {
                      const fallback = resolveAssetUrl();
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Top Badges — Single clean ownership badge */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 flex-wrap">
                    <div className="flex items-center gap-1">
                      <Badge
                        className={`text-[10px] font-bold px-2 py-0.5 ${
                          isSchool ? "bg-amber-400 text-amber-950" : "bg-emerald-400 text-emerald-950"
                        }`}
                      >
                        {isSchool ? "School" : "College"}
                      </Badge>
                      <Badge className="bg-black/65 backdrop-blur-md text-white text-[10px]">
                        {getOwnershipBadgeLabel(inst)}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      {inst.boards?.map((b) => (
                        <Badge key={b} className="bg-black/60 backdrop-blur-md text-white text-[10px]">
                          {b}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Image Overlay Info */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h3 className="font-bold text-base line-clamp-1 text-white">{inst.name}</h3>
                    <div className="flex items-center gap-1 text-[11px] text-blue-200">
                      <MapPin className="h-3 w-3 text-amber-300" />
                      <span>{inst.location.city}, {inst.location.state}</span>
                      <span className="opacity-70 ml-1">({inst.yearsInOperation} yrs est.)</span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between text-xs">
                  {/* Verification / Academic Badges */}
                  <div className="space-y-1.5">
                    {!isSchool ? (
                      // College Placement Tag
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlacementVerifyInst(inst);
                        }}
                        className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer hover:opacity-95 transition-opacity ${
                          isPlacementVerified
                            ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                            : "bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                        }`}
                        title="Click to view corporate verification procedure"
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          {isPlacementVerified ? (
                            <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                          )}
                          <span>
                            {isPlacementVerified ? "VERIFIED PLACEMENT" : "UNVERIFIED CLAIM"} ({inst.placement.claimedPlacementRate ?? inst.placement.lastYearPlacementRate}%)
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold">
                          Avg: {formatPackageLPA(inst.placement.averagePackageLPA)}
                        </span>
                      </div>
                    ) : (
                      // School Academic Results Tag (No Placement Data!)
                      <div className="p-2 rounded-lg border bg-blue-50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold">
                          <BookOpen className="h-4 w-4 text-blue-600 flex-shrink-0" />
                          <span>BOARD EXCELLENCE TRACK</span>
                        </div>
                        <span className="text-[10px] font-semibold">100% Pass Rate</span>
                      </div>
                    )}

                    {/* Physical Audit Tag */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setAuditModalInst(inst);
                      }}
                      className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer hover:opacity-95 transition-opacity ${
                        isAuditVerified
                          ? "bg-blue-50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                          : "bg-orange-50 dark:bg-orange-950/25 border-orange-300 dark:border-orange-800 text-orange-950 dark:text-orange-200"
                      }`}
                      title="Click to view campus audit procedure"
                    >
                      <div className="flex items-center gap-1.5 font-bold">
                        {isAuditVerified ? (
                          <FileCheck className="h-4 w-4 text-blue-600 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-orange-600 flex-shrink-0" />
                        )}
                        <span>{isAuditVerified ? "Campus Audited" : "Campus Audit Pending"}</span>
                      </div>
                      <span className="text-[10px] font-semibold">
                        {isAuditVerified ? `${inst.audit.randomStudentInterviewCount} Students Sampled` : "Click to Audit"}
                      </span>
                    </div>
                  </div>

                  {/* Financial & Calibrated 10.0 Rating Highlights */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-muted/40 text-[11px]">
                    <div>
                      <span className="text-muted-foreground">Annual Tuition:</span>
                      <div className="font-bold text-foreground">
                        ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Official / Student:</span>
                      <div className="font-bold text-amber-600 dark:text-amber-400">
                        ⭐ {inst.ratings.overall} <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">| 👥 {inst.studentCommunityRating ?? inst.ratings.overall}</span>
                      </div>
                    </div>
                  </div>

                  {/* Key Advantage */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted-foreground">Key Advantage:</span>
                    <p className="text-[11px] text-foreground line-clamp-1 font-medium">
                      ✓ {inst.advantages[0]}
                    </p>
                  </div>

                  {/* Actions & Compare Button */}
                  <div className="pt-2 border-t space-y-2">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                        onClick={(e) => {
                          e.stopPropagation();
                          openInstituteModal(inst);
                        }}
                      >
                        Explore Profile
                      </Button>
                      <Button
                        size="sm"
                        className={`text-[11px] h-7 px-3 rounded-full font-semibold ${
                          isCompared
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                            : "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white border-0"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(inst);
                        }}
                      >
                        {isCompared ? "Added ✓" : "Compare"}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                      {inst.contact.phone ? (
                        <a
                          href={`tel:${inst.contact.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-blue-600 inline-flex items-center gap-1"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                      ) : (
                        <span className="text-[10px] opacity-60">Phone N/A</span>
                      )}
                      {hasVerifiedWhatsapp(inst.contact.whatsapp, inst.contact.phone) && (
                        <a
                          href={`https://wa.me/${inst.contact.whatsapp.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-emerald-600 inline-flex items-center gap-1 text-emerald-600"
                        >
                          <MessageCircle className="h-3 w-3" /> WhatsApp
                        </a>
                      )}
                      <a
                        href={inst.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="hover:text-foreground inline-flex items-center gap-1"
                      >
                        Website <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Expand / Contract Controls (9 on Phone, 12 on Tablet/Laptop; hidden when 0 or <= base count) */}
        {filteredInstitutes.length > baseVisibleCount && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-8">
            {filteredInstitutes.length > visibleCount && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setVisibleCount((prev) => prev + baseVisibleCount * 2)}
                className="text-xs px-6"
              >
                Load More ({filteredInstitutes.length - visibleCount} remaining)
              </Button>
            )}
            {visibleCount > baseVisibleCount && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  setVisibleCount(baseVisibleCount);
                  window.scrollTo({ top: 220, behavior: "smooth" });
                }}
                className="text-xs px-6 font-semibold"
              >
                Show Less / Contract (Show {baseVisibleCount})
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Floating Compare Bar */}
      {comparedInstitutes.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-950 text-white border border-slate-700 px-3.5 py-2 rounded-full shadow-2xl flex items-center gap-2.5 text-xs backdrop-blur-lg max-w-[calc(100vw-1rem)]">
          <Scale className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="truncate">
            <strong className="text-amber-400">{comparedInstitutes.length}</strong> selected
          </span>
          <Button
            size="sm"
            onClick={() => navigate(`/compare?ids=${comparedInstitutes.join(",")}`)}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-[11px] font-bold h-7 px-3 rounded-full"
          >
            Compare →
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setComparedInstitutes([])}
            className="text-[11px] text-slate-400 hover:text-white h-7 px-2"
          >
            Clear
          </Button>
        </div>
      )}

      {/* Modals */}
      <InstituteDetailModal
        institute={selectedInstituteForDetail}
        isOpen={!!selectedInstituteForDetail}
        onClose={() => {
          setSelectedInstituteForDetail(null);
          if (routeInstituteId) navigate(-1);
        }}
        onOpenAuditBooking={(inst) => {
          setSelectedInstituteForDetail(null);
          setAuditModalInst(inst);
        }}
        onOpenPlacementVerification={(inst) => {
          setSelectedInstituteForDetail(null);
          setPlacementVerifyInst(inst);
        }}
        onOpenApply={(inst) => {
          setSelectedInstituteForDetail(null);
          setApplyModalInst(inst);
        }}
        onToggleCompare={toggleCompare}
        isCompared={selectedInstituteForDetail ? comparedInstitutes.includes(selectedInstituteForDetail.id) : false}
      />

      <AuditBookingModal
        institute={auditModalInst}
        isOpen={!!auditModalInst}
        onClose={() => setAuditModalInst(null)}
      />

      <PlacementVerificationModal
        institute={placementVerifyInst}
        isOpen={!!placementVerifyInst}
        onClose={() => setPlacementVerifyInst(null)}
      />

      <NewInstituteModal
        isOpen={newInstModalOpen}
        onClose={() => setNewInstModalOpen(false)}
      />

      <DirectApplyModal
        institute={applyModalInst}
        isOpen={!!applyModalInst}
        onClose={() => setApplyModalInst(null)}
      />
    </div>
  );
}
