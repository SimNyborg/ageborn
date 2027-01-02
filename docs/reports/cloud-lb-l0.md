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
borderline). No Recruit pairing is hopeless (the lowest, ledger>kettle, reads 79% here and 68% over 400 new runs in the review). Five more Boomsworth-army pairings are borderline at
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

Reading (corrected by the round 1 review, docs/feedback/board-l0.md): this row measures a leaderboard run as
`boardRunSetup` builds it today, with the Field and Fort slots empty on both sides. SK1 is measured with the Field slot
filled, so the two rows are not comparable. The review filled the slots and the gap rose from about 25 to about 77
points, so the first fix is the board's own setup. The review also retires the 150 target, which cannot be reached at
the win rates item 58 allows.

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


---

# BOARD-SLOTS (round 2): leaderboard runs play both slots

Items 2-8 of the round 1 review's "Next step", on `board-l0` (main-ipy06f merged in first). The board stays off while
`VITE_BOARD_URL` is not set. Findings 1-3 of the round 1 review are corrected in the text above.

## What I did

| Path | What |
|---|---|
| `src/meta/board.ts` | `boardRunSetup` no longer calls the power and fort match rules with a `null` save. Every age on both sides gets Home and Field from the General's plan (the age's starter when the plan has none, the card is of another age or slot, or unreleased) and the Fort from `botFortCard`: the opponent at its own tier, Today's army at tier VIII on every difficulty (`BOARD_ARMY_FORT_TIER`), the age's wall if the AI names none. The opponent's own Home powers are no longer swapped for starters. New: `BOARD_RULES_VERSION = 2`, `boardVersionId(hash, sim)` = `<hash>.<SIM_VERSION>.b2`, `boardRunsOpen(save)` (Field and Fort slots both open) |
| `src/app/metaUi.ts`, `server/shared/engine.ts` | The version id through `boardVersionId` in both. In `metaUi` also one condition: the board's Daily (Today's army) only when `boardRunsOpen` (item 4 needs it; otherwise the Daily built there is the one players have today) |
| `src/ui/screens/board/model.ts`, `shared/MatchStarter.tsx`, `home/plate.tsx` | `boardRunsOpen(save)` from the Army's own slot checks (`fieldSlotOpen`, `fortSlotOpen`; the UI may not import meta). Before the slots open: no counted run is asked for, the War Plan check stays, the Daily card shows the normal deck and one line instead of the board line and Today's army |
| `src/i18n/ui.en.json` | `ui.board.opensWithSlots`: "Leaderboard runs open once your Field and Fort slots do." |
| `src/app/test/boardRules.test.ts` (new) | No empty Home, Field or Fort on 60 dates × 3 difficulties, both sides; Today's army the same at every difficulty; `boardRunsOpen`; the version id; six pinned runs (two per difficulty, final hash, tick, points) and the points table, failing with "raise BOARD_RULES_VERSION" |
| `src/ui/screens/test/board.test.tsx` | The two start tests get the slot flags; a new test for the closed state (the line, no switch, no army, the server never asked) |
| `src/dev/screens/page.tsx` | The three Home board variants get the slot flags; a new variant `home-daily-board-later` |
| `tools/boardDaily.ts` | Rebuilt as the review's gate: `--floor`, `--season best/days`, each script with its own dice, all three difficulties per date, raw runs in the JSON, seeded bootstrap over dates with the board's season rule (best 10 day values, a day's value its best run), the old paired gap reported without a bar |
| `tools/boardSweep.ts` | Warlord also out under 10%; the keep floor `ceil(n × 40 / 56)` (finding 7); at least 4 armies per opponent; borderline banded cells replayed with 400 runs (`--replay`), the point estimate then decides |
| `tests/e2e/boardParity.spec.ts` | `retries: 0` (finding 6) |
| `docs/design-history/item41-…md` 4.2, 4.4; `item58-…md` 3.5 | The rulings written in (item 8) |

The scripts I used are the two tools (commands below), `npm run l0 -- cpu|parity` in `server/`, and a Playwright script
for the screenshots (it writes a `mid` fixture save with the two slot flags into localStorage, opens the game with
`?boardUrl=http://127.0.0.1:9`, so the board is on but unreachable and every Daily is a practice run with Today's army,
and presses Battle). No list of left-out pairings was needed, so `src/content` is untouched.

## The Daily players have today does not change

- `boardRunSetup` is called only from `app/board/setup.ts`, which `metaUi` reaches only while the board is switched on
  (`board` exists only with `VITE_BOARD_URL`) and now also only with both slots open. The UI changes sit behind
  `services.board`, which is absent without the switch.
- Content hash ae96420f, `SIM_VERSION` 10.1.0 and `SAVE_VERSION` 18 are unchanged. The goldens, determinism and replay
  tests pass in the whole suite: 12,134 passed, 3 skipped.

## Measured, with the slots filled beside the old numbers

### The pairings sweep (16,800 runs, 100 per cell, the same dates and nonces as round 1)

**56 of 56 pairings inside the bands (Warlord now 10-90%); criterion 4 met; 7 armies left per opponent; no borderline
cell, so nothing replayed.**

| Cell | Slots empty (round 1): min / median / max | Both slots filled |
|---|---|---|
| Recruit, V vs II | 79 / 97 / 100% | 82 / 99 / 100% |
| Veteran, V vs V | 10 / 47 / 84% | 17 / 52 / 83% |
| Warlord, VIII vs VIII | 6 / 49 / 97% | 16 / 49 / 84% |
| Pairings inside | 54 of 56 (Warlord 10% floor not yet in force) | 56 of 56 |

boomsworth>moss went from 97% to 77% at Warlord, boomsworth>rook from 93% to 66%, moss>boomsworth from 6% to 40%.

| General | As army: R / V / W | As opponent: R / V / W | Pairings outside (army / opponent) |
| --- | --- | --- | --- |
| pip | 99 / 41 / 35 | 99 / 61 / 61 | 0 / 0 |
| kettle | 97 / 63 / 61 | 94 / 39 / 41 | 0 / 0 |
| moss | 98 / 39 / 34 | 99 / 64 / 67 | 0 / 0 |
| ledger | 97 / 55 / 59 | 98 / 48 / 45 | 0 / 0 |
| boomsworth | 99 / 48 / 65 | 100 / 55 / 42 | 0 / 0 |
| twins | 98 / 50 / 37 | 99 / 52 / 66 | 0 / 0 |
| rook | 98 / 50 / 50 | 100 / 53 / 51 | 0 / 0 |
| tempest | 100 / 64 / 65 | 98 / 37 / 32 | 0 / 0 |

<details><summary>All 56 pairings</summary>

| Army > opponent | Dates | Recruit win (V vs II) | Veteran win (V vs V) | Warlord win (VIII vs VIII) | Points R / V / W | Inside | Borderline |
| --- | --- | --- | --- | --- | --- | --- | --- |
| boomsworth>kettle | 12 | 99% (95-100) | 36% (27-46) | 41% (32-51) | 226 / 105 / 167 | yes |  |
| boomsworth>ledger | 11 | 99% (95-100) | 55% (45-64) | 70% (60-78) | 216 / 156 / 269 | yes |  |
| boomsworth>moss | 13 | 100% (96-100) | 57% (47-66) | 77% (68-84) | 218 / 172 / 306 | yes |  |
| boomsworth>pip | 19 | 98% (93-99) | 52% (42-62) | 72% (63-80) | 220 / 151 / 281 | yes |  |
| boomsworth>rook | 16 | 99% (95-100) | 42% (33-52) | 66% (56-75) | 233 / 123 / 260 | yes |  |
| boomsworth>tempest | 9 | 99% (95-100) | 48% (38-58) | 55% (45-64) | 219 / 139 / 211 | yes |  |
| boomsworth>twins | 13 | 99% (95-100) | 44% (35-54) | 71% (61-79) | 228 / 132 / 280 | yes |  |
| kettle>boomsworth | 15 | 100% (96-100) | 60% (50-69) | 72% (63-80) | 240 / 179 / 283 | yes |  |
| kettle>ledger | 13 | 91% (84-95) | 67% (57-75) | 55% (45-64) | 215 / 218 / 225 | yes |  |
| kettle>moss | 8 | 97% (92-99) | 54% (44-63) | 75% (66-82) | 215 / 160 / 301 | yes |  |
| kettle>pip | 11 | 99% (95-100) | 65% (55-74) | 46% (37-56) | 232 / 205 / 183 | yes |  |
| kettle>rook | 14 | 100% (96-100) | 80% (71-87) | 53% (43-62) | 265 / 260 / 218 | yes |  |
| kettle>tempest | 12 | 91% (84-95) | 32% (24-42) | 50% (40-60) | 191 / 94 / 188 | yes |  |
| kettle>twins | 9 | 99% (95-100) | 80% (71-87) | 76% (67-83) | 258 / 270 / 320 | yes |  |
| ledger>boomsworth | 15 | 100% (96-100) | 46% (37-56) | 34% (25-43) | 246 / 149 / 146 | yes |  |
| ledger>kettle | 21 | 82% (73-88) | 37% (28-47) | 50% (40-60) | 185 / 110 / 204 | yes |  |
| ledger>moss | 10 | 100% (96-100) | 83% (74-89) | 84% (76-90) | 234 / 269 / 349 | yes |  |
| ledger>pip | 17 | 99% (95-100) | 61% (51-70) | 67% (57-75) | 243 / 190 / 267 | yes |  |
| ledger>rook | 11 | 100% (96-100) | 61% (51-70) | 65% (55-74) | 250 / 182 / 259 | yes |  |
| ledger>tempest | 9 | 100% (96-100) | 41% (32-51) | 43% (34-53) | 244 / 132 / 178 | yes |  |
| ledger>twins | 21 | 97% (92-99) | 57% (47-66) | 69% (59-77) | 233 / 171 / 273 | yes |  |
| moss>boomsworth | 12 | 98% (93-99) | 47% (38-57) | 40% (31-50) | 221 / 142 / 156 | yes |  |
| moss>kettle | 12 | 97% (92-99) | 43% (34-53) | 25% (18-34) | 228 / 130 / 101 | yes |  |
| moss>ledger | 19 | 97% (92-99) | 17% (11-26) | 31% (23-41) | 212 / 54 / 123 | yes |  |
| moss>pip | 11 | 99% (95-100) | 45% (36-55) | 41% (32-51) | 231 / 131 / 161 | yes |  |
| moss>rook | 11 | 100% (96-100) | 45% (36-55) | 42% (32-51) | 233 / 131 / 164 | yes |  |
| moss>tempest | 8 | 99% (95-100) | 41% (32-51) | 17% (11-26) | 227 / 113 / 66 | yes |  |
| moss>twins | 17 | 97% (92-99) | 32% (24-42) | 44% (35-54) | 225 / 90 / 170 | yes |  |
| pip>boomsworth | 8 | 100% (96-100) | 51% (41-61) | 22% (15-31) | 243 / 166 / 98 | yes |  |
| pip>kettle | 11 | 96% (90-98) | 45% (36-55) | 48% (38-58) | 233 / 135 / 194 | yes |  |
| pip>ledger | 7 | 99% (95-100) | 44% (35-54) | 35% (26-45) | 242 / 148 / 145 | yes |  |
| pip>moss | 15 | 100% (96-100) | 56% (46-65) | 46% (37-56) | 229 / 173 / 191 | yes |  |
| pip>rook | 18 | 100% (96-100) | 24% (17-33) | 28% (20-37) | 255 / 74 / 119 | yes |  |
| pip>tempest | 13 | 99% (95-100) | 26% (18-35) | 16% (10-24) | 245 / 86 / 68 | yes |  |
| pip>twins | 21 | 99% (95-100) | 39% (30-49) | 53% (43-62) | 244 / 124 / 218 | yes |  |
| rook>boomsworth | 8 | 100% (96-100) | 60% (50-69) | 45% (36-55) | 232 / 183 / 186 | yes |  |
| rook>kettle | 17 | 92% (85-96) | 21% (14-30) | 39% (30-49) | 217 / 67 / 158 | yes |  |
| rook>ledger | 7 | 99% (95-100) | 57% (47-66) | 43% (34-53) | 230 / 186 / 180 | yes |  |
| rook>moss | 18 | 98% (93-99) | 55% (45-64) | 55% (45-64) | 222 / 172 / 225 | yes |  |
| rook>pip | 19 | 100% (96-100) | 67% (57-75) | 71% (61-79) | 245 / 207 / 284 | yes |  |
| rook>tempest | 11 | 99% (95-100) | 32% (24-42) | 24% (17-33) | 229 / 93 / 94 | yes |  |
| rook>twins | 11 | 100% (96-100) | 59% (49-68) | 71% (61-79) | 249 / 184 / 290 | yes |  |
| tempest>boomsworth | 15 | 100% (96-100) | 51% (41-61) | 46% (37-56) | 236 / 155 / 186 | yes |  |
| tempest>kettle | 9 | 99% (95-100) | 64% (54-73) | 48% (38-58) | 241 / 193 / 194 | yes |  |
| tempest>ledger | 9 | 100% (96-100) | 68% (58-76) | 66% (56-74) | 234 / 200 / 264 | yes |  |
| tempest>moss | 12 | 100% (96-100) | 69% (59-77) | 72% (63-80) | 228 / 205 / 292 | yes |  |
| tempest>pip | 14 | 100% (96-100) | 70% (60-78) | 78% (69-85) | 244 / 205 / 309 | yes |  |
| tempest>rook | 9 | 100% (96-100) | 75% (65-82) | 71% (61-79) | 252 / 217 / 285 | yes |  |
| tempest>twins | 11 | 100% (96-100) | 55% (45-64) | 75% (66-82) | 244 / 164 / 296 | yes |  |
| twins>boomsworth | 16 | 100% (96-100) | 68% (58-76) | 37% (28-47) | 239 / 207 / 151 | yes |  |
| twins>kettle | 13 | 90% (83-94) | 30% (22-40) | 39% (30-49) | 210 / 89 / 154 | yes |  |
| twins>ledger | 16 | 100% (96-100) | 30% (22-40) | 18% (12-27) | 230 / 101 / 77 | yes |  |
| twins>moss | 14 | 99% (95-100) | 71% (61-79) | 57% (47-66) | 228 / 213 / 224 | yes |  |
| twins>pip | 15 | 99% (95-100) | 70% (60-78) | 54% (44-63) | 239 / 217 / 214 | yes |  |
| twins>rook | 14 | 99% (95-100) | 43% (34-53) | 33% (25-43) | 250 / 127 / 137 | yes |  |
| twins>tempest | 10 | 100% (96-100) | 36% (27-46) | 21% (14-30) | 237 / 107 / 83 | yes |  |

</details>

### The skill gate (`nice -n 19 npx tsx tools/boardDaily.ts --seeds 800 --from 2031-01-01 --days 800 --floor cheap_spam --season 10/30 --workers 1`)

7,200 runs on dates nobody used before, 36 min. **Gate: pass.**

| Row | Bar | Measured | Verdict |
| --- | --- | --- | --- |
| One day, pooled: a places above b | ≥ 60%, interval above 55%, no difficulty under 50% | 74% (72-76); R 64, V 79, W 78% | pass |
| Season, best 10 of 30: a over b | ≥ 80%, lower bound ≥ 65% | 100% (99-100) | pass |
| Season: a over cheap_spam | ≥ 95% | 100% (100-100) | pass |

| Row | Slots empty (review, 300 dates) | Both slots filled (this run, 800 dates) |
|---|---|---|
| One day, pooled | 65% (±3) | 74% (72-76) |
| One day at Warlord | 59% (±5) | 78% (75-81) |
| Season, a over b | 76% (46-91) | 100% (99-100) |
| Paired gap, pooled | +25.5 points | +74.5 (68.3 to 80.7) |
| Paired gap, Warlord | −5.3 | +92.6 (79.1 to 106.2) |
| Warlord win, a / b | 20 / 25% | 33 / 10% |

| Difficulty | a − b points (95% CI) | a above b on the day | Win steady_ctrbank | Win steady | Win cheap_spam |
| --- | --- | --- | --- | --- | --- |
| recruit | 21.1 (16.8 to 25.5) | 64% (61-67) | 99% (97-99) | 94% (92-95) | 71% (68-74) |
| veteran | 109.7 (98.5 to 121.0) | 79% (76-82) | 52% (49-55) | 15% (13-18) | 3% (2-4) |
| warlord | 92.6 (79.1 to 106.2) | 78% (75-81) | 33% (29-36) | 10% (8-12) | 3% (2-4) |
| all | 74.5 (68.3 to 80.7) | 74% (72-76) | 61% | 40% | 26% |

The round 1 row (+22.4) and this gate differ in more than the slots: separate dice per script and new dates. The
empty-slot column is the review's measurement, not rerun here.

### The server's cost per check (`npm run l0 -- cpu --runs 100` in `server/`, same machine, back to back)

| Tier | Slots empty: mean / p95 / max CPU ms | Both slots filled | µs per tick, empty / filled | 5 ms slices p95, empty / filled |
|---|---|---|---|---|
| II (Recruit) | 152 / 281 / 399 | 154 / 262 / 327 | 14.7 / 16.0 | 57 / 53 |
| V (Veteran) | 218 / 415 / 616 | 220 / 325 / 391 | 17.1 / 16.8 | 83 / 65 |
| VIII (Warlord) | 252 / 418 / 616 | 230 / 374 / 774 | 18.9 / 17.1 | 84 / 75 |

No change beyond noise: Field powers and forts do not make a check dearer. The run's commands are the same size (about
1 KB gzipped). This machine is faster than round 0's (Warlord mean 511 ms there), so only the pair compares.

