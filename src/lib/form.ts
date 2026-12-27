import type { Extracted } from "@/lib/extract/schema";
import { SAMPLE_CASE } from "@/lib/sample-case";

/** Editable string form of the case fields. */
export type FormFields = {
  bank: string;
  last4: string;
  balance: string;
  disputed: string;
  freezeDate: string;
};

export const EMPTY_FORM: FormFields = { bank: "", last4: "", balance: "", disputed: "", freezeDate: "" };

export const fromExtracted = (e: Extracted): FormFields => ({
  bank: e.bank ?? "",
  last4: e.accountLast4 ?? "",
  balance: e.balance === null ? "" : String(e.balance),
  disputed: e.disputedAmount === null ? "" : String(e.disputedAmount),
  freezeDate: e.freezeDate ?? "",
});

export const fromSample = (): FormFields => ({
  bank: SAMPLE_CASE.bank,
  last4: SAMPLE_CASE.account.slice(-4),
  balance: String(SAMPLE_CASE.balance),
  disputed: String(SAMPLE_CASE.disputed),
  freezeDate: SAMPLE_CASE.freezeDate,
});

export type FieldKey = keyof FormFields;

/** Which required fields are missing or invalid. Empty array means ready to continue. */
export function problems(f: FormFields): FieldKey[] {
  const bad: FieldKey[] = [];
  const num = (s: string) => s.trim() !== "" && Number.isFinite(Number(s)) && Number(s) >= 0;
  if (!f.bank.trim()) bad.push("bank");
  if (!/^\d{4}$/.test(f.last4)) bad.push("last4");
  if (!num(f.balance)) bad.push("balance");
  if (!num(f.disputed)) bad.push("disputed");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.freezeDate) || Number.isNaN(Date.parse(f.freezeDate))) bad.push("freezeDate");
  return bad;
}
