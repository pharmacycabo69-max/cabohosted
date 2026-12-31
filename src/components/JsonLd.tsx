import { site } from '@/config/site';
import type { Lang, Package } from '@/data/packages';
import { packagePath } from '@/lib/routes';

const ctx = { '@context': 'https://schema.org' };

export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export const crumbs = (steps: [string, string][]) => ({
  ...ctx, '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })),
});

/** Only facts shown on the page: no ratings, stock or photo until we have real ones. */
export const product = (p: Package, lang: Lang) => ({
  ...ctx, '@type': 'Product', name: p.name, description: p.description[lang], brand: { '@type': 'Brand', name: site.name },
  offers: p.sizes.flatMap((s) => [s, ...(s.alcoholFree ? [s.alcoholFree] : [])].map((v) => ({
    '@type': 'Offer', name: `${p.name}, ${s.label[lang]}`, price: v.price, priceCurrency: 'USD', url: site.url + packagePath(lang, p.id), seller: { '@id': `${site.url}/#org` },
    ...(p.minUnits ? { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: p.minUnits } } : {}),
  }))),
});
