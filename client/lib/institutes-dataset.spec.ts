import { describe, it, expect, beforeEach } from "vitest";
import {
  initialInstitutes,
  loadInstitutes,
  updateInstitute,
  addInstituteReview,
  isAlwaysVerifiedInstitution,
  compareInstitutes,
  queryInstitutes,
  formatPackageLPA,
  formatBudgetINR,
} from "./institutes-dataset";
import { EXTENDED_CAREER_GOALS_900 } from "./career-goals-900";
import { CAREERMAP_LANGUAGES } from "./languages-catalog";
import { getInstituteCourseBreakdowns } from "./course-economics";

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("institutes-dataset governance, expansion & persistence", () => {
  beforeEach(() => {
    const mockStorage = createMockStorage();
    (globalThis as any).localStorage = mockStorage;
  });

  it("includes 2,400+ Indian & International colleges and schools plus Invertis University", () => {
    expect(initialInstitutes.length).toBeGreaterThanOrEqual(2400);
    const invertis = initialInstitutes.find((i) => /invertis/i.test(i.name));
    expect(invertis).toBeDefined();
    expect(invertis?.location.city).toBe("Bareilly");
    expect(invertis?.placement.status).toBe("unverified");
    expect(invertis?.audit.status).toBe("unverified");
    const oxford = initialInstitutes.find((i) => /university of oxford/i.test(i.name));
    expect(oxford).toBeDefined();
    expect(oxford?.placement.status).toBe("verified");
    expect(oxford?.audit.status).toBe("verified");
  });

  it("keeps Central Government & Premier Global universities verified and marks private/state/others unverified with distinct student rating", () => {
    const iit = initialInstitutes.find((i) => i.id === "iit-delhi");
    const microtek = initialInstitutes.find((i) => /microtek/i.test(i.name));
    const amity = initialInstitutes.find((i) => i.id === "amity-noida");
    const dtu = initialInstitutes.find((i) => i.id === "dtu-delhi");

    expect(iit).toBeDefined();
    expect(isAlwaysVerifiedInstitution(iit!)).toBe(true);
    expect(iit?.placement.status).toBe("verified");
    expect(iit?.audit.status).toBe("verified");
    expect(iit?.studentCommunityRating).toBeDefined();
    expect(iit?.studentCommunityRating).not.toBe(iit?.ratings.overall);

    expect(microtek).toBeDefined();
    expect(isAlwaysVerifiedInstitution(microtek!)).toBe(false);
    expect(microtek?.placement.status).toBe("unverified");
    expect(microtek?.audit.status).toBe("unverified");

    expect(amity).toBeDefined();
    expect(amity?.placement.status).toBe("unverified");
    expect(amity?.audit.status).toBe("unverified");
    expect(amity?.ratings.overall).toBe(6.4);

    expect(dtu).toBeDefined();
    expect(dtu?.placement.status).toBe("unverified");
    expect(dtu?.audit.status).toBe("unverified");
    expect(dtu?.ratings.overall).toBe(7.4);
  });

  it("persists admin advantages & disadvantages edits cleanly across loadInstitutes calls", () => {
    const amity = loadInstitutes().find((i) => i.id === "amity-noida")!;
    updateInstitute({
      ...amity,
      advantages: ["Custom Admin Strength 1", ...amity.advantages],
      disadvantages: ["Custom Admin Consideration 1", ...amity.disadvantages],
    });

    const reloaded = loadInstitutes().find((i) => i.id === "amity-noida")!;
    expect(reloaded.advantages).toContain("Custom Admin Strength 1");
    expect(reloaded.disadvantages).toContain("Custom Admin Consideration 1");
  });

  it("stores 10-star direct student review ratings cleanly", () => {
    addInstituteReview("invertis-university-bareilly", {
      studentName: "Riya Sharma",
      studentEmail: "riya@example.com",
      studentRole: "Campus & Hostel",
      ratingOutOf10: 9,
      starRating: 9,
      comment: "Supportive placement cell and clean residential campus.",
    });

    const inv = loadInstitutes().find((i) => i.id === "invertis-university-bareilly")!;
    expect(inv.reviews.length).toBeGreaterThan(0);
    expect(inv.reviews[0].ratingOutOf10).toBe(9);
    expect(inv.reviews[0].starRating).toBe(9);
  });

  it("provides 900+ career goals, international country filters, compare matrices, and sorted 39-language catalog", () => {
    expect(EXTENDED_CAREER_GOALS_900.length).toBeGreaterThanOrEqual(900);
    const intl = queryInstitutes({ country: "United Kingdom" });
    expect(intl.length).toBeGreaterThanOrEqual(20);
    const cmp = compareInstitutes(["iit-delhi", "invertis-university-bareilly"]);
    expect(cmp.institutes.length).toBe(2);
    expect(cmp.institutes[0].placement.status).toBe("verified");
    expect(cmp.institutes[1].placement.status).toBe("unverified");

    expect(CAREERMAP_LANGUAGES.length).toBe(39);
    const sorted = [...CAREERMAP_LANGUAGES].sort((a, b) =>
      a.englishName.localeCompare(b.englishName, "en")
    );
    expect(CAREERMAP_LANGUAGES.map((l) => l.code)).toEqual(sorted.map((l) => l.code));
  });

  it("computes alphabetically sorted course/stream year-by-year fees and synced course placements", () => {
    const iit = initialInstitutes.find((i) => i.id === "iit-delhi")!;
    const collegeCourses = getInstituteCourseBreakdowns(iit);
    expect(collegeCourses.length).toBeGreaterThanOrEqual(2);
    const sortedNames = [...collegeCourses.map((c) => c.shortName)].sort((a, b) =>
      a.localeCompare(b, "en")
    );
    expect(collegeCourses.map((c) => c.shortName)).toEqual(sortedNames);
    collegeCourses.forEach((c) => {
      expect(c.yearlyFeesINR.length).toBe(c.durationYears);
      expect(c.yearlyFeesINR.reduce((a, b) => a + b, 0)).toBe(c.totalCourseFeeINR);
      expect(c.averagePackageLPA).toBeGreaterThan(0);
    });

    const school = initialInstitutes.find((i) => i.type === "school")!;
    const schoolStreams = getInstituteCourseBreakdowns(school);
    expect(schoolStreams.length).toBeGreaterThanOrEqual(4);
    const intlAll = queryInstitutes({ country: "International" });
    expect(intlAll.length).toBeGreaterThanOrEqual(300);

    expect(formatPackageLPA(128)).toBe("₹1.28 Cr");
    expect(formatPackageLPA(18.5)).toBe("₹18.5 LPA");
    expect(formatBudgetINR(50000)).toBe("₹50K");
    expect(formatBudgetINR(800000)).toBe("₹8L");
    expect(formatBudgetINR(10000000)).toBe("₹1 Cr");
    const upTo1Cr = queryInstitutes({ maxFee: 10000000 });
    expect(upTo1Cr.length).toBeGreaterThanOrEqual(queryInstitutes({ maxFee: 5000000 }).length);
  });
});
