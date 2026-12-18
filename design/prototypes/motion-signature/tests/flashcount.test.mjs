// tests/flashcount.test.mjs - DEF-S2-018-03: the flash tool's per-position counter (tools/flashcount.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addEvent, addEventV1, countEvents } from '../tools/flashcount.mjs';

// one Tier 4 swap = one frame pair in which part of the field brightens (+1) and another part darkens (-1)
const swapEvents = (add, times, order = [1, -1]) => {
  const a = []; let worst = { pairs: 0, lit: 0 };
  for (const t of times) for (const sg of order) if (add(a, t, sg)) { const c = countEvents(a); worst = { pairs: Math.max(worst.pairs, c.pairs), lit: Math.max(worst.lit, c.lit) }; }
  return worst;
};

test('DEF-S2-018-03: four mixed T4 swaps at 0/250/500/750 ms (the old 250 ms rule) give literal 4, method A 2', () => {
  for (const order of [[1, -1], [-1, 1]]) {
    const w = swapEvents(addEvent, [0, 250, 500, 750], order);
    assert.equal(w.lit, 4); assert.equal(w.pairs, 2);
  }
  console.log('  4 swaps / 1000 ms: literal 4, method A 2 (fixed counter)');
});

test('DEF-S2-018-03: the v1 counter undercounted the same case as literal 3 (reproduces the defect)', () => {
  const w = swapEvents(addEventV1, [0, 250, 500, 750]);
  assert.equal(w.lit, 3);
  console.log('  v1 counter on the same events: literal 3 (the undercount)');
});

test('the v4 Tier 4 rule: swaps at 0/350/700 (the 4th deferred to 1050) give literal 3, method A 1 in every window', () => {
  const w = swapEvents(addEvent, [0, 350, 700, 1050, 1400, 1750, 2100]);
  assert.equal(w.lit, 3); assert.equal(w.pairs, 1);
});

test('counter basics: same-sign runs collapse; a single swap is one transition (no flash); window is (t-1000, t]', () => {
  const a = []; for (const t of [0, 16.7, 33.3]) addEvent(a, t, 1); assert.deepEqual(countEvents(a), { pairs: 0, lit: 0 });
  const b = []; addEvent(b, 0, 1); addEvent(b, 0, -1); assert.deepEqual(countEvents(b), { pairs: 0, lit: 1 });
  const c = []; addEvent(c, 0, 1); addEvent(c, 500, -1); assert.deepEqual(countEvents(c), { pairs: 1, lit: 1 });
  addEvent(c, 1000, 1); assert.equal(c.length, 2); // the event at 0 left the window (t - 1000, t]
});
