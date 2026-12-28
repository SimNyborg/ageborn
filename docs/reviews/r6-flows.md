## R6 FLOWS (4acc4b59): SHIP

Reviewer: R6-FLOWS (flows, saves and performance). Base R5 = `81a8eb12` (live), candidate = `4acc4b59` on `main-ipy06f`. Both were built for production (`vite build`, base `/ageborn/`) and served side by side with `vite preview`. All browser checks ran in the pre-installed Chromium at 844x390 with touch unless noted.

### Summary

Nothing in this dimension blocks R6. A real R5 save loads on the candidate with every field intact. The new-player path to battle 3 and every returning-player path tested have a way back and no dead end. The core loop costs the same taps and time as R5. Bundle and first-load transfer grow by under 1 %, cold load time is unchanged, and memory stays flat over 10 minutes. No console error appears on the candidate that is not on R5.

Two things should happen before or right after the merge. The candidate's CI is red (two unit tests time out on the runner), so its CI e2e job, the only place WebKit runs, never ran on this commit (finding 1). And one e2e test fails reproducibly on the new Army age stepper (finding 2). Neither is visible to a player, but CI should be green with WebKit before R6 goes to `main`.

### Checks run

| Check | Result |
|---|---|
| R5 save on the candidate | Pass. Built on R5 by play: onboarding, 5 battles (4 wins), 4 capsules opened, the forced Bonker upgrade plus a manual Pebbler upgrade to Lv 2, an Army edit, the General changed (face, skin, hair), two settings changed. Loaded on the candidate: the decoded save is identical field by field except two new flags the candidate writes itself (`ui-seen.decks.v1`, `ui-seen.decks.v2`). Replays, event log and strips carry over. No console error. Save schema is v18 on both builds, so no migration runs. Screenshot: `r6-flows/r5-save-on-head-home.webp` |
| Fresh first run on the candidate | Pass. Lands on the Battle hub, no console error or failed request |
| New player to battle 3 | Pass on both builds, same 12 steps (match 1, capsule 1, Make your General, Army remove and re-add, VS and match 2, capsule 2, forced upgrade, Ladder hub, Wardrobe Crate, match 3). 64.8 s on the candidate, 68.3 s on R5 (fast-forwarded) |
| Returning player: each mode | Pass. Ladder vs AI, Quick, Daily and Skirmish each go Home → mode → battle → Result → Home. War Path goes map → battle → Result → Continue → map → Back → Home |
| Result → capsule → summary → Next battle and Home | Pass (table below) |
| Army edit and Undo | Pass. Undo and Auto-fill appear after an edit and Undo restores the deck. More opens a sheet with a close button |
| Album, card detail | Pass. Army → Album → card → Back → Back returns to Army |
| Customize, Capsules, Progress | Pass. Tab roots without a Back button, as item 61 intends. R5's Customize choices show |
| Settings | Pass. Back returns to Home |
| Profile → Last matches → replay → back | Pass on both builds. The replay controls fade after 3.5 s; a tap brings them back and X returns to Profile. Profile → More stats → close → Back → Home |
| Full e2e suite, Chromium (`--workers=2`) | 658 passed, 1 failed, 1 skipped (29.8 min). The failure reproduces on a rerun (finding 2) |
| e2e `webkit-phone` | Not run: WebKit is not installed in this container, and CI's e2e job did not run on the candidate (finding 1) |
| Memory, 10 minutes of menus plus 2 battles | Flat on both. JS heap after forced GC: candidate 33.5 MB at start, 57.9 MB at the end (55.6-58.0 MB from minute 5); R5 34.5 → 61.2 MB. DOM nodes settle at 4.4k (R5 4.8k), listeners at 274 (R5 290) |
| Console | No error on the candidate in any flow. One PixiJS warning seen once (finding 4) |

**Core loop on a returning save (taps and seconds):**

| Path | R5 | Candidate |
|---|---|---|
| Result → Open capsule → Skip → summary | 2 taps, 2.2-3.4 s | 2 taps, 1.9-3.6 s |
| Result → capsule → summary → Next battle → battle on screen | 3 taps, 12.8-15.0 s | 3 taps, 14.9-16.2 s |
| Result → Next battle → battle on screen | 1 tap, 16.2 s | 1 tap, 9.8-12.2 s |

The seconds after the last tap are the simulated matchmaking search, which varies by run (about 9-14 s on both builds), so the builds are equal here. The candidate's summary has one gold primary and one quiet text button. The primary is Next battle, except while a Home unlock waits, when Home is the primary and Next battle the quiet one (seen once, when Progress unlocked; designed in `summary.tsx`, FTUE audit #3). Shot: `r6-flows/head-summary-from-result.webp`.

**Bundle (production, base vs candidate):**

| Chunk | R5 raw | Candidate raw | Change |
|---|---|---|---|
| `index.js` | 2,511,363 | 2,525,195 | +0.6 % |
| `drops.js` | 2,213,763 | 2,213,619 | 0.0 % |
| `content.js` | 786,996 | 786,996 | 0.0 % |
| `provider.js` | 674,691 | 676,099 | +0.2 % |
| `index.css` | 603,814 | 608,399 | +0.8 % |
| `page*.js` (all) | 402,995 | 404,660 | +0.4 % |
| `i18n.js` | 235,739 | 237,849 | +0.9 % |
| All JS | 8.50 MB (2.38 MB gzip) | 8.52 MB (2.38 MB gzip) | +0.2 % |

No chunk grows more than 1 %, far under the 5 % flag.

**Cold load, Chromium, cache off, Lighthouse "Slow 4G" (150 ms RTT, 1.6 Mbit/s down):**

