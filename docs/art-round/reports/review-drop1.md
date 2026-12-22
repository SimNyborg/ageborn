# REVIEW job 9: signatures drop 1 in play, before the switch-on (queue items 51 and 52)

Brief: `docs/art-round/review-9.md`. Reviewer: REVIEW job 9, a fresh session that has not worked on drop 1.
Tree under review: `main-ipy06f` 85e8ae7 (branch `review-drop1`). Probe scripts: `tools/review-drop1/`.
Evidence (not committed): the session scratchpad `/tmp/claude-0/s/584639185814/scratchpad/` (`sig/`, `game/`, `perf/`).

## State (kept current; read this first after a restart)

- 2026-12-22 20:30 UTC: started. `npm install` done; dev server `npx vite --port 5173` (dev base is `/`, not
  `/ageborn/`: the brief's URL `http://localhost:5173/ageborn/?dev=1&sig=1` serves the same app, but module imports
  from the page need `/src/...`).
- Playwright: the project's pinned Playwright wants a headless shell this image does not have, so every probe
  launches `/opt/pw-browsers/chromium` with SwiftShader WebGL (`--use-angle=swiftshader`).

## Method

(filled in as the job goes)

### Probes (all in `tools/review-drop1/`)

- `sigcap.mjs`: frame-exact captures of the SIG-VIEW dev page's real scenes (`?dev=1#sigfx`, the real sim on drop-1
  content with placed troops), stepping 25 ms frames; shots at the first event of each kind (+6 ticks), every N
  ticks, or at listed ticks (`--at`), at DPR 1 or 2; `--custom` injects my own scenes into `REAL_SCENES` at run time
  (no game code changed). Writes each scene's drop-1 event log.
- `game.mjs`, `battle.mjs`: the real game on `?dev=1&sig=1&game=1` with a save that owns every card at Lv 7; a match
  built with the app's own `matchSetupFor` and started with `controller.startSetup`; my side played by the dev
  autopilot (Balanced brain, tier V) with a chosen War Plan, the other by a General at a chosen tier; a screenshot a
  second, the sim's events and the first-seen captions as they appear.
- `ui.mjs`, `info.mjs`: the Army screens and a card's Info screen (preview frames, the scrolled column, More stats).
- `facts.ts`, `arcs.ts`: the compiled drop-1 numbers each card text claims, and which shots are arcs.

## Working notes (folded into the findings below as the job goes)

- Copy: see item 4.
- First real battle (gA: Short War, my autopilot V with the drop-1 plan against Captain Kettle VII, seed 11): the
  captions for Cover (8:14), Momentum (7:58) and Aimed Shot (6:14) fired, each alone, in the top half of the lane.
