# WAR-PATH-WALLS: levels that stop a new player on today's map

**Status:** measured and proposed; nothing live changes. Branch `d3-gates` (the orchestrator's correction to the
brief), started from `main-ipy06f` 8dd2c20c. New files only: the map tool `tools/signatures/warPathMap.ts`, its test
`tools/test/warPathMap.test.ts` and the proposals `tools/signatures/patches/war-path-walls.json` (off: read only by the
tool's `--patch`).

## How it was read

`tools/signatures/warPathMap.ts` plays `sigrows`' War Path set-up (`rows.ts`: GATES' stand-in and the starter deck,
the level's General at its Normal tier with his War Plan, the player's cards at the live bot level of the level, each
seed from both sides) on **every** level, the side nodes included. `sigrows` itself only takes the first levels of each
region (`earlyLevels`) and MERGE15's `--wp-ids` for side nodes is not on `merge15` yet, so I wrote the tool beside it
instead of changing `rows.ts`. It reproduces MERGE15's Gunpowder read (L3 13.8/15.0% there; 15.0/12.5% on drop 1 and
3.8/6.3% on live here, same seeds and set-up).

- 40 seeds a side, both decks, live and drop 1: 23,040 matches, 0 crashed, bots from `src/ai`.
- **Not readable, not played and not counted (20 levels):** L1 and L2 of the Stone region (onboarding, a scripted
  start), every L6 and L7 with a modifier (the job has no `modifiers`: gold_rush, power_hour, heavy_metal,
  glass_armies, fast_forward, sudden_siege) and every L10 (boss base: +50% base HP and an extra turret, no `sideMods`
  in a job). Star goals do not change the win and are ignored.
- What the stand-in never models on any level: the player's choices (it is the Balanced script on the baseline plan
  with the age's raider; the starter deck is the same script with the starter Commons), a player's card levels above
  the level's bot level, and the bot's forts. Treat every number as the stand-in's, not a person's.
- Levels with the same General, tier, window and bot level play the same jobs and read the same to the decimal
  (for example Stone L4 and S1, L5 and L8); that is the seed, not a fault.

## The map (win %, the new player's side)

