import type { Lang } from "@/lib/i18n";
import { type Facts, fmtDate, inr } from "@/lib/facts";
import { RULES, buildTimeline } from "@/lib/rules";
import { CHECKLIST_GOODS, TIMELINE_TEXT, WHO_LABEL, buildLetter } from "@/lib/content";
import type { PdfData } from "./ApplicationPdf";

export type PdfInput = {
  facts: Facts;
  name: string;
  branch: string;
  statement: string;
  applyDate: string;
  lang: Lang;
};

const T = {
  en: {
    checklistTitle: "Proof checklist",
    checklistHint: "Tick each item as you collect it. Take originals and two photocopies.",
    essential: "Most important",
    timelineTitle: "Deadlines",
    timelineHint: "Latest dates if you apply on the date shown. Each step may finish earlier. Verify the process with your bank.",
    footer: `Prepared with Raahat (${RULES.sop}). Guidance only, not legal advice. Nothing was filed on your behalf.`,
    after: "within 15 days of your request",
  },
  hi: {
    checklistTitle: "सबूतों की सूची",
    checklistHint: "हर चीज़ जुटाते हुए निशान लगाएँ। असली कागज़ात और दो फ़ोटोकॉपी साथ रखें।",
    essential: "सबसे ज़रूरी",
    timelineTitle: "समय-सीमाएँ",
    timelineHint: "दी गई तारीख को आवेदन करने पर आख़िरी तारीखें। हर चरण पहले भी पूरा हो सकता है। प्रक्रिया अपने बैंक से जाँच लें।",
    footer: `राहत से तैयार (${RULES.sop})। केवल मार्गदर्शन, कानूनी सलाह नहीं। आपकी ओर से कुछ दाखिल नहीं किया गया है।`,
    after: "आपकी माँग के 15 दिन के भीतर",
  },
} as const;

/** Assemble everything the PDF shows. Pure, so it is easy to test. */
export function buildPdfData(i: PdfInput): PdfData {
  const t = T[i.lang];
  const items = CHECKLIST_GOODS;
  const letter = buildLetter(
    {
      facts: i.facts,
      name: i.name,
      branch: i.branch,
      statement: i.statement,
      date: i.applyDate,
      enclosures: items.filter((c) => c.essential).map((c) => c.title[i.lang]),
    },
    i.lang,
  );
  const timeline = buildTimeline(i.applyDate, i.facts.freezeDate).map((s) => ({
    title: TIMELINE_TEXT[s.id].title[i.lang],
    who: WHO_LABEL[s.who][i.lang],
    when: s.due ? fmtDate(s.due, i.lang) : t.after,
    note: TIMELINE_TEXT[s.id].note[i.lang],
  }));
  return {
    lang: i.lang,
    letter,
    letterDate: fmtDate(i.applyDate, i.lang),
    checklistTitle: t.checklistTitle,
    checklistHint: t.checklistHint,
    essentialLabel: t.essential,
    checklist: items.map((c) => ({ title: c.title[i.lang], essential: c.essential })),
    timelineTitle: t.timelineTitle,
    timelineHint: t.timelineHint,
    timeline,
    footer: t.footer,
  };
}

/** Browser only: build the PDF and return a Blob. Imported lazily so the library loads on demand. */
export async function makePdfBlob(input: PdfInput): Promise<Blob> {
  const [{ pdf }, { ApplicationPdf, registerFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./ApplicationPdf"),
  ]);
  registerFonts("/fonts");
  const data = buildPdfData(input);
  return pdf(ApplicationPdf({ data })).toBlob();
}

export { inr };
