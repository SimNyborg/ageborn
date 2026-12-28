## R6 CODE (4acc4b59): SHIP

Reviewer: cloud reviewer R6-CODE, 2026-12-28. Dimension: code and deploy. Base: R5 = `81a8eb12` (live `main`).
Candidate: `4acc4b59` on `main-ipy06f` (150 commits later). `origin/main-ipy06f` has since moved to `2760c390`, which
adds only `docs/feedback/a2-7-retarget.md`; the built game is the same.

## Summary

Nothing in this dimension blocks the release. The item 61 screens behave as planned in the production build: no Back
on the four tab roots, a Back wherever a screen was pushed or jumped to, the capsule summary's Esc, Enter and tap gates
work, the Result's paths after a capsule are right, and Army's stepper, Undo and Auto-fill do what they say. The sim
and the AI are unchanged for live content (15 headless matches give the same hashes on R5 and R6, and the live
`content` chunk is byte-identical), so there is no hidden balance change. A save and a replay made in R5 load and play
in R6. Typecheck, lint and all 11,928 unit tests pass. Deploy is unchanged since R5 apart from one comment.

One minor finding should land soon, ideally with the merge: the new Army age stepper clips the bottom of the age name
by 1-2 px, too little to see, but it turns one e2e test red (`overlap.spec.ts`, army 1280x720), and CI's e2e job has
not yet run green on the candidate. Three nits follow.

## Checks run

| Check | Result |
|---|---|
| `npm ci`, worktrees for base and head, `npm run build` on both | both build; same dist size (348 MB); the live build's `content-BPxWTGXf.js` is byte-identical in R5 and R6 |
| `npm run typecheck` (head) | pass |
| `npm run lint` (head) | pass |
| `npx vitest run --testTimeout=120000` (head) | 619 files passed, 1 skipped; 11,928 tests passed, 3 skipped. Includes `tests/integrity/layers.test.ts` (import graph), `determinism.test.ts`, `hard-rules.test.ts`, `hardcoded-strings.test.ts`, `strings.test.ts` |
| Full Playwright e2e, Chromium, 3 workers, against the head production build | 658 passed, 1 failed (finding 1, reproduced twice more with `--repeat-each=2`), 1 skipped; 22 min |
| Sim and AI parity, `tools/sim-cli.ts match` on base and head: seeds 1, 7, 42 x short, standard, full (echo T5 vs T7), and seeds 3, 11 x (T10 vs turret_turtle proxy, T9 vs T2, T8 vs T8) | 15 of 15 identical: same winner, time, base HP, research, kills and final hash |
| Determinism grep on every changed file in `sim`, `ai`, `meta`, `core`, `content` | no `Math.random`, `Date` or float stat math; the First Cut code (`sim/systems/draw.ts`, `ai/firstCut.ts`) returns at once on any unit without the `draw` ability, and `drawOn(book)` gates the AI rules |
| Switch gates | `SHOGUN_LIVE = false` (`src/content/raw/shogun/index.ts:34`); the Shogun save step is imported only by `src/app/sigPreview.ts` and a dev page, so it never runs on a live save; no Shogun ids in the live entry chunk |
| i18n: every literal `t('…')` key in non-test `src` against all `*.en.json` | no missing keys (the one hit, `road.trophies`, is a doc comment in `src/i18n/index.ts` and is also in R5); no new hard-coded UI text in the diff |
| Retired-key lists in `strings.test.ts` | 43 of 44 keys are unused; `ui.quest.queueInfo` is still used (nit 2) |
| Save and replay compatibility, Playwright | an R5 "midGame" tester save loads in R6 with no console errors; a Ranked match played and saved in R5 is listed as playable in R6's Profile, its row opens the replay, and Esc returns to Profile (`r6-code/r5-replay-in-r6-844.webp`) |
| Owner preview build, `npx vite build --mode preview` | builds to `dist-preview/` with base `/ageborn/preview/`; 348 + 324 MB, under the workflow's 950 MB budget |
| GitHub checks on the candidate | `4acc4b59`: `check` failed on two 5 s test timeouts, `e2e` skipped; `2760c390`: `check` passed, `e2e` cancelled (nit 3) |

### Flows probed in the production build (Playwright, 844x390 and 1280x720)

- **Tab roots** (`router.showsBack`, `src/ui/router.ts:306`): Army, Capsules, Progress and Customize show no Back
  (`r6-code/capsules-tab-root-844.webp`); Esc on Army goes to Battle. Settings, Card detail and the Card Album, pushed
  from a tab, show Back and it returns to the screen they came from.
- **Capsule summary from the Result** (Ranked loss with a Sundial capsule): the bar is Home, Next battle and Open
  capsule. On the summary the buttons are Home (quiet) and Next battle (gold), and no tile has a button
  (`r6-code/summary-from-result-844.webp`). Esc presses Home and lands on Home. Next battle lands on Home with the plate
  already searching. A tap on a card tile opens its card detail, and Back from there shows the Result again instead of
  starting the next battle (`r6-code/result-after-card-detail-844.webp`).
- **Capsule summary from the Capsules tab**: Esc presses Done and returns to the tab with one capsule fewer. Tapping
  the Open button's spot every 110 ms from the opening through the whole show, with mouse and with touch, never
  pressed anything on the summary; it waited.
