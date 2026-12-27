import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";
import type { Lang } from "@/lib/i18n";
import type { Letter } from "@/lib/content";

export type PdfTimelineRow = { title: string; who: string; when: string; note: string };
export type PdfCheckRow = { title: string; essential: boolean };

export type PdfData = {
  lang: Lang;
  letter: Letter;
  letterDate: string;
  checklistTitle: string;
  checklistHint: string;
  essentialLabel: string;
  checklist: PdfCheckRow[];
  timelineTitle: string;
  timelineHint: string;
  timeline: PdfTimelineRow[];
  footer: string;
};

let registered = "";

/** Register Noto fonts once per base path. `base` is "/fonts" in the browser, a folder path in tests. */
export function registerFonts(base: string) {
  if (registered === base) return;
  registered = base;
  Font.register({
    family: "NotoSans",
    fonts: [
      { src: `${base}/NotoSans-Regular.ttf` },
      { src: `${base}/NotoSans-Bold.ttf`, fontWeight: 700 },
    ],
  });
  Font.register({
    family: "NotoDeva",
    fonts: [
      { src: `${base}/NotoSansDevanagari-Regular.ttf` },
      { src: `${base}/NotoSansDevanagari-Bold.ttf`, fontWeight: 700 },
    ],
  });
  // Never split words: the default hyphenation breaks Devanagari conjuncts.
  Font.registerHyphenationCallback((w) => [w]);
}

const ink = "#1B2B3C";
const navy = "#0F2A43";
const mute = "#52606F";
const line = "#D3DBE5";

const styles = StyleSheet.create({
  page: { padding: 44, fontSize: 11, color: ink, lineHeight: 1.5 },
  h1: { fontSize: 16, fontWeight: 700, color: navy, marginBottom: 10 },
  h2: { fontSize: 13, fontWeight: 700, color: navy, marginTop: 14, marginBottom: 6 },
  block: { marginBottom: 8 },
  subject: { fontWeight: 700, marginTop: 8, marginBottom: 8 },
  para: { marginBottom: 7 },
  li: { flexDirection: "row", marginBottom: 3 },
  liNum: { width: 16 },
  liText: { flex: 1 },
  sign: { marginTop: 26, flexDirection: "row", justifyContent: "space-between" },
  signBox: { width: "45%", borderTopWidth: 1, borderTopColor: ink, paddingTop: 4, color: mute },
  right: { textAlign: "right", color: mute, marginBottom: 6 },
  row: { flexDirection: "row", marginBottom: 7 },
  box: { width: 11, height: 11, borderWidth: 1, borderColor: ink, marginRight: 8, marginTop: 3 },
  tag: { fontSize: 9, color: "#7A4E08" },
  tl: { borderBottomWidth: 1, borderBottomColor: line, paddingVertical: 5 },
  tlWhen: { fontWeight: 700, color: navy },
  small: { fontSize: 9, color: mute },
  footer: { position: "absolute", bottom: 24, left: 44, right: 44, fontSize: 8, color: mute, textAlign: "center" },
});

export function ApplicationPdf({ data }: { data: PdfData }) {
  const family = data.lang === "hi" ? "NotoDeva" : "NotoSans";
  const L = data.letter;
  return (
    <Document title={`${L.title} - Raahat`} author="Raahat" language={data.lang}>
      <Page size="A4" style={[styles.page, { fontFamily: family }]}>
        <Text style={styles.right}>
          {L.dateLabel}: {data.letterDate}
        </Text>
        <View style={styles.block}>
          {L.to.map((t, i) => (
            <Text key={i}>{t}</Text>
          ))}
        </View>
        <Text style={styles.subject}>{L.subject}</Text>
        <Text style={styles.para}>{L.salutation}</Text>
        {L.paragraphs.map((p, i) => (
          <Text key={i} style={styles.para}>
            {p}
          </Text>
        ))}
        <Text style={[styles.para, { fontWeight: 700 }]}>{L.requestsTitle}</Text>
        {L.requests.map((r, i) => (
          <View key={i} style={styles.li}>
            <Text style={styles.liNum}>{i + 1}.</Text>
            <Text style={styles.liText}>{r}</Text>
          </View>
        ))}
        <Text style={[styles.para, { fontWeight: 700, marginTop: 8 }]}>{L.enclosuresTitle}</Text>
        {L.enclosures.map((e, i) => (
          <View key={i} style={styles.li}>
            <Text style={styles.liNum}>{i + 1}.</Text>
            <Text style={styles.liText}>{e}</Text>
          </View>
        ))}
        <Text style={{ marginTop: 10 }}>{L.closing}</Text>
        <View style={styles.sign}>
          <Text style={styles.signBox}>{L.placeholderName}</Text>
          <Text style={styles.signBox}>{L.signLabel}</Text>
        </View>
        <Text style={styles.footer} fixed>
          {data.footer}
        </Text>
      </Page>

      <Page size="A4" style={[styles.page, { fontFamily: family }]}>
        <Text style={styles.h1}>{data.checklistTitle}</Text>
        <Text style={[styles.small, { marginBottom: 8 }]}>{data.checklistHint}</Text>
        {data.checklist.map((c, i) => (
          <View key={i} style={styles.row} wrap={false}>
            <View style={styles.box} />
            <View style={{ flex: 1 }}>
              <Text>{c.title}</Text>
              {c.essential && <Text style={styles.tag}>{data.essentialLabel}</Text>}
            </View>
          </View>
        ))}
        <Text style={styles.h2}>{data.timelineTitle}</Text>
        <Text style={[styles.small, { marginBottom: 4 }]}>{data.timelineHint}</Text>
        {data.timeline.map((t, i) => (
          <View key={i} style={styles.tl} wrap={false}>
            <Text>
              <Text style={styles.tlWhen}>{t.when}</Text>
              {"  "}
              {t.title} ({t.who})
            </Text>
            <Text style={styles.small}>{t.note}</Text>
          </View>
        ))}
        <Text style={styles.footer} fixed>
          {data.footer}
        </Text>
      </Page>
    </Document>
  );
}
