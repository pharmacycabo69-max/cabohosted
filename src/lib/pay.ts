/**
 * Card payment, off until the owner turns it on. The flow he approved:
 * the guest sends a request, a person confirms it, and only then sends the guest
 * the payment link that came in the request email.
 *
 * The link carries the order (no personal data) and a signature, so nobody can
 * change it or make one up. The amount always comes from the approved price list.
 * The logic follows Cabo On Demand's checkout. Every payment is tagged `cabohosted`
 * because the group shares one Stripe account.
 *
 * No Next.js imports, so tests can load this file directly.
 */
import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { getPackage, quote, type Lang, type Package, type Quote } from '../data/packages.ts';

export const SITE_TAG = 'cabohosted';
const API = 'https://api.stripe.com/v1';

type Env = Record<string, string | undefined>;

/** Real charges need a live key and STRIPE_ALLOW_LIVE=true, both set by the owner. */
export function payKey(env: Env): string | null {
  const { STRIPE_SECRET_KEY: key, STRIPE_WEBHOOK_SECRET: hook, PAY_LINK_SECRET: secret } = env;
  if (!key || !hook || !secret || secret.length < 32) return null;
  return /^(sk|rk)_test_/.test(key) || env.STRIPE_ALLOW_LIVE === 'true' ? key : null;
}

export type Order = {
  ref: string; package: string; size: string; alcoholFree: boolean; units: number; pickup: boolean;
  date: string; total: number; extras: boolean; lang: Lang;
};

export function newRef(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `CH-${Array.from({ length: 8 }, () => letters[randomInt(32)]).join('')}`;
}

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('base64url');
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export function payToken(order: Order, secret: string): string {
  const body = Buffer.from(JSON.stringify(order)).toString('base64url');
  return `${body}.${sign(body, secret)}`;
}

export type Read = { ok: true; order: Order; pkg: Package; quote: Quote } | { ok: false; reason: 'invalid' | 'expired' };

export function readToken(token: unknown, secret: string, now = new Date()): Read {
  const [body, mac] = typeof token === 'string' ? token.split('.') : [];
  if (!body || !mac || !same(mac, sign(body, secret))) return { ok: false, reason: 'invalid' };
  const order = JSON.parse(Buffer.from(body, 'base64url').toString()) as Order;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mazatlan' }).format(now);
  const pkg = getPackage(order.package);
  const q = pkg && quote(pkg, order.size, order.alcoholFree, order.units, order.pickup);
  // A price that changed since the request means a person has to confirm again.
  if (!pkg || !q || q.total !== order.total || order.date < today) return { ok: false, reason: 'expired' };
  return { ok: true, order, pkg, quote: q };
}

export function sessionForm({ order, pkg, quote: q }: Extract<Read, { ok: true }>, origin: string): URLSearchParams {
  const es = order.lang === 'es';
  const form = new URLSearchParams({
    mode: 'payment',
    locale: es ? 'es-419' : 'en',
    'payment_method_types[0]': 'card',
    success_url: `${origin}${es ? '/es/pagar/listo' : '/pay/done'}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${es ? '/es/contacto' : '/contact'}`,
    client_reference_id: order.ref,
    'branding_settings[display_name]': 'Cabo Hosted',
    'payment_intent_data[description]': `Cabo Hosted ${order.ref}`,
    'payment_intent_data[metadata][site]': SITE_TAG,
    'payment_intent_data[metadata][order_ref]': order.ref,
  });
  const version = q.size.alcoholFree ? (q.hasAlcohol ? 'with alcohol' : 'alcohol-free') : '';
  const lines: [string, number, number][] = [[`${pkg.name}, ${q.size.label[order.lang]}`, q.unit, q.units]];
  if (q.handoff) lines.push([es ? 'Entrega' : 'Drop-off', q.handoff, 1]);
  lines.forEach(([name, dollars, qty], i) => {
    form.set(`line_items[${i}][quantity]`, String(qty));
    form.set(`line_items[${i}][price_data][currency]`, 'usd');
    form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(dollars * 100)));
    form.set(`line_items[${i}][price_data][product_data][name]`, name);
  });
  const meta = { site: SITE_TAG, order_ref: order.ref, package: pkg.name, size: q.size.label.en, version, units: String(q.units), arrival: order.date, handover: order.pickup ? 'marina pickup' : 'drop-off', extras: order.extras ? 'asked for, not included' : 'none' };
  for (const [k, v] of Object.entries(meta)) if (v) form.set(`metadata[${k}]`, v);
  return form;
}

