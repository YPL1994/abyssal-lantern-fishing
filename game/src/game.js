// ABYSSAL LANTERN game logic: cast -> sink -> bite -> hook -> tension reel
// -> counted catch -> shop -> next cast, inside one 14-cast expedition day.
// Deterministic from the seeded RNG; shot presets freeze rich scenes for
// screenshots (?shot=cover|reel|catch|shop&seed=20261213).

import { BAITS, CASTS_PER_DAY, GOAL_COINS, ORDER_KINDS, PANEL_X, SURFACE_Y, TIDES, UPGRADES, WEATHERS, upgradeCost, zoneForPower } from './config.js';
import { Rng } from './random.js';
import { rollCatch, rollSpecies, speciesById } from './species.js';
import { distToSegment, makeWorld, updateWorld } from './world.js';

export class Game {
  constructor(seed, sound, onStatus) {
    this.seed = seed;
    this.sound = sound;
    this.onStatus = onStatus || (() => {});
    this.reset();
  }

  reset() {
    this.rng = new Rng(this.seed);
    this.world = makeWorld(this.rng);
    this.t = 0;
    this.phase = 'aim';           // aim|charge|sink|wait|bite|reel|catch|end
    this.aim = 0.55;
    this.power = 0;
    this.chargeDir = 1;
    this.lure = null;
    this.lureDepth = 0;
    this.castZone = null;
    this.biteTimer = 0;
    this.biteWindow = 0;
    this.biteFish = null;
    this.pendingSpecies = null;
    this.hooked = null;
    this.log = [];
    this.coins = 0;
    this.totalValue = 0;
    this.castsLeft = CASTS_PER_DAY;
    this.upgrades = { line: 0, reel: 0, lantern: 0, bait: 0, battery: 0, sonar: 0 };
    // v2 systems: lantern battery (drained by every catch), species codex,
    // per-cast weather/current, and three live harbour orders.
    this.battery = 100;
    this.codex = new Set();
    this.newSpecies = false;
    this.weather = WEATHERS[0];
    this.tideIndex = 3;                   // expedition starts at night tide
    this.hookGrade = '';                  // PERFECT / GOOD timing grade
    this.orders = [0, 1, 3].map((i) => ({ ...ORDER_KINDS[i], done: false }));
    this.orderBonus = 0;
    this.lastCatch = null;
    this.lastCatchSpecies = null;
    this.message = '';
    this.messageTimer = 0;
    this.paused = false;
    this.help = false;
    this.muted = false;
    this.won = false;
    this.endReason = '';
    this.shopRects = [];
    this.baitRects = [];
    this.bait = BAITS[0];               // Q/W/E pick before each cast
    this.streak = 0;                    // consecutive landed catches
    this.streakBonus = 0;               // coins the multiplier added last catch
    this.reelTickTimer = 0;
    this.status('Aim with mouse or arrow keys, then hold SPACE to charge your cast.');
  }

  status(msg) { this.onStatus(msg); }

  say(msg, seconds = 2.6) {
    this.message = msg;
    this.messageTimer = seconds;
    this.status(msg);
  }

  // ---- input intents (called from main.js) ----
  setAimFromX(x) {
    if (this.phase === 'aim' || this.phase === 'charge') {
      this.aim = Math.max(0, Math.min(1, (x - 360) / 520));
    }
  }

  nudgeAim(delta) {
    if (this.phase === 'aim' || this.phase === 'charge') {
      this.aim = Math.max(0, Math.min(1, this.aim + delta));
    }
  }

  press() {
    if (this.paused || this.help) return;
    if (this.phase === 'aim') {
      if (this.castsLeft <= 0) return;
      this.phase = 'charge';
      this.power = 0;
      this.chargeDir = 1;
    } else if (this.phase === 'bite') {
      this.hookFish();
    } else if (this.phase === 'catch') {
      this.afterCatch();
    } else if (this.phase === 'reel' && this.hooked) {
      this.hooked.reeling = true;
    }
  }

