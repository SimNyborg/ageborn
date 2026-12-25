# Cloud POLISH-FIX report

Branch `polish-fix`, from `origin/main-ipy06f` at `f40ed382`. Five fixes from the R3 review and the motion review, one commit each, each with a test that fails without the fix. No sim, content or balance change; `SIM_VERSION` and the goldens are untouched.

| # | Commit | What changed | Test |
|---|---|---|---|
| 1 | `6e5ff1e1` | `src/app/session.ts` `finish()` copies `MatchConfig.lead` (and `victory`, the other optional rule `buildReplay` copies) into the saved `ReplayDoc`. | `src/app/test/session.test.ts`: a lead-on match (`withLead`) where side 0 really leads; the saved replay equals `buildReplay(sim)` and `verifyReplay` passes. Without the fix `replay.lead` is missing. |
| 2 | `ec007c58` | `src/visuals/adapters/atlas.ts` loads each sheet with `{ src, data: { cachePrefix: url + '#' } }` (`sheetLoadRequest`). | `src/visuals/test/atlasCacheKeys.test.ts`: the 1x and HD sheets of one unit get disjoint Pixi cache keys and keep bare frame names on their own textures. |
| 3 | `f4ce0e09` | `src/ui/screens/collection/CardDex.tsx` + `collection.css`: a chip jump lays every age section out for real (`.dex.is-measuring` sets `content-visibility: visible`) while it picks its target, for two frames. | New e2e `tests/e2e/album.spec.ts` at 844x390 and 1280x720: four jumps right after the album opens each land on the tapped age with its chip lit. It fails without the fix (Industrial ends 1189 px off). |
| 4 | `688c461e` | `src/save/store.localStorage.ts` `reset()` keeps every `ageborn.backup.*` key and first sets any slot from a newer build aside in `ageborn.backup.unreadable`. The reset dialog now says: "Copies the game set aside during updates are kept." | `src/save/test/store.test.ts`: a reset before any load sets both newer slots aside, keeps an old backup, and the fresh save still writes and loads. The existing reset test now expects the backups to stay. |
| 5 | `a86012a5` | `src/render/signatureFeel.ts`: a testudo group's row is taken once from the front member's row when the shell first stages, and held while its formation stands. | `src/render/test/signaturesStaging.test.ts`: during a long closed phase every member keeps one row target and one drawn y. Without the fix each member goes through 5 targets. |

## Checks

- `npm run typecheck`, `npm run lint`: clean.
- Full vitest: 473 files, 10,193 passed, 2 skipped. `npm run build`: green.
- Fix 2 in the browser (dev server): loading `friar.json` and then `friar.hd.json` the old way logs 76 "[Cache] already has key" warnings. The new request logs 0, and `Assets.unload(url)` still clears both the sheet and its prefixed frame keys. I could not reproduce the flood through the menus with stone-age skirmishes, because the collision needs both sheets of the same unit loaded at once. So the check loads the two sheets directly through the app's own Pixi instance.
- Fix 3 in the browser: before, the first Industrial tap at 844x390 lit Medieval and showed Gunpowder at the top, and Future landed on Modern. This also happened with Reduce motion. After: every jump lands at 0 px, including after switching to Missing. 1280x720 was already right and still is.
- Fix 4: I checked the dialog at 844x390 and 1280x720. The extra sentence fits.
- Fix 5 on `?dev=1#sigfx/r.legion`, logging each unit's drawn feet y per frame through `__sigfx.screenOf`. Before, while closed, each legionary's y changed on 170 of 171 frames, with a 5-frame cycle and 1.44 CSS px range at both sizes. After: 0 changes and 0 px range. Units outside the shell are identical before and after.

## Points to note

- **Fix 5 moves where the closed shell rests.** The old feedback loop pushed the shell's row toward the near edge of the lane and kept it cycling there. Now the shell closes around the row its front walked in on, about 11 CSS px higher on screen at both sizes. The shell closing no longer makes the members sink about 16 px. Positions before the shell closes are identical. I judge this the intended layout (`shellLayout` documents `row` as the group's row), but it is a visible change: compare the closed shell in r.legion at tick 107. Screenshots were taken but are not committed.
- **Fix 4 changes what Reset deletes.** The backups now outlive a reset. The game never loads them, so a reset still starts over, but they take some localStorage space. `pre-v<N>` keeps its first copy, so after a reset it still holds the profile from before that migration. DESIGN B8's wording on Reset ("both slots, every backup") is now out of date, and I left the design doc alone. Builds older than this one still delete everything on reset. That cannot be fixed.
- **Fix 1** also copies `victory`. Nothing in the app sets it today, but the same literal would drop it the day something does.
- **Fix 3** adds an e2e spec rather than a unit test, because the fake DOM in the UI tests has no layout or `content-visibility`.
- Running the e2e locally needed `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, because the pinned headless shell build is not installed here.

## Round 2 (review nits)

- N1: the reset dialog line is now "Backup copies made during updates are kept." It fits at 844x390.
- N2: the Card Album's measuring pass runs only on the first jump, and again when the filters (Have/Missing, rarity, class, keyword) or the owned count change what the sections hold. I checked that the re-measure is needed: with the measure limited to the first jump, the next jump after switching to Missing missed by 204-366 px. `tests/e2e/album.spec.ts` now covers two jumps after that switch, at both sizes. All checks pass: UI and i18n vitest, tsc and eslint.
