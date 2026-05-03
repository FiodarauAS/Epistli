"use client";

import { useState } from "react";
import React from "react";
import { DocumentAnalysis, Priority, RiskLevel } from "@/types";
import { Lang, UI } from "@/i18n";

interface DocumentResultProps {
  result: DocumentAnalysis;
  onReset: () => void;
  lang: Lang;
}

const DOC_TYPE_COLORS: Record<DocumentAnalysis["document_type"], string> = {
  invoice: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  reminder: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  contract: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  official_letter: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  insurance: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  unknown: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

const PRIORITY_COLORS: Record<Priority, string> = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

const RISK_COLORS: Record<RiskLevel, string> = {
  high: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-800",
  low: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800",
};

const CopyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4.5" y="4.5" width="7" height="7" rx="1.2" />
    <path d="M8.5 4.5V3A1 1 0 007.5 2h-4a1 1 0 00-1 1v4a1 1 0 001 1H5" />
  </svg>
);

function CopyButton({ text, lang }: { text: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const t = UI[lang];

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* fallback: silent fail */ }
  }

  return (
    <button
      onClick={handleCopy}
      title={t.copied}
      className={`shrink-0 transition-all duration-200 rounded p-0.5 ${
        copied
          ? "text-green-500 dark:text-green-400"
          : "text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400"
      }`}
    >
      {copied ? <span className="text-xs font-semibold">✓</span> : <CopyIcon />}
    </button>
  );
}

