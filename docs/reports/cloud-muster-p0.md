# Cloud report: MUSTER-P0 (item 58 change 9, the Legendary musters): NO-GO

**No-go, narrowly.** Pushing while the foe's Legendary musters is worth something every time it is measured (+2.8 to
+9.1 points), but only one of four sets reaches +5, and that one did not repeat (+9.1, then +4.3). The two outlier
Legendaries barely move from the rule alone (Ursa Paladin +24.1 → +22.9, target ≤ +10; Elk Chieftain +8.4 → +7.2,
target ≤ +5).

**What a player would see:** when their Legendary falls, no Legendary of theirs can even start training for 30 s;
pushing then wins a few more games, but not enough to call it a strategy, and their Ursa Paladin stays as strong as it
was.

Builder DEPTH-B-RECHECK, branch `depth-b-recheck` started again from `origin/main-ipy06f` dff85a1d. Brief:
`docs/briefs/muster-p0.md`; design: `docs/design-history/item58-strategic-depth.md` 3.3, change 9.

## Step 0: the count (no rule code)

`tools/muster/count.ts`, 200 matches a cell: Echo bots at tiers V-VII (pairs rotating), Short and Standard
alternating, level 7, both sides on the baseline plan with each age's first Legendary in slot 6 ("one") or both
Legendaries in slots 6 and 7 ("both"); seeds 98000-98199. Read from the events and the queue only.

| Content | Plan | Legendary deaths per side and match | Matches with a death before the last minute | Deaths followed by a Legendary training within 30 s | Matches with such a training | Seconds to it (median) |
|---|---|---|---|---|---|---|
| Live | one | 1.05 | 156 of 200 (78%) | 177 of 422 | 104 of 200 (52%) | 13.8 |
| Live | both | 1.10 | 156 of 200 (78%) | 192 of 441 | 109 of 200 (55%) | 14.0 |
| Drop 1 | one | 1.35 | 183 of 200 (92%) | 215 of 541 | 124 of 200 (62%) | 15.6 |
| Drop 1 | both | 1.37 | 181 of 200 (91%) | 218 of 548 | 122 of 200 (61%) | 16.3 |

| Content | Plan | The killer's front move in the 30 s after a death (lu, mean) | The same, matched 30 s (60 to 30 s before) | Base damage by the killer in the 30 s after (mean, in the `baseDamaged` event's damage units) | The same, matched | Pairs |
|---|---|---|---|---|---|---|
| Live | one | +184 | −16 | 95,798 | 14,279 | 305 |
| Live | both | +195 | −20 | 97,079 | 17,400 | 320 |
| Drop 1 | one | +229 | −7 | 82,076 | 12,244 | 357 |
| Drop 1 | both | +249 | +12 | 84,544 | 13,087 | 371 |

**Both stop conditions are clear:** 78-92% of matches have a Legendary death before the last minute (the bar: at
least half), and the rule would have held back a training in 52-62% of matches (the bar: one in five). And the window
is already there without the rule: after a Legendary falls, the killer's front moves about 200 lu and it deals six to
seven times the base damage of a matched half-minute. (The matched window is earlier in the same match, so part of
the gap is the kill itself coming at a winning moment; it does not measure the rule.) So the count said go on.

## Step 1: the rule (behind absent data)

- `economy.musterMs` (absent: no muster). When a side's trained Legendary dies (not a summon), that side's
  `SideState.musterUntil` becomes the death tick + `musterMs` (30,000 ms, 600 ticks). Until then every Legendary
  `train` of that side is rejected with the new code `notReady`, beside `legendaryLimit` (`sim/commands.ts`). It is a
  side field, so an evolve does not clear it. Public: `Observation.me.muster` and `foe.muster`, the ready tick (0 when
  none), only in content with the rule. Hashed only once a muster has started. Contracts, rules and the content
  schema carry the optional field.
- **Byte for byte without it:** `tools/simPerf/identity.ts` on the base tree and on this branch, **300 of 300
  identical** (final hash, commands, ticks, winner; 30 every tick) over live, drops 1-3, the merged and the Samurai
  builds. Goldens unchanged; no `SIM_VERSION` bump; no new golden (the rule is a no-go).
