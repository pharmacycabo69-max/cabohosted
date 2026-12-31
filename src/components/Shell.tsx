import { Fraunces, Inter } from 'next/font/google';
import type { Lang } from '@/data/packages';
import { site } from '@/config/site';
import { Footer, Header } from './Chrome';
import JsonLd from './JsonLd';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

const jsonLd = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url },
  { '@type': 'WebSite', name: site.name, url: site.url, inLanguage: ['en', 'es'], publisher: { '@id': `${site.url}/#org` } },
] };

export default function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <JsonLd data={jsonLd} />
        <Header lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
