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

- 2026-12-24 ~23:35 UTC: **the six rows on the final F1e tree** (`f1-tune2` c4b82d6, matrix `sig1-b0c59377`; GATES'
  `sigrows` WP rows, 200 seeds × 2 sides): section "The final table". Kettle's Bronze L2 is fixed (+2.5); four levels
  are within ±5; Ledger's Medieval L2 (−12.5) and Moss's Bronze L3 (−7.8) are the two the lead accepted. And the G2
  rename the de-phase asked for: the Pelt Rager names the Woolly Rhino (61f117f).

- 2026-12-24 ~20:40 UTC: **the lead's decisions** (SIG-LEAD, for PLAN 10.7): Kettle's Bronze L2 takes the wolves'
  damage 11 at HP 100 (the lead's F1e job 1); Ledger's Medieval L2 (−11.1) and Moss's Bronze L3 (−8.5) are accepted
  and go on the owner's list. The lead's correction: the wolves' G1 jump comes from the regenerated counter matrix
  (`sig1-f8f8393c`, which the bots' card book reads), not from SIG-AI's job 5. My wolf-patch reads ran on that matrix,
  which still holds the 100/12 wolf rows, so Kettle's Bronze L2 is re-read on the lead's job 1 commit with its own
  matrix (the lead sends the hash).

- 2026-12-24 ~20:25 UTC: **the verdict on release run 2** (f1-gates fb03717, measured commit 8c9145f, content
  8222bb3c): section "Verdict for drop 1". Four levels and the RAID rows ship. Kettle's Bronze L2 is traced to the
  Hunting Wolves' damage 12 with the Pack (fix: damage 11). Ledger's Medieval L2 (the Kennel Master's hounds) and Bronze
  L3 go to the lead with readings.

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

## The final table (the F1e tree, `f1-tune2` c4b82d6)

The lead's F1e job 1 (the Hunting Wolves at HP 100, damage 11 and a 1,050 ms bite; the Brigand at HP 209 with a
1,050 ms swing; the two-pass de-phase; matrix `sig1-b0c59377`), on the run-2 tree with Moss's gate. GATES' `sigrows`
WP rows, 200 seeds × 2 sides a level and content (`--short-seeds 0 --level-seeds 0 --mirror 0 --wp-seeds 200`, my
scratch worktree at c4b82d6, 4,800 matches, none crashed):

| Level | Run 1 | Run 2 | F1e (c4b82d6) | Verdict |
|---|---|---|---|---|
| Bronze L1 (Pip 0) | −1.9 | −1.9 | −1.4 [−3.5, 0.8] | ships |
| Bronze L2 (Kettle I) | −1.0 | −11.9 | **+2.5** [−3.4, 8.4] | ships (the wolves' damage 11) |
| Bronze L3 (Moss I) | −24.0 | −8.5 | −7.8 [−14.0, −1.5] | accepted by the lead (the owner's list) |
| Medieval L1 (Kettle I) | −3.0 | −2.9 | −2.4 [−7.9, 3.2] | ships |
| Medieval L2 (Ledger II) | −11.9 | −11.1 | −12.5 [−17.7, −7.3] | accepted by the lead (the owner's list) |
| Medieval L3 (Moss II) | −19.4 | −3.8 | −2.1 [−9.2, 4.9] | ships |

The live rows are run 1's (no drop rule acts on live content). Ledger's level moved −1.4 from run 2, inside its
interval.

**The G2 rename the de-phase asked for** (61f117f): the Atlatl Thrower, named against the Pelt Rager, lost its front
scenario after the two-pass de-phase (56.6 at 40 seeds; the duel 28.5, unchanged). The Pelt Rager now names the
**Woolly Rhino** (81.8 in `sig1-b0c59377`; it names no Pelt Rager itself). The only other Stone winners are the Tuskback
and the Cave Bear, both already named, and the Mammoth Matriarch (89.6), a Legendary not named against a 50-gold Rare.
Weak line: "Burst before it rages, such as a Tuskback charge or the Cave Bear's roar, and the Woolly Rhino's armor and
thick wool." The Woolly Rhino's Strong line gains "Pelt Ragers"; the renamed-pairs test pins the pair at ≥ 60. The
lead's DESIGN A18.17.7 row names it (`f1-tune2` a1997ea). Checks on f1-wp with c4b82d6 merged: both `tsc` projects
0, `eslint` 0, vitest 30 files, 978 passed, 1 skipped.

## Verdict for drop 1 (release run 2)

Release run 2 (f1-gates fb03717, measured commit 8c9145f: `f1-tune2` 47bb344's item 3 and vanguard fix with
`f1-ai2`'s Moss gate; content 8222bb3c), 200 seeds × 2 sides a level and content:

| Level | Run 1 | Run 2 | Verdict |
|---|---|---|---|
| Bronze L1 (Pip 0) | −1.9 | −1.9 [−4.0, 0.3] | **ships** |
| Bronze L2 (Kettle I) | −1.0 | −11.9 [−18.1, −5.7] | **fix: the Hunting Wolves' damage 12 → 11** (the lead's F1e job 1; re-read on its matrix) |
| Bronze L3 (Moss I) | −24.0 | −8.5 [−15.3, −1.7] | **accepted** by the lead (the owner's list) |
| Medieval L1 (Kettle I) | −3.0 | −2.9 [−8.9, 3.1] | **ships** |
| Medieval L2 (Ledger II) | −11.9 | −11.1 [−16.3, −5.9] | **accepted** by the lead: the Kennel Master's hounds (the owner's list) |
| Medieval L3 (Moss II) | −19.4 | −3.8 [−10.1, 2.6] | **ships** (Moss's gate) |

The RAID rows ship too: raids over 30% of the loser's base damage are 1.1%, 1.4% and 0.6% in Short Wars against tiers
II-IV (run 1: 7.5, 3.3, 2.2), 2.0% on the War Path's Stone levels and 3.5% on its Bronze levels.

**Kettle's Bronze L2: traced to the Hunting Wolves' retune with the Pack.** F1d item 3 set the wolves back to today's
HP 100 and damage 12 (they were 97 and 11). Kettle's Stone plan opens with them. On run 2's tree (100 seeds × 2;
live 63.5%):

| Entry | Win rate | − live |
|---|---|---|
| Run 2's drop (HP 100, damage 12) | 53.8% | −9.8 |
| The Pack off, or the wolves back to live (the same 200 matches: today's numbers leave them only their Pack) | 64.5% | +1.0 |
| HP 97, damage 11 (run 1's numbers) | 61.5% | −2.0 [−10.6, 6.6] |
| HP 100, damage 11 | 62.0% | **−1.5** [−9.9, 6.9] |
| HP 97, damage 12 | 53.0% | −10.5 [−19.9, −1.1] |
| AI's drop-1 rules off (Kettle's style) | 57.0% | −6.5 |

The bite is what matters: with damage 12 their Pack (three or more beasts run and bite faster) makes them stronger than
live; HP does not move the row. **Proposal: damage 12 → 11 at today's HP 100.** It is a G1 lever as well, and run 2's
G1 row for the wolves reads +23.4 against the live row's −11.0 (+34.3), far over, so G1 points the same way. (I first
put the gap between the lead's f1-tune2 reading at 100/12, −10.9, and run 2's +23.4 down to `f1-ai2`'s job 5. The
lead traced it instead to the counter matrix regenerated at F1d, `sig1-f8f8393c`, which the bots' card book reads:
the same code and content give −11.2 on the old matrix and +23.8 on the new one, with job 5 reverted or not. My wolf
patches ran on that matrix, which holds the 100/12 wolf rows, so the −1.5 is re-read on the lead's job 1 commit with
its own matrix.)

**Ledger's Medieval L2: the Kennel Master's hounds.** On run 2's tree (150 seeds × 2; drop 79.7%, live 88.5%, −8.8;
the release row reads −11.1), one lever at a time:

| Entry | Entry − drop | − live |
|---|---|---|
| The Kennel Master back to live (HP 175, its hounds without the leap and the Pack) | **+5.3** [1.9, 8.7] | −3.5 |
| The hounds' leap off (a content patch) | +2.5 [−0.4, 5.4] | −6.3 |
| The Pack off (every card) | +2.0 [−0.3, 4.3] | −6.8 |
| The AI's drop-1 rules off (at tier II: Ledger's Hardened style) | +2.0 [−1.1, 5.1] | −6.8 |
| The hounds' first bite ×1.25 instead of ×1.5 | +0.7 [−1.2, 2.5] | −8.2 |
| The Kennel Master at HP 195 instead of 210 | +0.5 [−1.8, 2.8] | −8.3 |
| The Footman back to live (now the Medieval vanguard too); Cover off | 0.0; −0.7 | |

- The vanguard fix did not move this level: the Footman marches for both sides, and its Cover nets 0 here.
- What is left is the drop-1 Kennel Master itself: its hounds leap the front at the stand-in's Longbowmen (18% of its
  gold) and hunt as a Pack. Its G1 row passes in run 2 (+1.7 against 0; +3.8 over its live row), so G1 alone does not
  ask for more.
- **No small lever that keeps the Kennel Master's design reaches ±5.** Each gives 0.5-2.5 points; Ledger's style
  from tier III (+2.0, SIG-AI's file, the same form as Moss's) is the cleanest of them. Only the hounds' drop changes
  undone together (+5.3) get there, and that is the card's drop-1 identity.
- So this level goes to the lead too, with two choices: accept it (the new player still wins about four in five, 78-80%
  against 89%), or take the hounds' leap or Pack down a notch with G1 re-read (untested values: a longer leap
  cooldown or a shorter search than 10 s and 150 lu).

**Bronze L3 goes to the lead** (−8.5 after Moss's gate; run 2 left it exactly as the gated run 1 tree had it, 39.9%,
since item 3 changed no card in play there). The reading, from the gated card ablation above ("The residuals"):
- Moss is no longer the cause: with the style off below III she never trains her Hide Shields at tier I, and Cover off
  adds 1.3 [−4.9, 7.4].
- What is left is the stand-in's own Bronze cards, a few points each, every interval across 0: the Hoplite +4.0 (its
  damage 23 → 19 and HP 190 for the stagger, which Moss's Heavies shrug off), the War Chariot +3.3, the Spear Hunter
  +2.0, against the Tuskback's −5.0 (its charge helps a stand-in that is always on Charge).
- No lever keeps drop 1's design: one tier lower overshoots by 30 points, the deck has nothing left to take out, and
  the Bonker change item 3 did not make measured only +2.3.
- So the choice is the lead's: accept −8.5 for this level (an owner call: a new player's third Bronze match a little
  harder than today), or a Bronze card change G1 allows (the Hoplite is the largest single reading and also the
  vanguard of every age-up into Bronze).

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
| 5fbad70 | The vanguard correction (the Flailman, not the Footman), the lead's fix in `f1-tune2` 47bb344 |
| 6cd9bb3 | The verdict on release run 2 |
| 43678ac | The lead's decisions; the matrix correction on the wolves' G1 jump |
| 8205ad7 | Merge `f1-tune2` c4b82d6 (the final F1e tree) |
| 61f117f | The Pelt Rager names the Woolly Rhino (G2 after the de-phase) |
| (next) | The final table on c4b82d6 |
