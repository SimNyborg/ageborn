# Feedback for cloud builder merge15 (item 15, the Future and Cosmic merge)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## Note from the orchestrator (no verdict yet)
REVIEW-M15 is reviewing 55fd0e5 and d15b814 now. One note: the founder reward builder (item 35) also planned an unregistered "v19". Planned numbers are provisional; the orchestrator assigns the real one when each switch goes on. Keep your migration's number in one constant with its fixtures naming it once, so renumbering is a one-line change.

## merge15 phase 1 round 1: FIX (REVIEW-M15)
Checked at d15b814 (55fd0e5 and d15b814; base f40ed38), against item 15 sections 2, 3, 5 and 6, the owner's three answers (merge yes, the name stays "Future Age", the eight-age Long War comes with the new age, the Samurai Age is separate: nothing in these pushes touches either of the last two), D3-LEAD's proposal and REVIEW-3's three gaps.

What holds:
- **Nothing moves for players or for drops 1 and 2.** I ran 54 seeded bot-vs-bot matches: live, drop 1 and drop 2 × Short, Standard and Full × 3 seeds × 2 tier pairs, with 10 of the Full wars reaching the Future. The results (ticks, winner, reason, final hash, commands, rejected) are identical on d15b814 and its base f40ed38, and on the trial merge and origin/main-ipy06f e5f0529. A sorted JSON dump of the whole compiled content, and of 15 sections of it (ages, order, formats, units, turrets, powers, forts, capsules, arenas, War Path, Generals, roster shape, cosmetics, names, cardArena), is identical for live, drop 1 and drop 2. The hashes are 7261ed9b, d20a3fe7 and 05253a87. Nothing under `src/sim`, `src/ai`, `src/core`, `src/contracts` or the goldens is touched, and `SIM_VERSION` is 10.0.0. In a production build the overlay only ships in the lazy chunk of the sigfx dev page (`src/dev/sigfx`) together with `drops.ts`, as drops 1 and 2 already do. The game's own path never loads it (`services.ts` gates the preview on DEV).
- **The overlay matches the design.**
  - Every card of both ages is in the Future exactly once: 55 units, 12 turrets, 16 powers and 12 forts. No row says `cosmic`, and the Future's own rows are byte-identical.
  - The rescale only changes numbers that P scales: HP, attack and rider damage, `vsBaseDamage`, the shield, death-blast and call-in numbers, `hpPerSec`, power damage, `damagePerPulse` and trap damage. Every other number is unchanged, and the design's examples land: Deckhand 519/67, Hover Tank 1,859/133, Golem 2,186/108, Glass Rain 282, Lighthouse Sweep 122, Void Mine 319.
  - The age list stops at the Future: index 6, P and base HP kept, `xpToNext` null. Exactly the seven windows that reached the Cosmic Age are gone, and every other format is byte-identical.
  - The roster shape is 16/12/8/4, 6/4/2, 8/8 and 3/3/3/3. The Arena 3 gate gives one Future Age Unlock with both Support Rares.
  - The random capsule pool is the same card set in all 8 arenas (44 to 208 cards), and the merged Future's pool equals live Future plus Cosmic.
  - The Bolt Buoy is the Tesla Pylon's rule (`chain` count 2, which includes the primary, at 75%). The Shuttle Pad is the Slinger Camp's (gunner at 35%, every 12 s, one at a time).
  - The War Path is one region of 20 levels and 4 side nodes. Ids are kept, each half's effective tier, bot level, rewards and boss are kept, the Moon plays the City's windows, and its sides hang off `wp.cosmic.l05` and `l08`.
  - Drops 1 and 2 change only Bronze General plans, so replacing the Future plans loses nothing.
  - I played 27 merged matches with the Generals' merged plans and ex-Cosmic forts (`w1.future`, `w2.modern`, `full`), each twice. All are deterministic, none rejected a command, and ex-Cosmic troops, the Shuttle Pad and its gunner are in play.
