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

## BOARD-SLOTS (71eb2877): PASS, merges into the version after R7. Your next package: BOARD-SLOTS-2

The review's text corrections are made in the merge commit. Build the "Next step for the builder" list below (items 1-5). Be economical: the account has a weekly limit. Report section "BOARD-SLOTS-2", READY FOR REVIEW <a commit that exists>, push to board-l0 and stop.

PASS: merge BOARD-SLOTS now, because every ruling is built and measured and nothing a player sees changes while the board is off; the board itself must not open before findings 1 to 5 and 9 to 11 are fixed, and they are the next small package.

Reviewed: origin/board-l0, head 71eb2877 (work merged at 338f8cac), base main-ipy06f 07f7a14e. Assignment: `docs/feedback/board-l0.md`, items 2 to 8. I checked the findings that decide the verdict myself, in the code and with my own runs. Where something below rests on a reviewer's run alone, it says so.

**What the package achieves.** Both sides of every leaderboard run now play Home, Field and Fort. The skill gate passes on dates nobody had used, and the numbers review repeated it on 300 more dates: 73% on one day (the report says 74%) and 100% over a season. All 56 pairings are inside the bands. The server's cost per check is unchanged beyond noise.

**Why it is safe to merge.** `boardRunSetup` is reached only through `board` in `metaUi`, `services.board` in the UI, or the board's own server and tools. The switch `boardUrl()` returns null without `VITE_BOARD_URL`, and a production build ignores `?boardUrl`. The code review built 96 matches, and the screens review compared the Home card in 9 states; both are the same as on main. I merged the head into wt-next5 at 1c38856e. Two files conflict, `docs/decisions.md` (keep both sides) and `tools/lib/boardPlay.ts` line 6 (take this branch's line). After that the root typecheck is clean on both configs, eslint is clean on the board files, and 104 tests in 7 board files pass with the same pins.

### Findings

#### Before the board opens, from this package

**1. FIX: before the two slots open, the Leaderboard screen tells the player the opposite of what the game does.**
- Where: `src/app/board/service.ts:292` (`chance()` never looks at the slots), `src/ui/screens/board/LeaderboardScreen.tsx:64-81, 120, 125, 136`, `src/ui/screens/board/JoinSheet.tsx:168`, `src/ui/screens/progress/ProgressScreen.tsx:41`.
- Why it matters: a player with closed slots joins and reads "Your first Daily run at each difficulty now counts." They then get a gold "Play the Daily" and "You lead Pip Quickstep's army". None of it is true until both slots are open. Only Home and the match start got the condition. I add one place the reviews missed: the Progress card still invites the player with "Join".
- Smallest fix: one answer, given by the service.
  - `chance()` first returns `{ kind: 'practice', why: 'slots' }` when meta's `boardRunsOpen` is false, and `chanceLine` turns that into the opening line.
  - While closed, the Leaderboard screen shows that line in its status slot, joined or not. It hides the army line and shows neither "Play the Daily" nor "Join". The Progress card shows no "Join".
  - Home, MatchStarter and the Leaderboard screen all read this answer, and the copy of `boardRunsOpen` in `src/ui/screens/board/model.ts:22` goes.
  - Cover a player who has joined but whose slots are closed. A board code entered on a new device can create that state.

**2. FIX: the version guard misses changes, and the pins can be updated without raising the version.**
- Where: `src/app/test/boardRules.test.ts:75-84, 97`.
- Why it matters: this constant was added so that a rules change can never make the server check a different match from the one the player played. I changed one troop in Captain Kettle's War Plan. The content hash stayed ae96420f and all 45 board tests I ran passed. The six runs never include Kettle and cover 3 of the 6 modifiers. Line 84 also compares the version with itself, so anyone can paste new pins and get green.
- Smallest fix:
  - Pin a digest of every setup for 366 dates and three difficulties, leaving out `config.content`. Building and serialising them took 0.6 to 1.4 s here.
  - Choose the six played runs so that every Daily General and every modifier appears at least once. This is the only part that sees a change in the AI's play.
  - Key the pins by `boardVersionId(content.hash, SIM_VERSION)`. The same id with other results means "raise BOARD_RULES_VERSION". Another id means "the game version moved, refresh the pins".
  - Give the test its own timeout of 120 s. It took 20.6 s of the 30 s limit in the code review.

**3. FIX: the Daily card loses the day's own line while the slots are closed.**
- Where: `src/ui/screens/home/plate.tsx:763, 804-808`.
- Why it matters: main says "Today: Power Hour · Medium War" or "Today's capsule collected". With the board on and the slots closed, the card instead talks about a locked feature, every day until the Fort slot opens. The first ruling said the Daily stays as it is until then.
- Smallest fix: remove the closed branch, so the card is exactly today's card, and move the line to the Leaderboard screen (finding 1). This takes code away.

**4. FIX: the previous-release engine no longer builds.**
- Where: `server/shared/engine.ts:10` with `server/scripts/prev-engine.mjs`.
- Why it matters: I ran it. `--ref origin/main` and `--ref 80cc1df1` both stop with "No matching export ... boardVersionId", and the head builds. So `npm run l0:bundle` fails until main contains this package. The prepared deploy job would fail the same way if the commit before it is older than this package.
- Smallest fix: the script already patches old trees for `matchLoop`. If the old `src/meta/board.ts` has no `boardVersionId`, append one that returns `hash + '.' + sim`, and list it in `added`. The code review tried this, and both refs build.

