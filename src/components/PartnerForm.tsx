'use client';

import { useState } from 'react';
import type { Lang } from '@/data/packages';
import { partnerKinds, partnerNeeds, type PartnerKind } from '@/data/partners';
import { dict } from '@/i18n/dict';
import { waLink } from '@/lib/whatsapp';
import { Options } from './Options';

export default function PartnerForm({ lang }: { lang: Lang }) {
  const b = dict[lang].build;
  const t = dict[lang].partners.form;
  const [kind, setKind] = useState<PartnerKind | ''>('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'invalid'>('idle');
  const [waText, setWaText] = useState('');
  const [waOpened, setWaOpened] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!kind) return;
    setStatus('sending');
    setWaOpened(false);
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const needs = partnerNeeds.filter((n) => f.getAll('needs').includes(n));
    // Ready in case the form cannot send.
    setWaText([
      `Cabo Hosted, ${t.waSubject}`, `${t.kind} ${t.kinds[kind]}`, `${t.business}: ${text('business')}`, `${t.name}: ${text('name')}`,
      ...(needs.length ? [`${t.need} ${needs.map((n) => t.needs[n]).join(', ')}`] : []),
      ...(text('volume') ? [`${t.volume} ${text('volume')}`] : []),
      ...(text('notes') ? [`${b.notes}: ${text('notes')}`] : []),
    ].join('\n'));
    try {
      const res = await fetch('/api/partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, kind, needs, name: text('name'), business: text('business'), phone: text('phone'), volume: text('volume'), notes: text('notes'), company: text('company') }),
      });
      setStatus(res.ok ? 'sent' : res.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') return <div role="status" className="bg-white p-8"><h3 className="text-3xl">{t.sentTitle}</h3><p className="mt-3">{t.sent}</p></div>;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Options name="kind" legend={t.kind} value={kind} onChange={(v) => setKind(v as PartnerKind)} options={partnerKinds.map((k) => [k, t.kinds[k]])} />
      <label className="block font-semibold">{t.business}<input name="business" required maxLength={120} autoComplete="organization" className="field mt-2" /></label>
      <label className="block font-semibold">{t.name}<input name="name" required maxLength={120} autoComplete="name" className="field mt-2" /></label>
      <label className="block font-semibold">{b.phone}<input name="phone" type="tel" required pattern="[\+0-9 \(\)\-]{8,25}" autoComplete="tel" placeholder="+1 555 010 0199" className="field mt-2" /></label>
      <fieldset>
        <legend className="font-semibold">{t.need}</legend>
        <div className="mt-2 grid gap-1">{partnerNeeds.map((n) => <label key={n} className="flex items-center gap-3 py-1.5"><input type="checkbox" name="needs" value={n} className="h-5 w-5 accent-terracotta-dark" />{t.needs[n]}</label>)}</div>
      </fieldset>
      <label className="block font-semibold">{t.volume}<input name="volume" maxLength={200} placeholder={t.volumeHint} className="field mt-2" /></label>
      <label className="block font-semibold">{b.notes}<textarea name="notes" rows={4} maxLength={2000} className="field mt-2" /></label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" disabled={status === 'sending'} className="btn-primary w-full disabled:opacity-60">{status === 'sending' ? b.sending : b.send}</button>
      <p className="text-sm text-navy/75">{b.privacy}</p>
      <div role="alert">{(status === 'error' || status === 'invalid') && <p className="font-semibold text-terracotta-dark">{b[status]}</p>}</div>
      {status === 'error' && <button type="button" onClick={() => { window.open(waLink(waText), '_blank', 'noopener,noreferrer'); setWaOpened(true); }} className="btn-outline w-full">{b.viaWa}</button>}
      {waOpened && <p role="status" className="text-sm">{b.waOpened}</p>}
    </form>
  );
}
