import React, { useMemo, useState } from "react";
import { INITIAL_QA_QUESTIONS, QAQuestion } from "@/lib/shiksha-features-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ThumbsUp, Search, Send, Plus, X } from "lucide-react";
import { toast } from "sonner";

const QA_STORAGE_KEY = "careermap_qa_threads_v1";
const TOPICS = ["All", "Admissions", "Exams", "Placements", "Scholarships", "Abroad"] as const;

export default function StudentQAForum() {
  const [questions, setQuestions] = useState<QAQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(QA_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_QA_QUESTIONS;
  });

  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("All");
  const [showAskBox, setShowAskBox] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newTopic, setNewTopic] = useState<QAQuestion["topic"]>("Admissions");
  const [newAuthor, setNewAuthor] = useState("");
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  const persist = (next: QAQuestion[]) => {
    setQuestions(next);
    try {
      localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: QAQuestion = {
      id: `qa_${Date.now()}`,
      title: newTitle.trim(),
      body: newBody.trim(),
      topic: newTopic,
      author: newAuthor.trim() || "Student Guest",
      createdAt: "Just now",
      upvotes: 1,
      answers: [],
    };
    persist([item, ...questions]);
    setNewTitle("");
    setNewBody("");
    setShowAskBox(false);
    toast.success("Question posted to CareerMap Q&A!");
  };

  const handleUpvote = (id: string) => {
    persist(questions.map((q) => (q.id === id ? { ...q, upvotes: q.upvotes + 1 } : q)));
  };

  const handlePostAnswer = (qId: string) => {
    const text = (answerDrafts[qId] || "").trim();
    if (!text) return;
    persist(
      questions.map((q) =>
        q.id === qId
          ? {
              ...q,
              answers: [
                ...q.answers,
                {
                  id: `ans_${Date.now()}`,
                  author: "Community Contributor",
                  role: "Peer / Mentor",
                  body: text,
                  createdAt: "Just now",
                },
              ],
            }
          : q
      )
    );
    setAnswerDrafts((prev) => ({ ...prev, [qId]: "" }));
    toast.success("Answer added!");
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (topic !== "All" && item.topic !== topic) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q);
    });
  }, [questions, search, topic]);

  return (
    <div className="min-h-screen bg-background pb-16">
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-5 px-3 sm:px-4">
        <div className="container max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-amber-300" />
              Student Q&amp;A Community
            </h1>
            <p className="text-xs text-blue-100">
              Ask questions on college cutoffs, JEE/NEET/CAT counselling, placements &amp; scholarships — no login wall.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowAskBox((v) => !v)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Ask a Question
          </Button>
        </div>
      </section>

      <div className="container max-w-5xl mx-auto px-3 sm:px-4 mt-4 space-y-4">
        {showAskBox && (
          <Card className="border-2 border-blue-500/40">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm font-bold">Post a New Question</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <form onSubmit={handleAsk} className="space-y-3 text-xs">
                <Input
                  required
                  placeholder="Question title (e.g., Best B.Tech CSE colleges under ₹4L/yr in UP?)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="text-xs"
                />
                <Textarea
                  rows={3}
                  placeholder="Add your rank, marks, budget, or city preferences (optional)..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value as any)}
                    className="h-9 px-2.5 border rounded-md bg-background text-xs"
                  >
                    <option value="Admissions">Admissions</option>
                    <option value="Exams">Exams</option>
                    <option value="Placements">Placements</option>
                    <option value="Scholarships">Scholarships</option>
                    <option value="Abroad">Abroad</option>
                  </select>
                  <Input
                    placeholder="Your Name (optional)"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setShowAskBox(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="bg-blue-600 text-white">
                    Post Question
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between bg-card border rounded-xl p-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="pl-9 pr-8 h-9 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear Q&A search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  topic === t
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-3">
          {filtered.map((q) => (
            <Card key={q.id} className="border">
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px]">{q.topic}</Badge>
                      <span className="text-[11px] text-muted-foreground">
                        Asked by <strong className="text-foreground">{q.author}</strong> • {q.createdAt}
                      </span>
                    </div>
                    <h2 className="font-bold text-sm sm:text-base text-foreground">{q.title}</h2>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpvote(q.id)}
                    className="h-7 px-2.5 text-[11px] gap-1 shrink-0"
                  >
                    <ThumbsUp className="h-3 w-3 text-blue-600" />
                    {q.upvotes}
                  </Button>
                </div>

                {q.body && <p className="text-muted-foreground leading-relaxed">{q.body}</p>}

                {/* Answers */}
                {q.answers.length > 0 && (
                  <div className="space-y-2 pt-2 border-t">
                    {q.answers.map((ans) => (
                      <div key={ans.id} className="p-2.5 rounded-lg bg-muted/35 border space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <span className="font-bold text-foreground">{ans.author}</span>
                          <Badge variant="outline" className="text-[9px] py-0 px-1.5">{ans.role}</Badge>
                          <span className="text-muted-foreground">• {ans.createdAt}</span>
                        </div>
                        <p className="text-foreground leading-relaxed">{ans.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Answer Input */}
                <div className="flex gap-2 pt-1">
                  <Input
                    placeholder="Write a helpful answer..."
                    value={answerDrafts[q.id] || ""}
                    onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handlePostAnswer(q.id);
                      }
                    }}
                    className="h-8 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handlePostAnswer(q.id)}
                    className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1"
                  >
                    <Send className="h-3 w-3" /> Reply
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
