'use client';

import { useId, useState } from 'react';
import type { Lang, PlaceType } from '@/data/packages';
import { dict } from '@/i18n/dict';
import { getPlace, searchPlaces, zoneName } from '@/lib/places';
import type { Stay } from '@/lib/stay';
import { Options } from './Options';

/** Searches the list of places. Anything not on it can still be used, and then we ask what kind of place it is. */
export default function PlaceField({ lang, stay, onChange }: { lang: Lang; stay: Stay; onChange: (s: Partial<Stay>) => void }) {
  const t = dict[lang];
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = stay.place.trim();
  const found = open ? searchPlaces(typed) : [];
  const rows = typed.length > 1 ? found.length + 1 : found.length;
  const custom = !!typed && !stay.placeId && !open;

  function choose(i: number) {
    const p = found[i];
    const same = p?.id === stay.placeId;
    onChange(p ? { place: p.name, placeId: p.id, type: p.type, ...(same ? {} : { kitchen: '', fridge: '' }) } : { place: typed, placeId: '' });
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return setOpen(true);
      if (rows) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : rows - 1)) % rows);
    } else if (e.key === 'Enter' && open && rows) {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape') setOpen(false);
  }

  const row = (i: number) => `block w-full cursor-pointer px-4 py-3 text-left ${active === i ? 'bg-sand' : 'hover:bg-sand'}`;
  const place = getPlace(stay.placeId);
  return (
    <div className="space-y-5">
      <div className="relative">
        <label htmlFor={id} className="font-semibold">{t.stay.search}</label>
        <input
          id={id} value={stay.place} required maxLength={120} autoComplete="off" placeholder={t.stay.placeholder} className="field mt-2"
          role="combobox" aria-expanded={open && rows > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && rows ? `${id}-${active}` : undefined}
          onChange={(e) => { onChange({ place: e.target.value, placeId: '', type: stay.placeId ? '' : stay.type }); setOpen(true); setActive(0); }}
          onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
        />
        {open && rows > 0 && (
          <ul id={`${id}-list`} role="listbox" aria-label={t.stay.search} className="absolute inset-x-0 z-30 mt-1 max-h-80 overflow-auto rounded-lg border border-navy/20 bg-white py-1 shadow-xl">
            {found.map((p, i) => (
              <li key={p.id} id={`${id}-${i}`} role="option" aria-selected={active === i} className={row(i)} onMouseDown={(e) => { e.preventDefault(); choose(i); }}>
                {p.name}<span className="block text-sm text-navy/70">{zoneName(p, lang)}</span>
              </li>
            ))}
            {rows > found.length && (
              <li id={`${id}-${found.length}`} role="option" aria-selected={active === found.length} className={`${row(found.length)} text-sm font-semibold`} onMouseDown={(e) => { e.preventDefault(); choose(found.length); }}>{t.stay.useTyped(typed)}</li>
            )}
          </ul>
        )}
        <p className="mt-1 text-sm text-navy/70">{place ? zoneName(place, lang) : t.stay.hint}</p>
      </div>
      {custom && <Options name={`${id}-type`} legend={t.stay.kind} value={stay.type} onChange={(v) => onChange({ type: v as PlaceType, kitchen: '', fridge: '' })} options={(['hotel', 'villa', 'condo', 'yacht'] as const).map((k) => [k, t.places[k]])} />}
    </div>
  );
}
