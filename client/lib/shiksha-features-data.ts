export interface EntranceExam {
  id: string;
  name: string;
  shortName: string;
  category: "Engineering" | "Medical" | "Management" | "Law" | "Design" | "Govt & Defence" | "Abroad";
  conductingBody: string;
  level: "National" | "International" | "University";
  mode: "Online (CBT)" | "Offline (OMR)" | "Hybrid";
  frequency: string;
  applicationWindow: string;
  examDate: string;
  eligibility: string;
  patternSummary: string;
  syllabusTopics: string[];
  topAcceptingColleges: string[];
  officialUrl: string;
  cutoffHighlight: string;
}

export const ENTRANCE_EXAMS: EntranceExam[] = [
  {
    id: "jee-main",
    name: "Joint Entrance Examination (Main)",
    shortName: "JEE Main",
    category: "Engineering",
    conductingBody: "National Testing Agency (NTA)",
    level: "National",
    mode: "Online (CBT)",
    frequency: "Twice a year (Jan & Apr)",
    applicationWindow: "Nov – Dec & Feb",
    examDate: "January & April",
    eligibility: "Class 12th pass/appearing with Physics, Chemistry & Mathematics",
    patternSummary: "90 questions (75 to attempt), 300 marks, 3 hours (+4 / -1)",
    syllabusTopics: ["Mechanics & Electrodynamics", "Organic & Physical Chemistry", "Calculus, Algebra & Coordinate Geometry"],
    topAcceptingColleges: ["NIT Trichy", "NIT Surathkal", "IIIT Hyderabad", "DTU Delhi", "NSUT Delhi"],
    officialUrl: "https://jeemain.nta.nic.in/",
    cutoffHighlight: "93+ Percentile (Gen Qualifying) | 99+ Percentile (Top NIT CSE)",
  },
  {
    id: "jee-advanced",
    name: "Joint Entrance Examination (Advanced)",
    shortName: "JEE Advanced",
    category: "Engineering",
    conductingBody: "IITs (Rotational)",
    level: "National",
    mode: "Online (CBT)",
    frequency: "Once a year",
    applicationWindow: "April – May",
    examDate: "May",
    eligibility: "Top 2,50,000 qualifiers of JEE Main + 75% in Class 12th Boards",
    patternSummary: "Paper 1 & Paper 2 (3 hours each), variable marking scheme",
    syllabusTopics: ["Rotational Dynamics & Optics", "Electrochemistry & Coordination Compounds", "Differential Equations & 3D Vectors"],
    topAcceptingColleges: ["IIT Bombay", "IIT Delhi", "IIT Madras", "IIT Kanpur", "IIT Kharagpur"],
    officialUrl: "https://jeeadv.ac.in/",
    cutoffHighlight: "Top 1,000 AIR for IIT CSE | Top 10,000 AIR for Core IIT Branches",
  },
  {
    id: "neet-ug",
    name: "National Eligibility cum Entrance Test (UG)",
    shortName: "NEET-UG",
    category: "Medical",
    conductingBody: "National Testing Agency (NTA)",
    level: "National",
    mode: "Offline (OMR)",
    frequency: "Once a year",
    applicationWindow: "February – March",
    examDate: "First Sunday of May",
    eligibility: "Class 12th with Physics, Chemistry, Biology/Biotech (50% Gen / 40% Reserved)",
    patternSummary: "200 questions (180 to attempt), 720 marks, 3 hrs 20 mins (+4 / -1)",
    syllabusTopics: ["Human Physiology & Genetics", "Organic Chemistry & Equilibrium", "Electrostatics, Optics & Modern Physics"],
    topAcceptingColleges: ["AIIMS New Delhi", "CMC Vellore", "IMS-BHU", "KGMU Lucknow", "MAMC Delhi"],
    officialUrl: "https://neet.nta.nic.in/",
    cutoffHighlight: "650+ / 720 for Govt MBBS (AIQ) | 690+ for AIIMS Delhi",
  },
  {
    id: "cat",
    name: "Common Admission Test (MBA / PGDM)",
    shortName: "CAT",
    category: "Management",
    conductingBody: "IIMs (Rotational)",
    level: "National",
    mode: "Online (CBT)",
    frequency: "Once a year",
    applicationWindow: "August – September",
    examDate: "Last Sunday of November",
    eligibility: "Bachelor's degree with 50% marks (45% for SC/ST/PwD)",
    patternSummary: "66 questions across VARC, DILR, QA; 120 minutes (+3 / -1)",
    syllabusTopics: ["Reading Comprehension & Para-jumbles", "Data Interpretation & Logical Puzzles", "Arithmetic, Algebra & Geometry"],
    topAcceptingColleges: ["IIM Ahmedabad", "IIM Bangalore", "IIM Calcutta", "FMS Delhi", "MDI Gurgaon"],
    officialUrl: "https://iimcat.ac.in/",
    cutoffHighlight: "99+ Percentile (IIM A/B/C) | 95+ Percentile (New IIMs & MDI)",
  },
  {
    id: "cuet-ug",
    name: "Common University Entrance Test (UG)",
    shortName: "CUET-UG",
    category: "Management",
    conductingBody: "National Testing Agency (NTA)",
    level: "National",
    mode: "Hybrid",
    frequency: "Once a year",
    applicationWindow: "February – March",
    examDate: "May",
    eligibility: "Class 12th pass/appearing from recognized board",
    patternSummary: "Language + Domain Subjects + General Test (45–60 mins per paper)",
    syllabusTopics: ["NCERT Class 12 Domain Subjects", "English / Regional Language Comprehension", "General Aptitude & Current Affairs"],
    topAcceptingColleges: ["Delhi University (SRCC, Hindu, Miranda)", "BHU Varanasi", "JNU", "Allahabad University", "Jamia Millia Islamia"],
    officialUrl: "https://cuet.nta.nic.in/",
    cutoffHighlight: "760+ / 800 for DU North Campus Honours",
  },
  {
    id: "gate",
    name: "Graduate Aptitude Test in Engineering",
    shortName: "GATE",
    category: "Engineering",
    conductingBody: "IISc / IITs",
    level: "National",
    mode: "Online (CBT)",
    frequency: "Once a year",
    applicationWindow: "August – October",
    examDate: "February",
    eligibility: "3rd year / Final year / Graduate in Engineering, Science or Architecture",
    patternSummary: "65 questions, 100 marks, 3 hours (15% General Aptitude + 85% Core)",
    syllabusTopics: ["Engineering Mathematics", "Data Structures, Algorithms, OS & DBMS (CS)", "Core Discipline Theory"],
    topAcceptingColleges: ["IISc Bangalore", "IIT Bombay", "IIT Delhi", "IIT Madras", "PSUs (ONGC, IOCL, NTPC)"],
    officialUrl: "https://gate2025.iitr.ac.in/",
    cutoffHighlight: "Top 500 AIR for IISc/IIT M.Tech CS & PSU Shortlists",
  },
  {
    id: "clat",
    name: "Common Law Admission Test",
    shortName: "CLAT",
    category: "Law",
    conductingBody: "Consortium of NLUs",
    level: "National",
    mode: "Offline (OMR)",
    frequency: "Once a year",
    applicationWindow: "July – October",
    examDate: "December",
    eligibility: "Class 12th with 45% marks (40% for SC/ST)",
    patternSummary: "120 passage-based questions, 2 hours (+1 / -0.25)",
    syllabusTopics: ["Legal Reasoning", "Current Affairs & GK", "Critical & Logical Reasoning", "English Comprehension"],
    topAcceptingColleges: ["NLSIU Bengaluru", "NALSAR Hyderabad", "WBNUJS Kolkata", "NLU Jodhpur", "GNLU Gandhinagar"],
    officialUrl: "https://consortiumofnlus.ac.in/",
    cutoffHighlight: "Top 100 AIR (NLSIU) | Top 1,500 AIR (Tier-1/2 NLUs)",
  },
  {
    id: "uceed",
    name: "Undergraduate Common Entrance Exam for Design",
    shortName: "UCEED",
    category: "Design",
    conductingBody: "IIT Bombay",
    level: "National",
    mode: "Hybrid",
    frequency: "Once a year",
    applicationWindow: "October – November",
    examDate: "January",
    eligibility: "Class 12th pass/appearing (All Streams: Arts, Commerce, Science)",
    patternSummary: "Part A (CBT Visualization/Aptitude) + Part B (Sketching), 300 marks",
    syllabusTopics: ["Visualization & Spatial Ability", "Design Thinking & Observation", "Freehand Perspective Sketching"],
    topAcceptingColleges: ["IIT Bombay (IDC)", "IIT Delhi", "IIT Guwahati", "IIT Hyderabad", "IIITDM Jabalpur"],
    officialUrl: "https://www.uceed.iitb.ac.in/",
    cutoffHighlight: "Top 150 AIR for IIT B.Des",
  },
  {
    id: "nda",
    name: "National Defence Academy & Naval Academy Exam",
    shortName: "NDA & NA",
    category: "Govt & Defence",
    conductingBody: "UPSC",
    level: "National",
    mode: "Offline (OMR)",
    frequency: "Twice a year",
    applicationWindow: "Dec & May",
    examDate: "April & September",
    eligibility: "Unmarried candidates 16.5–19.5 yrs; Class 12th (PCM for Air Force/Navy)",
    patternSummary: "Mathematics (300) + GAT (600) = 900 marks + 900 marks SSB Interview",
    syllabusTopics: ["11th-12th Mathematics", "English & General Science", "History, Geography & Current Affairs"],
    topAcceptingColleges: ["NDA Khadakwasla (Pune)", "Indian Naval Academy (Ezhimala)"],
    officialUrl: "https://upsc.gov.in/",
    cutoffHighlight: "340–360+ / 900 Written + SSB Recommendation",
  },
  {
    id: "sat",
    name: "Digital SAT (Global Undergraduate Admissions)",
    shortName: "SAT",
    category: "Abroad",
    conductingBody: "College Board",
    level: "International",
    mode: "Online (CBT)",
    frequency: "7 times a year",
    applicationWindow: "Rolling (1 month prior)",
    examDate: "Mar, May, Jun, Aug, Oct, Nov, Dec",
    eligibility: "High school students (Class 11–12)",
    patternSummary: "Adaptive Reading & Writing + Math, 1600 scale, 2 hrs 14 mins",
    syllabusTopics: ["Reading & Writing Craft/Structure", "Algebra & Advanced Math", "Problem Solving & Data Analysis"],
    topAcceptingColleges: ["MIT", "Stanford University", "Harvard University", "NUS Singapore", "Ashoka / Plaksha (India)"],
    officialUrl: "https://satsuite.collegeboard.org/sat",
    cutoffHighlight: "1480+ / 1600 for Ivy League & Top US Merit Scholarships",
  },
];

