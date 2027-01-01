# Drop 2 play review (PLAN-2 step 4c, play) and the War Path check (step 4b)

Reviewer: cloud builder DROP2-PLAY-REVIEW, branch `drop2-play-review` from `main-ipy06f` f3e0b07c. Drop 2 content
`401860da`, drop 1 content `d4973043` (the reference). Read-only: no `src/**` or `tools/sim-cli.ts` change. The
numbers and tables behind this review are in `docs/reports/cloud-drop2-4b.md`; the outputs and scripts are in
`docs/signatures/reports/drop2-review-play/`.

## Verdict

**No S1. One S2 (the War Path levels against Ledger's Industrial plan), one S2 for the teaching node (the Square on
`wp.gunpowder.l02` cannot teach), five S3.** Drop 2 is fun and fair in real play against tiers III-VII, the
Gunpowder and Industrial troops read at 844 × 390 and, smaller, at 1280 × 720, and no drop-2 troop dominates. Two of
them are near-useless in bot hands: the bots almost never field the Steam Driller or the Steam Tractor, so Focus and
the stagger are rare sights. Both S2 have a data-only fix outside this package's scope (a War Path bot level; the
teaching node on another level).

## What was played

- **12 real battles** on `?dev=1&sig=2&game=1` (dev server), the dev autopilot (the Balanced brain at tier V) as the
  player with four drop-2 decks and the starter tray, against Kettle, Ledger, Rook, Twins, Boomsworth and Moss at
  tiers III-VII, in Short War (`short`, `short.medieval`) and Standard War. Each battle ran to its end at 844 × 390
  with a frame at every first drop-2 tell of each side and every 80 s; three again at 1280 × 720, two in Lite and
  two in Reduce motion. Results: 4 won (tiers III-IV), 8 lost (tiers V-VII), none shorter than 5 minutes except the
  Standard War against the Twins at tier VII (lost in the Bronze Age at 297 s).
- **The 18-cell matrix** for War Cry (Grand Marshal), Shield Wall and its glance (Iron Mantlets) and the Steam
  Tractor's stagger: dev and production (owner preview) builds × 667 × 375, 844 × 390 and 1280 × 720 × normal, Lite
  and Reduce motion, at device scale 2 on Playwright's clock. Every beat landed on the same tick in every cell:
  War Cry 1399 (at 721 lu), Shield Wall 316 (950 lu), the first glance 323, the first spoiled swing 899 (684 lu),
  the same ticks as DROP2-STEP4's scan on daea4ebe.
- **Headless event scans** on drop 2 with the real sim and AI (`tools/eventScan.ts`): every Gunpowder and Industrial
  War Path level at Normal, both decks, 30 seeds × 2 sides (2,400 matches); `wp.gunpowder.l02` at 100 seeds × 2
  (400); the bots' own use of each drop-2 mechanic at tiers III, V and VII against tier V, with a control
  (1,080).
- **4b:** the 20 Gunpowder and Industrial levels, drop 2 against drop 1, both decks, 200 seeds × 2 sides: 32,000
  matches, none crashed; then the bot-level lever and six card diagnoses on the two levels out.

## Findings

### S2-1: Ledger's Industrial levels got 17-30 points easier (4b)

`wp.industrial.l02` (Ledger, tier 4, `w2.gunpowder`) is **+16.5 [10.2, 22.8]** on the stand-in and **+16.8
[10.4, 23.1]** on the starter deck; `wp.industrial.l09` (Ledger, tier 5, the same plan) **+18.9 [13.3, 24.4]** and
**+30.1 [24.3, 35.9]**. The other 18 levels are within ±10 on both decks (`wp.industrial.l07` on the starter deck
sits on the line at −10.0 [−15.1, −4.9]).

- **The lever works:** L02 at bot level 6 (5 → 6) reads +2.1 [−5.2, 9.4] and +4.3 [−2.6, 11.1]; L09 needs bot level
  7 (5 → 7) for −1.9 [−6.3, 2.5] and −0.1 [−4.5, 4.2] (at 6 the starter deck stays +15.0).
- **The cause is not one card.** Reverting the Sapper, Steam Golem, Riveter, Carbineer, Steam Tractor or Fusilier
  alone, or switching the Firing Line off, leaves L02 14.8-20.3 points easier on both decks.
- Easier is the safe direction for a new player, so by PLAN 10.9 it is "reported", but 17-30 points is large and the
  lever is data only (`MetaPatch.warPathLevels` in `drop2.ts`). It is S2 because the level loses its place in the
  region's curve: L02 is a tier-4 level that a new player now wins 56% of the time, against 25-39% for its
  neighbours.
- Shot: none (a number finding). Table: `docs/signatures/reports/drop2-review-play/w4w5/sigrows-l01-05.md` and
  `-l06-10.md`.

### S2-2: `wp.gunpowder.l02` cannot teach the Square (the seed scan)

The teaching node drop2-fix proposed (`warPathLevels: { 'wp.gunpowder.l02': { teaches: 'square' } }`) needs Ledger
to send a charge into the player's line troops. He does not: in 400 matches (100 seeds × 2 sides × 2 decks) Ledger
trains a Cuirassier in 2, his only charges are 9-38 Destrier Knight runs in the Medieval Age, no charge ever hits a
Fusilier or Carbineer, and **the player's Square forms in 0 of 400**. The player's Firing Line forms in 81-89%.

