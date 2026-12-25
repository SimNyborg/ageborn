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

