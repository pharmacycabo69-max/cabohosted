'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import type { Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { searchPlaces, type Place } from '@/lib/places';
import { routes } from '@/lib/routes';
import { loadStay, saveStay } from '@/lib/stay';

/** Each place opens the picker on the home page with that place already chosen. */
export function PlaceLinks({ lang, places }: { lang: Lang; places: Place[] }) {
  function pick(p: Place) {
    const stay = loadStay();
    saveStay({ ...stay, place: p.name, placeId: p.id, type: p.type, ...(stay.placeId === p.id ? {} : { kitchen: '', fridge: '' }) });
  }
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {places.map((p) => <li key={p.id} className="border-b border-navy/10"><Link href={routes.home[lang]} onClick={() => pick(p)} className="block py-3 hover:text-terracotta-dark hover:underline">{p.name}</Link></li>)}
    </ul>
  );
}

type Group = { id: string; name: string; href: string; places: Place[] };

export default function PlaceDirectory({ lang, groups }: { lang: Lang; groups: Group[] }) {
  const t = dict[lang].hotels;
  const id = useId();
  const [query, setQuery] = useState('');
  const found = query.trim() ? new Set(searchPlaces(query, Infinity).map((p) => p.id)) : null;
  const shown = groups.map((g) => ({ ...g, places: found ? g.places.filter((p) => found.has(p.id)) : g.places })).filter((g) => g.places.length);
  return (
    <>
      <div className="mt-8 max-w-xl">
        <label htmlFor={id} className="font-semibold">{t.search}</label>
        <input id={id} type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" className="field mt-2" />
      </div>
      <div aria-live="polite">
        {!shown.length && <p className="mt-10">{t.noMatch} <Link href={routes.home[lang]} className="font-semibold text-terracotta-dark underline underline-offset-4">{t.noMatchLink}</Link></p>}
      </div>
      {shown.map((g) => (
        <section key={g.id} className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-3xl">{g.name}</h2>
            <Link href={g.href} className="py-1 text-sm font-semibold text-terracotta-dark underline underline-offset-4">{t.areaLink(g.name)}</Link>
          </div>
          <div className="mt-4"><PlaceLinks lang={lang} places={g.places} /></div>
        </section>
      ))}
    </>
  );
}
