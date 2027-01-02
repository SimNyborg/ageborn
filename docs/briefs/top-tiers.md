# TOP-TIERS: a higher tier must be a harder opponent

For the DEPTH-B-RECHECK session, on a new start of its branch `depth-b-recheck` from `origin/main-ipy06f`. MERGE15's strength rows (push 51, `docs/decisions.md` on `origin/merge15`) show it on live content too: in the one-age window of Medieval the mean win rate by tier 2 / 4 / 6 / 8 / 10 is 33 / 64 / 92 / 90 / 91%, tier 8 beats tier 6 in only 41.8% of 200 pairs, and tier 10 beats tier 8 in 56.0%. A player who climbs from a tier VI to a tier VIII General on the War Path may meet an easier opponent.

**Part 1, measure and explain (now).**
1. Adjacent pairs 6-7, 7-8, 8-9 and 9-10 on live content, 400 pairs each, in: Standard, Short, and the one-age windows the War Path uses. Say which War Path levels use tiers VII to X, and in which format.
2. Where a higher tier does not win at least 55%: switch off the things it has and the lower tier lacks, one at a time (`tierWithSwitchesOff`, `tierParams`), and find what costs it the games. Look at two matches by hand before you believe a number.
3. A table of causes with a proposal each, the smallest first.

**Part 2, build (only after AI-3 has merged; I say when).** The proposals I pick, each with an A/B on fresh seeds: no tier below its neighbour, the easy tiers untouched, and a stated answer to whether live replays and goldens move.

**Not wanted:** better numbers through a handicap (gold, speed, sight). A higher tier plays better, it does not cheat.

Report: docs/reports/cloud-top-tiers.md, ending with READY FOR REVIEW <commit>. Push and stop after part 1. Be economical: the account has a weekly limit.

## Part 2 (orchestrator, 2027-01-02): one turret, then reads of their own

Part 1 is accepted (docs/reports/cloud-top-tiers.md, b865e66d). It starts when I wake you: AI-3, DROP2-BOTS and the Sally Port fix are merged by then, and `brain.ts` has moved.

**2a, one push, goes live.** Every tier builds at most one base turret on spare gold (your proposal 1).
- Trace first which rule gave tier VII a second turret on seed 7002, and say whether it should.
- Measure the whole ladder 6 to 10 on fresh seeds in Standard, Short, `w1.medieval`, `w2.modern` and `w2.future`; the turtle and cover rows of `exploits`; and ten War Path levels at VIII to X before and after (win rate of the tier V and the two-rule stand-ins). Nothing under 48%, no exploit row worse by more than 3 points.
- Say what the change does to stored replays and goldens, and how a player meets it. Tiers 0 to VII stay as they are.

**2b, the real step above VII.** This is step 4b of item 58's change 3 (`docs/design-history/item58-strategic-depth.md`): the upper pairs grow through **reads, not speed**. Each of VIII, IX and X gets one thing that VII does not do and that a player can see and learn from.
- Candidates, in this order: the age window (press while ahead in age, hold while behind; the `age-window` rule exists), the caught read (a power on troops that have just committed), the muster read (punish a wave while it gathers), and holding back for one strong wave instead of a trickle.
- One at a time behind a rule in `AI_RULES`, on VII against plain VII, 400 pairs on fresh seeds, in Standard and in two one-age windows. A read stays when it gives +5 points or more somewhere and costs no more than 2 anywhere.
- Then place them: each adjacent pair at 55% or more, X against VII at 60% or more. X needs one that works in a one-age window, since Legendary plays X everywhere.
- And VII against VI in `w1.future` (40.8%): a two-column ablation, a cause, a proposal.

No handicaps: no extra gold, speed or sight.
