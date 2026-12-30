import zones from '@/data/places.json';
import type { Area } from '@/data/areas';
import type { Lang, PlaceType, Text } from '@/data/packages';

export type Place = { id: string; name: string; type: PlaceType; zone: Text };
type Indexed = Place & { text: string; own: string };

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

type Raw = { id: string; name: string; homes?: boolean; was?: string[]; /** No recent proof that it is open: searchable, but not on public pages. */ unconfirmed?: boolean };
const all: Indexed[] = zones.flatMap((z) =>
  (z.places as Raw[]).map((p) => {
    const own = plain([p.name, ...(p.was ?? [])].join(' '));
    return { id: p.id, name: p.name, type: p.homes ? ('villa' as const) : ('hotel' as const), zone: z.name, own, text: `${own} ${plain([z.name.en, z.name.es, ...z.aliases].join(' '))}` };
  }),
);

export const getPlace = (id: string): Place | undefined => all.find((p) => p.id === id);

/** Places shown on an area page: hotels first, then villa communities. */
export const areaPlaces = (a: Area): Place[] =>
  zones.filter((z) => a.zones.includes(z.id))
    .flatMap((z) => (z.places as Raw[]).filter((p) => !p.unconfirmed).map((p) => getPlace(p.id)!))
    .sort((x, y) => (x.type === y.type ? x.name.localeCompare(y.name) : x.type === 'hotel' ? -1 : 1));

/** Every typed word must appear; matches in the name come before matches in the zone. */
export function searchPlaces(query: string, limit = 7): Place[] {
  const words = plain(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const score = (p: Indexed) => (p.own.startsWith(words.join(' ')) ? 0 : words.every((w) => p.own.includes(w)) ? 1 : 2);
  return all.filter((p) => words.every((w) => p.text.includes(w))).sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name)).slice(0, limit);
}

export const zoneName = (p: Place, lang: Lang) => p.zone[lang];
