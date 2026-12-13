// ABYSSAL LANTERN — shared layout, zones, upgrades and expedition constants.
// Canvas is a fixed 1280x720 stage; CSS scales it. The water scene owns the
// left ~76% and a slim log/shop panel owns the right strip, so screenshots
// read as a fishing scene first and a ledger second.

export const W = 1280;
export const H = 720;
export const PANEL_X = 984;          // right log/shop strip starts here
export const SURFACE_Y = 128;         // waterline
export const ROD_TIP = { x: 268, y: 68 };

export const CASTS_PER_DAY = 14;
export const GOAL_COINS = 2400;
export const LEGENDARY_ID = 'lantern-leviathan';

// Four labeled depth zones. y0/y1 are stage pixels, depth is metres shown
// on the readout; deeper zones are darker, richer and fight harder.
export const ZONES = [
  { id: 'sunlit',   name: 'SUNLIT',   range: '0-200m',    y0: 128, y1: 278, depth: 140,  top: '#1b7fa8', bottom: '#0d5b86', label: '#bff3ff' },
  { id: 'twilight', name: 'TWILIGHT', range: '200-1000m', y0: 278, y1: 428, depth: 640,  top: '#0d5b86', bottom: '#083a63', label: '#9fe8ff' },
  { id: 'midnight', name: 'MIDNIGHT', range: '1000-4000m',y0: 428, y1: 578, depth: 2400, top: '#083a63', bottom: '#051f42', label: '#8fd0ff' },
  { id: 'abyssal',  name: 'ABYSSAL',  range: '4000m+',    y0: 578, y1: 720, depth: 5200, top: '#051f42', bottom: '#020a24', label: '#c9a8ff' },
];

export function zoneAtY(y) {
  for (const z of ZONES) if (y >= z.y0 && y < z.y1) return z;
  return y < SURFACE_Y ? ZONES[0] : ZONES[ZONES.length - 1];
}

// Cast power (0..1) decides which zone the lure settles in.
export function zoneForPower(power) {
  if (power < 0.30) return ZONES[0];
  if (power < 0.55) return ZONES[1];
  if (power < 0.80) return ZONES[2];
  return ZONES[3];
}

// Six tiered gear lines (5 tiers each): line/reel/lantern/bait plus the
// v2 battery cell (lantern charge pool) and sonar (order + bite intel).
export const UPGRADES = [
  { id: 'line',    key: '1', name: 'LINE',    desc: 'stronger line',    base: 90,  max: 5 },
  { id: 'reel',    key: '2', name: 'REEL',    desc: 'faster winding',   base: 80,  max: 5 },
  { id: 'lantern', key: '3', name: 'LANTERN', desc: 'rarer fish glow',  base: 110, max: 5 },
  { id: 'bait',    key: '4', name: 'BAIT',    desc: 'quicker bites',    base: 70,  max: 5 },
  { id: 'battery', key: '5', name: 'BATTERY', desc: 'bigger charge pool', base: 95, max: 5 },
  { id: 'sonar',   key: '6', name: 'SONAR',   desc: 'order bonus + intel', base: 100, max: 5 },
];

// Weather + current rolled per cast: they move bite speed, lure drift and
// fight tension, so every cast reads differently on the HUD chips.
export const WEATHERS = [
  { id: 'calm',   name: 'CALM',   icon: '☀', bite: 1.0,  tension: 0,  drift: 0 },
  { id: 'breeze', name: 'BREEZE', icon: '≋', bite: 0.9,  tension: 2,  drift: 14 },
  { id: 'current', name: 'CURRENT', icon: '➤', bite: 0.82, tension: 5, drift: 30 },
  { id: 'storm',  name: 'STORM',  icon: '⚡', bite: 0.7,  tension: 9,  drift: -24 },
  { id: 'fog',    name: 'FOG',    icon: '☁', bite: 1.15, tension: -2, drift: 6 },
];

// Harbour orders: three live contracts; landing the named rarity/zone pays
// a bonus on top of the fish value (sonar tiers raise the bonus).
export const ORDER_KINDS = [
  { id: 'rare',    label: 'Land a RARE+ fish',    bonus: 120 },
  { id: 'deep',    label: 'Land a MIDNIGHT+ fish', bonus: 150 },
  { id: 'heavy',   label: 'Land a 8kg+ fish',     bonus: 140 },
  { id: 'codex',   label: 'Discover a NEW species', bonus: 160 },
  { id: 'epic',    label: 'Land an EPIC+ fish',   bonus: 260 },
];

export function upgradeCost(upgrade, level) {
  return Math.round(upgrade.base * Math.pow(1.8, level));
}

export const RARITY_STYLE = {
  common:    { label: 'COMMON',    color: '#cfe8f5' },
  uncommon:  { label: 'UNCOMMON',  color: '#7dffb0' },
  rare:      { label: 'RARE',      color: '#57c8ff' },
  epic:      { label: 'EPIC',      color: '#d18cff' },
  legendary: { label: 'LEGENDARY', color: '#ffc93c' },
};
