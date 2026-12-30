import { NextResponse } from 'next/server';
import { sendToTeam } from '@/lib/email';
import { isOwn, payKey, validSignature, type Session } from '@/lib/pay';

/** Stripe tells us here that an order was paid, and the team gets an email. Any answer but a 200 makes Stripe try again. */
export async function POST(req: Request) {
  if (!payKey(process.env)) return NextResponse.json({ error: 'off' }, { status: 503 });
  const payload = await req.text();
  if (!validSignature(payload, req.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET!)) return NextResponse.json({ error: 'signature' }, { status: 400 });

  const event = JSON.parse(payload) as { type: string; data: { object: Session } };
  const s = event.data.object;
  // The Stripe account is shared: other sites' payments are not ours to report.
  if (event.type !== 'checkout.session.completed' || s.payment_status !== 'paid' || !isOwn(s)) return NextResponse.json({ ignored: true });

  const m = s.metadata ?? {};
  const total = `$${((s.amount_total ?? 0) / 100).toFixed(2)} USD`;
  const test = s.livemode ? '' : '[PRUEBA] ';
  return sendToTeam(`${test}Cabo Hosted: pago recibido ${m.order_ref}, ${total}`, [
    ['Folio', `${m.order_ref}. Los datos del huésped están en el correo de la solicitud con este folio`],
    ['Pagado', total],
    ['Paquete', [m.package, m.size, m.version, Number(m.units) > 1 && `${m.units} bolsas`].filter(Boolean).join(', ')],
    ['Llegada', m.arrival],
    ['Entrega', m.handover === 'marina pickup' ? 'Recoge en la marina, Mercado Marina 11' : 'En su lugar'],
    ...(m.extras?.startsWith('asked') ? [['Extras', 'Pidió extras. No están en este pago'] as [string, string]] : []),
    ['Pagó', [s.customer_details?.name, s.customer_details?.email].filter(Boolean).join(', ')],
    ['Pago en Stripe', `https://dashboard.stripe.com/${s.livemode ? '' : 'test/'}payments/${s.payment_intent}`],
  ], `paid-${s.id}`);
}
