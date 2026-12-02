import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useDataStore } from "../lib/data-service";
import {
  CAREER_GOAL_CATEGORIES,
  EXTENDED_CAREER_GOALS_900,
  type CareerGoalOption,
} from "../lib/career-goals-900";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  ArrowRight,
  BookOpen,
  Target,
  Users,
  TrendingUp,
  Clock,
  DollarSign,
  Star,
  Award,
  Briefcase,
  User,
  GraduationCap,
  Search,
  X,
} from "lucide-react";
import AdvancedCareerMapping from "../components/AdvancedCareerMapping";
import DynamicCareerMap from "../components/DynamicCareerMap";
import {
  loadActiveStudentProfile,
  saveStudentProfile,
  setPendingGoalSaveDraft,
} from "../lib/student-account";
import { CheckCircle2, BookmarkCheck } from "lucide-react";

type Step =
  | "goal"
  | "stage"
  | "stream"
  | "course"
  | "personalization"
  | "results";

interface SelectedOptions {
  goal: string;
  stage: string;
  stream: string;
  course: string;
}

interface PersonalDetails {
  name: string;
  currentSkills: string[];
  experienceLevel: string;
  internshipType: string;
  interests: string[];
  careerAspirations: string;
  timeCommitment: string;
  preferredLocation: string;
}

// Popular flagship career goals + 900+ extended pathways
const flagshipCareerGoals: CareerGoalOption[] = [
  {
    id: "doctor",
    title: "Doctor / Medical Professional",
    description: "Healthcare, surgery, research, medical practice",
    icon: "🩺",
    category: "Medical & Healthcare",
    trending: true,
    avgSalary: "₹8-50 LPA",
    duration: "5.5-8 years",
    difficulty: "High",
    demand: "Very High",
    baseGoalId: "doctor",
  },
  {
    id: "engineer",
    title: "Engineer / Technology Expert",
    description: "Software, mechanical, electrical, civil engineering",
    icon: "⚙️",
    category: "Engineering & Software",
    trending: true,
    avgSalary: "₹5-80 LPA",
    duration: "4-6 years",
    difficulty: "Medium-High",
    demand: "Very High",
    baseGoalId: "engineer",
  },
  {
    id: "ias_civil_services",
    title: "IAS / Civil Services",
    description: "Government administration, policy making, public service",
    icon: "🏛️",
    category: "Govt, Civil Services & Defense",
    trending: false,
    avgSalary: "₹56K-2.5L/month",
    duration: "3-5 years prep",
    difficulty: "Very High",
    demand: "High",
    baseGoalId: "ias_civil_services",
  },
  {
    id: "entrepreneur",
    title: "Entrepreneur / Business Owner",
    description: "Startup, business management, innovation",
    icon: "🚀",
    category: "Management & Business",
    trending: true,
    avgSalary: "Variable (₹5L-50Cr+)",
    duration: "2-10 years",
    difficulty: "High",
    demand: "High",
    baseGoalId: "entrepreneur",
  },
  {
    id: "researcher_scientist",
    title: "Researcher / Scientist",
    description: "Scientific research, R&D, academic career",
    icon: "🔬",
    category: "Science & Space Research",
    trending: true,
    avgSalary: "₹6-40 LPA",
    duration: "6-12 years",
    difficulty: "High",
    demand: "Medium-High",
    baseGoalId: "researcher_scientist",
  },
  {
    id: "teacher_professor",
    title: "Teacher / Professor",
    description: "Education, academic training, knowledge sharing",
    icon: "👨‍🏫",
    category: "Education & EdTech",
    trending: false,
    avgSalary: "₹3-25 LPA",
    duration: "4-8 years",
    difficulty: "Medium",
    demand: "Medium",
    baseGoalId: "teacher_professor",
  },
  {
    id: "lawyer",
    title: "Lawyer / Legal Expert",
    description: "Law practice, legal consulting, judiciary",
    icon: "⚖️",
    category: "Law, Policy & Diplomacy",
    trending: false,
    avgSalary: "₹4-50 LPA",
    duration: "5-7 years",
    difficulty: "High",
    demand: "Medium-High",
    baseGoalId: "lawyer",
  },
  {
    id: "data_scientist",
    title: "Data Scientist / AI Expert",
    description: "Machine learning, data analysis, artificial intelligence",
    icon: "📊",
    category: "AI, Data & Cyber Cloud",
    trending: true,
    avgSalary: "₹8-60 LPA",
    duration: "3-5 years",
    difficulty: "High",
    demand: "Very High",
    baseGoalId: "data_scientist",
  },
  {
    id: "finance_banker",
    title: "Finance Expert / Banker",
    description:
      "Investment banking, financial analysis, chartered accountancy",
    icon: "💰",
    category: "Finance, Tax & Banking",
    trending: true,
    avgSalary: "₹6-80 LPA",
    duration: "3-6 years",
    difficulty: "Medium-High",
    demand: "High",
    baseGoalId: "chartered_accountant",
  },
  {
    id: "artist_creative",
    title: "Artist / Creative Professional",
    description: "Design, content creation, entertainment, media",
    icon: "🎨",
    category: "Design, Media & Architecture",
    trending: true,
    avgSalary: "₹3-50 LPA",
    duration: "2-6 years",
    difficulty: "Medium",
    demand: "Medium-High",
    baseGoalId: "ux_product_designer",
  },
  {
    id: "pilot_aviation",
    title: "Pilot / Aviation Expert",
    description: "Commercial pilot, air force, aviation management",
    icon: "✈️",
    category: "Aviation, Maritime & Hospitality",
    trending: false,
    avgSalary: "₹15-80 LPA",
    duration: "2-4 years",
    difficulty: "High",
    demand: "Medium",
    baseGoalId: "pilot_aviation",
  },
  {
    id: "chef_culinary",
    title: "Chef / Culinary Expert",
    description: "Food industry, hotel management, culinary arts",
    icon: "👨‍🍳",
    category: "Aviation, Maritime & Hospitality",
    trending: false,
    avgSalary: "₹3-30 LPA",
    duration: "2-5 years",
    difficulty: "Medium",
    demand: "Medium",
    baseGoalId: "pilot_aviation",
  },
  {
    id: "cybersecurity_architect",
    title: "Cybersecurity & Cloud Expert",
    description: "Ethical hacking, cloud security, DevSecOps",
    icon: "🛡️",
    category: "AI, Data & Cyber Cloud",
    trending: true,
    avgSalary: "₹9-55 LPA",
    duration: "3-5 years",
    difficulty: "High",
    demand: "Very High",
    baseGoalId: "data_scientist",
  },
  {
    id: "defense_officer",
    title: "Defense & Police Officer (NDA/IPS)",
    description: "Indian Army, Navy, Air Force, CAPF, State Police",
    icon: "🎖️",
    category: "Govt, Civil Services & Defense",
    trending: true,
    avgSalary: "₹7-28 LPA",
    duration: "3-5 years",
    difficulty: "Very High",
    demand: "High",
    baseGoalId: "ias_civil_services",
  },
  {
    id: "chartered_accountant",
    title: "Chartered Accountant (CA) / CPA",
    description: "Auditing, corporate tax, advisory & compliance",
    icon: "🧾",
    category: "Finance, Tax & Banking",
    trending: false,
    avgSalary: "₹8-60 LPA",
    duration: "4.5-6 years",
    difficulty: "Very High",
    demand: "High",
    baseGoalId: "chartered_accountant",
  },
  {
    id: "ux_product_designer",
    title: "UI/UX & Product Designer",
    description: "Figma product systems, B.Des, HCI research",
    icon: "🎯",
    category: "Design, Media & Architecture",
    trending: true,
    avgSalary: "₹7-40 LPA",
    duration: "3-4 years",
    difficulty: "Medium",
    demand: "Very High",
    baseGoalId: "ux_product_designer",
  },
  {
    id: "digital_marketing_media",
    title: "Digital Marketing & Growth Strategist",
    description: "SEO, performance ads, brand analytics & PR",
    icon: "📱",
    category: "Management & Business",
    trending: true,
    avgSalary: "₹5-35 LPA",
    duration: "1-3 years",
    difficulty: "Medium",
    demand: "High",
    baseGoalId: "entrepreneur",
  },
  {
    id: "biotech_pharma",
    title: "Biotechnology & Pharma Scientist",
    description: "Genomics, clinical R&D, drug development",
    icon: "🧬",
    category: "Science & Space Research",
    trending: false,
    avgSalary: "₹6-32 LPA",
    duration: "4-7 years",
    difficulty: "High",
    demand: "High",
    baseGoalId: "researcher_scientist",
  },
];

