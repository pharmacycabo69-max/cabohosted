import { FREE_HANDOFF_FROM, type Lang, type Quote } from '@/data/packages';
import { dict } from '@/i18n/dict';

export default function Total({ quote: q, lang, pickup = false }: { quote: Quote; lang: Lang; pickup?: boolean }) {
  const t = dict[lang].detail;
  return (
    <dl className="border-y border-navy/20 py-4" aria-live="polite">
      <div className="flex justify-between py-1"><dt>{t.package}{q.units > 1 && ` · ${q.units} × $${q.unit}`}</dt><dd>${q.subtotal}</dd></div>
      <div className="flex justify-between py-1"><dt>{pickup ? dict[lang].marina.name : t.handoff}{q.handoff > 0 && <span className="text-sm text-navy/70"> · {t.freeFrom(FREE_HANDOFF_FROM)}</span>}</dt><dd>{q.handoff ? `$${q.handoff}` : t.free}</dd></div>
      <div className="mt-2 flex items-baseline justify-between"><dt className="font-semibold">{t.total}</dt><dd className="font-serif text-3xl">${q.total} <span className="font-sans text-sm">USD</span></dd></div>
    </dl>
  );
}