export interface ScholarshipItem {
  id: string;
  name: string;
  provider: string;
  category: "Government" | "Private / CSR" | "International" | "Merit-cum-Means";
  level: "School" | "UG" | "PG / PhD" | "All Levels";
  amount: string;
  eligibility: string;
  deadline: string;
  applyUrl: string;
  highlights: string[];
}

export const SCHOLARSHIPS_LIST: ScholarshipItem[] = [
  {
    id: "nsp-central",
    name: "Central Sector Scheme of Scholarship (PM-USP CSSS)",
    provider: "Ministry of Education, Govt. of India",
    category: "Government",
    level: "UG",
    amount: "₹12,000 – ₹20,000 / year",
    eligibility: "Top 20th percentile in Class 12th Board + family income < ₹4.5 LPA",
    deadline: "October – December (Annual)",
    applyUrl: "https://scholarships.gov.in/",
    highlights: ["Direct DBT to student bank account", "Renewable up to 5 years (PG/Integrated)"],
  },
  {
    id: "reliance-ug",
    name: "Reliance Foundation Undergraduate Scholarships",
    provider: "Reliance Foundation",
    category: "Private / CSR",
    level: "UG",
    amount: "Up to ₹2,00,000 total",
    eligibility: "1st-year UG students in India (any stream), 60%+ in 12th, income < ₹15 LPA",
    deadline: "October",
    applyUrl: "https://www.scholarships.reliancefoundation.org/",
    highlights: ["5,000 scholars selected yearly", "Includes mentorship & alumni network"],
  },
  {
    id: "inspire-she",
    name: "DST INSPIRE Scholarship for Higher Education (SHE)",
    provider: "Dept. of Science & Technology, Govt. of India",
    category: "Government",
    level: "UG",
    amount: "₹80,000 / year",
    eligibility: "Top 1% in Class 12th Boards or JEE/NEET top 10,000 pursuing B.Sc/BS/Int. M.Sc",
    deadline: "November",
    applyUrl: "https://online-inspire.gov.in/",
    highlights: ["₹60,000 cash + ₹20,000 summer research mentorship", "Supports pure sciences"],
  },
  {
    id: "ffe-india",
    name: "Foundation for Excellence (FFE) Engineering & Medical Grant",
    provider: "FFE India Trust",
    category: "Merit-cum-Means",
    level: "UG",
    amount: "₹50,000 – ₹75,000 / year + Laptop",
    eligibility: "1st-year B.Tech / MBBS students with family income < ₹3 LPA & strong entrance rank",
    deadline: "December",
    applyUrl: "https://ffe.org/",
    highlights: ["Covers tuition & hostel", "1-on-1 industry placement mentorship"],
  },
  {
    id: "aicte-pragati",
    name: "AICTE Pragati Scholarship for Girl Students",
    provider: "AICTE, Govt. of India",
    category: "Government",
    level: "UG",
    amount: "₹50,000 / year",
    eligibility: "Girl students admitted to 1st year AICTE-approved Degree/Diploma, income < ₹8 LPA",
    deadline: "December",
    applyUrl: "https://scholarships.gov.in/",
    highlights: ["Up to 2 girls per family", "Covers tuition, books & equipment"],
  },
  {
    id: "chevening-uk",
    name: "Chevening UK Government Scholarships",
    provider: "UK Foreign, Commonwealth & Development Office",
    category: "International",
    level: "PG / PhD",
    amount: "100% Tuition + Flights + Monthly Stipend",
    eligibility: "Indian citizen with Bachelor's degree & 2+ years work experience",
    deadline: "November",
    applyUrl: "https://www.chevening.org/scholarship/india/",
    highlights: ["Valid across all UK universities (1-yr Master's)", "Covers visa & living allowance"],
  },
  {
    id: "daad-germany",
    name: "DAAD Helmut-Schmidt / STEM Master's Scholarships",
    provider: "German Academic Exchange Service (DAAD)",
    category: "International",
    level: "PG / PhD",
    amount: "€934 / month + Travel + Health Insurance",
    eligibility: "Graduates with strong academic record applying to German public universities",
    deadline: "July – October",
    applyUrl: "https://www.daad.in/",
    highlights: ["Most German public universities already charge €0 tuition", "Monthly living stipend"],
  },
];

