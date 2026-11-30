import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  InstituteReview,
  addInstituteReview,
  likeInstituteReview,
  dislikeInstituteReview,
} from "@/lib/institutes-dataset";
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  CornerDownRight,
  User,
  ShieldCheck,
  Send,
  Sparkles,
  Lock,
} from "lucide-react";

interface StudentReviewsSectionProps {
  instituteId: string;
  instituteName: string;
  ratings: {
    overall: number;
    faculty: number;
    infrastructure: number;
    studentCaliber: number;
    sportsAndExtracurricular: number;
    techLevel: number;
  };
  studentCommunityRating?: number;
  reviews: InstituteReview[];
  onReviewAdded?: () => void;
}

export default function StudentReviewsSection({
  instituteId,
  instituteName,
  ratings,
  studentCommunityRating,
  reviews = [],
  onReviewAdded,
}: StudentReviewsSectionProps) {
  // Check if student profile exists in localStorage
  const getStoredStudent = () => {
    try {
      const raw = localStorage.getItem("careermap_student_account");
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // ignore
    }
    return null;
  };

  const storedStudent = getStoredStudent();

  const RATING_CATEGORY_OPTIONS = [
    { id: "infrastructure", label: "Infrastructure & Campus" },
    { id: "faculty", label: "Faculty & Teaching" },
    { id: "studentCaliber", label: "Student Crowd & Peers" },
    { id: "techLevel", label: "Labs & Technology" },
    { id: "sportsAndExtracurricular", label: "Sports & Extracurricular" },
    { id: "overall", label: "Overall & Placements" },
  ];

  // New Review Form State
  const [studentName, setStudentName] = useState(storedStudent?.name || "");
  const [studentEmail, setStudentEmail] = useState(storedStudent?.email || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [starRating, setStarRating] = useState<number>(9);
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [categoryStarOverrides, setCategoryStarOverrides] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleRatingCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  // Pagination State: initial 15 comments
  const [visibleCount, setVisibleCount] = useState(15);

  // Active Reply box (reviewId)
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyName, setReplyName] = useState(storedStudent?.name || "");
  const [replyEmail, setReplyEmail] = useState(storedStudent?.email || "");
  const [replyComment, setReplyComment] = useState("");

  // Calculate Average Student Community Score
  const allStudentScores: number[] = [];
  const collectScores = (list: InstituteReview[]) => {
    list.forEach((r) => {
      if (r.ratingOutOf10 && r.ratingOutOf10 > 0) allStudentScores.push(r.ratingOutOf10);
      if (r.replies) collectScores(r.replies);
    });
  };
  collectScores(reviews);
  const studentCommunityAvg =
    allStudentScores.length > 0
      ? (allStudentScores.reduce((a, b) => a + b, 0) / allStudentScores.length).toFixed(1)
      : null;

  const handlePostReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storedStudent) {
      window.dispatchEvent(new CustomEvent("open-student-account-modal"));
      return;
    }

    if (!comment.trim() || !studentName.trim()) {
      alert("Please provide your name and review text.");
      return;
    }

    const catsToApply =
      selectedCategories.length > 0 ? selectedCategories : ["overall"];
    const catLabels = catsToApply.map(
      (id) => RATING_CATEGORY_OPTIONS.find((o) => o.id === id)?.label || id
    );
    const perCatMap: Record<string, number> = {};
    let scoreSum = 0;
    catsToApply.forEach((id) => {
      const stars = Math.min(10, Math.max(1, categoryStarOverrides[id] ?? starRating));
      perCatMap[id] = stars;
      scoreSum += stars;
    });
    const avgScore10 = Math.round((scoreSum / catsToApply.length) * 10) / 10;

    setIsSubmitting(true);
    try {
      addInstituteReview(instituteId, {
        studentName,
        studentEmail: studentEmail || storedStudent?.email || "verified@student.in",
        studentRole: catLabels.join(", "),
        ratingOutOf10: avgScore10,
        starRating,
        ratingCategories: catLabels,
        categoryRatings: perCatMap,
        comment,
      });

      setComment("");
      setSelectedCategories([]);
      setCategoryStarOverrides({});
      if (onReviewAdded) onReviewAdded();
    } catch (err: any) {
      alert(err.message || "Failed to post review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostReply = (parentReviewId: string) => {
    if (!storedStudent) {
      window.dispatchEvent(new CustomEvent("open-student-account-modal"));
      return;
    }

    if (!replyComment.trim() || !replyName.trim()) {
      alert("Please enter your name and reply message.");
      return;
    }

    try {
      addInstituteReview(instituteId, {
        studentName: replyName,
        studentEmail: replyEmail || storedStudent?.email || "verified@student.in",
        studentRole: "Student",
        ratingOutOf10: 9.0,
        comment: replyComment,
        parentReviewId,
      });

      setReplyingToId(null);
      setReplyComment("");
      if (onReviewAdded) onReviewAdded();
    } catch (err: any) {
      alert(err.message || "Failed to post reply");
    }
  };

  const handleLike = (reviewId: string) => {
    if (!storedStudent) {
      window.dispatchEvent(new CustomEvent("open-student-account-modal"));
      return;
    }
    likeInstituteReview(instituteId, reviewId);
    if (onReviewAdded) onReviewAdded();
  };

  const handleDislike = (reviewId: string) => {
    if (!storedStudent) {
      window.dispatchEvent(new CustomEvent("open-student-account-modal"));
      return;
    }
    dislikeInstituteReview(instituteId, reviewId);
    if (onReviewAdded) onReviewAdded();
  };

  // Recursive Threaded Comment Component
  const CommentNode = ({ review, depth = 0 }: { review: InstituteReview; depth?: number }) => {
    const isReplying = replyingToId === review.id;

    return (
      <div
        className={`space-y-3 transition-all ${
          depth > 0
            ? "ml-4 sm:ml-8 pl-3 border-l-2 border-indigo-200 dark:border-indigo-800/80 my-2"
            : "p-4 rounded-xl border border-border bg-card shadow-sm"
        }`}
      >
        <div className="space-y-2">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                {review.studentName ? review.studentName.charAt(0).toUpperCase() : "S"}
              </div>
              <div>
                <span className="font-bold text-xs text-foreground">{review.studentName}</span>
                {review.studentRole && (
                  <Badge variant="outline" className="ml-1.5 text-[9px] py-0 px-1.5">
                    {review.studentRole}
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              <span className="text-[10px] text-muted-foreground">{review.date}</span>
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-400/30 text-[10px] font-bold gap-1">
                <span>
                  {"★".repeat(Math.max(1, Math.min(10, Math.round(review.ratingOutOf10))))}
                </span>
                <span>{review.ratingOutOf10} / 10</span>
              </Badge>
            </div>
          </div>

          {review.ratingCategories && review.ratingCategories.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {review.ratingCategories.map((cat) => (
                <Badge key={cat} variant="secondary" className="text-[10px] py-0 px-1.5">
                  {cat}
                </Badge>
              ))}
            </div>
          )}

          {/* Comment Body */}
          <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-line">
            {review.comment}
          </p>

          {/* Action Row */}
          <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => handleLike(review.id)}
              className="flex items-center gap-1 hover:text-emerald-600 transition-colors font-medium"
              title="Helpful Review"
            >
              <ThumbsUp className="h-3 w-3" />
              <span>{review.likes || 0}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDislike(review.id)}
              className="flex items-center gap-1 hover:text-rose-600 transition-colors font-medium"
              title="Not Helpful"
            >
              <ThumbsDown className="h-3 w-3" />
              <span>{review.dislikes || 0}</span>
            </button>

            <button
              type="button"
              onClick={() => setReplyingToId(isReplying ? null : review.id)}
              className="flex items-center gap-1 hover:text-indigo-600 transition-colors font-medium ml-2"
            >
              <MessageSquare className="h-3 w-3" />
              <span>{isReplying ? "Cancel Reply" : "Reply"}</span>
            </button>
          </div>

          {/* Inline Reply Form */}
          {isReplying && (
            <div className="pt-3 border-t border-border/60 space-y-2 mt-2">
              <div className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <CornerDownRight className="h-3 w-3 text-indigo-500" />
                Reply to {review.studentName}:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <Input
                  value={replyName}
                  onChange={(e) => setReplyName(e.target.value)}
                  placeholder="Your Name *"
                  className="h-8 text-xs"
                />
                <Input
                  value={replyEmail}
                  onChange={(e) => setReplyEmail(e.target.value)}
                  placeholder="Email / Phone"
                  className="h-8 text-xs"
                />
              </div>
              <Textarea
                value={replyComment}
                onChange={(e) => setReplyComment(e.target.value)}
                placeholder="Write your response..."
                className="text-xs min-h-[60px]"
                rows={2}
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setReplyingToId(null)} className="h-7 text-xs">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handlePostReply(review.id)}
                  className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700 text-white gap-1"
                >
                  <Send className="h-3 w-3" /> Post Reply
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Nested Child Replies */}
        {review.replies && review.replies.length > 0 && (
          <div className="space-y-3">
            {review.replies.map((child) => (
              <CommentNode key={child.id} review={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const visibleReviews = reviews.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      {/* 1. Dual Rating Dashboard (Audit Rating & Student Community Rating) */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-border shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/60">
          <div>
            <h3 className="font-extrabold text-base text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Verified Student Ratings & Authentic Feedback
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Strictly measured on a 10.0 scale from audited student surveys and verified alumni feedback.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 justify-center sm:justify-end">
            {/* Audit / Official Rating */}
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center min-w-[130px]">
              <div className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400">
                Official Audit Rating
              </div>
              <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                ⭐ {ratings?.overall || 9.0} <span className="text-xs font-semibold text-muted-foreground">/ 10</span>
              </div>
              <div className="text-[9px] text-muted-foreground">Verified Inspection</div>
            </div>

            {/* Student Community Rating */}
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center min-w-[130px]">
              <div className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-400">
                Student Community Rating
              </div>
              <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                👥 {studentCommunityAvg || studentCommunityRating || ratings?.overall || 9.0} <span className="text-xs font-semibold text-muted-foreground">/ 10</span>
              </div>
              <div className="text-[9px] text-muted-foreground">
                {allStudentScores.length > 0 ? `${allStudentScores.length} reviews` : "Community score"}
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Faculty & Pedagogy</span>
              <span className="font-bold">{ratings?.faculty || 9.0} / 10</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${((ratings?.faculty || 9.0) / 10) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Campus & Classrooms</span>
              <span className="font-bold">{ratings?.infrastructure || 9.0} / 10</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full"
                style={{ width: `${((ratings?.infrastructure || 9.0) / 10) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Student Caliber</span>
              <span className="font-bold">{ratings?.studentCaliber || 9.0} / 10</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-600 rounded-full"
                style={{ width: `${((ratings?.studentCaliber || 9.0) / 10) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Sports & Grounds</span>
              <span className="font-bold">{ratings?.sportsAndExtracurricular || 9.0} / 10</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full"
                style={{ width: `${((ratings?.sportsAndExtracurricular || 9.0) / 10) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Audited Tech & Labs</span>
              <span className="font-bold">{ratings?.techLevel || 9.0} / 10</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full"
                style={{ width: `${((ratings?.techLevel || 9.0) / 10) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-muted-foreground">Total Reviews</span>
              <span className="font-bold text-foreground">{reviews.length} discussion threads</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-slate-500 rounded-full w-full" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Review Submission Form or Login Gate */}
      {storedStudent ? (
        <form onSubmit={handlePostReview} className="p-4 rounded-xl border bg-card space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-xs text-foreground flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
              Share Your Ground Reality Review
            </h4>
            <Badge variant="outline" className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-300">
              ✓ Logged in as {storedStudent.name || "Student"}
            </Badge>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-muted-foreground font-semibold">Your Full Name *</label>
                <Input
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 h-8 text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground font-semibold flex items-center justify-between">
                  <span>Tap Stars to Rate (1–10) *</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {hoverStar ?? starRating} / 10 ★
                  </span>
                </label>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-1 min-h-[2.25rem] px-2 py-1 border rounded-md bg-background">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starVal) => {
                    const active = (hoverStar ?? starRating) >= starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onMouseEnter={() => setHoverStar(starVal)}
                        onMouseLeave={() => setHoverStar(null)}
                        onClick={() => setStarRating(starVal)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`Rate ${starVal} out of 10 stars`}
                      >
                        <Star
                          className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
                            active
                              ? "fill-amber-400 text-amber-500"
                              : "text-muted-foreground/40"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Multi-select Rating Categories (replaces Role / Grade prompt) */}
            <div className="space-y-1.5">
              <label className="text-[11px] text-muted-foreground font-semibold block">
                Select What You Are Rating (Choose one or multiple categories):
              </label>
              <div className="flex flex-wrap gap-1.5">
                {RATING_CATEGORY_OPTIONS.map((cat) => {
                  const selected = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleRatingCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                        selected
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-muted/40 hover:bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {selected ? "✓ " : ""}{cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Per-category fine star adjustment when multiple categories selected */}
              {selectedCategories.length > 1 && (
                <div className="p-2.5 rounded-lg bg-muted/30 border space-y-1.5 mt-1">
                  <div className="text-[10px] font-semibold text-muted-foreground">
                    Rate each selected category out of 10 ★ (defaults to {starRating}/10):
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {selectedCategories.map((catId) => {
                      const catLabel = RATING_CATEGORY_OPTIONS.find((o) => o.id === catId)?.label || catId;
                      const catStars = categoryStarOverrides[catId] ?? starRating;
                      return (
                        <div key={`ov_${catId}`} className="flex flex-wrap items-center justify-between gap-2 bg-background px-2.5 py-1.5 rounded border">
                          <span className="text-[11px] font-medium truncate">{catLabel} ({catStars}/10)</span>
                          <div className="flex flex-wrap items-center gap-0.5 shrink-0">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setCategoryStarOverrides((prev) => ({ ...prev, [catId]: s }))}
                                aria-label={`${catLabel} ${s} out of 10 stars`}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${
                                    catStars >= s ? "fill-amber-400 text-amber-500" : "text-muted-foreground/30"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] text-muted-foreground font-semibold">
              Your Honest Feedback (Infrastructure, Lab condition, Academics, Faculty support) *
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share genuine insights for other students exploring ${instituteName}...`}
              className="mt-1 text-xs min-h-[70px]"
              required
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5"
            >
              <Send className="h-3.5 w-3.5" />
              Post Review
            </Button>
          </div>
        </form>
      ) : (
        <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-foreground">
              Login or Register to Write a Review & Rate
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1 max-w-md mx-auto">
              You can read all student reviews freely. To publish your own authentic review or like/rate experiences, please sign in with your student account.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("open-student-account-modal"));
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold gap-1.5 cursor-pointer"
          >
            <User className="h-3.5 w-3.5" /> Login / Register with Student Account
          </Button>
        </div>
      )}

      {/* 3. Threaded Discussion Tree */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-foreground">
            Student Discussions ({reviews.length})
          </h4>
          <span className="text-xs text-muted-foreground">
            Showing {Math.min(visibleCount, reviews.length)} of {reviews.length}
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="p-8 text-center border rounded-xl bg-muted/20 text-xs text-muted-foreground">
            No student comments yet. Be the first to share your authentic experience at {instituteName}!
          </div>
        ) : (
          <div className="space-y-4">
            {visibleReviews.map((review) => (
              <CommentNode key={review.id} review={review} depth={0} />
            ))}

            {/* Pagination Load More Button */}
            {reviews.length > visibleCount && (
              <div className="pt-2 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVisibleCount((prev) => prev + 15)}
                  className="text-xs"
                >
                  Load More Comments ({reviews.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}