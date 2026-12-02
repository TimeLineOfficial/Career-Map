import type { Institute } from "./institutes-dataset";

export interface CourseBreakdownItem {
  id: string;
  shortName: string;
  fullName: string;
  durationYears: number;
  yearlyFeesINR: number[];
  totalCourseFeeINR: number;
  annualAverageFeeINR: number;
  feeNote: string;
  placementRatePct?: number;
  averagePackageLPA?: number;
  highestPackageLPA?: number;
  medianPackageLPA?: number;
}

interface CourseRule {
  match: RegExp;
  shortName: string;
  fullName: string;
  durationYears: number;
  feeMultiplier: number;
  firstYearExtraRatio: number;
  annualEscalationPct: number;
  pkgMultiplier: number;
  rateOffset: number;
}

const COLLEGE_COURSE_RULES: CourseRule[] = [
  { match: /b\.?tech.*(cse|computer|it|ai|data|software)/i, shortName: "B.Tech CSE / AI", fullName: "B.Tech Computer Science & Engineering / AI", durationYears: 4, feeMultiplier: 1.08, firstYearExtraRatio: 0.14, annualEscalationPct: 0.04, pkgMultiplier: 1.32, rateOffset: 7 },
  { match: /b\.?tech.*(ece|electr)/i, shortName: "B.Tech ECE", fullName: "B.Tech Electronics & Communication Engg", durationYears: 4, feeMultiplier: 1.0, firstYearExtraRatio: 0.12, annualEscalationPct: 0.04, pkgMultiplier: 1.05, rateOffset: 3 },
  { match: /b\.?tech.*(mech|civil|aero|chem|eng)/i, shortName: "B.Tech Core", fullName: "B.Tech Mechanical / Civil / Core Engineering", durationYears: 4, feeMultiplier: 0.96, firstYearExtraRatio: 0.12, annualEscalationPct: 0.03, pkgMultiplier: 0.85, rateOffset: -4 },
  { match: /b\.?s\.?\s*\/?\s*b\.?eng.*comp|b\.?eng/i, shortName: "B.S. / B.Eng CS", fullName: "Bachelor of Science / Engineering in Computing", durationYears: 4, feeMultiplier: 1.05, firstYearExtraRatio: 0.08, annualEscalationPct: 0.03, pkgMultiplier: 1.25, rateOffset: 5 },
  { match: /m\.?tech/i, shortName: "M.Tech", fullName: "Master of Technology (M.Tech)", durationYears: 2, feeMultiplier: 0.82, firstYearExtraRatio: 0.15, annualEscalationPct: 0.02, pkgMultiplier: 1.18, rateOffset: 4 },
  { match: /m\.?s\.?\s*(ai|data|machine|robot|comp)/i, shortName: "M.S. AI / CS", fullName: "Master of Science in AI & Computer Science", durationYears: 2, feeMultiplier: 1.08, firstYearExtraRatio: 0.08, annualEscalationPct: 0.02, pkgMultiplier: 1.35, rateOffset: 6 },
  { match: /mbbs|md \/ mbbs/i, shortName: "MBBS", fullName: "Bachelor of Medicine & Bachelor of Surgery (MBBS)", durationYears: 5, feeMultiplier: 1.25, firstYearExtraRatio: 0.16, annualEscalationPct: 0.03, pkgMultiplier: 1.05, rateOffset: 8 },
  { match: /\bmd\b|postgraduate medical/i, shortName: "MD / MS", fullName: "Doctor of Medicine / Master of Surgery", durationYears: 3, feeMultiplier: 1.1, firstYearExtraRatio: 0.12, annualEscalationPct: 0.02, pkgMultiplier: 1.45, rateOffset: 10 },
  { match: /b\.?sc.*nurs/i, shortName: "B.Sc Nursing", fullName: "Bachelor of Science in Nursing", durationYears: 4, feeMultiplier: 0.52, firstYearExtraRatio: 0.14, annualEscalationPct: 0.03, pkgMultiplier: 0.58, rateOffset: 4 },
  { match: /mba|pgdm|global mba/i, shortName: "MBA / PGDM", fullName: "Master of Business Administration", durationYears: 2, feeMultiplier: 1.22, firstYearExtraRatio: 0.12, annualEscalationPct: 0.05, pkgMultiplier: 1.28, rateOffset: 6 },
  { match: /\bbba\b/i, shortName: "BBA", fullName: "Bachelor of Business Administration", durationYears: 3, feeMultiplier: 0.72, firstYearExtraRatio: 0.14, annualEscalationPct: 0.04, pkgMultiplier: 0.68, rateOffset: -6 },
  { match: /\bbca\b/i, shortName: "BCA", fullName: "Bachelor of Computer Applications", durationYears: 3, feeMultiplier: 0.7, firstYearExtraRatio: 0.14, annualEscalationPct: 0.04, pkgMultiplier: 0.76, rateOffset: -2 },
  { match: /\bmca\b/i, shortName: "MCA", fullName: "Master of Computer Applications", durationYears: 2, feeMultiplier: 0.8, firstYearExtraRatio: 0.12, annualEscalationPct: 0.04, pkgMultiplier: 0.95, rateOffset: 2 },
  { match: /b\.?a\.?\s*ll\.?b/i, shortName: "BA LL.B", fullName: "B.A. LL.B (Integrated 5-Year Law)", durationYears: 5, feeMultiplier: 0.95, firstYearExtraRatio: 0.12, annualEscalationPct: 0.03, pkgMultiplier: 0.95, rateOffset: 0 },
  { match: /b\.?b\.?a\.?\s*ll\.?b/i, shortName: "BBA LL.B", fullName: "B.B.A. LL.B (Corporate Law Honors)", durationYears: 5, feeMultiplier: 1.0, firstYearExtraRatio: 0.12, annualEscalationPct: 0.03, pkgMultiplier: 0.98, rateOffset: 1 },
  { match: /ll\.?m/i, shortName: "LL.M", fullName: "Master of Laws (LL.M)", durationYears: 1, feeMultiplier: 0.88, firstYearExtraRatio: 0.1, annualEscalationPct: 0, pkgMultiplier: 1.02, rateOffset: 2 },
  { match: /ll\.?b|j\.?d/i, shortName: "LL.B / JD", fullName: "Bachelor of Laws (LL.B)", durationYears: 3, feeMultiplier: 0.85, firstYearExtraRatio: 0.1, annualEscalationPct: 0.03, pkgMultiplier: 0.9, rateOffset: -1 },
  { match: /b\.?pharm/i, shortName: "B.Pharm", fullName: "Bachelor of Pharmacy", durationYears: 4, feeMultiplier: 0.92, firstYearExtraRatio: 0.14, annualEscalationPct: 0.04, pkgMultiplier: 0.74, rateOffset: -3 },
  { match: /m\.?pharm|pharm\.?d/i, shortName: "M.Pharm / Pharm.D", fullName: "Master of Pharmacy / Doctor of Pharmacy", durationYears: 2, feeMultiplier: 1.02, firstYearExtraRatio: 0.12, annualEscalationPct: 0.03, pkgMultiplier: 0.88, rateOffset: 1 },
  { match: /d\.?pharm/i, shortName: "D.Pharm", fullName: "Diploma in Pharmacy", durationYears: 2, feeMultiplier: 0.65, firstYearExtraRatio: 0.15, annualEscalationPct: 0.02, pkgMultiplier: 0.55, rateOffset: -8 },
  { match: /b\.?arch|m\.?arch/i, shortName: "B.Arch / Design", fullName: "Architecture & Urban Planning", durationYears: 5, feeMultiplier: 1.05, firstYearExtraRatio: 0.12, annualEscalationPct: 0.04, pkgMultiplier: 0.86, rateOffset: -2 },
  { match: /b\.?des|m\.?des/i, shortName: "B.Des / UX", fullName: "Bachelor of Design (Product & UI/UX)", durationYears: 4, feeMultiplier: 1.0, firstYearExtraRatio: 0.12, annualEscalationPct: 0.04, pkgMultiplier: 0.96, rateOffset: 2 },
  { match: /b\.?com/i, shortName: "B.Com (Hons)", fullName: "Bachelor of Commerce (Honours)", durationYears: 3, feeMultiplier: 0.58, firstYearExtraRatio: 0.14, annualEscalationPct: 0.03, pkgMultiplier: 0.65, rateOffset: -6 },
  { match: /b\.?a\.?\b/i, shortName: "B.A. (Hons)", fullName: "Bachelor of Arts (Honours)", durationYears: 3, feeMultiplier: 0.5, firstYearExtraRatio: 0.14, annualEscalationPct: 0.02, pkgMultiplier: 0.58, rateOffset: -10 },
  { match: /m\.?a\.?\b/i, shortName: "M.A.", fullName: "Master of Arts", durationYears: 2, feeMultiplier: 0.54, firstYearExtraRatio: 0.12, annualEscalationPct: 0.02, pkgMultiplier: 0.64, rateOffset: -8 },
  { match: /b\.?sc.*agri/i, shortName: "B.Sc Agri", fullName: "B.Sc (Hons) Agriculture", durationYears: 4, feeMultiplier: 0.78, firstYearExtraRatio: 0.14, annualEscalationPct: 0.03, pkgMultiplier: 0.7, rateOffset: -4 },
  { match: /b\.?sc|bs-ms/i, shortName: "B.Sc (Hons)", fullName: "Bachelor of Science (Honours)", durationYears: 3, feeMultiplier: 0.64, firstYearExtraRatio: 0.14, annualEscalationPct: 0.03, pkgMultiplier: 0.72, rateOffset: -5 },
  { match: /m\.?sc/i, shortName: "M.Sc", fullName: "Master of Science", durationYears: 2, feeMultiplier: 0.68, firstYearExtraRatio: 0.12, annualEscalationPct: 0.03, pkgMultiplier: 0.82, rateOffset: -2 },
  { match: /ph\.?d/i, shortName: "Ph.D", fullName: "Doctoral Research (Ph.D.)", durationYears: 4, feeMultiplier: 0.35, firstYearExtraRatio: 0.2, annualEscalationPct: 0, pkgMultiplier: 1.1, rateOffset: 3 },
];

