# WAR-PATH-WALLS: levels that stop a new player on today's map

**Status:** parts 1-3 passed. Part 4 (below, first) reads the last three level changes: none meets its bar, so nothing more changes live. The three levels of part 3 stay live (c9ca88d6). Branch `d3-gates` (the orchestrator's correction to the
brief), started from `main-ipy06f` 8dd2c20c. New files only: the map tool `tools/signatures/warPathMap.ts`, its test
`tools/test/warPathMap.test.ts` and the proposals `tools/signatures/patches/war-path-walls.json` (off: read only by the
tool's `--patch`).

## Part 4 (orchestrator, 2027-01-02): the last reads

40 seeds a side, live and drop 1. The siege-wave script is the judge here, with the stand-in and the starter deck
beside it.

| Change read | Siege wave, live / drop 1 | Stand-in / starter, live; drop 1 | Bar | Taken? |
|---|---|---|---|---|
| Gunpowder L1: Pip at tier II (offset -1) | 40.0 / 45.0 | 27.5 / 35.6; 42.5 / 38.8 | 75-95% | no |
| Gunpowder L1: Pip at tier I (offset -2) | 58.8 / 62.5 | 45.0 / 43.8; 50.0 / 48.8 | 75-95% | no |
| Gunpowder L1: Pip at tier 0 (offset -3, beyond the brief, to see the floor) | 51.3 / 52.5 | 46.3 / 52.5; 53.1 / 50.0 | 75-95% | no |
| Gunpowder L4: Moss's bot level 4 → 3 | 48.8 / 46.3 | | 50-80% | no |
| Industrial L3: Moss's bot level 5 → 4 | 43.8 / 40.6 | | 50-80% | no |
| Today, for comparison: Gunpowder L1 with Moss | 23.8 / 26.3 | 8.1 / 5.6; 5.0 / 3.8 | | |

- **Gunpowder L1 stays Moss's level for now.** Pip more than doubles the script's read (24% → 59-63% at tier I), but
  no tier gets him into 75-95%. Tier 0 reads no better than tier I, because the low-tier bot's deliberate mistakes
  stop helping the player there. So the intro's difficulty is not only Moss. It is also the Gunpowder-only window at
  bot level 4 against a new player's cards. If you want the level eased anyway, Pip at tier I (offset -2) is the best
  reading I have, and I have not put it into the live data.
- **Who stands on the level:** nothing but the level's `general` field names Moss on Gunpowder L1. The portrait, the
  name and the disclosures all come from that field, and no quest, star, string or base skin names the level or her
  on it (`wp.gunpowder.l01` appears nowhere in `src` outside the level table). A General swap would be a one-field
  change.
- **Gunpowder L4 and Industrial L3 stay as they are:** a bot level lower leaves the script at 41-49%, under the 50%
  bar. They stay a notch harder than their roles, with the answer the UI package teaches.
- **The Samurai and merged maps** carry part 3's three level moves, built by the same `buildLevels`. They are not
  measured.
- **Tool fix:** `npm run typecheck`, which checks both configs (plain `tsc` leaves `tools` out), found three faults
  in my tools, and all three are fixed:
  - `warPathMap.ts:158`: the decks record now excludes `tiered`, as at your merge.
  - `siegeWave.ts`: a cost-0 troop's value reads `aiValue`.
  - `siegeWave.ts`: its stance orders are typed as `Command`.

**Checks:** `npm run typecheck` clean (both configs); eslint clean on my files; the map tool's and the siege-wave
tests pass; `npm run build` passes. Only `tools/` changed in this part, so the whole suite was not rerun. It passed
at part 3 (12,480 tests).

## Part 3 (orchestrator, 2027-01-02)

### The three levels, live

Gunpowder L3, Bronze L3 and Bronze L7 sit one tier below their role's offset in the live level data:
`LEVEL_TIER_SHIFT` in `src/content/raw/warPath.ts`, added to the role's offset in `buildLevels`. Pinned by
`src/content/test/warPath.tierShift.test.ts`: exactly these three, at role offset -1. Every other level of the live
table stays at its role offset. The level sheet's tier (`levelTier`) reads II for Gunpowder L3 and 0 for Bronze L3 on
Normal, and III for Gunpowder L3 on Hard. Role, ★★ goal and reward do not change.

- **Maps:** live, drop 1, drop 2, the merged map and the Samurai map all carry the move. Every one of them builds its
  levels with `buildLevels`, and the three ids exist in each.
- **One thing to know on the Samurai map:** Gunpowder L3 plays `w2.shogun` there, where the brief measured Kettle at
  52%. The tier move makes it easier there too. I did not measure it, because my tool plays live and drop 1 only.
- **The part 2 patch file is gone,** since its three entries are now live data.
- **Checks:** the whole suite (653 files passed and 1 skipped; 12,476 tests passed and 3 skipped) and `npm run build`
  pass. No golden changed.

### Does the answer to Moss work? The siege-wave script

`tools/signatures/siegeWave.ts` (tested in `tools/test/siegeWave.test.ts`) plays the Balanced script with one
change. It puts the age's siege troop in the baseline plan's first empty slot and saves for it when picked. An age
without a `siege` troop, the Gunpowder Age, takes its artillery, the Bronze Cannon. The script holds at the flag
until its army is worth 1.5 times the enemy troops in their half and holds a siege troop, then charges until that
wave is gone. It holds while enemies stand in its own half.

- Its own stance rule replaces the script's. Training, research, turrets, evolving and powers stay the Balanced
  script's.
- Set-up: the level's General at the Normal tier, the player's cards at the live bot level, 40 seeds a side, live and
  drop 1.
- I took the two controls from outside Moss's levels: Gunpowder L2 (Ledger) and Industrial L4 (Kettle).

| Level | Band | Siege wave, live / drop 1 | Stand-in, live / drop 1 | Charges a match (live) | Matches with no charge (live, of 80) |
|---|---|---|---|---|---|
| Medieval L3 (Moss II, mix) | 65-80 | **68.8 / 76.3** | 57.5 / 45.6 | 1.25 | 16 |
| Gunpowder S2 (Moss IV, side) | none | **60.0 / 56.9** | 18.8 / 11.2 | 1.10 | 25 |
| Gunpowder L4 (Moss III, feature) | 60-75 | 36.3 / 35.0 | 6.2 / 3.8 | 0.75 | 44 |
| Industrial L3 (Moss IV, mix) | 65-80 | 35.6 / 40.0 | 10.0 / 13.8 | 2.13 | 22 |
| Gunpowder L1 (Moss II, intro) | 85-95 | **23.8 / 26.3** | 8.1 / 5.0 | 0.57 | 44 |
| Control: Gunpowder L2 (Ledger III, practice) | 65-80 | 65.6 / 73.8 | 58.8 / 48.1 | 1.81 | 9 |
| Control: Industrial L4 (Kettle IV, feature) | 60-75 | 61.3 / 62.5 | 41.2 / 41.2 | 3.14 | 2 |

- **The answer works against Moss, and more than against the others.** On the controls the script gains 7-26 points
  over the stand-in; on Moss's levels 11-46.
- **Medieval L3 is in its band** with the script, and Gunpowder S2 reads about 60%. Both levels stay, and teaching
  the move is the change they need.
- **Gunpowder L4 and Industrial L3 land between the two cases** the brief names: 35-40%, over 30% but more than 10
  points under the band. The answer is right, but the levels stay harder than their role. In 44 of 80 matches on
  Gunpowder L4 the wave never reaches the 1.5× edge: Moss keeps a big army in her half.
- **Gunpowder L1 stays under 30%.** It plays the Gunpowder Age alone, which has no siege troop, so the script brings
  artillery. That is the player's situation too: on that level there is nothing to charge with.

**What the script did that the stand-in did not**, as a player would read it: *it kept its army at the flag until
it was bigger than hers and had a siege troop in it, then sent everything at once instead of troop by troop.*

**Gunpowder L1, what else I tried** (the "one more script" and her turrets):

- **A lower edge:** the same script charging at 1.0× reads worse (13.1% live; Gunpowder L4 30.0%, Industrial L3
  38.8%).
- **Her turrets are not the cause.** With one turret card in her Gunpowder plan she still wins: the script reads 23.8%
  and the stand-in 8.1 / 5.6. With no turret card at all the script reads 32.5% and the stand-in 5.0 / 9.4. So a
  change to her turrets' count or timing on the level would not fix it.
- **Level-side, with the script:** tier offset -1 → -2 reads 38.1% live and 44.4% on drop 1 (stand-in 16.3 /
  12.5). Bot level 4 → 3 reads 38.8% and 40.6% (stand-in 16.9 / 13.1). Both stay far under an intro's band.
- **Nothing I tried beats her on Gunpowder L1 at an intro's rate.** From part 1, another General does: Pip reads
  42.5 / 38.8 for the stand-in on drop 1, and Ledger's brain 55 / 57. An intro that teaches the new age with the
  General who holds a line, in the one window without a siege troop, is the mismatch.

**My proposal for Gunpowder L1, for the lead:** give the intro a General whose level does not need the siege answer.
Moss's line then comes first on Gunpowder L4, where a siege troop exists in the window (Medieval). This is a level
change, not her personality. It is not in the live data. Part 2 ruled against General swaps that copy L2, and Pip
on L1 does not copy any level.

**For the UI package** (the brief's teaching route): the level sheet could show Moss's own line, which is already in
the strings ("Early turrets, holds the line, pushes in Overdrive."), and the Result could give a loss tip for a held
line in the sentence above.

**Checks:** typecheck clean; eslint clean on my files; `tools/test/siegeWave.test.ts` (4 tests) and the map tool's
tests pass; the whole suite (654 files passed and 1 skipped; 12,480 tests passed and 3 skipped) and `npm run build` pass.

## Part 2 (orchestrator, 2027-01-02): the map with the tier-matched player bot

**The instrument.** A18.7.2's player: the Balanced General (`echo`) at the level's own Normal tier with the baseline
plan, both sides' cards at the level's bot level (`--players tiered`), live and drop 1, 40 seeds a side on the same
seeds: 11,520 matches, 0 crashed. A wall is more than 10 points under the role's band, too easy more than 10 over it
(`bandMiss`). Side nodes have no band in A18.7.2 and are shown without a verdict.

**What the instrument can and cannot show, first.** With both sides at the same tier the role's `tierOffset` moves
the player with the General, so only the plans and the personalities decide. On a near mirror the bands above about
55% cannot be met by construction: the intros read 26-85% (band 85-95) and only Industrial L1 reaches its band; Pip's Stone L3 (mix) reads 44-49% and his Bronze L1 intro 43-49%. At
tiers 0-2 the Balanced General is a weaker player than the stand-in (Bronze L1: 48.8% against the stand-in's 97.5%);
from tier 4 up it is a stronger one. So I also played it at the **region's** base tier, where the offset moves the
General alone (`--tiered-at region`, 11,520 more matches). By the reading at the level's tier, 57 of the 112 banded level
reads (both arms) miss their band by more than 10 points (49 under, 8 over); at the region's tier 64 miss (59 under, 5 over).
Either way most of the map misses, so a band miss with this player is not yet specific to a level. I report both
readings and judge by the one the brief names (the level's tier).

In the table, **u** marks a level more than 10 points under its band and **o** more than 10 points over it:

| level | role | band | General (tier; region) | live: tiered at level / at region | drop 1: tiered at level / at region | stand-in / starter, live | stand-in / starter, drop 1 |
|---|---|---|---|---|---|---|---|
| stone.l03 | mix | 65-80 | pip (0; 0) | 43.8 **u** / 43.8 **u** | 48.8 **u** / 48.8 **u** | 95.0 / 100.0 | 98.8 / 98.8 |
| stone.l04 | feature | 60-75 | kettle (0; 0) | 24.4 **u** / 24.4 **u** | 40.0 **u** / 40.0 **u** | 41.2 / 51.2 | 53.8 / 75.0 |
| stone.l05 | lieutenant | 40-55 | kettle (1; 0) | 18.8 **u** / 5.0 **u** | 36.9 / 11.2 **u** | 15.0 / 17.5 | 26.2 / 28.8 |
| stone.l07 | ramp | 60-75 | moss (0; 0) | 18.1 **u** / 18.1 **u** | 20.0 **u** / 20.0 **u** | 38.8 / 45.0 | 44.4 / 28.8 |
| stone.l08 | puzzle | 50-65 | kettle (1; 0) | 18.8 **u** / 5.0 **u** | 36.9 **u** / 11.2 **u** | 15.0 / 17.5 | 26.2 / 28.8 |
| stone.l09 | spike | 35-50 | moss (1; 0) | 9.4 **u** / 5.0 **u** | 6.2 **u** / 3.8 **u** | 17.5 / 15.6 | 10.6 / 15.0 |
| stone.s1 | side | - | kettle (0; 0) | 24.4 / 24.4 | 40.0 / 40.0 | 41.2 / 51.2 | 53.8 / 75.0 |
| stone.s2 | side | - | moss (1; 0) | 9.4 / 5.0 | 6.2 / 3.8 | 17.5 / 15.6 | 10.6 / 15.0 |
| bronze.l01 | intro | 85-95 | pip (0; 1) | 48.8 **u** / 70.0 **u** | 42.5 **u** / 67.5 **u** | 97.5 / 97.5 | 99.4 / 96.2 |
| bronze.l02 | practice | 65-80 | kettle (1; 1) | 58.8 / 58.8 | 61.2 / 61.2 | 63.8 / 77.5 | 63.8 / 78.8 |
| bronze.l03 | mix | 65-80 | moss (1; 1) | 23.8 **u** / 23.8 **u** | 20.0 **u** / 20.0 **u** | 58.1 / 53.8 | 59.4 / 53.8 |
| bronze.l04 | feature | 60-75 | pip (1; 1) | 57.5 / 57.5 | 48.1 **u** / 48.1 **u** | 93.8 / 91.2 | 97.5 / 93.8 |
| bronze.l05 | lieutenant | 40-55 | ledger (2; 1) | 20.0 **u** / 18.8 **u** | 31.2 / 21.2 **u** | 79.4 / 80.0 | 85.0 / 88.8 |
| bronze.l07 | ramp | 60-75 | moss (1; 1) | 23.8 **u** / 23.8 **u** | 17.5 **u** / 17.5 **u** | 58.1 / 53.8 | 42.5 / 33.1 |
| bronze.l08 | puzzle | 50-65 | ledger (2; 1) | 20.0 **u** / 18.8 **u** | 25.0 **u** / 28.8 **u** | 79.4 / 80.0 | 63.8 / 68.1 |
| bronze.l09 | spike | 35-50 | kettle (2; 1) | 33.8 / 36.9 | 37.5 / 38.1 | 58.8 / 70.6 | 47.5 / 63.8 |
| bronze.s1 | side | - | tempest (1; 1) | 26.9 / 26.9 | 27.5 / 27.5 | 93.8 / 93.8 | 96.2 / 97.5 |
| bronze.s2 | side | - | moss (2; 1) | 26.2 / 17.5 | 13.8 / 7.5 | 38.8 / 38.1 | 28.8 / 26.9 |
| medieval.l01 | intro | 85-95 | kettle (1; 2) | 61.2 **u** / 52.5 **u** | 56.2 **u** / 37.5 **u** | 40.0 / 58.8 | 46.2 / 53.8 |
| medieval.l02 | practice | 65-80 | ledger (2; 2) | 36.2 **u** / 36.2 **u** | 23.1 **u** / 23.1 **u** | 80.0 / 83.8 | 92.5 / 83.8 |
| medieval.l03 | mix | 65-80 | moss (2; 2) | 76.2 / 76.2 | 70.0 / 70.0 | 57.5 / 38.8 | 45.6 / 47.5 |
| medieval.l04 | feature | 60-75 | kettle (2; 2) | 45.0 **u** / 45.0 **u** | 52.5 / 52.5 | 93.8 / 93.8 | 95.0 / 95.0 |
| medieval.l05 | lieutenant | 40-55 | boomsworth (3; 2) | 46.2 / 7.5 **u** | 46.2 / 10.0 **u** | 36.2 / 31.2 | 28.8 / 33.8 |
| medieval.l08 | puzzle | 50-65 | boomsworth (3; 2) | 61.2 / 15.0 **u** | 73.8 / 28.8 **u** | 45.0 / 44.4 | 47.5 / 53.8 |
| medieval.l09 | spike | 35-50 | kettle (3; 2) | 40.0 / 20.0 **u** | 48.8 / 20.0 **u** | 81.2 / 71.2 | 71.2 / 73.1 |
| medieval.s1 | side | - | tempest (2; 2) | 27.5 / 27.5 | 38.8 / 38.8 | 92.5 / 98.8 | 95.0 / 97.5 |
| medieval.s2 | side | - | ledger (3; 2) | 83.8 / 13.8 | 45.0 / 15.0 | 58.8 / 56.2 | 35.0 / 28.1 |
| gunpowder.l01 | intro | 85-95 | moss (2; 3) | 36.2 **u** / 45.6 **u** | 36.2 **u** / 38.8 **u** | 8.1 / 5.6 | 5.0 / 3.8 |
| gunpowder.l02 | practice | 65-80 | ledger (3; 3) | 68.8 / 68.8 | 66.2 / 66.2 | 58.8 / 58.8 | 48.1 / 58.8 |
| gunpowder.l03 | mix | 65-80 | kettle (3; 3) | 43.8 **u** / 43.8 **u** | 36.2 **u** / 36.2 **u** | 3.8 / 6.2 | 15.0 / 12.5 |
| gunpowder.l04 | feature | 60-75 | moss (3; 3) | 31.9 **u** / 31.9 **u** | 36.2 **u** / 36.2 **u** | 6.2 / 7.5 | 3.8 / 2.5 |
| gunpowder.l05 | lieutenant | 40-55 | twins (4; 3) | 71.2 **o** / 55.6 | 53.8 / 47.5 | 51.2 / 48.8 | 45.0 / 48.8 |
| gunpowder.l08 | puzzle | 50-65 | twins (4; 3) | 59.4 / 48.8 | 46.9 / 57.5 | 52.5 / 54.4 | 57.5 / 43.8 |
| gunpowder.l09 | spike | 35-50 | kettle (4; 3) | 48.8 / 37.5 | 41.2 / 53.8 | 7.5 / 3.8 | 6.2 / 15.0 |
| gunpowder.s1 | side | - | tempest (3; 3) | 33.1 / 33.1 | 25.0 / 25.0 | 28.8 / 23.8 | 21.9 / 20.0 |
| gunpowder.s2 | side | - | moss (4; 3) | 38.8 / 27.5 | 50.0 / 28.8 | 18.8 / 17.5 | 11.2 / 10.0 |
| industrial.l01 | intro | 85-95 | boomsworth (3; 4) | 84.4 / 91.9 | 85.0 / 90.6 | 40.0 / 36.2 | 27.5 / 33.8 |
| industrial.l02 | practice | 65-80 | ledger (4; 4) | 38.8 **u** / 38.8 **u** | 56.9 / 56.9 | 76.2 / 72.5 | 38.8 / 39.4 |
| industrial.l03 | mix | 65-80 | moss (4; 4) | 34.4 **u** / 34.4 **u** | 51.2 **u** / 51.2 **u** | 10.0 / 8.1 | 13.8 / 8.8 |
| industrial.l04 | feature | 60-75 | kettle (4; 4) | 24.4 **u** / 24.4 **u** | 20.0 **u** / 20.0 **u** | 41.2 / 48.1 | 41.2 / 35.0 |
| industrial.l05 | lieutenant | 40-55 | rook (5; 4) | 37.5 / 27.5 **u** | 42.5 / 31.2 | 6.2 / 10.0 | 5.0 / 6.9 |
| industrial.l08 | puzzle | 50-65 | rook (5; 4) | 48.8 / 33.1 **u** | 44.4 / 33.8 **u** | 6.2 / 1.2 | 5.6 / 2.5 |
| industrial.l09 | spike | 35-50 | ledger (5; 4) | 67.5 **o** / 29.4 | 67.5 **o** / 47.5 | 39.4 / 41.9 | 14.4 / 11.2 |
| industrial.s1 | side | - | tempest (4; 4) | 49.4 / 49.4 | 65.6 / 65.6 | 36.2 / 35.0 | 33.1 / 36.2 |
| industrial.s2 | side | - | moss (5; 4) | 69.4 / 31.2 | 74.4 / 60.0 | 8.8 / 6.2 | 17.5 / 8.8 |
| modern.l01 | intro | 85-95 | twins (4; 5) | 66.9 **u** / 63.8 **u** | 66.9 **u** / 67.5 **u** | 33.8 / 42.5 | 45.0 / 42.5 |
| modern.l02 | practice | 65-80 | boomsworth (5; 5) | 83.1 / 83.1 | 83.1 / 83.1 | 5.6 / 10.0 | 5.0 / 10.0 |
| modern.l03 | mix | 65-80 | ledger (5; 5) | 70.6 / 70.6 | 82.5 / 82.5 | 12.5 / 18.8 | 10.0 / 6.2 |
| modern.l04 | feature | 60-75 | moss (5; 5) | 58.1 / 58.1 | 60.6 / 60.6 | 13.8 / 13.8 | 10.6 / 9.4 |
| modern.l05 | lieutenant | 40-55 | tempest (6; 5) | 33.8 / 45.0 | 31.9 / 47.5 | 3.8 / 2.5 | 3.8 / 2.5 |
| modern.l08 | puzzle | 50-65 | tempest (6; 5) | 43.8 / 58.1 | 37.5 **u** / 57.5 | 1.2 / 5.0 | 12.5 / 3.8 |
| modern.l09 | spike | 35-50 | boomsworth (6; 5) | 63.8 **o** / 86.2 **o** | 55.6 / 78.8 **o** | 11.2 / 13.8 | 12.5 / 7.5 |
| modern.s1 | side | - | tempest (5; 5) | 65.0 / 65.0 | 63.1 / 63.1 | 7.5 / 6.2 | 6.9 / 13.8 |
| modern.s2 | side | - | ledger (6; 5) | 63.8 / 66.9 | 60.6 / 62.5 | 13.8 / 13.8 | 1.2 / 10.0 |
| future.l01 | intro | 85-95 | rook (5; 6) | 30.6 **u** / 43.8 **u** | 26.2 **u** / 50.0 **u** | 2.5 / 0.0 | 2.5 / 0.0 |
| future.l02 | practice | 65-80 | twins (6; 6) | 55.6 / 55.6 | 69.4 / 69.4 | 3.8 / 0.0 | 1.2 / 2.5 |
| future.l03 | mix | 65-80 | boomsworth (6; 6) | 40.6 **u** / 40.6 **u** | 51.2 **u** / 51.2 **u** | 0.0 / 2.5 | 1.2 / 0.0 |
| future.l04 | feature | 60-75 | ledger (6; 6) | 62.5 / 62.5 | 60.0 / 60.0 | 24.4 / 35.6 | 18.1 / 16.2 |
| future.l05 | lieutenant | 40-55 | rook (7; 6) | 60.0 / 53.8 | 71.2 **o** / 52.5 | 11.2 / 6.2 | 11.2 / 11.2 |
| future.l08 | puzzle | 50-65 | rook (7; 6) | 54.4 / 43.8 | 51.2 / 41.9 | 2.5 / 6.2 | 3.8 / 5.0 |
| future.l09 | spike | 35-50 | boomsworth (7; 6) | 47.5 / 45.6 | 47.5 / 43.8 | 1.2 / 1.2 | 0.0 / 1.2 |
| future.s1 | side | - | tempest (6; 6) | 70.0 / 70.0 | 58.1 / 58.1 | 5.0 / 0.0 | 6.9 / 1.2 |
| future.s2 | side | - | rook (7; 6) | 54.4 / 43.8 | 51.2 / 41.9 | 2.5 / 6.2 | 3.8 / 5.0 |
| cosmic.l01 | intro | 85-95 | tempest (6; 7) | 66.9 **u** / 80.6 | 78.1 / 69.4 **u** | 1.2 / 1.2 | 6.2 / 1.2 |
| cosmic.l02 | practice | 65-80 | rook (7; 7) | 46.2 **u** / 46.2 **u** | 38.8 **u** / 38.8 **u** | 0.0 / 1.2 | 1.2 / 1.2 |
| cosmic.l03 | mix | 65-80 | twins (7; 7) | 47.5 **u** / 47.5 **u** | 46.9 **u** / 46.9 **u** | 2.5 / 0.0 | 0.0 / 0.0 |
| cosmic.l04 | feature | 60-75 | boomsworth (7; 7) | 75.6 / 75.6 | 74.4 / 74.4 | 5.0 / 0.0 | 0.0 / 1.2 |
| cosmic.l05 | lieutenant | 40-55 | tempest (8; 7) | 53.8 / 61.2 | 71.2 **o** / 75.0 **o** | 2.5 / 2.5 | 0.0 / 1.2 |
| cosmic.l08 | puzzle | 50-65 | twins (8; 7) | 54.4 / 68.8 | 45.6 / 61.9 | 3.1 / 2.5 | 2.5 / 3.8 |
| cosmic.l09 | spike | 35-50 | tempest (8; 7) | 63.1 **o** / 74.4 **o** | 67.5 **o** / 80.0 **o** | 0.0 / 0.0 | 0.0 / 1.2 |
| cosmic.s1 | side | - | tempest (7; 7) | 72.5 / 72.5 | 58.8 / 58.8 | 1.2 / 2.5 | 0.0 / 0.0 |
| cosmic.s2 | side | - | moss (8; 7) | 63.8 / 78.8 | 68.8 / 82.5 | 3.8 / 3.8 | 0.0 / 1.2 |

### The Moss and Kettle levels in both readings

I wrote "eight Moss walls" in part 1, but its table listed seven. Gunpowder S2 is the eighth here.

| Level | Band | Stand-in / starter, live; drop 1 | Tier-matched, live / drop 1 | Verdict |
|---|---|---|---|---|
| Bronze L3 (Moss, mix) | 65-80 | 58.1 / 53.8; 59.4 / 53.8 | 23.8 / 20.0 | low with both: a wall |
| Bronze L7 (Moss, ramp) | 60-75 | 58.1 / 53.8; 42.5 / 33.1 | 23.8 / 17.5 | low with both: a wall |
| Bronze S2 (Moss, side) | none | 38.8 / 38.1; 28.8 / 26.9 | 26.2 / 13.8 | low with both (no band) |
| Medieval L3 (Moss, mix) | 65-80 | 57.5 / 38.8; 45.6 / 47.5 | **76.2 / 70.0**, in band | low with the stand-in only: it asks for a move |
| Gunpowder L1 (Moss, intro) | 85-95 | 8.1 / 5.6; 5.0 / 3.8 | 36.2 / 36.2 | low with both: a wall |
| Gunpowder L4 (Moss, feature) | 60-75 | 6.2 / 7.5; 3.8 / 2.5 | 31.9 / 36.2 | low with both: a wall |
| Gunpowder S2 (Moss, side) | none | 18.8 / 17.5; 11.2 / 10.0 | 38.8 / 50.0 | low with the stand-in, middling with the bot (no band) |
| Industrial L3 (Moss, mix) | 65-80 | 10.0 / 8.1; 13.8 / 8.8 | 34.4 / 51.2 | low with both: a wall |
| Gunpowder L3 (Kettle, mix) | 65-80 | 3.8 / 6.2; 15.0 / 12.5 | 43.8 / 36.2 | low with both: a wall |
| Gunpowder L9 (Kettle, spike) | 35-50 | 7.5 / 3.8; 6.2 / 15.0 | **48.8 / 41.2**, in band | low with the stand-in only: it asks for a move |

**What the tips say today on these levels.** The level sheet shows Moss's or Kettle's name, portrait and tier, "plays
by the same rules as you", the goals and the reward. Its tip row appears only when a level `teaches` something: of
these ten, only Bronze L3 has one ("Troops research now has rank II."), and the two side nodes show "Optional. It
never blocks your path." No line on any of them says how to beat a held line or a Medieval infantry rush. Moss's
signature text ("Early turrets, holds the line, pushes in Overdrive.") is in the strings, but the level sheet does not
show it. The Result's loss tip (`trickle.ts lossTip`) has four causes: the Siege rope, their Last Stand, the wave tip
and the missing Anti-heavy. None names a held line or Charge. So on Medieval L3 and Gunpowder L9 the game does not
teach the move the level asks for.

### Proposals again (the lead's rulings: Moss's turtle is the design; leave Kettle's plan alone)

Kettle's Medieval plan change is withdrawn: Gunpowder L3 is a wall with both players, so the level moves instead,
and Gunpowder L9 is in band with the tier-matched bot. Level changes only, 40 seeds a side, in the patch (off):

| Wall | Change | Stand-in / starter | Tier-matched | Note |
|---|---|---|---|---|
| Gunpowder L3 (Kettle) | tier offset 0 → -1 (Kettle at tier II) | live 3.8 / 6.2 → 47.5 / 53.8; drop 1 15.0 / 12.5 → 58.8 / 58.8 | live 43.8 → 51.3; drop 1 36.2 → 40.0 (still under 55) | his plan untouched. His bot level -1 does less (drop 1: 15.0 / 21.3, tier-matched 41.3) |
| Bronze L3 (Moss) | tier offset 0 → -1 (Moss at tier 0) | live 58.1 / 53.8 → 76.3 / 75.6; drop 1 → 76.9 / 75.0 | live 23.8 → 33.1; drop 1 20.0 → 25.6 (still under) | the stand-in lands in band; the tier 0-1 bot does not (it reads 48% on Pip's intro too) |
| Bronze L7 (Moss) | tier offset 0 → -1 | live 58.1 / 53.8 → 76.3 / 75.6; drop 1 42.5 / 33.1 → 76.9 / 63.8 | live 23.8 → 33.1; drop 1 17.5 → 28.8 (still under) | as Bronze L3 |

**No level-only change I tried closes the other Moss walls** (drop 1, stand-in / starter, tier-matched):

- Gunpowder L4, bot level -1: 13.8 / 13.1, 32.5. Tier -1: 11.3 / 15.0, 32.5.
- Industrial L3, bot level -1: 22.5 / 38.1, 54.4.
- Gunpowder L1, bot level -1: 12.5 / 16.3, 37.5.

Moss holds her line at any tier. Only another General closes these walls. Ledger on Gunpowder L3 or L4 reads 48.1 / 58.8 and 66.3 on drop 1, and Ledger on Industrial L3 reads 38.8 / 39.4 and 56.9. But each of those is the same match as the region's L2 to the decimal: the same General, window, tier and bot level. So I do not propose them. Pip on Gunpowder L1 reads 42.5 / 38.8 and 40.0, which is still under an intro's band.

Since the lead rules that Charge with a siege troop is the answer to Moss, I read these four as levels that ask for a move neither player makes:

- Gunpowder L1
- Gunpowder L4
- Industrial L3
- Medieval L3

The change they need is a line that teaches the move: the level's tip (`teaches`) and a Result tip for a lost push
into a held line. That is content and UI copy outside my paths, so it is proposed, not written.

**Part 1's other proposals are withdrawn** with Kettle's plan change: Ledger on Gunpowder L4 and Industrial L3 (each
a copy of L2), Pip on Gunpowder L1 (still under band), and the bot-level moves on Medieval L3 (in band with the
tier-matched bot already) and Bronze L7 (the tier move above replaces it).

**Questions for the lead (part 2):**

1. **The instrument against the bands.** The tier-matched player misses 57 of 112 banded reads at the level's tier
   and 64 at the region's tier. No intro but Industrial L1 reaches 85-95%, because the player matches the General's
   tier. Should A18.7.2's bands be re-based on this player, or should the player be read at a fixed tier (for example
   the region's base tier plus one)? Until that is settled, a band miss says little about one level.
2. **The teaching line for the four Moss move levels and Gunpowder L9:** who writes the level tip (`teaches`) and a
   Result tip for a lost push into a held line? It is content and UI copy, outside this brief.

**Checks:** typecheck clean; eslint clean on my files; `tools/test/warPathMap.test.ts` (7 tests) passes; the whole
suite (652 files passed and 1 skipped; 12,469 tests passed and 3 skipped) and `npm run build` pass.

## Part 1: the stand-in map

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

## Proposals (one per wall), part 1 (superseded by part 2; the patch file now holds part 2's)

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

## Questions for the lead (part 1; ruled in part 2's brief: Moss is the design, Kettle's plan stays, the band is absolute)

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


READY FOR REVIEW 96a8bb27
