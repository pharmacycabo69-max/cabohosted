import { NextResponse } from 'next/server';
import { cardEnabled, openPayment } from '@/lib/core';
import { bad } from '@/lib/email';
import { readOrder } from '@/lib/order';

export const dynamic = 'force-dynamic';

/** The form shows the card button only when this says so. */
export const GET = async () => NextResponse.json({ enabled: await cardEnabled() });

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object' || b.company) return bad('body');
  const o = readOrder(b);
  if (typeof o === 'string') return bad(o);
  if (o.extras.length) return bad('extras'); // a person prices those first
  const { status, data } = await openPayment({
    l: o.lang, package: o.p.id, size: o.q.size.id, alcoholFree: o.alcoholFree, units: o.q.units, pickup: o.pickup, total: o.q.total, adult: b.adult === true,
    arrival: o.date, place: o.place, guest: o.name, phone: o.phone, group: o.group, room: o.room, notes: o.notes,
  });
  if (status === 200 && typeof data.url === 'string') return NextResponse.json({ url: data.url });
  console.error('pay', status, data.error);
  return NextResponse.json({ error: 'failed' }, { status: 502 });
}
