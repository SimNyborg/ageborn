# Feedback for board-l0

## Round 1 (4e9e9ead): PASS, and your next package: BOARD-SLOTS

The orchestrator takes the review's rulings as written. Your work passed; the three sentences it corrects are fixed in the merge commit, so do not change them on your branch. Your measurement led to the real find of the evening: every leaderboard run is played with the Field and Fort slots empty on both sides, and that, not the bots, is why good decisions earn so little.

**BOARD-SLOTS is items 2 to 8 of "Next step" below**, on your own branch (board-l0), behind the switch: the board stays off while `VITE_BOARD_URL` is not set.
- You own for this: `src/meta/board.ts`, `src/app/metaUi.ts` (the board's version id only), `server/shared/engine.ts` (the same), `src/ui/screens/` the Daily card and board screens (only what item 4 needs), `src/i18n/ui.en.json` (the one line), `src/content` only if a list of left-out pairings turns out to be needed, your tools and spec, and the two design texts in item 8. LEVEL-STEP has an open branch in `ui.en.json` and `src/meta`; merge main-ipy06f late and keep your hunks small.
- The Daily that players have today must not change: same matches, same saves, same screens until the board opens. Prove it.
- Keep a copy of the scripts you use; the review's are described in the text below and are not in the repository.
- Report the new sweep, the gate and the server's CPU cost with the slots filled side by side with the old ones.
- End with READY FOR REVIEW <commit>, push and stop. Be economical: the account has a weekly limit.

The review in full:

## BOARD-L0 round 1 (4e9e9ead): PASS

The package does what its brief asks: the parity spec is sound and ready for CI, both tools measure a real leaderboard run, and the Daily row's failure is reported honestly. Merge it once R7 has shipped, with the text corrections in findings 1-3 made in the merge commit. Two of those sentences are wrong and must not land as written, but they change no number and no code, so they need no new round. The branch has since moved to 80cc1df1; the package's tools, spec and config are the same there.

**The main result is about the board, not this package.** Every leaderboard run today is played with the Field power slot and the Fort slot empty on both sides. That one setup fault causes most of both open questions. I filled the slots in a scratch copy and measured again (300 new dates from 2028 on, three difficulties, each script with its own dice; 159 dates for the last column):

| | As built (slots empty) | Field filled | Field and Fort filled |
|---|---|---|---|
| Two-rule script minus plain, points, pooled | +25.5 (13.7 to 37.3) | +77.6 (67.0 to 88.2) | +76.3 (62.9 to 89.6) |
| The same at Warlord | -5.3 (-29.3 to 18.7) | +88.5 (66.5 to 110.4) | +103.8 (77.0 to 130.6) |
| Two-rule places above plain on one day, pooled | 65% (±3) | 73% (±3) | 74% (±4) |
| The same at Warlord | 59% (±5) | 76% (±4) | 81% (±5) |
| Two-rule places above plain over a season (best 10 of 30) | 76% (46-91) | 100% (98-100) | 100% (99-100) |
| Warlord win rate, two-rule / plain | 20 / 25% | 32 / 10% | 33 / 6% |

The three pairings we were about to leave out also come back inside the bands (tier VIII against VIII; 60 runs each with the slots filled, 100 in the report):

| Pairing at Warlord | Slots empty (report) | Both slots filled |
|---|---|---|
| boomsworth>moss | 97% | 72% (59-81) |
| boomsworth>rook | 93% | 67% (54-77) |
| moss>boomsworth | 6% | 28% (18-40) |
| All 14 Boomsworth pairings | 6 to 97% | 27 to 72% |

**Where the two reviews touch each other:**
- **The better script's rules do fire:** 6-9 bank releases a match, and 73-97% of its trains are counter-picks. A weak script is not the cause; the empty slots are.
- **The design review's numbers hold for the board as built.** I recomputed them from its raw runs, and its case for a lower Warlord win base also holds on my new dates. But that case rests on "Warlord separates nobody", and that stops being true once the slots are filled.
- **"I found it written down nowhere" is settled: it is written down.** DESIGN A2.9.1 and A9.1 say the Daily always plays both power slots, and A16.14.6 says it always plays the Fort slot.

**Gates** (code review): typecheck clean on both configs, eslint clean, 223 tests passed and 1 skipped. Parity is 50 of 50 in Chromium, and both mutations make the spec fail. In CI the spec is listed once each for Chromium, WebKit and Firefox. It needs about 20 s of browser time here, against a 20 min limit.

## Findings

1. **The report blames the wrong thing for the failed row.**
   - Where: `docs/reports/cloud-lb-l0.md`, the "Reading:" paragraph ("the fix lies with item 58's depth changes, not with the board"), and its comparison with SK1.
   - Why: filling the slots, a change to the board, triples the gap. SK1 is measured with the Field slot filled (`tools/lib/plans.ts:85`), so the two rows are not comparable.
   - Fix: replace the paragraph with: "Reading: this row measures a leaderboard run as `boardRunSetup` builds it today, with the Field and Fort slots empty on both sides. SK1 is measured with the Field slot filled, so the two rows are not comparable. The round 1 review filled the slots and the gap rose from about 25 to about 77 points, so the first fix is the board's own setup. The review also retires the 150 target, which cannot be reached at the win rates item 58 allows."
   - Blocks: no. Correct it in the merge commit, so the sentence never lands as written.
2. **A wrong line in the tool's header.**
   - Where: `tools/lib/boardPlay.ts`, line 6: "the opponent's own Fort cards".
   - Why: no run has a Fort card. Over 400 dates, 0 of 4,000 loadouts had a Field power or a Fort.
   - Fix: "the Field and Fort slots empty on both sides". Change it again with finding 4.
   - Blocks: no. Merge commit.
3. **The lowest Recruit cell was a lucky draw.**
   - Where: the same report, "No Recruit pairing is hopeless (the lowest is 79%)".
   - Why: ledger>kettle reads 68% over 400 new runs. It is still clear of the 50% band.
   - Fix: "(the lowest, ledger>kettle, reads 79% here and 68% over 400 new runs in the review)".
   - Blocks: no. Merge commit.
4. **Leaderboard runs leave the Field and Fort slots empty (on main, not from this package).**
   - Where: `src/meta/board.ts`, lines 121 and 132.
   - Why: both match rules get `null` as the save, read it as "slots locked" and clear them. The code just above gives the opponent its Fort cards, so this was not intended. The opponent's own Home powers are also swapped for starters, while Today's army keeps its own.
   - Fix: see "First ruling".
   - Blocks: the opening of the board, not this merge.
5. **The server cannot see some rule changes (on main).**
   - Where: the version id `<contentHash>.<SIM_VERSION>` in `server/shared/engine.ts:32` and `src/app/metaUi.ts:208`.
   - Why: the content hash does not cover the Daily's rules, the difficulty tiers or the Generals' War Plans. I changed all three and it stayed ae96420f. AI code is not covered either. After such a release, a tab opened before it plays the old match while the server checks the new one. The player's one counted run is then held as "could not be checked". A list of left-out pairings would have the same problem.
   - Fix: export a whole number `BOARD_RULES_VERSION` from `src/meta/board.ts` and add it to the id in both places. Add a test that pins the final hashes of six fixed leaderboard runs (two per difficulty) and the points table, with the message "raise BOARD_RULES_VERSION".
   - Blocks: the opening of the board, not this merge.
6. **CI's one retry could hide an engine mismatch that comes and goes.**
   - Where: `tests/e2e/boardParity.spec.ts`.
   - Fix: add `test.describe.configure({ retries: 0 });` as the first line inside the describe.
   - Blocks: no. Next package. Until then, read the "flaky" lines of the e2e summary.
7. **The sweep loses its verdict when a ninth General arrives.**
   - Where: `tools/boardSweep.ts`, `sweepMarkdown` (`rows.length === 56 ? ... : null`).
   - Why: with 72 pairings it prints no met or not met.
   - Fix: when all pairings are played, the floor is `Math.ceil(rows.length * 40 / 56)` (40 of 56, 52 of 72).
   - Blocks: no. Next package, before the rerun after merge15.

## Rulings

### First ruling: every leaderboard run plays both slots
- **Decision:** both sides always play Home, Field and Fort, from the two Generals' own plans.
- **Reason:** DESIGN says so, the builder's own code meant to, and without it a season barely tells good play from plain play.
- **Change, in `boardRunSetup`:** drop the two calls that pass a `null` save. For each age on both sides:
  - Home and Field come from the General's plan, or the age's starter if the plan has none or the card is unreleased.
  - Fort comes from `botFortCard`: the opponent at its own tier, Today's army at tier VIII on every difficulty, so the army does not change with the difficulty.
- **Test:** on 60 dates at three difficulties, no loadout has an empty Home, Field or Fort slot.
- **Who gets it:** Today's army and counted runs open once the player's Field and Fort slots are open (400 trophies or War Path Bronze 4). Until then the Daily stays as it is today, and the boards can be read. The bug hunt of 2026-10-01 closed these slots in the Daily because players met forts before they were taught, and that reason still holds. This moves the opening later than design 4.4's 6 wins. It is my call and easy to reverse.
- **Settles it:** the sweep and the gate below, run on the real builder. My numbers come from a scratch copy.
- **Fallback:** if forts cause trouble (server cost, or play on a phone), ship with Field alone. It gives the same separation (+77.6 points).

### Question 1: leave pairings out?
- **Decision:** leave none out now, and do not touch Boomsworth's plan. Keep the rule, with the new lower band at Warlord.
- **Reason:** the list (boomsworth>moss, boomsworth>rook, moss>boomsworth) came from the empty slots.
- **Numbers:** a pairing is left out if the autopilot wins under 50% at Recruit (V against II), or over 90% or under 10% at Warlord (VIII against VIII). Keep at least 40 of 56 pairings (52 of 72 with nine Generals) and at least 4 armies per opponent.
- **Settles it:** the full sweep after the slot change, and again after merge15. Replay a cell with 400 runs when a band edge lies inside its interval, then use the point estimate.
- **Fallback:** if a pairing still falls outside, add `leftOut: ['army>opponent', ...]` to `dailyModifiers.challenge` (with `types.ts` and `schema.ts`) and let `todaysArmy` skip those armies.
  - The sweep and its workers must play with an empty list, or a left-out pairing has no dates and the tool stops.
  - A change to the list deals new armies on other dates too, so change it only at a month's start and raise `BOARD_RULES_VERSION`.
  - If the floors cannot be kept, bring back the least extreme pairings first and log that General's plan for the balance window.

### Question 2: the 150 target, and does the board wait for item 58?
- **Decision:** retire 150 and use the gate below. Keep the scoring exactly as designed (100 / 200 / 300, speed, base, 0-50 for a loss). The board does not wait for item 58.
- **Reason for retiring 150:** it was never derived and cannot be reached. Suppose the better script won every Recruit and Veteran run, and 45% at Warlord (the most item 58's SK8 row allows it against tier VII, a weaker opponent). The gap would be about 105 points today and about 134 with the slots filled. The two reviews disagreed on Recruit's ceiling (37 and 75): about 43 at the average win, and up to 90 only if every run matched the best one seen.
- **Reason for keeping the scoring:** with the slots filled, neither proposed change improves the season. Points for time held lift a Warlord day by 4-6 points, which is not worth another rule to explain.

| Season chance, two-rule over plain | Slots empty | Both slots filled |
|---|---|---|
| Scoring as designed | 76% | 100% |
| Win base 100 / 150 / 200 | 92% | 99% |
| Points for time held in a loss | 76% | 100% |

- **The gate that settles it:**

| Row | Bar | Slots empty | Both slots filled |
|---|---|---|---|
| One day, pooled | at least 60%, interval above 55%, no difficulty under 50% | 65% (±3), pass | 74% (±4), pass |
| Season, best 10 of 30, two-rule over plain | at least 80%, lower bound at least 65% | 76% (46-91), **fail** | 100% (99-100), pass |
| Season, two-rule over `cheap_spam` | at least 95% | 100%, pass | 100%, pass |

- **The run:** 7,200 runs on dates nobody has used yet, about 30 min of CPU: `nice -n 19 npx tsx tools/boardDaily.ts --seeds 800 --from 2031-01-01 --days 800 --floor cheap_spam --season 10/30 --workers 2`. The tool needs the `--floor` and `--season` flags, separate dice per script, raw rows in the JSON, and a seeded bootstrap over dates using `seasonTotal`. Keep the old paired gap as a reported number without a bar.
- **Text to change:** in item 58 section 3.5, item 41's row, replace "≥ 150 Daily points on the same seeds" with this gate.
- **Fallback:** if the season row fails after merge15, first set the win base to 100 / 150 / 200 (`BOARD_POINTS`, design 4.3, the string `ui.board.info`, and the points tests in `src/meta/test/board.test.ts` and `server/test/board/pure.test.ts`) and rerun on new dates. Fix the scoring, not the bar. Rerun the gate with each item 58 phase.

## Next step

**Can be built now, behind the switch** (the board stays off while `VITE_BOARD_URL` is not set):
1. Merge board-l0 after R7 with findings 1-3 corrected.
2. Fill both slots in `boardRunSetup`, with the test (finding 4).
3. Add `BOARD_RULES_VERSION` and its pinned runs (finding 5).
4. Open Today's army and counted runs with the Field and Fort slots. Add one line that says when they open, through i18n. Take screenshots at 844x390 and 1280x720 of the Daily card and of a run with the Field and Fort buttons.
5. Extend the tools (the gate's flags, finding 7) and turn off the spec's retry (finding 6).
6. Rerun on the new setup: the full sweep (16,800 runs, about 25 min on 4 cores), the gate, and `npm run l0 -- cpu --runs 100` in `server/`. The server's cost per check was measured with the slots empty.
7. Get parity from CI. The run that counts comes after item 2, because Field powers and forts are then in play for the first time. WebKit alone is quick with `e2e-probe.yml` (project webkit, grep "recorded runs", repeat 1). Firefox needs the full pull-request job.
8. Update item 41 design 4.2 and 4.4 and item 58 section 3.5 with these rulings.

**After merge15:**
9. Rerun the sweep, the gate and parity with the new War Plans and the ninth General, if he joins the Daily. Only then fix any list of left-out pairings. Start the first season at a month's start.

**Must wait for the owner's Cloudflare account and its two GitHub secrets:**
10. The probe Worker: the real CPU limit (L0 criterion 2, which decides between whole checks and sliced ones), cold start, EU jurisdiction and the dashboard's duration figures.
11. The first deploy with `BOARD_MODE=off`, the CI server and deploy jobs, and an adversarial run against the deployed Worker.
12. `VITE_BOARD_URL` in `pages.yml`, the contact address (`BOARD_CONTACT`, also from the owner), `BOARD_MODE=open`, and the owner's test on a PC and a phone.

## Not verified
- WebKit and Firefox: not installed here. Nobody has run the spec there yet, and CI times for them are estimates.
- I did not rerun the gates, the parity spec or the mutations; those results are the code review's.
- With the slots filled I measured only the 14 Boomsworth pairings, at Warlord. The other 42 pairings, and all Recruit and Veteran cells, are unmeasured.
- The scripts never place a fort, so the last column shows forts used only by the opponent. In the 14 pairings both sides have them.
- The season figures assume a player plays all three difficulties on each of 30 days. They compare scripts, not people. After opening, check how steady real players' places are from day to day (item 58's 0.4 target).
- The server's cost per check with Field powers and forts. Run length is unchanged (about 12,000 ticks at Warlord), but the cost per tick may not be.
- Nothing was measured on merge15's content.
- I did not see the Daily screen or HUD with these slots for a player who has not unlocked them.

Scripts and raw runs: /tmp/claude-0/s/448263306536/scratchpad/rev7/board-l0-scripts/. Nothing was committed or pushed.
