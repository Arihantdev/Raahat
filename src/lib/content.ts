import type { Lang } from "./i18n";
import { fmtDate, inr, type Facts } from "./facts";
import { RULES } from "./rules";

type L = Record<Lang, string>;

/* ---------- Proof checklist (case type: sold goods) ---------- */

export type CheckItem = { id: string; essential: boolean; title: L; why: L };

export const CHECKLIST_GOODS: CheckItem[] = [
  {
    id: "kyc",
    essential: true,
    title: { en: "ID and KYC documents, plus a passport-size photo", hi: "पहचान और KYC दस्तावेज़, साथ में पासपोर्ट साइज़ फ़ोटो" },
    why: { en: "The bank re-verifies your KYC before it registers your grievance.", hi: "बैंक आपकी शिकायत दर्ज करने से पहले KYC दोबारा जाँचता है।" },
  },
  {
    id: "notice",
    essential: true,
    title: { en: "The bank's freeze or lien message or notice", hi: "बैंक का फ्रीज़ या लियन का संदेश या नोटिस" },
    why: { en: "Shows the date and the amount of the hold.", hi: "इससे रोक की तारीख और राशि पता चलती है।" },
  },
  {
    id: "statement",
    essential: true,
    title: { en: "Bank statement for the last 6 months", hi: "पिछले 6 महीनों का बैंक स्टेटमेंट" },
    why: { en: "Shows the disputed payment sits among your normal account activity.", hi: "दिखाता है कि विवादित भुगतान आपके सामान्य लेन-देन के बीच है।" },
  },
  {
    id: "sale",
    essential: true,
    title: { en: "Proof of the sale: listing or ad, chat with the buyer, invoice or order", hi: "बिक्री का सबूत: लिस्टिंग या विज्ञापन, खरीदार से चैट, बिल या ऑर्डर" },
    why: { en: "Shows you sold real goods at an agreed price.", hi: "दिखाता है कि आपने तय दाम पर असली सामान बेचा।" },
  },
  {
    id: "match",
    essential: true,
    title: { en: "The UPI or bank entry for the payment, matching the disputed amount", hi: "विवादित राशि से मेल खाता UPI या बैंक एंट्री" },
    why: { en: "Links the sale to the exact money that was named in the complaint.", hi: "बिक्री को उसी रकम से जोड़ता है जो शिकायत में बताई गई है।" },
  },
  {
    id: "delivery",
    essential: false,
    title: { en: "Delivery proof: courier receipt, tracking, photos of the item sent", hi: "डिलीवरी का सबूत: कूरियर रसीद, ट्रैकिंग, भेजे गए सामान की फ़ोटो" },
    why: { en: "Shows the goods reached the buyer.", hi: "दिखाता है कि सामान खरीदार तक पहुँचा।" },
  },
  {
    id: "buyer",
    essential: false,
    title: { en: "Buyer details: name, phone number, profile or handle", hi: "खरीदार का विवरण: नाम, फ़ोन नंबर, प्रोफ़ाइल या हैंडल" },
    why: { en: "Lets the officer contact the buyer to confirm the deal.", hi: "अधिकारी खरीदार से संपर्क कर सौदे की पुष्टि कर सकता है।" },
  },
  {
    id: "complaint",
    essential: false,
    title: { en: "Complaint acknowledgement number, if you or the bank have it", hi: "शिकायत की पावती संख्या, अगर आपके या बैंक के पास हो" },
    why: { en: "Helps the bank find your case on the portal quickly.", hi: "बैंक को पोर्टल पर आपका केस जल्दी मिलता है।" },
  },
];

/* ---------- When to get a lawyer ---------- */

export const LAWYER_TRIGGERS: L[] = [
  { en: "The officer rejects your grievance and the district officer also rejects your review.", hi: "अधिकारी आपकी शिकायत खारिज कर दे और ज़िला अधिकारी भी आपकी समीक्षा खारिज कर दे।" },
  { en: "The bank does not register your grievance within 7 days of your application.", hi: "आवेदन के 7 दिन के भीतर बैंक आपकी शिकायत दर्ज न करे।" },
  { en: "You received a police notice, FIR or court order about this money.", hi: "इस पैसे के बारे में आपको पुलिस नोटिस, FIR या अदालती आदेश मिला हो।" },
  { en: "It is a business or current account, or more than one of your accounts is frozen.", hi: "यह व्यवसाय या चालू खाता है, या आपके एक से ज़्यादा खाते फ्रीज़ हैं।" },
];

/* ---------- Fixed explanation (used when the AI is unavailable or its text fails checks) ---------- */

export type Explanation = { headline: string; points: string[] };