  release() {
    if (this.phase === 'charge') this.cast();
    else if (this.phase === 'reel' && this.hooked) this.hooked.reeling = false;
  }

  // Bait pick (Q/W/E or click): only between casts, bends the next roll.
  selectBait(id) {
    if (this.phase !== 'aim') { this.say('Pick bait between casts (Q/W/E).'); return; }
    const bait = BAITS.find((b) => b.id === id);
    if (!bait) return;
    this.bait = bait;
    this.sound.buy();
    this.say(`${bait.name}: ${bait.desc}, ${bait.sub}.`);
  }

  // Streak multiplier on fish value: +10% per consecutive catch, cap x1.5.
  streakMult() { return 1 + Math.min(5, this.streak) * 0.1; }

  buy(id) {
    if (this.phase !== 'aim') { this.say('Shop is open between casts.'); return; }
    const up = UPGRADES.find((u) => u.id === id);
    const level = this.upgrades[id];
    if (level >= up.max) { this.sound.deny(); this.say(`${up.name} is already MAX.`); return; }
    const cost = upgradeCost(up, level);
    if (this.coins < cost) {
      this.sound.deny();
      this.say(`Need ${cost} coins for ${up.name} — you have ${this.coins}.`);
      return;
    }
    this.coins -= cost;
    this.upgrades[id] += 1;
    if (id === 'battery') this.battery = this.batteryMax();   // fresh cell = full charge
    this.sound.buy();
    this.say(`${up.name} tier ${this.upgrades[id]}/5 (${up.desc}).`);
  }

  togglePause() { this.paused = !this.paused; this.status(this.paused ? 'Paused. Press P to resume.' : 'Resumed.'); }
  toggleHelp() { this.help = !this.help; }
  toggleMute() {
    this.muted = this.sound.toggleMute();
    this.status(this.muted ? 'Sound muted. Press M to unmute.' : 'Sound on.');
  }

  batteryMax() { return 100 + this.upgrades.battery * 30; }
  batteryFrac() { return Math.max(0, Math.min(1, this.battery / this.batteryMax())); }

  // Harbour orders pay once each; sonar tiers raise every bonus.
  checkOrders(species, caught, isNew) {
    const rank = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
    const deep = species.zone === 'midnight' || species.zone === 'abyssal';
    const hit = {
      rare: rank[species.rarity] >= 2, deep, heavy: caught.kg >= 8,
      codex: isNew, epic: rank[species.rarity] >= 3,
    };
    let paid = 0;
    for (const order of this.orders) {
      if (!order.done && hit[order.id]) {
        order.done = true;
        paid += Math.round(order.bonus * (1 + this.upgrades.sonar * 0.25));
      }
    }
    // Refill completed slots sequentially: the used-id set starts with the
    // still-live orders and grows with every kind assigned in this refill,
    // so two slots completed by one catch can never refill with duplicates.
    if (paid > 0) {
      const used = new Set(this.orders.filter((o) => !o.done).map((o) => o.id));
      this.orders = this.orders.map((order) => {
        if (!order.done) return order;
        const next = ORDER_KINDS.find((k) => k.id !== order.id && !used.has(k.id));
        if (!next) return order;
        used.add(next.id);
        return { ...next, done: false };
      });
    }
    return paid;
  }

  // ---- cast flow ----
  tide() { return TIDES[this.tideIndex % TIDES.length]; }

  cast() {
    this.castsLeft -= 1;
    this.tideIndex += 1;                  // every cast advances the tide clock
    this.weather = this.rng.pick(WEATHERS);
    this.castZone = zoneForPower(this.power);
    const targetX = 360 + this.aim * 520;
    const targetY = (this.castZone.y0 + this.castZone.y1) / 2 + this.rng.range(-14, 14);
    this.lure = { x: 290, y: 142, tx: targetX, ty: targetY, vx: 0, vy: 0, splashDone: false };
    this.lureDepth = 0;
    this.phase = 'sink';
    this.sound.cast();
    this.say(`Cast into the ${this.castZone.name} zone (${this.castZone.range})…`);
  }

