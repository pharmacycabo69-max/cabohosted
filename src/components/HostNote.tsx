import type { Item, Lang } from '@/data/packages';

/** The packing list, set like the card a host leaves on the table. Stands in for photos we do not have yet. */
export default function HostNote({ title, items, lang, more }: { title: string; items: Item[]; lang: Lang; more?: string }) {
  return (
    <div className="bg-white px-6 py-7 text-navy shadow-[0_18px_40px_-24px_rgba(15,35,65,0.55)] sm:px-8">
      <p className="font-serif text-2xl">{title}</p>
      <ul className="mt-4 divide-y divide-navy/10">
        {items.map((i) => (
          <li key={i.name.en} className="flex gap-4 py-2.5">
            <span className="w-7 shrink-0 text-right font-serif text-lg leading-6 text-terracotta-dark">{i.qty}</span>
            <span className="text-sm leading-6">{i.name[lang]}</span>
          </li>
        ))}
      </ul>
      {more && <p className="mt-4 text-sm text-navy/70">{more}</p>}
    </div>
  );
}
