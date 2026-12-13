// Deterministic seeded RNG (mulberry32). Same ?seed= => same expedition,
// same screenshot scenes; no Math.random anywhere in gameplay.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === 'string' ? hashSeed(seed) : seed >>> 0) || 1;
  }
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  int(lo, hi) { return Math.floor(this.range(lo, hi + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  // Weighted pick: items carry a numeric weight via weightOf(item).
  weighted(list, weightOf) {
    let total = 0;
    for (const item of list) total += Math.max(0, weightOf(item));
    let roll = this.next() * total;
    for (const item of list) {
      roll -= Math.max(0, weightOf(item));
      if (roll <= 0) return item;
    }
    return list[list.length - 1];
  }
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get('seed') || '20261213';
}

export function shotFromUrl() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  return ['cover', 'reel', 'catch', 'shop'].includes(shot) ? shot : null;
}
