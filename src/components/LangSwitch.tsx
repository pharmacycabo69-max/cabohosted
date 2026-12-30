'use client';

import { usePathname } from 'next/navigation';
import type { Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { switchPath } from '@/lib/routes';

// A plain link: each language has its own root layout, so the page reloads anyway.
export default function LangSwitch({ lang }: { lang: Lang }) {
  const to: Lang = lang === 'en' ? 'es' : 'en';
  return <a href={switchPath(usePathname(), to)} onClick={(e) => { e.currentTarget.search = window.location.search; }} hrefLang={to} lang={to} className="underline underline-offset-4 hover:text-terracotta-dark">{dict[lang].other}</a>;
}
