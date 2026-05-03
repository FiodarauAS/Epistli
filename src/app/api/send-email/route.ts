import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { DocumentAnalysis } from "@/types";
import { Lang, UI } from "@/i18n";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildHtml(result: DocumentAnalysis, lang: Lang): string {
  const t = UI[lang];
  const { task, facts } = result;
  const relevant = new Set(result.relevant_facts ?? []);
  const show = (key: string, value?: string) => relevant.has(key) && !!value;

  const factRows = [
    show("sender", facts.sender?.value) ? [t.factSender, facts.sender.value] : null,
    show("reference", facts.reference?.value) ? [t.factReference, facts.reference.value] : null,
    show("amount", facts.amount?.value) ? [t.factAmount, `${facts.amount.value} ${facts.amount.currency}`] : null,
    show("refund", facts.refund?.value) ? [t.factRefund, `${facts.refund.value} ${facts.refund.currency}`] : null,
    show("deadline", facts.deadline?.value) ? [t.factDeadline, facts.deadline.value] : null,
    show("iban", facts.iban?.value) ? [t.factIban, facts.iban.value] : null,
    show("contact", facts.contact?.value) ? [t.factContact, facts.contact.value] : null,
  ].filter(Boolean) as [string, string][];

  const factRowsHtml = factRows.map(([label, value]) => `
    <tr>
      <td style="padding:6px 10px;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;white-space:nowrap;width:30%">${label}</td>
      <td style="padding:6px 10px;font-size:13px;font-weight:700;color:#111827">${value}</td>
    </tr>`).join("");

  const prioColors: Record<string, string> = { high: "#EF4444", medium: "#F59E0B", low: "#10B981" };
  const prioBg = prioColors[task.priority] ?? "#6B7280";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:Arial,Helvetica,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:32px 16px">
<tr><td>
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto">

  <!-- Header -->
  <tr><td style="background:#1E3A5F;border-radius:10px;padding:20px 24px;margin-bottom:16px">
    <div style="font-size:20px;font-weight:700;color:#fff">Epistli</div>
    <div style="font-size:11px;color:#BFDBFE;margin-top:3px">${result.document_subtype || t.docTypes[result.document_type]}</div>
    <div style="font-size:13px;color:#D1D5DB;margin-top:8px">${result.simple_explanation}</div>
  </td></tr>

  <tr><td style="height:12px"></td></tr>

  ${factRowsHtml.length ? `
  <!-- Facts -->
  <tr><td style="background:#fff;border:1px solid #E5E7EB;border-radius:8px;padding:16px">
    <div style="font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E5E7EB;padding-bottom:8px;margin-bottom:10px">${t.sectionFacts}</div>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
      ${factRowsHtml}
    </table>
  </td></tr>
  <tr><td style="height:10px"></td></tr>` : ""}

  <!-- Action -->
  <tr><td style="background:#fff;border:1px solid #E5E7EB;border-radius:8px;padding:16px">
    <div style="font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E5E7EB;padding-bottom:8px;margin-bottom:10px">${t.sectionAction}</div>
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
      <div>
        <div style="font-size:15px;font-weight:700;color:#111827;margin-bottom:4px">${task.title}</div>
        <div style="font-size:13px;color:#374151">${task.action}</div>
        ${task.due_date ? `<div style="font-size:11px;color:#9CA3AF;margin-top:4px">${t.dueLabel}: ${task.due_date}</div>` : ""}
      </div>
      <div style="background:${prioBg};color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap">${t.priority[task.priority]}</div>
    </div>
  </td></tr>

  ${result.summary ? `
  <tr><td style="height:10px"></td></tr>
  <!-- Summary -->
  <tr><td style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:16px">
    <div style="font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E5E7EB;padding-bottom:8px;margin-bottom:10px">${t.sectionSummary}</div>
    <div style="font-size:13px;color:#374151;line-height:1.6">${result.summary}</div>
  </td></tr>` : ""}

  <!-- Footer -->
  <tr><td style="height:24px"></td></tr>
  <tr><td style="border-top:1px solid #E5E7EB;padding-top:12px;text-align:center;font-size:11px;color:#9CA3AF">
    ${t.shareVia}
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "RESEND_API_KEY not configured" }, { status: 503 });
  }

  let body: { to: string; result: DocumentAnalysis; lang: Lang };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { to, result, lang } = body;

  if (!to || !EMAIL_RE.test(to)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }
  if (!result || !lang) {
    return NextResponse.json({ error: "Missing result or lang" }, { status: 400 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const t = UI[lang];
  const subject = `${result.document_subtype || t.docTypes[result.document_type]} — Epistli`;

  const { error } = await resend.emails.send({
    from: "Epistli <onboarding@resend.dev>",
    to,
    subject,
    html: buildHtml(result, lang),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
