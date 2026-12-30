import { areas, type Area } from '@/data/areas';
import type { Lang } from '@/data/packages';

export const routes = {
  home: { en: '/', es: '/es' },
  packages: { en: '/packages', es: '/es/paquetes' },
  hotels: { en: '/hotels', es: '/es/hoteles' },
  groups: { en: '/groups', es: '/es/grupos' },
  partners: { en: '/partners', es: '/es/socios' },
  how: { en: '/how-it-works', es: '/es/como-funciona' },
  contact: { en: '/contact', es: '/es/contacto' },
  build: { en: '/build', es: '/es/arma-tu-estancia' },
  pay: { en: '/pay', es: '/es/pagar' },
  payDone: { en: '/pay/done', es: '/es/pagar/listo' },
  legal: { en: '/legal', es: '/es/legal' },
} satisfies Record<string, Record<Lang, string>>;
export type RouteKey = keyof typeof routes;

export const packagePath = (lang: Lang, id: string) => `${routes.packages[lang]}/${id}`;

export const areaPath = (lang: Lang, a: Area) => `${routes.hotels[lang]}/${a.slug[lang]}`;

/** Same page in the other language. */
export function switchPath(path: string, to: Lang): string {
  const from: Lang = to === 'en' ? 'es' : 'en';
  const clean = path.replace(/\/$/, '') || '/';
  for (const r of Object.values(routes)) if (r[from] === clean) return r[to];
  const area = areas.find((a) => areaPath(from, a) === clean);
  if (area) return areaPath(to, area);
  const base = `${routes.packages[from]}/`;
  return clean.startsWith(base) ? packagePath(to, clean.slice(base.length)) : routes.home[to];
}