export type Session = {
  id: string; url?: string | null; status?: string; payment_status?: string; livemode?: boolean; amount_total?: number | null;
  payment_intent?: string | null; metadata?: Record<string, string> | null; customer_details?: { name?: string | null; email?: string | null } | null;
};
export const isOwn = (s: Session) => s.metadata?.site === SITE_TAG;

export async function getSession(id: unknown, key: string, fetchImpl: typeof fetch = fetch): Promise<Session | null> {
  if (typeof id !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return null;
  const res = await fetchImpl(`${API}/checkout/sessions/${id}`, { headers: { authorization: `Bearer ${key}` }, cache: 'no-store' });
  const s = res.ok ? ((await res.json()) as Session) : null;
  return s && isOwn(s) ? s : null;
}

export type Opened = { ok: true; url: string } | { ok: false; reason: 'paid' | 'failed'; detail?: string };

/** One order opens one Stripe page, from any device, and is never charged twice. */
export async function openPayment(read: Extract<Read, { ok: true }>, origin: string, key: string, fetchImpl: typeof fetch = fetch): Promise<Opened> {
  const auth = { authorization: `Bearer ${key}` };
  const query = `metadata['order_ref']:'${read.order.ref}' AND status:'succeeded'`;
  const found = await fetchImpl(`${API}/payment_intents/search?${new URLSearchParams({ query, limit: '1' })}`, { headers: auth, cache: 'no-store' });
  // If Stripe cannot tell us whether it was paid, do not risk a second charge.
  if (!found.ok) return { ok: false, reason: 'failed', detail: `search ${found.status}` };
  if (((await found.json()) as { data: unknown[] }).data.length) return { ok: false, reason: 'paid' };

  const form = sessionForm(read, origin);
  let detail = '';
  // `n` only grows when Stripe replays a page that already ended, or an old error.
  for (let n = 0; n < 6; n++) {
    const body = form.toString();
    const digest = createHash('sha256').update(body).digest('hex').slice(0, 24);
    const res = await fetchImpl(`${API}/checkout/sessions`, {
      method: 'POST', body,
      headers: { ...auth, 'content-type': 'application/x-www-form-urlencoded', 'idempotency-key': `ch-${read.order.ref}-${digest}-${n}` },
    });
    const data = (await res.json().catch(() => ({}))) as Session & { error?: { message?: string } };
    const replayed = res.headers.get('idempotent-replayed') === 'true';
    if (!res.ok || !data.url) {
      detail = data.error?.message ?? `status ${res.status}`;
      // An account that does not accept the display name still takes the payment.
      if (res.status === 400 && form.has('branding_settings[display_name]')) { form.delete('branding_settings[display_name]'); continue; }
      if (replayed) continue;
      return { ok: false, reason: 'failed', detail };
    }
    if (!replayed) return { ok: true, url: data.url };
    const now = await getSession(data.id, key, fetchImpl);
    if (now?.status === 'complete') return { ok: false, reason: 'paid' };
    if (now?.status === 'open') return { ok: true, url: data.url };
  }
  return { ok: false, reason: 'failed', detail };
}

/** Checks a `Stripe-Signature` header, as in https://docs.stripe.com/webhooks#verify-manually. */
export function validSignature(payload: string, header: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000)): boolean {
  const parts = (header ?? '').split(',').map((p) => p.trim().split('='));
  const t = parts.find(([k]) => k === 't')?.[1] ?? '';
  if (!/^\d+$/.test(t) || Math.abs(nowSec - Number(t)) > 300) return false;
  const want = createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex');
  return parts.some(([k, v]) => k === 'v1' && !!v && same(v, want));
}