| Profile | R5 | Candidate |
|---|---|---|
| Fresh: Battle button visible | 10.7 s, 1.83 MB in 82 requests | 10.7 s, 1.84 MB in 82-85 requests |
| Returning save: Battle button visible | 15.9 s, 1.83 MB | 15.9 s, 1.84 MB |
| First contentful paint | 0.2 s | 0.2 s |

### Findings

1. **Minor: the candidate never got a CI e2e run, so WebKit is untested for R6.**
   What: the `check` job on `4acc4b59` failed and `e2e` was skipped. On `2760c390` (the tip of `main-ipy06f`) `e2e` was cancelled.
   Where: `src/meta/test/foundPlayer.test.ts:86` ("every plan is one a player of that arena could field") and `src/sim/test/paths.test.ts:323` ("plays deterministically ...") both hit vitest's 5 s default timeout on the runner. Both pass locally (43 tests in 8 s).
   Why: CI's e2e job is the only place the `webkit` and `webkit-phone` projects run, and this container has no WebKit. The item 61 layouts (Home plate, Army stepper, summary) have not been seen in Safari.
   How seen: `gh api repos/simnyborg/ageborn/commits/4acc4b59/check-runs` and the job log.
   Fix: give the two tests an explicit timeout (`it('…', () => { … }, 30_000)`), push, and merge R6 to `main` only once `check` and `e2e` (Chromium, WebKit, webkit-phone) are green.

2. **Minor: e2e `overlap.spec.ts` "army 1280x720" fails on the new age stepper.**
   What: `cutByAncestor: … b.army-step__age "Bronze Age" (cut 2px by )`. It reproduces on a rerun, so it is a real failure, not a flake.
   Where: `src/ui/screens/warplan/AgeStepper.tsx:80` with `.army-step__age` in `src/ui/screens/warplan/warplan.css:105`. The `<b>` has `overflow: hidden` and the parent's `line-height: 1.1`, so its 18 px box is 2 px shorter than the 20 px line box the checker measures.
   Why: no player sees it. At 1280x720 (scale 1 and 2) "Bronze Age" draws whole (`r6-flows/head-army-stepper-1280.webp`), but the test keeps CI red.
   Fix: in `.army-step__age` add `line-height: 1.25` (or `padding-block: 1px`), then rerun `overlap.spec.ts -g army`. Do not add an ALLOW entry for a cut the CSS can remove.

3. **Minor: the "new" dot on the Customize group tab is cut off at the top.**
   What: a half-circle badge floats on the top edge of the Battlefield tab, with its top sliced off.
   Where: the group tabs in `CustomizeScreen.tsx:128-131` put the dot in `.ui-tab__badge` (`theme.css:1959`, `top: -4px; right: -4px`), inside `.ui-tabs`, which has `overflow-x: auto` and so also clips vertically. `.cust-seg .ui-tab__badge` moves it inward for the segments, but nothing does so for the group strip.
   Why: a cropped dot reads as a glitch, on the screen item 61 just tidied.
   How seen: `r6-flows/head-customize-new-dot-clipped.webp` (844x390, scale 2, R5 save with unseen battlefield items).
   Fix: in `customize.css` add `[data-testid='cust-groups'] .ui-tab__badge { top: 2px; right: 2px; }` (the group strip is the folder `Tabs` at `CustomizeScreen.tsx:189`; same inset as `.cust-seg`), or give that strip `padding-top: 4px`.

4. **Nit: one PixiJS warning, seen once.**
   What: `PixiJS Warning: [BindGroup] a 'textureSource' was destroyed while still bound to a shader` (and the same for `textureSampler`).
   Where: once during a candidate run of Ladder vs AI, Quick, Daily, Skirmish and War Path in a row. It did not come back in three later runs of the same and longer flows, and never appeared on R5 or in the e2e log. Pixi is the same version (8.21.0) on both builds.
   Why: a texture freed while still bound can draw one wrong frame. No visible fault was seen.
   Fix: none needed for R6. If it shows up in the R6 console reports, look at the War Path map → Home teardown and the battle view's destroy order (`src/render/battleView.ts` changed in this range).

5. **Nit: Back from a card opened in the capsule summary lands on the Result, not the summary.**
   What: Result → Open capsule → summary → tap a card → card detail → Back shows the Result (capsule already opened, Next battle primary). The other tiles of that capsule are gone.
   Where: the item 61 summary (`src/capsule/summary.tsx`, `onOpenCard`) with the router history in `src/ui/history.ts`.
   Why: it is not a dead end, and it is better than R5, where Back from the card opened by the summary's Upgrade button went straight into a new battle's VS screen. But a player who taps one card to look cannot return to the rest.
   How seen: `r6-flows/head-summary-card-back-lands-on-result.webp`.
   Fix (after R6): keep the summary in history when a tile opens the card, so Back returns to it with its buttons intact.

### Not findings (checked)

- The Daily Result has Copy result and Home but no Open capsule and no Next battle. R5 is the same.
- The wallet chips cover the summary's "+2880 / +500" for about 1.5 s after a large capsule (the collect animation), on R5 too. They leave by themselves.
- Sim and AI code changed (the First Cut, `src/sim/systems/draw.ts`, `src/ai/firstCut.ts`). Every entry point is gated on `rules.sig3.draw` or a Draw card, and no live content has one. The e2e determinism and golden-replay specs pass, so no live balance change was seen in this dimension.
- Odds left the summary's guarantees panel. They stay reachable from the capsule show's Odds chip, the Capsules tab and Settings.

### How to reproduce

The scripts are plain Playwright: `require('playwright')` against the two `vite preview` servers. localStorage is per origin, so the R5 `storageState` was moved from the base port to the candidate port before loading. Battles were fast-forwarded with `?dev=1` (`__agebornDev.fastForward`), and with `autopilot=1` where wins were needed. The save checks and the console checks also ran without `?dev=1`.
