'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { earliestDate, fits, getPackage, packages, quote, type Answer, type Audience, type Lang } from '@/data/packages';
import { marinaPickup } from '@/config/site';
import { dict } from '@/i18n/dict';
import { loadStay, saveStay, type Stay } from '@/lib/stay';
import { waLink } from '@/lib/whatsapp';
import { Options } from './Options';
import PlaceField from './PlaceField';
import Total from './Total';

export default function RequestForm({ lang }: { lang: Lang }) {
  const params = useSearchParams();
  const t = dict[lang];
  const b = t.build;
  const [stay, setStay] = useState<Stay>(loadStay);
  const { type: place, group, date } = stay;
  const [id, setId] = useState(getPackage(params.get('package') ?? '')?.id ?? '');
  const p = getPackage(id);
  const [sizeId, setSize] = useState(params.get('size') ?? '');
  const [free, setFree] = useState(params.get('version') === 'alcohol-free');
  const [unitsText, setUnits] = useState(params.get('units') ?? '');
  const [pickup, setPickup] = useState(false);
  const [waText, setWaText] = useState('');
  const [waOpened, setWaOpened] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'opening' | 'sent' | 'error' | 'invalid' | 'card'>('idle');

  const [card, setCard] = useState(false);
  const [extras, setExtras] = useState<string[]>([]);
  useEffect(() => { fetch('/api/pay').then((r) => r.json()).then((d) => setCard(d.enabled === true)).catch(() => {}); }, []);

  const answer = p?.needs ? stay[p.needs] : '';

  function update(part: Partial<Stay>) {
    const next = { ...stay, ...part };
    setStay(next);
    saveStay(next);
  }

  const size = p && (p.sizes.find((s) => s.id === sizeId) ?? p.sizes[0]);
  const units = p?.minUnits ? Number(unitsText || p.minUnits) : 1;
  const q = p && size ? quote(p, size.id, free, units, pickup) : null;
  const fit = p && place ? fits(p, place, p.needs && answer ? { [p.needs]: answer } : {}) : 'yes';
  const min = p ? earliestDate(p) : undefined;
  const early = !!(min && date && date < min);

  const canPay = card && extras.length === 0;
  const busy = status === 'sending' || status === 'opening' || fit === 'no';

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!p || !size || !q || !place || !stay.place.trim() || fit === 'no' || early) return setStatus('invalid');
    const byCard = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'card';
    setStatus(byCard ? 'opening' : 'sending');
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const chosen = p.extras.filter((x) => extras.includes(x.en)).map((x) => x[lang]);
    // Ready in case the form cannot send: the guest can pass on the same request by WhatsApp.
    setWaOpened(false);
    setWaText([
      'Cabo Hosted',
      `${b.package}: ${p.name}, ${size.label[lang]}${size.alcoholFree ? `, ${free ? t.detail.alcoholFree : t.detail.regular}` : ''}${p.minUnits ? `, ${units}` : ''}`,
      `${t.detail.total}: $${q.total} USD${chosen.length ? ` + ${b.extras.toLowerCase()}` : ''}`,
      ...(chosen.length ? [`${b.extras}: ${chosen.join(', ')}`] : []),
      `${t.places[place]}: ${stay.place.trim()}`,
      ...(p.needs && answer ? [`${b[p.needs]} ${b.answers[answer]}`] : []),
      `${b.date}: ${date}`,
      ...(pickup ? [`${b.handover} ${t.marina.name}`] : []),
      ...(group ? [`${b.group} ${b.groups[group]}`] : []),
      `${b.name}: ${text('name')}`,
      ...(text('notes') ? [`${b.notes}: ${text('notes')}`] : []),
    ].join('\n'));
    try {
      const res = await fetch(byCard ? '/api/pay' : '/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang, placeType: place, place: stay.place.trim(), placeId: stay.placeId, date, group, packageId: p.id, sizeId: size.id, alcoholFree: free, units, pickup,
          answer: p.needs ? answer : undefined, extras, adult: f.get('adult') === 'on',
          name: text('name'), phone: text('phone'), notes: text('notes'), company: text('company'),
        }),
      });
      if (byCard) return res.ok ? window.location.assign((await res.json()).url) : setStatus(res.status === 400 ? 'invalid' : 'card');
      setStatus(res.ok ? 'sent' : res.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus(byCard ? 'card' : 'error');
    }
  }

  if (status === 'sent') {
    return <div role="status" className="bg-white p-8"><h2 className="text-3xl">{b.sentTitle}</h2><p className="mt-3">{b.sent}</p></div>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-12">
      <section className="space-y-6">
        <h2 className="text-2xl">{b.s1}</h2>
        <PlaceField lang={lang} stay={stay} onChange={update} />
        <label className="block font-semibold">{b.date}<input type="date" name="date" required min={min} value={date} onChange={(e) => update({ date: e.target.value })} className="field mt-2 max-w-60" /></label>
        {early && <p className="text-sm text-terracotta-dark">{b.early(min!)}</p>}
        <Options name="group" legend={b.group} value={group} onChange={(v) => update({ group: v as Audience })} options={(Object.keys(b.groups) as Audience[]).map((k) => [k, b.groups[k]])} />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl">{b.s2}</h2>
        <label className="block font-semibold">{b.package}
          <select required value={id} onChange={(e) => { setId(e.target.value); setSize(''); setFree(false); setUnits(''); setExtras([]); }} className="field mt-2">
            <option value="">{b.choose}</option>
            {packages.map((x) => <option key={x.id} value={x.id} disabled={!!place && fits(x, place) === 'no'}>{x.name}</option>)}
          </select>
        </label>
        {p && size && (
          <>
            {p.needs && place && p.places.includes(place) && <Options name="answer" legend={b[p.needs]} value={answer} onChange={(v) => update({ [p.needs!]: v as Answer })} options={(['yes', 'no', 'unsure'] as const).map((k) => [k, b.answers[k]])} />}
            {answer === 'unsure' && <p className="text-sm text-navy/75">{b.unsureNote}</p>}
            {fit === 'no' && <p role="alert" className="font-semibold text-terracotta-dark">{b.noFit}</p>}
            {p.sizes.length > 1 && <Options name="size" legend={t.detail.size} value={size.id} onChange={setSize} options={p.sizes.map((s) => [s.id, s.label[lang]])} />}
            {size.alcoholFree && <Options name="version" legend={t.detail.version} value={free ? 'free' : 'regular'} onChange={(v) => setFree(v === 'free')} options={[['regular', t.detail.regular], ['free', t.detail.alcoholFree]]} />}
            {p.minUnits && <label className="block font-semibold">{t.detail.bags}<input type="number" inputMode="numeric" min={p.minUnits} max={500} required value={unitsText || p.minUnits} onChange={(e) => setUnits(e.target.value)} className="field mt-2 max-w-40" /><span className="mt-1 block text-sm font-normal text-navy/70">{t.detail.bagsMin(p.minUnits)}</span></label>}
            <fieldset key={p.id}>
              <legend className="font-semibold">{b.extras}</legend>
              <div className="mt-2 grid gap-1">
                {p.extras.map((x) => <label key={x.en} className="flex items-center gap-3 py-1.5"><input type="checkbox" name="extras" value={x.en} checked={extras.includes(x.en)} onChange={(e) => setExtras(e.target.checked ? [...extras, x.en] : extras.filter((v) => v !== x.en))} className="h-5 w-5 accent-terracotta-dark" />{x[lang]}</label>)}
              </div>
              <p className="mt-1 text-sm text-navy/70">{t.detail.extrasNote}</p>
            </fieldset>
            <Options name="handover" legend={b.handover} value={pickup ? 'marina' : 'place'} onChange={(v) => setPickup(v === 'marina')} options={[['place', b.atPlace], ['marina', t.marina.name]]} />
            {pickup && <p className="text-sm text-navy/75">{t.marina.note} <a href={marinaPickup.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t.marina.map}</a></p>}
            {q && <Total quote={q} lang={lang} pickup={pickup} />}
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
        {canPay && q && (
          <>
            <button type="submit" value="card" disabled={busy} className="btn-primary w-full disabled:opacity-60">{status === 'opening' ? t.pay.opening : t.pay.button(q.total)}</button>
            <p className="text-sm text-navy/75">{t.pay.note(q.total)}</p>
          </>
        )}
        {card && extras.length > 0 && <p className="text-sm text-navy/75">{t.pay.extras}</p>}
        <button type="submit" disabled={busy} className={`${canPay ? 'btn-outline' : 'btn-primary'} w-full disabled:opacity-60`}>{status === 'sending' ? b.sending : canPay ? t.pay.without : b.send}</button>
        <p className="text-sm text-navy/75">{!canPay && t.detail.noCharge} {b.privacy}</p>
        <div role="alert">{(status === 'error' || status === 'invalid') && <p className="font-semibold text-terracotta-dark">{b[status]}</p>}{status === 'card' && <p className="font-semibold text-terracotta-dark">{t.pay.failed}</p>}</div>
        {status === 'error' && <button type="button" onClick={() => { window.open(waLink(waText), '_blank', 'noopener,noreferrer'); setWaOpened(true); }} className="btn-outline w-full">{b.viaWa}</button>}
        {waOpened && <p role="status" className="text-sm">{b.waOpened}</p>}
      </section>
    </form>
  );
}