| level | role | format | General (tier) | bot (player) | live stand-in | live starter | drop 1 stand-in | drop 1 starter | note |
|---|---|---|---|---|---|---|---|---|---|
| stone.l01 | intro | w1.stone | grogg (0) | 1 (1) | - | - | - | - | not readable: onboarding (a scripted start) |
| stone.l02 | practice | w1.stone | pip (0) | 1 (1) | - | - | - | - | not readable: onboarding (a scripted start) |
| stone.l03 | mix | w1.stone | pip (0) | 1 (1) | 95.0 | 100.0 | 98.8 | 98.8 |  |
| stone.l04 | feature | w1.stone | kettle (0) | 1 (1) | 41.3 | 51.3 | 53.8 | 75.0 |  |
| stone.l05 | lieutenant | w1.stone | kettle (1) | 1 (1) | 15.0 | 17.5 | 26.3 | 28.8 |  |
| stone.l06 | relief | w1.stone | pip (0) | 1 (1) | - | - | - | - | not readable: modifier gold_rush |
| stone.l07 | ramp | w1.stone | moss (0) | 1 (1) | 38.8 | 45.0 | 44.4 | 28.8 |  |
| stone.l08 | puzzle | w1.stone | kettle (1) | 1 (1) | 15.0 | 17.5 | 26.3 | 28.8 |  |
| stone.l09 | spike | w1.stone | moss (1) | 1 (1) | 17.5 | 15.6 | 10.6 | 15.0 |  |
| stone.l10 | boss | w1.stone | pip (2) | 2 (2) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| stone.s1 | side | w1.stone | kettle (0) | 1 (1) | 41.3 | 51.3 | 53.8 | 75.0 |  |
| stone.s2 | side | w1.stone | moss (1) | 1 (1) | 17.5 | 15.6 | 10.6 | 15.0 |  |
| bronze.l01 | intro | w1.bronze | pip (0) | 2 (2) | 97.5 | 97.5 | 99.4 | 96.3 |  |
| bronze.l02 | practice | w2.stone | kettle (1) | 2 (2) | 63.8 | 77.5 | 63.8 | 78.8 |  |
| bronze.l03 | mix | w2.stone | moss (1) | 1 (2) | 58.1 | 53.8 | 59.4 | 53.8 |  |
| bronze.l04 | feature | w2.stone | pip (1) | 2 (2) | 93.8 | 91.3 | 97.5 | 93.8 |  |
| bronze.l05 | lieutenant | w2.stone | ledger (2) | 1 (2) | 79.4 | 80.0 | 85.0 | 88.8 |  |
| bronze.l06 | relief | w1.bronze | pip (0) | 2 (2) | - | - | - | - | not readable: modifier power_hour |
| bronze.l07 | ramp | w2.stone | moss (1) | 2 (2) | 58.1 | 53.8 | 42.5 | 33.1 |  |
| bronze.l08 | puzzle | w2.stone | ledger (2) | 2 (2) | 79.4 | 80.0 | 63.8 | 68.1 |  |
| bronze.l09 | spike | w2.stone | kettle (2) | 2 (2) | 58.8 | 70.6 | 47.5 | 63.8 |  |
| bronze.l10 | boss | w2.stone | kettle (3) | 3 (3) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| bronze.s1 | side | w2.stone | tempest (1) | 2 (2) | 93.8 | 93.8 | 96.3 | 97.5 |  |
| bronze.s2 | side | w2.stone | moss (2) | 2 (2) | 38.8 | 38.1 | 28.8 | 26.9 |  |
| medieval.l01 | intro | w1.medieval | kettle (1) | 3 (3) | 40.0 | 58.8 | 46.3 | 53.8 |  |
| medieval.l02 | practice | w2.bronze | ledger (2) | 2 (3) | 80.0 | 83.8 | 92.5 | 83.8 |  |
| medieval.l03 | mix | w2.bronze | moss (2) | 3 (3) | 57.5 | 38.8 | 45.6 | 47.5 |  |
| medieval.l04 | feature | w2.bronze | kettle (2) | 3 (3) | 93.8 | 93.8 | 95.0 | 95.0 |  |
| medieval.l05 | lieutenant | short | boomsworth (3) | 3 (3) | 36.3 | 31.3 | 28.8 | 33.8 |  |
| medieval.l06 | relief | w1.medieval | pip (1) | 3 (3) | - | - | - | - | not readable: modifier heavy_metal |
| medieval.l07 | ramp | w2.bronze | ledger (2) | 3 (3) | - | - | - | - | not readable: modifier gold_rush |
| medieval.l08 | puzzle | w2.bronze | boomsworth (3) | 3 (3) | 45.0 | 44.4 | 47.5 | 53.8 |  |
| medieval.l09 | spike | w2.bronze | kettle (3) | 3 (3) | 81.3 | 71.3 | 71.3 | 73.1 |  |
| medieval.l10 | boss | short | moss (4) | 4 (4) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| medieval.s1 | side | w2.bronze | tempest (2) | 3 (3) | 92.5 | 98.8 | 95.0 | 97.5 |  |
| medieval.s2 | side | w2.bronze | ledger (3) | 3 (3) | 58.8 | 56.3 | 35.0 | 28.1 |  |
| gunpowder.l01 | intro | w1.gunpowder | moss (2) | 4 (4) | 8.1 | 5.6 | 5.0 | 3.8 |  |
| gunpowder.l02 | practice | w2.medieval | ledger (3) | 4 (4) | 58.8 | 58.8 | 48.1 | 58.8 |  |
| gunpowder.l03 | mix | w2.medieval | kettle (3) | 4 (4) | 3.8 | 6.3 | 15.0 | 12.5 |  |
| gunpowder.l04 | feature | w2.medieval | moss (3) | 4 (4) | 6.3 | 7.5 | 3.8 | 2.5 |  |
| gunpowder.l05 | lieutenant | short.bronze | twins (4) | 4 (4) | 51.3 | 48.8 | 45.0 | 48.8 |  |
| gunpowder.l06 | relief | w1.gunpowder | pip (2) | 4 (4) | - | - | - | - | not readable: modifier glass_armies |
| gunpowder.l07 | ramp | w2.medieval | ledger (3) | 4 (4) | - | - | - | - | not readable: modifier fast_forward |
| gunpowder.l08 | puzzle | w2.medieval | twins (4) | 4 (4) | 52.5 | 54.4 | 57.5 | 43.8 |  |
| gunpowder.l09 | spike | w2.medieval | kettle (4) | 4 (4) | 7.5 | 3.8 | 6.3 | 15.0 |  |
| gunpowder.l10 | boss | w4.stone | boomsworth (5) | 5 (5) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| gunpowder.s1 | side | w2.medieval | tempest (3) | 4 (4) | 28.8 | 23.8 | 21.9 | 20.0 |  |
| gunpowder.s2 | side | w2.medieval | moss (4) | 4 (4) | 18.8 | 17.5 | 11.3 | 10.0 |  |
| industrial.l01 | intro | w1.industrial | boomsworth (3) | 5 (5) | 40.0 | 36.3 | 27.5 | 33.8 |  |
| industrial.l02 | practice | w2.gunpowder | ledger (4) | 5 (5) | 76.3 | 72.5 | 38.8 | 39.4 |  |
| industrial.l03 | mix | w2.gunpowder | moss (4) | 5 (5) | 10.0 | 8.1 | 13.8 | 8.8 |  |
| industrial.l04 | feature | w2.gunpowder | kettle (4) | 5 (5) | 41.3 | 48.1 | 41.3 | 35.0 |  |
| industrial.l05 | lieutenant | short.medieval | rook (5) | 5 (5) | 6.3 | 10.0 | 5.0 | 6.9 |  |
| industrial.l06 | relief | w1.industrial | pip (3) | 5 (5) | - | - | - | - | not readable: modifier gold_rush |
| industrial.l07 | ramp | w2.gunpowder | boomsworth (4) | 5 (5) | - | - | - | - | not readable: modifier sudden_siege |
| industrial.l08 | puzzle | w2.gunpowder | rook (5) | 5 (5) | 6.3 | 1.3 | 5.6 | 2.5 |  |
| industrial.l09 | spike | w2.gunpowder | ledger (5) | 5 (5) | 39.4 | 41.9 | 14.4 | 11.3 |  |
| industrial.l10 | boss | w4.bronze | twins (6) | 6 (6) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| industrial.s1 | side | w2.gunpowder | tempest (4) | 5 (5) | 36.3 | 35.0 | 33.1 | 36.3 |  |
| industrial.s2 | side | w2.gunpowder | moss (5) | 5 (5) | 8.8 | 6.3 | 17.5 | 8.8 |  |
| modern.l01 | intro | w1.modern | twins (4) | 6 (6) | 33.8 | 42.5 | 45.0 | 42.5 |  |
| modern.l02 | practice | w2.industrial | boomsworth (5) | 6 (6) | 5.6 | 10.0 | 5.0 | 10.0 |  |
| modern.l03 | mix | w2.industrial | ledger (5) | 6 (6) | 12.5 | 18.8 | 10.0 | 6.3 |  |
| modern.l04 | feature | w2.industrial | moss (5) | 6 (6) | 13.8 | 13.8 | 10.6 | 9.4 |  |
| modern.l05 | lieutenant | short.gunpowder | tempest (6) | 6 (6) | 3.8 | 2.5 | 3.8 | 2.5 |  |
| modern.l06 | relief | w1.modern | kettle (4) | 6 (6) | - | - | - | - | not readable: modifier power_hour |
| modern.l07 | ramp | w2.industrial | twins (5) | 6 (6) | - | - | - | - | not readable: modifier heavy_metal |
| modern.l08 | puzzle | w2.industrial | tempest (6) | 6 (6) | 1.3 | 5.0 | 12.5 | 3.8 |  |
| modern.l09 | spike | w2.industrial | boomsworth (6) | 6 (6) | 11.3 | 13.8 | 12.5 | 7.5 |  |
| modern.l10 | boss | w4.medieval | rook (7) | 7 (7) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| modern.s1 | side | w2.industrial | tempest (5) | 6 (6) | 7.5 | 6.3 | 6.9 | 13.8 |  |
| modern.s2 | side | w2.industrial | ledger (6) | 6 (6) | 13.8 | 13.8 | 1.3 | 10.0 |  |
| future.l01 | intro | w1.future | rook (5) | 7 (7) | 2.5 | 0.0 | 2.5 | 0.0 |  |
| future.l02 | practice | w2.modern | twins (6) | 7 (7) | 3.8 | 0.0 | 1.3 | 2.5 |  |
| future.l03 | mix | w2.modern | boomsworth (6) | 7 (7) | 0.0 | 2.5 | 1.3 | 0.0 |  |
| future.l04 | feature | w2.modern | ledger (6) | 7 (7) | 24.4 | 35.6 | 18.1 | 16.3 |  |
| future.l05 | lieutenant | short.industrial | rook (7) | 7 (7) | 11.3 | 6.3 | 11.3 | 11.3 |  |
| future.l06 | relief | w1.future | kettle (5) | 7 (7) | - | - | - | - | not readable: modifier glass_armies |
| future.l07 | ramp | w2.modern | twins (6) | 7 (7) | - | - | - | - | not readable: modifier fast_forward |
| future.l08 | puzzle | w2.modern | rook (7) | 7 (7) | 2.5 | 6.3 | 3.8 | 5.0 |  |
| future.l09 | spike | w2.modern | boomsworth (7) | 7 (7) | 1.3 | 1.3 | 0.0 | 1.3 |  |
| future.l10 | boss | w4.gunpowder | tempest (8) | 8 (8) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| future.s1 | side | w2.modern | tempest (6) | 7 (7) | 5.0 | 0.0 | 6.9 | 1.3 |  |
| future.s2 | side | w2.modern | rook (7) | 7 (7) | 2.5 | 6.3 | 3.8 | 5.0 |  |
| cosmic.l01 | intro | w1.cosmic | tempest (6) | 8 (8) | 1.3 | 1.3 | 6.3 | 1.3 |  |
| cosmic.l02 | practice | w2.future | rook (7) | 8 (8) | 0.0 | 1.3 | 1.3 | 1.3 |  |
| cosmic.l03 | mix | w2.future | twins (7) | 8 (8) | 2.5 | 0.0 | 0.0 | 0.0 |  |
| cosmic.l04 | feature | w2.future | boomsworth (7) | 8 (8) | 5.0 | 0.0 | 0.0 | 1.3 |  |
| cosmic.l05 | lieutenant | short.modern | tempest (8) | 8 (8) | 2.5 | 2.5 | 0.0 | 1.3 |  |
| cosmic.l06 | relief | w1.cosmic | ledger (6) | 8 (8) | - | - | - | - | not readable: modifier gold_rush |
| cosmic.l07 | ramp | w2.future | rook (7) | 8 (8) | - | - | - | - | not readable: modifier sudden_siege |
| cosmic.l08 | puzzle | w2.future | twins (8) | 8 (8) | 3.1 | 2.5 | 2.5 | 3.8 |  |
| cosmic.l09 | spike | w2.future | tempest (8) | 8 (8) | 0.0 | 0.0 | 0.0 | 1.3 |  |
| cosmic.l10 | boss | w4.industrial | warden (9) | 9 (9) | - | - | - | - | not readable: boss base (+50% base HP, an extra turret) |
| cosmic.s1 | side | w2.future | tempest (7) | 8 (8) | 1.3 | 2.5 | 0.0 | 0.0 |  |
| cosmic.s2 | side | w2.future | moss (8) | 8 (8) | 3.8 | 3.8 | 0.0 | 1.3 |  |