Across every Gunpowder level (30 seeds × 2 sides × 2 decks each), the Square forms most often on:

| Level | General (tier, window) | Square formed | A charge into the line | New player wins |
|---|---|---|---|---|
| `wp.gunpowder.l05` | Twins (4, `short.bronze`) | 44 of 120 | 52 | 51% |
| `wp.gunpowder.l08` | Twins (4, `w2.medieval`) | 42 of 120 | 68 | 48% |
| `wp.gunpowder.l04` | Moss (3, `w2.medieval`) | 29 of 120 | 66 | 8% |
| `wp.gunpowder.l01` | Moss (2, `w1.gunpowder`) | 25 of 120 | 54 | 11% |
| `wp.gunpowder.l02` and `l07` | Ledger (3, `w2.medieval`) | **0 of 120** | 0 | 68% |

Recommendation: teach the **Firing Line** on `wp.gunpowder.l02` (it forms in 81-89% there, and the level is the
region's easy one), and the Square on `wp.gunpowder.l08` (Twins; the Square in about a third of matches at a fair
48%). If one node only, the Firing Line on L02. Nothing changes until merge15 lands (the node moves the drop-2 hash).
Evidence: `scans/scan-l02.json.gz`, `scans/scan-levels.json.gz`.

### S3-1: the bots rarely field the Steam Driller, the Sapper and the Steam Tractor

With the card added to the Industrial baseline tray, the Balanced bot trains the Steam Driller in 3 of 60 matches, the
Sapper in 8 of 60, the Steam Tractor in 15 of 60 and the Flare Spotter in 19 of 60 (tiers III, V, VII together). So
Focus at 4 stacks shows in 2 of 60, a surfacing Sapper in 5 of 60, a spoiled swing in 7 of 60 and a spotted shot in 2
of 60. On the War Path, Rook's and the Twins' levels (with the Driller in their plans) show Focus 4 in at most 1 of
120 matches; the Tractor's stagger does show (Rook's L05 and L08 in 119-120 of 120), and Ledger's Sapper
surfaces in 90 of 120 on L09 but 4 of 120 on L02. The player meets Focus and the Tunnel mostly from their own deck. It is not
S2 because the cards work when fielded (Focus 4 in 17-18 stacks a battle in s6 and s7) and G1 is unchanged; it is the
AI's card pick, a question for SIG-AI's next round. Shot:
`docs/signatures/reports/drop2-review-play/play-focus-pile.webp`.

### S3-2: the War Cry ring loses its outline in Lite

At 844 × 390 the ring under the Grand Marshal is a blue-edged disc in normal and in Reduce motion; in Lite only a
pale, edgeless ellipse remains on the sandy road, easy to miss in a pile. Same in both builds and all three sizes.
Shot: `docs/signatures/reports/drop2-review-play/matrix-warcry-lite.webp`.

### S3-3: Shield Wall shows no own tell at game scale

Two Iron Mantlets side by side form the Shield Wall on tick 316 in every cell, but at 844 and 1280 nothing marks the
wall itself: the glance sparks (tick 323 on) and the Cover caption carry it, and the Cover caption is what the
player reads ("troops behind a shield take less from straight shots"). It teaches the right rule, so it is S3; a
formation band like the Phalanx's would make the wall read as a wall. Shot:
`docs/signatures/reports/drop2-review-play/matrix-sheet.webp` (row 2).

### S3-4: the Mammoth Matriarch still wins the Stone war outright

With the Matriarch added, the bot wins 57 of 60 against the tier-V baseline (control without her: 25 of 60). Known
debt (PLAN-2 8.8: her plain strength, live too); confirmed in play, nothing new to do before the switch-on.

### S3-5: at 1280 × 720 the fights are small

At 1280 the same troop is about 55 px tall, 7.6% of the height, so a Focus stack, a Backstep hop or a Square pose
need a closer look than at 844. This is drop2-fix's camera proposal (`DESKTOP_VIEW_LU` 1,400 → 1,100), still open
with the orchestrator. Shot: `docs/signatures/reports/drop2-review-play/play-1280-focus.webp`.

## Fun, readability and fairness

- **Fun.** The Gunpowder and Industrial wars have more going on than drop 1's: Firing Lines form in most battles,
  Backsteps pop in the Voltigeurs' fights, the Grand Marshal's call shows every 7 s, and a Sapper at your gate is a
  real scare. Nothing felt like a chore; the losses came from the opponents' tiers, not from a drop-2 rule.
- **Readable.** Every caption that fired was true to what happened on screen. The one timed frame by frame,
  the Tunnel caption at your gate, showed 8 ticks after the surfacing began, inside the 1.5 s warning, though a "Save
  gold" tip was on screen at the start. Lite and Reduce motion hide no drop-2 tell except S3-2.
- **Fair.** No drop-2 troop dominated a battle or a scan row, apart from the Matriarch's known debt.

## Copy guide and AI-tells pass (ai-tells.md Part 8)

The captions seen (Tunnel, Focus, Firing Line, Square, Stagger, Cover, Momentum) are plain, specific and Ageborn's
own; none would fit ten other games unchanged. No placeholder, generator residue or stray English outside i18n was
seen in the battles. Nothing to report.
