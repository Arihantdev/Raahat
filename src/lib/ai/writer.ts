import { z } from "zod";
import type { Lang } from "@/lib/i18n";
import { type Facts, inr } from "@/lib/facts";
import { allowedFrom, numbersOk } from "@/lib/guard";
import { geminiJson } from "./gemini-json";

const BANNED = /\b(guarantee[sd]?|definitely|certainly|for sure|temporary|temporarily|short-lived|will be (?:released|unfrozen|refunded)|you will get)\b|अस्थायी|गारंटी|पक्का|ज़रूर मिलेगा|निश्चित रूप से/i;
const HAS_DEVA = /[\u0900-\u097F]/;

/** Text is acceptable only if it is in the right language, makes no promises and invents no numbers. */
export function textOk(text: string, lang: Lang, allowed: Set<string>): boolean {
  if (BANNED.test(text)) return false;
  if (lang === "hi" && !HAS_DEVA.test(text)) return false;
  if (lang === "en" && HAS_DEVA.test(text)) return false;
  return numbersOk(text, allowed);
}

export type Caller = (args: { system: string; user: string; schema: unknown }) => Promise<unknown>;

const defaultCaller: Caller = ({ system, user, schema }) => geminiJson({ system, parts: [{ text: user }], schema, timeoutMs: 30_000 });

const langName = (l: Lang) => (l === "hi" ? "simple Hindi (Devanagari script)" : "simple English");

const COMMON_RULES = `Rules:
- Use ASCII digits (0-9) only. Write money as ₹ with Indian commas, for example ₹50,000.
- Do not number your points and do not use lists inside a sentence.
- Use only the facts given. Never invent a number, date, name, law, court or outcome.
- Do not say whether the person is guilty or innocent. Do not promise or predict any result.
- Do not say how long the freeze will last or call it temporary: that is not known.
- This is guidance, not legal advice.`;

/* ---------- Explanation ---------- */

const ExplainSchema = z.object({
  headline: z.string().min(1).max(80),
  points: z.array(z.string().min(1).max(260)).min(3).max(6),
});
const EXPLAIN_JSON_SCHEMA = {
  type: "object",
  properties: { headline: { type: "string" }, points: { type: "array", items: { type: "string" } } },
  required: ["headline", "points"],
};

export function factsAllowed(f: Facts, extra: string[] = []) {
  return allowedFrom([f.bank, f.last4, f.balance, f.disputed, f.undisputed, f.freezeDate, inr(f.balance), inr(f.disputed), inr(f.undisputed), ...extra]);
}

/** Returns validated text from the model, or null if anything is off (caller then uses the template). */
export async function aiExplain(f: Facts, lang: Lang, call: Caller = defaultCaller) {
  const system = `You explain a frozen bank account to an ordinary person in India, in ${langName(lang)}, kindly and plainly.
Write a short headline and 4 to 5 short points (each under 220 characters). Cover: what happened and the amounts; that only the disputed amount is named, so the rest is not in dispute and they can ask that the hold be limited to it; that a freeze is not a finding of wrongdoing; that the bank has 7 days to upload their application and the investigating officer 15 days to decide; and that, because they sold goods, the sale record and the matching payment are their best proof.
${COMMON_RULES}`;
  const user = JSON.stringify({
    bank: f.bank,
    accountLast4: f.last4,
    balance: f.balance,
    disputedAmount: f.disputed,
    undisputedAmount: f.undisputed,
    freezeDate: f.freezeDate,
    caseType: "sold goods",
  });
  const raw = await call({ system, user, schema: EXPLAIN_JSON_SCHEMA });
  const parsed = ExplainSchema.safeParse(raw);
  if (!parsed.success) return null;
  const allowed = factsAllowed(f);
  const all = [parsed.data.headline, ...parsed.data.points];
  return all.every((t) => textOk(t, lang, allowed)) ? parsed.data : null;
}

/* ---------- Statement drafting ---------- */

const StatementSchema = z.object({ statement: z.string().min(20).max(1200) });
const STATEMENT_JSON_SCHEMA = { type: "object", properties: { statement: { type: "string" } }, required: ["statement"] };

export async function aiStatement(notes: string, f: Facts, lang: Lang, call: Caller = defaultCaller) {
  const system = `You turn a person's own rough notes into a short, formal, first-person statement for a bank application, in ${langName(lang)}.
Write 3 to 5 sentences. Keep every fact exactly as in the notes. Add nothing that is not in the notes.
Describe only what the person did (what was sold or done, how they were paid, how it was delivered). Do not mention the bank, the account balance, the freeze or any amount unless the notes mention it: the letter states those elsewhere.
${COMMON_RULES}`;
  const user = JSON.stringify({ notes });
  const raw = await call({ system, user, schema: STATEMENT_JSON_SCHEMA });
  const parsed = StatementSchema.safeParse(raw);
  if (!parsed.success) return null;
  const allowed = allowedFrom([notes]); // only numbers the person wrote themselves
  return textOk(parsed.data.statement, lang, allowed) ? parsed.data.statement : null;
}
