// Thirty-six original species, nine per depth zone. Each carries rarity,
// weight range (kg), coin value, fight strength and its own drawn palette.
// Names, shapes and colours are invented for this game.

export const SPECIES = [
  // SUNLIT 0-200m — bright, friendly, small money.
  { id: 'sunscale-sardine', name: 'Sunscale Sardine', zone: 'sunlit', rarity: 'common',
    kg: [0.2, 0.8], value: 18, fight: 0.35, size: 54, body: '#ffd94d', belly: '#fff3b0', fin: '#ff9f2e', glow: '#ffe98a', pattern: 'stripe' },
  { id: 'coral-dart', name: 'Coral Dart', zone: 'sunlit', rarity: 'common',
    kg: [0.4, 1.4], value: 26, fight: 0.45, size: 64, body: '#ff7a59', belly: '#ffd9c9', fin: '#d63c2e', glow: '#ffb59d', pattern: 'spots' },
  { id: 'lagoon-kite', name: 'Lagoon Kite', zone: 'sunlit', rarity: 'uncommon',
    kg: [1.2, 3.2], value: 55, fight: 0.6, size: 88, body: '#2ee6c8', belly: '#d8fff4', fin: '#0e9b8a', glow: '#8ffce4', pattern: 'bands' },

  // TWILIGHT 200-1000m — silver and violet, first real fights.
  { id: 'dusk-lanternfish', name: 'Dusk Lanternfish', zone: 'twilight', rarity: 'common',
    kg: [0.8, 2.4], value: 48, fight: 0.7, size: 76, body: '#7d9bff', belly: '#e3eaff', fin: '#4258c9', glow: '#ffe45e', pattern: 'dots' },
  { id: 'violet-hatchetfish', name: 'Violet Hatchetfish', zone: 'twilight', rarity: 'uncommon',
    kg: [1.5, 4.0], value: 85, fight: 0.85, size: 92, body: '#b06bff', belly: '#f0ddff', fin: '#6d2ec2', glow: '#e2b6ff', pattern: 'stripe' },
  { id: 'moon-jelly-eel', name: 'Moon Jelly-Eel', zone: 'twilight', rarity: 'rare',
    kg: [2.5, 6.0], value: 150, fight: 1.0, size: 118, body: '#9df2ff', belly: '#ffffff', fin: '#3aa7d6', glow: '#c8fbff', pattern: 'eel' },

  // MIDNIGHT 1000-4000m — bioluminescent hunters, serious coin.
  { id: 'ember-angler', name: 'Ember Angler', zone: 'midnight', rarity: 'uncommon',
    kg: [3, 9], value: 170, fight: 1.15, size: 122, body: '#5a3d99', belly: '#c9b8ff', fin: '#2c1a5e', glow: '#ffb03a', pattern: 'angler' },
  { id: 'glass-viperfish', name: 'Glass Viperfish', zone: 'midnight', rarity: 'rare',
    kg: [4, 11], value: 240, fight: 1.3, size: 132, body: '#3fd2ff', belly: '#e8fbff', fin: '#1466a8', glow: '#aef3ff', pattern: 'fangs' },
  { id: 'starfall-oarfish', name: 'Starfall Oarfish', zone: 'midnight', rarity: 'epic',
    kg: [8, 22], value: 380, fight: 1.45, size: 158, body: '#ff5e8a', belly: '#ffe3ec', fin: '#b81f52', glow: '#ffd166', pattern: 'ribbon' },

  // ABYSSAL 4000m+ — giants; the legendary ends the expedition in glory.
  { id: 'abyss-gulper', name: 'Abyss Gulper', zone: 'abyssal', rarity: 'rare',
    kg: [10, 30], value: 420, fight: 1.6, size: 150, body: '#2b2f6e', belly: '#9aa3ff', fin: '#12143d', glow: '#7dffce', pattern: 'gulper' },
  { id: 'crown-of-thorns-ray', name: 'Crown Ray', zone: 'abyssal', rarity: 'epic',
    kg: [16, 44], value: 620, fight: 1.8, size: 172, body: '#8a4dff', belly: '#ecdcff', fin: '#4a1f9e', glow: '#ff8aff', pattern: 'ray' },
  { id: 'lantern-leviathan', name: 'Lantern Leviathan', zone: 'abyssal', rarity: 'legendary',
    kg: [60, 140], value: 1500, fight: 2.1, size: 210, body: '#ffb03a', belly: '#fff0c9', fin: '#c25e00', glow: '#fff3a0', pattern: 'leviathan' },

  // --- v2 codex expansion: six more per zone (36 total) ---
  { id: 'reef-glider', name: 'Reef Glider', zone: 'sunlit', rarity: 'common',
    kg: [0.3, 1.0], value: 22, fight: 0.4, size: 58, body: '#4dd8ff', belly: '#e0f7ff', fin: '#1a7fb8', glow: '#aef3ff', pattern: 'bands' },
  { id: 'kelp-mimic', name: 'Kelp Mimic', zone: 'sunlit', rarity: 'common',
    kg: [0.5, 1.6], value: 30, fight: 0.5, size: 70, body: '#3fae5a', belly: '#d8ffd0', fin: '#1e6b34', glow: '#9dffb0', pattern: 'stripe' },
  { id: 'ember-goby', name: 'Ember Goby', zone: 'sunlit', rarity: 'uncommon',
    kg: [0.8, 2.2], value: 48, fight: 0.62, size: 66, body: '#ff9f2e', belly: '#ffe9c9', fin: '#c25e00', glow: '#ffd166', pattern: 'spots' },
  { id: 'prism-parrotfish', name: 'Prism Parrotfish', zone: 'sunlit', rarity: 'uncommon',
    kg: [1.4, 3.8], value: 72, fight: 0.7, size: 92, body: '#2ee6a8', belly: '#e0fff2', fin: '#ff5e8a', glow: '#8ffce4', pattern: 'bands' },
  { id: 'storm-skipjack', name: 'Storm Skipjack', zone: 'sunlit', rarity: 'rare',
    kg: [2.2, 5.5], value: 120, fight: 0.92, size: 108, body: '#5a8dff', belly: '#e3eaff', fin: '#243a8a', glow: '#a8c8ff', pattern: 'stripe' },
  { id: 'golden-sailfin', name: 'Golden Sailfin', zone: 'sunlit', rarity: 'epic',
    kg: [3.5, 8.0], value: 230, fight: 1.05, size: 126, body: '#ffc93c', belly: '#fff6d8', fin: '#e07b00', glow: '#ffe98a', pattern: 'bands' },
  { id: 'fog-silverling', name: 'Fog Silverling', zone: 'twilight', rarity: 'common',
    kg: [0.7, 2.0], value: 52, fight: 0.72, size: 72, body: '#b8c8d8', belly: '#f2f8ff', fin: '#5a708a', glow: '#dff6ff', pattern: 'dots' },
  { id: 'indigo-lancer', name: 'Indigo Lancer', zone: 'twilight', rarity: 'common',
    kg: [1.0, 2.8], value: 64, fight: 0.8, size: 96, body: '#4258c9', belly: '#d8e0ff', fin: '#1c2a6e', glow: '#8fa8ff', pattern: 'stripe' },
  { id: 'pearl-drifter', name: 'Pearl Drifter', zone: 'twilight', rarity: 'uncommon',
    kg: [1.3, 3.4], value: 95, fight: 0.78, size: 88, body: '#f0ddff', belly: '#ffffff', fin: '#b06bff', glow: '#ffd6ff', pattern: 'spots' },
  { id: 'copper-wrasse', name: 'Copper Wrasse', zone: 'twilight', rarity: 'uncommon',
    kg: [1.8, 4.6], value: 110, fight: 0.95, size: 100, body: '#d87a3a', belly: '#ffe0c9', fin: '#8a3d16', glow: '#ffb59d', pattern: 'bands' },
  { id: 'aurora-ribbonfish', name: 'Aurora Ribbonfish', zone: 'twilight', rarity: 'rare',
    kg: [2.8, 7.0], value: 185, fight: 1.08, size: 140, body: '#2ee6c8', belly: '#d8fff4', fin: '#7d5aff', glow: '#7dffce', pattern: 'ribbon' },
  { id: 'dusk-emperor', name: 'Dusk Emperor', zone: 'twilight', rarity: 'epic',
    kg: [4.5, 10.0], value: 320, fight: 1.25, size: 142, body: '#6d2ec2', belly: '#ecdcff', fin: '#ffc93c', glow: '#d18cff', pattern: 'spots' },
  { id: 'brine-sculpin', name: 'Brine Sculpin', zone: 'midnight', rarity: 'common',
    kg: [2.5, 6.5], value: 150, fight: 1.05, size: 104, body: '#3a6b8a', belly: '#c9e8ff', fin: '#16384e', glow: '#57c8ff', pattern: 'spots' },
  { id: 'void-mackerel', name: 'Void Mackerel', zone: 'midnight', rarity: 'uncommon',
    kg: [3.2, 8.0], value: 195, fight: 1.18, size: 118, body: '#243a6e', belly: '#a8c8ff', fin: '#0a1838', glow: '#7dffce', pattern: 'stripe' },
  { id: 'signal-squidfish', name: 'Signal Squidfish', zone: 'midnight', rarity: 'uncommon',
    kg: [3.8, 9.5], value: 225, fight: 1.22, size: 124, body: '#ff8aff', belly: '#ffe0fd', fin: '#a83da8', glow: '#ffb0ff', pattern: 'dots' },
  { id: 'frost-fang', name: 'Frost Fang', zone: 'midnight', rarity: 'rare',
    kg: [5.0, 12.0], value: 300, fight: 1.38, size: 138, body: '#aef3ff', belly: '#ffffff', fin: '#3a8ac2', glow: '#dffaff', pattern: 'fangs' },
  { id: 'magma-coelacanth', name: 'Magma Coelacanth', zone: 'midnight', rarity: 'rare',
    kg: [7.0, 17.0], value: 360, fight: 1.42, size: 150, body: '#8a2b16', belly: '#ffd0b0', fin: '#3d1006', glow: '#ff9f2e', pattern: 'spots' },
  { id: 'nebula-manta', name: 'Nebula Manta', zone: 'midnight', rarity: 'epic',
    kg: [9.0, 24.0], value: 520, fight: 1.55, size: 178, body: '#5a3d99', belly: '#e2d6ff', fin: '#2c1a5e', glow: '#c9a8ff', pattern: 'ray' },
  { id: 'trench-lamprey', name: 'Trench Lamprey', zone: 'abyssal', rarity: 'uncommon',
    kg: [6.0, 15.0], value: 380, fight: 1.45, size: 146, body: '#4a5a3a', belly: '#d8e8c9', fin: '#243016', glow: '#b8ff7d', pattern: 'eel' },
  { id: 'obsidian-shark', name: 'Obsidian Shark', zone: 'abyssal', rarity: 'rare',
    kg: [12.0, 32.0], value: 560, fight: 1.68, size: 176, body: '#1c2438', belly: '#8aa8bf', fin: '#050a18', glow: '#57c8ff', pattern: 'fangs' },
  { id: 'crystal-gulper', name: 'Crystal Gulper', zone: 'abyssal', rarity: 'rare',
    kg: [11.0, 28.0], value: 600, fight: 1.6, size: 162, body: '#7dd8ff', belly: '#e8fbff', fin: '#2b6f99', glow: '#c8fbff', pattern: 'gulper' },
  { id: 'phantom-oarfish', name: 'Phantom Oarfish', zone: 'abyssal', rarity: 'epic',
    kg: [15.0, 40.0], value: 780, fight: 1.78, size: 196, body: '#d8e8f5', belly: '#ffffff', fin: '#8aa8bf', glow: '#aef3ff', pattern: 'ribbon' },
  { id: 'solar-angler', name: 'Solar Angler', zone: 'abyssal', rarity: 'epic',
    kg: [14.0, 36.0], value: 840, fight: 1.85, size: 168, body: '#c25e00', belly: '#ffe9c9', fin: '#5e2b00', glow: '#ffc93c', pattern: 'angler' },
  { id: 'abyssal-dragon', name: 'Abyssal Dragon', zone: 'abyssal', rarity: 'legendary',
    kg: [45.0, 110.0], value: 1250, fight: 2.0, size: 202, body: '#2b8a5a', belly: '#d0ffe0', fin: '#0e4a2c', glow: '#7dffb0', pattern: 'leviathan' },
];