  startWait() {
    this.phase = 'wait';
    const bait = this.upgrades.bait;
    // Weather moves bite speed; a drained lantern (low battery) bites slower
    // and draws plainer fish — the catch-drains-battery twist bites back.
    const dim = this.batteryFrac() < 0.25 ? 1.45 : 1;
    this.biteTimer = this.rng.range(1.6, 4.2) * (1 - bait * 0.13) * this.bait.bite * this.weather.bite * this.tide().bite * dim;
    const glow = this.batteryFrac() < 0.25 ? 0 : this.upgrades.lantern + this.tide().rare;
    this.pendingSpecies = rollSpecies(this.rng, this.castZone.id, glow, this.bait, this.codex);
    this.status('The lure glows in the dark. Wait for the bite…');
  }

  startBite() {
    this.phase = 'bite';
    this.biteWindow = 1.35;
    const dir = this.lure.x > 560 ? -1 : 1;
    this.biteFish = {
      species: this.pendingSpecies,
      x: this.lure.x - dir * this.pendingSpecies.size * 0.72,
      y: this.lure.y + 6,
      dir,
    };
    this.sound.bite();
    this.say('BITE! Press SPACE to hook!');
  }

  hookFish() {
    const species = this.pendingSpecies;
    const caught = rollCatch(this.rng, species);
    // Timing grade: hooking in the first beat of the bite window stuns the
    // fish (less stamina); a late hook starts at full fight. Read, don't mash.
    this.hookGrade = this.biteWindow > 0.95 ? 'PERFECT HOOK!' : this.biteWindow > 0.55 ? 'GOOD HOOK' : 'LATE HOOK';
    const stun = this.hookGrade === 'PERFECT HOOK!' ? 0.72 : this.hookGrade === 'GOOD HOOK' ? 0.9 : 1;
    const maxStamina = (60 + species.fight * 55) * stun;
    this.hooked = {
      species,
      catch: caught,
      x: this.biteFish.x,
      y: this.biteFish.y,
      dir: this.biteFish.dir,
      depth: this.castZone.depth * this.rng.range(0.85, 1.05),
      startDepth: this.castZone.depth,
      stamina: maxStamina,
      maxStamina,
      tension: 42,
      reeling: false,
      surge: 'none',              // none|warn|active
      surgeTimer: this.rng.range(2.2, 3.6),
      snapTimer: 0,
      slackTimer: 0,
      jellyTimer: 0,
    };
    this.biteFish = null;
    this.phase = 'reel';
    this.sound.hook();
    this.say(`${this.hookGrade} ${species.name}! Hold to reel — keep tension GREEN!`);
  }

  landFish() {
    const h = this.hooked;
    this.lastCatch = h.catch;
    this.lastCatchSpecies = h.species;
    this.log.push(h.catch);
    // Twist: every landed catch drains the lantern battery (deeper and
    // harder fights drain more); codex + orders pay on top of fish value.
    const drain = Math.round(5 + h.species.fight * 4 + (h.species.zone === 'abyssal' ? 5 : 0));
    this.battery = Math.max(0, this.battery - drain);
    this.newSpecies = !this.codex.has(h.species.id);
    this.codex.add(h.species.id);
    this.orderBonus = this.checkOrders(h.species, h.catch, this.newSpecies);
    // Streak multiplier pays on the fish value (orders pay flat on top);
    // the counted log value is the multiplied value, bonus named apart.
    const mult = this.streakMult();
    this.streakBonus = Math.round(h.catch.value * (mult - 1));
    h.catch = { ...h.catch, value: h.catch.value + this.streakBonus };
    this.lastCatch = h.catch;
    this.log[this.log.length - 1] = h.catch;
    this.streak += 1;
    this.coins += h.catch.value + this.orderBonus;
    this.totalValue += h.catch.value + this.orderBonus;
    this.hooked = null;
    this.lure = null;
    this.phase = 'catch';
    this.sound.catchFanfare(h.species.rarity === 'legendary');
    this.status(`Caught ${h.catch.name}, ${h.catch.kg} kg, worth ${h.catch.value} coins. Catch number ${this.log.length}.`);
  }

