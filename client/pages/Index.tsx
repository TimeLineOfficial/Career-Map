import { useState, useEffect, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Target,
  Heart,
  TrendingUp,
  MapPin,
  Building,
  Scale,
  ShieldCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  Award,
  Calculator,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { useDataStore } from "@/lib/data-service";
import type { Institute } from "@/lib/institutes-dataset";

const InstituteDetailModal = lazy(() => import("@/components/institutes/InstituteDetailModal"));

export default function Index() {
  const { getText } = useDataStore();
  const navigate = useNavigate();
  const [allInstitutes, setAllInstitutes] = useState<Institute[]>([]);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);

  const spotlightSlides = [
    {
      badge: "Free Rank & College Predictor",
      title: "Predict Your JEE, NEET, CAT, CUET & CLAT Rank",
      subtitle: "Enter expected marks and view Dream, Moderate & High-Chance colleges — zero login gate.",
      cta: "Open Predictor",
      href: "/predictor",
      gradient: "from-blue-700 via-indigo-700 to-purple-800",
    },
    {
      badge: "2026–27 Entrance Alerts",
      title: "Exams Hub: Dates, Syllabus, Patterns & Cutoffs",
      subtitle: "Track JEE Main, JEE Advanced, NEET-UG, CAT, GATE, CLAT, UCEED, NDA & Digital SAT.",
      cta: "Explore Exams",
      href: "/exams",
      gradient: "from-indigo-700 via-violet-700 to-fuchsia-800",
    },
    {
      badge: "Financial Aid",
      title: "Scholarships & Grants (Govt, CSR & Abroad)",
      subtitle: "PM-USP, Reliance Foundation, DST INSPIRE, FFE, AICTE Pragati, Chevening & DAAD.",
      cta: "View Scholarships",
      href: "/scholarships",
      gradient: "from-emerald-700 via-teal-700 to-cyan-800",
    },
    {
      badge: "Open Student Forum",
      title: "Ask & Answer Admission, Cutoff & Placement Questions",
      subtitle: "Get peer & mentor answers on counselling rounds, fee budgets, and campus reality.",
      cta: "Open Q&A Forum",
      href: "/qa",
      gradient: "from-slate-800 via-blue-900 to-indigo-900",
    },
  ];

  useEffect(() => {
    if (slidePaused) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % spotlightSlides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [slidePaused, spotlightSlides.length]);

  useEffect(() => {
    let cancelled = false;
    import("@/lib/institutes-dataset").then((mod) => {
      if (!cancelled) {
        setAllInstitutes(mod.loadInstitutes());
      }
      const refresh = () => {
        if (!cancelled) {
          setAllInstitutes(mod.loadInstitutes());
        }
      };
      window.addEventListener("institutes-updated", refresh);
      window.addEventListener("storage", refresh);
      return () => {
        window.removeEventListener("institutes-updated", refresh);
        window.removeEventListener("storage", refresh);
      };
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [animatedNumbers, setAnimatedNumbers] = useState({
    jobsListed: 0,
    institutesMapped: 0,
    successStories: 0,
    students: 0,
  });

  useEffect(() => {
    const targets = {
      jobsListed: 4125,
      institutesMapped: allInstitutes.length || 500,
      successStories: 687,
      students: 13750,
    };

    const duration = 1500;
    const interval = 40;
    const steps = duration / interval;

    const increments = {
      jobsListed: targets.jobsListed / steps,
      institutesMapped: targets.institutesMapped / steps,
      successStories: targets.successStories / steps,
      students: targets.students / steps,
    };

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      setAnimatedNumbers({
        jobsListed: Math.min(
          Math.floor(increments.jobsListed * currentStep),
          targets.jobsListed,
        ),
        institutesMapped: Math.min(
          Math.floor(increments.institutesMapped * currentStep),
          targets.institutesMapped,
        ),
        successStories: Math.min(
          Math.floor(increments.successStories * currentStep),
          targets.successStories,
        ),
        students: Math.min(
          Math.floor(increments.students * currentStep),
          targets.students,
        ),
      });

      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [allInstitutes.length]);

  const formatCtcLpa = (lpa: number) =>
    lpa >= 100 ? `₹${Number((lpa / 100).toFixed(2))} Cr` : `₹${Number(lpa.toFixed(2))} LPA`;

  const coreFeatures = [
    {
      icon: Building,
      title: "All Institutes",
      description:
        "2,770+ mapped Indian & international schools and colleges with verified placements and fees.",
      color: "from-blue-600 to-blue-700",
      href: "/institutes",
      badge: "Verified Registry",
      highlight: `${allInstitutes.length || 2300}+ Campuses`,
    },
    {
      icon: Scale,
      title: "Compare",
      description:
        "Compare actual packages, pros, cons, reviews & ratings cleanly.",
      color: "from-blue-600 to-blue-700",
      href: "/compare",
      badge: "Compare",
      highlight: "Direct Metrics Comparison",
    },
    {
      icon: Target,
      title: "By Career Goal",
      description:
        "Step-by-step milestone roadmap from Class 8/10/12th to your dream role.",
      color: "from-blue-600 to-blue-700",
      href: "/jobs/by-goal",
      badge: "Goal Roadmap",
      highlight: "Step-by-Step Path",
    },
    {
      icon: Heart,
      title: "By Subject & Interest",
      description:
        "Discover careers, exams & degrees matching Indian subjects you enjoy.",
      color: "from-blue-600 to-blue-700",
      href: "/jobs/by-interest",
      badge: "Passion Driven",
      highlight: "Aligned with NEP 2020",
    },
  ];

  const trendingJobs = [
    {
      title: "Software Engineer / AI Developer",
      category: "Technology",
      package: "₹8 - 45 LPA",
      growth: "High Growth",
    },
    {
      title: "Chartered Accountant / Financial Analyst",
      category: "Commerce",
      package: "₹7 - 35 LPA",
      growth: "High Demand",
    },
    {
      title: "Medical Specialist / Clinical Researcher",
      category: "Health Sciences",
      package: "₹10 - 50 LPA",
      growth: "Evergreen",
    },
    {
      title: "Design & Product Specialist",
      category: "Creative Arts",
      package: "₹6 - 28 LPA",
      growth: "Rapid Expansion",
    },
  ];

  const handleOpenInstituteModal = (inst: Institute) => {
    setSelectedInstitute(inst);
    setIsDetailOpen(true);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/40 via-background to-background dark:from-blue-950/20 dark:via-background dark:to-background border-b border-border/50">
        {/* Subtle Map Coordinate Grid */}
        <div className="absolute inset-0 map-grid-pattern opacity-30 pointer-events-none" />

        <div className="container relative px-3 sm:px-4 pt-3 pb-4 sm:pt-6 sm:pb-7 max-w-6xl mx-auto space-y-3 sm:space-y-5">
          {/* Header Layout: Compact mobile heading & subtitle (no redundant top tagline clutter) */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-5 pb-1">
            <div className="text-left max-w-xl">
              <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                <span>{getText("hero_title_1")} </span>
                <span className="text-blue-600 dark:text-blue-400">
                  {getText("hero_title_2")}
                </span>
              </h1>
            </div>
            <div className="text-left md:text-right max-w-md space-y-1">
              <p className="text-xs sm:text-sm text-muted-foreground leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                {getText("hero_subtitle")}
              </p>
              <div className="flex items-center md:justify-end gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                <span>{allInstitutes.length || 2300}+ Mapped Indian Institutions</span>
              </div>
            </div>
          </div>

          {/* 4 Core Features in a 2x2 Matrix Grid (thumb-friendly tap targets on phones) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 text-left pt-1">
            {coreFeatures.map((feature, index) => (
              <Card
                key={index}
                onClick={() => navigate(feature.href)}
                className="group relative overflow-hidden border border-border/80 hover:border-blue-500/40 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between bg-card/95 backdrop-blur-sm min-h-[132px] sm:min-h-[154px] cursor-pointer"
              >
                <div className="absolute inset-0 bg-blue-500/[0.02] group-hover:bg-blue-500/[0.05] transition-colors" />

                <CardHeader className="relative p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-blue-600 dark:bg-blue-500 text-white shadow-sm shrink-0">
                        <feature.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-[13px] sm:text-base font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
                          {feature.title}
                        </h2>
                        <span className="hidden sm:inline-block text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          {feature.highlight}
                        </span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="hidden md:inline-flex text-[10px] font-semibold px-2 py-0.5 shrink-0">
                      {feature.badge}
                    </Badge>
                  </div>
                  <CardDescription className="text-[11px] sm:text-xs leading-snug text-muted-foreground line-clamp-2">
                    {feature.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative p-3 pt-0 sm:p-4 sm:pt-0">
                  <Link to={feature.href}>
                    <Button className="w-full text-xs h-9 sm:h-9 px-3 font-semibold border-blue-500/25 hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-blue-950/40" variant="outline">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5 ml-1.5 group-hover:translate-x-0.5 transition-transform text-blue-600 dark:text-blue-400" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Compact Trust Stats Bar (calm single-hue palette) */}
          <div className="grid grid-cols-4 gap-2 sm:gap-4 pt-2 sm:pt-3 border-t border-border/60 max-w-4xl mx-auto">
            <div className="text-center p-1.5 sm:p-2">
              <div className="text-base sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {animatedNumbers.jobsListed.toLocaleString()}+
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">{getText("stat_jobs")}</div>
            </div>
            <div className="text-center p-1.5 sm:p-2">
              <div className="text-base sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {animatedNumbers.institutesMapped || 2300}+
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">{getText("stat_institutes")}</div>
            </div>
            <div className="text-center p-1.5 sm:p-2">
              <div className="text-base sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {animatedNumbers.successStories.toLocaleString()}+
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">{getText("stat_success")}</div>
            </div>
            <div className="text-center p-1.5 sm:p-2">
              <div className="text-base sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {animatedNumbers.students.toLocaleString()}+
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">{getText("stat_students")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Spotlight Slideshow & Big-Stack Quick Launchers */}
      <section className="py-4 sm:py-6 border-b border-border/40 bg-muted/20">
        <div className="container px-3 sm:px-4 max-w-6xl mx-auto space-y-3">
          {/* Interactive Auto-Playing Slideshow */}
          <div
            onMouseEnter={() => setSlidePaused(true)}
            onMouseLeave={() => setSlidePaused(false)}
            className={`relative rounded-2xl bg-gradient-to-r ${spotlightSlides[activeSlide].gradient} text-white p-4 sm:p-6 shadow-md overflow-hidden transition-all duration-500`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
              <div className="space-y-1 max-w-2xl">
                <Badge className="bg-white/20 text-white border-white/30 text-[10px] font-semibold">
                  <Sparkles className="h-3 w-3 mr-1 text-amber-300" />
                  {spotlightSlides[activeSlide].badge}
                </Badge>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight leading-snug">
                  {spotlightSlides[activeSlide].title}
                </h2>
                <p className="text-[11px] sm:text-xs text-white/85 leading-snug">
                  {spotlightSlides[activeSlide].subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link to={spotlightSlides[activeSlide].href}>
                  <Button size="sm" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs h-8 px-3.5 gap-1">
                    {spotlightSlides[activeSlide].cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Slideshow Controls & Dots */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/15">
              <div className="flex items-center gap-1.5">
                {spotlightSlides.map((s, i) => (
                  <button
                    key={s.href}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    onClick={() => setActiveSlide(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeSlide === i ? "w-6 bg-amber-400" : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => setActiveSlide((prev) => (prev - 1 + spotlightSlides.length) % spotlightSlides.length)}
                  className="p-1 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % spotlightSlides.length)}
                  className="p-1 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 4 Dedicated Big-Stack Page Launchers */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {[
              { title: "Exams Hub", desc: "Dates, Syllabus & Cutoffs", href: "/exams", icon: Award, color: "text-indigo-600" },
              { title: "Rank & College Predictor", desc: "JEE, NEET, CAT, CUET, CLAT", href: "/predictor", icon: Calculator, color: "text-blue-600" },
              { title: "Scholarships", desc: "Govt, CSR & Global Grants", href: "/scholarships", icon: ShieldCheck, color: "text-emerald-600" },
              { title: "Student Q&A", desc: "Ask & Answer Openly", href: "/qa", icon: MessageSquare, color: "text-purple-600" },
            ].map((item) => (
              <Link key={item.href} to={item.href}>
                <Card className="hover:border-blue-500/50 hover:shadow-sm transition-all duration-200 hover:-translate-y-0.5 h-full">
                  <CardContent className="p-3 flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-muted/60 shrink-0">
                      <item.icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-foreground truncate">{item.title}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{item.desc}</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Highlighted Registry: Verified Institutes & In-Demand Career Tracks */}
      <section className="py-4 sm:py-8">
        <div className="container px-3 sm:px-4 max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-5 sm:gap-8">
            {/* Column 1: Top Verified Institutes */}
            <div className="space-y-3 min-h-[320px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-sm sm:text-lg font-bold text-foreground">Verified Institutes</h2>
                </div>
                <Link to="/institutes" className="inline-flex items-center min-h-[28px] text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  View All ({allInstitutes.length || 2300}+) →
                </Link>
              </div>

              <div className="space-y-2.5">
                {allInstitutes
                  .filter((i) => i.audit?.status === "verified" || i.placement?.status === "verified")
                  .slice(0, 4)
                  .map((inst) => (
                  <Card
                    key={inst.id}
                    onClick={() => handleOpenInstituteModal(inst)}
                    className="border border-border/80 hover:shadow-md hover:border-blue-500/40 transition-all cursor-pointer group"
                  >
                    <CardContent className="p-3 sm:p-3.5 flex items-center justify-between text-xs">
                      <div className="space-y-1 pr-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-bold text-xs sm:text-sm text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {inst.name}
                          </h3>
                          <Badge variant="outline" className="text-[10px] px-1 py-0 uppercase">
                            {inst.type}
                          </Badge>
                          {inst.ratings?.overall && (
                            <span className="inline-flex items-center text-amber-600 dark:text-amber-400 font-semibold text-[11px]">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500 mr-0.5" />
                              {inst.ratings.overall.toFixed(1)}/10
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-blue-500 flex-shrink-0" />
                          <span>{inst.location.city}, {inst.location.state}</span>
                          {inst.type !== "school" && inst.placement?.averagePackageLPA && (
                            <span className="ml-1 text-foreground font-medium">
                              • Avg: {formatCtcLpa(inst.placement.averagePackageLPA)}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {inst.type !== "school" && (
                            <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] py-0 font-medium">
                              {inst.placement?.status === "verified" ? "VERIFIED PLACEMENT" : "PLACEMENT AUDIT PENDING"}
                            </Badge>
                          )}
                          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 text-[10px] py-0 font-medium">
                            {inst.audit?.status === "verified" ? "Campus Audited" : "Campus Audit Pending"}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`View ${inst.name} details`}
                        className="h-8 px-2 text-blue-600 dark:text-blue-400 flex-shrink-0"
                      >
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Column 2: In-Demand Career Tracks */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-sm sm:text-lg font-bold text-foreground">Trending Career Paths</h2>
                </div>
                <Link to="/jobs/by-goal" className="inline-flex items-center min-h-[28px] text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  Plan Roadmap →
                </Link>
              </div>

              <div className="space-y-2.5">
                {trendingJobs.map((job, index) => (
                  <Card
                    key={index}
                    onClick={() => navigate("/jobs/by-goal")}
                    className="border border-border/80 hover:shadow-md hover:border-blue-500/40 transition-all cursor-pointer group"
                  >
                    <CardContent className="p-3 sm:p-3.5 flex items-center justify-between text-xs">
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-bold text-xs sm:text-sm text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {job.title}
                        </h3>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                          <span>{job.category}</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Pkg: {job.package}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          {job.growth}
                        </Badge>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Explore roadmap for ${job.title}`}
                        className="h-8 px-2 text-blue-600 dark:text-blue-400 flex-shrink-0"
                      >
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Institutional Verification & Support Call-to-Action */}
      <section className="py-5 sm:py-8 bg-blue-700 dark:bg-blue-950 border-t border-blue-600/30 text-white">
        <div className="container px-3 sm:px-4 max-w-4xl mx-auto text-center space-y-2.5">
          <h2 className="text-base sm:text-2xl font-extrabold tracking-tight">
            Institute Verification &amp; Student Toolkit
          </h2>
          <p className="text-[11px] sm:text-xs opacity-90 max-w-xl mx-auto leading-snug">
            Direct HR placement verification, on-site campus audits, and 10 free student calculators &amp; planners.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Link to="/institutes?action=verify">
              <Button size="sm" variant="secondary" className="font-bold text-[11px] sm:text-xs h-8 sm:h-9 px-3.5 sm:px-4">
                <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-700" />
                Placement Verification
              </Button>
            </Link>
            <Link to="/institutes?action=audit">
              <Button size="sm" variant="secondary" className="font-bold text-[11px] sm:text-xs h-8 sm:h-9 px-3.5 sm:px-4">
                Book Campus Audit
              </Button>
            </Link>
            <Link to="/tools">
              <Button size="sm" variant="secondary" className="font-bold text-[11px] sm:text-xs h-8 sm:h-9 px-3.5 sm:px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 border-0">
                10 Student Tools
              </Button>
            </Link>
            <a href="tel:+919696899600">
              <Button size="sm" className="font-semibold text-[11px] sm:text-xs h-8 sm:h-9 px-3.5 sm:px-4 bg-white/15 hover:bg-white/25 text-white border border-white/60">
                Call +91 96968 99600
              </Button>
            </a>
            <a href="mailto:career.mapofficials@gmail.com">
              <Button size="sm" className="font-semibold text-[11px] sm:text-xs h-8 sm:h-9 px-3.5 sm:px-4 bg-white/15 hover:bg-white/25 text-white border border-white/60">
                Email Support
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Direct Institute Modal on Click (lazy-loaded) */}
      {selectedInstitute && (
        <Suspense fallback={null}>
          <InstituteDetailModal
            institute={selectedInstitute}
            isOpen={isDetailOpen}
            onClose={() => {
              setIsDetailOpen(false);
              setSelectedInstitute(null);
            }}
            onOpenAuditBooking={() => {
              setIsDetailOpen(false);
              navigate("/institutes");
            }}
            onOpenPlacementVerification={() => {
              setIsDetailOpen(false);
              navigate("/institutes");
            }}
            onOpenApply={() => {
              setIsDetailOpen(false);
              navigate("/institutes");
            }}
            onToggleCompare={() => {}}
            isCompared={false}
          />
        </Suspense>
      )}
    </div>
  );
}
