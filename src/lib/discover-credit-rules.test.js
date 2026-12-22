import { expect, test } from 'bun:test';
import { unlockDiscoverResults, unlockRadarResults } from './radar-credit-rules';

const places = Array.from({ length: 80 }, (_, i) => ({ id: `business-${i}` }));
function atomicCharge(limit, remaining, known = new Set()) {
  let balance = 50;
  let addon = 20;
  let views = remaining;
  const charge = async ids => {
    if (views === 0) throw new Error('discover quota exhausted');
    const selected = ids.slice(0, views);
    const newIds = selected.filter(id => !known.has(id));
    if (balance + addon === 0 && newIds.length === selected.length) throw new Error('radar credits exhausted');
    views--;
    const packageCharged = Math.min(balance, newIds.length);
    const addonCharged = Math.min(addon, newIds.length - packageCharged);
    balance -= packageCharged;
    addon -= addonCharged;
    return { credits: { allowed: selected, packageCharged, addonCharged, blocked: 0, unlimited: false },
      discover: { allowed: true, tier: limit === 8 ? 'pro' : 'proPlus', used: limit - views, limit, remaining: views } };
  };
  return { charge, state: () => ({ balance, addon, views }) };
}
for (const limit of [8, 12]) test(`Discover displays every charged ID and preserves unused radar/add-on credits (${limit})`, async () => {
  const db = atomicCharge(limit, limit);
  const result = await unlockDiscoverResults(places, db.charge);
  expect(result.places).toEqual(places.slice(0, limit));
  expect(result.credits.packageCharged).toBe(limit);
  expect(db.state()).toEqual({ balance: 50 - limit, addon: 20, views: limit - 1 });
});
test('last Discover view returns exactly its one selected result', async () => {
  const db = atomicCharge(8, 1);
  const result = await unlockDiscoverResults(places, db.charge);
  expect(result.places).toEqual(places.slice(0, 1));
  expect(result.discover.remaining).toBe(0);
});
test('duplicates are passed to the atomic transaction only once', async () => {
  let submitted;
  const db = atomicCharge(8, 8);
  await unlockDiscoverResults([places[0], places[0], places[1]], async ids => { submitted = ids; return db.charge(ids); });
  expect(submitted).toEqual(['business-0', 'business-1']);
});
test('failed or empty provider results never invoke Discover debit', async () => {
  let calls = 0;
  await expect(unlockDiscoverResults([], async () => { calls++; })).rejects.toThrow();
  expect(calls).toBe(0);
});
test('transaction rejection returns no charged but hidden results', async () => {
  await expect(unlockDiscoverResults(places, async () => { throw new Error('discover quota exhausted'); })).rejects.toThrow('discover quota exhausted');
});
test('staff transaction preserves unlimited usage and returns all admitted results', async () => {
  const result = await unlockDiscoverResults(places, async ids => ({
    credits: { allowed: ids, packageCharged: 0, addonCharged: 0, blocked: 0, unlimited: true },
    discover: { allowed: true, tier: 'proPlus', used: 0, limit: 9999, remaining: 9999 },
  }));
  expect(result.places).toHaveLength(80);
  expect(result.credits.packageCharged + result.credits.addonCharged).toBe(0);
});
test('Radar retains full-result debit without a Discover cap', async () => {
  const result = await unlockRadarResults(places, async ids => ({ allowed: ids,
    packageCharged: 50, addonCharged: 30, blocked: 0, unlimited: false }));
  expect(result.places).toHaveLength(80);
  expect(result.credits.packageCharged).toBe(50);
});