### Parity

Chromium: the spec passes, and `npm run l0 -- parity --runs 50`: recordings identical 50/50, every check 50/50, 0
mismatches. The recorded runs now contain `fort` commands, which round 1's never did, so this is the first parity run
with forts in play. WebKit and Firefox need CI (item 7): this is the run that counts.

## Screenshots

`docs/reports/board-slots/`: `daily-before-slots-844.jpg` (the Daily card before the slots open: the one line, the
normal deck), `daily-slots-open-844.jpg` (switch, rules line, Today's army), `board-practice-run-844.jpg` (a board run
with the Fort card and the Home and Field buttons on the right). 1280x720 was checked too, not committed; the line
wraps differently there. The line uses the plate's existing description style; nothing new to animate.

## Found, not fixed (not my files)

- `server/` typecheck fails on main: `server/board/commands.ts:30` has no entry for the `turretRank` command that
  item 12 added to the contract. The server's 38 tests still pass. If turret ranks reach live play, a board run that
  uses one is not accepted by the whitelist. For the server's owner.

## Not done

- WebKit and Firefox parity (CI; e2e-probe for WebKit).
- After merge15: the sweep, the gate and parity again.
- The Cloudflare items (10-12).

## Questions for the orchestrator

None open: every ruling was measurable and holds on the real builder.

