import type { MetadataRoute } from 'next';
import { INDEXABLE, site } from '@/config/site';
import { packages } from '@/data/packages';
import { packagePath, routes } from '@/lib/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return [];
  const { build: _build, ...indexed } = routes;
  const pairs = [...Object.values(indexed), ...packages.map((p) => ({ en: packagePath('en', p.id), es: packagePath('es', p.id) }))];
  return pairs.flatMap((r) =>
    [r.en, r.es].map((path) => ({
      url: `${site.url}${path === '/' ? '' : path}`,
      alternates: { languages: { en: `${site.url}${r.en === '/' ? '' : r.en}`, es: `${site.url}${r.es}` } },
    })),
  );
}
