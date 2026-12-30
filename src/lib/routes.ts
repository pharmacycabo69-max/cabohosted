import type { Lang } from '@/data/packages';

export const routes = {
  home: { en: '/', es: '/es' },
  packages: { en: '/packages', es: '/es/paquetes' },
  how: { en: '/how-it-works', es: '/es/como-funciona' },
  contact: { en: '/contact', es: '/es/contacto' },
  build: { en: '/build', es: '/es/arma-tu-estancia' },
  legal: { en: '/legal', es: '/es/legal' },
} satisfies Record<string, Record<Lang, string>>;
export type RouteKey = keyof typeof routes;

export const packagePath = (lang: Lang, id: string) => `${routes.packages[lang]}/${id}`;

/** Same page in the other language. */
export function switchPath(path: string, to: Lang): string {
  const from: Lang = to === 'en' ? 'es' : 'en';
  const clean = path.replace(/\/$/, '') || '/';
  for (const r of Object.values(routes)) if (r[from] === clean) return r[to];
  const base = `${routes.packages[from]}/`;
  return clean.startsWith(base) ? packagePath(to, clean.slice(base.length)) : routes.home[to];
}
