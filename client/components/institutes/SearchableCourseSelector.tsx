import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, GraduationCap, Search, X } from "lucide-react";
import type { CourseBreakdownItem } from "@/lib/course-economics";

interface SearchableCourseSelectorProps {
  courses: CourseBreakdownItem[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  isSchool: boolean;
}

export default function SearchableCourseSelector({
  courses,
  selectedCourseId,
  onSelectCourse,
  isSchool,
}: SearchableCourseSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || null,
    [courses, selectedCourseId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.shortName.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q)
    );
  }, [courses, query]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  const titleLabel = isSchool
    ? selectedCourse
      ? `${selectedCourse.shortName} — ₹${selectedCourse.annualAverageFeeINR.toLocaleString("en-IN")}/yr`
      : "Select Stream / Class (All Streams Overview)"
    : selectedCourse
      ? `${selectedCourse.shortName} (${selectedCourse.durationYears} yrs)`
      : "All Courses (Overall Average — Select Course)";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) setTimeout(() => inputRef.current?.focus(), 20);
            return next;
          });
        }}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-blue-500/35 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/70 dark:hover:bg-blue-950/50 text-left text-xs font-semibold transition-colors"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 min-w-0">
          <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="truncate">{titleLabel}</span>
        </span>
        <span className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 shrink-0">
          <span>{open ? "Collapse" : "Choose"}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div className="mt-1.5 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg overflow-hidden z-30">
          <div className="p-2 border-b bg-muted/30">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isSchool
                    ? "Search stream (PCM, PCB, Commerce, Arts)..."
                    : "Search courses (B.Tech, B.Sc, MBA, M.Sc, MBBS)..."
                }
                className="w-full h-8 pl-8 pr-8 text-xs rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {query && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear course search"
                  className="absolute right-2 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-52 overflow-y-auto p-1 divide-y divide-border/30">
            <button
              type="button"
              onClick={() => {
                onSelectCourse("all");
                setOpen(false);
                setQuery("");
              }}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs ${
                selectedCourseId === "all"
                  ? "bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold"
                  : "hover:bg-muted/60"
              }`}
            >
              <span>
                {isSchool
                  ? "All Streams Overview (General School Fee)"
                  : "All Courses Overall Average (Fees & Packages)"}
              </span>
              {selectedCourseId === "all" && <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />}
            </button>

            {filtered.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted-foreground">
                No matching courses found for "{query}"
              </div>
            ) : (
              filtered.map((course) => {
                const active = course.id === selectedCourseId;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      onSelectCourse(course.id);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs ${
                      active
                        ? "bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold"
                        : "hover:bg-muted/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{course.shortName}</div>
                      <div className="text-[10px] text-muted-foreground truncate">
                        {course.durationYears} yrs • Total ₹{course.totalCourseFeeINR.toLocaleString("en-IN")}
                        {!isSchool && course.averagePackageLPA
                          ? ` • Avg ₹${course.averagePackageLPA} LPA`
                          : ""}
                      </div>
                    </div>
                    {active && <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