- **The save step is planned, not live.** `migrations/index.ts` is untouched. The fixtures are frozen, and there are tests for idempotence and for "nothing else touched". In-place writes are fine, because a step receives a private deep copy (`SaveVersion`).
- **The interface answer.** The "merged value today" column matches `mergedFutureRows` on all 11 rows. All 43 names in the name column match `content.en.json`. The "set by drop 3" list matches A18.17.18 row by row, and I found no other absolute that drop 3 sets on a merged field. The levy is out of `mergedFutureRows`, and the answer says it is read-only for drop 3.
- **Checks.** `tsc` is clean on d15b814 and on the trial merge. `eslint` is clean on the touched paths. On d15b814, vitest over `src/content`, `src/meta`, `src/save`, `src/ui/screens`, `tools`, the goldens and `tests/integrity` gave 2,845 passed and 6 timeouts. The machine load was 20+ on 4 cores. All 6 pass in a rerun with a 300 s timeout (79 tests).

Items to fix:

1. **The trial merge with origin/main-ipy06f fails 2 tests**, both in `src/save/test/merge15Migration.test.ts`.
   - What fails: "is not in the live chain" (expected 18 to be 17) and "the result still passes today's schema" ("v: expected 18 but received 17").
   - Why: main-ipy06f has registered save v18 (the board, `src/save/migrations/v18.ts`). Its schema now wants v18, and the test still says v17 is live and v18 is reserved.
   - The trial merge is otherwise clean (only `src/content/index.ts` auto-merged). The other 10 failures there are timeouts, and all pass on rerun (126 tests).
   - Fix:
     - Merge main-ipy06f into merge15.
     - Freeze the pre-merge fixture as a v18 save with v18's fields (`pre-merge.v18.json`). Keep the step as v19, after v18.
     - Have the test read SAVE_VERSION 18.
     - Update v19's doc comment and the report ("v17 live, v18 reserved" is no longer true).
2. **The drop-3 field list and its guard exist only in prose**, which breaks the C3b handover. Two parts:
   - The answer (section 4) says "a test in `merge15.test.ts` will fail if `MERGE15_TUNING` names one of them". No such test exists. The only guard is `MERGE15_TUNING` equals `{}`, and that goes with the first tuning row.
   - C3b's patch-only test must exempt "exactly this list", but the list is a markdown table, so CONTENT-3 would copy it by hand.
   - Fix:
     - Export the list as data from `raw/merge15`. For example, `MERGE15_DROP3_FIELDS: Readonly<Record<CardId, readonly string[]>>` with paths such as `speed`, `attacks.0.vsBaseDamage`, `attacks.0.intervalMs`, `attacks.0.windupPct`, `attacks.0.splashRadius`, `attacks.0.volley`, and the abilities by kind (`abilities[resist]`, `abilities[summon]`, `abilities[timeStop].freezeMs`, `legendaryFreezeMs`).
     - Add the guard test: no `MERGE15_TUNING` patch touches a listed path.
     - Point section 4 of the answer at the export, so C3b imports it.
3. **The counter-matrix statement is wrong, and the tool it names does not exist.**
   - The answer (section 1) and the comment on `MERGE15_COUNTERS` in `drops.ts` say that until the merged matrix exists, "only their card hints (strong/weak) still read the eight-age rows". In fact the AI reads the matrix: `src/ai/book.ts` builds `counterBp` from `content.counters`, tiers V and up score counters with it, and the tier II-IV hints are derived from it.
   - The matrix holds cross-age pairs, but they were measured at the ex-Cosmic cards' P 4.48 stats (the Hover Tank at 2,509 HP against the Walker Mech). So merged runs field bots that overrate the ex-Cosmic cards.
   - The comment names `npx tsx tools/counters.ts --merge15`, but `tools/counters.ts` reads only `--signatures`.
   - Fix:
     - Correct both texts.
     - Add `--merge15` to `tools/counters.ts` (writing `generated/counters.m15.sig<n>.json`, registered in `MERGE15_COUNTERS`) before any merged gate row is read. Also list `tools/economy.ts` (the Age Capsule spread in 5.10) for the same flag.
     - Until the merged matrix exists, have a merged `sim-cli` report say its matrix is the unmerged one.