- **Army** (`r6-code/army-undo-autofill-844.webp`): removing a card shows Undo and Auto-fill and "1 empty slot" under
  the age; Undo restores the exact loadout and hides itself; Auto-fill fills the slot and hides itself; the arrows and
  the Left and Right keys step through the ages; no age name is shortened with an ellipsis on any of the eight ages at either size.
- **Modes**: the Modes sheet lists Ranked, Ladder, Quick Battle, Daily Challenge and Skirmish; Conquest stays where it
  was, behind its unlock. The VS screen and the battle start.

## Findings

### 1. Minor: the Army age stepper clips the bottom of the age name; `overlap.spec.ts` is red

- **What.** `.army-step__age` (`src/ui/screens/warplan/warplan.css:105-112`) has `overflow: hidden` for its
  ellipsis and inherits `line-height: 1.1` from `.army-step__text` (line 103). The glyphs' descenders (the "g" of
  "Age") reach past that line box: at 844x390 the element is 15 px tall with 16 px of content (`scrollHeight` 16,
  `clientHeight` 15) on every age; at 1280x720 the overlap audit measures the ink cut by 2 px.
- **Why it matters.** At game scale the cut is not visible (`r6-code/stepper-age-name-1280-x3.webp`, a 3x crop: the
  "g" reads whole), so players will not notice it. But the item 59 overlap audit fails on it, deterministically
  in this environment: `tests/e2e/overlap.spec.ts:152` "army 1280x720", `cutByAncestor: … b.army-step__age "Bronze
  Age" (cut 2px by )`. CI's e2e job has not run on the candidate yet (nit 3), so it would likely meet this red test.
- **How seen.** The full e2e run, then `--repeat-each=2` on that test (failed both times), then a probe reading
  `scrollHeight` and `clientHeight` on all eight ages at both sizes.
- **Fix.** Add `line-height: 1.3;` to `.army-step__age` (or `padding-bottom: 2px;`). Checked in the page: with either
  rule `scrollHeight` equals `clientHeight` at both sizes and the stepper keeps its height (48 px at 1280x720, 44 px at
  844x390). Then rerun `npx playwright test tests/e2e/overlap.spec.ts -g army`.

### 2. Nit: a key still in use sits in the retired-key list

- **What.** `src/ui/screens/test/strings.test.ts:79` lists `ui.quest.queueInfo` among the keys "the orchestrator
  deletes once after the last item 61 merge", but `src/ui/screens/home/parts.tsx:279` still uses it as the
  `aria-label` of the Quests title button (the item 61 "title is the rule's tap").
- **Why.** Nothing is wrong today. If the planned cleanup deletes every listed key, the button's accessible name
  becomes the raw key, and the strings test would not catch it, because it skips listed keys.
- **Fix.** Remove `'ui.quest.queueInfo'` from the retired list in `strings.test.ts` (and its "the quest title tap"
  wording from the P5 comment).

### 3. Nit: CI has not run a green check and e2e on the candidate

- **What.** On `4acc4b59` the `check` job failed on two tests that hit vitest's 5 s default timeout on the CI runner
  (`src/sim/test/paths.test.ts:323`, `src/meta/test/foundPlayer.test.ts:86`); `e2e` was then skipped. On `2760c390`
  (same code plus one doc) `check` passed and `e2e` was cancelled. Both tests pass here with a 120 s timeout.
- **Why.** Flaky timeouts hide real failures, and the release commit has no CI e2e result.
- **Fix.** Give the two tests an explicit timeout, as `cb45edb3` did for the Shogun bait test (for example
  `it('…', fn, 60_000)`), and let one e2e run finish on the commit that goes to `main` after finding 1 lands.

### 4. Nit (pre-existing, not new in R6): `claude/**` pushes deploy to the live site

- **What.** `.github/workflows/pages.yml` deploys on `push` to `main` and to `claude/**`, and both publish the live
  site at `/ageborn/`. The only R6 change to the workflow is one comment line (`PREVIEW_REF`'s), so this is as in R5.
- **Why.** Any push to a `claude/*` branch would replace the live game with that branch's build. CLAUDE.md treats this
  as a fallback for sessions that may only push there, so it is by design, but it means "a push of main deploys exactly
  the reviewed build" holds only while nobody pushes a `claude/*` branch.
- **Fix.** None needed for R6. If the fallback is no longer used, drop `'claude/**'` from the trigger.

## Deploy

- A push of `main` builds the pushed commit with `npm ci && npm run build`. `vite.config.ts:106` sets the base to
  `/ageborn/` for every build that is not the preview mode, and `dist/index.html` loads `/ageborn/assets/…`. The live
  site is uploaded as `live-site` before the preview is added, and the fallback job publishes that artifact alone if
  the combined deploy fails, so a preview problem cannot hold back or change the live build.
- `/ageborn/preview/` is built separately from `PREVIEW_REF: main-ipy06f` with `--mode preview` (base
  `/ageborn/preview/`, its own storage prefix `ageborn.preview/` from `src/app/ownerPreviewStorage.ts`, unchanged since
  R5) and moved into `dist/preview` only if both fit the 950 MB budget (today 672 MB). A manual run always builds the
  live game from `main`.
- Merging `4acc4b59` or `2760c390` into `main` deploys the same game, since the commits differ by one doc file.

## AI tells pass (Part 8, this dimension)

No new user-facing string in the diff bypasses i18n; the new strings read in plain words ("1 empty slot", "Full and
ready", "Your next 5 battles each bring a capsule, win or lose."). No generator residue, placeholder or dead control
was found in the screens probed. No real-money code, store or ads were added; nothing uses the forbidden name.
