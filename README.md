# ABYSSAL LANTERN — Deep-Sea Fishing Expedition

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/YPL1994/abyssal-lantern-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/YPL1994/abyssal-lantern-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete deep-sea fishing game in plain static files: a lantern-lit research
vessel, a glowing line through four labeled depth zones, twelve original
species, a tension-reel fight, a counted catch log, and a between-casts shop.
No assets, no libraries, no network — everything is drawn and sounded in code.

## How to play

You are the angler aboard the research vessel *Lantern*. One expedition day:
**14 casts** to earn **2,400 coins** — or land the legendary abyssal species,
the **Lantern Leviathan**, for an instant win. Deeper zones hold rarer, heavier,
more valuable fish, but they fight harder and your line can snap.

1. **Aim** the cast with the mouse or Left/Right.
2. **Hold SPACE (or mouse button)** to charge cast power; **release** to cast.
   More power = deeper zone: SUNLIT 0–200 m, TWILIGHT 200–1000 m,
   MIDNIGHT 1000–4000 m, ABYSSAL 4000 m+.
3. The lure sinks and drifts. When a fish bites, a big **!** flashes —
   press SPACE / click to **hook** it.
4. **Reel fight:** hold to reel (fish rises, tension climbs), release to ease.
   Keep the tension needle in the **green zone** to drain the fish's stamina.
   Surges are telegraphed with a warning arrow and spike tension — ease off!
   Tension pinned at max snaps the line; too much slack lets the fish escape.
   Jellyfish drifting into your line raise tension.
5. Every catch is **counted in the CATCH LOG** with species, weight and value,
   and the running day total. Between casts, spend coins in the **SHOP**.

## Controls

- Mouse / Left / Right — aim cast
- Hold & release SPACE or mouse button — charge and cast
- SPACE / click on **!** — hook
- Hold / release SPACE or mouse button — reel / ease during the fight
- 1 / 2 / 3 / 4 or click — buy shop upgrades between casts
- P — pause · H — help · M — mute · R — restart expedition

## Features

- 12 original species across 4 depth zones (3 per zone), each with rarity,
  weight range, value and fight strength; a legendary abyssal prize.
- Tension-meter reel fight with telegraphed surges, stamina, line-snap and
  slack-escape failure states, jellyfish line hazard.
- Counted catch log with running total value; shop with 4 upgrades
  (line strength, reel speed, lantern radius, bait quality).
- Expedition goal, win screen, end-of-day summary, restart.
- Procedural WebAudio sounds (cast, splash, bite, reel clicks, catch chime);
  bioluminescent particles, zone gradients, lantern glow.
- Seeded RNG (`?seed=`), deterministic screenshot scenes
  (`?shot=cover|reel|catch|shop&seed=20261213`).

## Run locally

```sh
node serve.ts --port 8907   # then open http://localhost:8907
```

Hand-in program: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts`.
