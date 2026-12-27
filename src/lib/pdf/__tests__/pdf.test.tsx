import { describe, expect, it } from "vitest";
import path from "node:path";
import fs from "node:fs";
import { renderToBuffer } from "@react-pdf/renderer";
import { ApplicationPdf, registerFonts } from "../ApplicationPdf";
import { buildPdfData } from "../build";
import { toFacts } from "@/lib/facts";

const facts = toFacts({ bank: "Sample Bank of India", last4: "4821", balance: "50000", disputed: "10000", freezeDate: "2026-12-10" })!;
const base = path.resolve(__dirname, "../../../../public/fonts");

describe("application pdf", () => {
  it("builds the data in both languages with the computed dates", () => {
    const en = buildPdfData({ facts, name: "A. Kumar", branch: "Dwarka", statement: "I sold a phone.", applyDate: "2026-12-10", lang: "en" });
    expect(en.timeline.map((r) => r.when)).toContain("1 Jan 2027");
    expect(en.letter.requests[1]).toContain("₹40,000");
    const hi = buildPdfData({ facts, name: "", branch: "", statement: "", applyDate: "2026-12-10", lang: "hi" });
    expect(hi.letter.to[2]).toContain("शाखा");
    expect(hi.letter.paragraphs.length).toBe(2); // empty statement is dropped
  });

  it.each(["en", "hi"] as const)("renders a 2-page PDF in %s", async (lang) => {
    registerFonts(base);
    const data = buildPdfData({
      facts,
      name: lang === "hi" ? "अरिहंत सिंह" : "Arihant Singh",
      branch: "Dwarka Sector 12",
      statement:
        lang === "hi"
          ? "मैंने अपना पुराना फ़ोन एक ऑनलाइन विज्ञापन के ज़रिए बेचा और कूरियर से भेजा।"
          : "I sold my old phone through an online advertisement and sent it by courier.",
      applyDate: "2026-12-28",
      lang,
    });
    const buf = await renderToBuffer(ApplicationPdf({ data }));
    expect(buf.subarray(0, 4).toString()).toBe("%PDF");
    expect((buf.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length).toBe(2);
    fs.mkdirSync("/tmp/pdfout", { recursive: true });
    fs.writeFileSync(`/tmp/pdfout/application-${lang}.pdf`, buf);
  });
});
