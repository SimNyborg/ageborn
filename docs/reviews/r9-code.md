SHIP (ca81c3c1)

## R9 CODE AND DEPLOY review (ca81c3c1 against live R8, main 545b4ed7)

Nothing blocks R9. The switches are unchanged, saves stay at v18, and a player's first load and battles fetch nothing
new except one 117-byte chunk. No debug output was added, and the story fix is correct. The only deploy change is a
manual leaderboard workflow that does nothing without its secrets.

### Checks

1. **Gates on ca81c3c1.** `npm run typecheck` (both configs): pass. `npm run lint`: pass. `npm run build`: pass. The
   full suite was not repeated (CI run 53249479864).
2. **Switches.** Every release constant in `src` is the same on both commits:
   - on: `ANNOUNCER_LIVE`, `MATCH_STORY_RELEASED`, `FRAME_V2_LIVE`, `CONQUEST_FOLD_LIVE`, `WORLD_HD_LIVE`;
   - off or empty: `FRAME_V2_DESKTOP_LIVE`, `LIVE_SIGNATURE_DROP` 0 with `LIVE_OVERLAYS` [], `LIVE_MINT`,
     `SHOGUN_LIVE`, `MERGE15_LIVE`, `LIVE_UPGRADE_PATHS`, `DEPTH_B_LIVE`, `STAKES_RELEASED`, `LEVEL_MARKS_LIVE`;
   - also unchanged: ranks `enabled: false`, founder `phase: 'off'` and `STANCE_FROM_MATCH` 1 (PR #24 is not in this
     candidate).
   - The new behind-switch code (drop 1's Bazooka Trooper, drop 2's bots, drop 3, the merged Future, the Samurai Age,
     the upgrade paths' default pace) sits in the off branches.
3. **Versions and saves.** `SAVE_VERSION` 18 and `SIM_VERSION` 10.1.0 on both. There is no diff in `src/save` or
   `src/contracts/save.ts`, so saves load both ways.
4. **Nothing new on the first load.** Production builds of both were compared file by file with hashes normalised:
   - Only JavaScript, CSS and `index.html` differ. No file under `public/` (art or audio) was added, changed or removed.
   - `dist/` is 353 MB on both. The initial JS+CSS is 1,725.1 KB, up from 1,722.2 KB (limit 3,072 KB).
   - One fresh profile played match 1 to its Result, then a quick battle to its Result, on both builds at 844x390 with
     every request recorded. The only new URL is `assets/deckAnchors.gen-*.js` (finding 1). There were no page or
     console errors.
5. **No debug output.** The added lines in `src` outside tests and `src/dev` contain no `console.*`, no `debugger`
   and no TODO or FIXME.
6. **The story's fix** (`src/app/matchStory.ts`, the turning point): when the last army-lead change before the
   decisive base lead was the loser's, or there was none, the turning point is now the winner's base at the decisive
   tick. Otherwise it is the winner's army change. `leader` is always the winner, and the comeback branch is
   unchanged. This matches the docblock and removes the case where the headline credited the loser. It is still
   wrapped by R8's `GuardedStory`.
7. **Workflows and the build.**
   - `pages.yml` and `vite.config.ts` are unchanged, so `/ageborn/` and `/ageborn/preview/` deploy as in R8. There is
     no change to `package.json` or the lockfile.
   - `ci.yml` adds an npm cache for both lockfiles and a step for the leaderboard server (its typecheck, tests and
     `check:free`). That is CI only and needs no account.
   - The new `deploy-board.yml` is `workflow_dispatch` only, runs only on `main` in `SimNyborg/ageborn`, and exits at
     its first step unless the Cloudflare secrets exist. Its mode defaults to `off`, and it runs `check:free` before
     any deploy. A push of `main` never triggers it, and it cannot touch Pages.

### Findings

1. **nit: one new 117-byte chunk on every first load.** `render/deckAnchors.gen.ts` (drop 3's carrier deck anchors)
   is imported statically by both `eventMapper.ts` and `signatureFeel3.ts`, so Rollup splits it out and
   `index.html` now modulepreloads it. It is data for a switched-off drop, and its cost is one extra request of
   160 bytes gzipped. Optional fix: import it only from the drop-3 path, or let it inline into `eventMapper`'s chunk.
   No need to act for R9.
