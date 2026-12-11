import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ENTRANCE_EXAMS, EntranceExam } from "@/lib/shiksha-features-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Search,
  Calendar,
  ExternalLink,
  BookOpen,
  Award,
  TrendingUp,
  Calculator,
  X,
} from "lucide-react";

const CATEGORIES = ["All", "Engineering", "Medical", "Management", "Law", "Design", "Govt & Defence", "Abroad"] as const;

export default function ExamsHub() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [selectedExam, setSelectedExam] = useState<EntranceExam>(ENTRANCE_EXAMS[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ENTRANCE_EXAMS.filter((e) => {
      if (category !== "All" && e.category !== category) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.shortName.toLowerCase().includes(q) ||
        e.conductingBody.toLowerCase().includes(q) ||
        e.topAcceptingColleges.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Compact Header */}
      <section className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-800 text-white py-5 px-3 sm:px-4">
        <div className="container max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-300" />
              Entrance Exams, Dates, Syllabus &amp; Cutoffs
            </h1>
            <p className="text-xs text-blue-100">
              100% open access — zero login required to view full exam patterns, dates, cutoffs &amp; accepting colleges.
            </p>
          </div>
          <Link to="/predictor">
            <Button size="sm" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs gap-1.5">
              <Calculator className="h-3.5 w-3.5" />
              Open Rank &amp; College Predictor
            </Button>
          </Link>
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-3 sm:px-4 mt-4 space-y-4">
        {/* Search & Category Pills */}
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between bg-card border rounded-xl p-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search JEE, NEET, CAT, CLAT, GATE, SAT..."
              className="pl-9 pr-8 h-9 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear exam search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  category === cat
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Directory + Detailed Exam Card */}
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {filtered.map((exam) => {
              const active = selectedExam.id === exam.id;
              return (
                <Card
                  key={exam.id}
                  onClick={() => setSelectedExam(exam)}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    active ? "border-2 border-blue-600 bg-blue-50/40 dark:bg-blue-950/20" : ""
                  }`}
                >
                  <CardContent className="p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-foreground">{exam.shortName}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {exam.category}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground line-clamp-1">{exam.name}</div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground pt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-blue-600" />
                        Exam: <strong className="text-foreground">{exam.examDate}</strong>
                      </span>
                      <span>• {exam.mode}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-xs text-muted-foreground border rounded-xl">
                No exams match "{search}".
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <Card className="border shadow-sm sticky top-20">
              <CardHeader className="p-4 sm:p-5 border-b bg-muted/20">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-blue-600 text-white text-[10px]">{selectedExam.category}</Badge>
                      <Badge variant="outline" className="text-[10px]">{selectedExam.level}</Badge>
                      <Badge variant="secondary" className="text-[10px]">{selectedExam.mode}</Badge>
                    </div>
                    <CardTitle className="text-lg sm:text-xl font-extrabold">{selectedExam.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">Conducted by: {selectedExam.conductingBody}</p>
                  </div>
                  <a href={selectedExam.officialUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="text-xs gap-1">
                      Official Site <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase">Application Window</div>
                    <div className="font-bold text-foreground mt-0.5">{selectedExam.applicationWindow}</div>
                  </div>
                  <div className="p-3 rounded-lg border bg-muted/20">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase">Exam Schedule</div>
                    <div className="font-bold text-foreground mt-0.5">{selectedExam.examDate} ({selectedExam.frequency})</div>
                  </div>
                </div>

                <div>
                  <div className="font-bold text-foreground mb-1 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                    Eligibility &amp; Exam Pattern
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{selectedExam.eligibility}</p>
                  <p className="text-foreground font-medium mt-1">{selectedExam.patternSummary}</p>
                </div>

                <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-0.5">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Target Cutoff Benchmark
                  </div>
                  <div className="text-emerald-950 dark:text-emerald-200 font-medium">{selectedExam.cutoffHighlight}</div>
                </div>

                <div>
                  <div className="font-bold text-foreground mb-1.5">Key Syllabus Topics</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedExam.syllabusTopics.map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-[11px]">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-bold text-foreground mb-1.5">Top Accepting Colleges</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedExam.topAcceptingColleges.map((col) => (
                      <Badge key={col} variant="outline" className="text-[11px]">
                        {col}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t flex flex-wrap gap-2">
                  <Link to="/predictor">
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5">
                      <Calculator className="h-3.5 w-3.5" />
                      Predict My {selectedExam.shortName} Rank &amp; Colleges
                    </Button>
                  </Link>
                  <Link to="/institutes">
                    <Button size="sm" variant="outline" className="text-xs">
                      Browse All Institutes
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
