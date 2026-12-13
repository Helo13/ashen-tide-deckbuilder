// Seeded RNG (mulberry32) — every run is reproducible from its seed word.
export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < String(str).length; i++) {
    h ^= String(str).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedWord) {
  return { s: hashSeed(seedWord) || 1 };
}

export function nextFloat(rng) {
  rng.s = (rng.s + 0x6D2B79F5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(rng, lo, hi) { // inclusive
  return lo + Math.floor(nextFloat(rng) * (hi - lo + 1));
}

export function chance(rng, p) { return nextFloat(rng) < p; }

export function pick(rng, arr) { return arr[Math.floor(nextFloat(rng) * arr.length)]; }

export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nextFloat(rng) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function weightedPick(rng, pairs) { // [[value, weight], ...]
  let total = 0;
  for (const [, w] of pairs) total += w;
  let roll = nextFloat(rng) * total;
  for (const [v, w] of pairs) { roll -= w; if (roll <= 0) return v; }
  return pairs[pairs.length - 1][0];
}

const SEED_WORDS = ['tide', 'ember', 'silt', 'crown', 'reef', 'bell', 'thorn', 'ash',
  'drown', 'lantern', 'mirror', 'harbor', 'gull', 'anchor', 'storm', 'pearl'];
export function randomSeedWord(rng) {
  return `${pick(rng, SEED_WORDS)}-${pick(rng, SEED_WORDS)}-${randInt(rng, 100, 999)}`;
}