READY FOR REVIEW 338f8cac (the report's own last edit follows it)

---

# BOARD-SLOTS-2 (round 3): the board before the slots open, and the last fixes before it opens

The "Next step for the builder" list of the BOARD-SLOTS review, items 1-5, on `board-l0` with main-ipy06f merged in
first. The board stays off while `VITE_BOARD_URL` is not set; no rule changes, so `BOARD_RULES_VERSION` stays 2 and no
sweep or gate was rerun.

## 1. One answer from the service (findings 1, 3, 5, 6)

- `BoardService.runsOpen()` (meta's `boardRunsOpen`: Field and Fort slots both open) is the one answer; `chance()`
  answers `{ kind: 'practice', why: 'slots' }` first when it is false. `BoardUi` and the fixture carry it (new fixtures
  `closed` and `closedJoined`). The UI's copy of `boardRunsOpen` is gone; Home, MatchStarter, the Leaderboard screen,
  the Progress card, the Join sheet and `metaUi` (the Daily's setup and `noteLocal`) all read `runsOpen()`.
- While closed the Daily card is exactly today's card (the closed branch and `ui.board.opensWithSlots` are removed).
  The Leaderboard screen keeps its boards readable and shows "Leaderboard runs open at War Path Bronze 4 or 400
  trophies." in its status line, joined or not (`ui.board.opensAt` with the Army's own `army.fortSlot.locked`); no
  Today's army, no "Play the Daily", no Join. The Progress card shows no Join. The Join sheet, if a code move ever
  lands there closed, says the opening line instead of "Your first Daily run ... now counts".
- `noteLocal` runs only when `runsOpen()`: a Daily with the player's own deck is never placed against Today's army.
- Tests: `src/app/test/boardGate.test.ts` (new) plays the app over the four flag states: closed, the Daily's setup and
  brain equal the board-off ones; open, they differ; and a run start sends `boardVersionId(hash, sim)`. Removing the
  gate in `metaUi` fails three of its five tests (checked). `src/ui/screens/test/board.test.tsx`: the closed Home card
  equals the board-off card and asks no server; the closed Leaderboard screen (both fixtures) and Progress card; the
  opening line's text. Design 4.4 is updated with the new text.

## 2. The version guard (findings 2, 7)

- `src/app/test/boardRules.test.ts` now pins, keyed by `boardVersionId(content.hash, SIM_VERSION)`
  (`ae96420f.10.1.0.b2`): a digest of every setup for 366 dates × 3 difficulties (`config.content` left out), and six
  played runs on dates where all eight Daily Generals and all six modifiers play. An unknown id fails with "the game
  version moved: add a pin"; the same id with other results fails with "raise BOARD_RULES_VERSION". The pin is no
  longer compared with itself. Timeout 120 s; the file takes about 10 s here.
- Checked: swapping two troops in Captain Kettle's War Plan (content hash unchanged) fails the pin with "raise
  BOARD_RULES_VERSION".
- The "same army at every difficulty" test loops over 366 dates on the live content and on `mintContentFor()`; a
  comment says the army's Fort tier only picks the kind of fort.

## 3. The previous engine and `turretRank` (findings 4, 9)

- `server/scripts/prev-engine.mjs` appends a `boardVersionId` returning `<hash>.<SIM_VERSION>` to an old tree that
  has none, and lists it in `added`. Built: `--ref 80cc1df1` and main at `af76cfbe` both build (`added: ["meta/board
  boardVersionId"]`, 1.53 MB). (`origin/main` is not a local ref in this container; the fetched main was used.)
- `server/board/commands.ts` accepts `turretRank: { mount: INT(0, 3), branch: INT(0, 1) optional }`, with four cases
  in `server/test/board/pure.test.ts`. `npm run typecheck` in `server/` is clean now; `npm test` 38 of 38.

## 4. Before the board opens (findings 10, 11, 12, nits 8)

- 10: a view made stale (joining, leaving, a run landing) keeps its `fetchedAt` and gets `stale: true`; `load()`
  refetches a stale copy, and the open Leaderboard screen reloads when its view turns stale. Test in
  `boardService.test.ts`.
- 11: `chance()` no longer reads a stored `online: false`; only `navigator.onLine` makes the card say offline. A failed
  start plays as practice, and the next Play asks the server again. Test in `boardService.test.ts`.
- 12: the not-joined Home line is the day's own line, with the Join button kept ("practiceNotJoined" removed); the
  rule line reads "No pause, even in another tab." (one line at 667x375, see the shot); the switch and the links are
  48 px; a counted run's Retreat confirmation says "Counts as a loss and uses today's leaderboard run."
  (`ui.board.retreatBody`, through a `retreatBody` prop on `PauseCard`, only for a running leaderboard run).
- 8: `boardDaily` uses `seasonTotal` when the count is the board's own, throws on a repeated date, gives each
  difficulty its own nonce, and reports the one-difficulty season row (no bar); `boardSweep` saves raw runs with date,
  difficulty, nonce and tier, defaults to `--days 2190`, and the misplaced comment moved.

## 5. Screenshots (the real game)

Taken in the dev build with `?boardUrl` pointing at a Playwright-served fake board (rows from the real word lists)
and fixture saves written to localStorage: Field open and Fort closed (260 trophies), or both open (1,020). All three
viewports (844x390, 1280x720, 667x375) were checked for every state; committed, small, in `docs/reports/board-slots/`:
`slots2-closedNew-home-844` (today's card), `slots2-open-home-667` (switch, rule line on one line, Today's army),
`slots2-closedNew-leaderboard-844` and `slots2-closedJoined-leaderboard-667` (the opening line, no army, no Join, no
Play), `slots2-open-leaderboard-1280` (army, rule line, Play the Daily), `slots2-closedNew-progress-844` (no Join)
and `slots2-openNew-progress-844` (Join). The two gallery pictures of round 2 are removed.

## Checks

Root typecheck and lint clean; the server's typecheck clean and its 38 tests pass; the board tests (service, gate,
rules, screens, tools) pass. The whole suite: 12,145 passed, 3 skipped; the production build passes.

## Not done

- WebKit and Firefox parity (CI, after the merge).
- After merge15: the sweep (`--days 2190`), the gate, the one-difficulty row, parity and fresh pins.
- The Cloudflare items.

READY FOR REVIEW f01f5f2e (the report's own last edit follows it)

---

# BOARD-SLOTS-3 (round 4): the screens before opening, and the owner's opening steps

The ten rulings and the code points of the BOARD-SLOTS-2 verdict, on `board-l0` with main-ipy06f merged in first. The
board stays off while `VITE_BOARD_URL` is not set; no rule changes, so no sweep, gate or new pins.

## Rulings

| No. | What I built |
|---|---|
| 1 | `boardShown(board)` (runs open, or joined) in `board/model.ts`. Without it there is no Progress card, no Settings panel and no "real players" line in About. A joined player with closed runs keeps both; the Season tab then shows the opening line instead of the season rule, and the under-13 note shows only when open |
| 2 | Settings: the "Leaderboard" button is gone in every state; the line is "Have a call sign on another device? Move it here with a board code." |
| 3 | "No runs yet today." |
| 4 | "See the board" on the Daily card uses `router.go`, so the board opens over Home and Back returns there |
| 5 | The card's two links are the shared `<Button kind="secondary" size="s">`; the `.hub-board__link` rules are deleted |
| 6 | "Counts as a loss. No rewards, and your leaderboard run at this difficulty is used." |
| 7 | "Leave in Settings at any time. Everything is deleted." It fits at 667x375 (`slots3-openNew-join-667.jpg`). It stays true: Leave deletes the account, its rows and every trace of the public id (the server's Leave tests, 38 of 38) |
| 8 | Home's "Join the leaderboard" opens the Join sheet over Home; the sheet stays open through its last step, and a finished join lands on the board (stack `home, leaderboard`) |
| 9 | The small Retry is 44 px high; the word arrows are 44 px wide |
| 10 | "No pause, even in another tab." is not drawn on the Leaderboard screen at any size (Home and the run say it); the Join sheet's closed branch is deleted |

## Code

- Tests for every behaviour from the code review's finding 2 that still exists: the `noteLocal` gate (`boardGate.test.ts`
  plays a practice Daily to its result, closed and open; removing the gate fails it, checked), the open screen's
  reload of a stale view, `stale: true` with the time kept when a run lands, the counted Retreat line (and the normal
  one in practice), and the MatchStarter gate (closed: a broken War Plan blocks Play; open: no check, the server is
  asked). The Join sheet's closed line no longer exists.
- The comment at `BOARD_ARMY_FORT_TIER` in `src/meta/board.ts` (comment only); the RAISE message adds "or SIM_VERSION,
  if the sim changed".
- `BoardState.online` is removed (nothing read it); the service keeps only the guard's budget from answers.
- A run's start gives up after 5 s (`START_TIMEOUT_MS`, the other requests keep 15 s) and the Daily then plays as
  practice; tested with fake timers.
- A view made stale while its own load is in flight stays stale (a counter of stale marks); tested.

## The owner's opening steps

`docs/board-opening-steps.md`, in plain Danish: the free Cloudflare account, the `workers.dev` name, the API token and
account id, the two GitHub secrets, what to tell Claude (never the token), the game's contact address, how to check
`/v1/status`, the test on a PC and a phone, and how to close the board again (through Claude, or in Cloudflare's
dashboard with `BOARD_MODE` = `off` or `readonly`), plus what to do if a token leaks. The Cloudflare and GitHub button
names are from the design's section 7 and may have moved; the text says so.

## Proof that nothing changes with the board off

Every change sits behind `services.board` (absent without the switch) or in board-only code (`src/app/board`, the
board screens, `boardShown`). `src/sim`, `ai`, `core`, `content`, `save` and `contracts` are untouched; `src/meta`
only gets a comment. Content hash ae96420f, SIM_VERSION 10.1.0 and SAVE_VERSION 18 are unchanged, and the whole suite
passes (line below), goldens included.

## Screenshots

Checked in the real dev build with a fake board at 844x390, 1280x720 and 667x375; committed: `slots3-openNew-home-844`
(the day's line and the small Join button), `slots3-openNew-join-667` (the sheet fits, the new promise on one line),
`slots3-closedJoined-season-844` (the opening line in place of the season rule).

## Checks

Root typecheck and lint clean; the whole suite 12,308 passed, 3 skipped; the production build passes. The server is untouched in this round.

READY FOR REVIEW 172911d6 (the report's own last edit follows it)

---

# BOARD-SLOTS-4 (round 5): the owner's steps, the deploy workflow, the server in CI

Items 1-7 of the BOARD-SLOTS-3 verdict, on `board-l0` with main-ipy06f merged in first. Nothing a player sees changes
while the board is off (only one CSS rule inside `.hub-board`, which exists only with the switch on).

1. **`docs/board-opening-steps.md`** is rewritten with one action per numbered line and a "Nu ser du …" line after
   each step that changes the page, with the button names the orchestrator looked up (token route and the account-page
   alternative, "Account Details" and "Copy account ID", "Your subdomain" with "Change", "Variables and Secrets" with
   "Deploy", GitHub's "Secrets" tab). The closing part no longer repeats a step; the comma after "Tjek" is the same
   everywhere; button names are kept in English as the pages show them.
2. **`ATTEMPT_KEY`:** one line in "Det vigtigste først": the deploy makes the server's own key on the first deploy and
   puts it straight into Cloudflare; nobody sees or types it. The workflow does exactly that (below).
3. **The second device:** trin 10 moves the progress with the game's own backup (Settings, "Save", "Copy save code",
   "Copy"; on the phone "Import save", paste, "Import save"), before joining, so the two devices get separate call
   signs; or skip it if both devices are far enough.
4. **Emergency off survives the next deploy:** Wrangler deletes dashboard values at a deploy unless `keep_vars` is set.
   Instead of `keep_vars`, every deploy sets `BOARD_MODE` explicitly from its own input, which is `off` by default.
   So an owner's dashboard "off" can only be undone by someone deliberately starting a deploy with `open`; the text
   says so.
5. **`.github/workflows/deploy-board.yml`:** `workflow_dispatch` only (no push trigger), job limited to
   `SimNyborg/ageborn` on `main` (and dispatch needs write access, so a fork cannot start it), a gate that does
   nothing until both secrets exist, then `npm ci`, the server's typecheck, tests and `check:free`, an optional
   previous-release engine (`previous` input), `wrangler deploy --var BOARD_MODE:<mode>`, `ATTEMPT_KEY` made once
   with `openssl rand -hex 32` piped into `wrangler secret put` and never printed, and a smoke check of the live
   version id and mode. The free plan's limits are in its header comment. Checked: the YAML parses, and the
   installed Wrangler has `--var` and the `--keep-vars` behaviour described. It cannot run here (no secrets).
6. **The server in CI:** a step at the end of the `check` job in `ci.yml`: `npm ci` in `server/`, both typecheck
   configs, the 38 tests and `check:free`; `setup-node` caches both lockfiles. Locally the whole step took 18 s.
7. **Home's board links at 568x320:** the short-screen rule took the plate's small buttons to a 36 px hit; inside
   `.hub-board` the hit stays 44 px (the face stays small). Measured in the real game at 568x320: the Join button
   44 px, the plate 60-258 with no overflow (`slots4-openNew-home-568.jpg`).

**For the orchestrator (not this package's files):** at 568x320 Home's mode switcher sits under the tab bar (the
review's finding 3); visible in the same picture.

## Checks

Root typecheck and lint clean; the whole suite 12,400 passed, 3 skipped; the production build passes; the server step (typecheck, 38 tests, check:free) passes locally.

READY FOR REVIEW d6819e72 (the report's own last edit follows it)

---

# BOARD-SLOTS-4 fix (round 6): the owner's steps read literally

The text fixes of the BOARD-SLOTS-4 verdict (3728db0f), with main-ipy06f merged in first.

- **Tabs (1):** trin 3 ends by keeping the Cloudflare tab open; trin 4 works in a new GitHub tab and now ends with "two
  tabs open, keep both"; trin 5 starts in the Cloudflare tab, copies the id, pastes in the GitHub tab, and only then
  closes Cloudflare. The leaked-key part opens its own GitHub tab.
- **The Daily (2):** trin 13 now has the tap on the mode button left of the big "Battle" button, the "Daily" choice,
  and a check that "Counts for the leaderboard" is on (green).
- **If Claude cannot start the deploy (3):** under trin 6, the six lines (GitHub tab, "Actions", "Deploy the
  leaderboard", "Run workflow", choose the mode, the green "Run workflow") and "check as in trin 8"; trin 9 and "Den
  nemme måde" point to them with `open` and `off`.
- **Nits (4):** 3.6 is two lines (open the list, pick the account); the leaked key uses "Delete" only, then a new key
  as in trin 3; trin 10 says to play the first battle on a new phone before the gear shows; the workflow asks
  `wrangler secret list --format json` and matches the bare name `ATTEMPT_KEY`, and logs "ATTEMPT_KEY exists." or
  "ATTEMPT_KEY created." (`--format json` checked in the installed Wrangler).

**Walked as the owner, tab by tab:**

| Step | Open tabs afterwards |
|---|---|
| Trin 1-2 | Cloudflare |
| Trin 3 | Cloudflare (the token shown, kept open) |
| Trin 4 | Cloudflare, GitHub (the token pasted into the first secret) |
| Trin 5 | GitHub (the id copied from Cloudflare, pasted, then Cloudflare closed: no token on screen) |
| Trin 6 | GitHub (used again only if Claude asks the owner to run the deploy) |
| Trin 7 | the owner's mail |
| Trin 8 | a new tab with `/v1/status` |
| Trin 9 | GitHub again only for the fallback |
| Trin 10-14 | the game on the PC and the phone; the save code travels by the owner's own mail or note |
| Closing it | Cloudflare (dashboard route) or GitHub (the fallback under trin 6) |
| Leaked key | Cloudflare (delete, then a new key), a new GitHub tab (update the secret), then Cloudflare closed |

The button names are still the orchestrator's lookup; this container cannot open Cloudflare's or GitHub's pages.

READY FOR REVIEW a663e268 (the report's own last edit follows it)
