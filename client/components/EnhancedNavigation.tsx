import React, { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Briefcase,
  MapPin,
  GraduationCap,
  Building,
  Scale,
  Target,
  Heart,
  Compass,
  BookOpen,
} from "lucide-react";
import { useDataStore } from "@/lib/data-service";

export default function EnhancedNavigation() {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const location = useLocation();
  const { getText } = useDataStore();

  const navigationItems = [
    {
      id: "institutes",
      label: getText("nav_institutes") || "Schools & Colleges",
      icon: GraduationCap,
      href: "/institutes",
      subItems: [
        {
          label: "All Institutes",
          href: "/institutes",
          description: "Search 2,700+ global & Indian schools & colleges",
        },
        {
          label: "Class 11th–12th Schools",
          href: "/institutes?level=class_11_12",
          description: "Compare CBSE, ICSE, State & IB senior secondary schools",
        },
        {
          label: "Graduation (UG Colleges)",
          href: "/institutes?level=ug",
          description: "Explore B.Tech, MBBS, BBA, B.Sc, B.Com & Law colleges",
        },
        {
          label: "Post-Graduation (PG Colleges)",
          href: "/institutes?level=pg",
          description: "Explore MBA, M.Tech, MD/MS, M.Sc & Master's programs",
        },
        {
          label: "Ph.D & Research",
          href: "/institutes?level=phd",
          description: "Doctoral research institutes & central universities",
        },
      ],
    },
    {
      id: "compare",
      label: getText("nav_compare") || "Compare",
      icon: Scale,
      href: "/compare",
      subItems: [],
    },
    {
      id: "career-map",
      label: getText("nav_career_map") || "Interactive Career Map",
      icon: MapPin,
      href: "/career-map",
      subItems: [],
    },
    {
      id: "blogs",
      label: "Community Blogs",
      icon: BookOpen,
      href: "/blogs",
      subItems: [],
    },
    {
      id: "career-guides",
      label: "Career Guides",
      icon: Compass,
      href: "/jobs/by-goal",
      subItems: [
        {
          label: "By Career Goal (900+)",
          href: "/jobs/by-goal",
          description: "Search 900+ careers from school to your dream job",
        },
        {
          label: "By Subject & Interest",
          href: "/jobs/by-interest",
          description: "Discover careers matching Indian subjects & passions",
        },
        {
          label: "Exams Hub (Dates & Cutoffs)",
          href: "/exams",
          description: "JEE, NEET, CAT, CLAT, GATE, CUET & SAT dates and syllabus",
        },
        {
          label: "College & Rank Predictor",
          href: "/predictor",
          description: "Free rank estimator & college shortlist (no login needed)",
        },
        {
          label: "Scholarships & Grants",
          href: "/scholarships",
          description: "Govt, CSR, Merit-cum-Means & global scholarships",
        },
        {
          label: "Student Q&A Community",
          href: "/qa",
          description: "Ask & answer admission, exam & placement questions",
        },
        {
          label: "10 Student Tools",
          href: "/tools",
          description: "Cutoff predictor, Loan EMI, Study Abroad & Campus Notes",
        },
      ],
    },
  ];

  const handleMouseEnter = (itemId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setActiveDropdown(itemId);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 280); // Smooth 280ms grace period so cursor never loses menu
  };

  return (
    <nav className="hidden lg:flex items-center gap-1">
      {navigationItems.map((item) => {
        const isActive = location.pathname.startsWith(item.href);
        const hasDropdown = item.subItems && item.subItems.length > 0;

        return (
          <div
            key={item.id}
            className="relative"
            onMouseEnter={() => handleMouseEnter(item.id)}
            onMouseLeave={handleMouseLeave}
          >
            <Link
              to={item.href}
              className={`
                flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold
                transition-all duration-200 hover:bg-accent/15
                ${
                  isActive
                    ? "bg-career-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }
              `}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
              {hasDropdown && (
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 opacity-70 ${
                    activeDropdown === item.id ? "rotate-180" : ""
                  }`}
                />
              )}
            </Link>

            {/* Dropdown Menu with zero-gap hover bridge */}
            {hasDropdown && activeDropdown === item.id && (
              <div
                className="absolute top-full left-0 pt-1.5 w-80 z-[100]"
                onMouseEnter={() => handleMouseEnter(item.id)}
                onMouseLeave={handleMouseLeave}
              >
                <div className="bg-popover text-popover-foreground rounded-xl shadow-xl border border-border p-2 animate-in fade-in-50 zoom-in-95 duration-150">
                  {item.subItems?.map((subItem, index) => (
                    <Link
                      key={index}
                      to={subItem.href}
                      className="block px-3 py-2.5 rounded-lg hover:bg-accent/60 transition-colors group"
                      onClick={() => setActiveDropdown(null)}
                    >
                      <div className="font-semibold text-xs text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {subItem.label}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                        {subItem.description}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
