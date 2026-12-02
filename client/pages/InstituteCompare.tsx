import React, { useState, useMemo } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  Institute,
  loadInstitutes,
  compareInstitutes,
  ComparisonResult,
  formatPackageLPA,
} from "@/lib/institutes-dataset";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  XCircle,
  Plus,
  ArrowLeft,
  Award,
  ExternalLink,
  MapPin,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import InstituteDetailModal from "@/components/institutes/InstituteDetailModal";
import DirectApplyModal from "@/components/institutes/DirectApplyModal";
import AuditBookingModal from "@/components/institutes/AuditBookingModal";
import PlacementVerificationModal from "@/components/institutes/PlacementVerificationModal";

export default function InstituteCompare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const allInstitutes = useMemo(() => loadInstitutes(), []);

  // Parse IDs from search param ?ids=iit-delhi,dtu-delhi (empty by default until user picks colleges)
  const idsParam = searchParams.get("ids");
  const selectedIds = useMemo(() => {
    if (!idsParam) {
      return [];
    }
    return idsParam.split(",").filter(Boolean);
  }, [idsParam]);

  const [candidateToAdd, setCandidateToAdd] = useState("");
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerIds, setPickerIds] = useState<string[]>([]);
  const [detailModalInst, setDetailModalInst] = useState<Institute | null>(null);
  const [applyModalInst, setApplyModalInst] = useState<Institute | null>(null);

  const pickerMatches = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const source = q
      ? allInstitutes.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.shortName.toLowerCase().includes(q) ||
            i.location.city.toLowerCase().includes(q) ||
            (i.location.country || "India").toLowerCase().includes(q)
        )
      : allInstitutes;
    return source.slice(0, 18);
  }, [allInstitutes, pickerSearch]);

  const comparisonData: ComparisonResult | null = useMemo(() => {
    if (selectedIds.length === 0) return null;
    try {
      return compareInstitutes(selectedIds);
    } catch {
      return null;
    }
  }, [selectedIds]);

  const removeInstitute = (idToRemove: string) => {
    const updated = selectedIds.filter((id) => id !== idToRemove);
    if (updated.length === 0) {
      setSearchParams({});
    } else {
      setSearchParams({ ids: updated.join(",") });
    }
  };

  const clearAllInstitutes = () => {
    setSearchParams({});
    setPickerIds([]);
    setCandidateToAdd("");
  };

  const addInstitute = () => {
    if (!candidateToAdd) return;
    if (selectedIds.includes(candidateToAdd)) return;
    if (selectedIds.length >= 4) {
      alert("Maximum 4 institutions can be compared simultaneously.");
      return;
    }
    const updated = [...selectedIds, candidateToAdd];
    setSearchParams({ ids: updated.join(",") });
    setCandidateToAdd("");
  };

  if (!comparisonData || comparisonData.institutes.length === 0) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4 space-y-5">
        <div className="text-center space-y-2">
          <Scale className="h-10 w-10 text-blue-600 mx-auto" />
          <h1 className="text-xl sm:text-2xl font-extrabold">Compare Schools &amp; Colleges</h1>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Select 2 to 4 institutions below to compare fees, verified vs self-reported placements, audit scores, and student ratings side by side.
          </p>
        </div>

        <Card className="border shadow-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={`Search ${allInstitutes.length}+ institutions (IIT, Oxford, Harvard, Amity, DPS...)`}
                  className="w-full h-9 pl-3 pr-8 text-xs border rounded-lg bg-background"
                />
                {pickerSearch && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      setPickerSearch("");
                      e.currentTarget.parentElement?.querySelector("input")?.focus();
                    }}
                    aria-label="Clear compare search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
              <Button
                size="sm"
                disabled={pickerIds.length < 2}
                onClick={() => setSearchParams({ ids: pickerIds.join(",") })}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 px-4 shrink-0"
              >
                Compare Selected ({pickerIds.length}/4)
              </Button>
            </div>

            {pickerIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-semibold text-muted-foreground">Selected:</span>
                {pickerIds.map((pid) => {
                  const found = allInstitutes.find((x) => x.id === pid);
                  return (
                    <Badge key={pid} className="bg-blue-600 text-white text-[11px] gap-1 cursor-pointer" onClick={() => setPickerIds((prev) => prev.filter((id) => id !== pid))}>
                      {found?.shortName || pid} ✕
                    </Badge>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1 max-h-80 overflow-y-auto">
              {pickerMatches.map((inst) => {
                const picked = pickerIds.includes(inst.id);
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => {
                      setPickerIds((prev) => {
                        if (prev.includes(inst.id)) return prev.filter((x) => x !== inst.id);
                        if (prev.length >= 4) return prev;
                        return [...prev, inst.id];
                      });
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                      picked
                        ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 ring-1 ring-blue-500"
                        : "hover:bg-muted/60"
                    }`}
                  >
                    <div className="font-bold truncate">{inst.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {inst.location.city}, {inst.location.country || inst.location.state} • ⭐ {inst.ratings.overall}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px] text-muted-foreground">
              <span>Pick at least 2 institutions to generate the matrix.</span>
              <Button variant="outline" size="sm" onClick={() => navigate("/institutes")} className="text-xs h-7">
                Browse Full Directory
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { institutes, verdict } = comparisonData;

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950/50 py-3 px-2.5 sm:py-5 sm:px-4">
      <div className="container max-w-7xl mx-auto space-y-3 sm:space-y-5">
        {/* Compact Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 border-b pb-2.5 sm:pb-3">
          <div className="space-y-0.5">
            <Link
              to="/institutes"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              <ArrowLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Back to Directory
            </Link>
            <h1 className="text-lg sm:text-2xl font-extrabold flex items-center gap-1.5 sm:gap-2">
              <Scale className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              Compare Institutions
            </h1>
          </div>

          {/* Add candidate dropdown + Clear All */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto min-w-0">
            {institutes.length < 4 && (
              <>
                <select
                  value={candidateToAdd}
                  onChange={(e) => setCandidateToAdd(e.target.value)}
                  className="w-full sm:w-auto min-w-0 flex-1 px-2.5 py-1 border rounded-md bg-background text-[11px] sm:text-xs h-8 truncate"
                >
                  <option value="">+ Add institute...</option>
                  {allInstitutes
                    .filter((i) => !selectedIds.includes(i.id))
                    .slice(0, 120)
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.shortName || i.name} ({i.location.city})
                      </option>
                    ))}
                </select>
                <Button size="sm" onClick={addInstitute} disabled={!candidateToAdd} className="text-xs h-8 px-2.5 gap-1 shrink-0">
                  <Plus className="h-3.5 w-3.5" /> Add
                </Button>
              </>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={clearAllInstitutes}
              className="text-xs h-8 px-2.5 gap-1 shrink-0 text-rose-600 border-rose-200 hover:bg-rose-50 dark:text-rose-400 dark:border-rose-900 dark:hover:bg-rose-950/30"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear All
            </Button>
          </div>
        </div>

        {/* VERDICT SUMMARY CARD (Compact on Mobile) */}
        <Card className="border border-indigo-200 dark:border-indigo-900 bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-purple-50/80 dark:from-slate-900 dark:to-slate-800 shadow-sm">
          <CardHeader className="p-3 sm:p-5 pb-1.5 sm:pb-2.5">
            <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 font-bold text-[10px] sm:text-xs uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              Compare Verdict
            </div>
            <CardTitle className="text-sm sm:text-lg font-extrabold text-indigo-950 dark:text-indigo-100">
              Key Differences
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-5 pt-0 space-y-2.5 text-xs">
            <p className="text-[11px] sm:text-sm font-medium leading-snug text-slate-800 dark:text-slate-200">
              {verdict.summary}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="p-2 sm:p-3 bg-white/80 dark:bg-slate-900/80 rounded-lg border">
                <span className="text-[10px] text-muted-foreground block">Placements</span>
                <span className="font-bold text-[11px] sm:text-xs text-emerald-600 line-clamp-1">{verdict.categoryWins.placement}</span>
              </div>
              <div className="p-2 sm:p-3 bg-white/80 dark:bg-slate-900/80 rounded-lg border">
                <span className="text-[10px] text-muted-foreground block">Best Budget</span>
                <span className="font-bold text-[11px] sm:text-xs text-blue-600 line-clamp-1">{verdict.categoryWins.fees}</span>
              </div>
              <div className="p-2 sm:p-3 bg-white/80 dark:bg-slate-900/80 rounded-lg border">
                <span className="text-[10px] text-muted-foreground block">Infra &amp; Labs</span>
                <span className="font-bold text-[11px] sm:text-xs text-indigo-600 line-clamp-1">{verdict.categoryWins.infrastructure}</span>
              </div>
              <div className="p-2 sm:p-3 bg-white/80 dark:bg-slate-900/80 rounded-lg border">
                <span className="text-[10px] text-muted-foreground block">Academics</span>
                <span className="font-bold text-[11px] sm:text-xs text-purple-600 line-clamp-1">{verdict.categoryWins.academics}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MOBILE COMPACT COMPARE VIEW (Zero Horizontal Overflow) */}
        <div className="md:hidden space-y-3">
          {/* Selected Institutes Compact Strip */}
          <div className="grid grid-cols-2 gap-2">
            {institutes.map((inst) => (
              <Card key={`m_hdr_${inst.id}`} className="border bg-card">
                <CardContent className="p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <Badge
                      className={`text-[9px] px-1.5 py-0 ${
                        inst.type === "school"
                          ? "bg-amber-400 text-amber-950"
                          : "bg-emerald-400 text-emerald-950"
                      }`}
                    >
                      {inst.type === "school" ? "School" : "College"}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => removeInstitute(inst.id)}
                      className="text-muted-foreground hover:text-red-500 text-xs px-1"
                      aria-label={`Remove ${inst.shortName || inst.name}`}
                    >
                      ✕
                    </button>
                  </div>
                  <h3 className="font-bold text-xs leading-tight line-clamp-2">{inst.shortName || inst.name}</h3>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-0.5 truncate">
                    <MapPin className="h-2.5 w-2.5 text-blue-500 shrink-0" />
                    <span className="truncate">{inst.location.city}</span>
                  </div>
                  <div className="flex gap-1 pt-0.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailModalInst(inst)}
                      className="text-[10px] h-6 px-1.5 flex-1"
                    >
                      Profile
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setApplyModalInst(inst)}
                      className="text-[10px] h-6 px-1.5 flex-1 bg-blue-600 text-white"
                    >
                      Apply
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Mobile Metric Comparison Blocks */}
          <Card className="border bg-card">
            <CardContent className="p-2.5 space-y-2 text-[11px]">
              <div className="font-bold text-xs text-foreground border-b pb-1">Placements &amp; Verification</div>
              <div className="grid grid-cols-2 gap-2">
                {institutes.map((inst) => (
                  <div key={`m_pl_${inst.id}`} className="p-2 rounded-lg bg-muted/30 border space-y-1">
                    <div className="font-bold text-[10px] truncate text-muted-foreground">{inst.shortName || inst.name}</div>
                    {inst.type !== "school" ? (
                      <>
                        <Badge className={`text-[9px] px-1 py-0 ${inst.placement.status === "verified" ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"}`}>
                          {inst.placement.status === "verified" ? "Verified" : "Claim Only"}
                        </Badge>
                        <div>Avg: <strong className="text-emerald-600">{formatPackageLPA(inst.placement.averagePackageLPA)}</strong></div>
                        <div>Top: <strong className="text-purple-600">{formatPackageLPA(inst.placement.highestPackageLPA)}</strong></div>
                        <div>Rate: <strong>{inst.placement.lastYearPlacementRate}%</strong></div>
                      </>
                    ) : (
                      <Badge className="bg-blue-600 text-white text-[9px] px-1 py-0">100% Board Pass</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border bg-card">
            <CardContent className="p-2.5 space-y-2 text-[11px]">
              <div className="font-bold text-xs text-foreground border-b pb-1">Annual Fees &amp; Ratings</div>
              <div className="grid grid-cols-2 gap-2">
                {institutes.map((inst) => (
                  <div key={`m_fee_${inst.id}`} className="p-2 rounded-lg bg-muted/30 border space-y-1">
                    <div className="font-bold text-[10px] truncate text-muted-foreground">{inst.shortName || inst.name}</div>
                    <div className="font-bold text-foreground">₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr</div>
                    <div className="text-amber-600 font-bold">
                      ⭐ {inst.ratings.overall}/10 <span className="text-[10px] text-blue-600 dark:text-blue-400">• 👥 {inst.studentCommunityRating ?? inst.ratings.overall}/10</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {inst.audit.status === "verified" ? "✓ Campus Audited" : "Campus Audit Pending"} • Fac: {inst.ratings.faculty}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border bg-card">
            <CardContent className="p-2.5 space-y-2 text-[11px]">
              <div className="font-bold text-xs text-foreground border-b pb-1">Top Advantage &amp; Caution</div>
              <div className="grid grid-cols-2 gap-2">
                {institutes.map((inst) => (
                  <div key={`m_pc_${inst.id}`} className="p-2 rounded-lg bg-muted/30 border space-y-1">
                    <div className="font-bold text-[10px] truncate text-muted-foreground">{inst.shortName || inst.name}</div>
                    <p className="text-[10px] text-emerald-700 dark:text-emerald-400 line-clamp-2">✓ {inst.advantages[0]}</p>
                    <p className="text-[10px] text-rose-700 dark:text-rose-400 line-clamp-2">• {inst.disadvantages[0]}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* DESKTOP/TABLET COMPARE MATRIX */}
        <div className="hidden md:block overflow-x-auto border rounded-2xl bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full border-collapse text-xs min-w-[700px]">
            {/* Header Columns */}
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 text-left font-bold text-muted-foreground w-1/5 min-w-[180px]">
                  Evaluation Criteria
                </th>
                {institutes.map((inst) => (
                  <th key={inst.id} className="p-4 text-left border-l relative align-top">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <Badge
                          className={`text-[10px] ${
                            inst.type === "school"
                              ? "bg-amber-400 text-amber-950"
                              : "bg-emerald-400 text-emerald-950"
                          }`}
                        >
                          {inst.type === "school" ? "School" : "College"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeInstitute(inst.id)}
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-red-500 rounded-full"
                          title="Remove from comparison"
                        >
                          ✕
                        </Button>
                      </div>

                      <h3 className="font-extrabold text-sm text-foreground leading-snug">{inst.name}</h3>

                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <MapPin className="h-3 w-3 text-blue-600" />
                        <span>{inst.location.city}, {inst.location.state}</span>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDetailModalInst(inst)}
                          className="text-[11px] h-7 px-2"
                        >
                          Full Profile
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setApplyModalInst(inst)}
                          className="text-[11px] h-7 px-2 bg-blue-600 text-white hover:bg-blue-700"
                        >
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y text-xs">
              {/* ROW 1: PLACEMENT VERIFICATION TAG */}
              <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Placement Verification Tag
                </td>
                {institutes.map((inst) => {
                  const isVerified = inst.placement.status === "verified";
                  return (
                    <td key={inst.id} className="p-4 border-l">
                      <div
                        className={`p-2.5 rounded-lg border font-bold text-xs inline-flex items-center gap-1.5 ${
                          isVerified
                            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                            : "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                        }`}
                      >
                        {isVerified ? (
                          <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                        )}
                        <span>{isVerified ? "VERIFIED PLACEMENT" : "UNVERIFIED (SELF-REPORTED)"}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        {isVerified ? "Confirmed via hiring company HR" : "Awaiting corporate confirmation"}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 2: CAMPUS AUDIT STATUS */}
              <tr>
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  On-Site Campus Audit
                </td>
                {institutes.map((inst) => {
                  const isAudited = inst.audit.status === "verified";
                  return (
                    <td key={inst.id} className="p-4 border-l">
                      <div
                        className={`p-2.5 rounded-lg border font-bold text-xs inline-flex items-center gap-1.5 ${
                          isAudited
                            ? "bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                            : "bg-orange-50 dark:bg-orange-950/25 border-orange-300 dark:border-orange-800 text-orange-950 dark:text-orange-200"
                        }`}
                      >
                        {isAudited ? (
                          <FileCheck className="h-4 w-4 text-blue-600 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-orange-600 flex-shrink-0" />
                        )}
                        <span>{isAudited ? "Campus Audited" : "Campus Audit Pending"}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        {isAudited
                          ? inst.audit.auditTeamSize
                            ? `Inspected by ${inst.audit.auditTeamSize} auditors (${inst.audit.lastAuditDate || "Verified"})`
                            : "Campus infrastructure & accreditation verified"
                          : "Physical on-site inspection pending"}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 2B: OFFICIAL AUDIT VS STUDENT RATING & TUITION */}
              <tr>
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Official vs Student Rating &amp; Fee
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l space-y-1">
                    <div className="font-bold text-amber-600 dark:text-amber-400">
                      ⭐ {inst.ratings.overall}/10 Official • 👥 {inst.studentCommunityRating ?? inst.ratings.overall}/10 Students
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Tuition: ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                      {inst.feeStructure.hostelPerYear ? ` • Hostel: ₹${inst.feeStructure.hostelPerYear.toLocaleString("en-IN")}/yr` : ""}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Seats: {inst.seatMatrix.availableSeats} open / {inst.seatMatrix.totalSeats} total
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 3: KEY ADVANTAGES (Side-by-Side Advantages) */}
              <tr className="bg-emerald-50/20 dark:bg-emerald-950/10">
                <td className="p-4 font-bold text-emerald-900 dark:text-emerald-300">
                  Key Advantages & Strengths
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l">
                    <ul className="space-y-1.5 text-[11px]">
                      {inst.advantages.map((adv, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span className="text-foreground">{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>

              {/* ROW 4: KEY DISADVANTAGES (Side-by-Side Disadvantages) */}
              <tr className="bg-red-50/20 dark:bg-red-950/10">
                <td className="p-4 font-bold text-red-900 dark:text-red-300">
                  Disadvantages & Considerations
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l">
                    <ul className="space-y-1.5 text-[11px]">
                      {inst.disadvantages.map((dis, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <XCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                          <span className="text-foreground">{dis}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>

              {/* ROW 5: PLACEMENT NUMBERS */}
              <tr>
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Placement & Academic Outcome
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l space-y-1">
                    {inst.type !== "school" ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Placement Rate:</span>
                          <strong className="text-blue-600">{inst.placement.lastYearPlacementRate}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Average CTC:</span>
                          <strong className="text-emerald-600">{formatPackageLPA(inst.placement.averagePackageLPA)}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Highest CTC:</span>
                          <strong className="text-purple-600">{formatPackageLPA(inst.placement.highestPackageLPA)}</strong>
                        </div>
                        <div className="text-[10px] text-muted-foreground pt-1">
                          Top Recruiters: {inst.placement.topRecruiters.slice(0, 4).join(", ")}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Board Track:</span>
                          <strong className="text-emerald-600">100% Pass Rate</strong>
                        </div>
                        <div className="text-[10px] text-muted-foreground pt-1">
                          Premier Admissions: {inst.placement.topRecruiters.slice(0, 3).join(", ")}
                        </div>
                      </>
                    )}
                  </td>
                ))}
              </tr>

              {/* ROW 6: FEE STRUCTURE */}
              <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Annual Fee & Capacity
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l space-y-1">
                    <div className="text-sm font-bold text-foreground">
                      ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                    </div>
                    {inst.totalStudentsEnrolled && (
                      <div className="text-[11px] text-muted-foreground">
                        Enrolled: {inst.totalStudentsEnrolled.toLocaleString()} students
                      </div>
                    )}
                    {inst.seatMatrix && (
                      <div className="text-[11px] text-muted-foreground">
                        Available Seats: {inst.seatMatrix.availableSeats} / {inst.seatMatrix.totalSeats}
                      </div>
                    )}
                    <div className="text-[10px] font-semibold text-emerald-600">
                      {inst.feeStructure.scholarshipAvailable ? "✓ Scholarships Offered" : "Standard Fee Only"}
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 7: RATINGS COMPARISON (Scale 10.0) */}
              <tr>
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Ratings (Scale: 10.0)
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span>Overall Score:</span>
                      <span className="font-bold text-amber-600">⭐ {inst.ratings.overall} / 10.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Faculty:</span>
                      <span className="font-bold">{inst.ratings.faculty} / 10.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Infrastructure:</span>
                      <span className="font-bold">{inst.ratings.infrastructure} / 10.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Student Caliber:</span>
                      <span className="font-bold">{inst.ratings.studentCaliber} / 10.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sports/Extra:</span>
                      <span className="font-bold">{inst.ratings.sportsAndExtracurricular} / 10.0</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 8: LABS & PHYSICAL FACILITIES */}
              <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Laboratories & Sports Facilities
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l text-[11px] space-y-1">
                    <div className="flex items-center gap-1.5">
                      {inst.audit.inspectedLabs?.csDeptLabs ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>CS & IT Computing Hub</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inst.audit.inspectedLabs?.physicsLab ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>Physics / Electronic Labs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inst.audit.inspectedLabs?.chemistryLab ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>Chemistry Labs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inst.audit.inspectedLabs?.sportsGrounds ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>Sports Complex & Athletic Grounds</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 9: CONTACT & LINKS */}
              <tr>
                <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                  Direct Admission Contact
                </td>
                {institutes.map((inst) => (
                  <td key={inst.id} className="p-4 border-l space-y-2">
                    <div className="text-[11px]">
                      <div><strong>Phone:</strong> {inst.contact.phone}</div>
                      <div><strong>Email:</strong> {inst.contact.email}</div>
                    </div>
                    <Button
                      size="sm"
                      className="w-full text-xs bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => setApplyModalInst(inst)}
                    >
                      Apply / Inquire Directly
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <InstituteDetailModal
        institute={detailModalInst}
        isOpen={!!detailModalInst}
        onClose={() => setDetailModalInst(null)}
        onOpenAuditBooking={() => {}}
        onOpenPlacementVerification={() => {}}
        onOpenApply={(inst) => setApplyModalInst(inst)}
        onToggleCompare={() => {}}
        isCompared={true}
      />

      <DirectApplyModal
        institute={applyModalInst}
        isOpen={!!applyModalInst}
        onClose={() => setApplyModalInst(null)}
      />
    </div>
  );
}