export function templateExplanation(f: Facts, lang: Lang): Explanation {
  const date = fmtDate(f.freezeDate, lang);
  if (lang === "hi") {
    return {
      headline: "आपका केस सरल शब्दों में",
      points: [
        `${date} को आपके ${f.bank} खाते (अंतिम चार अंक ${f.last4}) पर साइबर-फ्रॉड शिकायत के बाद रोक लगाई गई। शिकायत में ${inr(f.disputed)} का नाम है।`,
        `आपके खाते में ${inr(f.balance)} हैं। शिकायत में सिर्फ़ ${inr(f.disputed)} का ज़िक्र है, यानी ${inr(f.undisputed)} विवाद में नहीं हैं। आप कह सकते हैं कि रोक सिर्फ़ विवादित राशि तक सीमित रखी जाए।`,
        "फ्रीज़ का मतलब यह नहीं कि आपने कुछ गलत किया। शिकायत में जिस खाते तक पैसे का निशान पहुँचता है, उस पर रोक लग जाती है। आप समीक्षा माँग सकते हैं।",
        `आप बैंक शाखा में आवेदन और सबूत देते हैं। बैंक के पास शिकायत पोर्टल पर डालने के लिए ${RULES.bankUploadDays} दिन हैं और जाँच अधिकारी के पास फ़ैसले के लिए ${RULES.officerDecisionDays} दिन।`,
        "आपने सामान बेचा था, इसलिए आपका सबसे मज़बूत सबूत बिक्री का रिकॉर्ड और वह भुगतान है जो विवादित राशि से मेल खाता है।",
      ],
    };
  }
  return {
    headline: "Your case in plain words",
    points: [
      `On ${date}, a hold was placed on your ${f.bank} account (ending ${f.last4}) after a cyber-fraud complaint. The complaint names ${inr(f.disputed)}.`,
      `Your balance is ${inr(f.balance)}. Only ${inr(f.disputed)} is named, so ${inr(f.undisputed)} is not in dispute. You can ask that the hold be limited to the disputed amount.`,
      "A freeze is not a finding that you did anything wrong. It is placed on an account that a complaint's money trail reaches, and you can ask for a review.",
      `You give an application and proofs at your bank branch. The bank has ${RULES.bankUploadDays} days to upload it to the grievance portal, and the investigating officer has ${RULES.officerDecisionDays} days to decide.`,
      "You sold goods, so your strongest proof is the sale record and the payment that matches the disputed amount.",
    ],
  };
}

/* ---------- The application letter (used for the PDF) ---------- */

export type LetterInput = {
  facts: Facts;
  name: string;
  branch: string;
  statement: string;
  date: string; // ISO date of the application
  enclosures: string[]; // checklist titles in this language
};

export type Letter = {
  title: string;
  to: string[];
  subject: string;
  salutation: string;
  paragraphs: string[];
  requestsTitle: string;
  requests: string[];
  enclosuresTitle: string;
  enclosures: string[];
  closing: string;
  signLabel: string;
  dateLabel: string;
  placeholderName: string;
};

