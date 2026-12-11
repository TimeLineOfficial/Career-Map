import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { estimateRankFromScore } from "@/lib/shiksha-features-data";
import { queryInstitutes, formatPackageLPA } from "@/lib/institutes-dataset";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, Building, MapPin, TrendingUp, Sparkles } from "lucide-react";

type ExamKey = "jee-main" | "neet-ug" | "cat" | "cuet-ug" | "clat";

const EXAM_MAX_MARKS: Record<ExamKey, { label: string; max: number; defaultScore: number }> = {
  "jee-main": { label: "JEE Main (out of 300)", max: 300, defaultScore: 165 },
  "neet-ug": { label: "NEET-UG (out of 720)", max: 720, defaultScore: 635 },
  cat: { label: "CAT (out of 198)", max: 198, defaultScore: 82 },
  "cuet-ug": { label: "CUET-UG (out of 800)", max: 800, defaultScore: 710 },
  clat: { label: "CLAT (out of 120)", max: 120, defaultScore: 86 },
};

export default function CollegeRankPredictor() {
  const navigate = useNavigate();
  const [exam, setExam] = useState<ExamKey>("jee-main");
  const [score, setScore] = useState<number>(165);
  const [category, setCategory] = useState<"General" | "OBC-NCL" | "EWS" | "SC" | "ST">("General");
  const [preferredCity, setPreferredCity] = useState<string>("all");

  const prediction = useMemo(() => estimateRankFromScore(exam, score), [exam, score]);

  const matchingColleges = useMemo(() => {
    const typeFilter = "college" as const;
    const base = queryInstitutes({
      type: typeFilter,
      city: preferredCity !== "all" ? preferredCity : "all",
      sortBy: "rank",
    });

    return base
      .filter((inst) => {
        const nameLower = `${inst.name} ${inst.streams.join(" ")}`.toLowerCase();
        if (exam === "neet-ug") return nameLower.includes("medical") || nameLower.includes("aiims") || nameLower.includes("mbbs") || nameLower.includes("health");
        if (exam === "cat") return nameLower.includes("management") || nameLower.includes("mba") || nameLower.includes("iim") || nameLower.includes("business");
        if (exam === "clat") return nameLower.includes("law") || nameLower.includes("nlu") || nameLower.includes("legal");
        return !nameLower.includes("school");
      })
      .slice(0, 12);
  }, [exam, preferredCity]);

  const handleExamChange = (next: ExamKey) => {
    setExam(next);
    setScore(EXAM_MAX_MARKS[next].defaultScore);
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-5 px-3 sm:px-4">
        <div className="container max-w-6xl mx-auto space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Calculator className="h-5 w-5 text-amber-300" />
            College &amp; Rank Predictor (Free, No Login Gate)
          </h1>
          <p className="text-xs text-blue-100">
            Estimate your All-India Rank / Percentile from expected marks and discover matching colleges immediately.
          </p>
        </div>
      </section>

      <div className="container max-w-6xl mx-auto px-3 sm:px-4 mt-5 space-y-5">
        <Card className="border shadow-sm">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base font-bold">Enter Your Exam &amp; Expected Score</CardTitle>
            <CardDescription className="text-xs">
              Instant rank estimation + college shortlist without requiring account signup.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-2 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">Entrance Exam</label>
              <select
                value={exam}
                onChange={(e) => handleExamChange(e.target.value as ExamKey)}
                className="w-full h-9 px-2.5 border rounded-md bg-background text-xs font-medium"
              >
                {Object.entries(EXAM_MAX_MARKS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Expected Score (Max {EXAM_MAX_MARKS[exam].max})
              </label>
              <Input
                type="number"
                min={0}
                max={EXAM_MAX_MARKS[exam].max}
                value={score}
                onChange={(e) => setScore(Math.max(0, Math.min(EXAM_MAX_MARKS[exam].max, Number(e.target.value) || 0)))}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-9 px-2.5 border rounded-md bg-background text-xs"
              >
                <option value="General">General</option>
                <option value="EWS">EWS</option>
                <option value="OBC-NCL">OBC-NCL</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">Preferred City</label>
              <select
                value={preferredCity}
                onChange={(e) => setPreferredCity(e.target.value)}
                className="w-full h-9 px-2.5 border rounded-md bg-background text-xs"
              >
                <option value="all">All India</option>
                <option value="New Delhi">New Delhi</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Pune">Pune</option>
                <option value="Varanasi">Varanasi</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">Estimated Percentile</div>
              <div className="text-2xl font-black text-foreground mt-1">{prediction.percentile}%ile</div>
            </CardContent>
          </Card>
          <Card className="border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Estimated Rank ({category})</div>
              <div className="text-2xl font-black text-foreground mt-1">~{prediction.estimatedRank.toLocaleString("en-IN")}</div>
            </CardContent>
          </Card>
          <Card className="border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" /> Admission Band
              </div>
              <div className="text-xs font-bold text-foreground mt-1.5">{prediction.bandLabel}</div>
            </CardContent>
          </Card>
        </div>

        {/* Matching Colleges */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
              <Building className="h-4 w-4 text-blue-600" />
              Predicted Matching Colleges ({matchingColleges.length})
            </h2>
            <Button size="sm" variant="outline" onClick={() => navigate("/institutes")} className="text-xs">
              Explore All 2,774+ Institutes
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {matchingColleges.map((inst, idx) => (
              <Card
                key={inst.id}
                onClick={() => navigate(`/institute/${inst.id}`)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all"
              >
                <CardContent className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-foreground line-clamp-2">{inst.name}</div>
                    <Badge
                      className={`text-[10px] shrink-0 ${
                        idx < 4 ? "bg-amber-500 text-white" : idx < 8 ? "bg-blue-600 text-white" : "bg-emerald-600 text-white"
                      }`}
                    >
                      {idx < 4 ? "Dream" : idx < 8 ? "Moderate" : "High Chance"}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-blue-500 shrink-0" />
                    <span>{inst.location.city}, {inst.location.state}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t text-[11px]">
                    <span>Fee: <strong>₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr</strong></span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {formatPackageLPA(inst.placement.averagePackageLPA)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
