import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { getPackage, quote } from '../src/data/packages.ts';
import { getSession, newRef, openPayment, payKey, payToken, readToken, sessionForm, validSignature } from '../src/lib/pay.ts';

const secret = 'x'.repeat(32);
const now = new Date('2027-01-10T18:00:00Z');
const order = { ref: 'CH-ABCDEFGH', package: 'room-ready', size: '2', alcoholFree: false, units: 1, pickup: false, date: '2027-01-12', total: 94, extras: false, lang: 'en' };
const env = { STRIPE_SECRET_KEY: 'sk_test_1', STRIPE_WEBHOOK_SECRET: 'whsec_1', PAY_LINK_SECRET: secret };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });

test('payment stays off without every variable, and with a live key the owner did not allow', () => {
  assert.equal(payKey({}), null);
  for (const k of Object.keys(env)) assert.equal(payKey({ ...env, [k]: '' }), null, k);
  assert.equal(payKey({ ...env, PAY_LINK_SECRET: 'short' }), null);
  assert.equal(payKey({ ...env, STRIPE_SECRET_KEY: 'sk_live_1' }), null);
  assert.equal(payKey(env), 'sk_test_1');
});

test('a link cannot be changed, forged or used late', () => {
  const token = payToken(order, secret);
  assert.equal(readToken(token, secret, now).ok, true);
  const cheap = Buffer.from(JSON.stringify({ ...order, total: 1 })).toString('base64url');
  assert.equal(readToken(`${cheap}.${token.split('.')[1]}`, secret, now).reason, 'invalid');
  for (const bad of ['', 'a', 'a.b', undefined, ['x']]) assert.equal(readToken(bad, secret, now).reason, 'invalid');
  assert.equal(readToken(payToken(order, 'y'.repeat(32)), secret, now).reason, 'invalid');
  assert.equal(readToken(payToken({ ...order, total: 90 }, secret), secret, now).reason, 'expired');
  assert.equal(readToken(token, secret, new Date('2027-01-14T00:00:00Z')).reason, 'expired');
});

test('Stripe is asked for the approved total, tagged as Cabo Hosted', () => {
  const sum = (o) => {
    const f = sessionForm(readToken(payToken(o, secret), secret, now), 'https://www.cabohosted.com');
    assert.equal(f.get('metadata[site]'), 'cabohosted');
    assert.equal(f.get('payment_intent_data[metadata][order_ref]'), o.ref);
    let cents = 0;
    for (let i = 0; f.has(`line_items[${i}][quantity]`); i++) cents += f.get(`line_items[${i}][quantity]`) * f.get(`line_items[${i}][price_data][unit_amount]`);
    return cents;
  };
  assert.equal(sum(order), 9400);
  assert.equal(sum({ ...order, package: 'welcome-bags', size: 'classic', units: 25, total: 600 }), 60000);
  assert.equal(sum({ ...order, pickup: true, total: 59 }), 5900);
});

test('collecting at the marina has no drop-off charge', () => {
  assert.equal(quote(getPackage('room-ready'), '2', false, 1, true).total, 59);
});

test('an order that was paid never opens a second payment', async () => {
  const read = readToken(payToken(order, secret), secret, now);
  let posts = 0;
  const paid = async (u, o) => { if (o.method === 'POST') posts++; return json({ data: [{ id: 'pi_1' }] }); };
  assert.deepEqual(await openPayment(read, 'https://x.test', 'k', paid), { ok: false, reason: 'paid' });
  const down = async (u, o) => { if (o.method === 'POST') posts++; return json({}, 500); };
  assert.equal((await openPayment(read, 'https://x.test', 'k', down)).reason, 'failed');
  assert.equal(posts, 0);

  // Paid seconds ago: the search does not know yet, but the replayed page does.
  const page = { id: 'cs_test_a1', url: 'https://checkout.stripe.com/a1', metadata: { site: 'cabohosted' } };
  const replay = (status) => async (u, o) => {
    if (String(u).includes('/search')) return json({ data: [] });
    if (o.method === 'POST') return json(page, 200, { 'idempotent-replayed': 'true' });
    return json({ ...page, status });
  };
  assert.equal((await openPayment(read, 'https://x.test', 'k', replay('complete'))).reason, 'paid');
  assert.equal((await openPayment(read, 'https://x.test', 'k', replay('open'))).url, page.url);
});

test('payments of other sites are not shown as ours', async () => {
  const other = async () => json({ id: 'cs_test_b', metadata: { site: 'caboondemand' }, payment_status: 'paid' });
  assert.equal(await getSession('cs_test_b', 'k', other), null);
  assert.equal(await getSession('../x', 'k', other), null);
});

test('only Stripe can say that an order was paid', () => {
  const t = 1_800_000_000;
  const mac = createHmac('sha256', 'whsec_1').update(`${t}.{}`).digest('hex');
  assert.equal(validSignature('{}', `t=${t},v1=${mac}`, 'whsec_1', t), true);
  assert.equal(validSignature('{"a":1}', `t=${t},v1=${mac}`, 'whsec_1', t), false);
  assert.equal(validSignature('{}', `t=${t},v1=${mac}`, 'whsec_1', t + 301), false);
  assert.equal(validSignature('{}', null, 'whsec_1', t), false);
  assert.match(newRef(), /^CH-[A-Z2-9]{8}$/);
});
