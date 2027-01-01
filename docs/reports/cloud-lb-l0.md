# BOARD-L0: the leaderboard's L0 checks without the account (item 41)

Branch `board-l0`, from `origin/main-ipy06f` at f3e0b07c (merged again at the later tip). Nothing here reaches a
player: no live code changed, the board stays off, no `SIM_VERSION`, golden, content-hash or save change.
`src/meta/board.ts` is untouched (no parity bug found).

## What I did

| Path | What |
|---|---|
| `tests/e2e/boardParity.spec.ts` | L0 criterion 1: bundles `server/test/l0/page.ts` (the recorder and the server's verifier) with Vite once, runs the same bundle in Node and in the browser under test. 50 runs (the L0 harness's set: 20 dates three days apart from 2026-12-01, Recruit/Veteran/Warlord in turn, autopilot tiers III/V/VII/IX, an emote every 30 s, a Retreat in one run of ten). Checks: the browser records the same 50 runs as Node byte for byte; the browser's verifier accepts all 50 Node runs; Node's verifier accepts all 50 browser runs. No Chromium launch flags, so it runs unchanged in WebKit and Firefox |
| `playwright.config.ts` | The Firefox project's `testMatch` also takes `boardParity.spec.ts`; the stale comment ("CI installs only Chromium and WebKit") now says CI installs all three. The WebKit project already runs every spec |
| `tools/boardSweep.ts` | L0 criterion 4, the pairings sweep |
| `tools/boardDaily.ts` | Item 58's offline Daily row |
| `tools/lib/boardPlay.ts`, `boardPool.ts`, `boardWorker.ts` | A leaderboard run played headless: built by `meta/board.ts boardRunSetup` exactly as the board builds it, stepped by `core/matchLoop`, the opponent created as the game creates it, side 0 a pilot (the AI at a tier or a `tools/proxies.ts` script), scored with `dayResult`; a small worker pool (reuses `worker-boot.mjs`) |
| `tools/test/boardL0.test.ts` | 9 unit tests: pairings, dates, nonces, a run's determinism and points, the sweep's jobs and bands, the Daily row's pairing, pass rule and folding |

Rerun: `npx tsx tools/boardSweep.ts` (about 25 min on 4 cores) and `npx tsx tools/boardDaily.ts` (about 4 min on one);
both write `reports/board-*.md|json` (git-ignored). The parity spec: `npx playwright test tests/e2e/boardParity.spec.ts`.

## Decisions where the brief left a choice

- **Parity spec reuses the server's own L0 page and run set** rather than a copy, so the spec, `npm run l0 -- parity`
  and the server can never test different code. Node is the reference (V8, as workerd).
- **The sweep plays each pairing on its own real dates** (the dates in 2027-01-01 + 730 days on which the board deals
  it; 7-21 dates per pairing), not a forged setup. So every run is one a player could meet, modifier included, and the
  tool calls `boardRunSetup` unchanged. Seeds cycle through the dates; nonces are fixed per seed index.
- **The cells:** Recruit = opponent II vs autopilot V (band: at least 50%), Warlord = opponent VIII vs autopilot VIII
  (band: at most 90%), as design 4.2 words them. "Three tiers" also asks for Veteran; it has no band, so I report
  opponent V vs autopilot V beside the others. A draw counts half a win (5 draws in 16,800 runs).
  "Borderline" flags a cell whose 95% interval holds the band's edge.