  loseFish(reason) {
    this.streak = 0;                    // snap/escape breaks the streak
    const name = this.hooked ? this.hooked.species.name : 'fish';
    this.hooked = null;
    this.lure = null;
    this.biteFish = null;
    if (reason === 'snap') { this.sound.snap(); this.say(`LINE SNAPPED! The ${name} is gone.`); }
    else { this.sound.escape(); this.say(`The ${name} escaped into the dark…`); }
    this.nextCastOrEnd();
  }

  afterCatch() {
    if (this.lastCatchSpecies && this.lastCatchSpecies.rarity === 'legendary') {
      this.finish(true, `You landed the ${this.lastCatchSpecies.name} — legend of the abyss!`);
      return;
    }
    if (this.totalValue >= GOAL_COINS) {
      this.finish(true, `Day total ${this.totalValue} coins — goal reached!`);
      return;
    }
    this.nextCastOrEnd();
  }

  nextCastOrEnd() {
    if (this.castsLeft <= 0) {
      this.finish(this.totalValue >= GOAL_COINS,
        this.totalValue >= GOAL_COINS ? 'Goal reached on the final cast!' : 'Out of casts for today.');
      return;
    }
    this.phase = 'aim';
    this.power = 0;
    this.say(`${this.castsLeft} casts left · day total ${this.totalValue} · shop keys 1-6`);
  }

  finish(won, reason) {
    this.phase = 'end';
    this.won = won;
    this.endReason = reason;
    this.hooked = null;
    this.status(`${won ? 'Expedition complete!' : 'Day over.'} ${reason} ${this.log.length} fish, ${this.totalValue} coins. Press R to restart.`);
  }

  // ---- per-frame update ----
  update(dt) {
    if (this.paused || this.help) return;
    this.t += dt;
    updateWorld(this.world, dt, this.t);
    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
      if (this.messageTimer <= 0) this.message = '';
    }

