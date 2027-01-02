## R12 bot powers (MERGE15 918abfae on 434ab070): nothing moves by more than 2 points

Commit 918abfae (branch `merge15`) cherry-picked without conflicts onto R11's candidate 434ab070, in a scratch tree.
The change: a bot's lane power or strike waits while one of its own harmful casts is still acting, and a lane power counts
only enemies over a quarter of their HP. Old = 434ab070, new = 434ab070 + 918abfae, the same seeds, AI against AI on live
content.

**Verdict: no row moves at all on my samples, so no War Path level needs a second look.** I stopped after the cheap reads,
as asked: 2,032 matches, all of them identical old against new.

| Read | Matches | Identical | Power casts a match, old → new | Win rate of the first-named tier, old → new | Power share of the enemy value killed, old → new |
|---|---|---|---|---|---|
| Mirror III v III | 200 | 200 | 15.22 → 15.22 | 43.0 → 43.0 | 18.2% → 18.2% |
| Mirror V v V | 200 | 200 | 15.78 → 15.78 | 49.8 → 49.8 | 18.8% → 18.8% |
| Mirror VII v VII | 200 | 200 | 13.43 → 13.43 | 51.0 → 51.0 | 15.9% → 15.9% |
| Mirror X v X | 200 | 200 | 11.38 → 11.38 | 51.5 → 51.5 | 12.4% → 12.4% |
| Ladder III v II | 200 | 200 | 7.71 → 7.71 | 77.5 → 77.5 | 14.1% → 14.1% |
| Ladder V v IV | 200 | 200 | 14.43 → 14.43 | 75.5 → 75.5 | 18.1% → 18.1% |
| Ladder VII v VI | 200 | 200 | 13.79 → 13.79 | 57.5 → 57.5 | 15.9% → 15.9% |
| Ladder X v IX | 200 | 200 | 11.80 → 11.80 | 52.5 → 52.5 | 13.8% → 13.8% |
| 240 real app setups (Ladder, War Path, Daily, Skirmish, Conquest; Generals' own plans; player seat at tiers 0-10) | 240 | 240 | | | |
| Every War Path level on Normal and Hard | 192 | 192 | | | |

The mirror and ladder rows are Short and Standard alternately, with the baseline plan, mixed Generals and sides
swapped. The two setup sets use each General's own War Plan, which is where lane powers and strikes live.

**What this means.** The rule is a guard for a rare moment: an own sweeping power still on the lane, or a target below
a quarter HP that a lane power would have counted. On live content it changed no cast, no kill and no result in
2,032 matches. The three live pins the commit moves (`w2.stone` tempest IX vs ledger VI and the two 3b identity digests)
show that it does fire somewhere, but too rarely to move any rate measurably. 400-match ladder rows would read the same
as the 200 above: no match of those differs, so doubling the sample adds nothing.

**Still true for the version after R11:** the commit raises `BOARD_RULES_VERSION` to 4. That is right, since a Daily
run's bot can cast differently in the rare case, and it is harmless while the leaderboard is closed. I did not read tier
VII against the player stand-ins separately: the ladder and setup reads already show no difference at VII, and the
stand-ins use the same bot.
