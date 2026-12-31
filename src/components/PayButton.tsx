'use client';

import { useState } from 'react';
import type { Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';

export default function PayButton({ lang, order, total }: { lang: Lang; order: string; total: number }) {
  const t = dict[lang].pay;
  const [state, setState] = useState<'idle' | 'opening' | 'paid' | 'failed'>('idle');

  async function pay() {
    setState('opening');
    try {
      const res = await fetch('/api/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order }) });
      const data = await res.json();
      if (res.ok) return window.location.assign(data.url);
      setState(data.error === 'paid' ? 'paid' : 'failed');
    } catch {
      setState('failed');
    }
  }

  if (state === 'paid') return <p role="status" className="font-semibold">{t.already}</p>;
  return (
    <>
      <button type="button" onClick={pay} disabled={state === 'opening'} className="btn-primary w-full disabled:opacity-60">{state === 'opening' ? t.opening : t.button(total)}</button>
      <div role="alert">{state === 'failed' && <p className="font-semibold text-terracotta-dark">{t.failed}</p>}</div>
    </>
  );
}
