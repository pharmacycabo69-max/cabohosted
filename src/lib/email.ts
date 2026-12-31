import { NextResponse } from 'next/server';

const esc = (s: unknown) => String(s ?? '').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
export const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

/** Emails the team. `once` stops a repeated call from sending the same email twice. Anything other than a 200 means nothing was sent, and the page says so. */
export async function sendToTeam(subject: string, rows: [string, unknown][], once?: string) {
  const { RESEND_API_KEY: key, REQUEST_FROM_EMAIL: from, REQUEST_TO_EMAIL: to } = process.env;
  if (!key || !from || !to) return NextResponse.json({ error: 'Email not configured' }, { status: 500 });
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(once ? { 'Idempotency-Key': once } : {}) },
      body: JSON.stringify({ from, to, subject, html: rows.map(([k, v]) => `<p><strong>${k}:</strong> ${esc(v)}</p>`).join('') }),
    });
    if (res.ok) return NextResponse.json({ ok: true });
  } catch {
    // Falls through: the guest sees that nothing was sent.
  }
  return NextResponse.json({ error: 'Send failed' }, { status: 502 });
}
