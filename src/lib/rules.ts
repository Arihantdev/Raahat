/**
 * Deadline rules. One place, so a change in the official process is a one-line edit.
 * Source: MHA SOP dated 02.01.2026 (Grievance Redressal Module live from April 2026), as summarised
 * by LiveLaw, law-firm explainers and the SOP text. These are shown to the user as "verify with your bank".
 */
export const RULES = {
  sop: "MHA SOP 02.01.2026",
  verified: false,
  bankUploadDays: 7, // bank re-verifies KYC and uploads the grievance on the GRM
  officerDecisionDays: 15, // investigating officer removes the hold or records reasons
  reviewRequestDays: 15, // account holder may ask for review after a rejection
  districtDecisionDays: 15, // District Grievance Officer decides on the review
  reviewAfterDays: 90, // conditional 90-day rule; ask the bank which date it counts from
} as const;

export type Who = "you" | "bank" | "officer" | "district";

export type TimelineStep = {
  id: "apply" | "upload" | "decide" | "review" | "district" | "ninety";
  who: Who;
  days: number | null;
  due: string | null; // latest ISO date (YYYY-MM-DD), if it can be computed
};

const DAY = 86_400_000;

/** Add whole days to an ISO date, in UTC so DST and time zones never shift the result. */
export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d) + n * DAY;
  return new Date(t).toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const f = fromIso.split("-").map(Number);
  const t = toIso.split("-").map(Number);
  return Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(f[0], f[1] - 1, f[2])) / DAY);
}

export const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** Today in India as YYYY-MM-DD (the people using this are in IST). */
export function todayIST(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/**
 * Latest-date timeline if you apply on `applyDate`. Each stage is assumed to use its full window,
 * so every date is the latest the process allows, not a promise.
 */
export function buildTimeline(applyDate: string, freezeDate: string | null): TimelineStep[] {
  const upload = addDays(applyDate, RULES.bankUploadDays);
  const decide = addDays(upload, RULES.officerDecisionDays);
  const review = addDays(decide, RULES.reviewRequestDays);
  return [
    { id: "apply", who: "you", days: null, due: applyDate },
    { id: "upload", who: "bank", days: RULES.bankUploadDays, due: upload },
    { id: "decide", who: "officer", days: RULES.officerDecisionDays, due: decide },
    { id: "review", who: "you", days: RULES.reviewRequestDays, due: review },
    { id: "district", who: "district", days: RULES.districtDecisionDays, due: null },
    {
      id: "ninety",
      who: "bank",
      days: RULES.reviewAfterDays,
      due: freezeDate && isIsoDate(freezeDate) ? addDays(freezeDate, RULES.reviewAfterDays) : null,
    },
  ];
}

export type Urgency = "past" | "soon" | "later";
export function urgency(due: string, today: string): Urgency {
  const left = daysBetween(today, due);
  return left < 0 ? "past" : left <= 3 ? "soon" : "later";
}