**5. FIX: nothing tests the app's own gate or the version id it sends.**
- Where: `src/app/metaUi.ts:209, 246`; `src/meta/board.ts:48`.
- Why it matters: I removed the gate and sent the old version id at the same time, and 84 tests in five files stayed green. In another run I let the UI open on the Field slot alone, and that stayed green too. Field opens at 150 trophies and Fort at 400, so many players will sit in between. If the two conditions drift, the server deals a run, the app drops its ticket, and the player's start is used up.
- Smallest fix: finding 1 removes the second condition. Add one app test over the four flag states. It checks that a closed setup equals the board-off setup and that the run start sends `boardVersionId(...)`. The Leaderboard tests from finding 1 cover the UI.

**6. MINOR: a Daily played with the player's own deck is ranked against Today's army.**
- Where: `src/app/metaUi.ts:410-411`.
- Why it matters: while the slots are closed, the board shows "31st, You (not listed)" for a different battle.
- Smallest fix: call `noteLocal` only when `boardRunsOpen` is true.

**7. MINOR: the "same army at every difficulty" test can hardly fail, and the fort tier has no effect yet.**
- Where: `src/app/test/boardRules.test.ts:55-59`; `src/meta/board.ts:41`.
- Why it matters: I compared tiers II, V and VIII for all eight Generals in every age, and each gives the same fort card. The tier starts to matter when the Mint ships.
- Smallest fix: loop the test over the dates and run it on `mintContentFor()` as well. I ran that for 366 dates: the army is the same on all of them, and the opponent differs on 36 dates, which is intended. Add a comment at the constant that the tier only picks the kind of fort.

**8. NIT: the tools.** None of these changes a result.
- `tools/boardDaily.ts:129` does not call `seasonTotal`. Call it when the season rule is the board's own.
- `dailyJobs` merges repeated dates silently. Throw instead.
- The nonce at line 76 is shared by a script's three difficulties. Add the difficulty to it.
- `tools/boardSweep.ts:282` saves no raw runs. Save them with date and difficulty.
- The comment at `tools/boardSweep.ts:154` sits above the wrong function.

#### Before the board opens, older than this package

**9. FIX: the server typecheck fails.** See the ruling on `server/board/commands.ts` below.

**10. FIX: "Updated 500,124 h ago" right after joining.**
- Where: `src/app/board/service.ts:631, 438`; `LeaderboardScreen.tsx:58`.
- Why it matters: joining sets `fetchedAt: 0`, and the open screen loads only when the board id changes. It shows in the screens review's picture.
- Smallest fix: keep `fetchedAt`, mark the view stale, and let the open screen reload a stale view.

**11. FIX: one failed request makes every later Daily practice until the player opens the Leaderboard.**
- Where: `src/app/board/service.ts:301, 616`; `src/ui/screens/shared/MatchStarter.tsx:71`.
- Why it matters: `online: false` is stored, `chance()` then answers practice, and Home never asks the server again. The player loses a counted day after one short drop.
- Smallest fix: do not store offline from a failed start. Let the next Battle tap ask again, and use `navigator.onLine` for the line on the card.

**12. MINOR: small things on the open Daily card.**
- A player who has not joined reads the same invitation twice. Put the day's own line there instead of "Practice. Join to put your runs on the leaderboard." and keep the button (`plate.tsx:841`).
- The rule line leaves "tab." alone on a second line at 667x375. Use "No pause, even in another tab."
- The switch is 36 px high and the links are 32 px (`src/ui/screens/home/hub.css:1324-1340`). The rule is 48 px, rarely 44.
- Retreat in a counted run does not say what it costs. Add a string for counted runs only: "Counts as a loss and uses today's leaderboard run."

### Rulings

**The board before both slots are open.** The reviews differed on this.
- The Daily card stays exactly as it is today until both slots open. The opening line lives on the Leaderboard screen. The assignment asked for one line and did not say where, so the builder did nothing wrong here.
- "Join" is hidden while closed, rather than kept with another text. There is nothing to join for yet, and the leaderboard should not store an account before it has a use. Moving a call sign with a board code in Settings stays possible.
- The line reads "Leaderboard runs open at War Path Bronze 4 or 400 trophies." Build it as `"Leaderboard runs open at {unlock}."` with Army's own string `army.fortSlot.locked`, so the two cannot drift. The Field slot never decides it: War Path levels open in order, so Bronze 4 comes after Stone 5, and 400 trophies is above 150.

**`server/board/commands.ts` and `turretRank`: accept it now, with no switch.**
- Add `turretRank: { mount: { check: INT(0, 3) }, branch: { check: INT(0, 1), optional: true } }`, the same fields as `src/save/replaySchema.ts`. I compiled the file with that line and it passes. Without it the compiler reports TS2741.
- The whitelist checks the shape of a command, and the sim decides the rules. Today's content refuses the command, so it changes nothing. In the code review two such commands in a real run gave the same final hash and end tick.
- Do not use `null`. It compiles, but once turret ranks go live, every run that uses one would be refused whole and the player would read "could not be checked".
- Unknown commands are still refused, not skipped. Skipping one would check a different match.
- Add a case to `server/test/board/pure.test.ts`, and run the server's typecheck and tests in normal CI. The prepared job waits for the Cloudflare secrets and so hid this.

**Fort tier VIII for Today's army: keep it.** It does not make Recruit too easy, because both sides get the same fort cards at II and at VIII today.

**Recruit alone does not rank skill well over a season** (49 to 83% depending on the dates, 61% pooled, numbers review). Change nothing. The top of a season is decided by Veteran and Warlord, and the gate judges the season as played. Add a reported row without a bar, "season on one difficulty only", and read it again after merge15.

**The sweep's intervals are too narrow.** A pairing has only 7 to 21 dates in two years, and the day's modifier moves the result a lot. moss>boomsworth reads 40% in the report and 22.5% over 400 runs on new dates. All replayed cells stay inside the bands, so the verdict holds. From now on run the sweep with `--days 2190`, which costs the same number of runs. A replay of a borderline cell must use more dates, not more runs on the same ones.