export interface QAQuestion {
  id: string;
  title: string;
  body: string;
  topic: "Admissions" | "Exams" | "Placements" | "Scholarships" | "Abroad";
  author: string;
  createdAt: string;
  upvotes: number;
  answers: Array<{
    id: string;
    author: string;
    role: string;
    body: string;
    createdAt: string;
  }>;
}

export const INITIAL_QA_QUESTIONS: QAQuestion[] = [
  {
    id: "qa_1",
    title: "With 96.5 percentile in JEE Main (General), which NITs or IIITs can I realistically get for CSE/ECE?",
    body: "I scored 96.5 percentile in Session 1 and belong to UP Home State. Should I aim for IIITs in CSAB rounds or state counselling like HBTU/IET?",
    topic: "Admissions",
    author: "Aarav Verma",
    createdAt: "2 days ago",
    upvotes: 34,
    answers: [
      {
        id: "ans_1",
        author: "CareerMap Counselling Desk",
        role: "Verified Mentor",
        body: "At 96.5 percentile (~52,000 AIR), NIT core CSE is tough in JoSAA, but you have strong chances for ECE/IT in newer IIITs (IIIT Una, IIIT Bhagalpur, IIIT Kottayam) during CSAB Special Rounds, plus CSE at IET Lucknow / KNIT Sultanpur via UPTAC.",
        createdAt: "1 day ago",
      },
    ],
  },
  {
    id: "qa_2",
    title: "Is B.Tech CSE backup safe if I want to pursue Game Development or Esports?",
    body: "My parents want a stable degree while I build Unreal Engine projects. What is the best route?",
    topic: "Admissions",
    author: "Rohan Mehta",
    createdAt: "4 days ago",
    upvotes: 28,
    answers: [
      {
        id: "ans_2",
        author: "Tech Alumni Panel",
        role: "Senior SWE",
        body: "Yes! B.Tech CSE / IT (or B.Des Game Art) is the safest launchpad. You get full campus placement protection in software engineering while shipping C++/Unity/Unreal game jams on weekends.",
        createdAt: "3 days ago",
      },
    ],
  },
  {
    id: "qa_3",
    title: "How to apply for Reliance Foundation UG Scholarship & NSP together?",
    body: "Can I hold both a private CSR scholarship and a central government NSP scholarship in 1st year B.Tech?",
    topic: "Scholarships",
    author: "Sneha Tiwari",
    createdAt: "5 days ago",
    upvotes: 41,
    answers: [
      {
        id: "ans_3",
        author: "Financial Aid Advisor",
        role: "Scholarship Desk",
        body: "Central Govt NSP schemes generally do not allow holding two central government scholarships simultaneously, but private merit-cum-means grants like Reliance Foundation or FFE often have separate income-cap rules — always disclose existing awards honestly in the form.",
        createdAt: "4 days ago",
      },
    ],
  },
];