4. **The art plan (3.7) is only partly data, and three of its gaps are not on the report's next-push list.**
   - (a) **The Bolt Buoy's bolt.** `core/forts.ts` derives a tower's projectile and sound from its age's Ranged Common. In the merged build, `ion_spire` fires the City's `proj.plasma` / `shot_plasma` instead of its own `proj.ion` / `shot_ion`.
   - (b) **The Shuttle Pad's gunner.** The levy is now a Long Shot clone (range 260, `proj.plasma`). But `LEVY_VISUALS` (`src/visuals/forts.ts`) still draws `star_recruit` from the melee Deckhand's sheet, so a melee cadet would fire plasma bolts from 260 lu.
   - (c) **Basalt Moon, the Star Ark and the Moon levels.** 3.7 makes Basalt Moon the Future's second free classic scene and the Star Ark its second free base (`base.future@star_ark`), with Basalt Moon on the War Path's Moon levels. None of this has data or a plan, and with no Cosmic age to key them, both drop out of the merged build.
   - Fix: as data.
     - Keep each ex-Cosmic fort's own look on its derived attack: a look override in `FortSpec`, or by request if `core/forts.ts` is not yours.
     - Draw the gunner from a ranged Fleet Common with its ion bolt. The Lens Ranger is the natural one: either clone the levy from it, or change its `LEVY_VISUALS` source together with its projectile.
     - Model the second free classic scene and base, and the Moon levels' scene.
     - Put each of these on the next-push list beside `artAgeOf`, with its data shape.
5. **Cut-list item 2 was taken without a decision.**
   - `MERGE15_GENERAL_PLANS` says the Fleet-and-Moon loadouts for the Moon levels are "the cut list's item 2 (6.8)". But 6.8 lists cuts for when time is short, 5.1 and 5.4 plan these loadouts, and the report does not mention the cut.
   - As built, the Moon's ten levels field the same seven-card plans as the City's.
   - Fix: build them (data: nine Moon plans and the rule that the Moon chapter's levels use them), or have the orchestrator approve the cut. Either way, record it in `docs/decisions.md` and the report.

Nits:
- **The Ray Gun beats the Laser Pointer outright.** It is now the Laser Pointer at the same price and damage, plus 10 range and a +15% mark refreshed every 0.3 s. That is an upgrade, not a sidegrade (A3). Its row in `w1.future` decides. Note that `MERGE15_TUNING` covers units only, so the turret, fort and power rows of 5.10 need a tuning hook as data when tuning starts.
- **Floats in stat math.** The Shard Launcher variant uses `Math.round(a.damage / 4)`. Use integer math, as `rescale` does (CLAUDE.md determinism rule).
- **Content is data.** `SHUTTLE_PAD_CAMP` is special-cased by id inside `foldedForts`. Put its camp timing in `MERGE15_FORT_VARIANTS`. The turret variants could be patch objects instead of closures.
- **Rescale constants.** `MERGE15_P_TO` and `MERGE15_P_FROM` repeat the scale rows. Add a test that they equal `live.ages.future.pBp` and `live.ages.cosmic.pBp`.
- **Schema checks are looser for live content.**
  - `checkAgeKeys` accepts any subsequence of AGE_ORDER, so live content would no longer fail if an age went missing. Require `order.ages` to equal AGE_ORDER unless an age has `kits`.
  - The tower rule now lets every tower of a two-kit age splash or chain, not only the variant.
- **For the switch-on checklist.**
  - `WarPlanSchema` is a `v.object`, so the store's parse would drop `legacyCosmic` unless the schema gains it.
  - The replay schema keeps an optional `cosmic` loadout (5.9).
  - `RetiredAgeId`.
- **The merged build's UI still says "Cosmic".**
  - The power source line reads "War Path · Cosmic 7" for a level the map shows as 17 of 20.
  - The Astro Helm and Star Cloak source lines name the Cosmic Age.
  - The strings push should cover these, with the chapter names.
- **Report wording.** "Bolt Buoy chains two hops at 75%" should say one jump to a second foe. The data and the design agree: count 2 includes the primary.
- **Decisions not logged.** Record the build decisions in `docs/decisions.md`: v19 numbering, the Long Shot as the gunner's source, and the cut (item 5).

Orchestrator's decision on item 5: do not cut. Build the Fleet-and-Moon loadouts for the Moon levels (nine Moon plans and the rule that the Moon chapter's levels use them), as 5.1 and 5.4 plan, and record it in docs/decisions.md. On item 1: main-ipy06f now has v18 live (the leaderboard client); plan your step after it, keep its number in one constant (the founder reward also plans a step; the orchestrator assigns the real numbers at registration). Your pushes 7556689 and d6fa894 arrived after this review: say in your report which of these items they already answer.


