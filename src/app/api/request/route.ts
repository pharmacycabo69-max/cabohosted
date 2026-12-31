import { NextResponse } from 'next/server';
import { bad, sendToTeam } from '@/lib/email';
import { readOrder } from '@/lib/order';

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return bad('body');
  if (b.company) return NextResponse.json({ ok: true }); // honeypot
  const o = readOrder(b);
  if (typeof o === 'string') return bad(o);
  const { p, q } = o;
  return sendToTeam(`Cabo Hosted: ${p.name}, llegada ${o.date}`, [
    ['Paquete', `${p.name}, ${q.size.label.es}${q.size.alcoholFree ? (q.hasAlcohol ? ', con alcohol' : ', sin alcohol') : ''}${p.minUnits ? `, ${q.units} bolsas` : ''}`],
    ['Contenido', q.items.map((i) => `${i.qty} × ${i.name.es}`).join('; ')],
    ['Extras por cotizar', o.extras.join(', ') || 'Ninguno'],
    ['Total', `Paquete $${q.subtotal} + ${o.pickup ? 'recoger en la marina' : 'entrega'} $${q.handoff} = $${q.total} USD, sin extras`],
    ['Pago', 'No pagó en línea'],
    ['Lugar', o.place],
    ['Entrega', o.pickup ? 'Recoge en la marina: RMC Pharmacy, Mercado Marina 11' : 'En su lugar'],
    ...(o.room ? [['Cuarto', o.room] as [string, string]] : []),
    ['Llegada', o.date], ['Grupo', o.group], ['Reservación', o.name], ['WhatsApp', o.phone],
    ['Notas', o.notes || 'Ninguna'], ['Idioma', o.lang === 'es' ? 'Español' : 'Inglés'],
  ]);
}
