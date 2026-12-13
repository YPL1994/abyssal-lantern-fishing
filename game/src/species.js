// Twelve original species, three per depth zone. Each carries rarity,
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
];

export function speciesInZone(zoneId) {
  return SPECIES.filter((s) => s.zone === zoneId);
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

const RARITY_WEIGHT = { common: 46, uncommon: 30, rare: 16, epic: 6, legendary: 2 };

// Lantern upgrades tilt the odds toward rarer fish; bait is handled by the
// bite timer in game.js. Returns a fresh catch record for one hooked fish.
export function rollSpecies(rng, zoneId, lanternLevel) {
  const pool = speciesInZone(zoneId);
  return rng.weighted(pool, (s) => {
    const base = RARITY_WEIGHT[s.rarity];
    const rareBoost = s.rarity === 'common' ? 1 : 1 + lanternLevel * 0.55;
    return base * rareBoost;
  });
}

export function rollCatch(rng, species) {
  const kg = Math.round(rng.range(species.kg[0], species.kg[1]) * 10) / 10;
  const mid = (species.kg[0] + species.kg[1]) / 2;
  const value = Math.max(5, Math.round(species.value * (0.75 + (kg / mid) * 0.35)));
  return { speciesId: species.id, name: species.name, rarity: species.rarity, kg, value };
}
