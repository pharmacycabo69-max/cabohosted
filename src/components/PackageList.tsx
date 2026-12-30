'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fits, fromPrice, packages, type Lang, type PlaceType } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { packagePath } from '@/lib/routes';

const places: PlaceType[] = ['hotel', 'villa', 'condo', 'yacht'];

export function PackageRow({ id, lang, why }: { id: string; lang: Lang; why?: string }) {
  const p = packages.find((x) => x.id === id)!;
  const t = dict[lang].packages;
  return (
    <li>
      <Link href={packagePath(lang, p.id)} className="group grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h3 className="text-2xl group-hover:text-terracotta-dark">{p.name}</h3>
          <p className="mt-1 max-w-xl text-navy/75">{why ?? p.promise[lang]}</p>
          {p.needs && <p className="mt-2 text-sm text-navy/70">{t.needs[p.needs]}</p>}
        </div>
        <div className="sm:text-right">
          <p><span className="text-sm text-navy/70">{t.from} </span><span className="font-serif text-2xl">${fromPrice(p)}</span>{p.minUnits && <span className="text-sm text-navy/70"> {t.perPerson}</span>}</p>
          <span className="text-sm font-semibold text-terracotta-dark underline underline-offset-4">{t.view}</span>
        </div>
      </Link>
    </li>
  );
}

export default function PackageList({ lang }: { lang: Lang }) {
  const [place, setPlace] = useState<PlaceType | null>(null);
  const t = dict[lang];
  // A hotel room is treated as having no kitchen unless the guest says otherwise in the form.
  const shown = packages.filter((p) => !place || (fits(p, place) !== 'no' && !(place === 'hotel' && p.needs === 'kitchen')));
  const chip = (on: boolean) => `rounded-full border px-5 py-2.5 text-sm ${on ? 'border-navy bg-navy text-white' : 'border-navy/40 hover:border-navy'}`;
  return (
    <>
      <fieldset>
        <legend className="font-semibold">{t.packages.where}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {places.map((k) => <button key={k} type="button" aria-pressed={place === k} onClick={() => setPlace(k)} className={chip(place === k)}>{t.places[k]}</button>)}
          <button type="button" aria-pressed={!place} onClick={() => setPlace(null)} className={chip(!place)}>{t.packages.all}</button>
        </div>
      </fieldset>
      <div aria-live="polite">
        {!shown.length && <p className="mt-10">{t.packages.empty}</p>}
        {(['hotel', 'group', 'villa'] as const).map((line) => {
          const rows = shown.filter((p) => p.line === line);
          return rows.length ? (
            <section key={line} className="mt-14">
              <h2 className="text-3xl">{t.lines[line].title}</h2>
              <p className="mt-2 text-navy/75">{t.lines[line].desc}</p>
              <ul className="mt-4 divide-y divide-navy/15 border-y border-navy/15">
                {rows.map((p) => <PackageRow key={p.id} id={p.id} lang={lang} />)}
              </ul>
            </section>
          ) : null;
        })}
      </div>
    </>
  );
}
