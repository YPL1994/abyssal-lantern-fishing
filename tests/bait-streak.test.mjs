// Bait trade-offs + streak multiplier, pinned against the shipped numbers.
// Run: node tests/bait-streak.test.mjs
import assert from 'node:assert';
import { BAITS } from '../game/src/config.js';
import { Game } from '../game/src/game.js';
import { Rng } from '../game/src/random.js';
import { rollSpecies, speciesById, speciesWeight } from '../game/src/species.js';

const bait = (id) => BAITS.find((b) => b.id === id);
const codex = new Set(['glass-viperfish', 'ember-angler']);

// Glow: rare+ weight rises, common weight unchanged.
const rare = speciesById('glass-viperfish');
const common = speciesById('brine-sculpin');
assert.ok(speciesWeight(rare, 0, bait('glow'), codex) > speciesWeight(rare, 0, null, codex));
assert.equal(speciesWeight(common, 0, bait('glow'), codex), speciesWeight(common, 0, null, codex));
// Blood: heavy species gain against light ones in the same zone.
const heavy = speciesById('nebula-manta');
assert.ok(
  speciesWeight(heavy, 0, bait('blood'), codex) / speciesWeight(heavy, 0, null, codex) >
  speciesWeight(common, 0, bait('blood'), codex) / speciesWeight(common, 0, null, codex));
// Silver: undiscovered species triple, discovered unchanged, bite is faster.
const unseen = speciesById('frost-fang');
assert.equal(speciesWeight(unseen, 0, bait('silver'), codex), 3 * speciesWeight(unseen, 0, null, codex));
assert.equal(speciesWeight(rare, 0, bait('silver'), codex), speciesWeight(rare, 0, null, codex));
assert.ok(bait('silver').bite < bait('blood').bite && bait('blood').bite < bait('glow').bite);

// Distribution sanity over a fixed seed: glow lands more rare+ than no bait.
function rareShare(b) {
  const rng = new Rng(20261214);
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const s = rollSpecies(rng, 'midnight', 0, b, codex);
    if (['rare', 'epic', 'legendary'].includes(s.rarity)) n += 1;
  }
  return n / 4000;
}
assert.ok(rareShare(bait('glow')) > rareShare(null) + 0.05, 'glow must lift rare+ share');

// Streak: multiplier steps +10% and caps at x1.5; selection only in aim.
const sound = { buy() {}, deny() {} };
const game = new Game(7, sound, () => {});
assert.equal(game.streakMult(), 1);
game.streak = 4; assert.equal(game.streakMult(), 1.4);
game.streak = 9; assert.equal(game.streakMult(), 1.5);
game.phase = 'aim'; game.selectBait('silver'); assert.equal(game.bait.id, 'silver');
game.phase = 'reel'; game.selectBait('glow'); assert.equal(game.bait.id, 'silver');

console.log('bait-streak tests: all PASS');
