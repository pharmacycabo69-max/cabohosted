import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { areas } from '../src/data/areas.ts';
import { earliestDate, fits, getPackage, packages, quote, recommend } from '../src/data/packages.ts';

// Totals approved by the owner on 2026-12-29 (package plus drop-off; per bag for Welcome Bags).
const approved = {
  'room-ready': { 2: 94, 4: 124 }, 'minibar-swap': { 2: [104, 104], 4: [149, 139] }, 'beach-bag': { 2: 204, 4: 309 },
  'late-landing': { 2: 84, 4: 109 }, 'little-travelers': { 1: 129 }, 'lost-luggage': { 1: 84, 2: 104 },
  'welcome-bags': { classic: 24, plus: [59, 49] }, 'crew-kit': { 6: [164, 154], 12: [234, 219] }, 'golf-day': { 4: [194, 184] },
  'boat-day': { 6: [159, 149] }, 'first-morning': { 2: 84, 6: 109 }, 'settle-in': { 4: 204, 8: 319 }, 'mid-stay-refresh': { 4: 129 },
};

test('every size matches its approved total', () => {
  assert.deepEqual(packages.map((p) => p.id).sort(), Object.keys(approved).sort());
  for (const p of packages) {
    assert.deepEqual(p.sizes.map((s) => s.id).sort(), Object.keys(approved[p.id]).sort());
    for (const s of p.sizes) {
      const want = [approved[p.id][s.id]].flat();
      assert.equal(!!s.alcoholFree, want.length === 2, `${p.id} ${s.id}`);
      want.forEach((total, i) => {
        const units = p.minUnits ?? 1;
        assert.equal(quote(p, s.id, i === 1, units).total, total * units, `${p.id} ${s.id}`);
      });
    }
  }
});

test('alcohol-free versions have no alcohol, and versions with alcohol say so', () => {
  const alcohol = /corona|wine|tequila/i;
  for (const p of packages) for (const s of p.sizes) {
    assert.equal(s.items.some((i) => alcohol.test(i.name.en)), !!s.alcoholFree, p.id);
    assert.ok(!s.alcoholFree?.items.some((i) => alcohol.test(i.name.en)), p.id);
    assert.equal(quote(p, s.id, false, p.minUnits ?? 1).hasAlcohol, !!s.alcoholFree);
  }
});

test('packages are only offered where they work', () => {
  for (const id of ['first-morning', 'settle-in', 'mid-stay-refresh']) {
    assert.equal(fits(getPackage(id), 'hotel', { kitchen: 'no' }), 'no');
    assert.equal(fits(getPackage(id), 'villa'), 'ask');
    assert.equal(fits(getPackage(id), 'villa', { kitchen: 'yes' }), 'yes');
  }
  assert.equal(fits(getPackage('minibar-swap'), 'hotel'), 'ask');
  assert.equal(fits(getPackage('minibar-swap'), 'hotel', { fridge: 'no' }), 'no');
  assert.deepEqual(packages.filter((p) => fits(p, 'yacht') !== 'no').map((p) => p.id), ['crew-kit', 'boat-day']);
});

test('quantities outside the limits are refused', () => {
  const bags = getPackage('welcome-bags');
  for (const n of [9, 0, -10, 10.5, 501, NaN]) assert.equal(quote(bags, 'classic', false, n), null);
  assert.equal(quote(getPackage('room-ready'), '2', false, 2), null);
  assert.equal(quote(getPackage('room-ready'), '3', false), null);
});

test('lead time counts from Los Cabos time', () => {
  const now = new Date('2027-01-10T05:00:00Z'); // still January 9 in Los Cabos
  assert.equal(earliestDate(getPackage('lost-luggage'), now), '2027-01-09');
  assert.equal(earliestDate(getPackage('room-ready'), now), '2027-01-10');
  assert.equal(earliestDate(getPackage('welcome-bags'), now), '2027-01-16');
});

test('titles leave the sister sites their searches', () => {
  const reserved = /deliver|grocer|alcohol|\bice\b|flower|\bcake|restaurant|stocking|shopper|proposal|bachelorette|anniversary|\branch\b|pharmac|doctor|\biv\b|domicilio|súper|farmacia|médico/i;
  for (const p of packages) for (const l of ['en', 'es']) assert.doesNotMatch(p.title[l], reserved);
  for (const a of areas) for (const l of ['en', 'es']) for (const s of [a.title[l], a.h1[l], a.name[l]]) assert.doesNotMatch(s, reserved);
  const dict = readFileSync(new URL('../src/i18n/dict.ts', import.meta.url), 'utf8');
  for (const [, title] of dict.matchAll(/(?:metaTitle|h1): '([^']+)'/g)) assert.doesNotMatch(title, reserved);
});

test('the picker offers 3 to 5 packages that work, for every place and group', () => {
  for (const type of ['hotel', 'villa', 'condo']) for (const group of ['couple', 'family', 'friends', 'wedding', 'business']) for (const kitchen of [undefined, 'yes', 'no', 'unsure']) for (const fridge of [undefined, 'no']) {
    const { picks } = recommend({ type, group, date: '2099-01-01', kitchen, fridge });
    assert.ok(picks.length >= 3 && picks.length <= 5, `${type} ${group} ${kitchen}: ${picks.map((p) => p.id)}`);
    const cooks = picks.some((p) => p.needs === 'kitchen');
    if (kitchen === 'no' || (type === 'hotel' && kitchen !== 'yes')) assert.ok(!cooks, `${type} ${kitchen}`);
    if (fridge === 'no') assert.ok(!picks.some((p) => p.needs === 'fridge'));
  }
  assert.deepEqual(recommend({ type: 'yacht', group: 'couple', date: '2099-01-01' }).picks.map((p) => p.id).sort(), ['boat-day', 'crew-kit']);
});

test('packages that cannot be ready by the arrival date are not offered', () => {
  const r = recommend({ type: 'hotel', group: 'couple', date: '2027-01-09' }, new Date('2027-01-10T05:00:00Z'));
  assert.deepEqual(r.picks.map((p) => p.id), ['lost-luggage']);
  assert.ok(r.tooSoon.length > 2);
});

test('the list of places has unique ids', () => {
  const zones = JSON.parse(readFileSync(new URL('../src/data/places.json', import.meta.url), 'utf8'));
  const ids = zones.flatMap((z) => z.places.map((p) => p.id));
  assert.equal(ids.length, 159);
  assert.equal(new Set(ids).size, 159);
});

test('every zone has one area page, with packages that work for its places', () => {
  const zones = JSON.parse(readFileSync(new URL('../src/data/places.json', import.meta.url), 'utf8'));
  assert.deepEqual(areas.flatMap((a) => a.zones).sort(), zones.map((z) => z.id).sort());
  for (const l of ['en', 'es']) for (const k of ['slug', 'title', 'metaDesc', 'intro']) assert.equal(new Set(areas.map((a) => a[k][l])).size, areas.length);
  for (const a of areas) for (const p of a.picks) assert.ok(getPackage(p.id), p.id);
  // Something for a plain hotel room everywhere.
  for (const a of areas) assert.ok(a.picks.some((p) => fits(getPackage(p.id), 'hotel') === 'yes'), a.id);
});
