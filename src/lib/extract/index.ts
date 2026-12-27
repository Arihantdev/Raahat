import { ExtractedSchema, type Extracted, type UploadFile } from "./schema";
import { scrubLongNumbers } from "./mask";
import { callGemini, type ModelCaller } from "./gemini";

export { AiConfigError, AiCallError } from "./gemini";

const EMPTY: Extracted = {
  bank: null,
  accountLast4: null,
  balance: null,
  disputedAmount: null,
  freezeDate: null,
  documentsSeen: [],
  unreadable: true,
};

/**
 * Read documents into fields. The model only proposes values: everything is validated
 * with zod, account numbers are cut to 4 digits, and anything invalid becomes null.
 */
export async function extractFields(
  files: UploadFile[],
  caller: ModelCaller = callGemini,
): Promise<Extracted> {
  const raw = await caller(files);

  // Tolerate one bad field instead of rejecting the whole answer.
  const obj = typeof raw === "object" && raw !== null ? { ...(raw as Record<string, unknown>) } : {};
  if (typeof obj.accountLast4 === "string") {
    const digits = obj.accountLast4.replace(/\D/g, "");
    obj.accountLast4 = digits.length >= 4 ? digits.slice(-4) : null;
  }
  if (typeof obj.bank === "string") obj.bank = scrubLongNumbers(obj.bank).trim() || null;

  const whole = ExtractedSchema.safeParse(obj);
  if (whole.success) return whole.data;

  const out: Extracted = { ...EMPTY, unreadable: false };
  for (const key of Object.keys(ExtractedSchema.shape) as (keyof Extracted)[]) {
    const field = ExtractedSchema.shape[key];
    const one = field.safeParse(obj[key]);
    if (one.success) (out as Record<string, unknown>)[key] = one.data;
  }
  // Nothing usable came back: say so instead of presenting an empty result as a read.
  const found = [out.bank, out.accountLast4, out.balance, out.disputedAmount, out.freezeDate];
  if (found.every((v) => v === null)) out.unreadable = true;
  return out;
}
