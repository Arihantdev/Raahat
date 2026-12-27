/**
 * "Code verifies" step for model-written text: every number in the output must come from the
 * verified facts (or be one of the fixed process numbers). Otherwise the text is rejected and
 * the caller falls back to a fixed template.
 */
const DEVA_DIGITS = "०१२३४५६७८९";

function normalise(text: string): string {
  return text.replace(/[०-९]/g, (c) => String(DEVA_DIGITS.indexOf(c)));
}

export function numbersIn(text: string): string[] {
  const out: string[] = [];
  for (const m of normalise(text).matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    out.push(m[0].replace(/,/g, "").replace(/\.0+$/, ""));
  }
  return out;
}

/** Allowed = every digit run found in the given trusted strings/numbers, plus fixed numbers. */
export function allowedFrom(values: (string | number)[], fixed: number[] = [7, 15, 90]): Set<string> {
  const set = new Set<string>(fixed.map(String));
  for (const v of values) for (const n of numbersIn(String(v))) set.add(n);
  // Dates like 2026-12-10 also appear as "10 Dec 2026": digit runs are enough, and leading zeros are dropped.
  for (const n of [...set]) set.add(String(Number(n)));
  return set;
}

export function numbersOk(text: string, allowed: Set<string>): boolean {
  return numbersIn(text).every((n) => allowed.has(n) || allowed.has(String(Number(n))));
}
