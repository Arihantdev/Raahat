import { describe, expect, it } from "vitest";
import { extractFields } from "../index";
import { maskAccount, scrubLongNumbers } from "../mask";
import { allow } from "@/lib/ratelimit";

const files = [{ mime: "image/png", data: "AAAA" }];
const good = {
  bank: "Sample Bank of India",
  accountLast4: "4821",
  balance: 50000,
  disputedAmount: 10000,
  freezeDate: "2026-12-10",
  documentsSeen: ["bank_message"],
  unreadable: false,
};

describe("extractFields", () => {
  it("passes a clean answer through", async () => {
    expect(await extractFields(files, async () => good)).toEqual(good);
  });

  it("cuts a long account number to the last 4 digits", async () => {
    const r = await extractFields(files, async () => ({ ...good, accountLast4: "1234567890124821" }));
    expect(r.accountLast4).toBe("4821");
  });

  it("scrubs long numbers that leak into the bank name", async () => {
    const r = await extractFields(files, async () => ({ ...good, bank: "SBI A/c 123456789012" }));
    expect(r.bank).not.toMatch(/\d{5,}/);
  });

  it("nulls one invalid field and keeps the rest", async () => {
    const r = await extractFields(files, async () => ({ ...good, freezeDate: "10/12/2026", balance: -5 }));
    expect(r.freezeDate).toBeNull();
    expect(r.balance).toBeNull();
    expect(r.disputedAmount).toBe(10000);
    expect(r.bank).toBe("Sample Bank of India");
  });

  it("returns all-null when the model returns junk", async () => {
    const r = await extractFields(files, async () => "nonsense");
    expect(r.balance).toBeNull();
    expect(r.unreadable).toBe(true);
  });

  it("propagates caller errors", async () => {
    await expect(
      extractFields(files, async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
  });
});

describe("mask", () => {
  it("masks to last 4", () => {
    expect(maskAccount("4821")).toBe("XXXXXX4821");
    expect(maskAccount(null)).toBe("");
    expect(maskAccount("12")).toBe("");
  });
  it("scrubs long digit runs but keeps short numbers", () => {
    expect(scrubLongNumbers("a/c 1234 5678 9012")).toBe("a/c XXXX9012");
    expect(scrubLongNumbers("branch 42")).toBe("branch 42");
  });
});

describe("rate limit", () => {
  it("blocks after max and recovers after the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(allow("k", 3, 1000, t + i)).toBe(true);
    expect(allow("k", 3, 1000, t + 5)).toBe(false);
    expect(allow("k", 3, 1000, t + 5000)).toBe(true);
  });
});
