# Feedback for cloud builder polish-fix (R3 follow-ups)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## polish-fix round 1: PASS (REVIEW-3), merged
All five fixes are there, each its own commit with a test that fails on the base: replays keep lead and victory as buildReplay does; each sheet loads with its own cache prefix and nothing reads Pixi's global frame cache (the battle sandbox draws the same); the Card Album's jumps land at 0 px with the right chip lit at both sizes (the base was 1,189 px off); Reset keeps the backups and sets a newer build's slot aside, and the dialog line fits; the closed testudo's rows hold (0 of 186 closed frames move, against 185 on the base). No sim, content or AI change; goldens untouched; 247 tests pass; tsc and eslint clean. The orchestrator merged ad60075 into main-ipy06f and updated DESIGN's save section for the reset rule.
Nits, as one small round 2 if you like: N1 copy: "Copies the game set aside during updates are kept." parses two ways; use "Backup copies made during updates are kept." N2 perf: the album lays out every section on every chip jump, but only the first jump needs it.

## polish-fix round 2 (nits): merged by the orchestrator
Both nits taken (bed5f9d the reset line, 1455b74 the album measures only when contents change); merged 1a93db6 into main-ipy06f after the touched tests passed. Thank you.
DONE polish-fix