const careerGoals: CareerGoalOption[] = [
  ...flagshipCareerGoals,
  ...EXTENDED_CAREER_GOALS_900,
];

const experienceLevels = [
  {
    id: "beginner",
    label: "Complete Beginner",
    description: "No prior experience",
  },
  {
    id: "some_knowledge",
    label: "Some Knowledge",
    description: "Basic understanding",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    description: "1-2 years experience",
  },
  {
    id: "experienced",
    label: "Experienced",
    description: "3+ years experience",
  },
];

const internshipTypes = [
  {
    id: "none",
    label: "No Internship Yet",
    description: "Looking for first opportunity",
  },
  {
    id: "college",
    label: "College Internship",
    description: "Academic requirement",
  },
  {
    id: "industry",
    label: "Industry Internship",
    description: "Professional experience",
  },
  {
    id: "research",
    label: "Research Internship",
    description: "Academic/scientific research",
  },
  {
    id: "startup",
    label: "Startup Internship",
    description: "Early-stage company",
  },
  {
    id: "corporate",
    label: "Corporate Internship",
    description: "Large company",
  },
];

const timeCommitments = [
  {
    id: "part_time",
    label: "Part-time (10-20 hrs/week)",
    description: "Flexible learning",
  },
  {
    id: "full_time",
    label: "Full-time (40+ hrs/week)",
    description: "Intensive learning",
  },
  {
    id: "weekend",
    label: "Weekends Only",
    description: "Working professional",
  },
  {
    id: "flexible",
    label: "Flexible Schedule",
    description: "As per availability",
  },
];

