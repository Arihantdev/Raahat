// Entirely made-up data for demonstration. No real person or account.
export type CaseFields = {
  bank: string;
  account: string; // always masked
  balance: number;
  disputed: number;
  freezeDate: string; // ISO date
  caseType: "goods" | "work" | "stranger";
};

export const SAMPLE_CASE: CaseFields = {
  bank: "Sample Bank of India",
  account: "XXXXXX4821",
  balance: 50000,
  disputed: 10000,
  freezeDate: "2026-12-10",
  caseType: "goods",
};
