import { NextResponse } from 'next/server';
import { openPayment, payKey, readToken } from '@/lib/pay';
import { siteOrigin } from '@/lib/origin';

export async function POST(req: Request) {
  const key = payKey(process.env);
  if (!key) return NextResponse.json({ error: 'off' }, { status: 503 });
  const b = await req.json().catch(() => null);
  const read = readToken(b?.order, process.env.PAY_LINK_SECRET!);
  if (!read.ok) return NextResponse.json({ error: read.reason }, { status: 400 });
  try {
    const r = await openPayment(read, siteOrigin(req), key);
    if (r.ok) return NextResponse.json({ url: r.url });
    if (r.reason === 'paid') return NextResponse.json({ error: 'paid' }, { status: 409 });
    console.error('pay', read.order.ref, r.detail);
  } catch (err) {
    console.error('pay', read.order.ref, (err as Error).message);
  }
  return NextResponse.json({ error: 'failed' }, { status: 502 });
}
