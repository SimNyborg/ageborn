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
