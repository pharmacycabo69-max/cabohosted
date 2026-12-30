'use client';

import Link from 'next/link';
import { useState } from 'react';
import { getPackage, quote, type Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import HostNote from './HostNote';
import Total from './Total';

export default function PackageChooser({ id, lang }: { id: string; lang: Lang }) {
  const p = getPackage(id)!;
  const t = dict[lang].detail;
  const [size, setSize] = useState(p.sizes[0].id);
  const [free, setFree] = useState(false);
  const [bags, setBags] = useState(String(p.minUnits ?? 1));
  const units = Number(bags);
  const q = quote(p, size, free, units);
  const shown = q ?? quote(p, size, free, p.minUnits ?? 1)!;
  const hasVersions = !!shown.size.alcoholFree;
  const params = new URLSearchParams({ package: p.id, size, ...(hasVersions && free ? { version: 'alcohol-free' } : {}), ...(p.minUnits ? { units: String(shown.units) } : {}) });

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div>
        <HostNote title={p.minUnits ? t.contentsPerBag : t.inside} items={shown.items} lang={lang} />
        <p className="mt-4 text-sm text-navy/70">{t.insideNote}</p>
      </div>
      <div className="space-y-7">
        {p.sizes.length > 1 && <Options name="size" legend={t.size} value={size} onChange={setSize} options={p.sizes.map((s) => [s.id, s.label[lang]])} />}
        {hasVersions && <Options name="version" legend={t.version} value={free ? 'free' : 'regular'} onChange={(v) => setFree(v === 'free')} options={[['regular', t.regular], ['free', t.alcoholFree]]} />}
        {p.minUnits && (
          <label className="block font-semibold">{t.bags}
            <input type="number" inputMode="numeric" min={p.minUnits} max={500} value={bags} onChange={(e) => setBags(e.target.value)} className="field mt-2 max-w-40" aria-describedby="bags-min" />
            <span id="bags-min" className={`mt-1 block text-sm font-normal ${q ? 'text-navy/70' : 'text-terracotta-dark'}`}>{t.bagsMin(p.minUnits)}</span>
          </label>
        )}
        <Total quote={shown} lang={lang} />
        <Link href={`${routes.build[lang]}?${params}`} className="btn-primary w-full sm:w-auto">{t.request}</Link>
        <p className="text-sm text-navy/75">{t.noCharge}</p>
        {hasVersions && !free && <p className="text-sm text-navy/75">{t.alcohol}</p>}
      </div>
    </div>
  );
}

export function Options({ name, legend, value, onChange, options }: { name: string; legend: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className="cursor-pointer rounded-full border border-navy/40 px-5 py-2.5 text-sm hover:border-navy has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} required className="sr-only" />{label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