- Test: `src/sim/test/muster.test.ts` (the 600-tick muster after a Legendary's death, `notReady`, carried into the
  next age's Legendary, public on both sides, trainable again at the tick; nothing without the field).

## Step 2: the rows (live content, level 7, Short unless noted, 800 matches a row)

Scripts (`tools/proxies.ts`): `ctrbank_leg1` and `ctrbank_leg2`, the board's two-rule reference with one or both of
each age's Legendaries in its plan; their `_muster` twins Charge and release the bank while the foe's muster has 10 s
or more left (`musterPush`). Every script skips its own Legendaries while it musters (a player sees the ring), so a
rejected train does not stall it. Without the rule the two twins are the same script (50%), so the point estimate
minus 50 is the lever, paired per seed.

| Row | Target | Set 1 (seeds 99100-99499) | Set 2 (seeds 100100-100499) | Verdict |
|---|---|---|---|---|
| Push while the foe musters, one Legendary in both plans | ≥ +5 | 52.8% (+2.8 [−0.5, +6.2]) | 53.9% (+3.9 [+0.6, +7.3]) | **fails** (below +5 on both) |
| The same, both Legendaries in both plans | ≥ +5 | 59.1% (**+9.1** [+5.7, +12.5]) | 54.3% (+4.3 [+0.8, +7.8]) | **fails** (did not repeat) |
| The same, both, Standard (set 2's seeds) | reported | | 53.1% (+3.1 [−0.4, +6.6]) | |
| Ursa Paladin per-card row (`balance`, `w1.medieval`, 2,000 matches), from the rule alone | ≤ +10 | without the rule +24.1 [22.2, 25.9] | with it +22.9 [21.0, 24.7] | **fails** |
| Elk Chieftain per-card row (`w1.stone`, 2,000 matches) | ≤ +5 | without +8.4 [6.4, 10.5] | with +7.2 [5.1, 9.3] | **fails** |
| `cheap_spam` v tier VII | unchanged | 0.1% without | 0.1% with | unchanged |
| Tier VII mirror: Final Bell share and length (Short and Standard, 400 each) | unchanged | 4% / 9% | 4% / 9%, identical | unchanged |
| `no_power` v `balanced` | reported | 36.9% | 36.9% | |
| Held balls v tier VII (long range, shield, cover) | reported | 31.9 / 34.9 / 50.9% | identical | |

- **Why the spam, mirror, `no_power` and held-ball rows are identical:** the bots' and those scripts' baseline plans
  hold no Legendary (slots 6 and 7 are empty in the A2.14 baseline), so no muster ever starts there. They confirm the
  rule is inert without a Legendary; they cannot show what it does to matches with one. The per-card rows are where
  the rule meets the Legendary in ordinary play.
- **Why the outliers stay:** most likely a Legendary earns most of its value in the fight it is in, before it dies,
  and the muster only delays the next one; Ursa Paladin's row loses 1.2 points and Elk Chieftain's 1.2.
- **The lever is real but small:** all five point estimates are positive and three of the intervals exclude 0; pooled
  over both sets, one Legendary is about +3.4 and both about +6.7. By the brief's rule (the target reached and a
  positive first set repeated) it does not pass.

## What I did not run

- The AI read (from tier V a push term on the foe's muster): after a go only.
- Drop 1's rows: the count ran on drop 1 too, the rows on live, where the outlier numbers come from.
- A `SIM_VERSION` bump and goldens: the rule is a no-go.

## Proposals

1. Drop change 9 as a rule, or keep it behind its field for a later look; the code is small (one side field, one
   reject code, one observation field).
2. If the owner wants the window anyway, it exists today without a rule: the count shows the killer's front and base
   damage jump after a Legendary falls. A caption or a match-story moment ("their Ursa Paladin fell: push") could teach
   that window without changing any rule.
3. The outliers need change 4 (the per-card numbers pass), as the design already says; the muster does not do its
   part of that job.

## Runs

The count: 4 × 200 matches in parallel, about 1 minute each cell. The rows: 800 matches each, 20-46 s with 3 workers
(the mirror 1,600 in about 100 s); the per-card rows 2,000 matches each, about 3 minutes, four in parallel; the
identity proof 3 × 100 matches.

## Checks

Typecheck, lint, the whole vitest suite (653 files, 12,468 tests) and `npm run build`; the identity proof above.

READY FOR REVIEW 871c4869bdcfef9b42cb80ad8b00976be8918b15
