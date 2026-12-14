// All drawing for ABYSSAL LANTERN: sky, vessel, zoned water, fish, line,
// HUD, catch-log/shop panel and overlays. Pure canvas, no image assets.
// The scene is composed for screenshots: dominant water, huge hooked fish,
// thick glowing line, big tension meter, slim right ledger strip.

import { W, H, PANEL_X, SURFACE_Y, ROD_TIP, ZONES, UPGRADES, BAITS, upgradeCost, RARITY_STYLE, GOAL_COINS } from './config.js';

const FONT = '"Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlined(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = 'rgba(2,12,28,0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// One fish, drawn facing `dir` (+1 right, -1 left), `size` = body length px.
// Body proportions per pattern family, so species read by silhouette alone:
// rays are wide flat wings, eels/ribbons long and thin, gulpers all jaw,
// anglers round, leviathans long with a crest, fangs sleek and pointed.
const SHAPES = {
  ray:        { len: 1.12, hgt: 0.52, tail: 0.5 },
  eel:        { len: 1.28, hgt: 0.55, tail: 0.7 },
  ribbon:     { len: 1.30, hgt: 0.58, tail: 0.75 },
  gulper:     { len: 0.96, hgt: 1.18, tail: 0.8 },
  angler:     { len: 0.94, hgt: 1.12, tail: 0.85 },
  leviathan:  { len: 1.22, hgt: 0.92, tail: 1.0 },
  fangs:      { len: 1.14, hgt: 0.82, tail: 1.0 },
};
export function drawFish(ctx, species, x, y, size, dir, t, alpha = 1) {
  const shape = SHAPES[species.pattern] || { len: 1, hgt: 1, tail: 1 };
  const wag = Math.sin(t * 7 + x * 0.02) * size * 0.07;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Bioluminescent halo.
  const halo = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.95);
  halo.addColorStop(0, species.glow + '55');
  halo.addColorStop(1, species.glow + '00');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, size * 0.95, 0, Math.PI * 2); ctx.fill();

  // Tail (rays get a whip, eels a ribbon fin, others a fork).
  ctx.fillStyle = species.fin;
  if (species.pattern === 'ray') {
    ctx.strokeStyle = species.fin; ctx.lineWidth = Math.max(2, size * 0.022); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, 0);
    ctx.quadraticCurveTo(-size * 0.75, wag, -size * 1.02, wag * 1.6 + size * 0.1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-size * 0.36 * shape.len, 0);
    ctx.lineTo(-size * 0.62 * shape.len, (-size * 0.30 + wag) * shape.tail);
    ctx.lineTo(-size * 0.56 * shape.len, wag * 0.4);
    ctx.lineTo(-size * 0.62 * shape.len, (size * 0.30 + wag) * shape.tail);
    ctx.closePath(); ctx.fill();
  }
  // Ray wings: two broad flaps beating slowly.
  if (species.pattern === 'ray') {
    const flap = Math.sin(t * 3.2 + x * 0.02) * size * 0.10;
    ctx.fillStyle = species.fin;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.1, s * size * 0.05);
      ctx.quadraticCurveTo(size * 0.25, s * (size * 0.42 + flap), size * 0.62, s * (size * 0.30 + flap));
      ctx.quadraticCurveTo(size * 0.3, s * size * 0.10, -size * 0.1, s * size * 0.05);
      ctx.fill();
    }
  }
  // Leviathan crest spines + sailfin sail.
  if (species.pattern === 'leviathan' || species.id === 'golden-sailfin') {
    ctx.fillStyle = species.fin;
    const n = species.pattern === 'leviathan' ? 6 : 1;
    for (let i = 0; i < n; i++) {
      const sx = -size * 0.3 + i * size * 0.13;
      const tall = species.pattern === 'leviathan' ? size * (0.34 - Math.abs(i - 2.5) * 0.045) : size * 0.52;
      ctx.beginPath();
      ctx.moveTo(sx, -size * 0.16);
      ctx.lineTo(sx + size * 0.06, -size * 0.16 - tall);
      ctx.lineTo(sx + size * 0.13, -size * 0.16);
      ctx.closePath(); ctx.fill();
    }
  }

  // Dorsal + pectoral fins.
  ctx.beginPath();
  ctx.moveTo(-size * 0.18, -size * 0.20);
  ctx.quadraticCurveTo(size * 0.02, -size * 0.38, size * 0.22, -size * 0.18);
  ctx.quadraticCurveTo(0, -size * 0.12, -size * 0.18, -size * 0.20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.08, size * 0.14);
  ctx.quadraticCurveTo(-size * 0.06, size * 0.40, -size * 0.20, size * 0.34);
  ctx.quadraticCurveTo(-size * 0.02, size * 0.16, size * 0.08, size * 0.14);
  ctx.fill();

  // Body, stretched by the family shape.
  const L = shape.len, Hg = shape.hgt;
  const grad = ctx.createLinearGradient(0, -size * 0.3 * Hg, 0, size * 0.3 * Hg);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42 * L, 0);
  ctx.quadraticCurveTo(-size * 0.10 * L, -size * 0.34 * Hg, size * 0.28 * L, -size * 0.22 * Hg);
  ctx.quadraticCurveTo(size * 0.52 * L, -size * 0.08 * Hg, size * 0.52 * L, 0);
  ctx.quadraticCurveTo(size * 0.52 * L, size * 0.10 * Hg, size * 0.28 * L, size * 0.22 * Hg);
  ctx.quadraticCurveTo(-size * 0.10 * L, size * 0.34 * Hg, -size * 0.42 * L, 0);
  ctx.fill();
  // Gulper jaw pouch hanging under the head.
  if (species.pattern === 'gulper') {
    ctx.beginPath();
    ctx.moveTo(size * 0.08, size * 0.18);
    ctx.quadraticCurveTo(size * 0.34, size * 0.52, size * 0.52, size * 0.10);
    ctx.quadraticCurveTo(size * 0.34, size * 0.26, size * 0.08, size * 0.18);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(1.5, size * 0.016);
  ctx.strokeStyle = 'rgba(2,16,34,0.55)';
  ctx.stroke();

  // Patterns.
  ctx.save();
  ctx.clip();
  if (species.pattern === 'stripe' || species.pattern === 'bands') {
    ctx.fillStyle = species.fin + 'cc';
    for (let i = 0; i < 4; i++) {
      const sx = -size * 0.28 + i * size * 0.19;
      ctx.beginPath();
      ctx.moveTo(sx, -size * 0.34); ctx.lineTo(sx + size * 0.09, -size * 0.34);
      ctx.lineTo(sx + size * 0.03, size * 0.34); ctx.lineTo(sx - size * 0.06, size * 0.34);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'dots') {
    ctx.fillStyle = species.glow;
    for (let i = 0; i < 9; i++) {
      const px = -size * 0.32 + (i % 5) * size * 0.16;
      const py = (i < 5 ? -1 : 1) * size * (0.08 + (i % 3) * 0.05);
      ctx.beginPath(); ctx.arc(px, py, size * 0.035, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'ribbon' || species.pattern === 'eel') {
    ctx.strokeStyle = species.glow; ctx.lineWidth = size * 0.045;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = -size * 0.4 + (i / 20) * size * 0.85;
      const py = Math.sin(i * 0.9 + t * 3) * size * 0.10;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Wet sheen along the back + scale arcs, so bodies read round not flat.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1.5, size * 0.02);
  ctx.beginPath();
  ctx.moveTo(-size * 0.3 * L, -size * 0.16 * Hg);
  ctx.quadraticCurveTo(0, -size * 0.30 * Hg, size * 0.34 * L, -size * 0.14 * Hg);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(2,16,34,0.18)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-size * (0.18 - i * 0.16) * L, size * 0.02, size * 0.13 * Hg, -1.2, 1.2);
    ctx.stroke();
  }

  // Glowing lure stalk for angler/leviathan types.
  if (species.pattern === 'angler' || species.pattern === 'leviathan' || species.pattern === 'gulper') {
    ctx.strokeStyle = species.fin; ctx.lineWidth = Math.max(2, size * 0.02);
    ctx.beginPath();
    ctx.moveTo(size * 0.30, -size * 0.20);
    ctx.quadraticCurveTo(size * 0.52, -size * 0.52, size * 0.66, -size * 0.34);
    ctx.stroke();
    const pulse = 0.75 + Math.sin(t * 5) * 0.25;
    ctx.fillStyle = species.glow;
    ctx.beginPath(); ctx.arc(size * 0.66, -size * 0.34, size * 0.075 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(size * 0.66, -size * 0.34, size * 0.032, 0, Math.PI * 2); ctx.fill();
  }
  if (species.pattern === 'fangs' || species.pattern === 'leviathan') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const fx = size * (0.34 + i * 0.05);
      ctx.beginPath();
      ctx.moveTo(fx, size * 0.06); ctx.lineTo(fx + size * 0.025, size * 0.06);
      ctx.lineTo(fx + size * 0.012, size * 0.16); ctx.closePath(); ctx.fill();
    }
  }

  // Gill, eye, mouth.
  ctx.strokeStyle = 'rgba(2,16,34,0.5)'; ctx.lineWidth = Math.max(1.5, size * 0.018);
  ctx.beginPath(); ctx.arc(size * 0.20, 0, size * 0.17, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(size * 0.34, -size * 0.08, size * 0.065, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#06182e';
  ctx.beginPath(); ctx.arc(size * 0.36, -size * 0.08, size * 0.034, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(2,16,34,0.75)'; ctx.lineWidth = Math.max(2, size * 0.022);
  ctx.beginPath(); ctx.arc(size * 0.46, size * 0.03, size * 0.07, 0.25, 1.5); ctx.stroke();

  ctx.restore();
}

function drawSkyAndVessel(ctx, state) {
  const tide = state.tide ? state.tide() : null;
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, tide ? tide.sky : '#0a1e46');
  sky.addColorStop(1, tide ? tide.skyLow : '#14507e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_X, SURFACE_Y);
  // Stars + moon.
  ctx.fillStyle = '#dff6ff';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 173) % PANEL_X, sy = 6 + ((i * 37) % 96);
    ctx.globalAlpha = 0.35 + ((i * 13) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(716, 44, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d2a55';
  ctx.beginPath(); ctx.arc(728, 36, 19, 0, Math.PI * 2); ctx.fill();

  const bob = Math.sin(state.t * 1.6) * 2.2;
  // Lantern glow behind vessel.
  const glow = ctx.createRadialGradient(196, 76 + bob, 4, 196, 76 + bob, 170);
  glow.addColorStop(0, `rgba(255,196,64,${0.18 + state.batteryFrac() * 0.42})`);
  glow.addColorStop(1, 'rgba(255,196,64,0)');
  ctx.fillStyle = glow; ctx.fillRect(20, -70, 360, 280);

  // Hull.
  ctx.fillStyle = '#7a3b16';
  ctx.beginPath();
  ctx.moveTo(38, 110 + bob); ctx.lineTo(252, 110 + bob);
  ctx.lineTo(226, 140 + bob); ctx.lineTo(74, 140 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85a24'; ctx.fillRect(38, 103 + bob, 214, 10);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(88 + i * 42, 124 + bob, 6, 0, Math.PI * 2); ctx.fill(); }
  // Cabin + mast lantern.
  ctx.fillStyle = '#274b73'; rr(ctx, 62, 58 + bob, 74, 46, 6); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; rr(ctx, 74, 68 + bob, 22, 20, 3); ctx.fill(); rr(ctx, 104, 68 + bob, 22, 20, 3); ctx.fill();
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(196, 104 + bob); ctx.lineTo(196, 34 + bob); ctx.stroke();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(196, 42 + bob, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath(); ctx.arc(196, 42 + bob, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'RV LANTERN', 108, 96 + bob, 13, '#bfefff', 'center', 800);

  // Angler silhouette with bent rod.
  const ax = 222, ay = 104 + bob;
  ctx.strokeStyle = '#0b1c30'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 4, ay - 26); ctx.stroke();          // legs/torso
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 22); ctx.lineTo(ax + 18, ay - 14); ctx.stroke(); // arm
  ctx.fillStyle = '#0b1c30';
  ctx.beginPath(); ctx.arc(ax - 5, ay - 34, 8, 0, Math.PI * 2); ctx.fill();                  // head
  ctx.fillStyle = '#ffc93c'; ctx.fillRect(ax - 15, ay - 42, 21, 5);                          // hat brim
  const bend = state.phase === 'reel' ? 26 : state.phase === 'charge' ? state.power * 18 : 7;
  ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax + 14, ay - 16);
  ctx.quadraticCurveTo(ax + 42, ay - 34 - bend * 0.4, ROD_TIP.x, ROD_TIP.y + bob * 0.4 + bend * 0.35);
  ctx.stroke();
}

function drawWater(ctx, state) {
  for (const z of ZONES) {
    const g = ctx.createLinearGradient(0, z.y0, 0, z.y1);
    g.addColorStop(0, z.top); g.addColorStop(1, z.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, z.y0, PANEL_X, z.y1 - z.y0);
  }
  // Sun rays in the sunlit zone.
  ctx.save();
  ctx.globalAlpha = 0.13; ctx.fillStyle = '#bff3ff';
  for (let i = 0; i < 6; i++) {
    const rx = 300 + i * 115 + Math.sin(state.t * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y); ctx.lineTo(rx + 34, SURFACE_Y);
    ctx.lineTo(rx - 26, 292); ctx.lineTo(rx - 62, 292);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Surface waves.
  ctx.strokeStyle = 'rgba(190,245,255,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= PANEL_X; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + state.t * 2.4) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Zone dividers + labels (readable, left edge).
  for (const z of ZONES) {
    if (z.y0 > SURFACE_Y) {
      ctx.strokeStyle = 'rgba(160,225,255,0.35)'; ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(0, z.y0); ctx.lineTo(PANEL_X, z.y0); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = 'rgba(2,18,38,0.55)';
    rr(ctx, 10, z.y0 + 8, 204, 30, 7); ctx.fill();
    text(ctx, `${z.name} ${z.range}`, 18, z.y0 + 23, 14.5, z.label, 'left', 900);
  }
  // Seabed rocks + glowing coral.
  ctx.fillStyle = '#0a1030';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = 0; x <= PANEL_X; x += 62) ctx.lineTo(x, 694 + Math.sin(x * 0.021) * 10);
  ctx.lineTo(PANEL_X, 720); ctx.closePath(); ctx.fill();
  const coral = ['#ff5e8a', '#2ee6c8', '#ffc93c', '#b06bff'];
  for (let i = 0; i < 14; i++) {
    const cx = 36 + i * 68, cy = 698 + Math.sin(cx * 0.021) * 10;
    ctx.strokeStyle = coral[i % coral.length]; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx - 7, cy - 16);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 2, cy - 22);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 9, cy - 13);
    ctx.stroke();
  }
  // Kelp strands swaying up from the seabed + distant giant silhouettes.
  ctx.strokeStyle = 'rgba(46,160,110,0.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const kx = 70 + i * 108, swayK = Math.sin(state.t * 1.3 + i * 1.7) * 12;
    ctx.beginPath();
    ctx.moveTo(kx, 716);
    ctx.quadraticCurveTo(kx + swayK, 660, kx + swayK * 1.6, 606 + (i % 3) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(4,20,44,0.35)';
  for (const [sx, sy, ss, sd] of [[820, 330, 150, -1], [180, 520, 190, 1], [760, 620, 230, -1]]) {
    ctx.save(); ctx.translate(sx + Math.sin(state.t * 0.24 + sy) * 16, sy); ctx.scale(sd, 1);
    ctx.beginPath();
    ctx.moveTo(-ss * 0.5, 0);
    ctx.quadraticCurveTo(0, -ss * 0.30, ss * 0.5, 0);
    ctx.quadraticCurveTo(0, ss * 0.30, -ss * 0.5, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-ss * 0.42, 0); ctx.lineTo(-ss * 0.66, -ss * 0.24); ctx.lineTo(-ss * 0.66, ss * 0.24);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Lantern light cone raking down from the vessel into the water.
  const cone = ctx.createLinearGradient(196, SURFACE_Y, 520, 560);
  cone.addColorStop(0, `rgba(255,214,110,${0.10 + state.batteryFrac() * 0.13})`);
  cone.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(176, SURFACE_Y); ctx.lineTo(222, SURFACE_Y);
  ctx.lineTo(640, 580); ctx.lineTo(300, 580);
  ctx.closePath(); ctx.fill();

  // Particles + bubbles.
  for (const p of state.world.particles) {
    ctx.globalAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(state.t * 2 + p.phase));
    ctx.fillStyle = p.hue;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(210,245,255,0.6)'; ctx.lineWidth = 1.4;
  for (const b of state.world.bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawJelly(ctx, j, t) {
  const pulse = 1 + Math.sin(t * 2.6 + j.phase) * 0.08;
  ctx.save();
  ctx.translate(j.x, j.y);
  const g = ctx.createRadialGradient(0, -j.r * 0.3, 2, 0, 0, j.r * 1.7);
  g.addColorStop(0, 'rgba(255,138,255,0.5)'); g.addColorStop(1, 'rgba(255,138,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, j.r * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,170,240,0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, j.r * pulse, Math.PI, 0);
  ctx.quadraticCurveTo(j.r * 0.5, j.r * 0.32, 0, j.r * 0.2);
  ctx.quadraticCurveTo(-j.r * 0.5, j.r * 0.32, -j.r * pulse, 0);
  ctx.fill();
  ctx.fillStyle = '#fff0fd';
  ctx.beginPath(); ctx.arc(-j.r * 0.3, -j.r * 0.45, j.r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,240,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * j.r * 0.34, j.r * 0.18);
    ctx.quadraticCurveTo(i * j.r * 0.34 + Math.sin(t * 3 + j.phase + i) * 6, j.r * 0.9,
                         i * j.r * 0.3, j.r * 1.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLineAndLure(ctx, state) {
  const target = state.hooked
    ? { x: state.hooked.x + state.hooked.dir * state.hooked.species.size * 0.62, y: state.hooked.y + 4 }
    : state.lure;
  if (!target || state.phase === 'aim' || state.phase === 'charge') {
    // Idle line dangles from the rod tip with the glowing lure.
    const sway = Math.sin(state.t * 1.8) * 6;
    ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo(ROD_TIP.x + 16, ROD_TIP.y + 34, ROD_TIP.x + 22 + sway, ROD_TIP.y + 58);
    ctx.stroke();
    drawLure(ctx, ROD_TIP.x + 22 + sway, ROD_TIP.y + 62, state.t);
    return;
  }
  const tension = state.hooked ? state.hooked.tension : 40;
  const sag = Math.max(0, (55 - tension)) * 0.9;
  const midX = (ROD_TIP.x + target.x) / 2, midY = (ROD_TIP.y + target.y) / 2 + sag;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,196,64,0.35)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y); ctx.quadraticCurveTo(midX, midY, target.x, target.y); ctx.stroke();
  ctx.strokeStyle = tension > 82 ? '#ff5e5e' : '#ffe9a8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y); ctx.quadraticCurveTo(midX, midY, target.x, target.y); ctx.stroke();
  if (!state.hooked) drawLure(ctx, target.x, target.y, state.t);
}

function drawLure(ctx, x, y, t) {
  const pulse = 0.8 + Math.sin(t * 6) * 0.2;
  const g = ctx.createRadialGradient(x, y, 1, x, y, 30 * pulse);
  g.addColorStop(0, 'rgba(255,233,138,0.95)'); g.addColorStop(1, 'rgba(255,233,138,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, 30 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + 3, y + 9, 6, 0.4, 2.6); ctx.stroke();
}

function drawPanel(ctx, state) {
  const x = PANEL_X;
  const g = ctx.createLinearGradient(x, 0, W, 0);
  g.addColorStop(0, '#0a2440'); g.addColorStop(1, '#061830');
  ctx.fillStyle = g; ctx.fillRect(x, 0, W - x, H);
  ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 1, 0); ctx.lineTo(x + 1, H); ctx.stroke();

  text(ctx, 'CATCH LOG', x + 16, 30, 23, '#ffc93c', 'left', 900);
  text(ctx, `${state.log.length} CAUGHT`, x + 280, 30, 19, '#7dffce', 'right', 900);
  text(ctx, `DAY TOTAL  ${state.totalValue} coins`, x + 16, 62, 19, '#ffffff', 'left', 900);
  text(ctx, `wallet ${state.coins} · casts left ${state.castsLeft}`, x + 16, 86, 14, '#9fd8f5', 'left', 700);
  // Codex progress + lantern battery (drained by every catch).
  text(ctx, `CODEX ${state.codex.size}/36 SPECIES`, x + 16, 110, 15, '#d18cff', 'left', 900);
  text(ctx, `🔋 ${Math.round(state.battery)}/${state.batteryMax()}`, x + 280, 110, 15,
       state.batteryFrac() < 0.25 ? '#ff5e5e' : '#ffd166', 'right', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, x + 16, 120, 264, 9, 4); ctx.fill();
  ctx.fillStyle = state.batteryFrac() < 0.25 ? '#ff5e5e' : '#ffc93c';
  if (state.batteryFrac() > 0) { rr(ctx, x + 16, 120, Math.max(9, 264 * state.batteryFrac()), 9, 4); ctx.fill(); }

  // Last five counted catches.
  const rows = state.log.slice(-5);
  if (rows.length === 0) text(ctx, 'No catches yet — cast deep!', x + 16, 150, 16, '#9fd8f5');
  rows.forEach((entry, i) => {
    const y = 152 + i * 38;
    const style = RARITY_STYLE[entry.rarity];
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)';
    rr(ctx, x + 10, y - 15, 276, 32, 7); ctx.fill();
    ctx.fillStyle = style.color;
    ctx.beginPath(); ctx.arc(x + 24, y, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, entry.name, x + 38, y, 15, '#ffffff', 'left', 800);
    text(ctx, `${entry.kg}kg  +${entry.value}`, x + 278, y, 15, '#ffd166', 'right', 900);
  });

  // Harbour orders: three live contracts with bonus values.
  text(ctx, 'HARBOUR ORDERS', x + 16, 348, 15, '#7dffce', 'left', 900);
  state.orders.forEach((order, i) => {
    const y = 370 + i * 24;
    text(ctx, order.done ? '✓' : '▸', x + 16, y, 15, order.done ? '#2ee66b' : '#ffd166', 'left', 900);
    text(ctx, order.label, x + 36, y, 13.5, order.done ? '#7d9b8a' : '#ffffff', 'left', 700);
    text(ctx, `+${Math.round(order.bonus * (1 + state.upgrades.sonar * 0.25))}`, x + 280, y, 14, '#ffd166', 'right', 900);
  });

  // Goal progress.
  const gy = 452;
  text(ctx, `EXPEDITION GOAL ${GOAL_COINS}`, x + 16, gy, 14, '#9fd8f5', 'left', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, x + 16, gy + 12, 264, 11, 5); ctx.fill();
  ctx.fillStyle = '#2ee6c8';
  const frac = Math.min(1, state.totalValue / GOAL_COINS);
  if (frac > 0) { rr(ctx, x + 16, gy + 12, Math.max(11, 264 * frac), 11, 5); ctx.fill(); }

  // Shop strip: six tiered gear lines, keys 1-6 or click (between casts).
  text(ctx, 'GEAR SHOP — keys 1-6 · 5 tiers', x + 16, 492, 17, '#ffc93c', 'left', 900);
  state.shopRects = [];
  UPGRADES.forEach((up, i) => {
    const y = 506 + i * 35;
    const level = state.upgrades[up.id];
    const maxed = level >= up.max;
    const cost = maxed ? null : upgradeCost(up, level);
    const afford = !maxed && state.coins >= cost;
    ctx.fillStyle = afford ? 'rgba(46,230,200,0.16)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x + 10, y, 276, 31, 7); ctx.fill();
    ctx.strokeStyle = afford ? '#2ee6c8' : 'rgba(160,200,230,0.35)'; ctx.lineWidth = 1.4;
    rr(ctx, x + 10, y, 276, 31, 7); ctx.stroke();
    ctx.fillStyle = '#ffc93c'; rr(ctx, x + 16, y + 5, 21, 21, 5); ctx.fill();
    text(ctx, up.key, x + 26, y + 16, 14, '#241a00', 'center', 900);
    text(ctx, up.name, x + 46, y + 16, 14, '#ffffff', 'left', 900);
    for (let p = 0; p < up.max; p++) {
      ctx.fillStyle = p < level ? '#2ee6c8' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(x + 150 + p * 14, y + 16, 5, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, maxed ? 'MAX' : `${cost}c`, x + 278, y + 16, 15, afford ? '#ffd166' : '#8aa8bf', 'right', 900);
    state.shopRects.push({ id: up.id, x: x + 10, y, w: 276, h: 31 });
  });
}

function drawHud(ctx, state) {
  outlined(ctx, 'ABYSSAL LANTERN', 492, 34, 38, '#ffe9a8');
  text(ctx, '36 SPECIES · 4 ZONES · 3 BAITS · ORDERS · STREAK x1.5', 492, 66, 14.5, '#bfefff', 'center', 900);
  // Tide-clock chip left of the weather chip: phase advances every cast.
  if (state.tide) {
    const tide = state.tide();
    ctx.fillStyle = 'rgba(2,18,38,0.72)'; rr(ctx, 634, 78, 164, 30, 9); ctx.fill();
    ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 1.8; rr(ctx, 634, 78, 164, 30, 9); ctx.stroke();
    text(ctx, `${tide.icon} ${tide.name}`, 716, 93, 15, '#ffe9a8', 'center', 900);
  }
  // Weather/current chip for this cast (bite + drift + tension effects).
  ctx.fillStyle = 'rgba(2,18,38,0.72)'; rr(ctx, 806, 78, 160, 30, 9); ctx.fill();
  ctx.strokeStyle = '#2ee6c8'; ctx.lineWidth = 1.8; rr(ctx, 806, 78, 160, 30, 9); ctx.stroke();
  text(ctx, `${state.weather.icon} ${state.weather.name}`, 886, 93, 16, '#7dffce', 'center', 900);
  // Bait + streak chip: the pre-cast pick and the multiplier it feeds.
  if (state.bait) {
    const label = `${state.bait.key} ${state.bait.name} · STREAK ${state.streak} · x${state.streakMult().toFixed(1)}`;
    ctx.font = `900 15px ${FONT}`;
    const cw = ctx.measureText(label).width + 30;
    ctx.fillStyle = 'rgba(2,18,38,0.78)'; rr(ctx, 224, 140, cw, 32, 9); ctx.fill();
    ctx.strokeStyle = state.bait.color; ctx.lineWidth = 2; rr(ctx, 224, 140, cw, 32, 9); ctx.stroke();
    text(ctx, label, 224 + cw / 2, 156, 15, '#ffffff', 'center', 900);
  }
  // Depth readout pill, top centre-right of the water.
  const depth = state.hooked ? Math.round(state.hooked.depth)
    : state.lure && state.phase !== 'aim' && state.phase !== 'charge'
      ? Math.round(state.lureDepth) : null;
  if (depth !== null) {
    ctx.fillStyle = 'rgba(2,18,38,0.72)'; rr(ctx, 742, 16, 224, 50, 10); ctx.fill();
    ctx.strokeStyle = '#57c8ff'; ctx.lineWidth = 2; rr(ctx, 742, 16, 224, 50, 10); ctx.stroke();
    text(ctx, `DEPTH ${depth}m`, 854, 41, 27, '#aef3ff', 'center', 900);
  }
  if (state.message) {
    ctx.fillStyle = 'rgba(2,18,38,0.78)';
    ctx.font = `900 19px ${FONT}`;
    const w = Math.min(620, ctx.measureText(state.message).width + 36);
    rr(ctx, 415 - w / 2, 88, w, 38, 10); ctx.fill();
    text(ctx, state.message, 415, 107, 19, '#ffffff', 'center', 900);
  }
}

// Three bait cards above the power meter (aim phase): the pre-cast decision,
// each card naming its exact trade-off. Click or Q/W/E to pick.
function drawBaitCards(ctx, state) {
  state.baitRects = [];
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const y = 556, w = 200, h = 58, gap = 10, x0 = 330;
  text(ctx, 'PICK BAIT — Q / W / E', x0 + (w * 3 + gap * 2) / 2, y - 14, 15, '#ffe9a8', 'center', 900);
  BAITS.forEach((bait, i) => {
    const x = x0 + i * (w + gap);
    const picked = state.bait && state.bait.id === bait.id;
    ctx.fillStyle = picked ? 'rgba(6,42,64,0.96)' : 'rgba(2,18,38,0.78)';
    rr(ctx, x, y, w, h, 11); ctx.fill();
    ctx.strokeStyle = picked ? bait.color : 'rgba(160,200,230,0.4)';
    ctx.lineWidth = picked ? 3.5 : 1.6; rr(ctx, x, y, w, h, 11); ctx.stroke();
    ctx.fillStyle = bait.color; rr(ctx, x + 10, y + 10, 26, 26, 6); ctx.fill();
    text(ctx, bait.key, x + 23, y + 23, 16, '#0a1626', 'center', 900);
    text(ctx, bait.name, x + 44, y + 19, 16.5, '#ffffff', 'left', 900);
    text(ctx, `${bait.desc} · ${bait.sub}`, x + 44, y + 41, 12.5, bait.color, 'left', 800);
    if (picked) text(ctx, '✓', x + w - 14, y + 20, 20, bait.color, 'right', 900);
    state.baitRects.push({ id: bait.id, x, y, w, h });
  });
}

function drawPowerMeter(ctx, state) {
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const x = 330, y = 650, w = 620, h = 36;
  ctx.fillStyle = 'rgba(2,18,38,0.78)'; rr(ctx, x - 12, y - 30, w + 24, h + 44, 12); ctx.fill();
  text(ctx, state.phase === 'charge' ? 'CAST POWER — release to cast!' : 'HOLD SPACE / CLICK to charge cast · aim Left/Right',
       x + w / 2, y - 14, 17, '#ffe9a8', 'center', 900);
  // Zone segments on the power bar.
  const bounds = [0, 0.30, 0.55, 0.80, 1];
  const colors = ['#2ea8d8', '#2b6fd6', '#5a3d99', '#8a2be2'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(x + bounds[i] * w, y, (bounds[i + 1] - bounds[i]) * w, h);
    text(ctx, ZONES[i].name, x + ((bounds[i] + bounds[i + 1]) / 2) * w, y + h / 2, 14, '#ffffff', 'center', 900);
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h);
  if (state.phase === 'charge') {
    const px = x + state.power * w;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(px, y - 8); ctx.lineTo(px - 9, y - 20); ctx.lineTo(px + 9, y - 20); ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 2.5, y, 5, h);
  }
  // Aim marker on the water.
  const aimX = 360 + state.aim * 520;
  ctx.strokeStyle = 'rgba(255,233,138,0.8)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(aimX, SURFACE_Y + 4); ctx.lineTo(aimX, 196); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath(); ctx.moveTo(aimX, SURFACE_Y + 16); ctx.lineTo(aimX - 10, SURFACE_Y + 2); ctx.lineTo(aimX + 10, SURFACE_Y + 2); ctx.closePath(); ctx.fill();
}

function drawTensionMeter(ctx, state) {
  if (state.phase !== 'reel' || !state.hooked) return;
  const h = state.hooked;
  const x = 300, y = 654, w = 640, hh = 32;
  ctx.fillStyle = 'rgba(2,18,38,0.82)'; rr(ctx, x - 14, y - 34, w + 28, hh + 50, 12); ctx.fill();
  text(ctx, 'TENSION — hold to reel, release to ease', x + w / 2, y - 17, 17, '#ffe9a8', 'center', 900);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3a6fd8'); grad.addColorStop(0.32, '#2ee66b');
  grad.addColorStop(0.68, '#2ee66b'); grad.addColorStop(0.85, '#ffb03a'); grad.addColorStop(1, '#ff4040');
  ctx.fillStyle = grad; rr(ctx, x, y, w, hh, 8); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, hh, 8); ctx.stroke();
  text(ctx, 'SLACK', x + 52, y + hh / 2, 14, '#ffffff', 'center', 900);
  text(ctx, 'GREEN = REEL!', x + w / 2, y + hh / 2, 16, '#06300f', 'center', 900);
  text(ctx, 'SNAP!', x + w - 46, y + hh / 2, 14, '#ffffff', 'center', 900);
  const px = x + (h.tension / 100) * w;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#06182e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, y - 3); ctx.lineTo(px - 8, y - 13); ctx.lineTo(px + 8, y - 13); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillRect(px - 3, y, 6, hh);
  // Fish stamina bar above the meter.
  const frac = Math.max(0, h.stamina / h.maxStamina);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, x, y - 52, w, 12, 6); ctx.fill();
  ctx.fillStyle = '#ff8aff';
  if (frac > 0) { rr(ctx, x, y - 52, Math.max(12, w * frac), 12, 6); ctx.fill(); }
  text(ctx, 'FISH STAMINA', x + w - 4, y - 46, 11, '#ffffff', 'right', 900);
}

function drawHooked(ctx, state) {
  const h = state.hooked;
  if (!h) return;
  const size = h.species.size * 1.38;
  drawFish(ctx, h.species, h.x, h.y, size, h.dir, state.t);
  // Species label above the fish — big enough for a thumbnail.
  const style = RARITY_STYLE[h.species.rarity];
  const label = `${h.species.name} · ${style.label}`;
  ctx.font = `900 21px ${FONT}`;
  const w = ctx.measureText(label).width + 34;
  const lx = Math.max(10, Math.min(PANEL_X - w - 10, h.x - w / 2));
  const ly = Math.max(146, h.y - size * 0.52 - 26);
  ctx.fillStyle = 'rgba(2,18,38,0.85)'; rr(ctx, lx, ly, w, 36, 10); ctx.fill();
  ctx.strokeStyle = style.color; ctx.lineWidth = 2.5; rr(ctx, lx, ly, w, 36, 10); ctx.stroke();
  text(ctx, label, lx + w / 2, ly + 18, 21, style.color, 'center', 900);
  // Surge telegraph.
  if (h.surge === 'warn') {
    const pulse = 1 + Math.sin(state.t * 14) * 0.12;
    outlined(ctx, `⚠ SURGE ${h.dir > 0 ? '▶▶' : '◀◀'} EASE OFF!`, h.x, ly - 30, Math.round(27 * pulse), '#ffb03a');
  } else if (h.surge === 'active') {
    outlined(ctx, 'SURGE! RELEASE!', h.x, ly - 30, 28, '#ff5e5e');
  }
}

function drawBite(ctx, state) {
  if (state.phase !== 'bite') return;
  const { x, y } = state.lure;
  const pulse = 1 + Math.sin(state.t * 16) * 0.15;
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(x, y - 58, 30 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y - 58, 30 * pulse, 0, Math.PI * 2); ctx.stroke();
  outlined(ctx, '!', x, y - 56, 44, '#241a00');
  outlined(ctx, 'BITE! PRESS SPACE!', x, y - 112, 30, '#ffe98a');
}

function drawCatchCard(ctx, state) {
  if (state.phase !== 'catch' || !state.lastCatch) return;
  const c = state.lastCatch;
  const style = RARITY_STYLE[c.rarity];
  ctx.fillStyle = 'rgba(2,10,26,0.45)'; ctx.fillRect(0, 0, PANEL_X, H);
  const x = 232, y = 172, w = 520, h = 362;
  ctx.fillStyle = 'rgba(6,32,58,0.96)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = style.color; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 18); ctx.stroke();
  outlined(ctx, c.rarity === 'legendary' ? 'LEGENDARY CATCH!' : 'CAUGHT!', x + w / 2, y + 50, 40, '#ffe9a8');
  // Starburst rays + coin burst behind the fish: the catch lands with weight.
  ctx.save();
  ctx.translate(x + w / 2, y + 168);
  ctx.fillStyle = 'rgba(255,201,60,0.13)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(196, -17); ctx.lineTo(196, 17);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.4;
    const cx = x + w / 2 + Math.cos(a) * (168 + (i % 3) * 26);
    const cy = y + 160 + Math.sin(a) * (70 + (i % 2) * 16);
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.stroke();
    text(ctx, '¢', cx, cy + 1, 13, '#7a5200', 'center', 900);
  }
  const species = state.lastCatchSpecies;
  if (species) drawFish(ctx, species, x + w / 2, y + 168, 244, 1, state.t);
  text(ctx, c.name, x + w / 2, y + 252, 29, style.color, 'center', 900);
  text(ctx, `${style.label} · ${c.kg} kg · +${c.value} coins`, x + w / 2, y + 292, 22, '#ffffff', 'center', 800);
  text(ctx, `Catch #${state.log.length} counted · day total ${state.totalValue}`, x + w / 2, y + 324, 17, '#9fd8f5', 'center', 700);
  const extras = [
    state.newSpecies ? `★ NEW — codex ${state.codex.size}/36` : `codex ${state.codex.size}/36`,
    state.orderBonus > 0 ? `order +${state.orderBonus}` : null,
    state.streakBonus > 0 ? `streak +${state.streakBonus}` : null,
    `🔋 ${Math.round(state.battery)}/${state.batteryMax()}`,
  ].filter(Boolean).join('  ·  ');
  text(ctx, extras, x + w / 2, y + 348, 16, '#ffd166', 'center', 900);
}

function drawEndCard(ctx, state) {
  if (state.phase !== 'end') return;
  ctx.fillStyle = 'rgba(2,10,26,0.55)'; ctx.fillRect(0, 0, PANEL_X, H);
  const x = 202, y = 150, w = 580, h = 420;
  ctx.fillStyle = 'rgba(6,32,58,0.97)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = state.won ? '#ffc93c' : '#57c8ff'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 18); ctx.stroke();
  outlined(ctx, state.won ? 'EXPEDITION COMPLETE!' : 'DAY OVER', x + w / 2, y + 54, 36, state.won ? '#ffe9a8' : '#aef3ff');
  text(ctx, state.endReason, x + w / 2, y + 102, 19, '#ffffff', 'center', 700);
  text(ctx, `${state.log.length} fish caught · day worth ${state.totalValue} coins`, x + w / 2, y + 152, 24, '#7dffce', 'center', 900);
  const best = state.log.reduce((a, b) => (!a || b.value > a.value ? b : a), null);
  if (best) text(ctx, `Best: ${best.name} ${best.kg}kg (+${best.value})`, x + w / 2, y + 196, 19, '#ffd166', 'center', 800);
  state.log.slice(-4).forEach((entry, i) => {
    text(ctx, `${entry.name} — ${entry.kg}kg — +${entry.value}`, x + w / 2, y + 244 + i * 34, 17, '#cfe8f5', 'center', 700);
  });
  outlined(ctx, 'Press R to sail again', x + w / 2, y + h - 38, 23, '#ffe98a');
}

function drawHelp(ctx, state) {
  if (!state.help && !state.paused) return;
  ctx.fillStyle = 'rgba(2,10,26,0.72)'; ctx.fillRect(0, 0, PANEL_X, H);
  const lines = state.paused && !state.help
    ? ['PAUSED', '', 'Press P to resume · R to restart']
    : [
        'HOW TO FISH',
        'Aim Left/Right / mouse · hold SPACE to charge, release to cast',
        'Deeper power = deeper zone = rarer, richer fish',
        'When ! flashes, press SPACE fast — PERFECT HOOK stuns the fish',
        'Tide clock advances per cast: dawn/dusk feed fast, night draws rarer fish',
        'Hold to reel, release to ease — keep tension GREEN',
        '⚠ SURGE spikes tension: ease off or the line snaps',
        'Too much slack and the fish escapes',
        'Jellyfish touching your line raise tension',
        'Every catch drains the lantern battery — dim light bites slower',
        '36 species codex · harbour orders pay bonuses · weather shifts each cast',
        'Pick bait Q/W/E: glow=rare+, blood=heavy, silver=new species, fast bite',
        'Streak: consecutive catches pay +10% each, cap x1.5 — snap/escape resets',
        'Gear shop between casts: keys 1-6, 5 tiers · P pause · M mute · R restart',
        `Goal: earn ${GOAL_COINS} coins or land a legendary abyssal species`,
      ];
  const x = 122, y = 118, w = 740, h = 484;
  ctx.fillStyle = 'rgba(6,32,58,0.97)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#57c8ff'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 18); ctx.stroke();
  lines.forEach((line, i) => {
    if (i === 0) outlined(ctx, line, x + w / 2, y + 56, 34, '#ffe9a8');
    else if (line) text(ctx, line, x + w / 2, y + 96 + i * 34, 18, '#e8f6ff', 'center', 700);
  });
}

export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawWater(ctx, state);
  for (const f of state.world.fish) {
    drawFish(ctx, f.species, f.x, f.y + Math.sin(state.t * 2 + f.phase) * 4,
             f.species.size * f.scale, f.dir, state.t, 0.92);
  }
  for (const j of state.world.jellies) drawJelly(ctx, j, state.t);
  for (const z of ZONES) {
    ctx.fillStyle = 'rgba(2,18,38,0.62)';
    rr(ctx, 10, z.y0 + 8, 204, 30, 7); ctx.fill();
    text(ctx, `${z.name} ${z.range}`, 18, z.y0 + 23, 14.5, z.label, 'left', 900);
  }
  drawSkyAndVessel(ctx, state);
  drawLineAndLure(ctx, state);
  if (state.biteFish) {
    drawFish(ctx, state.biteFish.species, state.biteFish.x, state.biteFish.y,
             state.biteFish.species.size * (state.biteFish.scale || 1.35), state.biteFish.dir, state.t);
  }
  drawHooked(ctx, state);
  drawBite(ctx, state);
  drawHud(ctx, state);
  drawBaitCards(ctx, state);
  drawPowerMeter(ctx, state);
  drawTensionMeter(ctx, state);
  drawPanel(ctx, state);
  drawCatchCard(ctx, state);
  drawEndCard(ctx, state);
  drawHelp(ctx, state);
  if (state.muted) text(ctx, 'MUTED (M)', 16, 702, 13, '#9fd8f5', 'left', 800);
}