const SCHOOL_STREAM_RULES = [
  { id: "sch_class_6_10", shortName: "Class 6–10 Foundation", fullName: "Middle & Secondary Board Foundation (Classes 6–10)", durationYears: 2, multiplier: 0.84, extraY1: 0.16 },
  { id: "sch_class_11_12_arts", shortName: "Class 11–12 Arts", fullName: "Senior Secondary Humanities & Arts (Classes 11–12)", durationYears: 2, multiplier: 0.94, extraY1: 0.12 },
  { id: "sch_class_11_12_comm", shortName: "Class 11–12 Commerce", fullName: "Senior Secondary Commerce & Accountancy (Classes 11–12)", durationYears: 2, multiplier: 0.98, extraY1: 0.12 },
  { id: "sch_class_11_12_pcb", shortName: "Class 11–12 PCB", fullName: "Senior Secondary Science — Biology / NEET (Classes 11–12)", durationYears: 2, multiplier: 1.06, extraY1: 0.14 },
  { id: "sch_class_11_12_pcm", shortName: "Class 11–12 PCM", fullName: "Senior Secondary Science — Maths / JEE (Classes 11–12)", durationYears: 2, multiplier: 1.08, extraY1: 0.14 },
];

function buildYearlySchedule(
  baseAnnualINR: number,
  durationYears: number,
  firstYearExtraRatio: number,
  annualEscalationPct: number
): number[] {
  if (baseAnnualINR <= 0) return Array.from({ length: durationYears }, () => 0);
  const years: number[] = [];
  for (let y = 0; y < durationYears; y++) {
    const escalated = baseAnnualINR * Math.pow(1 + annualEscalationPct, y);
    const fee = y === 0 ? escalated * (1 + firstYearExtraRatio) : escalated;
    years.push(Math.round(fee / 500) * 500);
  }
  return years;
}

