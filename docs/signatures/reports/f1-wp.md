# F1d item 4 (SIG-CONTENT): the War Path's early levels on drop 1

Brief: the coordinator's F1d item 4 (PLAN 10.6 item 4, on `f1-tune2`). Release run 1 (f1-gates 98746d9,
`reports/rel1/reports/sig1-release/gates.md`, the WP rows) found the early War Path much harder on drop content:

| Level | General, tier | Drop | Live | Drop − live |
|---|---|---|---|---|
| Bronze L3 (`w2.stone`) | Mama Moss, I | 24.4% | 48.4% | −24.0 [−30.4, −17.6] |
| Medieval L3 (`w2.bronze`) | Mama Moss, II | 26.6% | 46.0% | −19.4 [−26.1, −12.7] |
| Medieval L2 (`w2.bronze`) | Baroness Ledger, II | 77.0% | 88.9% | −11.9 [−17.0, −6.7] |

The other three early levels were within 3 points. Target: each level within ±5 of its live row. Branch `f1-wp` from
`main-ipy06f` c42faf0 in `S/wt-sig-content`; not pushed.

## Status (newest first)

- 2026-12-24 ~13:05 UTC: **the lead's item 3 and the vanguard fix are in `f1-tune2` 47bb344** (the vanguard is the
  age's starter Infantry: Medieval's is the Footman; my scratch edit had taken the Flailman, corrected below). Release
  run 2 measures the six WP rows on the combined tree, so no separate re-read from me. The final per-level verdict
  follows run 2's table.

- 2026-12-24 ~12:55 UTC: **SIG-AI's gate is verified** on `f1-ai2` 54b3cb5: the Moss drop rows read 39.9% and
  43.4%, as predicted. **Ledger's level is two things:** the Kennel Master (+6.5 [2.4, 10.6], the lead's item 3) and
  the Medieval vanguard, which drop 1 turns into a pair of raiders (+5.2; section "The Medieval vanguard"). The tier
  lever fails both ways, so GATES' rows.ts change is not needed. Waiting for the lead's item 3 and a decision on the
  vanguard, then the re-read.

- 2026-12-24 ~12:15 UTC: **the coordinator approved the Moss-only gate; SIG-AI built it** on `f1-ai2` 54b3cb5 (on job
  5's 917961f), to my spec and test. Bronze L3's residual on the gated code is diffuse (section "The residuals"). Next:
  Ledger's level at 150 seeds, the Moss rows on 54b3cb5, then a re-read of Bronze L3 and Medieval L2 after the lead's
  F1d item 3 (the Bonker, the Kennel Master), before any card tuning of mine.

- 2026-12-24 ~11:50 UTC: the carrier of the Moss levels is found (Moss's signature style at tiers I-II), the fix is
  measured at release size, and the proposal went to the coordinator. Moss's style is SIG-AI's file, so the change
  waits for the coordinator's answer. Bronze L3's residual and Ledger's level are being read.

## What carries it

**Method.** GATES' WP jobs (`tools/signatures/rows.ts`: the new-player stand-in, Balanced on the baseline plan with the
age's raider, against the level's General at its Normal tier and bot level, each seed on both sides), one drop change
undone at a time on paired seeds, as G5's ablation does (`tools/signatures/ablation.ts`, its content variants and
`sigOff`). The script is `S/sig-content/f1wp/wpabl.mts` (scratch, not committed); content 01fd449e, the release run's.
The drop and live rows at 80 seeds reproduce run 1 within noise.

Phase A, 80 seeds × 2 sides (160 matches an entry; entry − drop in points, paired):

| Level | Drop | Live | AI's drop-1 rules off | Cover off (every card) | Formations off |
|---|---|---|---|---|---|
| Bronze L3 (Moss I) | 29.7 | 47.2 | 43.1 (+13.4 [3.5, 23.3]) | 45.9 (+16.3 [5.9, 26.6]) | 28.4 (−1.3) |
| Medieval L3 (Moss II) | 28.4 | 53.4 | 47.5 (+19.1 [8.7, 29.4]) | 48.8 (+20.3 [10.6, 30.0]) | 27.8 (−0.6) |
| Medieval L2 (Ledger II) | 75.6 | 83.1 | 77.5 (+1.9 [−3.2, 6.9]) | 71.9 (−3.8) | 74.7 (−0.9) |

- **At tiers I-II the only drop-1 AI rule that acts is the General's style** (`src/ai/signatures.ts` `sigStyleBonus`;
  Cover first starts at III, formations at V, the War Cry at VII). Moss's turtle style adds +2,500 bp to a Cover troop's
  train score and +1,000 to a shooter's. With the styles off and everything else on (a scratch worktree), the numbers
  are exactly the "AI off" ones: Bronze L3 43.1, Medieval L3 47.5, Medieval L2 76.9 (+1.3).
- So Moss walls up with Hide Shields, Shield Bearers and Footmen, and the stand-in's straight shooters (the Pebbler, the
  Javelineer, the Longbowman) shoot into Cover. Cover off works as well as the style off: the two act together, which is
  the drop's design working, at a tier where a new player meets it with a starter deck.