    if (this.phase === 'charge') {
      this.power += this.chargeDir * dt * 0.85;
      if (this.power >= 1) { this.power = 1; this.chargeDir = -1; }
      if (this.power <= 0) { this.power = 0; this.chargeDir = 1; }
    } else if (this.phase === 'sink' && this.lure) {
      const l = this.lure;
      l.x += (l.tx - l.x) * Math.min(1, dt * 2.6);
      l.y += (l.ty - l.y) * Math.min(1, dt * 2.2);
      this.lureDepth = Math.max(0, (l.y - SURFACE_Y) / (720 - SURFACE_Y)) * this.castZone.depth * 1.6;
      if (!l.splashDone && l.y > SURFACE_Y + 6) { l.splashDone = true; this.sound.splash(); }
      if (Math.abs(l.ty - l.y) < 4 && Math.abs(l.tx - l.x) < 6) {
        l.x = l.tx; l.y = l.ty;
        this.lureDepth = this.castZone.depth;
        this.startWait();
      }
    } else if (this.phase === 'wait' && this.lure) {
      this.lure.y += Math.sin(this.t * 2.2) * 6 * dt;
      this.lure.x += (Math.sin(this.t * 0.9) * 5 + this.weather.drift) * dt;
      this.lure.x = Math.max(320, Math.min(PANEL_X - 120, this.lure.x));
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) this.startBite();
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.streak = 0;                // a stolen bait breaks the streak
        this.say('Too slow — it stole the bait!');
        this.sound.escape();
        this.biteFish = null;
        this.lure = null;
        this.nextCastOrEnd();
      }
    } else if (this.phase === 'reel' && this.hooked) {
      this.updateReel(dt);
    }
  }

  updateReel(dt) {
    const h = this.hooked;
    const fight = h.species.fight;
    const reelPower = 1 + this.upgrades.reel * 0.28;
    const lineStrength = 1 + this.upgrades.line * 0.45;

    // Surge cycle: telegraphed warning, then a tension spike.
    h.surgeTimer -= dt;
    if (h.surge === 'none' && h.surgeTimer <= 0) {
      h.surge = 'warn'; h.surgeTimer = 0.85;
      this.status('Surge coming — ease off the reel!');
    } else if (h.surge === 'warn' && h.surgeTimer <= 0) {
      h.surge = 'active'; h.surgeTimer = 1.15;
      h.dir = -h.dir;
      this.sound.surge();
    } else if (h.surge === 'active' && h.surgeTimer <= 0) {
      h.surge = 'none';
      h.surgeTimer = this.rng.range(1.9, 3.4) / fight;
    }

    // Tension dynamics.
    let tensionRate = (h.reeling ? (30 + fight * 9) * reelPower : -46) + this.weather.tension;
    if (h.surge === 'active') tensionRate += 42 * fight;
    if (h.surge === 'warn') tensionRate += 8;
    // Jellyfish on the line sting extra tension in.
    h.jellyTimer -= dt;
    for (const j of this.world.jellies) {
      if (distToSegment(j.x, j.y, 268, 68, h.x, h.y) < j.r + 8 && h.jellyTimer <= 0) {
        h.tension += 13;
        h.jellyTimer = 1.4;
        this.say('Jellyfish on the line! Tension spikes!');
      }
    }
    h.tension = Math.max(0, Math.min(100, h.tension + tensionRate * dt));
    const inGreen = h.tension >= 32 && h.tension <= 68;

    if (h.reeling) {
      this.reelTickTimer -= dt;
      if (this.reelTickTimer <= 0) { this.reelTickTimer = 0.09; this.sound.reelTick(); }
      const rise = (inGreen ? 1 : 0.45) * reelPower;
      h.depth -= dt * 260 * rise / Math.max(0.6, fight * 0.8);
      if (inGreen) h.stamina -= dt * 12.5 * reelPower;
      h.x += (520 - h.x) * dt * 0.35;
      h.y += (SURFACE_Y + 46 - h.y) * dt * 0.16;
    } else {
      h.depth += dt * 60 * fight;                 // fish pulls back down
      h.y += Math.sin(this.t * 3) * 10 * dt;
      if (h.surge === 'active') {
        h.x += h.dir * 95 * dt;
        h.y += 26 * dt;
      }
    }
    h.x = Math.max(330, Math.min(PANEL_X - 190, h.x));
    h.y = Math.max(SURFACE_Y + 40, Math.min(624, h.y));
    h.depth = Math.max(0, h.depth);

    // Failure timers.
    if (h.tension >= 99) {
      h.snapTimer += dt;
      if (h.snapTimer > 0.65 * lineStrength) { this.loseFish('snap'); return; }
    } else h.snapTimer = Math.max(0, h.snapTimer - dt * 2);
    if (h.tension <= 7 && !h.reeling) {
      h.slackTimer += dt;
      if (h.slackTimer > 2.4) { this.loseFish('escape'); return; }
    } else h.slackTimer = Math.max(0, h.slackTimer - dt * 2);

    if (h.stamina <= 0 || h.depth <= 0) this.landFish();
  }

  // ---- deterministic screenshot scenes ----
  applyShot(shot) {
    this.t = 12.5;                       // frozen animation clock
    const sampleLog = [
      { speciesId: 'sunscale-sardine', name: 'Sunscale Sardine', rarity: 'common', kg: 0.6, value: 19 },
      { speciesId: 'violet-hatchetfish', name: 'Violet Hatchetfish', rarity: 'uncommon', kg: 3.1, value: 92 },
      { speciesId: 'moon-jelly-eel', name: 'Moon Jelly-Eel', rarity: 'rare', kg: 4.8, value: 168 },
      { speciesId: 'ember-angler', name: 'Ember Angler', rarity: 'uncommon', kg: 7.4, value: 196 },
      { speciesId: 'glass-viperfish', name: 'Glass Viperfish', rarity: 'rare', kg: 9.2, value: 271 },
    ];
    const seedLog = (entries, coins, castsLeft) => {
      this.log = entries;
      this.totalValue = entries.reduce((sum, e) => sum + e.value, 0);
      this.coins = coins;
      this.castsLeft = castsLeft;
      this.upgrades = { line: 2, reel: 2, lantern: 3, bait: 1, battery: 2, sonar: 1 };
      this.battery = 118;                       // of 160 max: visibly drained
      this.codex = new Set(['sunscale-sardine', 'coral-dart', 'reef-glider', 'kelp-mimic',
        'dusk-lanternfish', 'violet-hatchetfish', 'moon-jelly-eel', 'aurora-ribbonfish',
        'ember-angler', 'glass-viperfish', 'starfall-oarfish', 'nebula-manta']);
      this.weather = WEATHERS[2];               // CURRENT
      this.tideIndex = 2;                       // DUSK TIDE in every shot
      this.hookGrade = 'PERFECT HOOK!';
      this.orders = [
        { ...ORDER_KINDS[0], done: true },
        { ...ORDER_KINDS[1], done: false },
        { ...ORDER_KINDS[3], done: false },
      ];
      this.orderBonus = 150;
      this.newSpecies = true;
      this.bait = BAITS[0];             // GLOW SHRIMP picked in every shot
      this.streak = 4;                  // x1.4 streak on the next catch
      this.streakBonus = 62;
    };

    if (shot === 'cover') {
      // Mid-reel in the MIDNIGHT zone: huge fish, green tension, full log+shop.
      seedLog(sampleLog, 486, 8);
      const species = speciesById('starfall-oarfish');
      this.phase = 'reel';
      this.hooked = {
        species, catch: { speciesId: species.id, name: species.name, rarity: species.rarity, kg: 16.4, value: 428 },
        x: 595, y: 476, dir: 1, depth: 1840, startDepth: 2400,
        stamina: 62, maxStamina: 140, tension: 51, reeling: true,
        surge: 'none', surgeTimer: 9, snapTimer: 0, slackTimer: 0, jellyTimer: 9,
      };
      this.message = 'PERFECT HOOK! Keep tension GREEN!';
      this.messageTimer = 99;
    } else if (shot === 'reel') {
      // Bite moment in the TWILIGHT zone.
      seedLog(sampleLog.slice(0, 3), 214, 11);
      this.phase = 'bite';
      this.biteWindow = 1.2;
      this.castZone = { id: 'twilight', name: 'TWILIGHT', range: '200-1000m', depth: 640 };
      this.lure = { x: 640, y: 352 };
      this.lureDepth = 640;
      const species = speciesById('moon-jelly-eel');
      this.pendingSpecies = species;
      this.biteFish = { species, x: 640 - species.size * 0.72, y: 358, dir: 1 };
      this.message = '';
    } else if (shot === 'catch') {
      seedLog(sampleLog, 757, 7);
      this.phase = 'catch';
      this.lastCatch = sampleLog[sampleLog.length - 1];
      this.lastCatchSpecies = speciesById('glass-viperfish');
      this.lure = { x: 196, y: 512 };
      this.lureDepth = 2400;
      const species = speciesById('ember-angler');
      this.biteFish = { species, x: 150, y: 516, dir: 1, scale: 0.9 };
    } else if (shot === 'shop') {
      // Between casts: aim + power zones, rich log, shop strip, lure dangling.
      seedLog(sampleLog, 486, 8);
      this.phase = 'aim';
      this.aim = 0.72;
      this.message = 'Day worth 746 — cast deeper!';
      this.messageTimer = 99;
      const species = speciesById('lantern-leviathan');
      // Legendary silhouette cruising the MIDNIGHT band, clear of the
      // cast-power meter along the bottom edge.
      this.biteFish = { species, x: 615, y: 462, dir: -1, scale: 0.82 };
    }
    this.status(`Screenshot scene: ${shot}.`);
  }
}