function ConfidencePill({ value, lang }: { value: number; lang: Lang }) {
  const t = UI[lang];
  if (value >= 0.85) {
    return (
      <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-full dark:text-green-400 dark:bg-green-900/30 dark:border-green-800">
        {t.confidence.high}
      </span>
    );
  }
  if (value >= 0.6) {
    return (
      <span className="text-xs font-medium text-yellow-700 bg-yellow-50 border border-yellow-200 px-1.5 py-0.5 rounded-full dark:text-yellow-400 dark:bg-yellow-900/30 dark:border-yellow-800">
        {t.confidence.medium}
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full dark:text-red-400 dark:bg-red-900/30 dark:border-red-800">
      {t.confidence.low}
    </span>
  );
}

function FactRow({
  label,
  value,
  confidence,
  lang,
  suffix,
  highlight,
}: {
  label: string;
  value: string;
  confidence: number;
  lang: Lang;
  suffix?: string;
  highlight?: "green" | "none";
}) {
  if (!value) return null;
  const t = UI[lang];
  const isLowConf = confidence < 0.6;

  const bg =
    highlight === "green"
      ? "bg-green-50 border border-green-100 dark:bg-green-900/20 dark:border-green-800"
      : "bg-gray-50 dark:bg-gray-700/50";

  const valueColor =
    highlight === "green"
      ? "text-green-800 dark:text-green-300"
      : "text-gray-800 dark:text-gray-200";

  const copyText = suffix ? `${value} ${suffix}` : value;

  return (
    <div className={`rounded-xl px-3 py-2.5 ${bg}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide shrink-0">
          {label}
        </span>
        <div className="flex items-center gap-1.5 min-w-0">
          <ConfidencePill value={confidence} lang={lang} />
          <span className={`text-sm font-semibold truncate flex-1 ${valueColor}`}>
            {value}{suffix ? ` ${suffix}` : ""}
          </span>
          <CopyButton text={copyText} lang={lang} />
        </div>
      </div>
      {isLowConf && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-1">{t.lowConfidenceNote(label)}</p>
      )}
    </div>
  );
}

const CARD = "bg-white dark:bg-gray-800 rounded-2xl px-5 py-4 border border-gray-100 dark:border-gray-700 shadow-sm";

function buildMailto(result: DocumentAnalysis, lang: Lang): string {
  const t = UI[lang];
  const { task, facts } = result;
  const relevant = new Set(result.relevant_facts ?? []);
  const show = (key: string, value?: string) => relevant.has(key) && !!value;

  const lines: string[] = [];

  lines.push(result.simple_explanation);
  lines.push("");

  lines.push(t.sectionAction.toUpperCase());
  lines.push(task.title);
  if (task.action) lines.push(task.action);
  if (task.due_date) lines.push(`${t.dueLabel}: ${task.due_date}`);
  lines.push("");

  const factLines: string[] = [];
  if (show("sender", facts.sender?.value)) factLines.push(`${t.factSender}: ${facts.sender.value}`);
  if (show("reference", facts.reference?.value)) factLines.push(`${t.factReference}: ${facts.reference.value}`);
  if (show("amount", facts.amount?.value)) factLines.push(`${t.factAmount}: ${facts.amount.value} ${facts.amount.currency}`);
  if (show("refund", facts.refund?.value)) factLines.push(`${t.factRefund}: ${facts.refund.value} ${facts.refund.currency}`);
  if (show("deadline", facts.deadline?.value)) factLines.push(`${t.factDeadline}: ${facts.deadline.value}`);
  if (show("iban", facts.iban?.value)) factLines.push(`${t.factIban}: ${facts.iban.value}`);
  if (show("contact", facts.contact?.value)) factLines.push(`${t.factContact}: ${facts.contact.value}`);
  if (factLines.length > 0) {
    lines.push(t.sectionFacts.toUpperCase());
    lines.push(...factLines);
    lines.push("");
  }

  if (result.summary) {
    lines.push(t.sectionSummary.toUpperCase());
    lines.push(result.summary);
    lines.push("");
  }

  lines.push("—");
  lines.push(t.shareVia);

  const subject = `${result.document_subtype || t.docTypes[result.document_type]} — Epistli`;
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export function DocumentResult({ result, onReset, lang }: DocumentResultProps) {
  const t = UI[lang];
  const [contentExpanded, setContentExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showShareForm, setShowShareForm] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareSending, setShareSending] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [shareError, setShareError] = useState("");

  async function handleSendEmail() {
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shareEmail);
    if (!emailValid || shareSending) return;
    setShareSending(true);
    setShareError("");
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE ?? "";
      const res = await fetch(`${base}/api/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: shareEmail, result, lang }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t.shareError);
      setShareSuccess(true);
      setTimeout(() => {
        setShowShareForm(false);
        setShareEmail("");
        setShareSuccess(false);
      }, 2000);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : t.shareError);
    } finally {
      setShareSending(false);
    }
  }

  async function handleDownloadPDF() {
    setDownloading(true);
    try {
      const [{ pdf }, { DocumentPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/DocumentPDF"),
      ]);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const blob = await pdf(React.createElement(DocumentPDF, { result, lang }) as any).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `epistli-${result.document_type}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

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

  const isPoorQuality = result.image_quality === "poor";
  const isUnreadable = result.image_quality === "unreadable";

  const LETTER_PREVIEW_LENGTH = 300;
  const letterContent = result.letter_content ?? "";
  const needsExpand = letterContent.length > LETTER_PREVIEW_LENGTH;
  const displayedContent =
    needsExpand && !contentExpanded
      ? letterContent.slice(0, LETTER_PREVIEW_LENGTH) + "…"
      : letterContent;

  return (
    <div className="w-full max-w-xl mx-auto space-y-3">

      {/* Quality warnings */}
      {isUnreadable && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-2xl shrink-0">📷</span>
          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-300 mb-0.5">{t.unreadable}</p>
            <button onClick={onReset} className="text-xs text-red-600 dark:text-red-400 underline underline-offset-2">
              {t.resetBtn}
            </button>
          </div>
        </div>
      )}
      {isPoorQuality && !isUnreadable && (
        <div className="bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-2xl shrink-0">📷</span>
          <p className="text-sm text-orange-800 dark:text-orange-300 font-medium">{t.poorQuality}</p>
        </div>
      )}

      {/* Confidence warning */}
      {result.overall_confidence < 0.7 && !isUnreadable && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl px-5 py-3 flex items-center gap-3">
          <span className="text-base shrink-0">⚠️</span>
          <p className="text-sm text-amber-800 dark:text-amber-300">{t.confidenceWarning}</p>
        </div>
      )}

      {/* Expired deadline */}
      {isDeadlinePassed && (
        <div className="bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-2xl px-5 py-3 flex items-center gap-3">
          <span className="text-xl">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{t.expiredTitle}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t.expiredBody(facts.deadline.value)}</p>
          </div>
        </div>
      )}

      <>
        {/* Header row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${DOC_TYPE_COLORS[result.document_type]}`}>
              {result.document_subtype || t.docTypes[result.document_type]}
            </span>
            <ConfidencePill value={result.overall_confidence} lang={lang} />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => { setShowShareForm((v) => !v); setShareError(""); setShareSuccess(false); }}
              className={`text-xs transition-colors px-2 py-1 rounded font-medium flex items-center gap-1 ${showShareForm ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              {t.shareBtn}
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 disabled:opacity-40 transition-colors px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-950/50 font-medium"
            >
              {downloading ? "…" : t.downloadPdf}
            </button>
            <button
              onClick={onReset}
              className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {t.resetBtn}
            </button>
          </div>
        </div>

        {/* Share modal */}
        {showShareForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{t.shareBtn}</h3>
                <button
                  onClick={() => { setShowShareForm(false); setShareEmail(""); setShareError(""); setShareSuccess(false); }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-lg leading-none"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-xl px-4 py-3 mb-3">
                <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <input
                  type="email"
                  value={shareEmail}
                  onChange={(e) => { setShareEmail(e.target.value); setShareError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleSendEmail()}
                  placeholder={t.shareEmailPlaceholder}
                  autoFocus
                  className="share-input"
                />
              </div>

              {shareError && (
                <p className="text-xs text-red-500 dark:text-red-400 mb-3">{shareError}</p>
              )}

              <button
                onClick={handleSendEmail}
                disabled={shareSending || shareSuccess || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shareEmail)}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  shareSuccess
                    ? "bg-green-500 text-white"
                    : "bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 text-white"
                }`}
              >
                {shareSuccess ? t.shareSuccess : shareSending ? "…" : t.shareSend}
              </button>
            </div>
          </div>
        )}

        {/* 1. What is it */}
        <div className={CARD}>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.simple_explanation}</p>
        </div>

        {/* 2. What to do */}
        <div className={CARD}>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
            {t.sectionAction}
          </p>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-base leading-snug">
                {task.title}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{task.action}</p>
              {task.due_date && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  {t.dueLabel}: {task.due_date}
                </p>
              )}
            </div>
            <div className={`shrink-0 text-xs font-semibold text-white px-2.5 py-1 rounded-full ${PRIORITY_COLORS[task.priority]}`}>
              {t.priority[task.priority]}
            </div>
          </div>
        </div>

        {/* 3. Letter content */}
        {letterContent && (
          <div className={CARD}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                {t.sectionContent}
              </p>
              <CopyButton text={letterContent} lang={lang} />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{displayedContent}</p>
            {needsExpand && (
              <button
                onClick={() => setContentExpanded((v) => !v)}
                className="mt-2 text-xs text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
              >
                {contentExpanded ? t.showLess : t.showMore}
              </button>
            )}
          </div>
        )}

        {/* 4. Facts */}
        {hasFacts && (
          <div className={`${CARD} space-y-2`}>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
              {t.sectionFacts}
            </p>
            {show("sender", facts.sender?.value) && <FactRow label={t.factSender} value={facts.sender.value} confidence={facts.sender.confidence} lang={lang} />}
            {show("reference", facts.reference?.value) && <FactRow label={t.factReference} value={facts.reference.value} confidence={facts.reference.confidence} lang={lang} />}
            {show("amount", facts.amount?.value) && <FactRow label={t.factAmount} value={facts.amount.value} confidence={facts.amount.confidence} lang={lang} suffix={facts.amount.currency} />}
            {show("refund", facts.refund?.value) && <FactRow label={t.factRefund} value={facts.refund.value} confidence={facts.refund.confidence} lang={lang} suffix={facts.refund.currency} highlight="green" />}
            {show("deadline", facts.deadline?.value) && <FactRow label={t.factDeadline} value={facts.deadline.value} confidence={facts.deadline.confidence} lang={lang} />}
            {show("iban", facts.iban?.value) && <FactRow label={t.factIban} value={facts.iban.value} confidence={facts.iban.confidence} lang={lang} />}
            {show("contact", facts.contact?.value) && <FactRow label={t.factContact} value={facts.contact.value} confidence={facts.contact.confidence} lang={lang} />}
          </div>
        )}

        {/* 5. Context hint */}
        {result.context_hint && (
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 rounded-2xl px-5 py-4 flex gap-3">
            <span className="text-lg shrink-0">💡</span>
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">
                {t.sectionContextHint}
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-300">{result.context_hint}</p>
            </div>
          </div>
        )}

        {/* 6. Common actions */}
        {result.common_actions?.length > 0 && (
          <div className={CARD}>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
              {t.sectionCommonActions}
            </p>
            <div className="space-y-1.5">
              {result.common_actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center text-xs font-semibold shrink-0">
                    {i + 1}
                  </span>
                  {action}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. Consequences */}
        {result.consequences_if_ignored?.text && (
          <div className={CARD}>
            <div className="flex items-center gap-2 mb-2">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                {t.sectionConsequences}
              </p>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${RISK_COLORS[result.consequences_if_ignored.risk_level]}`}>
                {t.risk[result.consequences_if_ignored.risk_level]}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">{result.consequences_if_ignored.text}</p>
            {!result.consequences_if_ignored.is_explicit_in_document && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 italic">{t.notExplicit}</p>
            )}
          </div>
        )}

        {/* 8. Summary */}
        {result.summary && (
          <div className="bg-gray-50 dark:bg-gray-800/60 rounded-2xl px-5 py-4 border border-gray-100 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
              {t.sectionSummary}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{result.summary}</p>
          </div>
        )}
      </>
    </div>
  );
}
