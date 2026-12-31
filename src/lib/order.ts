import { earliestDate, fits, getPackage, quote, type Answer, type Audience, type PlaceType } from '@/data/packages';
import { text } from '@/lib/email';
import { getPlace } from '@/lib/places';

const GROUP_ES: Record<Audience, string> = { couple: 'Pareja', family: 'Familia', friends: 'Amigos', wedding: 'Grupo de boda', business: 'Negocios' };
const PLACE_ES: Record<PlaceType, string> = { hotel: 'hotel', villa: 'villa', condo: 'condo', yacht: 'yate' };
const ANSWER_ES: Record<Answer, string> = { yes: 'Sí', no: 'No', unsure: 'No sabe: confirmar' };

/** Reads what the form sent. The page's rules and totals are never trusted: both are worked out again here. */
export function readOrder(b: any) {
  const p = getPackage(text(b?.packageId, 40));
  const known = getPlace(text(b?.placeId, 100));
  const place = known?.name ?? text(b?.place, 120);
  const placeType = known?.type ?? (b?.placeType as PlaceType);
  const name = text(b?.name, 120);
  const phone = text(b?.phone, 25);
  const date = text(b?.date, 10);
  if (!p || !place || !name || phone.replace(/\D/g, '').length < 8) return 'fields';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < earliestDate(p)) return 'date';
  if (typeof b.group !== 'string' || !Object.hasOwn(GROUP_ES, b.group)) return 'group';

  const answer: Answer | undefined = ['yes', 'no', 'unsure'].includes(b.answer) ? b.answer : undefined;
  if (p.needs && !answer) return 'answer';
  if (fits(p, placeType, p.needs ? { [p.needs]: answer } : {}) === 'no') return 'fit';
  const pickup = b.pickup === true;
  const q = quote(p, text(b.sizeId, 20), b.alcoholFree === true, p.minUnits ? Number(b.units) : 1, pickup);
  if (!q) return 'size';
  if (q.hasAlcohol && b.adult !== true) return 'adult';

  return {
    p, q, pickup, name, phone, date, alcoholFree: b.alcoholFree === true, lang: b.lang === 'es' ? ('es' as const) : ('en' as const),
    group: GROUP_ES[b.group as Audience],
    place: known ? `${place}, ${known.zone.es}` : `${place} (${PLACE_ES[placeType]}). No está en la lista: confirmar`,
    room: p.needs ? `${p.needs === 'kitchen' ? '¿Tiene cocina?' : '¿Tiene refrigerador?'} ${ANSWER_ES[answer!]}` : '',
    extras: p.extras.filter((x) => Array.isArray(b.extras) && b.extras.includes(x.en)).map((x) => x.es),
    notes: text(b.notes, 2000),
  };
}