export function estimateRankFromScore(
  exam: "jee-main" | "neet-ug" | "cat" | "cuet-ug" | "clat",
  rawScore: number
): { percentile: number; estimatedRank: number; bandLabel: string } {
  if (exam === "jee-main") {
    const clamped = Math.max(0, Math.min(300, rawScore));
    const pct =
      clamped >= 250 ? 99.85 :
      clamped >= 210 ? 99.4 :
      clamped >= 180 ? 98.6 :
      clamped >= 150 ? 97.2 :
      clamped >= 120 ? 94.5 :
      clamped >= 90 ? 89.0 :
      Math.max(15, Number(((clamped / 90) * 85).toFixed(1)));
    const rank = Math.max(1, Math.round(((100 - pct) / 100) * 1400000));
    return {
      percentile: pct,
      estimatedRank: rank,
      bandLabel: pct >= 99 ? "Top NITs / IIITs (CSE/ECE)" : pct >= 94 ? "Mid NITs / State Govt Colleges" : "State Counselling / Private Universities",
    };
  }
  if (exam === "neet-ug") {
    const clamped = Math.max(0, Math.min(720, rawScore));
    const rank =
      clamped >= 700 ? 150 :
      clamped >= 670 ? 2800 :
      clamped >= 640 ? 14000 :
      clamped >= 600 ? 38000 :
      clamped >= 550 ? 85000 :
      Math.max(120000, Math.round((720 - clamped) * 2800));
    const pct = Number((Math.max(5, 100 - (rank / 2300000) * 100)).toFixed(2));
    return {
      percentile: pct,
      estimatedRank: rank,
      bandLabel: clamped >= 640 ? "Govt MBBS (AIQ / Top State Quota)" : clamped >= 550 ? "State Quota / Semi-Govt / BDS" : "Private Medical / Allied Health",
    };
  }
  if (exam === "cat") {
    const clamped = Math.max(0, Math.min(198, rawScore));
    const pct =
      clamped >= 105 ? 99.6 :
      clamped >= 85 ? 98.5 :
      clamped >= 68 ? 95.5 :
      clamped >= 52 ? 90.0 :
      Math.max(20, Number(((clamped / 52) * 88).toFixed(1)));
    const rank = Math.max(1, Math.round(((100 - pct) / 100) * 320000));
    return {
      percentile: pct,
      estimatedRank: rank,
      bandLabel: pct >= 98 ? "IIM A/B/C/L/K/I, FMS, XLRI" : pct >= 92 ? "New/Baby IIMs, MDI, IIFT, IIT MBA" : "Tier-2 PGDM & State MBA",
    };
  }
  if (exam === "clat") {
    const clamped = Math.max(0, Math.min(120, rawScore));
    const rank =
      clamped >= 98 ? 80 :
      clamped >= 88 ? 650 :
      clamped >= 78 ? 1900 :
      Math.max(3000, Math.round((120 - clamped) * 350));
    const pct = Number((Math.max(10, 100 - (rank / 75000) * 100)).toFixed(2));
    return {
      percentile: pct,
      estimatedRank: rank,
      bandLabel: rank <= 650 ? "Top 5 NLUs (NLSIU / NALSAR / NUJS)" : rank <= 2200 ? "Tier-1/2 NLUs" : "Tier-3 NLUs / Symbiosis / Private Law",
    };
  }
  // CUET-UG (out of 800)
  const clamped = Math.max(0, Math.min(800, rawScore));
  const pct = Number(Math.min(99.9, Math.max(15, (clamped / 800) * 100)).toFixed(2));
  const rank = Math.max(1, Math.round(((100 - pct) / 100) * 1200000));
  return {
    percentile: pct,
    estimatedRank: rank,
    bandLabel: clamped >= 750 ? "DU North Campus (SRCC, Hindu, Miranda)" : clamped >= 650 ? "DU South Campus / BHU / JMI" : "State & Central Universities",
  };
}