## merge15 phase 1 round 2 (REVIEW-M15): PASS
Checked at 3e5d0c7, against origin/main-ipy06f 0626674. Main is fully merged into merge15, so the item-15 delta is 62 files over main. The round-1 answer is push 6, which sits inside the merge commit 81ee5a9. The pushes in between were checked too: 71c8d25, beb2d25, 3859192, 7556689 and d6fa894.

Which pushes answered round 1:
- **7556689 and d6fa894 answered no item.** 7556689 is report wording. d6fa894 moved the save step's number into one constant (the orchestrator's note), but its test still asserted save v17, so item 1 stayed open.
- **beb2d25 started on one nit.** It came before the review. It added the chapter names, the Ride-Along name and the merged strings, the start of the "UI still says Cosmic" nit.
- **Push 6 closed all five items and every nit.** The builder's report says the same, and it matches what I see.

Round-1 items:
1. **Save step: fixed.** The frozen input is now a v18 save (`pre-merge.v18.json`, with a joined board), and the test reads SAVE_VERSION 18. The step is still unregistered: `migrations/index.ts` is untouched, and its number lives in one constant (planned 19). The trial merge passes `merge15Migration.test.ts`.
2. **Drop-3 field list: fixed.** `MERGE15_DROP3_FIELDS` is now data and matches the answer's table. There is a guard test (no `MERGE15_TUNING` patch writes a listed path) and a test that the guard catches such a write. Section 4 of the answer points C3b at the export.
3. **Counter matrix: fixed.**
   - Both texts are corrected.
   - `tools/counters.ts --merge15` exists, and `counters.m15.sig2.json` (12,880 pairs) is registered. It measures every collectable merged unit, with the ex-Cosmic ones as Future cards.
   - `merge15CounterDrop` and the sim-cli report's title and params say when a merged build plays the unmerged matrix (merged drop 0 still does).
   - `sim-cli economy --merge15` runs the economy on the merged content.
