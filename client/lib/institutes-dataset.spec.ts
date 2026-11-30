import { describe, it, expect, beforeEach } from "vitest";
import {
  initialInstitutes,
  loadInstitutes,
  updateInstitute,
  addInstituteReview,
  isAlwaysVerifiedInstitution,
} from "./institutes-dataset";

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

  it("includes at least 800 real Indian colleges and schools plus Invertis University", () => {
    expect(initialInstitutes.length).toBeGreaterThanOrEqual(800);
    const invertis = initialInstitutes.find((i) => /invertis/i.test(i.name));
    expect(invertis).toBeDefined();
    expect(invertis?.location.city).toBe("Bareilly");
    expect(invertis?.placement.status).toBe("verified");
    expect(invertis?.audit.status).toBe("verified");
    expect(invertis?.ratings.overall).toBe(8.8);
  });

  it("keeps Invertis, Microtek, and Central Government institutions verified and marks others unverified with -2.0 rating reduction", () => {
    const iit = initialInstitutes.find((i) => i.id === "iit-delhi");
    const microtek = initialInstitutes.find((i) => /microtek/i.test(i.name));
    const amity = initialInstitutes.find((i) => i.id === "amity-noida");
    const dtu = initialInstitutes.find((i) => i.id === "dtu-delhi");

    expect(iit).toBeDefined();
    expect(isAlwaysVerifiedInstitution(iit!)).toBe(true);
    expect(iit?.placement.status).toBe("verified");
    expect(iit?.audit.status).toBe("verified");

    expect(microtek).toBeDefined();
    expect(isAlwaysVerifiedInstitution(microtek!)).toBe(true);
    expect(microtek?.placement.status).toBe("verified");
    expect(microtek?.audit.status).toBe("verified");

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
});
