PASS (switch-ready ee0231fa; head 14bb7573 adds only the READY line)

## SWITCH-READY round 1 (code and deploy)

Reviewer: R7-CODE, round 1. Diff: `git diff 11c7c76d...origin/switch-ready`. The branch merges 11c7c76d (main-ipy06f).

Nothing blocks. Players get nothing new: the live build differs from 11c7c76d's in three bytes-level spots, all inert
for players (check 1). The ranks preview never writes a live key. The only shared record is the one the builder reported
(the open-match record), and it lives inside the owner preview's own prefix. The stance flip to match 2 works, is voiced
and passes its tests. It can go live if the owner wants it; see finding 3 for when the hint lands.

### Checks

1. **Live build.** `npm run build` of 11c7c76d and of 14bb7573, compared file by file with hashes and source maps
   normalised (a small script over `dist/`): the same file list, and only three files differ.
   - `index-*.js`: match 2's stance beat now says `tutorial.m1.stance` instead of `tutorial.m2.stance`. This beat
     runs only with `STANCE_FROM_MATCH` at 2, so it is inert in the live game.
   - `pack-*.css`: `.fd-card__close{z-index:2}` (the founder welcome's close button). The founder switch is off
     (`src/content/founder.ts:13`, `phase: 'off'`; `founderOn` is false), so no player sees that screen.
   - `debug-*.js`: `devClearLane` also empties `delayed`. It is reached only from the `?dev=1` hooks.
   - There is no ranks chunk, no `ranksPreview`/`ranksSwitch` module, no `ageborn.ranks/` string and no new dev chunk.
     The `ranksPreview` export inside `content-*.js` is byte for byte the same as before.
   - `tools/preview/verifyOwnerPreview.mjs` against live plus preview served as on Pages: **ALL CHECKS PASSED**.
2. **Saves** (the preview build at `/ageborn/preview/`, one browser profile, raw localStorage read from a
   same-origin blank page, so the preview's own storage view does not hide keys):
   - Opening `?dev=1&ranks=1&game=1` seeds `ageborn.preview/ageborn.ranks/{save.A,save.B,eventlog,.seeded}` once.
   - One Ranked battle to its Result (a found "Player" and a real Ranked Result) changes only
     `ageborn.preview/ageborn.ranks/*` (the save slots, the event log, and also `replays`) plus the UI memory key
     `ageborn.preview/ageborn.strips.recent`.
   - A reload in the middle of a Ranked battle: `ageborn.preview/ageborn.openMatch.v1` is written during the battle
     (the plain preview's key), then read and cleared on the reload, and the Retreat lands in the ranks save. This is
     the shared record the builder reported (finding 1).
   - **Live keys changed over the whole run: none.** No unprefixed key was ever written.
   - Replays: in this run they went to the ranks prefix, not the plain preview's. So of the two records that
     `docs/requests/switch-ready-ranks-records.md` names, only the open-match record is actually shared.
3. **The stance flip** (`STANCE_FROM_MATCH = 2` in a separate worktree, never committed):
   - vitest on `src/tutorial src/ui/hud src/app src/audio tests/integrity`: 131 files passed, 1 skipped; 1,268 tests
     passed, 2 skipped.
   - `onboarding.spec.ts` and `simple-hud.spec.ts` in Chromium against that build: 12 passed.
   - Played at 844x390 on a fresh profile. Match 1 has no stance control (0 `hud-stance-*`;
     `switch-ready-r1/flip-match1-no-stance.webp`).
   - Match 2 with an idle player (no taps):
     - 0:21: "Open the Council: Economy research earns more gold" comes first (it triggers once affordable after
       0:15) and stays up to its 30 s timeout (`flip-match2-0m30-economy-first.webp`).
     - about 0:47: "Charge attacks. Hold guards your base.", **voiced** (narrator log:
       `start:en/tutorial.m1.stance`), with the ring around the whole Back/Hold/Charge control and the hand on its
       middle button, Hold (`flip-match2-stance-intro.webp`).
     - then "Drag the field or tap the map" (the 0:20 scroll beat, now about 0:53;
       `flip-match2-scroll-after.webp`).
   - Nothing overlaps: one prompt at a time, in that order. No page errors.
4. **Constant at 1.** The full vitest run (check 6) covers both values, including `scripts.test.ts`,
   `director.test.ts` and `stage.test.tsx`. In the live bundle the only change is the inert match 2 beat (check 1), so
   matches 1 and 2 play as before. Match 1's stance line is `tutorial.m1.stance`, voiced as before.
5. **Code quality, layering, strings.**
   - The ranks loader and switch module load only behind the literal `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`
     (confirmed by the live dist).
   - The ranks preview refuses to combine with sig, merge, shogun, mint or paths, and warns when asked to.
   - `seedRanksSave` writes only prefixed keys and keeps an older ranks save.
   - The ranks clash test loses its exception because R7 renamed Lieutenant to Adjutant.
   - The new preview lines go through `preview.en.json`, are plain and specific, and use no dashes or filler. One
     wording nit (finding 4).
   - AI-tells pass (Part 8): the lines name Ageborn's own systems (Dust, service frames, war ledger, level marks);
     nothing generic; nothing player-facing.
6. **Gates on ee0231fa's tree (14bb7573).** `npm run typecheck` (both configs): pass. `npm run lint`: pass. Whole
   vitest suite once: **631 files passed, 1 skipped; 12,131 tests passed, 3 skipped, 0 failures**. The builder's two
   failures did not come back. `npm run build` and `vite build --mode preview`: pass.

### Findings

1. **minor, does not block: the ranks preview shares the plain preview's open-match record.**
   - Where: `src/app/abandon.ts` (`store()`, key `ageborn.openMatch.v1`).
   - Seen in check 2: a Ranked battle left by a reload and then opened at the plain preview URL would be applied as a
     Retreat to the plain preview save, and the other way round.
   - It can never touch a real player's save: the key sits under `ageborn.preview/` (the owner preview's prefix). The
     ranks code is not in the live build, and the live build writes no preview key (verifyOwnerPreview and my raw
     snapshots agree).
   - Fix, about 10 lines: in `abandon.ts` `store()`, after the `pathsStorage(...)` wrap, return
     `ranksStorage(base, true)` when `(import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__)` and the page has
     `dev=1&ranks=1`. Read the flag by a literal-guarded `URLSearchParams` test, so `ranksSwitch` stays out of the live
     chunk graph. Then add the request's row to `verifyOwnerPreview.mjs` (`ranksPreview|ranksSwitch` in `DEV_CHUNKS`,
     and `['?dev=1&ranks=1&game=1', /ranksPreview/, `${PREFIX}ageborn.ranks/`]`).
   - `main.tsx previewKv` needs the same wrap only for what it still stores. The replays already landed under the
     ranks prefix in my run, so the request should be corrected to say that.
   - Check afterwards that the live `dist/` bytes are unchanged.
2. **nit, does not block: `tutorial.m2.stance` is now dead.** No game code reads it. Only
   `src/ui/hud/test/stage.test.tsx:55` compares its text with `tutorial.m1.stance`. Fix: delete the key from
   `src/i18n/tutorial.en.json` and the stage test's comparison, or leave it for the copy pass. The string is identical
   to `tutorial.m1.stance`, so nothing reads differently either way.
3. **For the owner's flip decision (not a defect).** Match 2 explains the stance well enough to go live. The line is
   short and voiced, the ring frames the whole control, and it does not collide with the other beats. Two things to
   know:
   - For a player who does not open the Council, the hint lands at about 0:47, not 0:30, because the Economy prompt
     holds the queue for up to 30 s. It pushes the scroll hint to about 0:53. A player who opens the Council sees it
     sooner.
   - The hand sits on Hold, the middle button, although the line leads with Charge.
   Optional fix if the owner wants it tighter: give `m2.stance` the target `stanceCharge` for the hand while keeping
   the ring on the control, or start the Economy beat after the stance beat (`afterTick: sec(36)`).
4. **nit, does not block: "Play Ranked with ranks"** (`preview.en.json`, `ranked`) says "rank" twice. A clearer label
   for the owner's list: "Ranked with promotions". The line under it already says the rest.

### Images

`switch-ready-r1/flip-match1-no-stance.webp`, `flip-match2-0m30-economy-first.webp`,
`flip-match2-stance-intro.webp`, `flip-match2-scroll-after.webp` (all 844x390 with the flip on) and
`ranks-preview-result.webp` (a Ranked Result in the ranks preview).
