import Link from 'next/link';
import { Suspense } from 'react';
import PlaceDirectory, { PlaceLinks } from '@/components/PlaceDirectory';
import StayPicker from '@/components/StayPicker';
import PackageChooser from '@/components/PackageChooser';
import PackageList, { PackageRow } from '@/components/PackageList';
import RequestForm from '@/components/RequestForm';
import { siblings, site } from '@/config/site';
import { areas, type Area } from '@/data/areas';
import { getPackage, packages, type Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { areaPlaces } from '@/lib/places';
import { areaPath, routes } from '@/lib/routes';
import { waLink } from '@/lib/whatsapp';

type P = { lang: Lang };

function Steps({ lang }: P) {
  return (
    <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
      {dict[lang].how.steps.map(([title, desc], i) => (
        <li key={title}>
          <span className="font-serif text-3xl text-terracotta-dark">{i + 1}</span>
          <h3 className="mt-2 text-xl">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-navy/75">{desc}</p>
        </li>
      ))}
    </ol>
  );
}

function Head({ title, intro }: { title: string; intro: string }) {
  return <><h1 className="max-w-3xl text-balance text-4xl sm:text-5xl">{title}</h1><p className="mt-4 max-w-2xl text-lg text-navy/80">{intro}</p></>;
}

export function Home({ lang }: P) {
  const t = dict[lang];
  const featured = ['room-ready', 'late-landing', 'welcome-bags', 'crew-kit', 'first-morning'];
  return (
    <>
      <StayPicker lang={lang}>
        <h1 className="text-balance text-5xl sm:text-6xl lg:text-7xl">{t.home.h1}</h1>
        <p className="mt-6 max-w-md text-xl text-white/85">{t.home.intro}</p>
      </StayPicker>
      <section className="section">
        <h2 className="max-w-2xl text-balance text-3xl sm:text-4xl">{t.home.linesTitle}</h2>
        <ul className="mt-8 divide-y divide-navy/15 border-y border-navy/15">
          {featured.map((id) => <PackageRow key={id} id={id} lang={lang} />)}
        </ul>
        <Link href={routes.packages[lang]} className="btn-outline mt-8">{t.home.see}</Link>
      </section>
      <section className="bg-sand-dark">
        <div className="section">
          <h2 className="mb-10 max-w-2xl text-balance text-3xl sm:text-4xl">{t.home.stepsTitle}</h2>
          <Steps lang={lang} />
        </div>
      </section>
    </>
  );
}

export function Packages({ lang }: P) {
  const t = dict[lang].packages;
  return (
    <div className="section">
      <Head title={t.h1} intro={t.intro} />
      <div className="mt-10"><PackageList lang={lang} /></div>
      <p className="mt-14 text-navy/80">{t.celebrations} <a href={siblings.celebrations} className="font-semibold text-terracotta-dark underline underline-offset-4">{t.celebrationsLink}</a></p>
    </div>
  );
}

export function Hotels({ lang }: P) {
  const t = dict[lang].hotels;
  return (
    <div className="section">
      <Head title={t.h1} intro={t.intro} />
      <PlaceDirectory lang={lang} groups={areas.map((a) => ({ id: a.id, name: a.name[lang], href: areaPath(lang, a), places: areaPlaces(a) }))} />
      <p className="mt-14 max-w-2xl text-sm text-navy/80">{t.independent}</p>
    </div>
  );
}

export function AreaPage({ lang, area }: P & { area: Area }) {
  const t = dict[lang].hotels;
  const places = areaPlaces(area);
  const homes = places.filter((p) => p.type !== 'hotel');
  return (
    <div className="section">
      <Link href={routes.hotels[lang]} className="text-sm underline underline-offset-4">{t.back}</Link>
      <div className="mt-5"><Head title={area.h1[lang]} intro={area.intro[lang]} /></div>
      <section className="mt-14">
        <h2 className="text-3xl">{t.list}</h2>
        <p className="mt-2 text-navy/80">{t.listNote}</p>
        <div className="mt-5"><PlaceLinks lang={lang} places={places.filter((p) => p.type === 'hotel')} /></div>
        {homes.length > 0 && <><h3 className="mt-8 text-xl">{t.homes}</h3><div className="mt-3"><PlaceLinks lang={lang} places={homes} /></div></>}
        <p className="mt-6 text-navy/80">{t.missing} <Link href={routes.home[lang]} className="font-semibold text-terracotta-dark underline underline-offset-4">{t.noMatchLink}</Link></p>
      </section>
      <section className="mt-16">
        <h2 className="text-3xl">{t.picks}</h2>
        <ul className="mt-4 divide-y divide-navy/15 border-y border-navy/15">{area.picks.map((p) => <PackageRow key={p.id} id={p.id} lang={lang} why={p.why[lang]} />)}</ul>
        <Link href={routes.packages[lang]} className="btn-outline mt-8">{t.allPackages}</Link>
      </section>
      <section className="mt-16 max-w-2xl">
        <h2 className="text-3xl">{t.questions}</h2>
        <dl className="mt-6 space-y-7">{area.questions.map((x) => <div key={x.q.en}><dt className="text-lg font-semibold">{x.q[lang]}</dt><dd className="mt-1 leading-7 text-navy/80">{x.a[lang]}</dd></div>)}</dl>
      </section>
      <p className="mt-14 max-w-2xl text-sm text-navy/80">{t.independent}</p>
    </div>
  );
}

export function PackagePage({ lang, id }: P & { id: string }) {
  const p = getPackage(id)!;
  const t = dict[lang];
  return (
    <div className="section">
      <Link href={routes.packages[lang]} className="text-sm underline underline-offset-4">{t.detail.back}</Link>
      <div className="mt-5"><Head title={p.id === 'room-ready' || p.id === 'welcome-bags' ? p.title[lang] : p.name} intro={`${p.promise[lang]} ${p.description[lang]}`} /></div>
      <div className="mt-10"><PackageChooser id={p.id} lang={lang} /></div>
      <div className="mt-16 grid gap-10 border-t border-navy/20 pt-10 sm:grid-cols-2">
        <section>
          <h2 className="text-2xl">{t.detail.good}</h2>
          <ul className="mt-4 space-y-3 text-navy/80">{[t.detail.lead(p.leadHours), ...p.notes.map((n) => n[lang]), t.detail.meet].map((n) => <li key={n}>{n}</li>)}</ul>
        </section>
        <section>
          <h2 className="text-2xl">{t.detail.extras}</h2>
          <ul className="mt-4 space-y-3 text-navy/80">{p.extras.map((x) => <li key={x.en}>{x[lang]}</li>)}</ul>
          <p className="mt-4 text-sm text-navy/70">{t.detail.extrasNote}</p>
        </section>
      </div>
    </div>
  );
}

export function How({ lang }: P) {
  const t = dict[lang].how;
  return (
    <div className="section">
      <Head title={t.h1} intro={t.intro} />
      <div className="mt-12"><Steps lang={lang} /></div>
      <h2 className="mt-16 text-3xl">{t.rulesTitle}</h2>
      <ul className="mt-5 max-w-2xl divide-y divide-navy/15 border-y border-navy/15">{t.rules.map((r) => <li key={r} className="py-4">{r}</li>)}</ul>
      <Link href={routes.build[lang]} className="btn-primary mt-10">{dict[lang].cta}</Link>
    </div>
  );
}

export function Contact({ lang }: P) {
  const t = dict[lang].contact;
  return (
    <div className="section">
      <Head title={t.h1} intro={t.intro} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={routes.build[lang]} className="btn-primary">{dict[lang].cta}</Link>
        {site.whatsappNumber && <a href={waLink(t.waText)} target="_blank" rel="noopener noreferrer" className="btn-outline">{t.wa}</a>}
      </div>
      <section className="mt-16 max-w-2xl border-t border-navy/20 pt-8">
        <h2 className="text-2xl">{t.healthTitle}</h2>
        <p className="mt-2 text-navy/80">{t.health} <a href={siblings.health} className="font-semibold text-terracotta-dark underline underline-offset-4">{t.healthLink}</a></p>
      </section>
    </div>
  );
}

export function Build({ lang }: P) {
  const t = dict[lang].build;
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <Head title={t.h1} intro={t.intro} />
      <div className="mt-10"><Suspense fallback={null}><RequestForm lang={lang} /></Suspense></div>
    </div>
  );
}

export function Legal({ lang }: P) {
  const t = dict[lang].legal;
  return (
    <article className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-4xl">{t.h1}</h1>
      {t.sections.map(([h, body]) => <section key={h} className="mt-8"><h2 className="text-2xl">{h}</h2><p className="mt-2 leading-7 text-navy/80">{body}</p></section>)}
    </article>
  );
}

export const packageParams = () => packages.map((p) => ({ id: p.id }));