- **Ledger's level is neither** the AI, Cover nor the formations. The card reverts (80 seeds) are diffuse: the stand-in's
  Hoplite +5.9 [−2.9, 14.8], Ledger's Kennel Master +4.4 [−2.0, 10.7], the stand-in's Brigand +5.3 [−2.3, 13.0] (the
  stand-in never trains it: its weight is 0, so this reads as the noise of a perturbed match), the Footman −4.4
  [−12.0, 3.3] (Cover helps the stand-in, whose Medieval gold goes 66% to Footmen), the Phalangite −1.9; the others 0
  to ±1.3.

## The fix, measured at release size

GATES' `sigrows` WP rows (200 seeds × 2 sides a level and content, `--short-seeds 0 --level-seeds 0 --mirror 0`), with
the styles from tier III in a scratch worktree. The live rows equal run 1's (no style acts on live content).

| Level | Run 1 | Every style from III | Moss's style only from III |
|---|---|---|---|
| Bronze L1 (Pip 0) | −1.9 | −1.9 [−4.0, 0.3] | −1.9 |
| Bronze L2 (Kettle I) | −1.0 | −5.8 [−11.8, 0.3] | −1.0 |
| Bronze L3 (Moss I) | −24.0 | −8.5 [−15.3, −1.7] | −8.5 |
| Medieval L1 (Kettle I) | −3.0 | +1.6 [−3.6, 6.8] | −3.0 |
| Medieval L2 (Ledger II) | −11.9 | −11.1 [−16.1, −6.2] | −11.9 |
| Medieval L3 (Moss II) | −19.4 | −2.6 [−9.6, 4.3] | −2.6 |

The last column follows from the middle one: the code paths of Kettle's and Ledger's styles are untouched, so their
matches are run 1's, and Moss's levels are the middle column's.

- Kettle's raider-and-charger style makes Kettle weaker against the new player; gating it costs Bronze L2 about five
  points. So the proposal gates only Moss's walls and shooters.
- Medieval L3 is inside ±5. Bronze L3 (−8.5) and Medieval L2 (−11.9) are not.

## The residuals

**Bronze L3 on the gated code** (Moss's style off at tier I; 100 seeds × 2 sides, 200 matches an entry; entry − drop,
paired): drop 41.3%, live 48.5% (−7.3; the release-size row reads −8.5).

| Entry | Entry − drop |
|---|---|
| Cover off (every card) | +1.3 [−4.9, 7.4] |
| The stand-in's Hoplite back to live | +4.0 [−5.2, 13.2] |
| The stand-in's War Chariot back to live | +3.3 [−4.0, 10.5] |
| The stand-in's Spear Hunter back to live | +2.0 [−4.2, 8.2] |
| The Bonker at damage 18 (the lead's candidate G1 lever, a content patch) | +2.3 [−4.5, 9.0] |
| The Phalangite, the Shield Bearer, the Bonker back to live | −1.5, −2.0, −2.5 |
| The stand-in's Tuskback back to live | −5.0 [−8.6, −1.4] (the drop's charge helps a stand-in that is always on Charge) |
| The Hide Shield, the Bolas Thrower, both raiders back to live | 0.0 in every match: with the style off, nobody trains them here |

- With the style gated, Cover no longer carries this level: Moss's Hide Shields are never trained at tier I. What is
  left is diffuse, a few points each, every interval across 0: the stand-in's Bronze cards (the Hoplite, the War
  Chariot) a little weaker than live, its Tuskback a little stronger.
- The Hoplite shows in both residuals (here +4.0, at Ledger's level +5.9). It is the stand-in's most-trained Bronze
  card, and the drop traded its damage (23 → 19, HP 190) for the stagger, which Heavies shrug off. A lever for the
  lead's item 3, not one I take before it.

**Ledger's Medieval L2** (150 seeds × 2 sides, 300 matches an entry; Ledger's style is untouched by Moss's gate, so
this is the level as it will play): drop 78.0%, live 88.5% (−10.5).

| Entry | Entry − drop |
|---|---|
| Ledger's Kennel Master back to live | **+6.5 [2.4, 10.6]** |
| The Brigand back to live (the Medieval vanguard, below) | **+5.2 [−0.4, 10.7]** |
| The Pikeman, the Footman, the Hoplite back to live | +1.7, +0.7, +0.2 (the Hoplite's +5.9 at 160 matches was noise) |
| The Longbowman back to live | −0.7 |

The Kennel Master is the lead's item 3 lever already (G1 +7.0 over its live row; it beats 18 of 19 Medieval cards with
its hounds). The Brigand is the surprise: the stand-in never trains it (0% of its gold in 80 matches, with or without
the revert), yet the match summaries show Brigand damage on both sides.

## The Medieval vanguard is a pair of raiders on drop 1

- `src/sim/rules.ts` gives each age a vanguard (A2.4: two free units, no pop and no bounty, at every age-up): the age's
  first Infantry Common by sorted id. Stone's is the Bonker, Bronze's the Hoplite, Medieval's the **Brigand**.