**No pairing is left out**, and Boomsworth's plan is not touched.

### Text corrections (in the merge commit)

1. `docs/reports/cloud-lb-l0.md:222`: "moss>boomsworth from 6% to 25%" becomes "from 6% to 40%". The report's own table says 40%; 25% is moss>kettle.
2. Same file, line 205, and the comment at `src/app/test/boardRules.test.ts:96`: `SIM_VERSION` is 10.1.0, not 10.0.0. "Unchanged" is right.
3. Same file, line 176: "The round 1 text above is left as it was; the orchestrator corrects findings 1-3 in its merge commit" becomes "Findings 1-3 of the round 1 review are corrected in the text above." Check that the merge keeps those corrections; the automatic merge did when I tried it.
4. Same file, line 348: "1280x720 looked the same and was checked, not committed" becomes "1280x720 was checked too, not committed; the line wraps differently there".
5. `src/app/board/service.ts:44`: the version comment becomes `<contentHash>.<SIM_VERSION>.b<BOARD_RULES_VERSION>`.
6. `docs/design-history/item41-leaderboard-for-release.md:349`: "content hash and `SIM_VERSION`" becomes "content hash, `SIM_VERSION` and board rules version".

Leave design 4.4 (lines 321-322) and the two Daily pictures to the next package, because the card and the line change there. The pictures come from the dev gallery and cut off the Battle button; replace them with shots of the real game.

### Not verified

- WebKit and Firefox parity. Forts are in play for the first time, so the CI run after this merge is the one that counts.
- The full test suite on the merged tree, a production build of it, and the bundle size gate. I ran the typecheck and the board tests only.
- The server on `wrangler dev` or Cloudflare, `boardLive.test.ts`, and the CPU cost on Cloudflare.
- A counted run played to a win, and the "Checking your run" and "Not listed" results. The screens review used a retreat and a fake server.
- A placed fort on the screen of a leaderboard run, a real phone, touch, and Danish text.
- 48 of the 56 pairings on new dates, and the full gate and sweep a second time. I did not rerun the reviewers' figures.
- Anything on merge15's content. The scripts are not people.

### Next step for the builder

**Can be built now, behind the switch, as one small package (BOARD-SLOTS-2) on `board-l0`.** Merge the new main-ipy06f first.
1. Findings 1, 3, 5 and 6 together: one answer from the service, the closed Leaderboard screen, the new line, Home as today, and the tests. Update design 4.4 with the new text.
2. Findings 2 and 7: the digest, the better six runs, the key and the timeout. `BOARD_RULES_VERSION` stays 2, because no rule changes.
3. Findings 4 and 9: the previous engine and `turretRank`, each with its test or a run shown in the report.
4. Findings 10, 11 and 12, which must also be right before the board opens, and the tool nits in 8 with the one-difficulty season row.
5. Real-game screenshots at 844x390, 1280x720 and 667x375: the Daily card closed and open, the Leaderboard screen closed (joined and not joined) and open, and the Progress card.
- Extra files this package owns: `src/app/board/service.ts`, `src/app/metaUi.ts` (the board lines), the board screens and their fixture, the Progress card's board row, `hub.css` (the board rows), `server/board/commands.ts`, `server/scripts/prev-engine.mjs` and the server's pure test.
- No new sweep or gate is needed, because no rule changes.

**For the orchestrator, after the merge:** get parity from CI. WebKit alone is quick with `e2e-probe.yml` (project webkit, grep "recorded runs"); Firefox needs the full pull-request job. Put the server's typecheck and tests into normal CI.

**Waits for merge15:** the sweep with `--days 2190`, the gate on new dates, the one-difficulty row, parity, and fresh pins with the new War Plans and the ninth General if he joins the Daily. Only then decide on a list of left-out pairings. Start the first season at a month's start.

**Waits for the owner's Cloudflare account and its two GitHub secrets:** the probe Worker (the real CPU limit), the first deploy with `BOARD_MODE=off`, the CI server and deploy jobs, and the adversarial run against it. After that come `VITE_BOARD_URL` in `pages.yml`, `BOARD_CONTACT`, `BOARD_MODE=open`, and the owner's test on a PC and a phone.

Nothing was committed or pushed, and my worktrees are removed.

## BOARD-SLOTS-2 (ad193e48): PASS for the merge, and your last package before the board can open: BOARD-SLOTS-3 (orchestrator, 2027-01-02)

Merged into the next main-ipy06f behind the switch. The code review passed; the screens review found small things that must be right before the board opens. Merge main-ipy06f first when it moves past 86d38206.

**Rulings:**
1. **A closed board is not shown.** While `board.runsOpen()` is false and the player has not joined, there is no Progress card and no Leaderboard panel in Settings. This changes my earlier ruling that the board can be read while closed: a screen with no action on it is one thing too many (the owner asks for an interface as simple as possible). A joined player whose runs are closed keeps both, and there the opening line shows in place of the season rule too (screens finding 4) and the under-13 note does not (finding 9).
2. **Settings, open board (finding 1):** no "Leaderboard" button; the line is "Have a call sign on another device? Move it here with a board code."
3. **An empty board reads "No runs yet today."** in every state (finding 2).
4. **The board opened from Home uses `router.go`** (finding 3), as the Result does.
5. **The Daily card's links are the shared small secondary button** (finding 5); delete the `.hub-board__link` rules.
6. **Retreat in a counted run (finding 6):** "Counts as a loss. No rewards, and your leaderboard run at this difficulty is used."
7. **The Join sheet's last promise fits at 667x375 (finding 7):** "Leave in Settings at any time. Everything is deleted." Check that it stays true: it must really delete everything.
8. **Home's "Join the leaderboard" opens the Join sheet directly,** and a finished join lands on the board. One title, one tap less.
9. **Targets (finding 8):** Retry 44 px high, the word arrows 44 px wide.
10. "No pause, even in another tab." goes from the Leaderboard screen at every size; Home and the start of the run say it. Delete the Join sheet's closed branch, which can never run.