Two things stand out before any wall: **from Gunpowder on, almost every level reads under 20% for both decks**, and
the Future and Cosmic regions read 0-7% except Future L4 (16-36%) (tiers V-IX against the stand-in; those are far past a new player
and the stand-in is not a fair read there). The wall rule below is relative to neighbours, so a region that is low as
a whole shows few walls.

## The walls

Rule (brief): a readable level more than 30 points under the mean of the two nearest readable levels of its region
with the same or a harder role. I used the role's `tierOffset` as its hardness (intro and relief -1; practice, mix,
feature, ramp and side 0; lieutenant, puzzle and spike 1). Also: any level after region 1 won more than 95%.

| Level | General (tier) | Arm | Deck | Win % | Neighbours' mean | Cause (below) |
|---|---|---|---|---|---|---|
| Gunpowder L3 (the brief's suspect) | Kettle (3) | both | both | 3.8-15.0 | 32-60 (not a wall by the rule: L4 beside it is as low) | Kettle's Medieval plan |
| Gunpowder L9 (suspect) | Kettle (4) | live | starter | 3.8 | 35.9 | Kettle's Medieval plan |
| Gunpowder L4 (suspect) | Moss (3) | both | both | 2.5-7.5 | 27-31 (not a wall by the rule: L3 beside it is as low) | Moss's turtle brain |
| Industrial L3 | Moss (4) | live | both | 8.1-10.0 | 58.8-60.3 | Moss's turtle brain |
| Medieval L3 | Moss (2) | live starter, drop 1 both | | 38.8-47.5 | 88.8-93.8 | Moss's turtle brain |
| Bronze L3 | Moss (1) | both | starter | 53.8 | 84.4-86.3 | Moss's turtle brain |
| Bronze L7 | Moss (1) | drop 1 | both | 33.1-42.5 | 74.4-78.4 | Moss's turtle brain |
| Bronze S2 | Moss (2) | both | 3 of 4 reads | 26.9-38.8 | 65.9-75.3 | Moss's turtle brain |
| Gunpowder L1 (intro) | Moss (2) | drop 1 | starter | 3.8 | 35.6 | Moss's turtle brain |
| Medieval S2 | Ledger (3) | drop 1 | starter | 28.1 | 63.4 | not taken apart |
| Medieval L5 (lieutenant) | Boomsworth (3) | drop 1 | stand-in | 28.8 | 59.4 | not taken apart |
| Too easy: Bronze L1, L4, S1; Medieval S1 | Pip, Tempest | | | 96-99 | | reported |

## One cause per wall

Take one thing away at a time, 50 seeds a side on both decks (200 matches a read), live, against Ledger, the
General of the level before (numbers are stand-in / starter):

| Read | Gunpowder L3 (Kettle III) | Gunpowder L9 (Kettle IV) | Gunpowder L4 (Moss III) | Industrial L3 (Moss IV) | Medieval L3 (Moss II) |
|---|---|---|---|---|---|
| as it is | 4.0 / 7.0 | 7.0 / 3.0 | 5.0 / 6.0 | 8.0 / 7.5 | 52.0 / 37.0 |
| Ledger's whole plan | 67.0 / 59.0 | 63.5 / 58.0 | 17.0 / 10.0 | 32.0 / 25.0 | 24.5 / 26.0 |
| Ledger's plan for the first age only | **39.0 / 52.0** (Medieval) | **38.5 / 43.0** (Medieval) | 5.0 / 3.0 | 8.0 / 11.0 | 50.5 / 43.5 |
| Ledger's plan for the second age only | 13.0 / 12.0 | 5.5 / 7.5 | 23.0 / 13.5 | 31.5 / 32.5 | 21.0 / 26.5 |
| Ledger's brain (personality and weights) | 25.0 / 23.5 | 17.0 / 25.5 | **40.0 / 37.0** | 30.5 / 31.0 | **97.0 / 95.0** |
| Ledger's weights only | 5.0 / 6.0 | 6.0 / 1.0 | 3.5 / 7.0 | 8.0 / 7.0 | 51.0 / 39.0 |
| Ledger's personality only (weights kept) | 20.0 / 32.0 | 29.0 / 26.0 | **40.5 / 37.0** | **39.5 / 33.0** | **96.0 / 96.0** |

- **Kettle (Gunpowder L3 and L9): his Medieval plan, and in it one card, the Squire Pair.** Slot by slot against
  Ledger's Medieval plan on L3: only slot 0 moves the level (the Squire Pair out: 42.0 / 47.5); the Battering Ram, the
  Brigand, slot 6 and the turrets each leave it at 3-10%. The General power is the same in both plans (Arrow Storm,
  Royal Decree), so it is not the cause. An empty slot instead of the Squire Pair reads 0.0 / 4.0, so the cause is not
  "one card fewer": Kettle (aggression 90) floods the Medieval age with the two-body 50-gold Squire Pair before the
  stand-in has a line. His weights alone change nothing.
- **Moss (eight walls, Bronze to Industrial): his turtle personality**, not his plan, his turrets or his weights.
  Ledger's personality with Moss's own weights and plan lifts every Moss level read: Medieval L3 to 96%, Gunpowder L4
  to 40%, Industrial L3 to 40%, and Bronze L3, L7 and S2 and Gunpowder L1 to 55-99% (Ledger's brain, 200 matches
  each). Swapping Moss's turrets for Ledger's does not (Gunpowder L4 7.0 / 5.0). The stand-in does not break a held
  line with turrets behind it, and the Balanced script has no "break the hold" move. A person may, so this is the
  stand-in's weakness as much as Moss's. It is still what the map shows a new player.

## Proposals (one per wall), in `tools/signatures/patches/war-path-walls.json`, off

The brief allows the level or the General's plan for that age, never a card and never the AI's rules. Moss's
personality is an AI rule in practice, so his walls get level changes.

| Wall | Change | Stand-in / starter, live | Drop 1 |
|---|---|---|---|
| Gunpowder L3 and L9 | Kettle's Medieval plan: Squire Pair → Flailman (the one Medieval infantry Common not in his plan; Footman is already in slot 6) | L3 3.8 / 6.3 → **58.8 / 62.5**; L9 7.5 / 3.8 → **55.0 / 44.4** | L3 15.0 / 12.5 → 55.0 / 52.5; L9 6.3 / 15.0 → 56.3 / 51.9 |
| Gunpowder L4 | the level's General Moss → Ledger (his tiers 3-6 hold tier III) | 6.3 / 7.5 → **58.8 / 58.8** | 3.8 / 2.5 → 48.1 / 58.8 |
| Industrial L3 | the level's General Moss → Ledger | 10.0 / 8.1 → **76.3 / 72.5** | 13.8 / 8.8 → 38.8 / 39.4 |
| Medieval L3 | bot level 3 → 2 (Moss stays) | 57.5 / 38.8 → **65.0 / 63.1** | 45.6 / 47.5 → 56.9 / 60.6 (still a wall against 92.5 / 95 on the stand-in) |
| Bronze L7 (drop 1) | bot level 2 → 1, as live's L3 | unchanged live (58.1 / 53.8 → 61.9 / 61.9) | 42.5 / 33.1 → **59.4 / 53.8** |
| Gunpowder L1 (intro) | the level's General Moss → Pip (tiers 0-2 hold tier II) | 8.1 / 5.6 → 27.5 / 35.6 | 5.0 / 3.8 → **42.5 / 38.8** |

**Side effects, measured** (the same regions with the whole patch, 40 seeds a side):

- **Kettle's other levels with the Medieval age in their window:** Medieval L9 81.2 / 71.2 → 78.8 / 85.6 (live);
  Medieval L4 93.8 / 93.8 → 97.5 / 97.5, and **Medieval L1 (intro) 40.0 / 58.8 → 97.5 / 96.3**. L1 and L4 then read
  above 95%: the change makes the Medieval intro too easy while it fixes two Gunpowder walls. His levels outside the
  Medieval age do not move (Bronze L2 and L9, Industrial L4: the same jobs).
- **Kettle's Skirmish** (the stand-in against him with his plan, level 7, 50 seeds a side): Short War tier III 22 →
  18, V 11 → 16, VII 3 → 2; Standard War III 7 → 7, V 4 → 2, VII 1 → 0. All within 5 points (100 matches a cell,
  about ±4 points of noise).
- The level changes touch only their level and no Skirmish. Ledger then fields three of Gunpowder's readable levels
  (L2, L4, L7), which a player may notice; the Twins read 51.5 / 55.0 on L4 but their tiers start at V.
- **New walls by the rule after the patch:** Industrial L1 (intro, Boomsworth, 40.0 / 36.2) now sits under L2 and the
  fixed L3 (both ~75); Gunpowder S2 (Moss, 18.8 / 17.5) under the fixed L8 and L9. Both were low before; the patch
  only makes their neighbours readable.
- **Not fixed by any allowed change I tried:** Bronze L3 and S2 (bot level -1 moves them 0-8 points; only another
  General does, and Ledger's brain reads 95-98%, too easy), Medieval S2 and Medieval L5 on drop 1 (not taken apart).

## Not done

- **Step 5, the look as a player** (each wall played once by script at 844x390 with three pictures and the Result's
  tip): not done. The app's dev autopilot is a tier V brain, not the new player, and starting a mid-map level needs a
  seeded save through the map screen. I kept the budget for the map and the causes. It needs a session of its own.
- The causes of Medieval S2 and Medieval L5 (drop 1 only walls), and of the Moss walls beyond "his personality"
  (which of the turtle's moves).
- No release-size run.

## Questions for the lead

1. **Moss:** his turtle personality is the wall on eight levels from Bronze to Industrial, and the stand-in cannot
   break a hold. Is that the design (Moss teaches holding lines and the new player is expected to learn Charge), or
   should the fix be on the turtle (AI-3's or the AI owner's call, outside this brief)? The level changes above are a
   stopgap either way.
2. **Kettle's Flailman:** it fixes Gunpowder L3 and L9 and makes Medieval L1 and L4 too easy (above 95%). Take it and
   retune Medieval L1 (for example its bot level up one), or keep the Squire Pair and move Gunpowder L3 and L9 instead?
3. **The rule misses a region that is low as a whole** (Gunpowder L3 and L4 are not walls by it, since each is the
   other's neighbour). Should a wall also be read against the region before (for example the previous region's
   median)?

**Checks:** typecheck clean; eslint clean on the new files; `tools/test/warPathMap.test.ts` (5 tests) passes; the
whole suite (650 files passed and 1 skipped; 12,400 tests passed and 3 skipped) and `npm run build` pass.

READY FOR REVIEW 32fb85fc
