import type { Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { heldOrder } from '@/lib/core';
import { waLink } from '@/lib/whatsapp';

export type PayProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Says the order is in only when Stripe says so. */
export async function PayDone({ lang, searchParams }: PayProps & { lang: Lang }) {
  const t = dict[lang].pay;
  const c = dict[lang].contact;
  const order = await heldOrder((await searchParams).session_id);
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-balance text-4xl">{order ? t.doneTitle : t.unknownTitle}</h1>
      <p className="mt-4 text-lg text-navy/80">{order ? t.done(order.ref, order.total) : t.unknown}</p>
      <a href={waLink(c.waText)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">{c.wa}</a>
    </div>
  );
}
