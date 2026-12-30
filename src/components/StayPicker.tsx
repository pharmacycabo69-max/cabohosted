'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { earliestDate, fits, fromPrice, getPackage, recommend, type Answer, type Audience, type Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { packagePath, routes } from '@/lib/routes';
import { emptyStay, loadStay, saveStay, type Stay } from '@/lib/stay';
import { Options } from './Options';
import PlaceField from './PlaceField';

export default function StayPicker({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = dict[lang];
  const [stay, setStay] = useState<Stay>(emptyStay);
  const [today, setToday] = useState<string>();
  const [shown, setShown] = useState(false);
  const [missing, setMissing] = useState(false);
  const results = useRef<HTMLHeadingElement>(null);

  // After the static page loads: bring back this tab's answers and today's date in Los Cabos.
  useEffect(() => {
    setToday(earliestDate(getPackage('lost-luggage')!));
    const saved = loadStay();
    setStay(saved);
    setShown(!!(saved.place && saved.type && saved.group && saved.date));
  }, []);

  function update(part: Partial<Stay>) {
    const next = { ...stay, ...part };
    setStay(next);
    saveStay(next);
    setMissing(false);
  }

  const { type, group, date } = stay;
  const ready = !!(stay.place.trim() && type && group && date && (!today || date >= today));
  const rec = shown && ready ? recommend({ type, group, date, kitchen: stay.kitchen || undefined, fridge: stay.fridge || undefined }) : null;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return setMissing(true);
    setShown(true);
    requestAnimationFrame(() => { results.current?.focus({ preventScroll: true }); results.current?.scrollIntoView({ block: 'start' }); });
  }

  const answers = (['yes', 'no', 'unsure'] as const).map((k): [string, string] => [k, t.build.answers[k]]);
  return (
    <>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-20">
          <div>{children}</div>
          <form onSubmit={onSubmit} noValidate className="space-y-6 bg-white px-5 py-7 text-navy sm:px-8">
            <h2 className="text-2xl">{t.stay.title}</h2>
            <PlaceField lang={lang} stay={stay} onChange={update} />
            <Options name="group" legend={t.stay.group} value={group} onChange={(v) => update({ group: v as Audience })} options={(Object.keys(t.build.groups) as Audience[]).map((k) => [k, t.build.groups[k]])} />
            <label className="block font-semibold">{t.stay.date}<input type="date" required min={today} value={date} onChange={(e) => update({ date: e.target.value })} className="field mt-2" /></label>
            <div role="alert">{missing && <p className="font-semibold text-terracotta-dark">{t.stay.missing}</p>}</div>
            <button type="submit" className="btn-primary w-full">{t.stay.submit}</button>
          </form>
        </div>
      </section>

      {rec && (
        <section className="bg-sand-dark" aria-labelledby="stay-results">
          <div className="section !pb-16">
            <h2 id="stay-results" ref={results} tabIndex={-1} className="scroll-mt-24 text-balance text-3xl outline-none sm:text-4xl">{t.stay.results(stay.place.trim())}</h2>
            <p className="mt-2 text-navy/80">{rec.picks.length ? t.stay.resultsNote : t.stay.none}</p>
            {type !== 'yacht' && (
              <div className="mt-6">
                <p className="text-sm text-navy/80">{t.stay.refine}</p>
                <div className="mt-3 flex flex-wrap gap-x-10 gap-y-5">
                  {type === 'hotel' && <Options name="fridge" legend={t.build.fridge} value={stay.fridge} onChange={(v) => update({ fridge: v as Answer })} options={answers} />}
                  <Options name="kitchen" legend={t.build.kitchen} value={stay.kitchen} onChange={(v) => update({ kitchen: v as Answer })} options={answers} />
                </div>
              </div>
            )}
            <ul className="mt-8 divide-y divide-navy/20 border-y border-navy/20" aria-live="polite">
              {rec.picks.map((p) => (
                <li key={p.id} className="grid gap-x-8 gap-y-3 py-6 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <h3 className="text-2xl">{p.name}</h3>
                    <p className="mt-1 max-w-xl text-navy/80">{p.promise[lang]}</p>
                    {p.needs === 'fridge' && fits(p, 'hotel', { fridge: stay.fridge || undefined }) === 'ask' && <p className="mt-2 text-sm text-navy/80">{t.packages.needs.fridge}. {t.stay.confirmFridge}</p>}
                    <Link href={packagePath(lang, p.id)} className="mt-2 inline-block text-sm font-semibold text-terracotta-dark underline underline-offset-4">{t.packages.view}</Link>
                  </div>
                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <p><span className="text-sm text-navy/80">{t.packages.from} </span><span className="font-serif text-2xl">${fromPrice(p)}</span>{p.minUnits && <span className="text-sm text-navy/80"> {t.packages.perPerson}</span>}</p>
                    <Link href={`${routes.build[lang]}?package=${p.id}`} aria-label={`${t.stay.choose} ${p.name}`} className="btn-primary">{t.stay.choose}</Link>
                  </div>
                </li>
              ))}
            </ul>
            {rec.tooSoon.length > 0 && <p className="mt-4 text-sm text-navy/80">{t.stay.tooSoon(rec.tooSoon.map((p) => p.name).join(', '))}</p>}
          </div>
        </section>
      )}
    </>
  );
}
