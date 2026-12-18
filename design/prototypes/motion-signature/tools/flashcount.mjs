// tools/flashcount.mjs - the per-field-position event list and window count used by tools/flash.mjs (method A and the
// literal count), extracted so it can be unit-tested (tests/flashcount.test.mjs). Spec 8.3 v4 = ADR-0017 am. 1 part G.
//
// One list per 10-degree field position. An event is { t, sign } with sign +1 (increase) or -1 (decrease) for a frame pair
// whose increase (decrease) mask covers >= 25 % of that field.
// - Part G rule 2: concurrent opposite changes in one field in ONE frame pair (a Tier 4 swap brightening part of a field
//   and darkening another part) are one transition for method A ('mixed', sign 2), and a PAIR for the literal count.
// - Same-sign runs collapse before pairing (one sweep crossing the threshold on consecutive frames is one transition).
// - A flash is two opposing transitions; flashes are counted non-overlapping inside the sliding 1000 ms window (t-1000, t].
//
// v2 (S2-018 attempt 2, DEF-S2-018-03): v1 marked an event mixed when the opposite sign arrived for the same frame pair
// but did not recount, so the newest swap in each window was counted with one sign only and the literal count read 3
// where it is 4. addEvent() now reports that the list changed in both cases and the caller always recounts.

export const WINDOW_MS = 1000;

/** Add one same-frame-pair event to a position's list; returns true when the list changed (the caller must recount). */
export function addEvent(a, t, sign) {
  const prev = a[a.length - 1];
  if (prev && prev.t === t) {
    if (prev.sign === sign || prev.sign === 2) return false;
    prev.sign = 2; prev.lit = true; // concurrent opposite change: one mixed transition (A), a pair (literal)
    return true;
  }
  a.push({ t, sign });
  while (a.length && a[0].t <= t - WINDOW_MS + 1e-6) a.shift();
  return true;
}

/** Count flashes in a position's current window list: { pairs } is method A (binding), { lit } the literal count. */
export function countEvents(a) {
  const runs = [];
  for (const e of a) if (!runs.length || e.sign === 2 || runs[runs.length - 1] !== e.sign) runs.push(e.sign);
  let pairs = 0, last = 0;
  for (const sg of runs) { if (last && (sg === 2 || last === 2 || sg === -last)) { pairs++; last = 0; } else last = sg; }
  const lruns = [];
  for (const e of a) for (const sg of e.lit ? [1, -1] : [e.sign]) if (!lruns.length || lruns[lruns.length - 1] !== sg) lruns.push(sg);
  let lit = 0; last = 0;
  for (const sg of lruns) { if (last && sg === -last) { lit++; last = 0; } else last = sg; }
  return { pairs, lit };
}

/** v1 behaviour, kept only so the unit test can show the undercount it produced. Do not use for results. */
export function addEventV1(a, t, sign) {
  const prev = a[a.length - 1];
  if (prev && prev.t === t) { if (prev.sign !== sign) { prev.sign = 2; prev.lit = true; } return false; }
  a.push({ t, sign });
  while (a.length && a[0].t <= t - WINDOW_MS + 1e-6) a.shift();
  return true;
}
