import React, { useMemo, useState } from "react";
import { SCHOLARSHIPS_LIST } from "@/lib/shiksha-features-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, Search, ExternalLink, Calendar, CheckCircle2, X } from "lucide-react";

const CATEGORIES = ["All", "Government", "Private / CSR", "Merit-cum-Means", "International"] as const;

export default function ScholarshipsHub() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SCHOLARSHIPS_LIST.filter((s) => {
      if (category !== "All" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="min-h-screen bg-background pb-16">
      <section className="bg-gradient-to-r from-emerald-700 via-teal-700 to-blue-800 text-white py-5 px-3 sm:px-4">
        <div className="container max-w-6xl mx-auto space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-300" />
            Scholarships &amp; Financial Aid Directory
          </h1>
          <p className="text-xs text-emerald-100">
            Central Govt, CSR, Merit-cum-Means &amp; Global Study Abroad scholarships — open access with direct official links.
          </p>
        </div>
      </section>

      <div className="container max-w-6xl mx-auto px-3 sm:px-4 mt-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between bg-card border rounded-xl p-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scholarships (NSP, Reliance, INSPIRE, DAAD, Chevening)..."
              className="pl-9 pr-8 h-9 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear scholarship search"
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
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} className="border hover:shadow-md transition-shadow flex flex-col justify-between">
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <Badge className="bg-emerald-600 text-white text-[10px]">{item.category}</Badge>
                  <Badge variant="outline" className="text-[10px]">{item.level}</Badge>
                </div>
                <CardTitle className="text-base font-bold leading-snug">{item.name}</CardTitle>
                <div className="text-[11px] text-muted-foreground">{item.provider}</div>
              </CardHeader>
              <CardContent className="p-4 pt-2 space-y-3 text-xs">
                <div className="p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">Award Amount:</span>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300">{item.amount}</span>
                </div>
                <div>
                  <span className="font-semibold text-foreground">Eligibility: </span>
                  <span className="text-muted-foreground">{item.eligibility}</span>
                </div>
                <ul className="space-y-1 text-[11px] text-muted-foreground">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    Deadline: <strong className="text-foreground">{item.deadline}</strong>
                  </span>
                  <a href={item.applyUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" className="h-7 px-3 text-[11px] bg-blue-600 hover:bg-blue-700 text-white gap-1">
                      Apply / Official Link <ExternalLink className="h-3 w-3" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
