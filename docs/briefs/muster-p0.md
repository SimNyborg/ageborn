# MUSTER-P0: does a fallen Legendary open a window? (item 58 change 9, go/no-go)

For the DEPTH-B-RECHECK session, on its own branch `depth-b-recheck`, started again from `origin/main-ipy06f`. Design: `docs/design-history/item58-strategic-depth.md` 3.3, change 9. Read CAUGHT-P0's lesson first: that rule was built in full and then turned out to meet 6% of the casts. **Here the count comes before the code.**

## Step 0: count first (no rule code)

On drop 1 and on live, 200 matches each of tier V to VII with a plan that holds one Legendary per age, and 200 with both (Short and Standard), from the events alone:
- Legendary deaths per side and match, and how many matches have none.
- How often that side trained another Legendary within 30 s of a death (the trainings the rule would hold back), and how many seconds later.
- What happened in those 30 s: the front's move, and base damage by the side that killed it, against a matched 30 s without a death.

**Stop here and report when** fewer than half the matches have a Legendary death before the last minute, or the rule would hold back a training in fewer than one match in five. A rule nobody meets is no strategy.

## Step 1: the rule, smallest form, behind absent data

`musterMs` 30,000 from death, per side, one tick in `SideState`, `notReady` on `train`, carried across an evolve, public in `Observation`. No UI, no caption, no AI beyond what the row needs. Live, drops 1 to 3, the merged and the Samurai builds stay byte for byte (your identity tool, 300 matches).

## Step 2: the rows (800 matches each, fresh seeds)

| Row | Target |
|---|---|
| A script that pushes while the foe musters, against the same script without it, one Legendary in both plans | ≥ +5 |
| The same with both Legendaries in both plans | ≥ +5 |
| Ursa Paladin and Elk Chieftain, per-card rows, from the rule alone | ≤ +10 and ≤ +5 |
| Spam rows, the Final Bell share, match length | unchanged within noise |
| `no_power`, the held balls | reported, no target |

Pass rule: the point estimate reaches the target and the paired 95% interval excludes 0. A positive first set is repeated on a second fresh set before you call it a go.

## Report

`docs/reports/cloud-muster-p0.md`: go or no-go in the first line, what a player would see in one sentence, the count table, the rows, what you did not run. End with READY FOR REVIEW <commit>. Push and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.