export default function CareerByGoal() {
  const {
    careerMapData,
    isLoading: dataIsLoading,
    currentLanguage,
    getText,
    generateCareerPath,
    getEducationStages,
    getStreamsByStage,
    getCoursesByStream,
    getCareerSwitchPaths,
    getCareerNotes,
    getYouTubeLectures,
  } = useDataStore();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentStep, _setCurrentStep] = useState<Step>("goal");
  const setCurrentStep = (next: Step) => {
    _setCurrentStep(next);
    setSearchParams(next === "goal" ? {} : { step: next });
  };
  const [goalSearch, setGoalSearch] = useState("");
  const [goalCategory, setGoalCategory] = useState("All Categories");
  const [visibleGoalsCount, setVisibleGoalsCount] = useState(24);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({
    goal: "",
    stage: "",
    stream: "",
    course: "",
  });

  useEffect(() => {
    const validSteps: Step[] = ["goal", "stage", "stream", "course", "personalization", "results"];
    const stepParam = searchParams.get("step") as Step | null;
    if (!stepParam || !validSteps.includes(stepParam)) {
      if (currentStep !== "goal") _setCurrentStep("goal");
      return;
    }
    if (stepParam !== "goal" && !selectedOptions.goal) {
      setSearchParams({}, { replace: true });
      _setCurrentStep("goal");
      return;
    }
    if (stepParam !== currentStep) {
      _setCurrentStep(stepParam);
    }
  }, [searchParams, selectedOptions.goal]);
  const [personalDetails, setPersonalDetails] = useState<PersonalDetails>({
    name: "",
    currentSkills: [],
    experienceLevel: "",
    internshipType: "",
    interests: [],
    careerAspirations: "",
    timeCommitment: "",
    preferredLocation: "",
  });
  const [careerPaths, setCareerPaths] = useState<any[]>([]);
  const [careerSwitchPaths, setCareerSwitchPaths] = useState<any[]>([]);
  const [showAdvancedMapping, setShowAdvancedMapping] = useState(false);
  const [showAdvancedCareerModal, setShowAdvancedCareerModal] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [goalSavedStatus, setGoalSavedStatus] = useState<"idle" | "saved" | "dismissed">("idle");

  useEffect(() => {
    const onAccountSaved = () => {
      const active = loadActiveStudentProfile();
      if (active?.careerGoalStatus && active.careerGoalStatus.professionId === selectedOptions.goal) {
        setGoalSavedStatus("saved");
      }
    };
    window.addEventListener("student-account-updated", onAccountSaved);
    return () => window.removeEventListener("student-account-updated", onAccountSaved);
  }, [selectedOptions.goal]);

  const filteredGoalOptions = useMemo(() => {
    const q = goalSearch.trim().toLowerCase();
    return careerGoals.filter((g) => {
      const catOk = goalCategory === "All Categories" || g.category === goalCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [goalSearch, goalCategory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  // Show loading screen if data is still loading
  if (dataIsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Loading Career Map Data...
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Please wait while we prepare your career guidance
          </p>
        </div>
      </div>
    );
  }
  
  // Show error if data failed to load
  if (!careerMapData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Data Loading Failed
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Unable to load Career Map data. Please refresh the page or check your internet connection.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  const educationStages = getEducationStages();

  const mapStageToProfileLevel = (stageId: string): string => {
    const s = (stageId || "").toLowerCase();
    if (s.includes("8") || s.includes("9")) return "Class 8th–9th (Foundation)";
    if (s.includes("10")) return "Class 10 Passed (Matriculation)";
    if (s.includes("11")) return "Class 11th (Stream Selected)";
    if (s.includes("12")) return "Class 12th Passed (Intermediate)";
    if (s === "ug" || s.includes("undergrad")) return "Undergraduate Student";
    if (s === "pg" || s.includes("postgrad")) return "Postgraduate Student";
    if (s.includes("iti") || s.includes("poly")) return "ITI / Polytechnic";
    if (s.includes("phd")) return "PhD / Research";
    if (s.includes("work")) return "Working Professional";
    return educationStages.find((st) => st.id === stageId)?.label || stageId;
  };

  const mapStreamToProfileStream = (streamStr: string, goalId: string): string => {
    const combined = `${streamStr} ${goalId}`.toLowerCase();
    if (combined.includes("med") || combined.includes("doctor") || combined.includes("bio")) return "Medical / Healthcare";
    if (combined.includes("law") || combined.includes("ias") || combined.includes("civil")) return "Law / Civil Services";
    if (combined.includes("comm") || combined.includes("fin") || combined.includes("bba") || combined.includes("mba") || combined.includes("entre")) return "Commerce / Management";
    if (combined.includes("art") || combined.includes("design") || combined.includes("teach")) return "Arts / Humanities";
    if (combined.includes("iti") || combined.includes("voc")) return "Polytechnic / Vocational";
    return "Engineering / Technology";
  };

  const handleSaveStatusToAccount = async () => {
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);
    const stageName = mapStageToProfileLevel(selectedOptions.stage);
    const profStream = mapStreamToProfileStream(selectedOptions.stream || selectedOptions.course, selectedOptions.goal);
    const draft = {
      name: personalDetails.name.trim() || undefined,
      educationLevel: stageName,
      stream: profStream,
      targetProfessions: selectedGoal ? [selectedGoal.title] : [],
      careerGoalStatus: {
        professionId: selectedOptions.goal,
        professionName: selectedGoal?.title || selectedOptions.goal,
        stageId: selectedOptions.stage,
        stageName,
        streamOrCourse: selectedOptions.course || selectedOptions.stream || profStream,
        updatedAt: new Date().toISOString(),
      },
    };

    const active = loadActiveStudentProfile();
    if (active) {
      const mergedTargets = Array.from(
        new Set([...(active.targetProfessions || []), ...(draft.targetProfessions || [])].filter(Boolean))
      );
      await saveStudentProfile({
        ...active,
        name: active.name || draft.name || "",
        educationLevel: draft.educationLevel,
        stream: draft.stream,
        targetProfessions: mergedTargets,
        careerGoalStatus: draft.careerGoalStatus,
      });
      setGoalSavedStatus("saved");
    } else {
      setPendingGoalSaveDraft(draft);
      window.dispatchEvent(new CustomEvent("open-student-account-modal"));
    }
  };

  const handleGoalSelect = (goalId: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      goal: goalId,
      stage: "",
      stream: "",
      course: "",
    }));
    setCurrentStep("stage");
  };

  const handleStageSelect = (stageId: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      stage: stageId,
      stream: "",
      course: "",
    }));
    
    console.log(`[CareerByGoal] Stage selected: ${stageId}`);
    
    // CRITICAL FIX: Implement correct flow based on education level
    if (stageId === "class_10_below") {
      // For 10th or below → Skip everything, go directly to personalization then results
      console.log("[CareerByGoal] ✅ 10th below → Skipping to personalization");
      setCurrentStep("personalization");
    } else if (stageId === "class_11_12") {
      // For 11-12 → Ask stream only, then results
      console.log("[CareerByGoal] ✅ 11-12 → Going to stream selection");
      setCurrentStep("stream");
    } else if (stageId === "undergraduate" || stageId === "postgraduate") {
      // For UG/PG → Ask stream first, then course
      console.log("[CareerByGoal] ✅ UG/PG → Going to stream selection");
      setCurrentStep("stream");
    } else if (stageId === "working_professional") {
      // For working → Ask domain/field
      console.log("[CareerByGoal] ✅ Working Professional → Going to stream selection");
      setCurrentStep("stream");
    } else {
      // Default: go to stream
      setCurrentStep("stream");
    }
  };

  const handleStreamSelect = (stream: string) => {
    setSelectedOptions((prev) => ({ ...prev, stream, course: "" }));

    console.log(`[CareerByGoal] Stream selected: ${stream} for stage: ${selectedOptions.stage}`);
    
    // Validate stream for specific careers (CRITICAL FIX for Doctor → PCM bug)
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);
    if (selectedGoal) {
      const isValidCombination = validateStreamForGoal(selectedGoal.id, stream);
      if (!isValidCombination) {
        alert(
          `⚠️ Warning: Invalid Stream Selection!\n\n` +
          `"${stream}" is NOT suitable for "${selectedGoal.title}".\n\n` +
          `Please choose the correct stream or reconsider your career goal.\n\n` +
          `Hint: ${getStreamHintForGoal(selectedGoal.id)}`
        );
      }
    }
    
    const stage = selectedOptions.stage;
    
    if (stage === "class_11_12") {
      // For 11-12 → Go directly to personalization after stream
      console.log("[CareerByGoal] ✅ 11-12 stream selected → Going to personalization");
      setCurrentStep("personalization");
    } else if (stage === "working_professional") {
      // For working → Go to personalization
      console.log("[CareerByGoal] ✅ Working professional stream selected → Going to personalization");
      setCurrentStep("personalization");
    } else {
      // For UG/PG → Ask for course
      console.log("[CareerByGoal] ✅ UG/PG stream selected → Going to course selection");
      setCurrentStep("course");
    }
  };
  
  // Helper function to validate stream for career goal
  const validateStreamForGoal = (goalId: string, stream: string): boolean => {
    const goalObj = careerGoals.find((g) => g.id === goalId);
    const effectiveId = goalObj?.baseGoalId || goalId;
    const validations: Record<string, string[]> = {
      doctor: ["PCB", "Science (PCB)", "Biology"],
      engineer: ["PCM", "Science (PCM)", "Mathematics"],
      data_scientist: ["PCM", "Science (PCM)", "Mathematics", "Engineering"],
      researcher_scientist: ["PCM", "PCB", "Science"],
      lawyer: ["Arts", "Humanities"],
      finance_banker: ["Commerce", "PCM"],
      chartered_accountant: ["Commerce", "PCM"],
    };

    const validStreams = validations[effectiveId];
    if (!validStreams) return true; // No specific requirement

    return validStreams.some((valid) =>
      stream.toLowerCase().includes(valid.toLowerCase())
    );
  };

  // Helper function to provide hints for correct stream
  const getStreamHintForGoal = (goalId: string): string => {
    const goalObj = careerGoals.find((g) => g.id === goalId);
    const effectiveId = goalObj?.baseGoalId || goalId;
    const hints: Record<string, string> = {
      doctor: "You MUST choose Science (PCB) - Biology is mandatory for medical careers!",
      engineer: "You MUST choose Science (PCM) - Mathematics is mandatory for engineering!",
      data_scientist: "Choose Science (PCM) or Engineering for best preparation.",
      lawyer: "Arts/Humanities stream is ideal for law careers.",
      finance_banker: "Commerce or Science (PCM) are best suited.",
      chartered_accountant: "Commerce or Science (PCM) are best suited.",
    };

    return hints[effectiveId] || "Please choose an appropriate stream for your career goal.";
  };

  const handleCourseSelect = (course: string) => {
    setSelectedOptions((prev) => ({ ...prev, course }));
    setCurrentStep("personalization");
  };

  const addSkill = () => {
    if (
      skillInput.trim() &&
      !personalDetails.currentSkills.includes(skillInput.trim())
    ) {
      setPersonalDetails((prev) => ({
        ...prev,
        currentSkills: [...prev.currentSkills, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setPersonalDetails((prev) => ({
      ...prev,
      currentSkills: prev.currentSkills.filter((s) => s !== skill),
    }));
  };

  const addInterest = () => {
    if (
      interestInput.trim() &&
      !personalDetails.interests.includes(interestInput.trim())
    ) {
      setPersonalDetails((prev) => ({
        ...prev,
        interests: [...prev.interests, interestInput.trim()],
      }));
      setInterestInput("");
    }
  };

  const removeInterest = (interest: string) => {
    setPersonalDetails((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== interest),
    }));
  };

  const generateResults = () => {
    // Generate career paths based on all selections and personal details
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);
    const goal =
      selectedGoal?.title || selectedOptions.course || selectedOptions.stream;

    const paths = generateCareerPath(selectedOptions.stage, goal);
    setCareerPaths(paths);

    // For working professionals, show career switch paths
    if (selectedOptions.stage === "working_professional") {
      const switchPaths = getCareerSwitchPaths(selectedOptions.stream, goal);
      setCareerSwitchPaths(switchPaths);
    }

    setCurrentStep("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFlow = () => {
    setCurrentStep("goal");
    setSelectedOptions({ goal: "", stage: "", stream: "", course: "" });
    setPersonalDetails({
      name: "",
      currentSkills: [],
      experienceLevel: "",
      internshipType: "",
      interests: [],
      careerAspirations: "",
      timeCommitment: "",
      preferredLocation: "",
    });
    setCareerPaths([]);
    setCareerSwitchPaths([]);
    setShowAdvancedMapping(false);
  };

  const StepIndicator = () => {
    // CRITICAL FIX: Dynamically determine which steps to show based on education level
    const getVisibleSteps = (): Step[] => {
      if (selectedOptions.stage === "class_10_below") {
        // Only goal → stage → personalization → results
        return ["goal", "stage", "personalization", "results"];
      } else if (selectedOptions.stage === "class_11_12") {
        // goal → stage → stream → personalization → results
        return ["goal", "stage", "stream", "personalization", "results"];
      } else if (selectedOptions.stage === "working_professional") {
        // goal → stage → stream → personalization → results
        return ["goal", "stage", "stream", "personalization", "results"];
      } else if (selectedOptions.stage === "undergraduate" || selectedOptions.stage === "postgraduate") {
        // Full flow for UG/PG
        return ["goal", "stage", "stream", "course", "personalization", "results"];
      } else {
        // Default: show all steps
        return ["goal", "stage", "stream", "course", "personalization", "results"];
      }
    };
    
    const visibleSteps = getVisibleSteps();
    const currentIndex = visibleSteps.indexOf(currentStep);

    return (
      <div className="flex items-center justify-center mb-3 sm:mb-5 gap-1 sm:gap-2 overflow-x-auto pt-3 pb-2 px-2">
        {visibleSteps.map((step, index) => {
          const isActive = currentStep === step;
          const isCompleted = currentIndex > index;
          const canClick = isCompleted || index <= currentIndex + 1;

          const stepNames = {
            goal: "Goal",
            stage: "Level",
            stream: "Stream",
            course: "Course",
            personalization: "Details",
            results: "Roadmap",
          };

          return (
            <React.Fragment key={step}>
              <div
                className={`flex flex-col items-center select-none shrink-0 ${
                  canClick ? "cursor-pointer group" : "cursor-not-allowed opacity-60"
                }`}
                onClick={() => {
                  if (canClick) {
                    setCurrentStep(step);
                  }
                }}
                title={canClick ? `Go to step: ${stepNames[step]}` : "Complete previous steps first"}
              >
                <div
                  className={`
                    w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-semibold text-xs sm:text-sm transition-all
                    ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-400"
                        : isCompleted
                          ? "bg-green-600 text-white group-hover:scale-105"
                          : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300 group-hover:bg-gray-300"
                    }
                  `}
                >
                  {isCompleted ? "✓" : index + 1}
                </div>
                <span className={`text-[10px] sm:text-xs mt-1 transition-colors ${
                  isActive
                    ? "font-semibold text-blue-600 dark:text-blue-400"
                    : isCompleted
                      ? "text-gray-700 dark:text-gray-300 group-hover:text-blue-600"
                      : "text-gray-500 dark:text-gray-400"
                }`}>
                  {stepNames[step]}
                </span>
              </div>
              {index < visibleSteps.length - 1 && (
                <ArrowRight className={`w-3 h-3 sm:w-4 sm:h-4 mt-1 shrink-0 ${
                  isCompleted ? "text-green-600" : "text-gray-400"
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderGoalSelection = () => (
    <div className="space-y-4 sm:space-y-5">
      <div className="text-center">
        <h2 className="text-lg sm:text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">
          What's your career goal?
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          Search or browse {careerGoals.length}+ careers to generate your step-by-step roadmap
        </p>
      </div>

      {/* Search + Category Picker for 900+ Careers */}
      <div className="space-y-2.5">
        <div className="relative max-w-xl mx-auto">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={goalSearch}
            onChange={(e) => {
              setGoalSearch(e.target.value);
              setVisibleGoalsCount(24);
            }}
            placeholder={`Search ${careerGoals.length}+ careers (e.g. Cardiologist, Drone Pilot, IAS, Quant, VLSI)...`}
            className="pl-9 pr-9 h-9 text-xs sm:text-sm"
          />
          {goalSearch && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                setGoalSearch("");
                setVisibleGoalsCount(24);
                e.currentTarget.parentElement?.querySelector("input")?.focus();
              }}
              aria-label="Clear career goal search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CAREER_GOAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setGoalCategory(cat);
                setVisibleGoalsCount(24);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                goalCategory === cat
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground border-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="text-[11px] text-muted-foreground flex items-center justify-between">
        <span>
          Showing {Math.min(visibleGoalsCount, filteredGoalOptions.length)} of{" "}
          <strong>{filteredGoalOptions.length}</strong> career goals
        </span>
        {(goalSearch || goalCategory !== "All Categories") && (
          <button
            type="button"
            onClick={() => {
              setGoalSearch("");
              setGoalCategory("All Categories");
              setVisibleGoalsCount(24);
            }}
            className="text-blue-600 hover:underline font-medium"
          >
            Reset filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4">
        {filteredGoalOptions.slice(0, visibleGoalsCount).map((goal) => (
          <Card
            key={goal.id}
            className="career-option-card cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-blue-500 group relative flex flex-col justify-between"
            onClick={() => handleGoalSelect(goal.id)}
          >
            <CardContent className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
              <div className="text-center">
                {goal.trending && (
                  <Badge className="hidden sm:inline-flex absolute top-2 right-2 text-[10px] bg-red-500 px-1.5 py-0">
                    🔥 Hot
                  </Badge>
                )}

                <div className="text-2xl sm:text-4xl mb-1.5 sm:mb-3">{goal.icon}</div>
                <h3 className="font-bold text-xs sm:text-base mb-1 text-gray-900 dark:text-gray-100 leading-snug line-clamp-2">
                  {goal.title}
                </h3>
                <p className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-300 mb-2 sm:mb-3 line-clamp-2">
                  {goal.description}
                </p>

                <div className="space-y-1 text-[10px] sm:text-xs border-t pt-1.5 sm:pt-2">
                  <div className="flex justify-between gap-1">
                    <span className="text-gray-500 dark:text-gray-400">Pkg:</span>
                    <span className="font-semibold text-green-600 truncate">{goal.avgSalary}</span>
                  </div>
                  <div className="flex justify-between gap-1">
                    <span className="text-gray-500 dark:text-gray-400">Time:</span>
                    <span className="font-medium text-blue-600 truncate">{goal.duration}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredGoalOptions.length > visibleGoalsCount && (
        <div className="flex justify-center pt-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setVisibleGoalsCount((c) => c + 36)}
            className="text-xs px-5"
          >
            Load More Goals ({filteredGoalOptions.length - visibleGoalsCount} more)
          </Button>
        </div>
      )}
    </div>
  );

  const renderStageSelection = () => {
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="text-center">
          <h2 className="text-lg sm:text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">
            What's your current education level?
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            Goal:{" "}
            <span className="font-semibold text-blue-600">
              {selectedGoal?.title}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {educationStages.map((stage) => (
            <Card
              key={stage.id}
              className="career-option-card cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-blue-500 group"
              onClick={() => handleStageSelect(stage.id)}
            >
              <CardContent className="p-3 sm:p-5 text-center">
                <div className="mb-2 sm:mb-3">
                  <GraduationCap className="w-7 h-7 sm:w-10 sm:h-10 mx-auto text-blue-600 group-hover:text-blue-700" />
                </div>
                <h3 className="font-bold text-xs sm:text-base mb-1 text-gray-900 dark:text-gray-100 leading-snug">
                  {stage.label}
                </h3>
                <p className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                  {stage.id === "class_10_below" && "Foundation planning"}
                  {stage.id === "class_11_12" && "Stream guidance"}
                  {stage.id === "undergraduate" && "Degree & specialization"}
                  {stage.id === "postgraduate" && "Master's & R&D"}
                  {stage.id === "phd" && "Research & academic"}
                  {stage.id === "working_professional" && "Career switch & upskilling"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => setCurrentStep("goal")} className="text-xs gap-1">
            ← Back to Goals
          </Button>
          {selectedOptions.stage && (
            <Button
              size="sm"
              onClick={() => {
                if (selectedOptions.stage === "class_10_below") {
                  setCurrentStep("personalization");
                } else {
                  setCurrentStep("stream");
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1"
            >
              Next Step →
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderStreamSelection = () => {
    const streams = getStreamsByStage(selectedOptions.stage);
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="text-center">
          <h2 className="text-lg sm:text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">
            {selectedOptions.stage === "working_professional"
              ? "Your current industry / domain?"
              : "Choose your stream / field"}
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            Goal: <span className="font-semibold text-blue-600">{selectedGoal?.title}</span> | Stage:{" "}
            <span className="font-semibold text-green-600">{selectedOptions.stage.replace("_", " ")}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {streams.map((stream) => (
            <Card
              key={stream}
              className="career-option-card cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-blue-500 group"
              onClick={() => handleStreamSelect(stream)}
            >
              <CardContent className="p-3 sm:p-5 text-center">
                <div className="mb-2">
                  <Target className="w-7 h-7 sm:w-10 sm:h-10 mx-auto text-green-600 group-hover:text-green-700" />
                </div>
                <h3 className="font-semibold text-xs sm:text-base text-gray-900 dark:text-gray-100 leading-snug">
                  {stream}
                </h3>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => setCurrentStep("stage")} className="text-xs gap-1">
            ← Back to Level
          </Button>
          {selectedOptions.stream && (
            <Button
              size="sm"
              onClick={() => {
                if (selectedOptions.stage === "class_11_12" || selectedOptions.stage === "working_professional") {
                  setCurrentStep("personalization");
                } else {
                  setCurrentStep("course");
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1"
            >
              Next Step →
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderCourseSelection = () => {
    const courses = getCoursesByStream(selectedOptions.stream);
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="text-center">
          <h2 className="text-lg sm:text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">
            Select your course / specialization
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            Goal: <span className="font-semibold text-blue-600">{selectedGoal?.title}</span> | Stream:{" "}
            <span className="font-semibold text-green-600">{selectedOptions.stream}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {courses.map((course) => (
            <Card
              key={course}
              className="career-option-card cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-blue-500 group"
              onClick={() => handleCourseSelect(course)}
            >
              <CardContent className="p-3 sm:p-5 text-center">
                <div className="mb-2">
                  <Users className="w-7 h-7 sm:w-10 sm:h-10 mx-auto text-purple-600 group-hover:text-purple-700" />
                </div>
                <h3 className="font-semibold text-xs sm:text-base text-gray-900 dark:text-gray-100 leading-snug">
                  {course}
                </h3>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => setCurrentStep("stream")} className="text-xs gap-1">
            ← Back to Stream
          </Button>
          {selectedOptions.course && (
            <Button
              size="sm"
              onClick={() => setCurrentStep("personalization")}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1"
            >
              Next: Details →
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderPersonalizationForm = () => {
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">
            Tell us more about yourself
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            This helps us create a more personalized and accurate career roadmap
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Your Name (Optional)
                </label>
                <Input
                  value={personalDetails.name}
                  onChange={(e) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Career Aspirations
                </label>
                <Textarea
                  value={personalDetails.careerAspirations}
                  onChange={(e) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      careerAspirations: e.target.value,
                    }))
                  }
                  placeholder="Describe what you want to achieve in your career..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Preferred Location
                </label>
                <Input
                  value={personalDetails.preferredLocation}
                  onChange={(e) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      preferredLocation: e.target.value,
                    }))
                  }
                  placeholder="e.g., Mumbai, Delhi, Bangalore, USA, Remote"
                />
              </div>
            </CardContent>
          </Card>

          {/* Experience & Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Experience & Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Experience Level
                </label>
                <Select
                  value={personalDetails.experienceLevel}
                  onValueChange={(value) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      experienceLevel: value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((level) => (
                      <SelectItem key={level.id} value={level.id}>
                        <div>
                          <div className="font-medium">{level.label}</div>
                          <div className="text-sm text-gray-500">
                            {level.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Internship Experience
                </label>
                <Select
                  value={personalDetails.internshipType}
                  onValueChange={(value) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      internshipType: value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select internship type" />
                  </SelectTrigger>
                  <SelectContent>
                    {internshipTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-sm text-gray-500">
                            {type.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Current Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill (e.g., Python, Communication, etc.)"
                    onKeyPress={(e) => e.key === "Enter" && addSkill()}
                  />
                  <Button type="button" onClick={addSkill} size="sm">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {personalDetails.currentSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="cursor-pointer hover:bg-red-100"
                      onClick={() => removeSkill(skill)}
                    >
                      {skill} ×
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Additional Interests
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    placeholder="Add an interest (e.g., AI, Music, Sports, etc.)"
                    onKeyPress={(e) => e.key === "Enter" && addInterest()}
                  />
                  <Button type="button" onClick={addInterest} size="sm">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {personalDetails.interests.map((interest) => (
                    <Badge
                      key={interest}
                      variant="outline"
                      className="cursor-pointer hover:bg-red-100"
                      onClick={() => removeInterest(interest)}
                    >
                      {interest} ×
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Learning Preferences
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Time Commitment
                </label>
                <Select
                  value={personalDetails.timeCommitment}
                  onValueChange={(value) =>
                    setPersonalDetails((prev) => ({
                      ...prev,
                      timeCommitment: value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="How much time can you dedicate?" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeCommitments.map((commitment) => (
                      <SelectItem key={commitment.id} value={commitment.id}>
                        <div>
                          <div className="font-medium">{commitment.label}</div>
                          <div className="text-sm text-gray-500">
                            {commitment.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Generate Career Map Button */}
          <div className="text-center bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 p-6 rounded-lg border-2 border-blue-200 dark:border-blue-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              🎯 Ready to Create Your Personalized Career Map?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Based on your goal:{" "}
              <span className="font-bold text-blue-600">
                {selectedGoal?.title}
              </span>
              {personalDetails.name && <span> for {personalDetails.name}</span>}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center w-full">
              <Button
                onClick={generateResults}
                size="lg"
                className="career-map-generate-btn bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white px-5 sm:px-8 py-3 h-auto min-h-[44px] w-full sm:w-auto max-w-full whitespace-normal text-center leading-snug text-sm sm:text-base font-bold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                🗺️ Generate My Personalized Career Map
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  selectedOptions.stage === "working_professional"
                    ? setCurrentStep("stream")
                    : setCurrentStep("course")
                }
              >
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderResults = () => {
    const selectedGoal = careerGoals.find((g) => g.id === selectedOptions.goal);

    return (
      <div className="space-y-4 sm:space-y-6 w-full overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm bg-muted/40 border rounded-lg px-3 py-2">
          <span className="font-bold text-blue-600">
            {selectedGoal?.title || selectedOptions.course || selectedOptions.stream}
          </span>
          {personalDetails.name && (
            <span className="text-muted-foreground">• For {personalDetails.name}</span>
          )}
          <span className="text-muted-foreground">
            ({mapStageToProfileLevel(selectedOptions.stage)}
            {selectedOptions.stream ? ` → ${selectedOptions.stream}` : ""}
            {selectedOptions.course ? ` → ${selectedOptions.course}` : ""})
          </span>
        </div>

        {/* Personal Summary */}
        {(personalDetails.name ||
          personalDetails.currentSkills.length > 0 ||
          personalDetails.experienceLevel) && (
          <Card className="bg-blue-50/70 dark:bg-blue-950/20 border-blue-200/70 dark:border-blue-900">
            <CardHeader className="p-3 sm:p-4 pb-1.5">
              <CardTitle className="text-sm sm:text-base text-center">
                Personal Profile Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-1">
              <div className="grid md:grid-cols-2 gap-2 text-xs sm:text-sm">
                {personalDetails.name && (
                  <div>
                    <strong>Name:</strong> {personalDetails.name}
                  </div>
                )}
                {personalDetails.experienceLevel && (
                  <div>
                    <strong>Experience:</strong>{" "}
                    {
                      experienceLevels.find(
                        (e) => e.id === personalDetails.experienceLevel,
                      )?.label
                    }
                  </div>
                )}
                {personalDetails.internshipType && (
                  <div>
                    <strong>Internship:</strong>{" "}
                    {
                      internshipTypes.find(
                        (i) => i.id === personalDetails.internshipType,
                      )?.label
                    }
                  </div>
                )}
                {personalDetails.timeCommitment && (
                  <div>
                    <strong>Time Commitment:</strong>{" "}
                    {
                      timeCommitments.find(
                        (t) => t.id === personalDetails.timeCommitment,
                      )?.label
                    }
                  </div>
                )}
                {personalDetails.preferredLocation && (
                  <div>
                    <strong>Preferred Location:</strong>{" "}
                    {personalDetails.preferredLocation}
                  </div>
                )}
              </div>

              {personalDetails.currentSkills.length > 0 && (
                <div className="mt-4">
                  <strong className="text-sm">Current Skills:</strong>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {personalDetails.currentSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {personalDetails.interests.length > 0 && (
                <div className="mt-4">
                  <strong className="text-sm">Interests:</strong>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {personalDetails.interests.map((interest) => (
                      <Badge
                        key={interest}
                        variant="outline"
                        className="text-xs"
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Dynamic Career Map */}
        <DynamicCareerMap
          currentStage={selectedOptions.stage}
          goal={
            selectedGoal?.title ||
            selectedOptions.course ||
            selectedOptions.stream
          }
          onPathGenerated={(path) => {
            console.log("Career path generated:", path);
          }}
        />

        {/* Career Path Steps */}
        {careerPaths.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Recommended Career Path
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {careerPaths.map((step, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                        {step.title}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-300 mb-2">
                        {step.description}
                      </p>

                      {step.exams && step.exams.length > 0 && (
                        <div className="mb-2">
                          <span className="text-sm font-medium">
                            Key Exams:{" "}
                          </span>
                          {step.exams.map((exam: string, i: number) => (
                            <Badge key={i} variant="outline" className="mr-1">
                              {exam}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {step.courses && step.courses.length > 0 && (
                        <div>
                          <span className="text-sm font-medium">
                            Recommended Courses:{" "}
                          </span>
                          {step.courses.map((course: string, i: number) => (
                            <Badge key={i} variant="secondary" className="mr-1">
                              {course}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Status Prompt Card at End of Flow */}
        {goalSavedStatus !== "dismissed" && (
          <Card className="border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-r from-indigo-50/80 via-blue-50/80 to-emerald-50/70 dark:from-indigo-950/40 dark:via-blue-950/30 dark:to-emerald-950/30">
            <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-bold text-sm text-foreground flex items-center gap-2">
                  <BookmarkCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Save your status & career roadmap for future searches?
                </div>
                <p className="text-xs text-muted-foreground">
                  {goalSavedStatus === "saved"
                    ? "Saved to your Student Account! Your stage, stream, and goal will auto-fill across searches & Career Map."
                    : "Save your selected Profession, Stage, Stream, and details directly into your Student Account (sign in with ID & Password so it stays synced across devices)."}
                </p>
              </div>
              {goalSavedStatus === "saved" ? (
                <Badge className="bg-emerald-600 text-white gap-1 px-3 py-1.5 text-xs shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved to Account
                </Badge>
              ) : (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveStatusToAccount}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold gap-1.5"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    {loadActiveStudentProfile() ? "Save to My Account" : "Yes, Login / Save Details"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setGoalSavedStatus("dismissed")}
                    className="text-xs text-muted-foreground"
                  >
                    Not now
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={() => setShowAdvancedMapping(!showAdvancedMapping)}
              variant="outline"
            >
              {showAdvancedMapping ? "Hide" : "Show"} Advanced Career Resources
            </Button>
            <Button onClick={() => setShowAdvancedCareerModal(true)}>
              Get Complete Career Roadmap
            </Button>
            <Button onClick={resetFlow} variant="outline">
              Start Over
            </Button>
          </div>
        </div>

        {/* Advanced Career Resources */}
        {showAdvancedMapping && (
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Career Notes & Guide</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const notes = getCareerNotes(
                    selectedGoal?.title ||
                      selectedOptions.course ||
                      selectedOptions.stream,
                  );
                  return (
                    <div className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300">
                        {notes.summary}
                      </p>

                      <div>
                        <h5 className="font-semibold mb-2">Key Topics:</h5>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {notes.topics.map((topic: string, i: number) => (
                            <li key={i}>{topic}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h5 className="font-semibold mb-2">
                          Learning Timeline:
                        </h5>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <strong>Beginner:</strong> {notes.timeline.beginner}
                          </div>
                          <div>
                            <strong>Intermediate:</strong>{" "}
                            {notes.timeline.intermediate}
                          </div>
                          <div>
                            <strong>Advanced:</strong> {notes.timeline.advanced}
                          </div>
                          <div>
                            <strong>Expert:</strong> {notes.timeline.expert}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>YouTube Lectures</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const lectures = getYouTubeLectures(
                    selectedGoal?.title ||
                      selectedOptions.course ||
                      selectedOptions.stream,
                  );
                  return (
                    <div className="space-y-3">
                      {lectures.map((lecture: any, i: number) => (
                        <div key={i} className="border rounded-lg p-3">
                          <h6 className="font-semibold text-sm">
                            {lecture.title}
                          </h6>
                          <div className="flex justify-between items-center text-xs text-gray-600 mt-1">
                            <span>{lecture.channel}</span>
                            <span>{lecture.duration}</span>
                          </div>
                          <div className="flex justify-between items-center mt-2">
                            <div className="flex gap-2">
                              <Badge variant="outline" className="text-xs">
                                {lecture.views} views
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                ★ {lecture.rating}
                              </Badge>
                            </div>
                            <Button
                              size="sm"
                              variant="link"
                              className="text-xs p-0"
                            >
                              Watch Now
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-8">
      <div className="container mx-auto px-3 sm:px-4 max-w-6xl">
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-1.5 sm:mb-3">
            {getText("career_by_goal_title", currentLanguage) ||
              "Career by Goal"}
          </h1>
          <p className="text-xs sm:text-lg text-gray-600 dark:text-gray-300">
            {getText("career_by_goal_subtitle", currentLanguage) ||
              "Set your career goal and get a personalized roadmap to achieve it"}
          </p>
        </div>

        <StepIndicator />

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-3.5 sm:p-8">
          {currentStep === "goal" && renderGoalSelection()}
          {currentStep === "stage" && renderStageSelection()}
          {currentStep === "stream" && renderStreamSelection()}
          {currentStep === "course" && renderCourseSelection()}
          {currentStep === "personalization" && renderPersonalizationForm()}
          {currentStep === "results" && renderResults()}
        </div>

        {/* Advanced Career Mapping Modal */}
        {showAdvancedCareerModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Complete Career Roadmap
                  </h2>
                  <Button
                    variant="outline"
                    onClick={() => setShowAdvancedCareerModal(false)}
                  >
                    Close
                  </Button>
                </div>
              </div>
              <div className="p-6">
                <AdvancedCareerMapping
                  selectedField={
                    careerGoals.find((g) => g.id === selectedOptions.goal)
                      ?.title ||
                    selectedOptions.course ||
                    selectedOptions.stream
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