function roundLPA(val: number): number {
  return Math.max(1.2, Math.round(val * 10) / 10);
}

export function getInstituteCourseBreakdowns(inst: Institute): CourseBreakdownItem[] {
  if (inst.courseBreakdowns && inst.courseBreakdowns.length > 0) {
    return [...inst.courseBreakdowns].sort((a, b) =>
      a.shortName.localeCompare(b.shortName, "en")
    );
  }

  const baseTuition = inst.feeStructure?.tuitionPerYear || 0;

  if (inst.type === "school") {
    const schoolItems: CourseBreakdownItem[] = SCHOOL_STREAM_RULES.map((s) => {
      const annual = Math.round(baseTuition * s.multiplier);
      const yearlyFeesINR = buildYearlySchedule(annual, s.durationYears, s.extraY1, 0.05);
      const totalCourseFeeINR = yearlyFeesINR.reduce((a, b) => a + b, 0);
      return {
        id: s.id,
        shortName: s.shortName,
        fullName: s.fullName,
        durationYears: s.durationYears,
        yearlyFeesINR,
        totalCourseFeeINR,
        annualAverageFeeINR: Math.round(totalCourseFeeINR / s.durationYears),
        feeNote:
          baseTuition === 0
            ? "Government / Tuition-free school schedule (nominal exam charges only)."
            : "Year 1 includes one-time admission & laboratory registration deposit.",
      };
    });

    if (inst.boards?.includes("IB")) {
      const ibAnnual = Math.round(baseTuition * 1.18);
      const yearlyFeesINR = buildYearlySchedule(ibAnnual, 2, 0.14, 0.05);
      const total = yearlyFeesINR.reduce((a, b) => a + b, 0);
      schoolItems.push({
        id: "sch_ib_dp",
        shortName: "IB Diploma (11–12)",
        fullName: "International Baccalaureate Diploma Programme",
        durationYears: 2,
        yearlyFeesINR,
        totalCourseFeeINR: total,
        annualAverageFeeINR: Math.round(total / 2),
        feeNote: "Includes IB examination & science lab assessment fees in Year 1 & Year 2.",
      });
    }

    return schoolItems.sort((a, b) => a.shortName.localeCompare(b.shortName, "en"));
  }

  // College / University courses
  const rawNames = new Set<string>(inst.coursesOffered || []);
  if (rawNames.size === 0) {
    for (const s of inst.streams || []) {
      if (/CS\/IT\/AI/i.test(s)) rawNames.add("B.Tech CSE");
      else if (/Mech\/Civil/i.test(s)) rawNames.add("B.Tech Mechanical");
      else if (/BBA\/MBA/i.test(s)) {
        rawNames.add("BBA");
        rawNames.add("MBA");
      } else if (/MBBS/i.test(s)) rawNames.add("MBBS");
      else if (/LLB/i.test(s)) rawNames.add("B.A. LL.B");
      else if (/BCA\/MCA/i.test(s)) {
        rawNames.add("BCA");
        rawNames.add("MCA");
      } else if (/Design/i.test(s)) rawNames.add("B.Des");
      else if (/Commerce/i.test(s)) rawNames.add("B.Com (Hons)");
      else if (/Arts/i.test(s)) rawNames.add("B.A. (Hons)");
      else rawNames.add("B.Sc (Hons)");
    }
  }
  if (rawNames.size === 0) {
    rawNames.add("B.Tech CSE");
    rawNames.add("BBA");
    rawNames.add("MBA");
  }

  const seenShort = new Set<string>();
  const results: CourseBreakdownItem[] = [];
  const baseAvgLPA = inst.placement?.averagePackageLPA || 4.8;
  const baseHighLPA = inst.placement?.highestPackageLPA || 14.0;
  const baseMedLPA = inst.placement?.medianPackageLPA || Math.max(2.4, baseAvgLPA * 0.85);
  const baseRate = inst.placement?.claimedPlacementRate ?? inst.placement?.lastYearPlacementRate ?? 70;

  for (const raw of rawNames) {
    const matched = COLLEGE_COURSE_RULES.find((r) => r.match.test(raw));
    const shortName = matched ? matched.shortName : raw.trim();
    if (seenShort.has(shortName)) continue;
    seenShort.add(shortName);

    const durationYears = matched?.durationYears ?? 3;
    const feeMult = matched?.feeMultiplier ?? 1.0;
    const y1Extra = matched?.firstYearExtraRatio ?? 0.12;
    const escPct = matched?.annualEscalationPct ?? 0.04;
    const pkgMult = matched?.pkgMultiplier ?? 1.0;
    const rateOffset = matched?.rateOffset ?? 0;

    const yearlyFeesINR = buildYearlySchedule(
      Math.round(baseTuition * feeMult),
      durationYears,
      y1Extra,
      escPct
    );
    const totalCourseFeeINR = yearlyFeesINR.reduce((a, b) => a + b, 0);

    const avgLPA = roundLPA(baseAvgLPA * pkgMult);
    const highLPA = roundLPA(Math.max(avgLPA * 1.4, baseHighLPA * pkgMult));
    const medLPA = roundLPA(Math.min(avgLPA * 0.96, baseMedLPA * pkgMult));
    const ratePct = Math.max(35, Math.min(99, Math.round(baseRate + rateOffset)));

    results.push({
      id: shortName.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
      shortName,
      fullName: matched ? matched.fullName : raw.trim(),
      durationYears,
      yearlyFeesINR,
      totalCourseFeeINR,
      annualAverageFeeINR: Math.round(totalCourseFeeINR / durationYears),
      feeNote:
        y1Extra > 0 && baseTuition > 0
          ? "Year 1 includes refundable security & one-time registration deposit."
          : "Standard tuition schedule across full program duration.",
      placementRatePct: ratePct,
      averagePackageLPA: avgLPA,
      highestPackageLPA: highLPA,
      medianPackageLPA: medLPA,
    });
  }

  return results.sort((a, b) => a.shortName.localeCompare(b.shortName, "en"));
}
