# TOP-TIERS: a higher tier must be a harder opponent

For the DEPTH-B-RECHECK session, on a new start of its branch `depth-b-recheck` from `origin/main-ipy06f`. MERGE15's strength rows (push 51, `docs/decisions.md` on `origin/merge15`) show it on live content too: in the one-age window of Medieval the mean win rate by tier 2 / 4 / 6 / 8 / 10 is 33 / 64 / 92 / 90 / 91%, tier 8 beats tier 6 in only 41.8% of 200 pairs, and tier 10 beats tier 8 in 56.0%. A player who climbs from a tier VI to a tier VIII General on the War Path may meet an easier opponent.

**Part 1, measure and explain (now).**
1. Adjacent pairs 6-7, 7-8, 8-9 and 9-10 on live content, 400 pairs each, in: Standard, Short, and the one-age windows the War Path uses. Say which War Path levels use tiers VII to X, and in which format.
2. Where a higher tier does not win at least 55%: switch off the things it has and the lower tier lacks, one at a time (`tierWithSwitchesOff`, `tierParams`), and find what costs it the games. Look at two matches by hand before you believe a number.
3. A table of causes with a proposal each, the smallest first.

**Part 2, build (only after AI-3 has merged; I say when).** The proposals I pick, each with an A/B on fresh seeds: no tier below its neighbour, the easy tiers untouched, and a stated answer to whether live replays and goldens move.

**Not wanted:** better numbers through a handicap (gold, speed, sight). A higher tier plays better, it does not cheat.

Report: docs/reports/cloud-top-tiers.md, ending with READY FOR REVIEW <commit>. Push and stop after part 1. Be economical: the account has a weekly limit.
