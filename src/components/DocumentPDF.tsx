import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import { DocumentAnalysis } from "@/types";
import { Lang, UI } from "@/i18n";

Font.register({
  family: "NotoSans",
  fonts: [
    { src: "/fonts/NotoSans-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/NotoSans-Bold.ttf", fontWeight: 700 },
  ],
});

const C = {
  navy: "#1E3A5F",
  navyLight: "#2D5086",
  blue: "#3B82F6",
  blueLight: "#BFDBFE",
  blueFaint: "#EFF6FF",
  body: "#374151",
  heading: "#111827",
  gray: "#6B7280",
  grayLight: "#F9FAFB",
  border: "#E5E7EB",
  white: "#FFFFFF",
  confHigh: "#059669",
  confMedium: "#D97706",
  confLow: "#DC2626",
  riskHigh: "#DC2626",
  riskMedium: "#D97706",
  riskLow: "#059669",
  prioHigh: "#EF4444",
  prioMedium: "#F59E0B",
  prioLow: "#10B981",
};

const S = StyleSheet.create({
  page: {
    fontFamily: "NotoSans",
    fontSize: 10,
    color: C.body,
    paddingTop: 32,
    paddingBottom: 60,
    paddingHorizontal: 36,
    lineHeight: 1.5,
    backgroundColor: "#F8FAFC",
  },

  // ── Header ────────────────────────────────────────
  header: {
    backgroundColor: C.navy,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: { flex: 1 },
  brand: { fontSize: 18, fontWeight: 700, color: C.white, marginBottom: 2 },
  docTypeLabel: { fontSize: 9, color: C.blueLight, marginBottom: 6 },
  simpleExp: { fontSize: 11, color: "#D1D5DB" },
  headerConfWrap: { alignItems: "flex-end", paddingLeft: 12, paddingTop: 2 },
  headerConfValue: { fontSize: 12, fontWeight: 700 },
  headerConfNote: { fontSize: 8, color: "#93C5FD", marginBottom: 3 },

  // ── Generic section card ───────────────────────────
  section: {
    backgroundColor: C.white,
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionBlueFaint: {
    backgroundColor: C.blueFaint,
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.blueLight,
  },
  sectionGray: {
    backgroundColor: C.grayLight,
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionLabel: {
    fontSize: 7,
    fontWeight: 700,
    color: C.gray,
    letterSpacing: 0.8,
    marginBottom: 8,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  sectionLabelBlue: {
    fontSize: 7,
    fontWeight: 700,
    color: "#1D4ED8",
    letterSpacing: 0.8,
    marginBottom: 6,
  },

  // ── Fact rows ──────────────────────────────────────
  factRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 3,
    backgroundColor: C.grayLight,
  },
  factLabel: {
    fontSize: 8,
    fontWeight: 700,
    color: C.gray,
    width: "22%",
  },
  factValue: {
    fontSize: 10,
    color: C.heading,
    fontWeight: 700,
    flex: 1,
    paddingHorizontal: 6,
  },
  confPill: {
    fontSize: 8,
    fontWeight: 700,
    color: C.white,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },

  // ── Action section ─────────────────────────────────
  taskTitle: { fontSize: 13, fontWeight: 700, color: C.heading, marginBottom: 3 },
  taskAction: { fontSize: 10, color: C.body, marginBottom: 4 },
  taskDue: { fontSize: 9, color: C.gray, marginBottom: 7 },
  priorityPill: {
    fontSize: 9,
    fontWeight: 700,
    color: C.white,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  subLabel: {
    fontSize: 8,
    fontWeight: 700,
    color: C.gray,
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 5,
  },
  actionItem: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  actionBullet: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: C.border,
    fontSize: 8,
    fontWeight: 700,
    color: C.gray,
    textAlign: "center",
    paddingTop: 2,
    marginRight: 7,
  },
  actionText: { fontSize: 10, color: C.body },

  // ── Body text ──────────────────────────────────────
  bodyText: { fontSize: 10, color: C.body, lineHeight: 1.65 },
  bodyTextBlue: { fontSize: 10, color: "#1E40AF", lineHeight: 1.65 },

  // ── Consequences ───────────────────────────────────
  riskPill: {
    fontSize: 9,
    fontWeight: 700,
    color: C.white,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  notExplicit: {
    fontSize: 8,
    color: "#9CA3AF",
    marginTop: 5,
  },

  // ── Expired banner ─────────────────────────────────
  expiredBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F3F4F6",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  expiredTitle: { fontSize: 10, fontWeight: 700, color: "#374151" },
  expiredBody: { fontSize: 9, color: C.gray, marginTop: 2 },

  // ── Footer ─────────────────────────────────────────
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  footerLeft: { fontSize: 8, color: "#9CA3AF" },
  footerRight: { fontSize: 8, color: "#9CA3AF" },
});

type T = { confidence: { high: string; medium: string; low: string } };

function conf(value: number, t: T): { text: string; bg: string } {
  if (value >= 0.85) return { text: t.confidence.high, bg: C.confHigh };
  if (value >= 0.6) return { text: t.confidence.medium, bg: C.confMedium };
  return { text: t.confidence.low, bg: C.confLow };
}

interface Props {
  result: DocumentAnalysis;
  lang: Lang;
}

export function DocumentPDF({ result, lang }: Props) {
  const t = UI[lang];
  const { task, facts } = result;
  const relevant = new Set(result.relevant_facts ?? []);
  const show = (key: string, value?: string) => relevant.has(key) && !!value;

  const hasFacts = ["sender", "reference", "amount", "refund", "deadline", "iban", "contact"]
    .some((k) => relevant.has(k));

  const isDeadlinePassed = (() => {
    if (!facts.deadline?.iso) return false;
    const d = new Date(facts.deadline.iso);
    return !isNaN(d.getTime()) && d < new Date();
  })();

  const today = new Date().toLocaleDateString(
    lang === "ru" ? "ru-RU" : lang === "de" ? "de-DE" : "en-GB",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const overallConf = conf(result.overall_confidence, t);
  const prioColor = { high: C.prioHigh, medium: C.prioMedium, low: C.prioLow }[task.priority];

  return (
    <Document>
      <Page size="A4" style={S.page}>

        {/* ── Header ── */}
        <View style={S.header}>
          <View style={S.headerLeft}>
            <Text style={S.brand}>Epistli</Text>
            <Text style={S.docTypeLabel}>
              {result.document_subtype || t.docTypes[result.document_type]}
            </Text>
            <Text style={S.simpleExp}>{result.simple_explanation}</Text>
          </View>
          <View style={S.headerConfWrap}>
            <Text style={S.headerConfNote}>{t.confidence.high !== overallConf.text ? "" : ""}</Text>
            <Text style={[S.headerConfValue, { color: overallConf.bg }]}>
              {overallConf.text}
            </Text>
          </View>
        </View>

        {/* ── Expired deadline ── */}
        {isDeadlinePassed && (
          <View style={S.expiredBanner}>
            <View>
              <Text style={S.expiredTitle}>{t.expiredTitle}</Text>
              <Text style={S.expiredBody}>{t.expiredBody(facts.deadline.value)}</Text>
            </View>
          </View>
        )}

        {/* ── Facts ── */}
        {hasFacts && (
          <View style={S.section}>
            <Text style={S.sectionLabel}>{t.sectionFacts}</Text>
            {show("sender", facts.sender?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factSender}</Text>
                <Text style={S.factValue}>{facts.sender.value}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.sender.confidence, t).bg }]}>
                  {conf(facts.sender.confidence, t).text}
                </Text>
              </View>
            )}
            {show("reference", facts.reference?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factReference}</Text>
                <Text style={S.factValue}>{facts.reference.value}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.reference.confidence, t).bg }]}>
                  {conf(facts.reference.confidence, t).text}
                </Text>
              </View>
            )}
            {show("amount", facts.amount?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factAmount}</Text>
                <Text style={S.factValue}>{facts.amount.value}{facts.amount.currency ? ` ${facts.amount.currency}` : ""}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.amount.confidence, t).bg }]}>
                  {conf(facts.amount.confidence, t).text}
                </Text>
              </View>
            )}
            {show("refund", facts.refund?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factRefund}</Text>
                <Text style={S.factValue}>{facts.refund.value}{facts.refund.currency ? ` ${facts.refund.currency}` : ""}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.refund.confidence, t).bg }]}>
                  {conf(facts.refund.confidence, t).text}
                </Text>
              </View>
            )}
            {show("deadline", facts.deadline?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factDeadline}</Text>
                <Text style={S.factValue}>{facts.deadline.value}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.deadline.confidence, t).bg }]}>
                  {conf(facts.deadline.confidence, t).text}
                </Text>
              </View>
            )}
            {show("iban", facts.iban?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factIban}</Text>
                <Text style={S.factValue}>{facts.iban.value}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.iban.confidence, t).bg }]}>
                  {conf(facts.iban.confidence, t).text}
                </Text>
              </View>
            )}
            {show("contact", facts.contact?.value) && (
              <View style={S.factRow}>
                <Text style={S.factLabel}>{t.factContact}</Text>
                <Text style={S.factValue}>{facts.contact.value}</Text>
                <Text style={[S.confPill, { backgroundColor: conf(facts.contact.confidence, t).bg }]}>
                  {conf(facts.contact.confidence, t).text}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ── Action ── */}
        <View style={S.section}>
          <Text style={S.sectionLabel}>{t.sectionAction}</Text>
          <Text style={S.taskTitle}>{task.title}</Text>
          <Text style={S.taskAction}>{task.action}</Text>
          {!!task.due_date && (
            <Text style={S.taskDue}>{t.dueLabel}: {task.due_date}</Text>
          )}
          <Text style={[S.priorityPill, { backgroundColor: prioColor }]}>
            {t.priority[task.priority]}
          </Text>
          {result.common_actions?.length > 0 && (
            <View>
              <Text style={S.subLabel}>{t.sectionCommonActions}</Text>
              {result.common_actions.map((action, i) => (
                <View key={i} style={S.actionItem}>
                  <Text style={S.actionBullet}>{i + 1}</Text>
                  <Text style={S.actionText}>{action}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ── Letter content ── */}
        {!!result.letter_content && (
          <View style={S.section}>
            <Text style={S.sectionLabel}>{t.sectionContent}</Text>
            <Text style={S.bodyText}>{result.letter_content}</Text>
          </View>
        )}

        {/* ── Consequences ── */}
        {!!result.consequences_if_ignored?.text && (
          <View style={S.section}>
            <Text style={S.sectionLabel}>{t.sectionConsequences}</Text>
            <Text style={[S.riskPill, { backgroundColor: { high: C.riskHigh, medium: C.riskMedium, low: C.riskLow }[result.consequences_if_ignored.risk_level] }]}>
              {t.risk[result.consequences_if_ignored.risk_level]}
            </Text>
            <Text style={S.bodyText}>{result.consequences_if_ignored.text}</Text>
            {!result.consequences_if_ignored.is_explicit_in_document && (
              <Text style={S.notExplicit}>{t.notExplicit}</Text>
            )}
          </View>
        )}

        {/* ── Summary ── */}
        {!!result.summary && (
          <View style={S.sectionGray}>
            <Text style={S.sectionLabel}>{t.sectionSummary}</Text>
            <Text style={S.bodyText}>{result.summary}</Text>
          </View>
        )}

        {/* ── Context hint ── */}
        {!!result.context_hint && (
          <View style={S.sectionBlueFaint}>
            <Text style={S.sectionLabelBlue}>{t.sectionContextHint}</Text>
            <Text style={S.bodyTextBlue}>{result.context_hint}</Text>
          </View>
        )}

        {/* ── Footer ── */}
        <View style={S.footer} fixed>
          <Text style={S.footerLeft}>{t.pdfAutoGenerated}</Text>
          <Text style={S.footerRight}>Epistli · {today}</Text>
        </View>

      </Page>
    </Document>
  );
}
