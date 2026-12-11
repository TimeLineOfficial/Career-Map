import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Institute,
  StudentPlacementRecord,
  PhotoCategory,
  getOwnershipBadgeLabel,
  hasVerifiedWhatsapp,
  resolveAssetUrl,
  formatPackageLPA,
} from "@/lib/institutes-dataset";
import { getInstituteCourseBreakdowns } from "@/lib/course-economics";
import SearchableCourseSelector from "./SearchableCourseSelector";
import {
  ShieldCheck,
  AlertTriangle,
  Building,
  GraduationCap,
  MapPin,
  ExternalLink,
  Phone,
  MessageCircle,
  Calendar,
  CheckCircle2,
  XCircle,
  Users,
  Award,
  DollarSign,
  TrendingUp,
  Camera,
  FileCheck,
  Compass,
  MessageSquare,
  BookOpen,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import StudentReviewsSection from "./StudentReviewsSection";

interface InstituteDetailModalProps {
  institute: Institute | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenAuditBooking: (inst: Institute) => void;
  onOpenPlacementVerification: (inst: Institute) => void;
  onOpenApply: (inst: Institute) => void;
  onToggleCompare: (inst: Institute) => void;
  isCompared: boolean;
}

export default function InstituteDetailModal({
  institute,
  isOpen,
  onClose,
  onOpenAuditBooking,
  onOpenPlacementVerification,
  onOpenApply,
  onToggleCompare,
  isCompared,
}: InstituteDetailModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [photoFilter, setPhotoFilter] = useState<string>("all");
  const [photoTypeFilter, setPhotoTypeFilter] = useState<"all" | "highlight" | "ground_reality">("all");
  const [showVerificationDetails, setShowVerificationDetails] = useState(false);
  const [rosterView, setRosterView] = useState<"all_time" | "recent">("all_time");

  useEffect(() => {
    setSelectedCourseId("all");
    setRosterView("all_time");
  }, [institute?.id]);

  const courseBreakdowns = useMemo(
    () => (institute ? getInstituteCourseBreakdowns(institute) : []),
    [institute]
  );

  const selectedCourse = useMemo(
    () => courseBreakdowns.find((c) => c.id === selectedCourseId) || null,
    [courseBreakdowns, selectedCourseId]
  );

  if (!institute) return null;

  const isPlacementVerified = institute.placement.status === "verified";
  const isAuditVerified = institute.audit.status === "verified";
  const isSchool = institute.type === "school";

  const displayedAnnualFee = selectedCourse
    ? selectedCourse.annualAverageFeeINR
    : institute.feeStructure.tuitionPerYear;
  const displayedTotalFee = selectedCourse
    ? selectedCourse.totalCourseFeeINR
    : institute.feeStructure.totalEstimated;
  const displayedRatePct =
    !isSchool && selectedCourse?.placementRatePct
      ? selectedCourse.placementRatePct
      : institute.placement.claimedPlacementRate ?? institute.placement.lastYearPlacementRate;
  const displayedAvgLPA =
    !isSchool && selectedCourse?.averagePackageLPA
      ? selectedCourse.averagePackageLPA
      : institute.placement.averagePackageLPA;
  const displayedHighLPA =
    !isSchool && selectedCourse?.highestPackageLPA
      ? selectedCourse.highestPackageLPA
      : institute.placement.highestPackageLPA;
  const displayedMedLPA =
    !isSchool && selectedCourse?.medianPackageLPA
      ? selectedCourse.medianPackageLPA
      : institute.placement.medianPackageLPA;

  const filteredPhotos = institute.photos.filter((p) => {
    if (photoFilter !== "all" && p.category !== photoFilter) return false;
    if (photoTypeFilter !== "all" && p.type !== photoTypeFilter) return false;
    return true;
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onScroll={(e) => {
          if (e.currentTarget.scrollTop > 80 && showVerificationDetails) {
            setShowVerificationDetails(false);
          }
        }}
        className="w-[calc(100vw-1rem)] max-w-4xl max-h-[92vh] overflow-y-auto overflow-x-hidden p-0 gap-0 border-0 shadow-2xl"
      >
        {/* Top Header Banner with Map Theme Accents */}
        <div className="relative bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-3.5 pr-11 sm:p-5 sm:pr-12 rounded-t-lg overflow-hidden">
          {/* Subtle Map Grid Background */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 10px 10px, white 2px, transparent 0)`,
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative z-10 space-y-2.5">
            {/* Compact 1-row Top Badges */}
            <div className="flex flex-wrap items-center gap-1 pr-2">
              <Badge
                className={`text-[10px] leading-none px-1.5 py-1 font-semibold uppercase tracking-wide ${
                  isSchool
                    ? "bg-amber-400 text-amber-950"
                    : "bg-emerald-400 text-emerald-950"
                }`}
              >
                {isSchool ? "School" : "College"}
              </Badge>
              <Badge
                className={`text-[10px] leading-none px-1.5 py-1 font-semibold ${
                  institute.institutionCategory === "government"
                    ? "bg-blue-400 text-blue-950"
                    : "bg-purple-300 text-purple-950"
                }`}
              >
                {getOwnershipBadgeLabel(institute)}
              </Badge>
              {institute.boards && institute.boards.length > 0 && (
                <Badge variant="outline" className="border-white/30 text-white text-[10px] leading-none px-1.5 py-1">
                  {institute.boards.slice(0, 2).join(", ")}
                </Badge>
              )}
              <Badge variant="outline" className="border-white/30 text-white text-[10px] leading-none px-1.5 py-1">
                Est. {institute.establishedYear}
              </Badge>
            </div>

            {/* Title pulled up & readable */}
            <DialogTitle className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
              {institute.name}
            </DialogTitle>

            {/* Address + View on Map in 1 compact row */}
            <DialogDescription className="text-blue-100 flex items-center gap-1.5 text-xs leading-snug">
              <MapPin className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span className="truncate">{institute.location.address}</span>
              <a
                href={institute.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white font-semibold shrink-0 inline-flex items-center gap-0.5 ml-auto"
              >
                Map <ExternalLink className="h-3 w-3" />
              </a>
            </DialogDescription>

            {/* Placement Verified/Pending + Campus Audit in 1 compact horizontal row */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              {!isSchool ? (
                <div
                  onClick={() => onOpenPlacementVerification(institute)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold backdrop-blur-md cursor-pointer hover:opacity-95 transition-opacity min-w-0 ${
                    isPlacementVerified
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100"
                      : "bg-amber-500/20 border-amber-400/50 text-amber-100"
                  }`}
                  title="Click to view corporate verification procedure"
                >
                  {isPlacementVerified ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  )}
                  <span className="truncate">
                    {isPlacementVerified ? "Placement Verified" : "Placement Unverified"}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-300/40 bg-amber-400/15 text-amber-100 text-[11px] font-semibold backdrop-blur-md min-w-0">
                  <Award className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Board Academic Track</span>
                </div>
              )}

              <div
                onClick={() => onOpenAuditBooking(institute)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold backdrop-blur-md cursor-pointer hover:opacity-95 transition-opacity min-w-0 ${
                  isAuditVerified
                    ? "bg-blue-500/20 border-blue-400/50 text-blue-100"
                    : "bg-slate-500/25 border-slate-400/50 text-slate-100"
                }`}
                title="Click to view physical audit details or schedule inspection"
              >
                <FileCheck className="h-3.5 w-3.5 text-blue-300 shrink-0" />
                <span className="truncate">
                  {isAuditVerified ? "Campus Audited" : "Campus Audit Pending"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="p-3 sm:p-5 min-w-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid grid-cols-2 sm:grid-cols-5 w-full h-auto gap-1.5 bg-transparent p-0 text-[11px] sm:text-xs">
              <TabsTrigger
                value="overview"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="courses_fees"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Courses &amp; Fees ({courseBreakdowns.length})
              </TabsTrigger>
              <TabsTrigger
                value="cutoffs"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Cutoffs
              </TabsTrigger>
              <TabsTrigger
                value="placement"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                {isSchool ? "Academics" : "Placements"}
              </TabsTrigger>
              <TabsTrigger
                value="admissions"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Admissions
              </TabsTrigger>
              <TabsTrigger
                value="ranking_scholarships"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Ranking &amp; Aid
              </TabsTrigger>
              <TabsTrigger
                value="audit"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Campus Audit
              </TabsTrigger>
              <TabsTrigger
                value="photos"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Photos ({institute.photos.length})
              </TabsTrigger>
              <TabsTrigger
                value="comparison"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Pros &amp; Cons
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="border border-border/80 bg-muted/40 hover:bg-muted rounded-lg py-2 px-1.5 font-semibold shadow-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md"
              >
                Reviews ({institute.reviews?.length || 0})
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: OVERVIEW */}
            <TabsContent value="overview" className="space-y-4 sm:space-y-5">
              {/* Interactive Searchable Course / Stream Fee & Placement Selector */}
              <div className="space-y-2.5">
                <SearchableCourseSelector
                  courses={courseBreakdowns}
                  selectedCourseId={selectedCourseId}
                  onSelectCourse={setSelectedCourseId}
                  isSchool={isSchool}
                />

                {selectedCourse && (
                  <div className="p-3 sm:p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-blue-900 dark:text-blue-200">
                          {selectedCourse.fullName}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {selectedCourse.durationYears}-Year {isSchool ? "Stream" : "Program"} Breakdown • {selectedCourse.feeNote}
                        </div>
                      </div>
                      <Badge className="bg-blue-600 text-white text-[11px]">
                        Total {selectedCourse.durationYears}Y: ₹{selectedCourse.totalCourseFeeINR.toLocaleString("en-IN")}
                      </Badge>
                    </div>

                    {/* Year-by-Year Tuition Schedule */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                      {selectedCourse.yearlyFeesINR.map((yrFee, idx) => (
                        <div
                          key={`yr_${idx}`}
                          className="p-2 rounded-lg border bg-background/90 text-xs"
                        >
                          <div className="text-[10px] text-muted-foreground">
                            Year {idx + 1} {idx === 0 ? "(Incl. Adm.)" : ""}
                          </div>
                          <div className="font-bold text-foreground">
                            ₹{yrFee.toLocaleString("en-IN")}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Synced Course Placement Snapshot */}
                    {!isSchool && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-blue-200/70 dark:border-blue-800/60 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Synced Placement ({selectedCourse.shortName}):
                          </span>
                          <span>Avg <strong>{formatPackageLPA(displayedAvgLPA)}</strong></span>
                          <span>• High <strong>{formatPackageLPA(displayedHighLPA)}</strong></span>
                          <span>• Rate <strong>{displayedRatePct}%</strong></span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("placement")}
                          className="text-blue-600 dark:text-blue-400 font-semibold hover:underline text-[11px]"
                        >
                          Open Placement Details →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
                  <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                    {selectedCourse ? `${selectedCourse.shortName} Annual` : "Annual Tuition"}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-blue-950 dark:text-blue-100 mt-1">
                    ₹{displayedAnnualFee.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {selectedCourse
                      ? `Full ${selectedCourse.durationYears}Y Total: ₹${displayedTotalFee.toLocaleString("en-IN")}`
                      : institute.feeStructure.scholarshipAvailable
                        ? "Scholarships available"
                        : "Standard fee"}
                  </div>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900">
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    {isSchool ? "Admission Selection Rate" : selectedCourse ? `${selectedCourse.shortName} Rate` : "Placement Rate"}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-950 dark:text-emerald-100 mt-1">
                    {isSchool ? "96%" : `${displayedRatePct}%`}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {isSchool ? "Top University Entry" : `All Courses Avg: ${institute.placement.allTimePlacementRate}%`}
                  </div>
                </div>

                {!isSchool ? (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900">
                    <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                      {selectedCourse ? `${selectedCourse.shortName} Avg` : "Average Package"}
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-purple-950 dark:text-purple-100 mt-1">
                      {formatPackageLPA(displayedAvgLPA)}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Top: {formatPackageLPA(displayedHighLPA)} • Lowest: {formatPackageLPA(institute.placement.lowestPackageLPA)}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900">
                    <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">Board Results</div>
                    <div className="text-xl sm:text-2xl font-bold text-purple-950 dark:text-purple-100 mt-1">
                      100% Pass
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">Top Distinction Track</div>
                  </div>
                )}

                <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900">
                  <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Overall Rating</div>
                  <div className="text-xl sm:text-2xl font-bold text-amber-950 dark:text-amber-100 mt-1 flex items-center gap-1">
                    ⭐ {institute.ratings.overall} <span className="text-xs font-normal text-muted-foreground">/ 10</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Students: 👥 {institute.studentCommunityRating ?? institute.ratings.overall}/10
                  </div>
                </div>
              </div>

              {/* Streams and Programs */}
              <div className="border rounded-xl p-5 space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  Streams, Courses & Academic Domains
                </h4>
                <div className="flex flex-wrap gap-2">
                  {institute.streams.map((stream, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs py-1 px-3">
                      {stream}
                    </Badge>
                  ))}
                </div>
                {institute.coursesOffered && institute.coursesOffered.length > 0 && (
                  <div className="pt-2 border-t border-border/50 space-y-1.5">
                    <div className="text-xs font-semibold text-muted-foreground">Official Courses Offered:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {institute.coursesOffered.map((course, idx) => (
                        <Badge key={`course_${idx}`} variant="outline" className="text-[11px]">
                          {course}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {institute.domainsOffered && institute.domainsOffered.length > 0 && (
                  <div className="pt-2 border-t border-border/50 space-y-1.5">
                    <div className="text-xs font-semibold text-muted-foreground">Academic Domains / Departments:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {institute.domainsOffered.map((dom, idx) => (
                        <Badge key={`dom_${idx}`} className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200 text-[11px]">
                          {dom}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {institute.facultyHighlights && institute.facultyHighlights.length > 0 && (
                  <div className="pt-2 border-t border-border/50 space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground">Verified Leadership & Faculty Disclosures:</div>
                    <ul className="list-disc list-inside text-xs text-muted-foreground space-y-0.5">
                      {institute.facultyHighlights.map((fac, idx) => (
                        <li key={`fac_${idx}`}>{fac}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {institute.publicDisclosureNote && (
                  <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200">
                    {institute.publicDisclosureNote}
                  </div>
                )}
              </div>

              {/* Capacity & Ratings Out of 10.0 */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border rounded-xl p-5 space-y-3">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" /> Capacity & Admission Seats
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-muted/40 rounded-lg">
                      <span className="text-muted-foreground">Enrolled Students:</span>
                      <div className="text-base font-bold mt-0.5 text-foreground">
                        {institute.totalStudentsEnrolled?.toLocaleString() || "N/A"}
                      </div>
                    </div>
                    <div className="p-3 bg-muted/40 rounded-lg">
                      <span className="text-muted-foreground">Available Seats:</span>
                      <div className="text-base font-bold mt-0.5 text-blue-600">
                        {institute.seatMatrix?.availableSeats || "N/A"} / {institute.seatMatrix?.totalSeats || "N/A"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border rounded-xl p-5 space-y-2">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-500" /> Calibrated Ratings (Scale: 10.0)
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span className="text-muted-foreground">Faculty Quality</span>
                        <span className="font-bold">{institute.ratings.faculty} / 10.0</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(institute.ratings.faculty / 10) * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span className="text-muted-foreground">Campus Infrastructure</span>
                        <span className="font-bold">{institute.ratings.infrastructure} / 10.0</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${(institute.ratings.infrastructure / 10) * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span className="text-muted-foreground">Labs & Technology</span>
                        <span className="font-bold">{institute.ratings.techLevel} / 10.0</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-amber-600 rounded-full" style={{ width: `${(institute.ratings.techLevel / 10) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: PLACEMENT & ADMISSION DATA */}
            <TabsContent value="placement" className="space-y-6">
              {isSchool ? (
                // SCHOOL VIEW: ACADEMIC TRACK RECORD (NO JOB PACKAGES)
                <div className="space-y-6">
                  <div className="p-4 rounded-xl border bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-3">
                    <Award className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-bold text-sm">Secondary & Senior Secondary Academic Excellence</div>
                      <p className="text-xs opacity-90">
                        Schools prepare students for 10th and 12th Board examinations (CBSE, ICSE, UP Board) and premier competitive entrances (JEE, NEET, CUET, NDA). Job placement packages do not apply.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-xl">
                      <span className="text-xs text-muted-foreground">Board Pass Percentage</span>
                      <div className="text-2xl font-bold mt-1 text-emerald-600">100%</div>
                      <span className="text-[11px] text-muted-foreground">Consistent 5-year track</span>
                    </div>
                    <div className="p-4 border rounded-xl">
                      <span className="text-xs text-muted-foreground">Students Above 90% in Boards</span>
                      <div className="text-2xl font-bold mt-1 text-blue-600">68%+</div>
                      <span className="text-[11px] text-muted-foreground">Distinction honors</span>
                    </div>
                    <div className="p-4 border rounded-xl">
                      <span className="text-xs text-muted-foreground">Premier University Selections</span>
                      <div className="text-2xl font-bold mt-1 text-purple-600">450+</div>
                      <span className="text-[11px] text-muted-foreground">IITs, AIIMS, SRCC, NDA</span>
                    </div>
                  </div>

                  <div className="border rounded-xl p-5 space-y-3">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-blue-600" />
                      Premier University Selections & Entrance Track Record
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {institute.placement.topRecruiters.map((dest, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-muted/40 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                          <span className="font-medium text-foreground">{dest}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                // COLLEGE VIEW: CORPORATE PLACEMENTS
                <div className="space-y-6">
                  {/* Compact Notice Banner (Click to expand details, auto-collapses on scroll) */}
                  <div
                    className={`rounded-xl border transition-all ${
                      isPlacementVerified
                        ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setShowVerificationDetails((prev) => !prev)}
                      className="w-full p-3 sm:p-3.5 flex items-center justify-between gap-2 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        {isPlacementVerified ? (
                          <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                        )}
                        <span className="font-bold text-xs sm:text-sm">
                          {isPlacementVerified ? "Verified by CareerMap" : "Unverified Claim"}
                        </span>
                        <Badge
                          className={
                            isPlacementVerified
                              ? "bg-emerald-600 text-white text-[10px] py-0 px-2"
                              : "bg-amber-600 text-white text-[10px] py-0 px-2"
                          }
                        >
                          Claimed Rate: {institute.placement.claimedPlacementRate ?? institute.placement.lastYearPlacementRate}%
                        </Badge>
                      </div>
                      <span className="text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 opacity-80">
                        {showVerificationDetails ? "Hide" : "Details"}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            showVerificationDetails ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {showVerificationDetails && (
                      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-1 border-t border-current/15 space-y-2">
                        <p className="text-xs opacity-90">{institute.placement.badgeNotice}</p>
                        {!isPlacementVerified && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs border-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 whitespace-normal h-auto text-left py-1.5 px-3 max-w-full"
                            onClick={() => onOpenPlacementVerification(institute)}
                          >
                            Request Placement Verification
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Course Filter Synced Directly with Fees */}
                  <div className="space-y-2">
                    <SearchableCourseSelector
                      courses={courseBreakdowns}
                      selectedCourseId={selectedCourseId}
                      onSelectCourse={setSelectedCourseId}
                      isSchool={false}
                    />
                    {selectedCourse && (
                      <div className="p-2.5 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-blue-900 dark:text-blue-200">
                            {selectedCourse.shortName} Synced Fee:
                          </span>{" "}
                          Year 1 ₹{selectedCourse.yearlyFeesINR[0]?.toLocaleString("en-IN")} •{" "}
                          <strong>Total {selectedCourse.durationYears}Y: ₹{selectedCourse.totalCourseFeeINR.toLocaleString("en-IN")}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("overview")}
                          className="text-blue-600 dark:text-blue-400 font-semibold hover:underline text-[11px]"
                        >
                          View All Years Fee →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Placement Stats Summary: Top, Average, Median, Lowest + Claimed % */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    <div className="p-3.5 border rounded-xl">
                      <span className="text-[11px] text-muted-foreground block">
                        {selectedCourse ? `${selectedCourse.shortName} Rate` : "College Claimed %"}
                      </span>
                      <div className="text-xl font-bold mt-1 text-blue-600">
                        {displayedRatePct}%
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        {isPlacementVerified ? "Verified" : "Unverified"} {selectedCourse ? `• All: ${institute.placement.claimedPlacementRate ?? institute.placement.lastYearPlacementRate}%` : ""}
                      </span>
                    </div>
                    <div className="p-3.5 border rounded-xl">
                      <span className="text-[11px] text-muted-foreground block">Top / Highest CTC</span>
                      <div className="text-xl font-bold mt-1 text-purple-600">
                        {formatPackageLPA(displayedHighLPA)}
                      </div>
                    </div>
                    <div className="p-3.5 border rounded-xl">
                      <span className="text-[11px] text-muted-foreground block">
                        {selectedCourse ? `${selectedCourse.shortName} Avg` : "Average CTC"}
                      </span>
                      <div className="text-xl font-bold mt-1 text-emerald-600">
                        {formatPackageLPA(displayedAvgLPA)}
                      </div>
                      {selectedCourse && (
                        <span className="text-[10px] text-muted-foreground">
                          Overall Avg: {formatPackageLPA(institute.placement.averagePackageLPA)}
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 border rounded-xl">
                      <span className="text-[11px] text-muted-foreground block">Median CTC</span>
                      <div className="text-xl font-bold mt-1 text-indigo-600">
                        {formatPackageLPA(displayedMedLPA)}
                      </div>
                    </div>
                    <div className="p-3.5 border rounded-xl">
                      <span className="text-[11px] text-muted-foreground block">Lowest CTC</span>
                      <div className="text-xl font-bold mt-1 text-slate-600 dark:text-slate-300">
                        {formatPackageLPA(institute.placement.lowestPackageLPA)}
                      </div>
                    </div>
                  </div>

                  {/* Student Placement Roster */}
                  {(() => {
                    const currentYear = new Date().getFullYear();
                    const sortedAll = [...institute.placement.students].sort(
                      (a, b) => (b.packageLPA || 0) - (a.packageLPA || 0)
                    );
                    const recentStudents = sortedAll.filter((st) => st.year >= currentYear - 1);
                    const visibleRoster = (rosterView === "recent" ? recentStudents : sortedAll).slice(0, 20);
                    return (
                  <div className="border rounded-xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-600" />
                        Placed Candidates & Top Offers Roster
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={rosterView === "all_time" ? "default" : "outline"}
                          onClick={() => setRosterView("all_time")}
                          className="h-7 px-2.5 text-[11px]"
                        >
                          All-Time Top Offers ({sortedAll.length})
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={rosterView === "recent" ? "default" : "outline"}
                          onClick={() => setRosterView("recent")}
                          className="h-7 px-2.5 text-[11px]"
                        >
                          Last Year ({recentStudents.length})
                        </Button>
                      </div>
                    </div>

                    {institute.placement.publicStudentsNotice && (
                      <div className="p-3 rounded-lg bg-muted/40 border text-xs text-muted-foreground">
                        {institute.placement.publicStudentsNotice}
                      </div>
                    )}

                    {visibleRoster.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-4 text-center">
                        {rosterView === "recent" && sortedAll.length > 0
                          ? `No ${currentYear - 1}–${currentYear} batch records uploaded yet. Switch to "All-Time Top Offers" above or update via Admin Panel.`
                          : "No individual student names published publicly on the official portal. Admins can add verified candidate records anytime."}
                      </p>
                    ) : (
                      <>
                        {/* Mobile stacked candidate cards */}
                        <div className="space-y-2.5 md:hidden">
                          {visibleRoster.map((st) => (
                            <div
                              key={st.id}
                              className="border rounded-lg p-3 bg-card text-xs space-y-1.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-semibold text-foreground break-words">
                                    {st.studentName}
                                  </div>
                                  <div className="text-blue-700 dark:text-blue-300 font-medium break-words">
                                    {st.company}
                                  </div>
                                </div>
                                {st.verified ? (
                                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] gap-1 shrink-0">
                                    <CheckCircle2 className="h-3 w-3" /> Verified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-amber-700 dark:text-amber-300 text-[10px] gap-1 shrink-0">
                                    <AlertTriangle className="h-3 w-3" /> Claim Only
                                  </Badge>
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-2 pt-1 border-t text-[11px]">
                                <div>
                                  <span className="text-muted-foreground block">Post / Role</span>
                                  <span className="font-medium break-words">{st.role}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground block">Package</span>
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    {st.packageLPA ? formatPackageLPA(st.packageLPA) : "Undisclosed"}
                                  </span>
                                </div>
                                <div className="col-span-2">
                                  <span className="text-muted-foreground">Placed Date / Year: </span>
                                  <span className="font-medium">{st.placedDate || st.year}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Desktop / tablet table */}
                        <div className="hidden md:block overflow-x-auto border rounded-lg">
                          <div className="min-w-[680px] divide-y text-xs">
                            <div className="grid grid-cols-6 p-3 bg-muted/60 font-semibold text-muted-foreground gap-2">
                              <div>Candidate Name</div>
                              <div>Company Placed</div>
                              <div>Post / Role</div>
                              <div>Package</div>
                              <div>Placed Date / Year</div>
                              <div>Status</div>
                            </div>
                            {visibleRoster.map((st) => (
                              <div key={st.id} className="grid grid-cols-6 p-3 items-center gap-2 hover:bg-muted/30 transition-colors">
                                <div className="font-semibold text-foreground">{st.studentName}</div>
                                <div className="text-blue-700 dark:text-blue-300 font-medium">{st.company}</div>
                                <div>{st.role}</div>
                                <div className="font-bold text-emerald-700 dark:text-emerald-400">
                                  {st.packageLPA ? formatPackageLPA(st.packageLPA) : "Undisclosed"}
                                </div>
                                <div className="text-muted-foreground">{st.placedDate || st.year}</div>
                                <div>
                                  {st.verified ? (
                                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] gap-1">
                                      <CheckCircle2 className="h-3 w-3" /> Verified
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-amber-700 dark:text-amber-300 text-[10px] gap-1">
                                      <AlertTriangle className="h-3 w-3" /> Claim Only
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                    );
                  })()}
                </div>
              )}
            </TabsContent>

            {/* TAB 3: CAMPUS AUDIT & LABS */}
            <TabsContent value="audit" className="space-y-4">
              <div
                className={`p-3 sm:p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isAuditVerified
                    ? "bg-blue-50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                    : "bg-slate-50 dark:bg-slate-950/20 border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-300"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-bold text-xs sm:text-sm">
                      {isAuditVerified
                        ? `On-Site Audit Completed (${institute.audit.lastAuditDate || "Verified"})`
                        : "Campus Audit Not Conducted Yet"}
                    </div>
                    <p className="text-[11px] opacity-85">
                      {isAuditVerified
                        ? "Labs, classrooms & campus infrastructure verified under CareerMap central audit norms."
                        : "Physical lab & classroom verification pending."}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white shrink-0 w-full sm:w-auto"
                  onClick={() => onOpenAuditBooking(institute)}
                >
                  Schedule Official CareerMap Campus Audit
                </Button>
              </div>

              {isAuditVerified && (
                <>
                  {/* Lab & Facility Checklist */}
                  <div className="border rounded-xl p-5 space-y-3">
                    <h4 className="font-semibold text-sm">Physical Inspection Checklist</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.csDeptLabs ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>CS & IT Computing Labs</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.physicsLab ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>Physics & Electronics Labs</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.chemistryLab ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>Chemistry & Material Science</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.biologyLab ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>Biology & Life Science Labs</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.managementClassrooms ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>Smart Audio-Visual Classrooms</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                        {institute.audit.inspectedLabs?.sportsGrounds ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>Playgrounds & Sports Complex</span>
                      </div>
                    </div>
                  </div>

                  {/* Student Sampling Findings */}
                  <div className="border rounded-xl p-5 space-y-3">
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <Users className="h-4 w-4 text-purple-600" />
                      Independent Student Sampling Findings
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <span className="text-muted-foreground">Random Students Sampled:</span>
                        <div className="text-lg font-bold text-purple-600">
                          {institute.audit.randomStudentInterviewCount} Students
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <span className="text-muted-foreground">Top Rankers Sampled:</span>
                        <div className="text-lg font-bold text-indigo-600">
                          {institute.audit.topStudentInterviewCount} Students
                        </div>
                      </div>
                    </div>
                    {institute.audit.studentFeedbackSummary && (
                      <p className="text-xs bg-muted/20 p-3 rounded-lg border text-muted-foreground">
                        <strong className="text-foreground">Auditor Note: </strong>
                        {institute.audit.studentFeedbackSummary}
                      </p>
                    )}
                  </div>
                </>
              )}
            </TabsContent>

            {/* TAB 4: CATEGORIZED PHOTOS */}
            <TabsContent value="photos" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b pb-3.5">
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {["all", "campus", "classrooms", "labs", "grounds", "sports"].map((cat) => (
                    <Button
                      key={cat}
                      size="sm"
                      variant={photoFilter === cat ? "default" : "outline"}
                      className={`text-xs capitalize h-7 rounded-full px-3 transition-all duration-200 hover:-translate-y-0.5 ${
                        photoFilter === cat
                          ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-sm"
                          : "border-blue-500/25 bg-blue-500/5 hover:bg-blue-500/15 text-foreground"
                      }`}
                      onClick={() => setPhotoFilter(cat)}
                    >
                      {cat}
                    </Button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground mr-0.5 font-medium">View:</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`text-xs h-7 rounded-full px-2.5 transition-all duration-200 ${
                      photoTypeFilter === "all"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-muted/40 hover:bg-muted text-muted-foreground"
                    }`}
                    onClick={() => setPhotoTypeFilter("all")}
                  >
                    All Photos
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`text-xs h-7 rounded-full px-2.5 transition-all duration-200 ${
                      photoTypeFilter === "highlight"
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-blue-500/5 hover:bg-blue-500/15 border-blue-400/30 text-blue-700 dark:text-blue-300"
                    }`}
                    onClick={() => setPhotoTypeFilter("highlight")}
                  >
                    Highlights
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`text-xs h-7 rounded-full px-2.5 font-semibold transition-all duration-200 ${
                      photoTypeFilter === "ground_reality"
                        ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                        : "bg-amber-500/10 hover:bg-amber-500/20 border-amber-400/40 text-amber-700 dark:text-amber-300"
                    }`}
                    onClick={() => setPhotoTypeFilter("ground_reality")}
                  >
                    🔍 Audit Pictures
                  </Button>
                </div>
              </div>

              {filteredPhotos.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-xs">
                  {photoTypeFilter === "ground_reality"
                    ? isAuditVerified
                      ? "Audit pictures not uploaded yet."
                      : "Campus not audited yet."
                    : "No photos uploaded for this category yet."}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredPhotos.map((photo) => (
                    <div key={photo.id} className="group relative border rounded-xl overflow-hidden shadow-sm">
                      <div className="aspect-video bg-muted overflow-hidden">
                        <img
                          src={resolveAssetUrl(photo.url)}
                          alt={photo.title}
                          onError={(e) => {
                            const fallback = resolveAssetUrl();
                            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs truncate">{photo.title}</span>
                          <Badge
                            className={`text-[9px] px-1.5 py-0 ${
                              photo.type === "ground_reality"
                                ? "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200"
                                : "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-200"
                            }`}
                          >
                            {photo.type === "ground_reality" ? "Reality Inspection" : "Highlight"}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2">{photo.caption}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* TAB 5: ADVANTAGES & DISADVANTAGES */}
            <TabsContent value="comparison" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Advantages */}
                <div className="border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-5 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Key Advantages & Strengths
                  </h4>
                  <ul className="space-y-2 text-xs">
                    {institute.advantages.map((adv, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Disadvantages */}
                <div className="border border-red-200 dark:border-red-900/60 rounded-xl p-5 bg-red-50/40 dark:bg-red-950/20 space-y-3">
                  <h4 className="font-bold text-sm text-red-900 dark:text-red-200 flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    Considerations & Disadvantages
                  </h4>
                  <ul className="space-y-2 text-xs">
                    {institute.disadvantages.map((dis, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-red-600 font-bold">•</span>
                        <span>{dis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TabsContent>

            {/* TAB 6: STUDENT REVIEWS & THREADED COMMENTS */}
            <TabsContent value="reviews" className="space-y-6">
              <StudentReviewsSection
                instituteId={institute.id}
                instituteName={institute.name}
                ratings={institute.ratings}
                studentCommunityRating={institute.studentCommunityRating}
                reviews={institute.reviews || []}
              />
            </TabsContent>

            {/* TAB 7: COURSES & FEES (Full Program Breakdown) */}
            <TabsContent value="courses_fees" className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl border bg-blue-50/40 dark:bg-blue-950/20 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-foreground">All Courses, Duration &amp; Total Fee Structure</h4>
                  <p className="text-[11px] text-muted-foreground">
                    Tuition: ₹{institute.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                    {institute.feeStructure.hostelPerYear ? ` • Hostel: ₹${institute.feeStructure.hostelPerYear.toLocaleString("en-IN")}/yr` : ""}
                    {` • Total Seats: ${institute.seatMatrix.totalSeats}`}
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {courseBreakdowns.length} Program(s)
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {courseBreakdowns.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl border bg-card space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-foreground">{c.shortName}</div>
                        <div className="text-[11px] text-muted-foreground">{c.durationYears} Year(s) • Full-Time</div>
                      </div>
                      <Badge className="bg-blue-600 text-white text-[10px] shrink-0">
                        ₹{c.totalCourseFeeINR.toLocaleString("en-IN")} Total
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t text-[11px]">
                      <div>Annual Avg: <strong>₹{c.annualAverageFeeINR.toLocaleString("en-IN")}/yr</strong></div>
                      {!isSchool && (
                        <div className="text-emerald-600 font-semibold">
                          Avg CTC: {formatPackageLPA(c.averagePackageLPA)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB 8: CUTOFFS (Exam-Wise & Category-Wise) */}
            <TabsContent value="cutoffs" className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl border bg-muted/30 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-foreground">Expected &amp; Historical Admission Cutoffs</h4>
                  <p className="text-[11px] text-muted-foreground">
                    {isSchool
                      ? "Class 8th–12th merit percentage & entrance interaction benchmarks."
                      : "Category-wise qualifying percentiles / closing rank bands for premier programs."}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => onOpenApply(institute)} className="text-xs h-7">
                  Check Eligibility
                </Button>
              </div>
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b">
                      <th className="p-2.5 font-bold">Exam / Mode</th>
                      <th className="p-2.5 font-bold">General</th>
                      <th className="p-2.5 font-bold">OBC-NCL / EWS</th>
                      <th className="p-2.5 font-bold">SC / ST</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {isSchool ? (
                      <tr>
                        <td className="p-2.5 font-semibold">Board Merit + School Test</td>
                        <td className="p-2.5">85% – 94%+</td>
                        <td className="p-2.5">78% – 88%+</td>
                        <td className="p-2.5">70% – 82%+</td>
                      </tr>
                    ) : (
                      <>
                        <tr>
                          <td className="p-2.5 font-semibold">Primary National Exam (JEE / NEET / CAT / CUET)</td>
                          <td className="p-2.5">{institute.placement.status === "verified" ? "96 – 99.5 %ile" : "80 – 92 %ile"}</td>
                          <td className="p-2.5">{institute.placement.status === "verified" ? "92 – 97 %ile" : "74 – 86 %ile"}</td>
                          <td className="p-2.5">{institute.placement.status === "verified" ? "82 – 91 %ile" : "60 – 76 %ile"}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-semibold">State / Institute Counselling</td>
                          <td className="p-2.5">Top 5% – 15% Merit</td>
                          <td className="p-2.5">Top 12% – 25% Merit</td>
                          <td className="p-2.5">Top 25% – 40% Merit</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* TAB 9: ADMISSIONS PROCESS & TIMELINE */}
            <TabsContent value="admissions" className="space-y-4 text-xs">
              <div className="p-4 rounded-xl border bg-card space-y-3">
                <h4 className="font-bold text-sm text-foreground">Step-by-Step Admission Process ({institute.shortName || institute.name})</h4>
                <ol className="space-y-2 list-decimal pl-4 text-muted-foreground">
                  <li>
                    <strong className="text-foreground">Registration &amp; Entrance Exam:</strong> Qualify the accepted national/state test or board merit cutoff ({institute.boards?.join(", ") || "Recognized Board"}).
                  </li>
                  <li>
                    <strong className="text-foreground">Application Form &amp; Document Upload:</strong> Submit mark sheets, ID proof, and category/income certificates (if claiming reservation or fee waiver).
                  </li>
                  <li>
                    <strong className="text-foreground">Counselling / Seat Allotment:</strong> Lock {institute.name} as a preferred choice in JoSAA / MCC / CUET / State / Institute rounds.
                  </li>
                  <li>
                    <strong className="text-foreground">Fee Payment &amp; Physical Reporting:</strong> Confirm seat with annual tuition (₹{institute.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr) before deadline.
                  </li>
                </ol>
                <div className="pt-2 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => onOpenApply(institute)} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                    Apply / Request Admission Callback
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* TAB 10: RANKING & SCHOLARSHIPS */}
            <TabsContent value="ranking_scholarships" className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border bg-card space-y-1.5">
                  <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-amber-500" />
                    National &amp; CareerMap Standing
                  </div>
                  <p className="text-muted-foreground">
                    Overall Audit Score: <strong className="text-foreground">{institute.ratings.overall}/10</strong> • Student Rating: <strong className="text-foreground">{institute.studentCommunityRating ?? institute.ratings.overall}/10</strong>
                  </p>
                  <p className="text-muted-foreground">
                    Ownership: <strong className="text-foreground">{getOwnershipBadgeLabel(institute)}</strong>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border bg-emerald-50/40 dark:bg-emerald-950/20 space-y-1.5">
                  <div className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                    Scholarships &amp; Fee Waivers
                  </div>
                  <p className="text-muted-foreground">
                    {institute.feeStructure.scholarshipAvailable
                      ? "Merit-cum-Means scholarships, SC/ST/EWS fee waivers, and Central/State NSP schemes are supported."
                      : "Central & State Government NSP / Pragati / Reliance Foundation scholarships can be applied externally."}
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Footer: Primary (Compare + Apply) on top, Secondary (2x2 Grid) below */}
          <div className="mt-6 pt-4 border-t border-border/70 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                size="sm"
                className={`h-9 text-xs font-bold gap-1.5 rounded-lg shadow-sm transition-all ${
                  isCompared
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                    : "bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 hover:from-indigo-700 hover:via-blue-700 hover:to-purple-700 text-white"
                }`}
                onClick={() => onToggleCompare(institute)}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                {isCompared ? "Added to Compare ✓" : "Compare"}
              </Button>
              <Button
                size="sm"
                className="h-9 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm"
                onClick={() => onOpenApply(institute)}
              >
                Apply Now / Inquire
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {institute.contact.phone && (
                <a
                  href={`tel:${institute.contact.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 border border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/15 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-blue-300 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" /> Call Direct
                </a>
              )}
              {hasVerifiedWhatsapp(institute.contact.whatsapp, institute.contact.phone) && (
                <a
                  href={`https://wa.me/${institute.contact.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/15 rounded-lg text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" /> WhatsApp
                </a>
              )}
              <a
                href={institute.website}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 border border-border rounded-lg text-[11px] font-semibold hover:bg-muted/80 transition-colors ${
                  !institute.contact.phone &&
                  !hasVerifiedWhatsapp(institute.contact.whatsapp, institute.contact.phone)
                    ? "col-span-2"
                    : institute.contact.phone &&
                        hasVerifiedWhatsapp(institute.contact.whatsapp, institute.contact.phone)
                      ? "col-span-2 sm:col-span-1"
                      : ""
                }`}
              >
                Visit Website <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
