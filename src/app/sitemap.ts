import type { MetadataRoute } from 'next';
import { INDEXABLE, site } from '@/config/site';
import { areas } from '@/data/areas';
import { packages } from '@/data/packages';
import { areaPath, packagePath, routes } from '@/lib/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return [];
  const { build: _build, pay: _pay, payDone: _payDone, ...indexed } = routes;
  const pairs = [...Object.values(indexed), ...packages.map((p) => ({ en: packagePath('en', p.id), es: packagePath('es', p.id) })), ...areas.map((a) => ({ en: areaPath('en', a), es: areaPath('es', a) }))];
  return pairs.flatMap((r) =>
    [r.en, r.es].map((path) => ({
      url: `${site.url}${path === '/' ? '' : path}`,
      alternates: { languages: { en: `${site.url}${r.en === '/' ? '' : r.en}`, es: `${site.url}${r.es}` } },
    })),
  );
}
