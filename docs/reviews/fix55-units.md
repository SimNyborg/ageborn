# Review: fix55-units (P2 UNITS, item 55 audit 2 section 5.2)

Reviewer: REV55-UNITS (cloud). Builder: FIX55-UNITS on `fix55-units`, brief `docs/design-history/item55-audit-2.md`
section 5.2 (art-2, the card stills; art-7, the Fleet and Future heads), rules in section 5.0.

Each round reviews one `READY FOR REVIEW: <commit>` line of `docs/reports/cloud-fix55-units.md`, trial-merged onto
`origin/main-ipy06f`. Sections are added newest last.

Sim baseline on `origin/main-ipy06f` (`b4be0cc0`): 36 headless matches (`tools/sim-cli.ts match`, echo T5 vs echo T6,
seeds 1-12 over short, standard and full, on live content and signature drops 1 and 2), hashes kept by the reviewer
and compared each round.

## fix55-units round 1: FIX

**How I checked.** Commit `68c2932161ceb64280a76538a06a2e86ec56825b` (the READY line; `e980ae17` after it only edits
the report), trial-merged onto `origin/main-ipy06f` `b02b03f6` in a scratch worktree: a fast-forward, no conflict
(the builder had merged `b02b03f6`). 316 files: the stills pipeline, the eight Fleet/Future scripts and two kits,
five other unit scripts (`still_pose` hooks), 286 portrait webps, the preview sheets and `portraitPreviews.gen.ts`,
the report.

- `npm run typecheck` and `npm run lint`: pass. Whole vitest suite on the merged tree: 530 files, 10783 passed,
  3 skipped (goldens and `tests/integrity`, `portraitPreviews.test.ts` included). `npm run build`: passes.
  `pack_portrait_previews.py --check`: "preview sheets match the installed art".
- Sim untouched: no file under `src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content`, `src/i18n`,
  `package.json` or the lockfile changed; `SIM_VERSION` stays `10.0.0`. 36 seeded matches (`sim-cli match`, echo T5
  vs echo T6, seeds 1-12 over short, standard and full, on live content and on drops 1 and 2) give identical hashes
  on the commit, on `b02b03f6` and on the earlier base `b4be0cc0`.
- Captures (dev screens, `?dev=1#screens/collection/maxed`, card detail by tapping the tile) on the commit and on
  the base, at 844x390 and 1280x720, judged at game scale: `r1-stills-album-844.jpg`, `r1-stills-album-1280.jpg`
  (the five named cards and their neighbours, base left, commit right), `r1-fleet-album-1280.jpg` (the eight
  troopers), `r1-friar-detail-1280.jpg`, `r1-sunball-detail-844.jpg`, and `r1-portraits-before-after.jpg` (the raw
  stills magnified only to read the heads; red lines mark the middle 60%).
- No string is new or changed, so the copy guide has nothing to apply to; the AI-tells pass was run on the art.

**What holds.**

- art-2 is done as briefed and it works at game scale. `PORTRAIT_YAW_DEG` (25, per-module override), a head turn
  and lift, `PORTRAIT_HEAD` and `still_pose` hooks, battle sheets untouched. The rig lint has both brief criteria
  (55 degrees, `LINT_MID = 0.60`) plus an eye ray-cast for faces hidden behind a weapon, which is a sound addition.
  In the album the Friar now shows his face instead of his crown, the Tragic Chorus and the Alchemist show eyes
  and mouth instead of a bun and a hat, the Boulder Hurler and the Rifleman are no longer in hard profile. The Friar's
  open eyes and the book lowered from his face read well on the card detail. One pose for all 143 person stills,
  whole units left alone, the Herald and the Alchemist done per the owner's decision: all good choices.
- art-7's heads follow the brief's list, each tied to the job, all in the legion and Future materials (no new
  palette, no stock sci-fi decoration). The one deviation, the Rifler's barrel kept at 30 lu, has a sound reason
  (the +2% decoded-memory gate, measured). In the stills the Sunball Thrower's open face, the Tank Popper's scope,
  the Star Mortar's antenna, the Barrier Trooper's guard and the Jetpack Trooper's goggles tell them apart.
- No sheet and no `unitSheets.gen.ts` committed, as MOTION-LIB owns them.

**FIX items.**

1. **S2: the eight Fleet/Future cards now show a head their lane unit does not have, side by side on one screen.**
   The stills were rendered from the new scripts (`nova_thrower.py:78` `helmet_kind="open"`, and the seven others),
   but the battle sheets stay the old ones until MOTION-LIB's Future batch, which the orchestrator has queued last
   (`docs/feedback/motion-lib.md:94`). The card detail puts both on screen together: the Sunball Thrower card has an
   open face, the unit animating beside it a closed violet visor (`r1-sunball-detail-844.jpg`). The same split shows
   in Collection, the deck, the capsule reveal and the scouted enemy cards for as long as the sheets lag, which can be
   days. Fix: in this branch, render the eight stills (and their skins, if any) from the current-head scripts with
   the new card pose, so card and lane match after this merge, and keep the new-head stills as files listed in
   the handover (item 2) for MOTION-LIB to install in the same commit as the eight new sheets. The alternative, only
   if the orchestrator accepts the temporary split in the feedback file, is to leave the stills as they are; then say so
   in the report.