- **The Daily row:** `steady_ctrbank` (the skill board's two-rule script) against `steady` (the plain script), both on
  side 0 on identical (date, difficulty, nonce), 200 seeds per difficulty, dates spread over 2027. Judged on the pooled
  three difficulties with item 58 section 4's pass rule (point estimate at least 150 and the paired interval above 0);
  each difficulty is reported too. Item 58 does not say which difficulty; none passes, so the choice does not matter.

## What I measured

### Criterion 1: parity (Chromium here; WebKit and Firefox from CI)

Chromium 1243 headless against Node 22: **recordings identical 50/50, Chromium checks the Node runs 50/50, Node checks
the Chromium runs 50/50; 0 mismatches** (the test took 28 s). A negative check: deleting one command from one Node run
made the spec fail at once ("Node verifies its own runs"). WebKit and Firefox are not installed here
(`playwright install` is not allowed); CI's pull-request job installs all three and runs this spec in the `webkit`
and `firefox` projects, so those two answers come from CI after the orchestrator opens the PR.

### Criterion 4: the pairings sweep (dry run, content ae96420f, before merge15)

**54 of 56 pairings inside the bands: criterion 4 (at least 40) is met.** 16,800 runs, 25 min on 4 workers, no run
without an outcome. Outside: **boomsworth>moss** (Warlord 97%, 92-99) and **boomsworth>rook** (Warlord 93%, 86-97,
borderline). No Recruit pairing is hopeless (the lowest is 79%). Five more Boomsworth-army pairings are borderline at
Warlord (boomsworth>pip, >ledger, >twins, >tempest, and >rook above). Cells are "win % (95% interval)".

| Army > opponent | Dates | Recruit win (V vs II) | Veteran win (V vs V) | Warlord win (VIII vs VIII) | Points R / V / W | Inside | Borderline |
| --- | --- | --- | --- | --- | --- | --- | --- |
| boomsworth>moss | 13 | 95% (89-98) | 81% (72-87) | 97% (92-99) | 200 / 243 / 388 | no (W trivial) |  |
| boomsworth>rook | 16 | 100% (96-100) | 57% (47-66) | 93% (86-97) | 233 / 165 / 370 | no (W trivial) | yes |
| boomsworth>kettle | 12 | 98% (93-99) | 63% (53-72) | 72% (63-80) | 223 / 187 / 288 | yes |  |
| boomsworth>ledger | 11 | 98% (93-99) | 60% (50-69) | 85% (77-91) | 205 / 169 / 328 | yes | yes |
| boomsworth>pip | 19 | 97% (92-99) | 53% (43-62) | 86% (78-91) | 221 / 155 / 342 | yes | yes |
| boomsworth>tempest | 9 | 99% (95-100) | 68% (58-76) | 88% (80-93) | 221 / 200 / 347 | yes | yes |
| boomsworth>twins | 13 | 97% (92-99) | 51% (41-61) | 87% (79-92) | 226 / 141 / 349 | yes | yes |
| kettle>boomsworth | 15 | 97% (92-99) | 36% (27-46) | 24% (17-33) | 223 / 115 / 103 | yes |  |
| kettle>ledger | 13 | 93% (86-97) | 38% (29-48) | 47% (38-57) | 210 / 121 / 189 | yes |  |
| kettle>moss | 8 | 90% (83-94) | 41% (32-51) | 50% (40-60) | 194 / 118 / 197 | yes |  |
| kettle>pip | 11 | 94% (88-97) | 53% (43-62) | 49% (39-59) | 213 / 152 / 188 | yes |  |
| kettle>rook | 14 | 100% (96-100) | 54% (44-63) | 45% (36-55) | 259 / 171 / 173 | yes |  |
| kettle>tempest | 12 | 82% (73-88) | 26% (18-35) | 34% (25-44) | 178 / 80 / 135 | yes |  |
| kettle>twins | 9 | 99% (95-100) | 55% (45-64) | 57% (47-66) | 251 / 168 / 228 | yes |  |
| ledger>boomsworth | 15 | 97% (92-99) | 27% (19-36) | 14% (9-22) | 234 / 97 / 66 | yes |  |
| ledger>kettle | 21 | 79% (70-86) | 49% (39-59) | 44% (35-54) | 169 / 151 / 176 | yes |  |
| ledger>moss | 10 | 95% (89-98) | 84% (76-90) | 82% (73-88) | 221 / 267 / 335 | yes |  |
| ledger>pip | 17 | 96% (90-98) | 58% (48-67) | 80% (71-87) | 222 / 173 / 320 | yes |  |
| ledger>rook | 11 | 97% (92-99) | 75% (66-82) | 72% (63-80) | 235 / 229 / 287 | yes |  |
| ledger>tempest | 9 | 92% (85-96) | 61% (51-70) | 69% (59-77) | 218 / 197 / 281 | yes |  |
| ledger>twins | 21 | 95% (89-98) | 59% (49-68) | 78% (69-85) | 222 / 175 / 308 | yes |  |
| moss>boomsworth | 12 | 94% (88-97) | 19% (13-28) | 6% (3-12) | 214 / 63 / 31 | yes |  |
| moss>kettle | 12 | 98% (93-99) | 59% (49-68) | 43% (34-53) | 229 / 183 / 170 | yes |  |
| moss>ledger | 19 | 87% (79-92) | 10% (6-17) | 20% (13-28) | 186 / 34 / 77 | yes |  |
| moss>pip | 11 | 97% (92-99) | 37% (28-46) | 56% (46-65) | 231 / 104 / 214 | yes |  |
| moss>rook | 11 | 100% (96-100) | 47% (38-57) | 51% (41-61) | 238 / 131 / 198 | yes |  |
| moss>tempest | 8 | 98% (93-99) | 30% (22-40) | 29% (21-39) | 221 / 96 / 117 | yes |  |
| moss>twins | 17 | 96% (90-98) | 24% (17-33) | 57% (47-66) | 229 / 68 / 216 | yes |  |
| pip>boomsworth | 8 | 97% (92-99) | 39% (30-49) | 11% (6-19) | 245 / 145 / 56 | yes |  |
| pip>kettle | 11 | 96% (90-98) | 47% (38-57) | 47% (38-57) | 224 / 152 / 190 | yes |  |
| pip>ledger | 7 | 88% (80-93) | 40% (31-50) | 23% (16-32) | 219 / 136 / 96 | yes |  |
| pip>moss | 15 | 92% (85-96) | 42% (33-52) | 35% (26-45) | 214 / 140 / 147 | yes |  |
| pip>rook | 18 | 98% (93-99) | 24% (17-33) | 22% (15-31) | 249 / 73 / 93 | yes |  |
| pip>tempest | 13 | 99% (95-100) | 34% (25-44) | 29% (21-39) | 250 / 119 / 118 | yes |  |
| pip>twins | 21 | 98% (93-99) | 32% (24-42) | 49% (39-59) | 243 / 105 / 200 | yes |  |
| rook>boomsworth | 8 | 99% (95-100) | 28% (20-37) | 19% (13-28) | 232 / 101 / 86 | yes |  |
| rook>kettle | 17 | 90% (83-94) | 39% (30-49) | 50% (40-60) | 213 / 125 / 206 | yes |  |
| rook>ledger | 7 | 97% (92-99) | 34% (25-44) | 33% (25-43) | 223 / 114 / 135 | yes |  |
| rook>moss | 18 | 89% (81-94) | 54% (44-63) | 53% (43-62) | 202 / 173 / 220 | yes |  |
| rook>pip | 19 | 98% (93-99) | 80% (71-86) | 82% (73-88) | 243 / 246 / 332 | yes |  |
| rook>tempest | 11 | 99% (95-100) | 36% (27-46) | 27% (19-36) | 234 / 118 / 113 | yes |  |
| rook>twins | 11 | 99% (95-100) | 61% (51-70) | 67% (57-75) | 249 / 193 / 274 | yes |  |
| tempest>boomsworth | 15 | 99% (95-100) | 26% (18-35) | 15% (9-23) | 231 / 88 / 72 | yes |  |
| tempest>kettle | 9 | 98% (93-99) | 80% (71-87) | 71% (61-79) | 226 / 247 / 292 | yes |  |
| tempest>ledger | 9 | 96% (90-98) | 23% (16-32) | 22% (15-31) | 221 / 68 / 91 | yes |  |
| tempest>moss | 12 | 89% (81-94) | 71% (61-79) | 69% (59-77) | 194 / 224 / 275 | yes |  |
| tempest>pip | 14 | 96% (90-98) | 71% (61-79) | 83% (74-89) | 231 / 202 / 326 | yes |  |
| tempest>rook | 9 | 100% (96-100) | 62% (52-71) | 74% (65-82) | 245 / 179 / 292 | yes |  |
| tempest>twins | 11 | 98% (93-99) | 69% (59-77) | 73% (64-81) | 236 / 194 / 293 | yes |  |
| twins>boomsworth | 16 | 97% (92-99) | 33% (25-43) | 12% (7-20) | 231 / 119 / 55 | yes |  |
| twins>kettle | 13 | 82% (73-88) | 45% (36-55) | 48% (38-58) | 189 / 142 / 195 | yes |  |
| twins>ledger | 16 | 94% (88-97) | 26% (18-35) | 12% (7-20) | 221 / 96 / 55 | yes |  |
| twins>moss | 14 | 96% (90-98) | 63% (53-72) | 38% (29-48) | 218 / 203 / 159 | yes |  |
| twins>pip | 15 | 97% (92-99) | 72% (63-80) | 53% (43-62) | 231 / 215 / 208 | yes |  |
| twins>rook | 14 | 97% (92-99) | 47% (38-57) | 37% (28-47) | 244 / 146 / 150 | yes |  |
| twins>tempest | 10 | 99% (95-100) | 42% (33-52) | 27% (19-36) | 237 / 138 / 110 | yes |  |

| General | As army: R / V / W | As opponent: R / V / W | Pairings outside (army / opponent) |
| --- | --- | --- | --- |
| pip | 95 / 37 / 31 | 96 / 60 / 70 | 0 / 0 |
| kettle | 94 / 43 / 44 | 92 / 55 / 54 | 0 / 0 |
| moss | 96 / 32 / 37 | 92 / 62 / 61 | 0 / 1 |
| ledger | 93 / 59 / 63 | 93 / 33 / 35 | 0 / 0 |
| boomsworth | 98 / 62 / 87 | 97 / 30 / 14 | 2 / 0 |
| twins | 95 / 47 / 32 | 97 / 50 / 67 | 0 / 0 |
| rook | 96 / 47 / 47 | 99 / 52 / 56 | 0 / 1 |
| tempest | 97 / 57 / 58 | 95 / 42 / 43 | 0 / 0 |

Observations for the orchestrator (not part of the criterion):
- **Boomsworth's War Plan is the outlier as Today's army** (Warlord 87% mean over its pairings; 14% as the opponent).
  The content fix design 4.2 names is to leave out the two pairings (data); alternatively tune Boomsworth's plan.
- **Warlord has no floor.** The bands only stop "trivial"; some pairings are near-unwinnable for a tier VIII autopilot
  (Warlord min 6%, median 49%). A player's Warlord day then depends on the pairing more than on play. A lower band
  (say, at least 10%) would be a design decision, not mine.
- **Recruit is easy for tier V** (median 97%), as intended: the band only guards hopelessness.
- **Rerun after merge15.** If the Samurai Age adds a Daily General, the tool derives the pairings from content (nine
  Generals give 72); criterion 4's "40 of 56" would need restating.

### Item 58's Daily row

**Fail: the two-rule script out-scores the plain one by 22.4 points (95% interval 9.2 to 35.5), against a target of at
least 150.** 1,200 runs, 4 min. The gap is real (the interval excludes 0) but about a seventh of the target, and at
Warlord it is nothing (−4.4, −32.8 to 24.1).

| Difficulty | a − b points (95% CI) | Mean points a / b | Win a | Win b | Seeds a better / same / worse | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| recruit | 26.0 (13.9 to 38.0) | 207.4 / 181.5 | 92% (87-95) | 84% (78-88) | 132 / 2 / 66 | fail |
| veteran | 45.5 (21.2 to 69.7) | 135.1 / 89.7 | 45% (38-51) | 32% (25-38) | 122 / 32 / 46 | fail |
| warlord | -4.4 (-32.8 to 24.1) | 83.8 / 88.2 | 21% (15-27) | 24% (19-30) | 97 / 44 / 59 | fail |
| all | 22.4 (9.2 to 35.5) | 142.1 / 119.8 | 52% (48-56) | 47% (43-51) | 351 / 78 / 171 | fail |

Reading: against the Daily's AI, counter-picking and banking raise the win rate by 8-13 points at Recruit and Veteran
and not at all at Warlord, so a day's points still measure the pairing and the dice far more than decisions. Item 58
sets this row as a condition "before the board opens", so as measured it blocks opening the board, and the fix lies
with item 58's depth changes, not with the board. I also note a doubt about the target itself: a win and a loss differ
by roughly 200-400 points, so +150 on average needs the better script to win about half its seeds more often than the
plain one; that is a very high bar next to SK1's guard, which asks the two-rule script to beat the plain one at least 85% head to head in a mirror, not against the AI.
Whether 150 is the intended number is a question for the orchestrator (question 2).

## What is not done

- WebKit and Firefox parity: needs the CI run on the pull request (spec ready).
- Criterion 2 (the CPU limit) still needs the probe on the owner's Cloudflare account; not in this package.
- The sweep's rerun after merge15.

## Questions for the orchestrator

1. Leave out boomsworth>moss and boomsworth>rook from the pairing list (design 4.2's data fix), or ask for a Boomsworth
   plan change? And should Warlord get a lower band?
2. The Daily row fails by a wide margin. Is 150 the intended target (see the reading above), and does the board wait
   for item 58's changes to pass it?

READY FOR REVIEW 4bffb463 (the report's own last edit follows it)
