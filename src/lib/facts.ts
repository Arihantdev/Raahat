import type { Lang } from "./i18n";
import { isIsoDate } from "./rules";

export type Facts = {
  bank: string;
  last4: string;
  balance: number;
  disputed: number;
  undisputed: number; // balance - disputed, computed here, never by the model
  freezeDate: string;
};

export type FactInput = { bank: string; last4: string; balance: string; disputed: string; freezeDate: string };

/** Build verified facts from form strings; null if any required value is invalid. */
export function toFacts(f: FactInput): Facts | null {
  const balance = Number(f.balance);
  const disputed = Number(f.disputed);
  if (
    !f.bank.trim() ||
    !/^\d{4}$/.test(f.last4) ||
    f.balance.trim() === "" ||
    f.disputed.trim() === "" ||
    !Number.isFinite(balance) ||
    !Number.isFinite(disputed) ||
    balance < 0 ||
    disputed < 0 ||
    !isIsoDate(f.freezeDate)
  )
    return null;
  return {
    bank: f.bank.trim().slice(0, 80),
    last4: f.last4,
    balance,
    disputed,
    undisputed: Math.max(0, balance - disputed),
    freezeDate: f.freezeDate,
  };
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function fmtDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: lang === "hi" ? "long" : "short", // short Hindi month names ("दिस॰") read awkwardly
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