export function speciesInZone(zoneId) {
  return SPECIES.filter((s) => s.zone === zoneId);
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

const RARITY_WEIGHT = { common: 46, uncommon: 30, rare: 16, epic: 6, legendary: 2 };

// Lantern upgrades tilt the odds toward rarer fish. The chosen bait bends
// the same weights its card promises: glow adds rareBoost lantern levels,
// blood weights by mid-weight (heavy fish), silver multiplies species the
// codex has not seen yet. Exported pure so tests can pin the trade-offs.
export function speciesWeight(species, lanternLevel, bait, codex) {
  const base = RARITY_WEIGHT[species.rarity];
  let rareBoost = species.rarity === 'common' ? 1 : 1 + lanternLevel * 0.55;
  // Glow shrimp draws RARE+ specifically (not uncommon): x2.6 at rareBoost 2.
  if (bait && bait.rareBoost && ['rare', 'epic', 'legendary'].includes(species.rarity)) {
    rareBoost *= 1 + bait.rareBoost * 0.8;
  }
  const midKg = (species.kg[0] + species.kg[1]) / 2;
  const heavyBoost = bait && bait.heavyBoost ? 0.45 + Math.min(2.4, midKg / 6) : 1;
  const newBoost = bait && bait.newBoost && codex && !codex.has(species.id) ? bait.newBoost : 1;
  return base * rareBoost * heavyBoost * newBoost;
}

export function rollSpecies(rng, zoneId, lanternLevel, bait, codex) {
  const pool = speciesInZone(zoneId);
  return rng.weighted(pool, (s) => speciesWeight(s, lanternLevel, bait, codex));
}

export function rollCatch(rng, species) {
  const kg = Math.round(rng.range(species.kg[0], species.kg[1]) * 10) / 10;
  const mid = (species.kg[0] + species.kg[1]) / 2;
  const value = Math.max(5, Math.round(species.value * (0.75 + (kg / mid) * 0.35)));
  return { speciesId: species.id, name: species.name, rarity: species.rarity, kg, value };
}
