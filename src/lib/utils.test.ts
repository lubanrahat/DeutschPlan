import { describe, expect, it } from "vitest";

import {
  formatMinutes,
  initials,
  percentage,
  relativeDueLabel,
  slugify,
  toDateKey,
  todayKey,
} from "@/lib/utils";

describe("formatting helpers", () => {
  it("formats minutes in a human way", () => {
    expect(formatMinutes(0)).toBe("0 min");
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(60)).toBe("1h");
    expect(formatMinutes(90)).toBe("1h 30m");
  });

  it("computes percentages safely", () => {
    expect(percentage(0, 0)).toBe(0);
    expect(percentage(1, 3)).toBe(33);
    expect(percentage(3, 3)).toBe(100);
  });

  it("builds initials from a name", () => {
    expect(initials("Anna Müller")).toBe("AM");
    expect(initials("Rahat")).toBe("R");
    expect(initials("")).toBe("");
  });

  it("slugifies German titles", () => {
    expect(slugify("Der Akkusativ — einfach erklärt")).toBe(
      "der-akkusativ-einfach-erklart",
    );
    expect(slugify("  Übung  ")).toBe("ubung");
  });
});

describe("timezone-aware dates", () => {
  it("uses the supplied timezone rather than UTC day boundaries", () => {
    const date = new Date("2026-01-01T23:30:00.000Z");
    expect(toDateKey(date, "UTC")).toBe("2026-01-01");
    expect(toDateKey(date, "Asia/Dhaka")).toBe("2026-01-02");
    expect(toDateKey(date, "America/Los_Angeles")).toBe("2026-01-01");
  });

  it("returns a YYYY-MM-DD key for today", () => {
    expect(todayKey("UTC")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("relative due labels", () => {
  it("handles missing and past dates", () => {
    expect(relativeDueLabel(null)).toBe("Not scheduled");
    expect(relativeDueLabel(undefined)).toBe("Not scheduled");
    expect(relativeDueLabel(new Date(Date.now() - 86_400_000))).toBe("Due now");
  });

  it("describes near-future dates", () => {
    const tomorrow = new Date(Date.now() + 86_400_000 * 1.2);
    expect(relativeDueLabel(tomorrow)).toBe("Tomorrow");
    const soon = new Date(Date.now() + 86_400_000 * 3);
    expect(relativeDueLabel(soon)).toBe("In 3 days");
  });
});
