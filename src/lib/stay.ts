import type { Answer, Audience, PlaceType } from '@/data/packages';

/** What the guest told the picker. Kept in this browser tab only, never in the address bar. */
export type Stay = { place: string; placeId: string; type: PlaceType | ''; group: Audience | ''; date: string; kitchen: Answer | ''; fridge: Answer | '' };
export const emptyStay: Stay = { place: '', placeId: '', type: '', group: '', date: '', kitchen: '', fridge: '' };
const KEY = 'cabohosted-stay';

export function loadStay(): Stay {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '{}');
    return Object.fromEntries(Object.keys(emptyStay).map((k) => [k, typeof saved[k] === 'string' ? saved[k] : ''])) as Stay;
  } catch {
    return emptyStay;
  }
}

export function saveStay(stay: Stay) {
  try { sessionStorage.setItem(KEY, JSON.stringify(stay)); } catch { /* private mode: the guest types it again */ }
}
