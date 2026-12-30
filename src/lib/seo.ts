import type { Metadata } from 'next';
import { INDEXABLE, site } from '@/config/site';
import type { Lang } from '@/data/packages';

export function pageMeta(lang: Lang, paths: Record<Lang, string>, title: string, description: string, index = true): Metadata {
  return {
    title: title.startsWith(site.name) ? { absolute: title } : title,
    description,
    robots: INDEXABLE && index ? undefined : { index: false, follow: INDEXABLE },
    alternates: { canonical: paths[lang], languages: { en: paths.en, es: paths.es, 'x-default': paths.en } },
    openGraph: { title: title.startsWith(site.name) ? title : `${title} | ${site.name}`, description, url: paths[lang], siteName: site.name, type: 'website', images: [{ url: `/og-${lang}.png`, width: 1200, height: 630 }], locale: lang === 'es' ? 'es_MX' : 'en_US' },
  };
}