export function buildLetter(i: LetterInput, lang: Lang): Letter {
  const f = i.facts;
  const date = fmtDate(f.freezeDate, lang);
  const name = i.name.trim();
  const branch = i.branch.trim();
  if (lang === "hi") {
    return {
      title: "आवेदन",
      to: ["शाखा प्रबंधक", f.bank, branch || "____________ शाखा"],
      subject: `खाता (अंतिम 4 अंक ${f.last4}) पर लगी रोक हटाने तथा शिकायत निवारण पोर्टल पर शिकायत दर्ज करने हेतु आवेदन (MHA SOP दिनांक 02.01.2026)`,
      salutation: "महोदय/महोदया,",
      paragraphs: [
        `मैं, ${name || "____________"}, आपकी शाखा में खाता (अंतिम 4 अंक ${f.last4}) धारक हूँ। ${date} को साइबर-अपराध शिकायत के आधार पर मेरे खाते पर रोक लगाई गई। शिकायत में विवादित राशि ${inr(f.disputed)} बताई गई है, जबकि मेरे खाते में ${inr(f.balance)} हैं।`,
        i.statement.trim(),
        "मैं पुष्टि करता/करती हूँ कि मैंने कोई अनुचित लेन-देन नहीं किया है और ऊपर दिया विवरण मेरी जानकारी में सही है।",
      ].filter(Boolean),
      requestsTitle: "मेरा अनुरोध:",
      requests: [
        `मेरा KYC दोबारा जाँचकर मेरी शिकायत ${RULES.bankUploadDays} दिन के भीतर शिकायत निवारण पोर्टल (GRM) पर दर्ज की जाए।`,
        `यदि रोक ${inr(f.disputed)} से अधिक राशि पर है, तो जाँच अधिकारी से अनुरोध किया जाए कि रोक केवल विवादित राशि तक सीमित रखी जाए और शेष ${inr(f.undisputed)} जारी किए जाएँ।`,
        "इस आवेदन की प्राप्ति की तारीख सहित लिखित पावती और शिकायत संदर्भ संख्या मुझे दी जाए।",
      ],
      enclosuresTitle: "संलग्न दस्तावेज़:",
      enclosures: i.enclosures,
      closing: "भवदीय,",
      signLabel: "हस्ताक्षर",
      dateLabel: "दिनांक",
      placeholderName: "नाम",
    };
  }
  return {
    title: "Application",
    to: ["The Branch Manager", f.bank, branch || "____________ Branch"],
    subject: `Request to remove the hold on my account (ending ${f.last4}) and to register my grievance on the Grievance Redressal Module (MHA SOP dated 02.01.2026)`,
    salutation: "Sir/Madam,",
    paragraphs: [
      `I, ${name || "____________"}, hold an account (ending ${f.last4}) with your branch. On ${date}, a hold was placed on my account following a cyber-crime complaint. The complaint names a disputed amount of ${inr(f.disputed)}, while my account balance is ${inr(f.balance)}.`,
      i.statement.trim(),
      "I confirm that I have made no improper transaction and that the details above are true to the best of my knowledge.",
    ].filter(Boolean),
    requestsTitle: "I request you to:",
    requests: [
      `Re-verify my KYC and register my grievance on the Grievance Redressal Module (GRM) within ${RULES.bankUploadDays} days.`,
      `If the hold extends beyond ${inr(f.disputed)}, ask the investigating officer to limit it to the disputed amount and release the remaining ${inr(f.undisputed)}.`,
      "Give me a written acknowledgement of this application showing the date of receipt, and the grievance reference number.",
    ],
    enclosuresTitle: "Enclosures:",
    enclosures: i.enclosures,
    closing: "Yours faithfully,",
    signLabel: "Signature",
    dateLabel: "Date",
    placeholderName: "Name",
  };
}

/* ---------- Timeline wording (shared by the screen and the PDF) ---------- */

import type { TimelineStep } from "./rules";

export const TIMELINE_TEXT: Record<TimelineStep["id"], { title: L; note: L }> = {
  apply: {
    title: { en: "You submit your application at the bank branch", hi: "आप बैंक शाखा में आवेदन जमा करते हैं" },
    note: { en: "Take two copies and ask for a stamped, dated acknowledgement.", hi: "दो प्रतियाँ ले जाएँ और तारीख वाली मुहर लगी पावती माँगें।" },
  },
  upload: {
    title: { en: "Bank re-verifies your KYC and uploads your grievance to the portal", hi: "बैंक आपका KYC दोबारा जाँचकर आपकी शिकायत पोर्टल पर डालता है" },
    note: { en: `The SOP allows the bank up to ${RULES.bankUploadDays} days.`, hi: `SOP के अनुसार बैंक के पास ${RULES.bankUploadDays} दिन तक हैं।` },
  },
  decide: {
    title: { en: "Investigating officer removes the hold or records reasons", hi: "जाँच अधिकारी रोक हटाता है या कारण दर्ज करता है" },
    note: { en: `Up to ${RULES.officerDecisionDays} days. You are told by SMS or email.`, hi: `${RULES.officerDecisionDays} दिन तक। आपको SMS या ईमेल से बताया जाता है।` },
  },
  review: {
    title: { en: "If rejected, you ask for a review at your branch", hi: "खारिज होने पर आप शाखा में समीक्षा की माँग करते हैं" },
    note: { en: `Within ${RULES.reviewRequestDays} days of receiving the decision.`, hi: `फ़ैसला मिलने के ${RULES.reviewRequestDays} दिन के भीतर।` },
  },
  district: {
    title: { en: "District Grievance Officer decides on your review", hi: "ज़िला शिकायत अधिकारी आपकी समीक्षा पर फ़ैसला करता है" },
    note: { en: `Up to ${RULES.districtDecisionDays} days after your review request.`, hi: `आपकी समीक्षा माँग के बाद ${RULES.districtDecisionDays} दिन तक।` },
  },
  ninety: {
    title: { en: "Conditional 90-day review of holds with no legal direction", hi: "कानूनी निर्देश के बिना लगी रोक की सशर्त 90-दिन समीक्षा" },
    note: { en: "Ask your bank which date it counts from: the hold or the grievance.", hi: "बैंक से पूछें कि गिनती किस तारीख से होती है: रोक से या शिकायत से।" },
  },
};

export const WHO_LABEL: Record<TimelineStep["who"], L> = {
  you: { en: "You", hi: "आप" },
  bank: { en: "Bank", hi: "बैंक" },
  officer: { en: "Investigating officer", hi: "जाँच अधिकारी" },
  district: { en: "District officer", hi: "ज़िला अधिकारी" },
};
