'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { earliestDate, fits, getPackage, packages, quote, type Answer, type Audience, type Lang, type PlaceType } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { Options } from './PackageChooser';
import Total from './Total';

export default function RequestForm({ lang }: { lang: Lang }) {
  const params = useSearchParams();
  const t = dict[lang];
  const b = t.build;
  const [place, setPlace] = useState<PlaceType | ''>('');
  const [group, setGroup] = useState<Audience | ''>('');
  const [id, setId] = useState(getPackage(params.get('package') ?? '')?.id ?? '');
  const p = getPackage(id);
  const [sizeId, setSize] = useState(params.get('size') ?? '');
  const [free, setFree] = useState(params.get('version') === 'alcohol-free');
  const [unitsText, setUnits] = useState(params.get('units') ?? '');
  const [answer, setAnswer] = useState<Answer | ''>('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'invalid'>('idle');

  const size = p && (p.sizes.find((s) => s.id === sizeId) ?? p.sizes[0]);
  const units = p?.minUnits ? Number(unitsText || p.minUnits) : 1;
  const q = p && size ? quote(p, size.id, free, units) : null;
  const fit = p && place ? fits(p, place, p.needs && answer ? { [p.needs]: answer } : {}) : 'yes';
  const min = p ? earliestDate(p) : undefined;
  const early = !!(min && date && date < min);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!p || !size || !q || fit === 'no' || early) return setStatus('invalid');
    setStatus('sending');
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '');
    try {
      const res = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang, placeType: place, place: text('place'), date, group, packageId: p.id, sizeId: size.id, alcoholFree: free, units,
          answer: p.needs ? answer : undefined, extras: f.getAll('extras'), adult: f.get('adult') === 'on',
          name: text('name'), phone: text('phone'), notes: text('notes'), company: text('company'),
        }),
      });
      setStatus(res.ok ? 'sent' : res.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <div role="status" className="bg-white p-8"><h2 className="text-3xl">{b.sentTitle}</h2><p className="mt-3">{b.sent}</p></div>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-12">
      <section className="space-y-6">
        <h2 className="text-2xl">{b.s1}</h2>
        <Options name="placeType" legend={b.placeType} value={place} onChange={(v) => { setPlace(v as PlaceType); setAnswer(''); }} options={(['hotel', 'villa', 'condo', 'yacht'] as const).map((k) => [k, t.places[k]])} />
        <label className="block font-semibold">{b.place}<input name="place" required maxLength={120} autoComplete="off" className="field mt-2" /></label>
        <label className="block font-semibold">{b.date}<input type="date" name="date" required min={min} value={date} onChange={(e) => setDate(e.target.value)} className="field mt-2 max-w-60" /></label>
        {early && <p className="text-sm text-terracotta-dark">{b.early(min!)}</p>}
        <Options name="group" legend={b.group} value={group} onChange={(v) => setGroup(v as Audience)} options={(Object.keys(b.groups) as Audience[]).map((k) => [k, b.groups[k]])} />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl">{b.s2}</h2>
        <label className="block font-semibold">{b.package}
          <select required value={id} onChange={(e) => { setId(e.target.value); setSize(''); setFree(false); setUnits(''); setAnswer(''); }} className="field mt-2">
            <option value="">{b.choose}</option>
            {packages.map((x) => <option key={x.id} value={x.id} disabled={!!place && fits(x, place) === 'no'}>{x.name}</option>)}
          </select>
        </label>
        {p && size && (
          <>
            {p.needs && place && p.places.includes(place) && <Options name="answer" legend={b[p.needs]} value={answer} onChange={(v) => setAnswer(v as Answer)} options={(['yes', 'no', 'unsure'] as const).map((k) => [k, b.answers[k]])} />}
            {answer === 'unsure' && <p className="text-sm text-navy/75">{b.unsureNote}</p>}
            {fit === 'no' && <p role="alert" className="font-semibold text-terracotta-dark">{b.noFit}</p>}
            {p.sizes.length > 1 && <Options name="size" legend={t.detail.size} value={size.id} onChange={setSize} options={p.sizes.map((s) => [s.id, s.label[lang]])} />}
            {size.alcoholFree && <Options name="version" legend={t.detail.version} value={free ? 'free' : 'regular'} onChange={(v) => setFree(v === 'free')} options={[['regular', t.detail.regular], ['free', t.detail.alcoholFree]]} />}
            {p.minUnits && <label className="block font-semibold">{t.detail.bags}<input type="number" inputMode="numeric" min={p.minUnits} max={500} required value={unitsText || p.minUnits} onChange={(e) => setUnits(e.target.value)} className="field mt-2 max-w-40" /><span className="mt-1 block text-sm font-normal text-navy/70">{t.detail.bagsMin(p.minUnits)}</span></label>}
            <fieldset key={p.id}>
              <legend className="font-semibold">{b.extras}</legend>
              <div className="mt-2 grid gap-1">
                {p.extras.map((x) => <label key={x.en} className="flex items-center gap-3 py-1.5"><input type="checkbox" name="extras" value={x.en} className="h-5 w-5 accent-terracotta-dark" />{x[lang]}</label>)}
              </div>
              <p className="mt-1 text-sm text-navy/70">{t.detail.extrasNote}</p>
            </fieldset>
            {q && <Total quote={q} lang={lang} />}
          </>
        )}
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl">{b.s3}</h2>
        <label className="block font-semibold">{b.name}<input name="name" required maxLength={120} autoComplete="name" className="field mt-2" /></label>
        <label className="block font-semibold">{b.phone}<input name="phone" type="tel" required pattern="[\+0-9 \(\)\-]{8,25}" autoComplete="tel" placeholder="+1 555 010 0199" className="field mt-2" /></label>
        <label className="block font-semibold">{b.notes}<textarea name="notes" rows={4} maxLength={2000} className="field mt-2" /></label>
        <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        {q?.hasAlcohol && <label className="flex items-start gap-3"><input type="checkbox" name="adult" required className="mt-0.5 h-5 w-5 shrink-0 accent-terracotta-dark" /><span>{b.adult} {t.detail.alcohol}</span></label>}
        <button type="submit" disabled={status === 'sending' || fit === 'no'} className="btn-primary w-full disabled:opacity-60">{status === 'sending' ? b.sending : b.send}</button>
        <p className="text-sm text-navy/75">{t.detail.noCharge} {b.privacy}</p>
        <div role="alert">{(status === 'error' || status === 'invalid') && <p className="font-semibold text-terracotta-dark">{b[status]}</p>}</div>
      </section>
    </form>
  );
}