2. **S2: the handover to MOTION-LIB is not written** (`docs/reports/cloud-fix55-units.md:119`: "follows once the head
   changes are merged"). The orchestrator's note makes the report the handover (`docs/feedback/motion-lib.md:94`,
   "until P2 hands them over in its report"), and MOTION-LIB starts from main after the merge, so it must be in the
   merged report, not after it. Fix: add a HANDOVER section now: the eight scripts and two kits are released; what
   changed per unit (the head parts, `CW.faced_clips` on the Sunball Thrower's clips, the Board Bandit's idle-only
   `CROUCH`); your scratch sheet measurements (the +2% table and team fill) as the numbers MOTION-LIB's render must
   reproduce; the budget limits you hit (Rifler barrel 30 lu, Mortar antenna height, the violet fin blade, the
   plume inside the stock crest's box) so they are not undone; and, with item 1, which stills to install with the sheets.

**Nits (not blocking).**

- The Lance Corporal's plume and the Needle Gunner's ear cup are the quietest features at card scale (and by your
  own note at battle scale); the spear and the minigun carry those two. Worth a look in MOTION-LIB's fight review
  (V8): if the four Pulse Troopers still read as one at 844x390, a taller plume would be the first change, budget
  allowing.
- `fleet-fight-before-after.jpg` is a scratch line-up from your own renders, not the game, and the units in it are
  about twice their size on a real 844x390 lane. Fine for this round, as the sheets are not committed; the real
  mixed-fight check (brief: "review a mixed Fleet fight at 844x390", owner item V8) then belongs to the sheet round.
- The faces sit right of centre on the card (the body still faces the enemy, by design); with the card frame's
  cover crop (art box 60x81 at 844x390, so about 74% of the still's width shows), the Tragic Chorus's near eye comes
  within a few pixels of the frame's right edge (`r1-stills-album-1280.jpg`). Linting against the visible card
  window rather than the square still would catch this for future cards.

## fix55-units round 2: PASS (merge-ready 86988cd920cf1380d7a33ef5bc052a6b752a7de9)

**How I checked.** Commit `86988cd920cf1380d7a33ef5bc052a6b752a7de9` (the READY line; `4fb8fcae` after it only edits
the report), trial-merged onto `origin/main-ipy06f` `b02b03f6`: a fast-forward, no conflict. Round 2 over round 1:
`render_portraits.py` (card-window eye check), one-line `PORTRAIT_YAW_DEG` in `boulder_hurler.py` and `sapper.py`,
the eight Fleet/Future stills re-rendered, 16 handover stills under `art/blender/handover/fix55-units/portraits/`
(outside `public/`, so not shipped), the preview sheets and `portraitPreviews.gen.ts`, the report.

- `npm run typecheck`, `npm run lint`: pass. Whole vitest suite: 530 files, 10783 passed, 3 skipped (goldens,
  `tests/integrity`, `portraitPreviews.test.ts`). `npm run build`: passes. `pack_portrait_previews.py --check`:
  matches.
- Sim untouched: no file under `src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content`, `src/i18n`,
  `package.json` or the lockfile differs; `SIM_VERSION` `10.0.0`; the same 36 seeded matches (live, drops 1 and 2)
  give hashes identical to `b02b03f6`.
- Captures at 844x390 and 1280x720 on the commit and the base: `r2-sunball-detail-844.jpg` and
  `r2-sunball-detail-1280.jpg` (card detail), `r2-album-844.jpg` and `r2-album-1280.jpg` (Boulder Hurler and the
  eight troopers with their neighbours, base left, round 2 right), `r2-stills-base-r1-r2.jpg` (raw stills magnified
  to read the heads: base, round 1, round 2; red lines mark the card tile's visible window).
- No string is new or changed.

**What holds.**

- FIX 1 is done as proposed. The eight installed stills now show the lane's current heads in the new card pose:
  on the Sunball Thrower's card detail the card and the animated unit beside it wear the same closed visor at both
  sizes. The new-head stills wait in the handover folder, so nothing is lost.
- FIX 2 is done. The HANDOVER in the report releases the eight scripts and two kits, lists every head change by
  function, gives the scratch-sheet numbers MOTION-LIB must reproduce, names the budget limits not to undo, and says
  how to install the 16 stills (same commit as the sheets, repack, delete the folder) or re-render them. It carries
  nits 1 and 2 to the V8 fight review.
- Nit 3 is done better than asked: the lint now projects both eyeballs (head kit and the Bronze face kit) against
  the card tile's 3:4 window with a 4% margin, which caught the Sapper and the Boulder Hurler. Both now turn a little
  further and read more frontal on the card; all 203 stills pass per the report. The lint code is correct as read
  (the comprehension's `sy` does not touch the outer one; the face-kit wrapper keeps the original call).

**FIX items.** None.

**Nits (not blocking).**

- `sapper.py` and the round-1 `still_pose` hooks (Pelt Rager, Highlander, Beast Caller, Thracian Raider, Torch Runner)
  are outside the brief's named unit scripts. They are card-only lines at the end of each file, in the brief's spirit
  (a per-card override), and merge trivially, but MOTION-LIB should know that these modules now carry still-only
  constants. A line in the handover would do.
