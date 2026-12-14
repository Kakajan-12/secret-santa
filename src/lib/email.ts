import "server-only";
import { headers } from "next/headers";
import { Resend } from "resend";

export type LinkForEmail = {
  groupName: string;
  role: "admin" | "participant";
  name?: string;
  path: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(v: string | null | undefined): string | null {
  if (!v) return null;
  const e = v.trim().toLowerCase().slice(0, 120);
  return EMAIL_RE.test(e) ? e : null;
}

/** Absolute origin of the current request, e.g. https://secret-santa.hebent.tech */
export async function requestOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(origin: string, title: string, lead: string, links: LinkForEmail[]) {
  const rows = links
    .map((l) => {
      const url = `${origin}${l.path}`;
      const who = l.role === "admin" ? "Страница организатора" : `Личный кабинет · ${l.name ?? ""}`;
      return `
      <tr><td style="padding:16px 20px;border-top:1px solid #2c3d33">
        <div style="font-family:Georgia,serif;font-size:18px;color:#f4ecdc">${esc(l.groupName)}</div>
        <div style="font-size:13px;color:#a9b5a6;margin:4px 0 12px">${esc(who)}</div>
        <a href="${esc(url)}" style="display:inline-block;background:#b8323c;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px">Открыть</a>
      </td></tr>`;
    })
    .join("");

  const html = `<!doctype html><html><body style="margin:0;background:#0f1a14;padding:32px 12px;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#16241c;border:1px solid #3a4a35;border-radius:16px;border-collapse:separate">
    <tr><td style="padding:28px 20px 20px;text-align:center">
      <div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#d9b866">Тайный Санта</div>
      <div style="font-family:Georgia,serif;font-size:26px;color:#f4ecdc;margin-top:8px">${esc(title)}</div>
      <div style="font-size:14px;color:#a9b5a6;margin-top:10px;line-height:1.5">${esc(lead)}</div>
    </td></tr>
    ${rows}
    <tr><td style="padding:18px 20px;border-top:1px solid #2c3d33;font-size:12px;color:#7d8a7b;line-height:1.5">
      Это секретные ссылки — не пересылайте их другим участникам.<br>
      Потеряли письмо? Запросите ссылки снова: <a href="${esc(origin)}/recover" style="color:#d9b866">${esc(origin.replace(/^https?:\/\//, ""))}/recover</a>
    </td></tr>
  </table></body></html>`;

  const text = [
    title,
    lead,
    "",
    ...links.map(
      (l) =>
        `${l.groupName} — ${l.role === "admin" ? "страница организатора" : `личный кабинет (${l.name ?? ""})`}\n${origin}${l.path}`,
    ),
    "",
    "Это секретные ссылки — не пересылайте их другим участникам.",
    `Восстановить ссылки: ${origin}/recover`,
  ].join("\n");

  return { html, text };
}

export async function sendLinksEmail(opts: {
  to: string;
  origin: string;
  subject: string;
  title: string;
  lead: string;
  links: LinkForEmail[];
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const domain = process.env.RESEND_EMAIL_DOMAIN;
  if (!apiKey || !domain) {
    console.warn("[email] RESEND_API_KEY / RESEND_EMAIL_DOMAIN not set — e-mail skipped:", opts.subject);
    return;
  }
  const { html, text } = render(opts.origin, opts.title, opts.lead, opts.links);
  const { error } = await new Resend(apiKey).emails.send({
    from: `Тайный Санта <santa@${domain}>`,
    to: [opts.to],
    subject: opts.subject,
    html,
    text,
  });
  if (error) console.error("[email] send failed:", error.name, error.message);
}