**Code:** one assertion for each of the behaviours in the code review's finding 2 that still exists after the rulings above, the comment at `BOARD_ARMY_FORT_TIER`, the RAISE message, and `BoardState.online` removed if nothing reads it. A start request gives up after 5 s, not 15, and the Daily then plays as practice. A view invalidated while its own load is in flight must not come back as fresh.

You may touch `src/ui/screens/board/`, the Daily card in `src/ui/screens/home/`, `ProgressScreen.tsx` and `SettingsScreen.tsx` (only the board's card and panel), `PauseScreen.tsx`, the board's strings, `src/app/board/`, `src/app/metaUi.ts` (the board's lines) and your tests. With the board off nothing a player sees may change: prove it as before.

End with READY FOR REVIEW <commit>, push and stop. After this package comes only the opening itself: the owner's free Cloudflare account and the exact steps for it. Write those steps now as docs/board-opening-steps.md, in plain Danish for someone who is not a developer: what to click, what to copy, where to put it, how to check it, how to close the board again. No key or token may ever be put in the repository or in a chat.

Both reviews in full:

### BOARD-SLOTS-2, code review

PASS

Code part of BOARD-SLOTS-2: ad193e48, reviewed at head d3eb2df7. Findings 1-12 of the earlier verdict are built, and nothing a player sees changes while the board is off. What is left is small and does not block the merge. Items 1 and 2 should be done before the board opens.

#### New findings, by weight

**1. MINOR (before the board opens): two texts still invite the player while runs are closed.**
- `src/ui/screens/board/LeaderboardScreen.tsx:322`: an empty Today board reads "No runs yet today. Yours could be the first." I rendered the screen with closed slots, and the opening line stands right beside it.
- `src/ui/screens/board/BoardSettings.tsx:138`: Settings reads "You have not joined. Join from the leaderboard, ...", but the Leaderboard has no Join while closed.
- `LeaderboardScreen.tsx:108`: an under-13 player reads "Your places are worked out on this device only." While closed, no place is worked out.
- Smallest fix: when `board.runsOpen()` is false, show "No runs yet today.", leave out the "Join from the leaderboard" half in Settings, and hide the under-13 note.

**2. MINOR (before the board opens): six of the new behaviours have no test.** I removed each one, and the 59 tests in the gate, service and screen files stayed green:
- The `noteLocal` gate at `src/app/metaUi.ts:410` (this is finding 6 itself).
- The open screen's reload of a stale view, `LeaderboardScreen.tsx:61`.
- `stale: true` when a run lands, `src/app/board/service.ts:445`. I put the old `fetchedAt: 0` back.
- The Retreat text, `src/ui/screens/pause/PauseScreen.tsx:50`.
- The gate in `src/ui/screens/shared/MatchStarter.tsx:47, 69`. Without it, a closed Daily skips the player's War Plan check.
- The Join sheet's closed line, `JoinSheet.tsx:168`.
- Smallest fix: one assertion for each. `boardGate.test.ts` can play a closed Daily and check that `local` stays empty.

**3. NITS**
- The comment asked for at `BOARD_ARMY_FORT_TIER` (`src/meta/board.ts:41`) was put in the test instead (`boardRules.test.ts:92`). Repeat it at the constant when `src/meta` is next touched.
- The RAISE message (`boardRules.test.ts:20`) also appears when only sim code changed. Add "or SIM_VERSION, if the sim changed".
- No screen reads `BoardState.online` any more.
- A view invalidated while its own load is in flight comes back as fresh, so an older copy can stand for up to 60 s. I reproduced it: 0 extra requests. This is rare.
- Every Play now asks the server, as ruled. A server that hangs costs up to 15 s per Daily (`client.ts:185`), not only the first time. A shorter timeout for the start alone would help.

#### The earlier findings
| No. | Status |
|---|---|
| 1 | Done, apart from the texts in new finding 1 |
| 2 | Done: digest, six runs, key and 120 s timeout. The file takes about 10 s. |
| 3 | Done: while closed, the card takes the same code path as with the board off |
| 4, 5, 9 | Done and confirmed by running |
| 6 | Done, without a test |
| 7 | Done. The comment sits in the test. |
| 8 | Done, all five tool nits. Both tools ran on a tiny set, and a repeated date throws. |
| 10 | Done. Confirmed with the real service under the screen: joining reloads once, the time is kept, and a failed reload does not loop. |
| 11 | Done: a failed start plays as practice, and the next Play asks again and gets a ticket |
| 12 | Done. The Retreat text has no test. |

**Is `runsOpen()` the only condition?** Yes. The grep finds no other slot check in the board UI or `metaUi`. The only call to meta's `boardRunsOpen` is `service.ts:293`. Home, MatchStarter, the Leaderboard screen, the Join sheet, the Progress card and `metaUi` all read the service.

#### Mutations
| Change | Result |
|---|---|
| Gate removed in `metaUi` | 3 of the 5 gate tests red |
| Old version id sent | Red: `'ae96420f.10.1.0'` against `'...b2'` |
| UI opens on Field alone | Red |
| One troop in Kettle's War Plan | Red, "raise BOARD_RULES_VERSION" (right) |
| A modifier's number changed | Red, "the game version moved: add a pin", with the new id and numbers printed (right, the content hash changed) |
| Modifier order, a General's AI weight, the points, the sim's modifier code | Red, "raise BOARD_RULES_VERSION" |
| Only the version raised | Red, asks for a new pin; one older assertion must be updated too |
| A troop in an age after Industrial | Stays green; Modern, Future and Cosmic plans never enter a leaderboard setup |

- I removed the modifier from each of the six played runs. Every final hash changed, so each modifier really matters there.
- For all eight Generals, troop, turret and power swaps in the five ages that play are seen. The only exceptions are three Stone first-slot swaps (Ledger, Boomsworth, Tempest), where the built setup came out identical.

#### Counted runs
- After a reload, a started run reads "counts, one more", and the second start works.
- An unsent end goes out after a reload, whether the slots are open or not.
- An old version gives "update".

#### Server
- The typecheck is clean on both configs, and 38 of 38 tests pass.
- `prev-engine` builds for 80cc1df1 and for origin/main (af76cfbe), both with the id `ae96420f.10.1.0`. That is the id 80cc1df1's own tabs send.
- It also builds for main-ipy06f, with `.b2` and nothing added.

#### Live parity with the board off
- Nothing changed in `src/sim`, `ai`, `core`, `meta`, `content`, `save`, `contracts`, `render`, `visuals` or `audio`.
- SIM_VERSION is 10.1.0, SAVE_VERSION is 18 and the content hash is ae96420f.
- I built 72 Daily setups through the app on both trees: 12 dates, 3 difficulties, slots open and closed. Three of them were played to the end. The output files are byte-identical.

#### Merge into next6 (93ccf029)
- `git merge-tree` reports one conflict, `docs/decisions.md`. Both sides add at the end, so keep both: the three PATHS-ART sections first, then BOARD-SLOTS-2.
- No other file is touched by both sides.
- I built the merged tree without `decisions.md`. Both typechecks are clean, and 74 tests in the 5 board files pass with the same pins.

#### Checks on the branch
- Both root typechecks are clean, and eslint has 0 errors on the changed files. It ignores the three server files by config.
- All five touched test files pass (74 tests). `boardRun`, `screens`, `boardContact` and six integrity files pass too.

#### Not checked
- The full vitest suite and a production build. Those rest on the builder's report.
- Screenshots, layout and the 48 px rows on small phones, which belong to the screens review.
- WebKit and Firefox parity, Playwright specs, `boardLive.test.ts`, `wrangler dev` and Cloudflare.
- The gate and sweep at real size, and merge15's content.
- A counted run played through in a real browser.

I edited, committed and pushed nothing on the branch, and my three worktrees and temporary files are removed.

### BOARD-SLOTS-2, screens review

FIX: with the slots closed, two places still invite the player to something they cannot do, and the board opened from Home is cut off on phones. All the fixes are small. None of this shows in the live game, so it does not stop a merge with the board off. It must be right before the board opens.

Measured on production builds of d3eb2df7 (board off and board on) and of its merged main-ipy06f base 86d38206, at 844x390, 667x375 and 1280x720, with a fake board server. Pictures are in /tmp/claude-0/s/448263306536/scratchpad/rev7/board-slots2-shots/ ("sheet-*" are the side-by-sides), scripts in rev7/board-slots2-scripts/.

#### What holds
- **Daily card, board on, slots closed: pixel for pixel today's card.** It differs by 0 pixels from base, with the same DOM and positions, at all three sizes. States compared: no slot, Field only, joined, and today's capsule already taken. No board request is sent.
- **Board off, nothing changes.**
  - Home: the card is 0 pixels different in 4 states at 3 sizes.
  - At 844x390, Capsules, Progress, Customize and Settings are 0 pixels different.
  - Army differs only in art still loading, and base against base does the same.
  - The VS chips, pause menu, Retreat question and Result have the same text. No requests, no errors.
  - The only CSS change is in `.hub-board`.
- **Closed Leaderboard screen, Today tab with rows:** the opening line shows, joined or not. No army, no "Play the Daily", no Join. The Progress card has no Join.
- **Earlier findings fixed:**
  - After joining, the board says "Updated just now".
  - After a failed start, the player sees the toast, plays practice, and the next Battle tap asks the server again.
  - The rule line stays on one line at 667x375.
  - The switch and links on the Home card are 48 px high.

#### Findings

**1. FIX: Settings sends a player with closed slots to a Join that is not there.**
- Where: `src/ui/screens/board/BoardSettings.tsx:138, 141`; text at `src/i18n/ui.en.json:1290`.
- Evidence: Settings says "You have not joined. Join from the leaderboard, or move your call sign here with a board code." I tapped its "Leaderboard" button and the screen had 0 Join buttons (`settings-laterNone-844x390.png`). From the code, the panel also shows before the Daily is unlocked at 6 wins, because `SettingsScreen.tsx:336` has no such condition and `ProgressScreen.tsx:50` has.
- Smallest fix: remove the "Leaderboard" button in every state, since the board's home is Progress. Change the line to "Have a call sign on another device? Move it here with a board code." This needs no condition.

**2. FIX: the closed, empty board says "No runs yet today. Yours could be the first."**
- Where: `src/i18n/ui.en.json:1185`, drawn at `LeaderboardScreen.tsx:322`.
- Evidence: it stands beside "Leaderboard runs open at War Path Bronze 4 or 400 trophies." (`board-closed-empty-844x390.png`). An empty board is likely in the first days. The sentence is also untrue for a player under 13.
- Smallest fix: cut the string to "No runs yet today."

**3. FIX before opening (older than this package): the board opened from Home's card is cut off on phones.**
- Where: `src/ui/screens/home/plate.tsx:841, 852`. `router.jump(..., 'progress')` makes the board a tab root (`ScreenHost.tsx:206`), so the tab bar stays under the footer.
- Evidence (`see-the-board-667x375.png`, `join0-afterHomeJoin-667x375.png`):
  - At 667x375 the left panel ends at y=231. The difficulty buttons run to 242, and the player's own "41st · 231 points" sits at 246-270, out of sight.
  - At 844x390 that line is cut: 230-254 in a panel that ends at 246.
  - This is what a player sees after tapping "See the board".
- Smallest fix: `router.go({ id: 'leaderboard', difficulty: p.difficulty })`, as the Result screen does. I tried it in my own build. Everything fits at both sizes, Back returns to Home, and "Play the Daily" still lands on Home.

**4. MINOR: the closed Season tab says "Your best 10 Daily days this month add up."**
- Where: `LeaderboardScreen.tsx:150`.
- Evidence: none of this player's days add up yet, and the opening line shows only on Today (`sheet-season-closed.png`).
- Smallest fix: while closed, show the opening line there instead of the season rule.

**5. MINOR, new in this package: the 48 px links on the Daily card look like eggs.**
- Where: `src/ui/screens/home/hub.css:1339`.
- Evidence: "See the board" is 91x48 with fully round ends and sits almost against the text above it (`sheet-home-667.png`).
- Smallest fix: use the shared `<Button kind="secondary" size="s">`, as the Skirmish card's "Change" does, and delete the `.hub-board__link` rules. I tried it: it looks right and the card does not grow (`sheet-link-before-after.png`).

**6. MINOR: the Retreat question in a counted run leaves out "No rewards".**
- Where: `src/i18n/ui.en.json:1255`.
- Evidence: the normal question says "Counts as a loss. No rewards." The Result after a counted retreat says "Retreat: no rewards". "Today's leaderboard run" is also loose, because there are three a day, one per difficulty.
- Smallest fix: "Counts as a loss. No rewards, and your leaderboard run at this difficulty is used." The dialog has room for a second line.
- The question otherwise looks right at all three sizes, and a practice Daily keeps the normal text.

**7. MINOR, older: the Join sheet cuts its last promise at 667x375.**
- Evidence: the content is 272 px in a 250 px body. The word "deleted." in "...everything it holds is deleted." is below the edge (`sheet-join-667.png`).
- Smallest fix: shorten `join.leave` (`ui.en.json:1207`) to "Leave in Settings at any time. Everything is deleted." That should save one line; check it at 667x375.

**8. NIT: two targets are still under 44 px in code.** The small Retry is 36 px high (`leaderboard.css:169`). The word arrows in the Join sheet are 40 px wide (`leaderboard.css:520`).

**9. NIT: an under-13 player on the closed screen reads "Your places are worked out on this device only."** No places are worked out while closed. Show it only when `open` (`LeaderboardScreen.tsx:108`).

#### What can go
- **The closed Leaderboard as a whole (a decision for the orchestrator).**
  - The simplest version hides the Progress card, and the Settings panel for a player who has not joined, until runs open.
  - The closed screen has no action, and its footer holds only the info button. UI rule 7 says to show only what the player can use now.
  - It would settle 1, 2, 4 and 9 for players who have not joined, and remove the opening line.
  - It goes against the last ruling, that the board can be read while closed. A joined player with closed slots would still need the card.
- **"No pause, even in another tab." on the Leaderboard screen at 1280x720.** No battle is in sight there, phones already hide it (`leaderboard.css:588`), and Home says it again one tap later. Hide it at every size.
- **The closed branch in `JoinSheet.tsx:168`.** It can never run. The sheet opens in three places: the Join button (hidden while closed), rename (has its own text), and the age step before a board code (never reaches "done").
- **One of the two "Join the leaderboard" taps.** Home's button opens a screen with the same button, which opens a sheet with the same title. Home could open the sheet directly. Not urgent.

One main action holds on every screen I checked. No label is cut short with dots on any of them.

#### Not checked
- A real phone, touch, Danish text, WebKit, Firefox, 800x360 and 844x340.
- A counted run played to a win, and the "Checking your run", "Not listed", "full" and "new version" states.
- The Season tab and info sheet in every state by eye. I looked at Season closed at 844x390, and its text and sizes when open and placed.
- Settings at 667x375 and 1280x720.
- The server, the version guard, the tools and the tests. I ran no test suite.
- Fixes 1, 2, 4 and 6 to 9 are proposals I did not build. Only 3 and 5 were tried.

My worktrees, builds and servers are removed. Nothing was committed or pushed.

## BOARD-SLOTS-3 (172911d6): FIX, the owner's steps; BOARD-SLOTS-4 (orchestrator, 2027-01-02)

The screens and the code are ready. What is left is the text the owner follows alone, one CSS line, and two small jobs. Merge origin/main-ipy06f first.

1. **docs/board-opening-steps.md: one action per numbered line** (one click, one copy or one paste), and after a step that changes the page, what the owner now sees ("Nu ser du …"). All the points of the review's section 5.
2. **`ATTEMPT_KEY`:** one line for the owner, that the deploy makes the server's own key by itself and that nobody ever sees or types it. Build that into the deploy (item 5), so that it is true.
3. **Part 3 on a second device:** the game's own backup carries the progress over (say exactly which buttons), or a device that is already that far.
4. **The button names, checked by me on 2027-01-02 in search extracts of the official pages (neither of us can open them here):**
   - Token: "My Profile" > "API Tokens" > "Create Token" > "Edit Cloudflare Workers" > "Use template" still stands in Cloudflare's docs. The last page may be called "Continue to summary" or only show a summary to review; write it so that both fit. Cloudflare's own GitHub Actions guide now uses the account's page instead ("Manage Account" > "API Tokens", "Permission policies" > "Custom" > "Edit Cloudflare Workers"). Keep the first route, and mention the second as what the page may look like.
   - Account ID: "Workers & Pages", the section "Account Details". The dashboard's search also finds it: "Copy account ID".
   - The address: "Workers & Pages", "Change" next to "Your subdomain". Cloudflare may have given the account a name already, so the step is "look at the name, and change it if it holds your own name".
   - Variables: the Worker > "Settings" > "Variables and Secrets"; a change takes effect after "Deploy". **Wrangler overwrites dashboard values at the next deploy** unless `keep_vars` is set: make sure that an emergency "off" set by the owner in the dashboard survives our next deploy, or say in the text what has to happen first.
   - GitHub: "Settings" > "Secrets and variables" > "Actions" > the tab "Secrets" > "New repository secret" > "Add secret".
   Sources: developers.cloudflare.com/fundamentals/api/get-started/create-token, /workers/ci-cd/external-cicd/github-actions, /fundamentals/account/find-account-and-zone-ids, /workers/configuration/routing/workers-dev, /workers/configuration/environment-variables; docs.github.com "Using secrets in GitHub Actions".
5. **The deploy workflow,** written and left unable to run until the secrets exist: manual start only, the mode as its input (off by default), the server's tests first, `ATTEMPT_KEY` made on the first deploy and never printed, the free plan's limits stated in a comment. It must not run on a push, and a fork must not be able to start it.
6. **The server in CI:** its typecheck (both configs) and its 38 tests as a step of the `check` job, without slowing it by more than a minute.
7. **Home's two board links are 44 px high at 568x320** (finding 2), and the card still fits.

End with READY FOR REVIEW <commit>, push and stop. The review in full:

### BOARD-SLOTS-3 (172911d6, head 3d3b5913): FIX

Reviewer: REV-SHORT-PHONES (cloud), for the orchestrator. Branch `board-l0`, diffed against its merged main-ipy06f
`b2219598`. It was checked against the ten rulings and the code points in the last section of
`docs/feedback/board-l0.md`.

#### Summary

The screens and the code are ready. I found all ten rulings built and working in the real game against a local board
server, at 568x320, 667x375, 844x390 and 1280x720. A closed board is not shown anywhere to a player who has not joined.
The whole path works: Home's Join opens the sheet over Home, the finished join lands on the board, Back returns Home,
and Settings Leave works. A hanging start gives up after 5 s and the Daily plays as practice. With the board off,
Home, Progress, Settings, Pause and Result match main-ipy06f. Gates and tests are green.

It is FIX only because of `docs/board-opening-steps.md`, which the owner will follow alone. Many steps hold two to
four actions, against the brief's "one action per step". The file never says where the Worker's one secret,
`ATTEMPT_KEY`, comes from. I could not check the button names against Cloudflare's or GitHub's documentation: both hosts
are blocked in this container. There is also one small target on Home at 568x320. All of this is doc work plus one
CSS line.

#### How I checked

- **The board:** I ran the branch's own in-process board (`server/test/board/world.ts`: `BoardApp` over `MemoryStore`,
  the same routes as the Worker) behind a small Node HTTP wrapper on port 5099. It can make `/v1/run/start` hang on
  demand.
- **The game:** the Vite dev build with `?dev=1&game=1&boardUrl=http://127.0.0.1:5099`, because production refuses a
  non-https board. Saves were set through `__agebornDev`: past onboarding, Field open, and Fort open or closed. I drove
  it with Playwright and screenshots, and audited each screen for primary buttons, targets under 44 px, clipped text
  and off-screen buttons.
- **Board-off parity:** production builds of the head (board off) and of `b2219598`, with round 1's capture script
  (Home with Daily selected, Progress, Settings, Pause, Result win, War Path and retreat, among others) and an
  element-geometry diff at 667x375, 844x390 and 1280x720.

#### 1. The rulings on screen

| No. | Result |
|---|---|
| 1 | Closed, not joined, at all four sizes: the Daily card has no board line, Progress has no card, and Settings has no board panel and no About line. No request goes to the board. |
| 2 | Settings for an open board, not joined: no Leaderboard button, and the line is "Have a call sign on another device? Move it here with a board code." It shows again after Leave. |
| 3 | The empty board reads "No runs yet today." |
| 4 | Home's Join and the finished join land on the board over Home. Back returns Home at every size. |
| 5 | The card's links are the shared small secondary button, and `.hub-board__link` is gone. 44 px tall at 667x375 and up (see finding 2 for 568x320). |
| 6 | The string is as ruled. I checked it by the unit test (counted run and practice), not live. |
| 7 | The Join sheet's promise fits at 667x375. At 568x320 the body scrolls. "Everything is deleted" holds: `leave()` deletes the server account, and `forget()` drops `save.board` on the device. Server tests 38 of 38, Leave included. |
| 8 | Home's "Join the leaderboard" opens the sheet directly: age, then call sign, then Done. One title. |
| 9 | Retry and the word arrows are 44 px. No target under 44 px in the sheet at any size. |
| 10 | "No pause, even in another tab." does not appear on the Leaderboard screen at any size. Home (joined, counts on) says it. The closed branch of the Join sheet is deleted. |

#### 2. One main action, targets, cutting

- Each screen has one primary button: Home has Battle, the sheet steps have Next, Join and Done, the board has "Play the
  Daily", and the Season tab and Settings have none. At 568x320, 667x375, 844x390 and 1280x720 no text is cut and no
  button is out of reach.
- The one exception is finding 2. (The call sign chip at 1280x720 overflows by under a pixel, which cannot be seen.)

#### 3. A start that hangs

I joined with counts on and made `/v1/run/start` hang. After Battle, the request went at 283 ms and the toast
"Starting your leaderboard run" showed. The VS screen came at 5,363 ms with "The leaderboard could not be reached.
This run is practice." `START_TIMEOUT_MS = 5_000` is used only for the start. Ok.

#### 4. Board off

- The geometry diff against `b2219598` shows no layout change from the branch on Home (Daily selected), Progress,
  Settings, Pause or Result.
- The differences are random and timing: the random general's name, random quests and chest, lazily loaded art, Home's
  flock, and the Result caught at another step of its reveal. That last one goes both ways between runs.
- Every change is behind `services.board` or `boardShown` (`src/meta` gets only the comment). Ok.

#### 5. `docs/board-opening-steps.md`

The Danish is good: plain words, short sentences, and correct spelling. It asks for no secret in a chat or in the
repository, and it says so three times. What it needs:

- **One action per step (blocking: the brief asks for it, and the owner works alone).**
  - These steps each hold two or more actions: 1.2 (type email, password, confirm the mail), 3.1 (person icon, "My
    Profile", "API Tokens"), 3.2, 3.4, 3.6, 4.2 (three clicks), and all five steps of Part 3.
  - In the closing part, steps 2 and 3 are the same.
  - Split them so each numbered line is one click, one copy or one paste, and put what the owner should then see as its
    own line ("Nu ser du …").
- **`ATTEMPT_KEY` is not mentioned.**
  - The Worker needs its one secret (`server/board/env.ts`: the HMAC key, at least 32 characters). Without it, runs fail
    closed.
  - The file should say in one line that Claude's deploy workflow creates it and puts it with `wrangler secret put`,
    so no one ever sees or types it.
  - No workflow exists yet (`.github/workflows` has ci, e2e-probe and pages). That belongs to the opening package, but
    the owner's steps should not leave it to guesswork.
- **Part 3 cannot be done on a fresh phone.** It needs Field and Fort open on both devices (Bronze 4 or 400 trophies),
  which is hours of play. Add the game's own way to carry progress over (backup on the PC, restore on the phone), or
  say to use a device that is already that far.
- **Small things:**
  - "Tjek at serveren svarer" (heading) and "Tjek …, at" in Part 3 use the start comma differently; pick one.
  - "klik redigér" mixes Danish into a run of English button names, where the English label is expected.
  - In "Hvis en nøgle er sluppet ud", GitHub's button reads "Update secret" and sits behind a pencil icon, as far as I
    know; check it when the docs can be read.
- **Not checked, said plainly:**
  - None of the Cloudflare or GitHub button names could be checked. `developers.cloudflare.com`, `dash.cloudflare.com`
    and `docs.github.com` are blocked by this container's network (DNS refused), so I compared nothing with the
    current docs.
  - Also open: whether Cloudflare still asks for a `workers.dev` name on the first visit to "Workers & Pages" (it may
    assign one), where the Account ID sits today, and whether "Free" is a plan choice at sign-up.
  - The file's own caveat ("Knapperne … kan hedde lidt andet") is honest. Still, the orchestrator or a session with
    those hosts allowed should check the names once before the owner starts.

#### 6. Gates

- `tsc` on both root configs: 0. `eslint` on the 31 changed code files: 0 errors (3 server files are ignored by config).
- Touched tests: `boardGate`, `boardRules`, `boardService`, `screens/test/board`, `tools/test/boardL0` and
  `screens.test`: 313 of 313. Server `test/board` (node:test): 38 of 38.
- Copy: the four changed strings are shorter, concrete and free of AI tells (`copy-guide.md`, `ai-tells.md` Part 8).
  No removed key is still used.

#### Findings

1. **FIX, doc: `docs/board-opening-steps.md`.** Three things need doing: split every step into one action, add the
   `ATTEMPT_KEY` line, and give Part 3 a way to open both slots on the second device. After that the button names must
   be checked by someone who can reach Cloudflare's and GitHub's docs. I could not.
2. **MINOR: Home's "Join the leaderboard" is 160x36 at 568x320** (`home-board-join`). The shared `size="s"` button
   shrinks on the smallest phones. It is 44 px tall at 667x375 and up. Fix: keep the board's two links at a 44 px
   minimum height in `hub.css` (`.hub-board .ui-btn { min-height: 44px; }`), and check that the card still fits at
   568x320.
3. **For the orchestrator, older and not this package's files: at 568x320 Home's mode switcher (`home-modes`) sits
   under the tab bar.** The switcher is at y 264-320 and the bar at 268-320, so a tap there lands on the Customize tab.
   It is the same on main-ipy06f `b2219598`. It stops a player from picking the Daily, and so from reaching the board,
   on that size. My script had to click it from code.

#### Not checked

- WebKit and Firefox, a real phone and touch, and Danish text.
- A counted run played to a result, and the counted Retreat dialog by eye (I relied on its unit test).
- The "Checking your run", "Not listed", "full" and "new version" states.
- The full vitest suite and a production build with the board on. Production refuses an http board, so I used the dev
  build.

My worktrees, servers and builds are removed. Nothing was committed on `board-l0`.

## BOARD-SLOTS-4 (3728db0f): FIX, text only (orchestrator, 2027-01-02)

Full verdict: docs/reviews/board-slots-4.md on origin/rev-short-phones (23ffabab). The workflow, the key, CI and the 44 px links are right. Three places in the owner's steps break when read literally:

1. Trin 5 starts in a tab that trin 4 closed, and sends the owner back to one that is gone. Open a new tab in 5.1, or keep Cloudflare's open in 4.11.
2. Trin 13 misses the tap that opens the list of modes, and the line that "Counts for the leaderboard" must be on.
3. Say what to do if Claude cannot start the workflow: the five clicks the reviewer lists.
4. His nits: one action per line in 3.6; "Delete" or "Roll", one of them; the first battle on a new phone before the gear shows; and make the check for an existing `ATTEMPT_KEY` independent of whether wrangler prints JSON or a table (ask for the format the workflow reads, or match the bare name), with a line in the log that says "exists" or "created".

Then walk the whole document once as the owner, tab by tab, and write in your report which tab is open after each step. End with READY FOR REVIEW <commit>, push and stop.
