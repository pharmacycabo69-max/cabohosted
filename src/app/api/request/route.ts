import { NextResponse } from 'next/server';
import { earliestDate, fits, getPackage, quote, type Answer, type Audience, type PlaceType } from '@/data/packages';
import { bad, sendToTeam, text } from '@/lib/email';
import { siteOrigin } from '@/lib/origin';
import { newRef, payKey, payToken } from '@/lib/pay';
import { getPlace } from '@/lib/places';
import { routes } from '@/lib/routes';

const PLACE_ES: Record<PlaceType, string> = { hotel: 'hotel', villa: 'villa', condo: 'condo', yacht: 'yate' };
const GROUP_ES: Record<Audience, string> = { couple: 'Pareja', family: 'Familia', friends: 'Amigos', wedding: 'Grupo de boda', business: 'Negocios' };

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return bad('body');
  if (b.company) return NextResponse.json({ ok: true }); // honeypot

  const p = getPackage(text(b.packageId, 40));
  const known = getPlace(text(b.placeId, 100));
  const place = known?.name ?? text(b.place, 120);
  const placeType = known?.type ?? (b.placeType as PlaceType);
  const name = text(b.name, 120);
  const phone = text(b.phone, 25);
  const date = text(b.date, 10);
  if (!p || !place || !name || phone.replace(/\D/g, '').length < 8) return bad('fields');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < earliestDate(p)) return bad('date');
  if (typeof b.group !== 'string' || !Object.hasOwn(GROUP_ES, b.group)) return bad('group');

  // The page's rules and totals are never trusted: both are worked out again here.
  const answer: Answer | undefined = ['yes', 'no', 'unsure'].includes(b.answer) ? b.answer : undefined;
  if (p.needs && !answer) return bad('answer');
  if (fits(p, placeType, p.needs ? { [p.needs]: answer } : {}) === 'no') return bad('fit');
  const pickup = b.pickup === true;
  const q = quote(p, text(b.sizeId, 20), b.alcoholFree === true, p.minUnits ? Number(b.units) : 1, pickup);
  if (!q) return bad('size');
  if (q.hasAlcohol && b.adult !== true) return bad('adult');

  const extras = p.extras.filter((x) => Array.isArray(b.extras) && b.extras.includes(x.en)).map((x) => x.es);
  const ref = newRef();
  const lang = b.lang === 'es' ? 'es' : 'en';
  // A person sends this link to the guest once the order is confirmed. No link while card payment is off.
  const link = payKey(process.env) && `${siteOrigin(req)}${routes.pay[lang]}?order=${payToken({ ref, package: p.id, size: q.size.id, alcoholFree: b.alcoholFree === true, units: q.units, pickup, date, total: q.total, extras: extras.length > 0, lang }, process.env.PAY_LINK_SECRET!)}`;
  const rows: [string, unknown][] = [
    ['Folio', ref],
    ['Paquete', `${p.name}, ${q.size.label.es}${q.size.alcoholFree ? (q.hasAlcohol ? ', con alcohol' : ', sin alcohol') : ''}${p.minUnits ? `, ${q.units} bolsas` : ''}`],
    ['Contenido', q.items.map((i) => `${i.qty} × ${i.name.es}`).join('; ')],
    ['Extras por cotizar', extras.join(', ') || 'Ninguno'],
    ['Total', `Paquete $${q.subtotal} + ${pickup ? 'recoger en la marina' : 'entrega'} $${q.handoff} = $${q.total} USD, sin extras`],
    ['Lugar', known ? `${place}, ${known.zone.es}` : `${place} (${PLACE_ES[placeType]}). No está en la lista: confirmar`],
    ['Entrega', pickup ? 'Recoge en la marina: RMC Pharmacy, Mercado Marina 11' : 'En su lugar'],
    ...(p.needs ? [[p.needs === 'kitchen' ? '¿Tiene cocina?' : '¿Tiene refrigerador?', { yes: 'Sí', no: 'No', unsure: 'No sabe: confirmar' }[answer!]] as [string, string]] : []),
    ['Llegada', date], ['Grupo', GROUP_ES[b.group as Audience]], ['Reservación', name], ['WhatsApp', phone],
    ['Notas', text(b.notes, 2000) || 'Ninguna'], ['Idioma', lang === 'es' ? 'Español' : 'Inglés'],
    ...(link ? [[`Enlace de pago, para mandar al huésped solo después de confirmar${extras.length ? ' (no incluye los extras)' : ''}`, link] as [string, string]] : []),
  ];

  return sendToTeam(`Cabo Hosted: ${p.name}, llegada ${date} (${ref})`, rows);
}
