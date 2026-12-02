import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building,
  Target,
  Award,
  Clock,
  Users,
  Star,
  CheckCircle,
  ExternalLink,
  PlayCircle,
  MapPin,
  SlidersHorizontal,
} from "lucide-react";
import {
  queryInstitutes,
  getAvailableCountries,
  formatPackageLPA,
} from "@/lib/institutes-dataset";

interface CareerMapProps {
  currentStage: string;
  goal: string;
  onPathGenerated?: (path: CareerStep[]) => void;
}

interface CareerStep {
  id: string;
  title: string;
  description: string;
  duration: string;
  requirements: string[];
  options?: string[];
  exams?: string[];
  nextSteps?: string[];
  resources?: {
    title: string;
    type: "link" | "video" | "course" | string;
    url?: string;
  }[];
  isCompleted?: boolean;
  isActive?: boolean;
  difficulty?: "Easy" | "Medium" | "Hard" | "Very Hard" | string;
  importance?: "Low" | "Medium" | "High" | "Critical" | string;
}

export default function DynamicCareerMap({
  currentStage,
  goal,
  onPathGenerated,
}: CareerMapProps) {
  const [careerPath, setCareerPath] = useState<CareerStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(0);
  const [preferredCountry, setPreferredCountry] = useState<string>("all");
  const [preferredCity, setPreferredCity] = useState<string>("all");
  const [maxBudgetINR, setMaxBudgetINR] = useState<number>(800000);
  const navigate = useNavigate();

  const availableCountries = useMemo(() => getAvailableCountries().slice(0, 12), []);
  const cityChoices = useMemo(() => {
    const sample = queryInstitutes({
      country: preferredCountry !== "all" ? preferredCountry : "all",
    });
    const map = new Map<string, number>();
    for (const inst of sample) {
      map.set(inst.location.city, (map.get(inst.location.city) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25)
      .map(([c]) => c);
  }, [preferredCountry]);

  const budgetMatchingInstitutes = useMemo(() => {
    const stageLevel =
      activeStepIdx === 0 && (currentStage.includes("10") || currentStage.includes("8"))
        ? "class_11_12"
        : activeStepIdx !== null && activeStepIdx >= 2
          ? "ug"
          : "all";
    return queryInstitutes({
      country: preferredCountry !== "all" ? preferredCountry : "all",
      city: preferredCity !== "all" ? preferredCity : "all",
      level: stageLevel,
      maxFee: maxBudgetINR > 0 ? maxBudgetINR : undefined,
      sortBy: "rank",
    }).slice(0, 6);
  }, [activeStepIdx, currentStage, preferredCountry, preferredCity, maxBudgetINR]);

  // Comprehensive career mapping database with PCM/PCB specific paths
  const careerMappings = {
    // PCM Stream Career Paths
    class_11_12_pcm_engineer: [
      {
        id: "step_1",
        title: "Complete 12th PCM with Strong Foundation",
        description: "Focus on Physics, Chemistry, Mathematics with 85%+ marks",
        duration: "2 years",
        requirements: [
          "Strong conceptual understanding",
          "Regular practice",
          "NCERT mastery",
        ],
        difficulty: "Medium",
        importance: "Critical",
        resources: [
          { title: "NCERT Physics Solutions", type: "link" },
          { title: "Chemistry Khan Academy", type: "video" },
          { title: "Mathematics for JEE", type: "course" },
        ],
        nextSteps: [
          "JEE Main preparation",
          "State CET preparation",
          "Board exam focus",
        ],
      },
      {
        id: "step_2",
        title: "Engineering Entrance Preparation",
        description:
          "Intensive preparation for JEE Main/Advanced and state CETs",
        duration: "1-2 years",
        requirements: [
          "12th PCM completed",
          "Coaching/self-study plan",
          "Mock test practice",
        ],
        exams: [
          "JEE Main",
          "JEE Advanced",
          "MHT CET",
          "BITSAT",
          "VITEEE",
          "COMEDK",
        ],
        difficulty: "Very Hard",
        importance: "Critical",
        options: [
          "Self Study with Online Resources",
          "Coaching Institutes (Kota/Local)",
          "Hybrid Online + Offline",
          "Distance Learning Programs",
        ],
        resources: [
          { title: "JEE Main Previous Papers", type: "link" },
          { title: "Physics Wallah JEE", type: "video" },
          { title: "Unacademy JEE Course", type: "course" },
        ],
        nextSteps: [
          "College selection",
          "Branch preference",
          "Counselling process",
        ],
      },
      {
        id: "step_3",
        title: "BTech Specialization Selection",
        description:
          "Choose engineering branch based on interests and market demand",
        duration: "4 years",
        requirements: [
          "JEE/CET qualification",
          "College admission",
          "Branch allocation",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "Computer Science Engineering (CSE)",
          "Electronics & Communication (ECE)",
          "Mechanical Engineering",
          "Civil Engineering",
          "Electrical Engineering",
          "Chemical Engineering",
          "Aerospace Engineering",
          "Biotechnology Engineering",
          "Data Science & Engineering",
          "AI & Machine Learning",
        ],
        resources: [
          { title: "Engineering Branch Guide", type: "link" },
          { title: "Career in Engineering", type: "video" },
          { title: "Industry Trends Report", type: "link" },
        ],
        nextSteps: [
          "Academic excellence",
          "Practical projects",
          "Internship preparation",
        ],
      },
      {
        id: "step_4",
        title: "Skill Development & Projects",
        description:
          "Build technical skills and create impressive project portfolio",
        duration: "2-3 years (during BTech)",
        requirements: [
          "Programming fundamentals",
          "Domain knowledge",
          "Project ideas",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "Open Source Contributions",
          "Research Projects",
          "Industry Collaborations",
          "Startup Projects",
          "Competitive Programming",
          "Technical Certifications",
        ],
        resources: [
          { title: "GitHub for Engineers", type: "course" },
          { title: "Project Ideas Repository", type: "link" },
          { title: "Technical Interview Prep", type: "video" },
        ],
        nextSteps: [
          "Internship applications",
          "Job preparation",
          "Higher studies planning",
        ],
      },
      {
        id: "step_5",
        title: "Career Launch & Growth",
        description: "Secure placement or pursue higher education",
        duration: "1-2 years",
        requirements: ["BTech degree", "Strong portfolio", "Interview skills"],
        difficulty: "Medium",
        importance: "Critical",
        options: [
          "Campus Placements",
          "Off-Campus Job Hunt",
          "MTech/MS Abroad",
          "Gate Preparation",
          "Startup Founding",
          "Civil Services (IES/UPSC)",
        ],
        resources: [
          { title: "Placement Preparation Guide", type: "course" },
          { title: "Resume Building Workshop", type: "video" },
          { title: "Salary Negotiation Tips", type: "link" },
        ],
      },
    ],

    // PCB Stream to Medical Career
    class_11_12_pcb_doctor: [
      {
        id: "step_1",
        title: "Excel in 12th PCB",
        description: "Master Physics, Chemistry, Biology with 90%+ marks",
        duration: "2 years",
        requirements: [
          "Deep understanding of concepts",
          "Diagram practice",
          "Regular revision",
        ],
        difficulty: "Hard",
        importance: "Critical",
        resources: [
          { title: "NCERT Biology Complete", type: "link" },
          { title: "Chemistry for NEET", type: "video" },
          { title: "Physics Simplified", type: "course" },
        ],
        nextSteps: [
          "NEET preparation strategy",
          "Mock test series",
          "Conceptual clarity",
        ],
      },
      {
        id: "step_2",
        title: "NEET Preparation & Qualification",
        description:
          "Clear National Eligibility cum Entrance Test for medical admission",
        duration: "1-2 years",
        requirements: [
          "12th PCB completed",
          "NEET registration",
          "Systematic preparation",
        ],
        exams: ["NEET UG", "AIIMS (if applicable)", "JIPMER (if applicable)"],
        difficulty: "Very Hard",
        importance: "Critical",
        options: [
          "Coaching Institutes (Kota/Allen/Aakash)",
          "Self Study with Online Platforms",
          "Hybrid Preparation Method",
          "One Year Dedicated Preparation",
          "Two Year Integrated Program",
        ],
        resources: [
          { title: "NEET Previous 20 Years", type: "link" },
          { title: "Biology Video Lectures", type: "video" },
          { title: "NEET Mock Test Series", type: "course" },
        ],
        nextSteps: [
          "College selection",
          "Counselling process",
          "Seat allocation",
        ],
      },
      {
        id: "step_3",
        title: "MBBS Course Completion",
        description: "Complete Bachelor of Medicine and Bachelor of Surgery",
        duration: "5.5 years (4.5 years + 1 year internship)",
        requirements: [
          "NEET qualification",
          "Medical college admission",
          "Academic excellence",
        ],
        difficulty: "Hard",
        importance: "Critical",
        options: [
          "Government Medical Colleges",
          "Private Medical Colleges",
          "Deemed Universities",
          "AIIMS/JIPMER Institutions",
          "International Medical Colleges",
        ],
        resources: [
          { title: "Medical Textbooks Guide", type: "link" },
          { title: "Clinical Skills Videos", type: "video" },
          { title: "Medical Ethics Course", type: "course" },
        ],
        nextSteps: [
          "Internship completion",
          "Medical registration",
          "Career path selection",
        ],
      },
      {
        id: "step_4",
        title: "Medical Registration & Practice Setup",
        description: "Get medical license and choose practice type",
        duration: "6 months - 1 year",
        requirements: [
          "MBBS completion",
          "Internship certificate",
          "Medical Council registration",
        ],
        difficulty: "Medium",
        importance: "Critical",
        options: [
          "General Practice",
          "Government Medical Officer",
          "Private Hospital Employment",
          "MD/MS Preparation",
          "Fellowship Programs",
          "Medical PG Entrance (NEET PG)",
        ],
        resources: [
          { title: "Medical Registration Process", type: "link" },
          { title: "Setting Up Practice", type: "video" },
          { title: "Medical Law & Ethics", type: "course" },
        ],
        nextSteps: [
          "Specialization decision",
          "Practice growth",
          "Continuous learning",
        ],
      },
      {
        id: "step_5",
        title: "Specialization & Career Growth",
        description: "Pursue MD/MS or establish successful practice",
        duration: "3-5 years",
        requirements: [
          "Medical practice experience",
          "NEET PG (for specialization)",
          "Professional network",
        ],
        difficulty: "Hard",
        importance: "High",
        options: [
          "MD - Internal Medicine",
          "MS - Surgery",
          "MD - Pediatrics",
          "MD - Radiology",
          "MS - Orthopedics",
          "MD - Dermatology",
          "MD - Psychiatry",
          "Fellowship in Sub-specialties",
        ],
        resources: [
          { title: "PG Medical Entrance Prep", type: "course" },
          { title: "Specialty Selection Guide", type: "link" },
          { title: "Medical Career Progression", type: "video" },
        ],
      },
    ],

    // Commerce to Business/Finance
    class_11_12_commerce_business: [
      {
        id: "step_1",
        title: "Excel in Commerce Subjects",
        description:
          "Master Accountancy, Business Studies, Economics with 85%+ marks",
        duration: "2 years",
        requirements: [
          "Strong foundation in commerce",
          "Practical knowledge",
          "Case study analysis",
        ],
        difficulty: "Medium",
        importance: "High",
        resources: [
          { title: "Commerce NCERT Solutions", type: "link" },
          { title: "Business Studies Videos", type: "video" },
          { title: "Economics Simplified", type: "course" },
        ],
        nextSteps: [
          "Bachelor degree selection",
          "Entrance exam preparation",
          "Career planning",
        ],
      },
      {
        id: "step_2",
        title: "Bachelor Degree in Commerce/Management",
        description: "Choose appropriate undergraduate program",
        duration: "3 years",
        requirements: [
          "12th Commerce completed",
          "College admission",
          "Academic focus",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "BCom (Bachelor of Commerce)",
          "BBA (Bachelor of Business Administration)",
          "BCA (if interested in IT)",
          "CA Foundation + BCom",
          "CS Foundation + BCom",
          "CMA Foundation + BCom",
        ],
        resources: [
          { title: "Commerce Career Guide", type: "link" },
          { title: "Professional Course Overview", type: "video" },
          { title: "Skill Development Programs", type: "course" },
        ],
        nextSteps: [
          "Professional course planning",
          "Internship preparation",
          "Skill development",
        ],
      },
      {
        id: "step_3",
        title: "Professional Certification & Experience",
        description:
          "Pursue professional courses and gain practical experience",
        duration: "2-4 years",
        requirements: [
          "Bachelor degree progress",
          "Professional course enrollment",
          "Practical training",
        ],
        difficulty: "Hard",
        importance: "High",
        options: [
          "Chartered Accountancy (CA)",
          "Company Secretary (CS)",
          "Cost & Management Accountant (CMA)",
          "Financial Risk Manager (FRM)",
          "Chartered Financial Analyst (CFA)",
          "Digital Marketing Certification",
        ],
        resources: [
          { title: "CA Course Structure", type: "link" },
          { title: "Professional Exam Strategies", type: "video" },
          { title: "Industry Internship Guide", type: "course" },
        ],
        nextSteps: [
          "Job market entry",
          "MBA preparation",
          "Entrepreneurship planning",
        ],
      },
      {
        id: "step_4",
        title: "Career Launch & MBA Preparation",
        description: "Enter job market or prepare for management education",
        duration: "1-3 years",
        requirements: [
          "Degree completion",
          "Professional qualification",
          "Work experience",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "Corporate Jobs (Finance/Marketing/HR)",
          "Banking Sector Entry",
          "Consulting Firms",
          "MBA Preparation (CAT/XAT/GMAT)",
          "Startup Opportunities",
          "Government Job Preparation",
        ],
        resources: [
          { title: "MBA Entrance Preparation", type: "course" },
          { title: "Corporate Interview Skills", type: "video" },
          { title: "Salary Negotiation Guide", type: "link" },
        ],
        nextSteps: [
          "MBA admission",
          "Career advancement",
          "Leadership development",
        ],
      },
    ],

    // Arts/Humanities Career Paths
    class_11_12_arts_creative: [
      {
        id: "step_1",
        title: "Develop Creative Foundation",
        description:
          "Build strong base in chosen arts subjects and creative skills",
        duration: "2 years",
        requirements: [
          "Arts subject mastery",
          "Portfolio development",
          "Creative projects",
        ],
        difficulty: "Medium",
        importance: "High",
        resources: [
          { title: "Creative Arts Portfolio Guide", type: "link" },
          { title: "Digital Design Tools", type: "video" },
          { title: "Art History & Appreciation", type: "course" },
        ],
        nextSteps: [
          "Portfolio preparation",
          "Entrance exam preparation",
          "Skill specialization",
        ],
      },
      {
        id: "step_2",
        title: "Specialized Education & Training",
        description: "Pursue higher education in chosen creative field",
        duration: "3-4 years",
        requirements: [
          "12th Arts completed",
          "Portfolio/entrance exam",
          "Creative aptitude",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "Bachelor of Fine Arts (BFA)",
          "Bachelor of Design (B.Des)",
          "Mass Communication & Journalism",
          "Psychology & Social Work",
          "Language & Literature Studies",
          "Film & Television Studies",
        ],
        resources: [
          { title: "Creative Career Pathways", type: "link" },
          { title: "Industry Trends in Arts", type: "video" },
          { title: "Professional Development Course", type: "course" },
        ],
        nextSteps: [
          "Skill enhancement",
          "Industry exposure",
          "Network building",
        ],
      },
      {
        id: "step_3",
        title: "Professional Skill Development",
        description: "Master industry-relevant tools and techniques",
        duration: "1-2 years",
        requirements: [
          "Basic education completed",
          "Software proficiency",
          "Industry awareness",
        ],
        difficulty: "Medium",
        importance: "High",
        options: [
          "Adobe Creative Suite Mastery",
          "Digital Marketing & Content Creation",
          "UI/UX Design Specialization",
          "Video Production & Editing",
          "Graphic Design & Branding",
          "Writing & Content Strategy",
        ],
        resources: [
          { title: "Industry Software Training", type: "course" },
          { title: "Freelancing Guide for Creatives", type: "link" },
          { title: "Building Creative Business", type: "video" },
        ],
        nextSteps: [
          "Portfolio building",
          "Client acquisition",
          "Career establishment",
        ],
      },
    ],

    // Working Professional Career Switch
    working_professional_tech_transition: [
      {
        id: "step_1",
        title: "Audit Core Stack & Pick Target Tech Role",
        description:
          "Map your existing analytical/domain strengths to high-demand software, AI/ML, data, or cloud engineering roles.",
        duration: "2-4 weeks",
        requirements: [
          "Choose primary track (Full-Stack, Data/AI, Cloud/DevOps, or Cybersecurity)",
          "Benchmark Python/SQL/JavaScript fundamentals on LeetCode & HackerRank",
          "Target 20 real job descriptions from product & SaaS firms",
        ],
        difficulty: "Easy",
        importance: "Critical",
        resources: [
          { title: "Skill Gap Analysis Tool", type: "link" },
          { title: "Tech Career Transition Guide", type: "video" },
          { title: "Industry Research Methods", type: "course" },
        ],
        nextSteps: [
          "Learning path design",
          "Resource allocation",
          "Timeline planning",
        ],
      },
      {
        id: "step_2",
        title: "Foundation Learning & Certification",
        description: "Build technical foundation through structured learning",
        duration: "6-12 months",
        requirements: [
          "Learning schedule",
          "Practice environment",
          "Progress tracking",
        ],
        difficulty: "Hard",
        importance: "Critical",
        options: [
          "Full Stack Web Development",
          "Data Science & Analytics",
          "Cloud Computing (AWS/Azure)",
          "Digital Marketing & Growth",
          "Product Management",
          "Cybersecurity Fundamentals",
        ],
        resources: [
          { title: "Coding Bootcamp Programs", type: "course" },
          { title: "Free Programming Resources", type: "link" },
          { title: "Career Transition Success Stories", type: "video" },
        ],
        nextSteps: [
          "Project portfolio",
          "Networking",
          "Job search preparation",
        ],
      },
      {
        id: "step_3",
        title: "Portfolio Development & Job Search",
        description:
          "Create impressive portfolio and start job hunting process",
        duration: "3-6 months",
        requirements: [
          "Completed projects",
          "GitHub profile",
          "Professional network",
        ],
        difficulty: "Medium",
        importance: "Critical",
        options: [
          "Freelance Project Experience",
          "Open Source Contributions",
          "Personal Project Showcase",
          "Industry Networking Events",
          "Professional Referrals",
          "Direct Company Applications",
        ],
        resources: [
          { title: "Tech Portfolio Examples", type: "link" },
          { title: "Interview Preparation Guide", type: "course" },
          { title: "Salary Negotiation for Career Switchers", type: "video" },
        ],
      },
    ],
  };

  const generateCareerPath = (stage: string, goal: string): CareerStep[] => {
    const stageLower = stage.toLowerCase();
    const goalLower = goal.toLowerCase();

    // Enhanced matching logic for specific stream combinations
    let mappingKey = "";

    // PCM Stream paths
    if (stageLower.includes("11_12") || stageLower.includes("class_11")) {
      if (
        goalLower.includes("engineer") ||
        goalLower.includes("technology") ||
        goalLower.includes("computer") ||
        goalLower.includes("software")
      ) {
        mappingKey = "class_11_12_pcm_engineer";
      }
    }

    // PCB Stream paths
    if (stageLower.includes("11_12") || stageLower.includes("class_11")) {
      if (
        goalLower.includes("doctor") ||
        goalLower.includes("medical") ||
        goalLower.includes("mbbs") ||
        goalLower.includes("physician")
      ) {
        mappingKey = "class_11_12_pcb_doctor";
      }
    }

    // Commerce Stream paths
    if (stageLower.includes("11_12") || stageLower.includes("class_11")) {
      if (
        goalLower.includes("business") ||
        goalLower.includes("finance") ||
        goalLower.includes("commerce") ||
        goalLower.includes("management")
      ) {
        mappingKey = "class_11_12_commerce_business";
      }
    }

    // Arts Stream paths
    if (stageLower.includes("11_12") || stageLower.includes("class_11")) {
      if (
        goalLower.includes("arts") ||
        goalLower.includes("creative") ||
        goalLower.includes("design") ||
        goalLower.includes("media")
      ) {
        mappingKey = "class_11_12_arts_creative";
      }
    }

    // Working Professional paths
    if (stageLower.includes("working") || stageLower.includes("professional")) {
      if (
        goalLower.includes("tech") ||
        goalLower.includes("software") ||
        goalLower.includes("data") ||
        goalLower.includes("programming")
      ) {
        mappingKey = "working_professional_tech_transition";
      }
    }

    // Direct mapping lookup
    if (careerMappings[mappingKey as keyof typeof careerMappings]) {
      return careerMappings[mappingKey as keyof typeof careerMappings];
    }

    // Fallback: Generate generic path based on goal keywords
    if (goalLower.includes("doctor") || goalLower.includes("medical")) {
      // Use medical path but adapt for different stages
      const medicalPath = careerMappings.class_11_12_pcb_doctor;
      if (stageLower.includes("10")) {
        return [
          {
            id: "choose_pcb",
            title: "Choose PCB Stream in 11th-12th",
            description:
              "Select Physics, Chemistry, Biology with Mathematics/English",
            duration: "1 year decision + 2 years study",
            requirements: [
              "10th pass with good marks in Science",
              "Interest in biological sciences",
            ],
            difficulty: "Medium",
            importance: "Critical",
            nextSteps: ["Stream selection", "NEET preparation planning"],
          },
          ...medicalPath,
        ];
      }
      return medicalPath;
    }

    if (goalLower.includes("engineer") || goalLower.includes("technology")) {
      const engineeringPath = careerMappings.class_11_12_pcm_engineer;
      if (stageLower.includes("10")) {
        return [
          {
            id: "choose_pcm",
            title: "Choose PCM Stream in 11th-12th",
            description:
              "Select Physics, Chemistry, Mathematics with additional subjects",
            duration: "1 year decision + 2 years study",
            requirements: [
              "10th pass with strong Math & Science",
              "Logical thinking ability",
            ],
            difficulty: "Medium",
            importance: "Critical",
            nextSteps: ["Stream selection", "JEE preparation planning"],
          },
          ...engineeringPath,
        ];
      }
      return engineeringPath;
    }

    // Smart concrete domain matching (instead of generic filler)
    if (
      goalLower.includes("chef") ||
      goalLower.includes("culinary") ||
      goalLower.includes("hotel") ||
      goalLower.includes("hospitality")
    ) {
      return [
        {
          id: "culinary_foundations",
          title: "Stage 1: School Stream & Culinary Safety",
          description: `Prepare from ${stage.replace(/_/g, " ")} with home-kitchen knife skills, food nutrition basics & communication.`,
          duration: "6-12 months",
          requirements: ["Any 12th Stream (50%+)", "Food hygiene & nutrition basics", "English & hospitality aptitude"],
          exams: ["NCHM JEE (for IHM Pusa/Mumbai)", "WGSHA Manipal Interview", "IIHM eCHAT"],
          options: ["IHM Pusa (New Delhi)", "IHM Mumbai", "WGSHA Manipal", "Culinary Academy of India (Hyderabad)"],
          difficulty: "Medium",
          importance: "Critical",
          nextSteps: ["Apply for NCHM JEE", "Build a recipe testing journal"],
        },
        {
          id: "culinary_degree",
          title: "Stage 2: B.Sc / BHM Culinary Arts & Industrial Training",
          description: "Complete 3–4 yr hospitality/culinary degree with 6-month kitchen industrial exposure at 5-star hotels.",
          duration: "3-4 years",
          requirements: ["Classic Continental, Indian & Patisserie techniques", "HACCP & Kitchen Costing"],
          options: ["B.Sc Hospitality & Hotel Admin", "BA Culinary Arts", "Diploma in Patisserie & Bakery"],
          difficulty: "Medium",
          importance: "Critical",
          nextSteps: ["Complete 22-week hotel apprenticeship", "Compete in Young Chef Olympiads"],
        },
        {
          id: "chef_progression",
          title: "Stage 3: Commis Chef → Sous Chef → Executive / Restaurateur",
          description: "Enter Luxury Hotel Management Trainee programs (Taj, Oberoi STEP, ITC) or global Michelin/cruise kitchens.",
          duration: "2-5 years",
          requirements: ["Menu Engineering & Cost Control", "Multi-kitchen brigade leadership"],
          options: ["Oberoi STEP / Taj HOT Program", "Executive Chef (Luxury Hotels)", "Cloud Kitchen / Artisan Cafe Brand"],
          difficulty: "Hard",
          importance: "High",
          nextSteps: ["Specialize in Signature Cuisine", "Apply for OCLD / MT cohorts"],
        },
      ];
    }

    if (
      goalLower.includes("gaming") ||
      goalLower.includes("esport") ||
      goalLower.includes("game")
    ) {
      return [
        {
          id: "game_backup_degree",
          title: "Stage 1: Academic Foundation + Safe Backup Degree",
          description: "Pair competitive gaming/game-creation passion with a solid B.Tech CS, BCA, or B.Des degree so your career never depends on tournament luck alone.",
          duration: "2-3 years",
          requirements: ["Strong Math/CS or Digital Art in 11th–12th", "Parallel backup degree (B.Tech / BCA / BBA / B.Des)"],
          exams: ["JEE Main / CUET / VITEEE", "UCEED / NID (for Game Art)"],
          options: ["B.Tech Computer Science (Game Dev)", "B.Des Game Art & Animation", "BBA Sports & Esports Management"],
          difficulty: "Medium",
          importance: "Critical",
          nextSteps: ["Keep 75%+ CGPA in backup degree", "Build 2 playable mini-games in Unity/Unreal"],
        },
        {
          id: "game_dev_esports",
          title: "Stage 2: Engine Mastery, Scrims & Studio Internships",
          description: "Build Unreal Engine 5 / Unity C# / Blender portfolios OR qualify verified college esports leagues, casting & tournament ops.",
          duration: "1-2 years",
          requirements: ["C++ / C# & Shader Pipeline", "Playable itch.io/Steam demo OR documented scrim VOD analytics"],
          options: ["Unity / Unreal Gameplay Programmer", "3D Character & Level Designer", "Esports Shoutcaster / Analyst / Broadcast Producer"],
          difficulty: "Hard",
          importance: "Critical",
          nextSteps: ["Ship Global Game Jam entry", "Intern at Ubisoft India / Nazara / Krafton partners"],
        },
        {
          id: "game_career",
          title: "Stage 3: Studio Game Engineer, Tech Artist or Esports Org",
          description: `Step into ${goal} roles across global AA/AAA studios, mobile gaming leaders, or esports league operations.`,
          duration: "Ongoing",
          requirements: ["Published shipped title or live tournament ops record", "Monetization & LiveOps analytics"],
          options: ["Game Systems Engineer (₹8-32 LPA)", "Technical Artist", "Esports League Manager / Content Creator"],
          difficulty: "Hard",
          importance: "High",
          nextSteps: ["Contribute to Unreal marketplace", "Build international studio network"],
        },
      ];
    }

    if (
      goalLower.includes("music") ||
      goalLower.includes("singer") ||
      goalLower.includes("audio") ||
      goalLower.includes("chef") ||
      goalLower.includes("wood") ||
      goalLower.includes("artisan") ||
      goalLower.includes("craft")
    ) {
      return [
        {
          id: "craft_skill_base",
          title: "Stage 1: Core Technique + Commercial Backup",
          description: `Build formal mastery in ${goal} alongside a commerce, engineering, or design degree for sustainable income stability.`,
          duration: "1-2 years",
          requirements: ["Daily deliberate practice (rhythm/theory, CAD/woodjoinery, or studio craft)", "Trinity/abrsm Grades or Skill India/NID Portfolio"],
          exams: ["CUET-UG (DU Music / Performing Arts)", "NID DAT / NIFT", "Trinity College London Graded Exams"],
          options: ["B.Mus / BPA + BBA", "Sound Engineering Diploma (KM Music / SAE)", "Industrial Woodcraft & Furniture Design (NID / CEPT)"],
          difficulty: "Medium",
          importance: "Critical",
          nextSteps: ["Record 5 mastered studio tracks or build 5 signature craft pieces"],
        },
        {
          id: "craft_production",
          title: "Stage 2: Production Tools, Copyright & Studio Apprenticeship",
          description: "Master DAWs (Ableton/Logic Pro), acoustic engineering, CNC/bespoke furniture CAD, or independent D2C storefront economics.",
          duration: "1-3 years",
          requirements: ["DAW Mixing/Mastering OR Rhino/AutoCAD Furniture Prototyping", "IPRS / Royalty & Client Contract basics"],
          options: ["Film Score / Jingle Sound Designer", "Acoustic & Live Event Producer", "Bespoke Architectural Furniture Studio"],
          difficulty: "Hard",
          importance: "Critical",
          nextSteps: ["Collaborate with indie films/architects", "Launch commercial portfolio site"],
        },
      ];
    }

    if (
      goalLower.includes("law") ||
      goalLower.includes("advocate") ||
      goalLower.includes("judge") ||
      goalLower.includes("civil service") ||
      goalLower.includes("ias") ||
      goalLower.includes("upsc")
    ) {
      return [
        {
          id: "law_upsc_prep",
          title: "Stage 1: National Entrance & Constitutional Foundations",
          description: `Target premier Law Universities or UPSC foundation right from ${stage.replace(/_/g, " ")}.`,
          duration: "1-2 years",
          requirements: ["Daily newspaper + legal reasoning comprehension", "NCERT Polity, Economy, History (Class 6–12)"],
          exams: ["CLAT-UG", "AILET (NLU Delhi)", "CUET-UG", "UPSC CSE (After Graduation)"],
          options: ["NLSIU Bengaluru / NALSAR / NLU Delhi", "DU North Campus (Pol Sci / Eco / LL.B)", "BHU / JNU Humanities"],
          difficulty: "Hard",
          importance: "Critical",
          nextSteps: ["Take 15 full-length CLAT/CUET mocks", "Start concise current affairs notes"],
        },
        {
          id: "law_upsc_degree",
          title: "Stage 2: Degree, Internships & Competitive Mains Prep",
          description: "Complete BA/BBA LL.B or Honours graduation with High Court/Law Firm internships and structured Optional preparation.",
          duration: "3-5 years",
          requirements: ["Moot court memorials & legal research (SCC Online/Manupatra)", "Answer writing practice (UPSC GS + Optional)"],
          exams: ["AIBE (Bar Council)", "UPSC CSE Prelims + Mains", "State Judicial Services (PCS-J)"],
          options: ["Corporate M&A Law Firms (SAM/CAM/Khaitan)", "IAS / IPS / IFS Cadre", "Civil Judge / High Court Practice"],
          difficulty: "Very Hard",
          importance: "Critical",
          nextSteps: ["Publish legal journal article", "Complete 3+ judicial/firm internships"],
        },
      ];
    }

    if (
      goalLower.includes("pilot") ||
      goalLower.includes("aviation") ||
      goalLower.includes("aerospace") ||
      goalLower.includes("space") ||
      goalLower.includes("astro")
    ) {
      return [
        {
          id: "aero_stage_1",
          title: "Stage 1: Class 12th PCM + DGCA Medicals / JEE",
          description: "Physics & Mathematics in 12th are mandatory for Commercial Pilot License (CPL), Air Force AFCAT/NDA, and B.Tech Aerospace.",
          duration: "2 years",
          requirements: ["55%+ in Physics & Maths (Class 12th / NIOS On-Demand)", "DGCA Class 2 & Class 1 Medical Fitness (for Pilots)"],
          exams: ["DGCA CPL Exams (Navigation, Meteorology, Air Regs)", "JEE Main + Advanced (for IIST/IIT)", "NDA / AFCAT"],
          options: ["IGRUA Raebareli", "Indigo / Air India Cadet Pilot Program", "IIST Trivandrum (ISRO Pipeline) / IIT Bombay Aero"],
          difficulty: "Hard",
          importance: "Critical",
          nextSteps: ["Get DGCA Computer Number", "Clear Class 1 Medical early"],
        },
        {
          id: "aero_stage_2",
          title: "Stage 2: 200 Flying Hours / Propulsion & Avionics Research",
          description: "Complete 200-hr flight training + Multi-Engine Instrument Rating (MEIR) OR B.Tech/MS in Propulsion, CFD & Satellite Systems.",
          duration: "2-4 years",
          requirements: ["200 hrs solo/dual CPL + RTR(A) license", "OR MATLAB, ANSYS CFD, Orbital Mechanics & GNC Systems"],
          exams: ["DGCA Flying Checkride + Type Rating (A320/B737)", "GATE Aerospace (AE)", "GRE (For MIT/TU Delft MS)"],
          options: ["First Officer Commercial Airlines (₹18-45 LPA)", "ISRO / DRDO Scientist", "Skyroot / Agnikul / Airbus Propulsions"],
          difficulty: "Hard",
          importance: "Critical",
          nextSteps: ["Complete Type Rating / M.Tech Specialization"],
        },
      ];
    }

    if (
      goalLower.includes("finance") ||
      goalLower.includes("bank") ||
      goalLower.includes("account") ||
      goalLower.includes("commerce") ||
      goalLower.includes("mba") ||
      goalLower.includes("consult") ||
      goalLower.includes("manager")
    ) {
      return careerMappings.class_11_12_commerce_business;
    }

    if (
      goalLower.includes("design") ||
      goalLower.includes("art") ||
      goalLower.includes("media") ||
      goalLower.includes("film") ||
      goalLower.includes("architect")
    ) {
      return careerMappings.class_11_12_arts_creative;
    }

    // Domain-specific concrete track for Tech/Data/Product/Specialized targets
    return [
      {
        id: "foundations",
        title: `Stage 1: ${goal} Core Curriculum & Prerequisites`,
        description: `Build measurable academic foundations and quantitative literacy aligned to ${goal} from ${stage.replace(/_/g, " ")}.`,
        duration: "6-12 months",
        requirements: [
          `Master core prerequisites & tools required for ${goal}`,
          "Solve 150+ structured domain exercises and case studies",
          "Maintain strong academic CGPA / Board percentage for top college cutoffs",
        ],
        options: [
          "CBSE / ICSE / IB Relevant Stream + Mathematics",
          "CUET-UG / JEE / CAT / GATE Entrance Prep",
          "Foundational Industry Certification (Google / NPTEL / Coursera)",
        ],
        exams: ["CUET-UG", "JEE / NEET / CAT / CLAT (Track Specific)", "AP / SAT / IELTS (Global)"],
        nextSteps: ["Shortlist 6 target colleges under budget", "Start 1st real domain project"],
        difficulty: "Medium",
        importance: "Critical",
      },
      {
        id: "degree_specialization",
        title: `Stage 2: Target Degree, Exams & Practical Portfolio`,
        description: `Enter an accredited UG/PG institution or specialized program feeding directly into ${goal}.`,
        duration: "2-4 years",
        requirements: [
          "Complete 3+ real-world domain projects, internships, or lab research",
          "Build verified GitHub / Behance / Case-Study portfolio",
          "Clear domain benchmark exams & technical screening rounds",
        ],
        options: [
          "Tier-1 Public Universities (IIT / NIT / IIM / DU / BHU / AIIMS)",
          "Accredited Private & Global Universities (BITS / Manipal / MIT / NUS)",
          "Live Startup / Corporate Summer Internships",
        ],
        exams: ["GATE / CAT / GMAT / GRE", "Domain Professional Certifications"],
        nextSteps: ["Complete 8–12 week verified internship", "Mock technical & case interviews"],
        difficulty: "Hard",
        importance: "Critical",
      },
      {
        id: "career_launch",
        title: `Stage 3: Industry Entry & Package Progression in ${goal}`,
        description: "Convert campus placements, pre-placement offers (PPOs), and referrals into full-time high-growth roles.",
        duration: "6-12 months",
        requirements: [
          "Quantified internship impact metrics on ATS-ready 1-page resume",
          "20+ targeted applications via alumni & recruiter referrals",
          "Negotiation readiness using verified CTC benchmarks",
        ],
        options: [
          "Campus Placement Drives & PPO Conversions",
          "Global Remote / Off-Campus Product & Consulting Roles",
          "Fellowships / Funded Postgrad Research",
        ],
        nextSteps: ["Accept offer & build 1st-year specialization plan", "Mentor junior cohort"],
        difficulty: "Hard",
        importance: "High",
      },
    ];
  };

  useEffect(() => {
    if (currentStage && goal) {
      setIsLoading(true);
      setTimeout(() => {
        const path = generateCareerPath(currentStage, goal);
        setCareerPath(path);
        setIsLoading(false);
        onPathGenerated?.(path);
      }, 1000); // Slightly longer for better UX
    }
  }, [currentStage, goal]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Generating Your Personalized Career Map
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-center">
          Analyzing your profile: {currentStage.replace("_", " ")} → {goal}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
          <span>Creating personalized roadmap...</span>
        </div>
      </div>
    );
  }

  if (!careerPath.length) {
    return (
      <div className="text-center p-12 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Ready to Generate Your Career Map?
        </h3>
        <p className="text-gray-600 dark:text-gray-300">
          Complete your selections to generate a personalized career roadmap
        </p>
      </div>
    );
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "Hard":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
      case "Very Hard":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const getImportanceColor = (importance?: string) => {
    switch (importance) {
      case "Critical":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "High":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "Low":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 w-full overflow-x-hidden">
      <div className="text-center mb-3 sm:mb-5">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1.5">
          🗺️ Your Personalized Career Roadmap
        </h3>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-1.5">
          <span className="font-semibold text-blue-600 capitalize">
            {currentStage.replace(/_/g, " ")}
          </span>
          {" → "}
          <span className="font-semibold text-green-600">{goal}</span>
        </p>
        <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {careerPath.length} Step Process
          </span>
          <span className="flex items-center gap-1">
            <Target className="w-3.5 h-3.5" />
            Personalized for You
          </span>
        </div>
      </div>

      {/* Compact Clickable Stage Cards (2-3 column grid on tablet/desktop, zero empty space) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {careerPath.map((step, index) => {
          const isActive = activeStepIdx === index;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStepIdx(isActive ? null : index)}
              className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                isActive
                  ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-blue-500/30 shadow-md"
                  : "border-border bg-card hover:border-blue-400 hover:shadow-sm"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-xs text-blue-700 dark:text-blue-400">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white inline-flex items-center justify-center text-[11px]">
                      {index + 1}
                    </span>
                    Stage {index + 1}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    <Clock className="w-2.5 h-2.5 mr-1" />
                    {step.duration}
                  </Badge>
                </div>
                <div className="font-bold text-sm text-foreground leading-snug">{step.title}</div>
                <p className="text-xs text-muted-foreground line-clamp-2">{step.description}</p>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-border/60 text-[11px]">
                <span className="text-muted-foreground">
                  {step.exams?.length ? `${step.exams.length} Exams` : `${step.options?.length || 3} Options`}
                </span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {isActive ? "Showing Details Below ↑" : "Click to Expand →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Expanded Stage Deep-Dive + City & Max Fee Budget College Filter */}
      {(() => {
        const selectedSteps =
          activeStepIdx !== null && careerPath[activeStepIdx]
            ? [{ step: careerPath[activeStepIdx], index: activeStepIdx }]
            : careerPath.map((step, index) => ({ step, index }));
        return (
          <div className="space-y-4">
            {activeStepIdx !== null && (
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveStepIdx(null)}
                  className="text-xs h-7 gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Show All Stages Together
                </Button>
                <span className="text-[11px] text-muted-foreground">
                  Viewing Stage {activeStepIdx + 1} of {careerPath.length}
                </span>
              </div>
            )}

            {selectedSteps.map(({ step, index }) => (
              <Card key={step.id} className="border-l-4 border-blue-500 shadow-sm">
                <CardHeader className="p-3.5 sm:p-5 pb-2.5 sm:pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold text-blue-600 mb-0.5">
                        STAGE {index + 1} ROADMAP DETAILS
                      </div>
                      <CardTitle className="text-base sm:text-lg mb-1 text-foreground leading-snug">
                        {step.title}
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm leading-snug">
                        {step.description}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap sm:flex-col gap-1.5 shrink-0">
                      <Badge variant="outline" className="text-[11px] whitespace-nowrap">
                        <Clock className="w-3 h-3 mr-1" />
                        {step.duration}
                      </Badge>
                      {step.difficulty && (
                        <Badge className={`text-[11px] ${getDifficultyColor(step.difficulty)}`}>
                          {step.difficulty}
                        </Badge>
                      )}
                      {step.importance && (
                        <Badge className={`text-[11px] ${getImportanceColor(step.importance)}`}>
                          {step.importance}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-3.5 sm:p-5 pt-0 space-y-3.5 sm:space-y-4">
                  {/* Requirements */}
                  {step.requirements && step.requirements.length > 0 && (
                    <div>
                      <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        What to Study &amp; Key Prerequisites:
                      </h5>
                      <ul className="text-xs sm:text-sm space-y-1.5">
                        {step.requirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                            <span className="text-muted-foreground">{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Options */}
                  {step.options && step.options.length > 0 && (
                    <div>
                      <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4 text-purple-600" />
                        Recommended Courses &amp; Institutions:
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {step.options.map((option, i) => (
                          <Badge key={i} variant="secondary" className="text-xs px-2.5 py-1">
                            {option}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exams */}
                  {step.exams && step.exams.length > 0 && (
                    <div>
                      <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <Award className="w-4 h-4 text-yellow-600" />
                        Target Exams:
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {step.exams.map((exam, i) => (
                          <Badge key={i} variant="destructive" className="text-xs">
                            <Award className="w-3 h-3 mr-1" />
                            {exam}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Resources */}
                  {step.resources && step.resources.length > 0 && (
                    <div>
                      <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        Learning Resources:
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {step.resources.map((resource, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg text-xs">
                            {resource.type === "video" && <PlayCircle className="w-4 h-4 text-red-600 shrink-0" />}
                            {resource.type === "link" && <ExternalLink className="w-4 h-4 text-blue-600 shrink-0" />}
                            {resource.type === "course" && <BookOpen className="w-4 h-4 text-green-600 shrink-0" />}
                            <span>{resource.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Next Steps Preview */}
                  {step.nextSteps && step.nextSteps.length > 0 && (
                    <div className="pt-3 border-t">
                      <h5 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                        <ArrowRight className="w-4 h-4 text-blue-600" />
                        Immediate Next Steps:
                      </h5>
                      <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                        {step.nextSteps.slice(0, 3).map((next, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                            <span>{next}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Preferred City & Fee Budget Matching Colleges Box */}
            <Card className="border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/15">
              <CardContent className="p-3.5 sm:p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                    <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                    Find Colleges &amp; Schools for This Stage Within Your Budget
                  </div>
                  <Badge variant="outline" className="text-[11px]">
                    Max Tuition: ₹{maxBudgetINR >= 100000 ? `${(maxBudgetINR / 100000).toFixed(1)}L` : `${(maxBudgetINR / 1000).toFixed(0)}K`}/yr
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">Country</label>
                    <select
                      value={preferredCountry}
                      onChange={(e) => {
                        setPreferredCountry(e.target.value);
                        setPreferredCity("all");
                      }}
                      className="w-full h-8 px-2.5 border rounded-md bg-background text-xs"
                    >
                      <option value="all">All Countries</option>
                      {availableCountries.map((c) => (
                        <option key={c.country} value={c.country}>
                          {c.country} ({c.count})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">Preferred City</label>
                    <select
                      value={preferredCity}
                      onChange={(e) => setPreferredCity(e.target.value)}
                      className="w-full h-8 px-2.5 border rounded-md bg-background text-xs"
                    >
                      <option value="all">Any City</option>
                      {cityChoices.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground flex justify-between mb-1">
                      <span>Annual Fee Slider</span>
                      <span className="font-bold text-blue-600">
                        ₹{maxBudgetINR >= 100000 ? `${(maxBudgetINR / 100000).toFixed(1)}L` : `${(maxBudgetINR / 1000).toFixed(0)}K`}
                      </span>
                    </label>
                    <input
                      type="range"
                      min={50000}
                      max={5000000}
                      step={50000}
                      value={maxBudgetINR}
                      onChange={(e) => setMaxBudgetINR(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>

                {budgetMatchingInstitutes.length === 0 ? (
                  <p className="text-center py-2 text-muted-foreground">
                    No matching institutes in this city &amp; budget range yet. Increase budget slider or choose "Any City".
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {budgetMatchingInstitutes.map((inst) => (
                      <div
                        key={inst.id}
                        onClick={() => navigate(`/institute/${inst.id}`)}
                        className="p-2.5 rounded-lg border bg-card hover:border-blue-500 cursor-pointer transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-foreground truncate">{inst.name}</div>
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-blue-500 shrink-0" />
                            <span className="truncate">{inst.location.city}, {inst.location.country || "India"}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-blue-600 text-[11px]">
                            ₹{inst.feeStructure.tuitionPerYear.toLocaleString("en-IN")}/yr
                          </div>
                          {inst.type !== "school" && (
                            <div className="text-[10px] text-emerald-600">
                              Avg: {formatPackageLPA(inst.placement.averagePackageLPA)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 justify-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          size="sm"
          onClick={() => navigate("/institutes")}
          className="gap-1.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
        >
          <Building className="w-4 h-4" />
          Explore All Institutes
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate("/compare")}
          className="gap-1.5"
        >
          <Target className="w-4 h-4" />
          Compare Colleges
        </Button>
      </div>

      {/* Success Tips */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-green-200 dark:border-green-800">
        <h4 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" />
          Success Tips for Your Journey
        </h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Stay consistent with daily learning
              </span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Build a strong professional network
              </span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Create practical projects and portfolio
              </span>
            </p>
          </div>
          <div className="space-y-2">
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Seek mentorship and guidance
              </span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Stay updated with industry trends
              </span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <span className="text-gray-700 dark:text-gray-300">
                Track progress and celebrate milestones
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
