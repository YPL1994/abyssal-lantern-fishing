// Ambient world: swimming fish in every zone, drifting jellyfish hazards,
// bioluminescent particles and surface bubbles. All seeded, all drawn in
// render.js; this module only owns positions and motion.

import { PANEL_X, SURFACE_Y, ZONES } from './config.js';
import { SPECIES } from './species.js';

export function makeWorld(rng) {
  const fish = [];
  for (const zone of ZONES) {
    const pool = SPECIES.filter((s) => s.zone === zone.id);
    for (let i = 0; i < 5; i++) {
      const species = pool[i % pool.length];
      fish.push({
        species,
        x: rng.range(90, PANEL_X - 90),
        y: rng.range(zone.y0 + 26, zone.y1 - 24),
        dir: rng.chance(0.5) ? 1 : -1,
        speed: rng.range(9, 26),
        phase: rng.range(0, Math.PI * 2),
        scale: rng.range(0.36, 0.6),
      });
    }
  }
  const jellies = [];
  for (let i = 0; i < 4; i++) {
    jellies.push({
      x: rng.range(240, PANEL_X - 140),
      y: rng.range(330, 620),
      r: rng.range(17, 27),
      phase: rng.range(0, Math.PI * 2),
      drift: rng.range(-4, 4),
    });
  }
  const particles = [];
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: rng.range(8, PANEL_X - 8),
      y: rng.range(SURFACE_Y + 6, 714),
      r: rng.range(0.8, 2.6),
      phase: rng.range(0, Math.PI * 2),
      hue: rng.pick(['#7dffce', '#57c8ff', '#ffd166', '#ff8aff']),
    });
  }
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    bubbles.push({
      x: rng.range(30, PANEL_X - 30),
      y: rng.range(SURFACE_Y + 10, 710),
      r: rng.range(1.6, 4.2),
      speed: rng.range(9, 24),
    });
  }
  return { fish, jellies, particles, bubbles };
}

export function updateWorld(world, dt, t) {
  for (const f of world.fish) {
    f.x += f.dir * f.speed * dt;
    if (f.x < 60) { f.x = 60; f.dir = 1; }
    if (f.x > PANEL_X - 60) { f.x = PANEL_X - 60; f.dir = -1; }
  }
  for (const j of world.jellies) {
    j.x += Math.sin(t * 0.35 + j.phase) * 7 * dt + j.drift * dt;
    j.y += Math.cos(t * 0.5 + j.phase) * 6 * dt;
    j.x = Math.max(90, Math.min(PANEL_X - 90, j.x));
    j.y = Math.max(300, Math.min(648, j.y));
  }
  for (const b of world.bubbles) {
    b.y -= b.speed * dt;
    if (b.y < SURFACE_Y + 4) { b.y = 710; }
  }
}

// Distance from point to segment, for jellyfish-vs-line hazard checks.
export function distToSegment(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0;
  const len2 = dx * dx + dy * dy || 1;
  let u = ((px - x0) * dx + (py - y0) * dy) / len2;
  u = Math.max(0, Math.min(1, u));
  const cx = x0 + u * dx, cy = y0 + u * dy;
  return Math.hypot(px - cx, py - cy);
}
