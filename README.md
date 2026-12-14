# ABYSSAL LANTERN — 36 Species, 4 Depth Zones, 3 Baits, Tide Clock, Orders & Streak-Multiplier Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/YPL1994/abyssal-lantern-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/YPL1994/abyssal-lantern-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete deep-sea fishing game in plain static files: a lantern-lit research
vessel, a glowing line through four labeled depth zones, **36 original species
with a discovery codex**, a tension-reel fight, **a tide clock that advances every cast** (dawn/day/dusk/night
change bite speed and how rare the lantern draws), **per-cast weather and
currents**, **three live harbour orders** paying bonuses, a **lantern battery
every catch drains** (dim light bites slower and draws plainer fish), a
counted catch log, **three baits picked before every cast** (glow shrimp
draws rare+ fish, bloodworm draws heavy fish, silver fry bites fast and
favours undiscovered species), a **streak multiplier** paying +10% per
consecutive catch up to x1.5, and a **six-line, five-tier gear shop**
between casts.
No assets, no libraries, no network — everything is drawn and sounded in code.

## How to play

You are the angler aboard the research vessel *Lantern*. One expedition day:
**14 casts** to earn **5,500 coins** — or land either legendary abyssal
species (the **Lantern Leviathan** or the **Abyssal Dragon**) for an instant
win. Deeper zones hold rarer, heavier,
more valuable fish, but they fight harder and your line can snap.

1. **Pick bait** (Q/W/E or click a card): GLOW SHRIMP draws rare+ fish but
   bites slower, BLOODWORM draws heavy fish, SILVER FRY bites fast and
   favours species your codex has not seen. Match the bait to the live
   harbour orders. Then **aim** the cast with the mouse or Left/Right.
2. **Hold SPACE (or mouse button)** to charge cast power; **release** to cast.
   More power = deeper zone: SUNLIT 0–200 m, TWILIGHT 200–1000 m,
   MIDNIGHT 1000–4000 m, ABYSSAL 4000 m+.
3. The lure sinks and drifts. When a fish bites, a big **!** flashes —
   press SPACE / click to **hook** it. Timing is graded: a **PERFECT HOOK**
   in the first beat stuns the fish (less stamina), a late hook fights full.
4. **Reel fight:** hold to reel (fish rises, tension climbs), release to ease.
   Keep the tension needle in the **green zone** to drain the fish's stamina.
   Surges are telegraphed with a warning arrow and spike tension — ease off!
   Tension pinned at max snaps the line; too much slack lets the fish escape.
   Jellyfish drifting into your line raise tension.
5. Every catch is **counted in the CATCH LOG** with species, weight and value,
   and the running day total. Between casts, spend coins in the **GEAR SHOP** (keys 1-6).

## Controls

- Mouse / Left / Right — aim cast
- Hold & release SPACE or mouse button — charge and cast
- SPACE / click on **!** — hook
- Hold / release SPACE or mouse button — reel / ease during the fight
- Q / W / E or click — pick bait (glow / blood / silver) before the cast
- 1-6 or click — buy gear tiers between casts
- P — pause · H — help · M — mute · R — restart expedition

## Features

- 36 original species across 4 depth zones (9 per zone) with a codex counter, each with rarity,
  weight range, value and fight strength; a legendary abyssal prize.
- Tension-meter reel fight with telegraphed surges, stamina, line-snap and
  slack-escape failure states, jellyfish line hazard.
- Counted catch log with running total value; harbour orders (rare/deep/
  heavy/new-species/epic contracts) pay bonuses, raised by sonar tiers.
- Lantern battery: every landed catch drains charge (deeper/harder = more);
  below 25% bites slow and rare fish stop glowing in — battery tiers refill.
- Tide clock: dawn/day/dusk/night advance per cast — dawn and dusk feed
  fast, night makes the lantern draw rarer fish; sky tint + HUD chip show it.
- Weather per cast (calm/breeze/current/storm/fog) shifts bite speed, lure
  drift and fight tension, shown on a HUD chip.
- Species read by silhouette: rays beat wide wings, eels and ribbons run
  long and thin, gulpers are all jaw, anglers round with a lure, leviathans
  carry a crest of spines; kelp, distant giants and a lantern light cone
  fill the water.
- Three baits with real trade-offs (rare+ vs heavy vs new-species/fast),
  weighted into the species roll and bite timer, cards shown before casting.
- Streak multiplier: consecutive catches pay +10% each on fish value, cap
  x1.5; a snapped line, escape or stolen bait resets it to x1.0.
- Gear shop: 6 lines x 5 tiers (line, reel, lantern, bait, battery, sonar).
- Expedition goal, win screen, end-of-day summary, restart.
- Procedural WebAudio sounds (cast, splash, bite, reel clicks, catch chime);
  bioluminescent particles, zone gradients, lantern glow.
- Seeded RNG (`?seed=`), deterministic screenshot scenes
  (`?shot=cover|reel|catch|shop&seed=20261213`).

## Run locally

```sh
node serve.ts --port 8907   # then open http://localhost:8907
node tests/bait-streak.test.mjs   # bait trade-offs + streak rules
```

Hand-in program: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts`.
