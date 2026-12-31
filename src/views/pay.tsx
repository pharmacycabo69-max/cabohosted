import Link from 'next/link';
import HostNote from '@/components/HostNote';
import PayButton from '@/components/PayButton';
import Total from '@/components/Total';
import type { Lang } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { getSession, payKey, readToken } from '@/lib/pay';
import { routes } from '@/lib/routes';
import { waLink } from '@/lib/whatsapp';

export type PayProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function Message({ lang, title, body }: { lang: Lang; title: string; body: string }) {
  const c = dict[lang].contact;
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-balance text-4xl">{title}</h1>
      <p className="mt-4 text-lg text-navy/80">{body}</p>
      <a href={waLink(c.waText)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">{c.wa}</a>
    </div>
  );
}

export async function Pay({ lang, searchParams }: PayProps & { lang: Lang }) {
  const t = dict[lang].pay;
  const d = dict[lang].detail;
  const token = (await searchParams).order;
  const key = payKey(process.env);
  if (!key) return <Message lang={lang} title={t.offTitle} body={t.off} />;
  const read = readToken(token, process.env.PAY_LINK_SECRET!);
  if (!read.ok) return <Message lang={lang} title={t.badTitle} body={t[read.reason]} />;
  const { order, pkg, quote: q } = read;
  return (
    <div className="mx-auto max-w-2xl space-y-8 px-5 py-16">
      <div>
        <h1 className="text-4xl">{t.h1}</h1>
        <p className="mt-4 text-lg text-navy/80">{t.intro}</p>
      </div>
      {key.includes('_test_') && <p className="border border-terracotta-dark p-4 font-semibold text-terracotta-dark">{t.test}</p>}
      <dl className="space-y-1">
        {[[t.ref, order.ref], [d.package, `${pkg.name}, ${q.size.label[lang]}`], ...(q.size.alcoholFree ? [[d.version, q.hasAlcohol ? d.regular : d.alcoholFree]] : []), [dict[lang].build.date, order.date], [d.handoff, order.pickup ? dict[lang].marina.name : t.agreed]].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6"><dt className="text-navy/75">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
        ))}
      </dl>
      <HostNote title={pkg.minUnits ? d.contentsPerBag : d.inside} items={q.items} lang={lang} />
      <Total quote={q} lang={lang} pickup={order.pickup} />
      {order.extras && <p>{t.extras}</p>}
      <PayButton lang={lang} order={token as string} total={q.total} />
      <p className="text-sm text-navy/75">{t.stripe} <Link href={routes.legal[lang]} className="underline underline-offset-4">{dict[lang].nav.legal}</Link></p>
    </div>
  );
}

/** Says "paid" only when Stripe says so. */
export async function PayDone({ lang, searchParams }: PayProps & { lang: Lang }) {
  const t = dict[lang].pay;
  const id = (await searchParams).session_id; // read first, so the page is never prerendered
  const key = payKey(process.env);
  const s = key ? await getSession(id, key).catch(() => null) : null;
  if (s?.payment_status !== 'paid') return <Message lang={lang} title={t.unknownTitle} body={t.unknown} />;
  return <Message lang={lang} title={t.doneTitle} body={t.done(s.metadata?.order_ref ?? '', ((s.amount_total ?? 0) / 100).toFixed(2))} />;
}