4. **Art plan as data: fixed.**
   - The Bolt Buoy fires `proj.ion` / `shot_ion` (`towerMods.lookFrom`, look only, so the numbers still come from the age's baseline).
   - The Shuttle Pad's gunner is a Lens Ranger clone with its own id, `ride_along`: 110 HP, 14 damage, range 270, ion bolt. It is drawn from the Lens Ranger's sheet.
   - `cosmetics.freeLooks` lists Basalt Moon and the Star Ark, both from the `cosmic` family, and the Moon chapter's `scene` is Basalt Moon. Customize and the battle scene read these at the switch-on, which is on the report's list.
   - `artAgeOf` lands in 71c8d25. In the merged build, exactly the cards that live content lists as Cosmic keep Cosmic art (tested), with one exception: the new levy (first nit).
5. **Moon plans: fixed** (the orchestrator's decision).
   - There are nine Fleet-and-Moon plans, from the Generals' live Cosmic plans, through `GeneralDef.chapterPlans`.
   - The schema checks them with every War Plan rule, and the release gate covers them.
   - The War Path opponent reads them by the level's chapter. A meta test plays every Future level: Moon levels field the Moon plan, City levels the Future plan, and the earlier ages keep the War Plan.
   - The decision is recorded in `docs/decisions.md`.

Round-1 nits, all answered:
- Turret, fort and power tuning rows exist (`MERGE15_TUNING.{units, turrets, forts, powers}`), and the Ray Gun's row is on the tuning list.
- The Shard Launcher splits its damage in integer math (still 67).
- The camp timing is in `MERGE15_FORT_VARIANTS`, and the turret variants are patch objects.
- A test holds the rescale constants to the live scale rows.
- The schema is strict again. An age may be missing only where another age holds its kit (the kit count equals AGE_ORDER), and only a second kit's default tower may splash or chain.
- The power source line names the level as the map shows it ("Future 13" for the Moon's L3). The Astro Helm and Star Cloak read the Moon chapter.
- The switch-on list now includes `legacyCosmic`, the replay schema and `RetiredAgeId`.
- The report wording is fixed, and the build decisions are in `docs/decisions.md`.

What still holds:
- **Live and drops 1 and 2 are untouched.** I ran 54 seeded bot-vs-bot matches: live, drop 1 and drop 2 × Short, Standard and Full × 3 seeds × 2 tier pairs, with 10 Full wars reaching the Future. They are identical on 3e5d0c7 and 0626674, and on the trial merge. A JSON dump of the whole compiled content is identical for all three, at hashes 7261ed9b, d20a3fe7 and 05253a87, the same as at f40ed38. There is no change in `src/sim`, `src/ai` or `src/contracts`, the goldens are untouched, and `SIM_VERSION` is 10.0.0.
- **The `src/core/forts.ts` change is additive.** It adds the optional `towerMods.lookFrom` and `levyFrom.card`, and it throws on a bad card id. Live forts compile byte-identically.
- **The `src/app` changes are dev-only.** The `?dev=1&merge=1` preview and its storage keys are gated on `import.meta.env.DEV`. In a production build, the overlay sits in a lazy `drops` chunk: the entry lists it only among its lazy dependencies, and only dev chunks import it.
- **The merged content changed only where push 6 meant it to.** Its hashes are now e5483d3d (drop 0) and 95db0c73 (drop 2). Compared with round 1, the rescale, formats, War Path, arenas, Age Unlock and capsule pools are unchanged. The changes are the variants' looks, the levy (`star_recruit` → `ride_along`), the m15 description keys and the chapter sources.
- **Merged matches run cleanly.** I played 27 merged matches with the Generals' Future plans and ex-Cosmic forts (`w1.future`, `w2.modern`, `full`), each twice. All are deterministic and none rejected a command.
- **Checks.** `tsc` is clean on 3e5d0c7 and on the trial merge. `eslint` is clean on `src/content`, `meta`, `save`, `ui`, `app`, `core`, `visuals`, `src/sim/test` and `tools`. On 3e5d0c7, vitest over `src/content`, `meta`, `save`, `ui/screens`, `app`, `visuals/test`, the sim merge test, the goldens, `tools` and `tests/integrity` gave 7,464 passed and 3 skipped (285 files). On the trial merge, vitest over `src/content`, `meta`, `save`, `app`, `tests/integrity` and the goldens gave 2,189 passed. The trial merge itself is clean.

Nits:
- **The Ride-Along is filed under the wrong art family.** `LEVY_VISUALS` lists `ride_along` with age `future`. As a result:
  - `artAgeOf` returns `future` for a unit drawn from the Lens Ranger's Cosmic sheet.
  - `LEVY_PUPPETS` looks for `ion_ranger` among the Future's puppets, misses, and falls back to the City's Infantry puppet (the White Knight's).

  Its sheet still resolves by id, so sheet art is right. But the placeholder body and anything keyed by art age (palette, decals, death and effect variants) take the City's look. Fix: list it under `cosmic`, the art family, which `artAge.ts` says these lists are keyed by, and have the levy test read the art age for merged levies.
- **The save test will break on the next save step.** It pins `SAVE_VERSION` to 18 and the fixture's `v` to the live version. Founder35's planned step, or any other, will fail three tests again. Fix: run the frozen v18 fixture through the live chain to the current version first, then apply the step, and assert only `MERGE15_SAVE_VERSION > SAVE_VERSION`.
- **The merged matrix has no stale check.** `counters.m15.sig2.json` gets no notice when it goes stale, unlike sig1's in `signatures.counters.test.ts`. Once `MERGE15_TUNING` gets rows, it will go stale silently. Add the same notice, or a `counters --check --merge15` step on the tuning checklist.
- **Two lines of copy.**
  - "The Cosmic joined the Future." uses the short forms as nouns. Suggestion: "The Cosmic Age is part of the Future now. These were your Cosmic picks: put them in this loadout?"
  - "A camp on a pad that sends a Ride-Along…" repeats the pad. Suggestion: "Sends a Ride-Along, a weak gunner who hitched a lift, every 12 s (one at a time)…".
- **The screens gallery now always loads `drops.ts`.** `src/dev/screens/page.tsx` imports `@/content/drops` statically, so every gallery load (e2e included) pulls three counter matrices (about 0.5 MB each) and computes `mergedFutureRows`. A dynamic import behind `MERGE15_PREVIEW` keeps it lazy.
- **Process.** The round-1 answer sits inside a merge commit with main (81ee5a9), which makes it hard to review or revert on its own. Next time, commit the fixes first and merge main in a separate commit.

Merged (orchestrator): 3e5d0c7 is on main-ipy06f (merge def64b67), still behind MERGE15_LIVE.

## GO phase 2 (orchestrator)
Owner-facing questions from your report, decided by the orchestrator (small naming and copy calls; the owner can still change them):
- The Shuttle Pad's levy keeps the name **Ride-Along**.
- The merged Future keeps the flavour line "The future we were promised: dome cities, jetpacks and a base on the Moon."

Phase 2, behind the same switch, in this order:
1. The five round-2 nits above first (the Ride-Along's art family, the save test that survives the next save step, the merged matrix's stale check, the two copy lines, the lazy drops import in the screens gallery). Commit them on their own, then merge main-ipy06f in a separate commit (the reviewer's process note).
2. The UI items from your report's "What remains": the chapter banner at L11 and the Moon landscape on the War Path map, the Album's crew headings, Customize › Scenes and Bases showing freeLooks (Basalt Moon, the Star Ark), the battle scene reading WarPathChapter.scene for the AI side on Moon levels and the Star Ark base for base.future@star_ark. Each with Playwright captures at 844x390 and 1280x720 in the ?dev=1&merge=1 preview, judged at game scale next to the neighbouring ages.
3. Leave the backdrop and scene art itself alone: the item 55 package P1 WORLD (branch fix55-world) owns the late skies and the Moon's butte with its lander (docs/design-history/item55-audit-2.md 5.1, art-5 and art-6). Read its scene ids from the manifest; do not edit art/blender/world or public/art/backdrops.
4. Keep the switch-on list current in your report; the switch-on itself waits for the orchestrator.
Your reviewer stays REVIEW-M15; verdicts keep arriving here.

## merge15 phase 2 round 1 (REVIEW-M15): PASS
Checked at 9d9ea72, against origin/main-ipy06f e7ef80b. The commits:
- 0531777: the five round-2 nits, in their own commit.
- c686efb: main merged, in a separate commit.
- c7fac58: the phase 2 UI.
- 4358540: main baa4de7 merged.
- ddddfe9 and 9d9ea72: reports.

The order and the split are what "GO phase 2" asked for.

**Merging:** the trial merge into e7ef80b conflicts in two places. Both are trivial (item 1 below). With them resolved, everything below holds on the merged tree.

What holds:
- **Live and drops 1 and 2 are untouched.**
  - I ran 54 seeded bot-vs-bot matches: live, drop 1 and drop 2 × Short, Standard and Full × 3 seeds × 2 tier pairs. They are identical on the trial merge and on e7ef80b, and the JSON dump of the whole compiled content is identical too. The hashes are live 7261ed9b, drop 1 d20a3fe7, and drop 2 8fd22de2, which is main's re-pin after F2 round 3.
  - There is no change in `src/sim`, `src/ai` or `src/contracts`, and `SIM_VERSION` is 10.0.0.
  - **The live screens are unchanged.** I captured War Path (mid and maxed), the level-cleared ceremony, the Card Album, Customize › Bases and Backdrops, Home and the Army's Future tab at 844x390 and 1280x720 in the screens gallery, on e7ef80b and on the trial merge. Below the gallery's own toolbar, at most 0.034% of pixels differ, all from the waving flag and the fire. The toolbar itself differs only because its select now lists the two new dev variants.
  - In a production build, the screens gallery holds no reference to `drops` (`MERGE15_PREVIEW` is DEV-only, so the dynamic import is dropped).
- **The round-2 nits are fixed (0531777).**
  - The Ride-Along is listed under `cosmic`. `artAgeOf` says `cosmic`, and the levy test now checks each levy's art age and that its Common has a puppet in that family.
  - The save test runs the frozen v18 fixture through the live chain first, and asserts only `MERGE15_SAVE_VERSION > SAVE_VERSION`.
  - The merged matrix has a stale notice. I recomputed its input hash: fresh on 9d9ea72 (`36a8096f`) and on the trial merge (`91b608aa`, the matrix F2 round 3 regenerated on main).
  - Both copy lines are fixed.
  - The gallery imports `drops` only under `&merge=1`.
- **War Path map.**
  - The merged Future draws two bands. The Moon band uses the Cosmic landscape, sky and road, and each band has its label ("FUTURE / The City", "FUTURE / The Moon"). L11 has a chapter banner instead of a region gate, and the City boss's clear plays "New chapter / The Moon".
  - Next to the live Future/Cosmic boundary at both sizes (same save, live content), the structure matches. The road runs on with no gate, and the banner unfurls with an overshoot that respects reduced motion.
  - Two things in my captures look odd but are not item 15's: the previous band's label pinned at the left edge and overlapped by nodes, and the purple sky over the City's last levels. The live Future/Cosmic boundary shows both the same way.
  - Live bands are the live regions one for one (`key` and `art` are the age, `chapterIndex` 0), so the live map is unchanged (pixel check above).
- **Album crews.**
  - `rosterShape.future.albumGroups` is data. The schema checks that it holds exactly the age's collectable cards, each once.
  - At both sizes the Future section shows "The City 34", "The Fleet 26" and "The Moon 8" (68/68). The headings sit cleanly between the age bar and the grids, and the neighbouring ages (Modern) have no headings.
- **Customize.**
  - Basalt Moon sits beside Spire City as a second CLASSIC scene, and the Star Ark beside the standard base. Both equip with undo, and the stage shows them.
  - The Star Ark drawn on the Future stage matches the live Cosmic standard base.
  - The Cosmic's base skins and scenes draw their Cosmic art under the Future.
- **Battle.**
  - In the sandbox at both sizes, `&foeScene=future:basalt_moon&foeBaseSkin=future:star_ark` gives the foe half Basalt Moon and the Star Ark in team colour. Once loaded, it is identical to a native Cosmic foe (same base size and place, same scene). `&baseSkin=future:star_ark` draws the Star Ark on your own side at the Spire's size.
  - `warPathOpponent` sets the look on Moon levels, and the app keeps a side's look (`uiServices.ts`: `o.side.look ?? opponentLook`). The meta test checks every Moon level for `scene.basalt_moon`.
- **The rest.**
  - Free looks are not items (`freeLookOf`), meta and the screens treat them as owned, and the schema forbids a key shared with an item.
  - The art stays where it is: no change under `public/art` or `art/blender/world`; the aliases point at it.
  - Merged smoke: 27 matches with the Generals' Future plans and ex-Cosmic forts, each twice. All are deterministic and none rejected a command.
- **Copy and the AI-tells pass.**
  - New strings: "New chapter", "City" and "Moon", "The City", "The Fleet" and "The Moon". They follow the copy guide (sentence case, period words, short) and match the existing "New region". Nothing here would fit ten other games unchanged except the banner's emblem (first nit).
- **Checks.**
  - `tsc` is clean on 9d9ea72 and on the trial merge.
  - `eslint` is clean on `src/content`, `meta`, `save`, `ui`, `app`, `core`, `visuals`, the dev files touched, `src/sim/test` and `tools`.
  - On 9d9ea72, vitest over `src/content`, `meta`, `save`, `ui/screens`, `app`, `visuals`, the sim merge test, the goldens, `tools` and `tests/integrity` gave 7,535 passed and 3 skipped (289 files).
  - On the resolved trial merge, vitest over `src/content`, `meta`, `save`, `app`, `tests/integrity` and the goldens gave 2,270 passed.
  - The production build is green.

To do when main is next merged (neither blocks this verdict):
1. **Resolve two conflicts with e7ef80b.**
   - `docs/decisions.md`: two appended sections; keep both.
   - `src/i18n/content.en.json`, one line pair: keep merge15's `warp_barracks` line (with the new `m15` text) and main's `void_mine` name, "Welcome Mat" (fix55-copy).
2. **Refresh the name column.** Main's item-55 copy pass (fix55-copy, f1e5f03) renamed five merged-Future troops:
   - Crystal Guard → Rock Candy
   - Asteroid Golem → Moon Rock
   - Star Mortar → Night Light
   - Swarm Matron → Bug Nanny
   - Swarmling → Nipper

   The interface answer's section 5 says every rename is reported there with id, old and new name, because drop 3's Strong and Weak lines quote display names (REVIEW-3's gap 3). After the merge, update the table and tell D3-LEAD. It also renamed nine Future and Cosmic powers, four forts and a turret (Shard Spitter → Geode), which drop 3 does not quote.

Nits:
- **The banner's emblem is generic.** It is a ring with a dot, a target that could stand on any map. The chapter is the Moon, so the emblem should say so. One option with a reason that belongs to Ageborn: the Cosmic age icon, the planet with its ring, which 3.7 retires and which is already the Moon band's sky. A crescent or the lander would also work.
- **A possible stand-in mismatch while Basalt Moon loads.** In a sandbox frame frozen at load, the foe half showed the City's arch and pylons until Basalt Moon's layers arrived. 3.7 asks for the Cosmic stand-ins there. Check that the code-painted stand-in follows `SCENE_ALIASES` (to `cosmic`) and not the content age.
- **The report's Album counts don't match the Album.** It gives the City 40, the Fleet 32 and the Moon 8, which are the group sizes with forts. The Album headings read 34, 26 and 8, because the Album shows no forts. Say which numbers are which.
- **Some captures are missing.** The battle captures don't show the Star Ark base (it is off-screen). The Fleet's Album heading and the chapter ceremony exist at one size only. My own captures cover them and hold, but the report should carry its own.

Merged (orchestrator): 9d9ea72 is on main-ipy06f, with the two conflicts resolved as the reviewer said (decisions.md keep both; content.en.json: your warp_barracks m15 line and main's void_mine name "Welcome Mat"), and CardDex.tsx: your grid() helper with main's keyword variant added. Next: refresh the interface answer's name column for the five merged-Future renames from item 55's copy pass (Crystal Guard -> Rock Candy, Asteroid Golem -> Moon Rock, Star Mortar -> Night Light, Swarm Matron -> Bug Nanny, Swarmling -> Nipper; the orchestrator tells D3-LEAD), then the nits: the chapter banner's emblem should be the Moon's own (the ringed planet the Moon band already uses, or a crescent or the lander), check the stand-in follows SCENE_ALIASES while Basalt Moon loads, say which Album counts are which, and add the missing captures. Then phase 3 per your design's phasing, behind the switch.
