import { useState, useEffect, lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDataStore } from "@/lib/data-service";
import { Button } from "@/components/ui/button";
import CareerMapLogo from "./CareerMapLogo";

const StudentAccountModal = lazy(() => import("./StudentAccountModal"));
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Menu,
  Moon,
  Sun,
  Globe,
  MapPin,
  Briefcase,
  User,
  Building,
  Scale,
  Lock,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import EnhancedNavigation from "./EnhancedNavigation";
import SearchableLanguageMenu from "./SearchableLanguageMenu";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const {
    careerMapData,
    currentLanguage,
    darkMode,
    setLanguage,
    toggleDarkMode,
    getText,
  } = useDataStore();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleOpenAccount = () => setIsAccountOpen(true);
    window.addEventListener("open-student-account-modal", handleOpenAccount);
    return () => window.removeEventListener("open-student-account-modal", handleOpenAccount);
  }, []);

  // Site title and tagline from data with localized fallback
  const siteTitle = careerMapData?.site?.name || "CareerMap";
  const siteTagline = getText("site_tagline");

  const navItems: Array<{
    id: string;
    label: string;
    href: string;
    icon: typeof Building;
    description: string;
    subItems?: Array<{ label: string; href: string; description: string }>;
  }> = [
    {
      id: "institutes",
      label: getText("nav_institutes") || "Schools & Colleges",
      href: "/institutes",
      icon: Building,
      description: getText("nav_institutes_desc"),
      subItems: [
        {
          label: "Institutes Directory",
          href: "/institutes",
          description: "Search 2,300+ mapped schools & colleges",
        },
        {
          label: "Compare",
          href: "/compare",
          description: "Compare pros, cons, fees & packages",
        },
        {
          label: "Class 8-10th Board Guidance",
          href: "/schools",
          description: "Explore CBSE, ICSE & State Board schools",
        },
        {
          label: "Corporate Verified Placements",
          href: "/colleges",
          description: "Placements audited directly with recruiters",
        },
      ],
    },
    {
      id: "compare",
      label: getText("nav_compare") || "Compare",
      href: "/compare",
      icon: Scale,
      description: getText("nav_compare_desc"),
    },
    {
      id: "career-map",
      label: getText("nav_career_map") || "Career Map",
      href: "/career-map",
      icon: MapPin,
      description: getText("nav_career_map_desc"),
    },
    {
      id: "blogs",
      label: getText("nav_blogs") || "Blogs",
      href: "/blogs",
      icon: BookOpen,
      description: getText("nav_blogs_desc") || "Student articles, reviews, and admissions guides",
      subItems: [
        {
          label: "All Community Articles",
          href: "/blogs",
          description: "City guides, college comparisons & tips",
        },
        {
          label: "Write an Article",
          href: "/blogs?write=1",
          description: "Share your real campus & admission tips",
        },
      ],
    },
    {
      id: "career-guides",
      label: "Career Guides",
      href: "/jobs/by-goal",
      icon: Briefcase,
      description: "Pathways & options by goal & interest",
      subItems: [
        {
          label: "900+ Career Goals",
          href: "/jobs/by-goal",
          description: "Step-by-step roadmap to 900+ professions",
        },
        {
          label: "By Subject & Interest",
          href: "/jobs/by-interest",
          description: "Explore careers matching subjects & skills",
        },
        {
          label: "10 Student Tools",
          href: "/tools",
          description: "Cutoff predictor, Loan EMI, Abroad & Campus Notes",
        },
      ],
    },
  ];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navItems.map((item) => {
        const isActive = location.pathname === item.href;
        const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
        const isExpanded = expandedMobileGroup === item.id;

        if (mobile && hasSubItems) {
          return (
            <div key={item.id} className="rounded-lg overflow-hidden border border-border/50 bg-muted/20">
              <button
                type="button"
                onClick={() => setExpandedMobileGroup(isExpanded ? null : item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-accent ${
                  isActive ? "bg-career-primary text-white" : "text-foreground"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <item.icon className="h-4 w-4 shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold">{item.label}</span>
                    <span className="text-[11px] opacity-70 truncate">{item.description}</span>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                />
              </button>
              {isExpanded && (
                <div className="px-2 pb-2 pt-1 space-y-1 bg-background/80 border-t border-border/40">
                  {item.subItems!.map((sub) => (
                    <Link
                      key={sub.label}
                      to={sub.href}
                      onClick={() => {
                        setIsMenuOpen(false);
                        setExpandedMobileGroup(null);
                      }}
                      className="block px-3 py-2 rounded-md hover:bg-accent transition-colors"
                    >
                      <div className="text-xs font-semibold text-foreground">{sub.label}</div>
                      <div className="text-[11px] text-muted-foreground">{sub.description}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            to={item.href}
            className={`${
              mobile
                ? "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors hover:bg-accent border border-border/40"
                : "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-accent/10"
            } ${
              isActive
                ? "bg-career-primary text-white"
                : mobile
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => mobile && setIsMenuOpen(false)}
          >
            <item.icon className={mobile ? "h-4 w-4 shrink-0" : "h-4 w-4"} />
            <div className={mobile ? "flex flex-col min-w-0" : ""}>
              <span className={mobile ? "text-sm font-semibold" : ""}>{item.label}</span>
              {mobile && (
                <span className="text-[11px] opacity-70 truncate">{item.description}</span>
              )}
            </div>
          </Link>
        );
      })}
    </>
  );

  const isAdminRoute = location.pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-900">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 lg:h-16 items-center justify-between gap-1.5 sm:gap-3 px-2 sm:px-4">
          {/* Logo (compact on mobile/tablet so Blogs, Account, Language, Theme all fit cleanly at top) */}
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2.5 group shrink-0 min-w-0">
            <CareerMapLogo className="h-7 w-7 sm:h-9 sm:w-9 group-hover:scale-105 transition-transform drop-shadow shrink-0" size={32} />
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-base lg:text-lg font-bold text-foreground tracking-tight leading-tight truncate">
                {siteTitle.replace(".com", "")}<span className="hidden sm:inline">.com</span>
              </span>
              <span className="hidden xl:block text-xs text-muted-foreground leading-none">
                {siteTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <EnhancedNavigation />

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {/* Language Selector */}
            <SearchableLanguageMenu
              currentLanguage={currentLanguage}
              onSelectLanguage={setLanguage}
            />

            {/* Dark Mode Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDarkMode}
              className="gap-2"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              <span className="hidden xl:inline text-xs">
                {darkMode ? getText("nav_light") : getText("nav_dark")}
              </span>
            </Button>

            {/* Student Account Button (Interactive Modal) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAccountOpen(true)}
              className="gap-2 text-xs border-blue-500/30 text-blue-600 dark:text-blue-400 font-medium hover:bg-blue-50 dark:hover:bg-blue-950/40"
            >
              <User className="h-4 w-4" />
              <span className="hidden xl:inline">{getText("nav_account")}</span>
            </Button>
          </div>

          {/* Mobile & Tablet (< 1024px) Visible Top Quick Actions: Blogs + Account + Language + Theme + Hamburger (thumb-friendly) */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/blogs"
              className={`inline-flex items-center gap-1 px-2.5 h-8 sm:h-9 rounded-md text-xs font-semibold transition-colors border ${
                location.pathname.startsWith("/blogs")
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-border bg-muted/40 text-foreground hover:bg-muted"
              }`}
              title={getText("nav_blogs") || "Blogs"}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{getText("nav_blogs") || "Blogs"}</span>
            </Link>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAccountOpen(true)}
              className="h-8 sm:h-9 px-2 sm:px-2.5 gap-1 text-xs border-blue-500/30 text-blue-600 dark:text-blue-400"
              title={getText("nav_account")}
            >
              <User className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{getText("nav_account")}</span>
              <span className="sm:hidden">ID</span>
            </Button>

            <SearchableLanguageMenu
              currentLanguage={currentLanguage}
              onSelectLanguage={setLanguage}
              compact
            />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleDarkMode}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0"
              title={darkMode ? getText("nav_light") : getText("nav_dark")}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0" aria-label="Open navigation menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                onPointerDownOutside={() => setIsMenuOpen(false)}
                onInteractOutside={() => setIsMenuOpen(false)}
                className="w-[82vw] max-w-xs overflow-y-auto"
              >
                <SheetHeader>
                  <SheetTitle className="text-left">
                    <div className="flex items-center gap-2">
                      <CareerMapLogo className="h-7 w-7" size={28} />
                      CareerMap
                    </div>
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-5 space-y-2.5">
                  <NavLinks mobile />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content (min height prevents footer flash at top during route chunk suspend) */}
      <main className="flex-1 min-h-[calc(100vh-4rem)]">{children}</main>

      {/* Student Account Modal (lazy loaded only when opened) */}
      {isAccountOpen && (
        <Suspense fallback={null}>
          <StudentAccountModal
            isOpen={isAccountOpen}
            onClose={() => setIsAccountOpen(false)}
          />
        </Suspense>
      )}

      {/* Footer */}
      <footer className="border-t bg-muted/10">
        <div className="container py-6 px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
            <div className="col-span-2 md:col-span-1 space-y-2">
              <div className="flex items-center gap-2">
                <CareerMapLogo className="h-5 w-5" size={20} />
                <span className="font-bold text-sm">CareerMap</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Verified placements, campus audits &amp; global career roadmaps.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground pt-1">
                <a href="tel:+919696899600" className="hover:text-foreground font-medium">
                  +91 96968 99600
                </a>
                <a href="mailto:career.mapofficials@gmail.com" className="hover:text-foreground truncate">
                  career.mapofficials@gmail.com
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider text-foreground mb-1.5">Institutes</h3>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>
                  <Link to="/institutes" className="hover:text-foreground">
                    Directory (2,600+)
                  </Link>
                </li>
                <li>
                  <Link to="/compare" className="hover:text-foreground">
                    Compare Colleges
                  </Link>
                </li>
                <li>
                  <Link to="/schools" className="hover:text-foreground">
                    Schools (Class 8–12)
                  </Link>
                </li>
                <li>
                  <Link to="/colleges" className="hover:text-foreground">
                    Verified Central Govt
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider text-foreground mb-1.5">Career &amp; Tools</h3>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>
                  <Link to="/jobs/by-goal" className="hover:text-foreground">
                    900+ Career Goals
                  </Link>
                </li>
                <li>
                  <Link to="/jobs/by-interest" className="hover:text-foreground">
                    By Subject &amp; Interest
                  </Link>
                </li>
                <li>
                  <Link to="/tools" className="hover:text-foreground font-medium text-blue-600 dark:text-blue-400">
                    10 Student Tools
                  </Link>
                </li>
                <li>
                  <Link to="/career-map" className="hover:text-foreground">
                    Career Explorer
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-1">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-foreground mb-1.5">Cities &amp; Blogs</h3>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                <Link to="/blogs" className="hover:text-foreground font-medium">Career Blogs</Link>
                <Link to="/colleges/varanasi" className="hover:text-foreground">Varanasi</Link>
                <Link to="/colleges/new-delhi" className="hover:text-foreground">Delhi NCR</Link>
                <Link to="/colleges/lucknow" className="hover:text-foreground">Lucknow</Link>
                <Link to="/colleges/mumbai" className="hover:text-foreground">Mumbai</Link>
                <Link to="/colleges/bangalore" className="hover:text-foreground">Bangalore</Link>
                <Link to="/colleges/pune" className="hover:text-foreground">Pune</Link>
                <Link to="/colleges/hyderabad" className="hover:text-foreground">Hyderabad</Link>
              </div>
            </div>
          </div>

          <div className="border-t mt-5 pt-4 flex flex-wrap justify-between items-center gap-2 text-[11px] text-muted-foreground">
            <p>© 2024–2026 CareerMap</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href="tel:+919696899600" className="hover:text-foreground">
                +91 96968 99600
              </a>
              <a href="mailto:career.mapofficials@gmail.com" className="hover:text-foreground hidden sm:inline">
                career.mapofficials@gmail.com
              </a>
              <Link to="/tools" className="hover:text-foreground">
                Tools
              </Link>
              <Link to="/admin" className="inline-flex items-center gap-1 hover:text-blue-500 transition-colors">
                <Lock className="h-3 w-3" />
                <span>Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
