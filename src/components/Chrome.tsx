import Link from 'next/link';
import type { Lang } from '@/data/packages';
import { site } from '@/config/site';
import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { waLink } from '@/lib/whatsapp';
import LangSwitch from './LangSwitch';
import MobileMenu from './MobileMenu';

const links = ['packages', 'hotels', 'groups', 'partners', 'how', 'contact'] as const;

export function Header({ lang }: { lang: Lang }) {
  const t = dict[lang];
  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-sand/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href={routes.home[lang]} className="font-serif text-xl font-semibold">{site.name}</Link>
        <nav className="hidden items-center gap-6 text-sm xl:flex">
          {links.map((k) => <Link key={k} href={routes[k][lang]} className="hover:text-terracotta-dark">{t.nav[k]}</Link>)}
          <LangSwitch lang={lang} />
          <Link href={routes.build[lang]} className="btn-primary !py-2.5">{t.cta}</Link>
        </nav>
        <MobileMenu label={t.menu}>
          {links.map((k) => <Link key={k} href={routes[k][lang]} className="block rounded-lg px-3 py-3 hover:bg-sand">{t.nav[k]}</Link>)}
          <div className="px-3 py-3"><LangSwitch lang={lang} /></div>
          <Link href={routes.build[lang]} className="btn-primary mt-1 w-full">{t.cta}</Link>
        </MobileMenu>
      </div>
    </header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const t = dict[lang];
  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:justify-between">
        <div className="max-w-sm">
          <p className="font-serif text-xl text-white">{site.name}</p>
          <p className="mt-2 text-sm">{t.footer} {t.priceUsd}</p>
          {site.whatsappNumber && <p className="mt-2 text-sm"><a href={waLink(t.contact.waText)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">WhatsApp {site.phoneDisplay}</a></p>}
          {site.email && <p className="mt-2 text-sm">{site.email}</p>}
        </div>
        <nav className="grid gap-2 text-sm">
          {([...links, 'legal'] as const).map((k) => <Link key={k} href={routes[k][lang]} className="py-1 hover:text-white">{t.nav[k]}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
