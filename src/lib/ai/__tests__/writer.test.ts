import { describe, expect, it } from "vitest";
import { aiExplain, aiStatement, type Caller } from "../writer";
import { templateExplanation } from "@/lib/content";
import { numbersOk } from "@/lib/guard";
import { factsAllowed } from "../writer";
import { toFacts } from "@/lib/facts";

const facts = toFacts({ bank: "Sample Bank of India", last4: "4821", balance: "50000", disputed: "10000", freezeDate: "2026-12-10" })!;
const say = (v: unknown): Caller => async () => v;
const goodEn = {
  headline: "Your case in plain words",
  points: [
    "A hold was placed on your account after a complaint naming ₹10,000.",
    "Your balance is ₹50,000, so ₹40,000 is not in dispute and you can ask to limit the hold.",
    "A freeze is not a finding that you did anything wrong.",
    "The bank has 7 days to upload and the officer 15 days to decide.",
  ],
};

describe("aiExplain guard", () => {
  it("accepts clean English text", async () => {
    expect(await aiExplain(facts, "en", say(goodEn))).toEqual(goodEn);
  });
  it("rejects an invented amount", async () => {
    const bad = { ...goodEn, points: [...goodEn.points, "You will receive ₹25,000 soon."] };
    expect(await aiExplain(facts, "en", say(bad))).toBeNull();
  });
  it("rejects a promise", async () => {
    const bad = { ...goodEn, points: [...goodEn.points, "Your account will be unfrozen."] };
    expect(await aiExplain(facts, "en", say(bad))).toBeNull();
  });
  it("rejects calling the freeze temporary", async () => {
    const bad = { ...goodEn, points: [...goodEn.points, "A freeze is a temporary step."] };
    expect(await aiExplain(facts, "en", say(bad))).toBeNull();
  });
  it("rejects wrong language", async () => {
    expect(await aiExplain(facts, "hi", say(goodEn))).toBeNull();
  });
  it("rejects malformed output", async () => {
    expect(await aiExplain(facts, "en", say({ nope: 1 }))).toBeNull();
  });
});

describe("aiStatement guard", () => {
  const notes = "I sold my old phone to a buyer from an online ad for 10000 rupees and shipped it by courier.";
  it("accepts a faithful rewrite", async () => {
    const out = { statement: "I sold my old phone to a buyer from an online advertisement for ₹10,000 and sent it by courier." };
    expect(await aiStatement(notes, facts, "en", say(out))).toBe(out.statement);
  });
  it("rejects an added number", async () => {
    const out = { statement: "I sold my phone for ₹12,000 on 3 November and shipped it by courier today." };
    expect(await aiStatement(notes, facts, "en", say(out))).toBeNull();
  });
});

describe("fixed template is itself safe", () => {
  it("uses only trusted numbers in both languages", () => {
    for (const lang of ["en", "hi"] as const) {
      const t = templateExplanation(facts, lang);
      const text = [t.headline, ...t.points].join(" ");
      expect(numbersOk(text, factsAllowed(facts))).toBe(true);
    }
  });
});
