import { describe, expect, it } from "vitest";
import { addDays, buildTimeline, daysBetween, todayIST, urgency, isIsoDate } from "../rules";
import { toFacts, inr } from "../facts";
import { allowedFrom, numbersIn, numbersOk } from "../guard";

describe("dates", () => {
  it("adds days across month, year and leap boundaries", () => {
    expect(addDays("2026-12-10", 7)).toBe("2026-12-17");
    expect(addDays("2026-12-17", 15)).toBe("2027-01-01");
    expect(addDays("2027-01-01", 15)).toBe("2027-01-16");
    expect(addDays("2028-02-27", 3)).toBe("2028-03-01"); // 2028 is a leap year
    expect(addDays("2027-02-27", 3)).toBe("2027-03-02");
  });
  it("counts days between dates", () => {
    expect(daysBetween("2026-12-27", "2027-01-03")).toBe(7);
    expect(daysBetween("2027-01-03", "2026-12-27")).toBe(-7);
  });
  it("validates ISO dates", () => {
    expect(isIsoDate("2026-12-10")).toBe(true);
    expect(isIsoDate("10/12/2026")).toBe(false);
    expect(isIsoDate("2026-13-40")).toBe(false);
  });
  it("gives today's date in India, not UTC", () => {
    // 20:00 UTC on 27 Dec is already 01:30 on 28 Dec in India
    expect(todayIST(new Date("2026-12-27T20:00:00Z"))).toBe("2026-12-28");
    expect(todayIST(new Date("2026-12-27T10:00:00Z"))).toBe("2026-12-27");
  });
});

describe("timeline", () => {
  const tl = buildTimeline("2026-12-10", "2026-12-10");
  const due = (id: string) => tl.find((s) => s.id === id)?.due;
  it("computes the latest date at each stage", () => {
    expect(due("apply")).toBe("2026-12-10");
    expect(due("upload")).toBe("2026-12-17");
    expect(due("decide")).toBe("2027-01-01");
    expect(due("review")).toBe("2027-01-16");
    expect(due("ninety")).toBe("2027-03-10");
  });
  it("leaves the district step relative (depends on when you ask)", () => {
    expect(due("district")).toBeNull();
  });
  it("omits the 90-day date when there is no valid freeze date", () => {
    expect(buildTimeline("2026-12-10", null).find((s) => s.id === "ninety")?.due).toBeNull();
  });
  it("classifies urgency", () => {
    expect(urgency("2026-12-26", "2026-12-27")).toBe("past");
    expect(urgency("2026-12-29", "2026-12-27")).toBe("soon");
    expect(urgency("2027-01-20", "2026-12-27")).toBe("later");
  });
});

describe("facts", () => {
  const ok = { bank: "Sample Bank", last4: "4821", balance: "50000", disputed: "10000", freezeDate: "2026-12-10" };
  it("computes the undisputed amount in code", () => {
    const f = toFacts(ok);
    expect(f?.undisputed).toBe(40000);
    expect(inr(50000)).toBe("₹50,000");
  });
  it("rejects bad input", () => {
    expect(toFacts({ ...ok, last4: "48" })).toBeNull();
    expect(toFacts({ ...ok, balance: "-1" })).toBeNull();
    expect(toFacts({ ...ok, freezeDate: "yesterday" })).toBeNull();
    expect(toFacts({ ...ok, bank: "  " })).toBeNull();
  });
  it("never goes negative when disputed exceeds balance", () => {
    expect(toFacts({ ...ok, balance: "5000", disputed: "10000" })?.undisputed).toBe(0);
  });
});

describe("number guard", () => {
  const allowed = allowedFrom(["Sample Bank", "4821", 50000, 10000, 40000, "2026-12-10"]);
  it("reads Indian-formatted and Hindi digits", () => {
    expect(numbersIn("₹50,000 और ₹१०,०००")).toEqual(["50000", "10000"]);
  });
  it("accepts text that only uses trusted numbers", () => {
    expect(numbersOk("Your balance is ₹50,000 and ₹10,000 is named. The bank has 7 days, the officer 15 days.", allowed)).toBe(true);
    expect(numbersOk("Frozen on 10 Dec 2026, account ending 4821.", allowed)).toBe(true);
  });
  it("rejects invented numbers", () => {
    expect(numbersOk("You will get ₹25,000 back in 30 days.", allowed)).toBe(false);
    expect(numbersOk("Your balance is ₹99,999.", allowed)).toBe(false);
  });
  it("rejects numbered lists so nothing hides in numbering", () => {
    expect(numbersOk("1. Do this 2. Do that", allowed)).toBe(false);
  });
});
