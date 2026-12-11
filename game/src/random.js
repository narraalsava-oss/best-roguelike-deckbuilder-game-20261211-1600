// random.js — the one seeded RNG (mulberry32). No Math.random anywhere:
// a run is fully described by its seed, so screenshots stage identically.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const rng = {
    next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(lo, hi) { return lo + Math.floor(rng.next() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(rng.next() * list.length)]; },
    chance(p) { return rng.next() < p; },
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    },
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += w;
      let roll = rng.next() * total;
      for (const [value, w] of pairs) { roll -= w; if (roll <= 0) return value; }
      return pairs[pairs.length - 1][0];
    },
  };
  return rng;
}
export function seedFromText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