- On live content the Brigand is plain infantry. Drop 1 makes it a raider (Plunder 3, HP 213), so every age-up into
  Medieval, for every player in every mode, now sends two free raiders past the enemy's ranked troops to its base
  instead of to the front. A18.17.12 keeps the bots from opening with raids; this pair is a raid nobody chose. It
  comes from alphabetical order, not from a design decision (drop 2 changes no other age's vanguard).
- Measured: the Brigand back to live gives Ledger's level +5.2 (n 300) and +5.3 (n 160). With the vanguard skipping
  raiders (a scratch-tree edit, live unchanged), Ledger's level reads 81.2%, +3.2 [−3.2, 9.6] over the drop, and Moss's
  Medieval L3 +0.7 [−7.3, 8.7]. **Correction:** that edit took the next Infantry Common by sorted id, which is the
  Flailman, not the Footman as I first wrote (the coordinator's catch). These two numbers are the Flailman's.
- The lead's fix is in `f1-tune2` 47bb344: the vanguard is the age's starter Infantry, so Medieval's is the Footman.
  Release run 2 measures it on the combined tree (`f1-tune2` and `f1-ai2`'s Moss gate). It may bear on F1d item 1's
  side bias too: the side that ages up first raids first.

## The tier lever

One tier lower on drop content (a content patch on the level's `tierOffset`), against the live rows at today's tier:

| Level | Drop at today's tier | One tier lower | Live |
|---|---|---|---|
| Bronze L3 (Moss, gated) | 41.3% (I) | 79.3% (0): **+30.8** over live | 48.5% |
| Medieval L2 (Ledger) | 78.0% (II) | 81.8% (I): **−6.7** [−12.3, −1.0] | 88.5% |

A whole tier overshoots Bronze L3 by 30 points and leaves Ledger's level short, so neither level gets a tier change and
GATES' rows.ts change (the live rows' level from live content) is not needed for this item.

## Proposal (approved 2026-12-24 for Moss only; SIG-AI built it on `f1-ai2` 54b3cb5)

1. **Moss's walls-and-shooters style from tier III**, the Cover-first column of A18.17.11's tiers: the `cover` and
   `shooter` terms of `sigStyleBonus` count only when the tier trains Cover first (`TierParams.sigCoverFirst`). Below
   III, Moss plays its turtle personality as on live content (walls and traps, Hold, its War Plan's Cover cards at
   their own rate). The War Path's Moss levels at tier 0-II lose it (Stone L7, L9 and s2; Bronze L3, L7 and s2;
   Medieval L3; Gunpowder L1); those at III or more keep it (the Medieval boss, Gunpowder L4 and s2, Industrial L3 and
   s2, Modern L4, Cosmic s2), and so do the ladder's tiers III-IV. No content change,
   so GATES' WP rows measure it as they stand. DESIGN A18.17.11's Tiers line (the lead's) would add: "III+ ... and Mama
   Moss's walls-and-shooters style".
2. **Ledger's level:** the lead's item 3 on the Kennel Master, and the vanguard fix above (the sim's). Together they
   carry about 10 of its 10.5 points.
3. **Bronze L3's residual** (−7 to −8.5 after the gate): the Bonker at 18 damage (item 3's candidate) gives +2.3
   [−4.5, 9.0]; the rest is the stand-in's own Bronze cards, a few points each. Re-read after item 3. If it still
   misses ±5, it goes to the lead with this reading: no tier, deck or Cover lever is left that keeps drop 1's design
   (one tier overshoots by 30, Cover off now adds 1.3, Moss never trains its Hide Shields at tier I).
4. **The caption** (`hint.sig.cover`, "Arcs and melee get through") already names the answer when Cover is first seen.
   It helps a real player and moves no measured row.

## The per-level table now (drop − live, points; release size unless marked)

| Level | Run 1 | With Moss's gate (54b3cb5) | Read again after |
|---|---|---|---|
| Bronze L1 (Pip 0) | −1.9 | −1.9 | - |
| Bronze L2 (Kettle I) | −1.0 | −1.0 | - |
| Bronze L3 (Moss I) | −24.0 | **−8.5** [−15.3, −1.7] | item 3 (the Bonker) |
| Medieval L1 (Kettle I) | −3.0 | −3.0 | - |
| Medieval L2 (Ledger II) | −11.9 | −11.9 (−10.5 at n 300) | item 3 (the Kennel Master), the vanguard |
| Medieval L3 (Moss II) | −19.4 | **−2.6** [−9.6, 4.3] | the vanguard (+0.7 measured) |

## Commits

| Commit | What |
|---|---|
| 6eb3c0b | This report: the finding, the release-size measurement, the proposal |
| 6f7c984 | Bronze L3's residual on the gated code; SIG-AI's gate |
| 6024360 | Ledger's carriers, the Medieval vanguard, the tier lever, the per-level table |
| (next) | The vanguard correction (the Flailman, not the Footman), the lead's fix in `f1-tune2` 47bb344 |
