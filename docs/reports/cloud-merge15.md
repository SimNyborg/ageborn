# Cloud report: MERGE15 (queue item 15, phase 1: the Future and Cosmic merge behind a switch)

Branch `merge15`, from `origin/main-ipy06f`. Plan: `docs/design-history/item15-merge-future-cosmic.md` 6.3, using
sections 2, 3, 5 and 6. Nothing here is live: `MERGE15_LIVE = false`, and only `contentFor({ ..., merge15: true })`,
`sim-cli --merge15` and (later) `?dev=1&merge=1` build the merged age.

READY FOR REVIEW: f79c705e (push 58: the save step tied to the switch by a test; the meta rules tested on the live game again (it found one rule: the scripted tutorial counted as reaching the last age on seven ages, fixed); a broken Cosmic note never costs a profile; the strike case and the tester check; the switch in its own file, the merge tables still in the content chunk)

Earlier: 5f4a6c1d (push 57: the rulings on the switch-prep; PASS, in the R12 line); fb4ace9c (push 56: MERGE15-SWITCH-PREP; PASS, merges after R11); 7d62c0c0 (push 55: War Path readings corrected; Gunpowder s1 and s2); 4ddf4ea2 (push 54: the control and the first War Path reading; PASS); aad56d56 (push 53: the Hold deleted; PASS, merged); de71cca3 (push 52: the Pots' reload; accepted); 154fde8d (push 51: the strength rows; in review); 8ba6c4bb (push 50: the Pots' price, no price passes; in review); d96c12aa (push 49: the rulings on pushes 47-48; ruled); 3be43659 (push 47, with push 48's reading; ruled); 9a559b9e (push 46: the verdict on pushes 42 and 43; in review); 54f0e97a (push 45: the hint at ×1.0 and Reed Beds as a rally; in review); 71267498 (push 44: push 41's verdict, text only; in review); 74c0b2b4 (push 43: the rulings on push 42; in review); bb988bc1 (push 42: A2.7's list items 7 and 8, measured; ruled); 78118ee3 (push 41: push 40's FIX and A2.7's list items 1-6; in review); b8e57df3 (push 40: ruling 3's counters and ruling 1's row; FIX on one copy item, answered in push 41); 08655c3a (push 39 part 2: 4e's second pass; PASS, merged with A2.7); 71f746da (push 39 part 1: push 38's review fixes (a)-(f); PASS, merged into main-ipy06f); ce062c97 (push 38: push 37's review rulings 0-8; FIX for tools and tests, answered in push 39 part 1); ee4cc9d7 (push 37: push 36's review rulings 1-6; PASS, merged as 3654db72); 3133b2f9 (push 36: push 35's review rulings; PASS, merged as 83ce7d50); e856b293 (push 35: push 34's seven rulings, rule 2a; PASS, merged as 01189a3e); 1a522984 (push 34: push 33's nits, 4e's second pass; PASS, merged as 3a8f22ee); e10e8a14 (push 33: push 32's FIX for SIM-C3; PASS, merged with pushes 29-31b as cb594c7b); 68ea55aa (push 32: push 30's FIX for SIM-C3; FIX, answered in push 33); 03e5c496 (push 31b: push 31's FIX 1 and nits; PASS); 8479af16 (push 31: push 29's FIX and nits; FIX, answered in push 31b); c719cd96 (push 30: SIM-C3; FIX, answered in push 32); 0a0c97c3 (push 29: FIX, answered in push 31; the rulings on push 28 and its six nits); c9c8e316 (push 28: phase 4e's first tuning pass, the copy pass, the SIM-C3 request; PASS, to be merged after R5); 003e282b (push 27: push 26's FIX 1 and nits; PASS, merged on main as 41b9c34b); acfc0a90 (push 26: push 25's FIX 1-3; FIX, answered in push 27); a04268e7 (push 25: phase 4c; FIX, answered in push 26); 20a797da (push 24: push 23's FIX 1 and nits; PASS, merged); 757649d5 (push 23: push 21's FIX 1 and nits; code PASS, text FIX answered in push 24, merged); ebfe6c66 (push 22: push 20's FIX 1 and nits; PASS, merged); 08a5bcb8 (push 21: push 19's FIX, answered; pushed before push 20's verdict came); 33d6bda6 (push 20: phase 4f, the AI's First Cut in the book and the counter sample; FIX, answered in push 22); 293c5293 (push 19: phase 4a-4b; FIX, answered in push 21); 338d6a1d (push 18: round 3's loss-moon nit and the plan for phase 4; PASS, merged); c6461e5f (push 17: phase 3 round 3, Lady Angler's long hair, the VS quote, the victory sun gate and the current boss tag; PASS, merged on main as 7759b57d); efcbdeb6 (push 16: phase 3 round 2, the FIX items F1 and F2 after merging main, the orchestrator's three rulings and the nits); 537a00b9 (push 15: phase 3c, the Samurai Age's visuals and UI tables, the `?dev=1&shogun=1` preview, "8 ages" and Lady Angler's quote); c8089acd (push 14: phase 3a round 1's FIX items and nits, on top of pushes 11-13); bc1cf349 (push 13: phase 3e, the Samurai save step, planned and not registered); be3c9dd1 (push 12: phase 3d, Lady Angler's AI rules); e9591bdb (push 11: phase 3b, the Samurai War Path region and Lady Angler); 7a19ab8e (push 10: phase 3a, the Samurai Age's content overlay behind its switch); 961dfc4e (push 9: phase 2 round 1's follow-ups; main bebb6b7e merged before it)

**Phase 3, as I read it** (item15-merge-future-cosmic.md 6.5 with item15-samurai-age.md 9.1): the Samurai Age's code
side, behind its own switch, built the way the merge was: step 5's content overlay `contentFor({ shogun: true })`,
the per-age tables keyed by `AgeId | PendingAgeId`, strings, the AI (`ambush`, Lady Angler's plans), meta and save,
UI, tools. Not mine: the art (SAMURAI-PILOT and the art round, gated by the owner's look check), the Draw sim kind
(SIM-C3, K3c), drop 3's Future half (C3b). The design times step 5 after drop 3's switch-on; built behind the switch
now, it moves no live hash. If that is not what "phase 3" means here, say so in the feedback file and I switch.

## Push 1 (content overlay, interface answer)

**Done**

- `src/content/raw/merge15/` (new): the overlay `applyMerge15(raw, meta)`, its data and the power scale.
  - The Cosmic rows (21 units, 6 turrets, 6 forts) join the Future with their ids, after the Future's rows; the Cosmic
    table is gone, the age list stops at the Future (seven ages), and the Future becomes the last age (`xpToNext` null).
  - One power scale (3.4): every Cosmic number × 33,200 / 44,800, half up, as data (`rescale.ts`). Checked against the
    design's examples (Deckhand 519 HP and 67 damage, Hover Tank 1,859 and 133, Mothership 1,556, Glass Rain 282).
  - Twins as variants (3.5): Ray Gun marks (15% for 2 s), Shard Launcher fires 4 × 67 with splash 40, Bolt Buoy's bolt
    jumps once to a second foe at 75% (chain count 2 includes the first target), Shuttle Pad levies a gunner at 35% every 12 s.
  - Seven slots (3.6): roster shape 16/12/8/4 troops, 6/4/2 turrets, 8/8 forts, 3/3/3/3 powers, two kits; Arena drops
    and the Age Unlock drop the Cosmic. Crews (City 20, Fleet 12, Moon 8) as data.
  - Generals: every Future plan rebuilt from the merged pool (3.3), Cosmic plans removed.
  - The War Path: the Cosmic region becomes the Future region's Moon chapter (levels keep their ids
    `wp.cosmic.l01`–`l10`, `s1`, `s2`; 20 levels and 4 sides in one region; Moon tiers continue the City's; Moon formats
    are the City's). `cardChapter` records which chapter grants each ex-Cosmic card.
  - Commander names: the Future's name pool merges the City and Fleet pools; Cosmic collections move to the Future.
- Content plumbing: `contentFor({ signatures, merge15 })` with a `(drop, merge)` cache and counter key; formats and the
  War Path are built from an age list (`formatsFor`, `buildLevels(rows)`); the schema checks per-age records against the
  content's own age list and counts per kit (`AgeRosterShape.kits`).
- Tools: `sim-cli --merge15` for every command (env `AGEBORN_MERGE15`), reports to `reports/m15/` or
  `reports/sig<n>-m15/`, titled and hashed as merged.
- `docs/requests/sig3-item15-interface-answer.md`: agreed to drop 3's order and ownership, with four changes, and closed
  the three gaps of `d3-lead.md` (levy out of `mergedFutureRows`; a table of the numbers drop 3 sets on purpose; no card
  renamed, the levy only, with the name column).

**Proof that live, drop 1 and drop 2 do not move**

- Content hashes unchanged: live `7261ed9b`, drop 1 `d20a3fe7`, drop 2 `05253a87` (a test). Merged drop 0 is
  `68850448`, merged drop 2 `4f055d52`.
- 36 headless matches (drop 0: short, standard, full, last, w1.future, w2.modern; drops 1 and 2: short, standard, full;
  seeds 1 to 3) run on this branch and on `origin/main-ipy06f`: every line, hash included, identical.
- Live War Path and formats dumped as JSON on both: identical. No golden touched; `SIM_VERSION` unchanged.

**Checks:** `npm run typecheck` and `npm run lint` clean; `vitest run src/content src/meta tools`: 93 files, 1,749
passed, 1 skipped (`merge15.test.ts`: 31 tests).

**Not done yet (next pushes):** meta reads the War Path chapter (grants by `cardChapter`, stars per chapter) and the
Age Unlock's Rares; sim/AI checks on seven ages; `artAgeOf` and the ex-Cosmic manifest entries; strings; the Album
crew headings, the chapter banner and the "Your Cosmic deck" card; the dev pages `?dev=1&merge=1`; the save migration
(frozen fixtures, not registered; planned as v19, since v17 is live and v18 is reserved by the leaderboard client);
smoke runs.

## Push 2 (meta reads the chapters; the save step)

**Done**

- `src/content/warPathChapters.ts`: the one place that maps a level id to its chapter (`wp.<chapter>.lNN`) and a card
  to the chapter that grants it (`cardChapter`). For live content the chapter is the region and the number the index,
  so every helper returns what the old code computed (a test walks every live level and card).
- Meta and the UI model use it: War Path fort and power grants, side-node grants and their parent level, the star
  milestone (counted per chapter, so City stars never pay the Moon's fort), the bots' War Path power rule, the
  cosmetic boss and star sources, the release gate's side-node check and the power source line. In the merged build
  the Moon's L4/L6/L8 grant the Shuttle Pad, Void Mine and Bolt Buoy, and its side nodes open off `wp.cosmic.l05` and
  `l08` (before, they would have opened off levels that do not exist).
- The merged Age Unlock gives both Support Rares (`capsules.ageUnlock.rares`, checked by the schema) with the starter
  Commons; live gives one, as before. The merged starter loadout is the design's (3.3), tested.
- Save step v19 in `src/save/merge15/v19.ts`, **not registered** (the live chain ends at v17; v18 is reserved by the
  leaderboard client, so I planned for **v19**). It fills each empty Future slot from the Cosmic loadout (troops by
  level, ties in the frozen merged table order), drops `loadouts.cosmic`, keeps a `legacyCosmic` note when a Cosmic
  card was left out, moves Cosmic scene and base-skin equips to a Future in its classic look (the v14 rule holds), and
  turns pending Cosmic capsules into Future ones. Frozen fixtures `fixtures/pre-merge.v17.json` and
  `post-merge.v19.json`; 11 tests (idempotent, nothing else touched, today's schema passes on everything but the removed
  Cosmic loadout, which today's schema still requires; that is why it cannot be registered before the switch-on).

**Proof:** the 36 matches rerun on this push: identical to `origin/main-ipy06f` again. Typecheck and lint clean;
`vitest run src/save src/meta src/content`: 84 files, 1,573 passed, 1 skipped; `src/ui/screens` and `tools` green.

## Push 3 (sim on seven ages, art family, smoke)

- `src/sim/test/merge15.test.ts`: seven ages with the Future last; the Vanguard of every age (the Future's Android
  Pair) as today; every Future row compiles to the same sim numbers; a Full War and a Future window with an ex-Cosmic
  deck run to an end, deterministically.
- `src/visuals/artAge.ts`: `artAgeOf(card)` and `artAgesFor(ages, cards)`, read from the visual tables (puppets, fort
  and levy lists are keyed by art family). Live: every card's art age is its content age (tested); merged: exactly the
  ex-Cosmic cards keep Cosmic art, and every merged Future card has a manifest entry. The game's per-match art loading
  holds unit and fort sheets by visual id and turrets by source, so a merged battle needs no change in the provider.
- Smoke (not a gate; tuning waits for drop 2's release run): `sim-cli balance --merge15 --mode smoke`, six ex-Cosmic
  cards in `w1.future`, 20 matches each: 0 crashes in 120. Two signals worth a look in tuning: the **Mothership
  −35 points [−50, −20]** (in today's Cosmic window +7.5 [−18, +33]) and the **Star Mortar −25 [−47, −3]** (today
  −7.5; drop 3 reworks it anyway). The Future Legendaries it now meets are scaled for the Future, so the Mothership's
  ×0.74 may be too much for a Legendary; it is a candidate for `MERGE15_TUNING`. Others within noise.
  `sim-cli match --merge15` on short, full and w1.future: the Future's own rows give today's hashes, as they should.

## Push 4 (the `?dev=1&merge=1` preview, strings)

- **Preview:** `?dev=1&merge=1` (alone or with `sig=<drop>`) boots the whole app on the merged content with a save of
  its own (`ageborn.m15/`, or `ageborn.sig<n>-m15/`), seeded once from the player's; the live game's save is never
  touched (tested). Since today's save schema still requires a Cosmic loadout, the preview's store writes an empty
  one where a preset lacks it (`merge15SaveShim`, preview only); the real migration is v19 at the switch-on. Without
  the shim the preview showed "Your progress couldn't be saved"; with it, it saves. Production builds ignore the flag.
- The screens gallery takes `&merge=1` too, with a new "Army tab: Future" variant
  (`?dev=1&merge=1#screens/army-future/maxed/844x390`).
- **Strings** (English, copy guide; Danish comes with v1.1): the merged Future's flavour ("The future we were
  promised: dome cities, jetpacks and a base on the Moon.") and mechanic line (both halves); the War Path chapter
  names "The City" and "The Moon"; the Album's crew headings (City, Fleet, Moon); the "Your Cosmic deck" card (title,
  body, Use, Keep mine); new descriptions for the four variants (Ray Gun marks, Shard Launcher volley, Bolt Buoy
  chain, Shuttle Pad gunner). The Shuttle Pad's levy is renamed **Ride-Along** (a weak gunner who hitched a lift),
  because "Space Cadet" is also the Long Shot's skin. The merged build reads these through `card.<id>.m15.*` and
  `age.future.m15.*` keys (the schema allows them only in a build without the Cosmic); at the switch-on they replace
  the live texts under the plain keys. (Push 6 replaced the key stem with a levy of its own id, `ride_along`.)
- New test: no two shown cards of one age share a name or a description, live and merged (passes on both).
- Screenshots of the merged preview (`docs/reports/img/merge15/`): the Army's Future tab with the ex-Cosmic cards in
  their Cosmic art (`army-future-844.webp`, `army-future-1280.webp`) and the one Future region of 20 levels
  (`warpath-844.webp`, `warpath-1280.webp`).

**Last commit:** see `git log origin/merge15`.

**Full checks before the final push:** `npm run typecheck` and `npm run lint` clean; full `vitest run`: 477 files,
10,252 passed, 1 failed, 2 skipped; the failure (an integrity check on a `*Key` property name) is fixed and its files
(`tests/integrity`, `src/core`, the merge tests) rerun green;
`npm run build` green (the merge's data stays in the lazy `drops` chunk). The 36 matches again identical.

## Push 5 (answer to the orchestrator's note)

The orchestrator's note: item 35 also planned an unregistered "v19", and the real numbers are assigned at the
switch-on. The step's number now lives in one constant, `MERGE15_SAVE_VERSION` (19 for now) in
`src/save/merge15/step.ts` (renamed from `v19.ts`; the export is `merge15Step`). The tests read the constant, and the
frozen result fixture is `post-merge.json` (its own `v` is ignored by the test, which compares with
`MERGE15_SAVE_VERSION`), so renumbering is a one-line change. The pushes above that say "v19" mean this step.

## Push 6 (REVIEW-M15 round 1: the FIX items, after merging main-ipy06f)

Merged `origin/main-ipy06f` (6cef238f) into merge15 first. Ten files conflicted with the Mint preview (queue item 42);
both previews now live side by side (the Mint does not combine with `merge=1`; its loaders sit over the drop's).

Which items the pushes after the review (7556689, d6fa894) already answered: d6fa894 put the step's number in one
constant (the orchestrator's note, part of item 1); 7556689 was report wording only. Push 4 (beb2d25e) had added the
chapter names and the Ride-Along name, part of the "UI still says Cosmic" nit. Everything else is this push:

1. **Save v18 is live.** The frozen input is now a v18 save (`pre-merge.v18.json`, with a joined board that the step
   leaves alone); the test reads `SAVE_VERSION` 18 and requires the step after it; the step's doc and this report
   no longer say "v17 live, v18 reserved". The step stays planned as 19, in one constant.
2. **The drop-3 field list is data**: `MERGE15_DROP3_FIELDS` (paths such as `speed`, `attacks.0.windupPct`,
   `abilities[resist]`, `abilities[timeStop].freezeMs`) with `unitPatchPaths` and `touchesPath`; a guard test that no
   `MERGE15_TUNING` patch writes a listed path (and a test that the guard sees such a write); section 4 of the
   interface answer points C3b at the export. `MERGE15_TUNING` now has rows for units, turrets, forts and powers (the
   nit on 5.10's turret, fort and power rows).
3. **Counter matrix.** Both texts corrected (the AI reads the matrix, not only the card hints). `tools/counters.ts
   --merge15` writes `generated/counters.m15.sig<n>.json` (hash `m15-sig<n>-...`); I ran it for drop 2 (12,880 pairs,
   5 minutes) and registered it in `MERGE15_COUNTERS`. A merged run without its matrix says so in the report's title
   and params (`merge15CounterDrop`, `merge15Counters`). `sim-cli economy --merge15` runs the economy on the merged
   content (the Age Capsule spread, 5.10).
4. **Art plan as data.** (a) The Bolt Buoy fires the ion bolt (`towerMods.lookFrom: 'ion_ranger'`, look only).
   (b) The Shuttle Pad's gunner is the Lens Ranger's clone (`levyFrom.card`) with its own id `ride_along`, drawn from
   the Lens Ranger's sheet (`LEVY_VISUALS`). (c) `Cosmetics.freeLooks` gives the merged Future Basalt Moon and the
   Star Ark as free looks drawn from the `cosmic` family, and the Moon chapter names Basalt Moon as its levels' scene
   (`WarPathChapter.scene`). Customize and the battle scene read these at the switch-on (on the list below).
5. **Moon plans built** (the orchestrator's decision: no cut): nine Fleet-and-Moon loadouts (`MERGE15_MOON_PLANS`,
   from the Generals' live Cosmic plans) through `GeneralDef.chapterPlans`; a test plays every Future level and checks
   that Moon levels field the Moon plan and City levels the Future plan. Recorded in `docs/decisions.md`.

Nits: the Shard Launcher splits its damage in integer math (same 67); the Shuttle Pad's timing is in
`MERGE15_FORT_VARIANTS` (no special case by id) and the turret variants are patch objects; a test holds
`MERGE15_P_TO`/`MERGE15_P_FROM` to the live scale rows; the schema is strict again (an age may be missing only where
another holds its kit, and only a second kit's default tower may splash or chain; both with failing-case tests); the
power source line names the level as the map shows it ("War Path · Future 13" for the Moon's L3) and the Astro Helm
and Star Cloak read "Beat the Moon boss on Normal" and "All 3 stars in the Moon chapter"; the Bolt Buoy wording is
fixed above; the build decisions are in `docs/decisions.md`.

Then merged `origin/main-ipy06f` again (06266742; only docs and `tools/signatures` changed). Checks before the push:
typecheck and lint clean; the full vitest suite, 502 files, 10,454 passed, 3 skipped, none failed; `npm run build`
green. Live is unchanged: the 36 matches are identical to `origin/main-ipy06f` at 06266742 (the reference rerun on
that commit), the live, drop-1 and drop-2
counter files are up to date, and no golden or `SIM_VERSION` changed.

## Push 7 (round 2's nits, then main merged on its own)

The orchestrator decided the two owner questions (Ride-Along stays; the flavour line stays). The five nits are one
commit (05317773), and main-ipy06f (b4be0cc0) is merged in a separate commit after it, as the reviewer asked:

1. **The Ride-Along's art family.** `LEVY_VISUALS` lists `ride_along` under `cosmic` (its art family; content age
   Future), so `artAgeOf` says `cosmic` and `LEVY_PUPPETS` finds the Lens Ranger's puppet instead of the City's
   Infantry. The levy test now checks the art age of every levy and its Common, and that each levy's Common has its
   own puppet in that family; the art-age test lists the Ride-Along with the ex-Cosmic cards.
2. **The save test survives the next save step.** It runs the frozen v18 fixture through the live chain (`migrate`) to
   the live version first, then the step, and asserts only `MERGE15_SAVE_VERSION > SAVE_VERSION`. The frozen result is
   compared whole while v18 is live, and on the parts the step writes once later steps exist.
3. **Stale notice for the merged matrix**, as drop 1's: `merge15.test.ts` recomputes the merged drop-2 input hash and
   logs a notice when `counters.m15.sig2.json` lags. `npx tsx tools/counters.ts --merge15 --signatures 2 --check` is on
   the tuning list below.
4. **Copy:** "The Cosmic Age is part of the Future now. These were your Cosmic picks: put them in this loadout?" and
   "Sends a Ride-Along, a weak gunner who hitched a lift, every 12 s (one at a time)."
5. **The screens gallery is lazy again:** `drops` is imported dynamically, only under `&merge=1`. Checked in the
   browser: without `&merge=1` no `drops` request is made; with it, the Army tab shows the merged Future.

Checks: typecheck clean; eslint clean on `src`, `tools` and `tests` (the repo-wide `npm run lint` reports 48 errors in
files under `docs/design-history/item55-audit-2/design` and `docs/reviews/d1r2-ui`, which came from main, da207874;
not item 15's); full vitest 510 files, 10,557 passed, 3 skipped; `npm run build` green; the 36 matches are identical
to `origin/main-ipy06f` at b4be0cc0 (main's drop-3 sim and AI changes included).

## Push 8 (phase 2: the UI behind the switch)

All of it in the `?dev=1&merge=1` preview, judged at 844x390 and 1280x720 next to the neighbouring ages
(captures in `docs/reports/img/merge15/`).

- **War Path map** (`warpath-moon-*.webp`, `warpath-chapter-open-1280.webp`): the merged Future draws two bands, the
  City and the Moon, each with its own landscape (the Moon band uses the Cosmic theme, read from the existing scene ids
  and region themes; no backdrop art touched). L11 has a chapter banner in the Future's accent instead of a region
  gate; it unfurls when the chapter opens, with the ceremony "New chapter / The Moon". Dev variants `warPath-moon`
  and `warPath-chapter`.
- **Album crews** (`album-city-*.webp`, `album-fleet-844.webp`): `rosterShape.future.albumGroups` (data, schema
  checked) gives the City, the Fleet and the Moon. The groups hold 40, 32 and 8 cards with the forts (what the schema
  counts); the Album shows no forts, so its headings read 34, 26 and 8 (68 in the Future's section).
- **Customize** (`customize-star-ark-*.webp`, `customize-basalt-moon-*.webp`): the Future's Bases list the Star Ark
  and Scenes list Basalt Moon as free tiles beside the standard ones; equipping works with undo and the stage shows
  them. The Cosmic's three base skins and two scenes, now the Future's items, draw their Cosmic art too.
- **Battle** (`battle-moon-foe-*.webp`, sandbox with `&foeScene=future:basalt_moon&foeBaseSkin=future:star_ark`): on
  the Moon levels the AI's half shows Basalt Moon (`warPathOpponent` reads `WarPathChapter.scene`); the seam to the
  player's City scene blends as other scene pairs do. `base.future@star_ark` is a manifest alias of `base.cosmic`.
- **Free looks** are not items: `src/content/freeLooks.ts` finds them, meta (`ownsCosmetic`, `equipCosmetic`,
  `sideLook`) and the screens treat them as owned by everyone, and the schema forbids a key shared with an item.
- Decisions in `docs/decisions.md` ("Item 15: phase 2").

The parity rule for base skins (A5.8: a skin keeps its base's anchors and height) caught the first Star Ark alias, the
Cosmic base being 1/15 taller; the aliases now draw the Cosmic art at the Future base's size and anchors.

Then `main-ipy06f` baa4de7d (drop 3's C3a content, SIM-A3/B3, item 58) was merged in its own commit; the only
conflict was two appended sections in `docs/decisions.md`, both kept.

Checks on the merged tree: typecheck and `npx eslint src tools tests` clean; full vitest 521 files, 10,723 passed,
3 skipped; build green; the 36 matches (drops 0 to 2, six and three formats, three seeds) hash-identical to
`origin/main-ipy06f` baa4de7d.

## Push 9 (phase 2 round 1's follow-ups)

`main-ipy06f` bebb6b7e was merged first (a fast-forward: main already held 9d9ea722); full vitest on it 561 files,
11,106 passed, 3 skipped.

- **The name column** (`docs/requests/sig3-item15-interface-answer.md` section 5): the five merged-Future renames of
  item 55's copy pass are in the table, with a "Renames since the agreement" list (id, old, new) for D3-LEAD: Crystal
  Guard → Rock Candy, Asteroid Golem → Moon Rock, Star Mortar → Night Light, Swarm Matron → Bug Nanny, Swarmling →
  Nipper. Section 4's table uses the new names too. No string in `src/i18n` quotes an old name.
- **The banner's emblem** is the chapter's age glyph (`AgeGlyph` of the band's art family), so the Moon's banner
  carries the Cosmic Age's ringed planet, the one in the Moon band's sky (`warpath-moon-emblem-*.webp`).
- **The stand-in while Basalt Moon loads** followed the content age: the painted layers were the City's. Now
  `sceneArtAge` (scenes.ts) gives the age an aliased scene draws from, and the code-painted sky, far and mid layers use
  it; `beginMatch` keeps that age's stand-ins. Captured with Basalt Moon's files blocked (`battle-standin-*.webp`): the
  foe half shows the Cosmic's painted spires and moon ground, not the City's arch.
- **The Album counts**: the groups hold 40, 32 and 8 with forts (the schema's count); the Album, which shows no forts,
  reads 34, 26 and 8. The push 8 text says so now.
- **Captures**: the Star Ark on the foe's side in battle (`battle-star-ark-*.webp`, the camera on the foe's base), the
  Fleet heading at 1280 (`album-fleet-1280.webp`) and the chapter ceremony at 844 (`warpath-chapter-open-844.webp`).

Checks: typecheck and `npx eslint src tools tests` clean; vitest over `src/visuals`, `src/ui/screens`, `src/render`
and the merge15 content test 158 files, 5,993 passed.

## Push 10 (phase 3a: the Samurai Age's content overlay, behind `SHOGUN_LIVE`)

Design: `docs/design-history/item15-samurai-age.md` (9.1 step 5). Phase 3 is split into reviewable steps: **3a** the
content overlay (this push), **3b** the War Path region and Lady Angler, **3c** the per-age visuals and UI tables keyed
`AgeId | PendingAgeId`, the Album rows and the `?dev=1&shogun=1` preview with captures, **3d** the AI's `ambush`
personality, **3e** the save step. Each comes with its own READY FOR REVIEW line.

**Done**

- `src/content/raw/shogun/` (new): `table.ts` holds the age's rows as data, `index.ts` the overlay
  `applyShogun(raw, meta)`. `contentFor({ signatures, shogun: true })` builds drops 1-2, the merge, drop 3, then the
  age. `shogun` implies the merge and needs drop 2 or later under it (`SHOGUN_MIN_DROP`; the rows read drop 2's
  Spotting, and the schema flags the Whistle Archer's mark without it). `SHOGUN_LIVE = false`.
  - 20 troops (8/6/4/2) with 3.1's numbers and 4.1's signatures, the First Cut as the new `draw` ability (4.2's
    numbers: ready 6 s, sheathe 0.4 s, ×2, a 0.1 s draw, clear 60), the Rice Porter (summon) and the Levy Recruit
    (Barracks Row's levy). 6 turrets (3/2/1), 8 powers (4 Home, 4 Field), 6 forts (2 walls, a tower, a camp, 2 traps).
  - The age at index 3, P 1.57, base HP 12,560, 800 XP to the Gunpowder; the four later ages one index up
    (`CONTENT_AGE_ORDER`, one cast for the id in `content/ages.ts`; `AgeId` gains `shogun` at the switch-on).
  - Eight-age windows: the Long War and Last Base Standing take all eight with `WINDOW_XP_8` (620 ... 1,700, 9,620 XP),
    Medium War is Stone to Gunpowder, the War Path's `w1.shogun`, `w2.medieval`, `w2.shogun` exist, no seven-age
    window is left. `formatsFor` takes the eight-age row as an option, so the live formats are unchanged.
  - Meta: roster shape (forts 2/1/1/2), AI Commander names (8 given names, 10 surnames, all within 21 letters),
    every General's Samurai War Plan per 7.3 (no Wall Miners; only The Warden brings a Legendary, the Castle Lord),
    the signature cards, the age in every arena's drops from Arena 1 (Gunpowder leaves Arena 1 as in phase 1), Arena
    2's Age Unlock for the Samurai and Gunpowder ages, `cardArena` from `NEW_CARD_ARENA`, the Road items of 7.4 and
    the region tile at 4,350 (970 Amber, Big Drum, Horse Fence, Covered Pit). No existing Road node moves.
  - The schema knows the age: the `draw` family and its rules, "Full War is 7 ages" reads 8 with the age, the 4,350
    node, the age's kit in `checkAgeKeys`.
- `src/content/generated/counters.shogun.sig2.json`: the age's counter matrix on drop 2 (16,290 pairs, 6 min 41 s;
  `npx tsx tools/counters.ts --signatures 2 --shogun --check` says it is current), registered in `SHOGUN_COUNTERS`.
- Strings (`content.en.json`): the troops' names, signature lines, strong and weak lines; the turrets', powers' and
  forts' names and descriptions; the porter and the levy; `age.shogun` (name "Samurai Age", flavour, mechanic);
  `kw.draw` ("First Cut"). The copy guide's keyword templates are followed; no macrons, no "draw" in player text.
  `strings.test.ts` checks every key the build references.
- Tools: `sim-cli --shogun` (implies `--merge15`; reports go to `<dir>/sig<n>-shogun/`, the reference build is the
  same drop merged without the age), `tools/counters.ts --shogun`.
- `src/content/test/shogun.test.ts` (20 tests): the switch is off and the live (7261ed9b), drop 1 (d20a3fe7), drop 2
  (8fd22de2) and merged (e5483d3d, 4119d438) hashes are where they were; caching; the drop 2 floor and the double
  apply refused; inputs never mutated; validation; age order and scale; formats; roster counts and starters; the
  First Cut; the meta rows.
- `docs/decisions.md`: the section for phase 3a.

**Not built around: a design gap for the orchestrator (question 1 below).** 3.3's Field powers (Tall Grass, a drop;
War Fan, a rally; Morning Fog, a cloud; First Arrows, a volley) give the kit three supports and no assault or
precision tool, so the schema's A5.7 check flags three findings. 3.3 says the kit follows Medieval's template, which
it does not. I kept the rows as designed; the test lists exactly these three findings, so any other one fails it.

**Smoke:** `sim-cli match --signatures 2 --shogun` on `w1.shogun`, `standard` and `full`, and `--signatures 3
--shogun` on `w2.medieval`: all four end by a base falling (3:40, 10:37, 15:31 with seven evolves each side, 7:01).

Checks: typecheck and `npx eslint src tools tests` clean; vitest over `src/content`, `tests/integrity`, the tools'
drops, cli, signature and Mint switch tests and the tray names: 57 files, 1,224 passed, 1 skipped. The live and drop
hashes match `848e5785` (the previous head) exactly.

## Push 11 (phase 3b: the Samurai War Path region and Lady Angler)

**Done**

- **The region** (7.2, `SHOGUN_REGION` in `raw/shogun/index.ts`): 10 levels and 2 side nodes between the Medieval and
  Gunpowder regions, base tier III, bot level 4 (the boss 5), Power Hour and Sudden Siege, the Wound Doctor at L3, the
  War Kite and a Silver Capsule at the boss, the extra Arrow Slit. The Generals and windows are 7.2's (`w1.shogun`,
  `w2.medieval`, `short.bronze`, `w4.stone`), L1 teaches the First Cut (`warPath.teach.firstCut`, 4.11's caption), the
  side nodes are Tempest (Big Drum) and Moss (Horse Fence). Built by the merge's `buildLevels` on the merged rows
  (`mergedWarPath` now takes the rows), so the Moon stays the Future's second chapter.
- **The neighbour's shift:** every later region plays windows that start one age later (Gunpowder L2 `w2.shogun`, its
  boss `w4.bronze`); no level id moves and Stone to Medieval are unchanged, so the save keeps every star where it is.
- **Lady Angler** (7.1, `raw/shogun/angler.ts`): the pending id as one cast (`ANGLER`), personality `ambush` (new in the
  content type and schema; the AI plays an unknown personality as Balanced until 3d), tiers V-VIII, 7.1's weights, no
  hidden bonus, eight War Plans from 7.1's table by id (through item 55's renames), signature cards Pike Pair and Teppo
  Gunner (the list takes no powers). She joins before Echo, is on no Conquest board and no Commander list, and a new
  optional `GeneralDef.offLadder` keeps her out of `ladderGenerals` until she is tuned (9.4). The schema allows her only
  in a build with the age.
- **Strings:** `general.angler` (name, personality, signature, VS line "After you."), the 12 level names, the region
  and short region name, the teach tip.
- **Tests** (`shogun.test.ts`, 28 now): the region's place, Generals, windows, rewards and grants; the neighbour's
  shift; the names; Lady Angler's place, profile, Ladder exclusion and plans.
- `docs/decisions.md`: the section for phase 3b.

**Smoke:** `sim-cli match --signatures 2 --shogun --format w4.stone --p1 bot:angler:6`: plays to a base kill at 8:22.

Checks: typecheck and `npx eslint src tools tests` clean; vitest over `src/content`, `src/meta`, `src/ai`,
`tests/integrity`, `src/i18n`, the War Path screens and the tools' drops test: 131 files, 2,114 passed, 2 skipped.

**Not yet:** her emote quote "Ah, a nibble." (a cosmetics quote item, 3c) and her portrait (art).

## Push 12 (phase 3d: Lady Angler's AI rules)

3d before 3c: it is small, pure and finishes Lady Angler; 3c (the visual and UI tables) is next.

**Done**

- `ai/personalities.ts`: `PersonalityId` gains `ambush`, and three flags (`lure`, `ambushDrop`, `evolvePush`) that only
  `ambush` sets. `ai/brain.ts` reads them:
  - **the lure** (rule 2): a foe Heavy, charger or Legendary within 300 lu of her front sends her Back for 4 s, then
    Hold; at most one lure every 12 s;
  - **the ambush** (rule 3): Tall Grass (any drop power) waits until the foe's front is past mid-lane with two or more
    shooters behind it, then goes at once;
  - **bank, then push** (rule 4): from 85% of the foe's XP bar she spends nothing for at most 15 s per foe age (never
    with foes in her half), and for 20 s after the foe evolves she charges unless outnumbered two to one.
  - Rule 1 is her plan's order with the Hold at any tier.
- `src/ai/test/ambush.test.ts` (7 tests): the flags are hers alone; each rule fires when it should and not otherwise.

**Measured** (tier VI, her plans and weights, both seats): against Pip on `w2.medieval`, 40 matches each, the Balanced
rules win 13, `ambush` with a front-line opening and a defences research bias won 5 (so those two are gone), `ambush`
as pushed wins 12; against Kettle on `w4.stone`, 30 each, 11 against Balanced's 12. So the rules cost her nothing
measurable; her strength against the region's targets is the age's balance pass (she stays off the Ladder until then).

Checks: typecheck and eslint clean; vitest over `src/ai`, `src/sim` and `tests/integrity` (126 files, 1,396 passed, 1
skipped: the live goldens hold) and the ambush and parts tests.

## Push 13 (phase 3e: the Samurai save step, planned and not registered)

**Done**

- `src/save/shogun/step.ts`: the step after the merge's (`SHOGUN_SAVE_VERSION = MERGE15_SAVE_VERSION + 1`, the one
  place the number lives). Not registered: it joins the chain at the age's switch-on, after the merge's step, with
  `AGE_IDS` gaining `shogun` (B8, 4.9). It follows B8's text:
  - the starter kit at L1 (the four troops, both turrets, both powers; the Earthen Wall where the Fort slot is open);
  - the starter loadout in every preset that has no Samurai loadout (the wall in its Fort slot where the slot is open);
  - the Road catch-up for the eight new items on nodes a save may have claimed (War Fan 300; Flooded Paddies, Morning
    Fog, Pikes Down 1,100-1,200; the fort set 2,400 with the slot open; First Arrows 3,600), 60 Amber where owned.
  - Idempotent by its version; the ids are frozen (the save package reads no content) and a test holds them equal to
    the content, including that the catch-up list is exactly the Samurai items below the 4,350 node.
- `src/save/test/shogunMigration.test.ts` (8 tests): B8's four cases (fresh, past 300, the Road to 3,600 with the slot
  open, the same closed), no id lost, nothing granted twice, a second run changes nothing, owned starters keep their
  level.

Checks: typecheck and eslint clean; vitest over `src/save` 26 files, 274 passed.

## Push 14 (phase 3a round 1: F1, F2 and the nits)

On top of pushes 11-13 (3b, 3d, 3e), as asked; they go to the next round with this fix.

**F1, the First Cut's schema checks** (`checkSignatures`): the seven missing checks of 4.2 are in. Attack 0 is a melee
swing (no projectile, range under `formation.meleeRangeLu`); no squad and no formation role; attack 0 has no cleave,
splash, pierce or `followBehind`; `multBp` ≤ 20,000; `readyMs` ≥ 3 × attack 0's interval; `drawMs` < attack 0's own
windup (its `windupPct`, else the battle table's melee default; the Foot Samurai: 100 < 400 ms); `clearLu` ≥ attack
0's range. `content/test/shogun.schema.test.ts` (15 tests): the Foot Samurai passes, and each bad row (14, the old
three checks included) is caught on its own, the drop-3 field-list guard's pattern.

**F2, the age's string tests** (`tests/integrity/shogunCopy.test.ts`, 10 tests):
- **The word lint (5.2):** the cultural review's words (with "-san", "-sama", "-dono" and "ki") as whole words,
  case-insensitive, in every string keyed to a Samurai card, `age.shogun`, `kw.draw` and the region, in the age's ids
  (each snake_case part a word) and in the Commander names; the glossary's words ("free", "draw", "bait", "hangs",
  "ashigaru", "katana", "the Japanese") and "honour"/"honor" in the age's strings; Lady Angler's list in any string
  about her (her keys, and any string that names her). A self-test checks whole words ("Japan's", "freed", "drawn" and
  "kite" pass). No hits today.
- **The font test (5.6):** it reads each shipped WOFF2's cmap (table directory, the Brotli stream, cmap formats 4 and
  12), not the list `make_fonts.py` asks for. That mattered: the list asks for U+27F3 and U+2605, and the source faces
  lack both. Every English string must be in the three text faces, and the age's strings and Commander names in all
  four. It also pins Basic Latin and Latin-1 in every face, and no macron vowel (5.6's rule holds while that does).
  - Found while building it (live, not the age's): `hud.power.reload` uses ⟳ (U+27F3), which no face has, so it draws
    from a system font. It sits in an allowlist that may only shrink. The display face also lacks U+00A0 (five
    strings) and → (`ui.card.levelStep`); the test cannot know which face draws a live string, so it does not judge
    those. A note for whoever owns `tools/fonts` and the HUD.
- **Quoted names:** each card a Strong or Weak line lists is quoted by its display name, and a Weak line names every
  counter its signature lists (the hand-typed names nit).

**Nits taken:**
- Powder Pots: "Clay powder pots rain on a stretch of your half and splash up to 3 ground enemies."
- The two Weak lines keep their counters and now say why each wins: the Foot Samurai's "Reach that strikes first, and
  shooters that hit it before it steps in: ..."; the Whistle Archer's "Bamboo it cannot shoot through, fast melee and
  longer range: ...".
- The overlay's module doc now lists what it holds and where the rest lives.
- `shogun.test.ts` gains the counter matrix's stale notice (current today: `shogun-sig2-a1d929f7`).
- The comma before `kw.draw` is back on its line.
- On the lists below: "8 ages" for `format.full.desc` and `format.last.desc` (3c), the copy pass's items (the two
  Commander names and the check of Ume, Kame and Haru; the web checks of the drafted names), and the Moon banner's
  `AgeGlyph('cosmic')` among the keys kept under `RetiredAgeId`.

Checks: typecheck and eslint clean (`src tools tests`); vitest over `src/content`, `tests/integrity`, `src/i18n`,
`src/save` and `src/meta`: 122 files, 1,956 passed, 2 skipped.

## Push 15 (phase 3c: visuals and UI tables, the preview, "8 ages")

All behind `SHOGUN_LIVE`; no live hash moves (the full suite passes, the content hashes and goldens with it).

- **Tables.** Every per-age visual and UI table that indexes by age at run time is keyed `AgeId | PendingAgeId` with a
  Samurai row, so tsc demands the row (the preview's first captures crashed on `accent` and `roadEdge`): the capsule
  and icon colours, `AgeGlyph`, the fort glyph material, ground, sky, rubble and dust, the badge puff, the evolve
  fanfare voices, the age, zone and backdrop palettes, the War Path region tables, the Army's short names, the collapse
  profile and the Mint art. Colours come from 6.1 (three darker values were corrected in push 16). Until the art round, the age draws stand-ins: no turret, fort
  or scene sheets (`WORLD_TURRET_SHEETS` and `SCENE_ART` have no row; their readers treat that as no art), Medieval's
  Mint, the `kingsmoat` ground, a Tenshu-shaped collapse profile; cards draw the placeholder.
- **The War Path region** (6.12, in the map's cel style, each piece drawn once at its own size): the keep on its
  plinth on the horizon, terraced paddies with a heron, long pikes behind a horse fence with a plain banner (a ring
  outline, no characters), farmhouses and rice drying racks among pines and cedars, a river, a late-summer dusk.
  6.10's respect sheet holds (no sun disc or rays, crests, kanji or kites).
- **The age glyph:** a sword in its lacquered scabbard with a gilt guard (the First Cut).
- **"8 ages" from the data** (1.3): `format.<id>.desc` reads `{ages} ages, ...` and the mode picker passes the window's
  length; Home's plate already counted it. `strings.test.ts` allows `{ages}` in those four keys only.
- **Lady Angler's quote:** "Ah, a nibble." is the Rare capsule quote `a_nibble` ("When they come close"). Generals have
  no quote key, so the line lives on the player's emote wheel (7.1). Quotes draw as text: no art needed.
- **Album:** the Samurai rows show with the overlay's numbers (the filter's fourth pill is the age, 14/34 on the mid
  fixture); no table change was needed beyond the glyph and colours.
- **The preview** `?dev=1&shogun=1`: the merged build with at least drop 2, in its own storage
  (`ageborn.sig<drop>-shogun/`). A save shim keeps each preset's Samurai loadout under `shogun.preview` (the live schema
  strips `loadouts.shogun`) and runs the planned save step once on the first load, keeping the doc's version. The
  screens page gains Samurai variants (Army tab, War Path region, card detail), which run the same step on the fixture.
  `app/test/shogunPreview.test.ts` (8 tests): the switch, the storage, the content, "8 ages" and the shim.
- **Screenshots** (`docs/reports/img/merge15/samurai-*`, 1280x720 and 844x390): the War Path region, the Army tab with
  the starter loadout, the Foot Samurai's card detail. No console errors on any of them. A battle capture waits for
  the age's sheets: today every Samurai troop would be the placeholder capsule.

Checks: typecheck and eslint clean (`src tools tests`); full vitest: 568 files, all pass (3 skipped tests); `npm run
build` passes.

## Push 16 (phase 3 round 2: F1, F2, the rulings and the nits)

Commits, each on its own: f8f8dd6e (main-ipy06f merged, only the two conflicts resolved), d2c358c3 (F1/F2), 4f703940
(the three rulings), 03d17a77 (the nits), efcbdeb6 (sky test, preview variants, decisions, screenshots). All behind
`SHOGUN_LIVE`.

**FIX items**
- **F1, main merged.** `page.tsx` keeps both previews: the Samurai/merge chain builds `base`, then ranks, then founder
  (`founderPreview` imported beside `SHOGUN` and `shogunStep`); `decisions.md` keeps both sections. `shogun.test.ts`
  pins drop 2 at `30643b66` and merged drop 2 at `49d39cb0`; `counters.shogun.sig2.json` is regenerated
  (`shogun-sig2-2444d793`).
- **F2, typecheck.** The copy test reads `c.units[id]?.signature` (turrets carry none). You were right: pushes 14 and
  15 ran only `tsc -p tsconfig.json`, so their "typecheck clean" was wrong for `tsconfig.node.json`. From this push on,
  `npm run typecheck` (both configs) runs before every READY.

**The rulings**
1. **Lady Angler's quote is one of her keys.** `GeneralDef.quoteKey` (optional; schema and string tests know it) names
   `general.angler.quote`, "Ah, a nibble.". Her War Path level sheet (boss levels only) and the VS screen show it under
   her line, smaller and quieter. The capsule item `a_nibble` and its strings are gone; the Samurai build's capsule
   pool equals the live one (tested). The float on her fan stays with her portrait in the art round.
2. **The Samurai sky has no disc.** `SUN.shogun.glowOnly`: one radial glow from a point (inner radius 0, no edge) and
   no disc. `visuals/test/shogunSky.test.ts` records the arcs at each age's sun: none for Samurai, a disc for the
   others; with the flag removed it fails.
3. **Her face is a tagged stand-in.** `PLACEHOLDER_GENERAL_LOOKS.angler` (starter parts: a bun, a robe, open brows, a
   straight mouth, a slate field, no headwear, accessory or sun field) replaces the random starter look everywhere
   `generalLook` is used (lair node, level sheet, VS, result, emote head). It is tagged `placeholder`;
   `avatar/test/placeholderLooks.test.ts` fails while `SHOGUN_LIVE` is on and a stand-in stands. It lives in the UI
   layer, not `content/raw/avatar.ts`, so the live content hash does not move. Her portrait is on "What remains".

**Nits taken**
- **First Cut checks, one finding per rule:** melee, ground, raise, the draw tick and the sheathe tick are separate
  checks; three new cases (draw under a tick, sheathe under a tick, no ground tag). Each mutated to `true`, one test
  fails.
- **Lint scope:** `warPath.teach.firstCut` counts as the age's (word lint and all four faces); her quote is read with
  her list; the cultural list reads the generated player names (profile titles and bynames, the online tags' words,
  titles and given names, over 100 words). All pass.
- **6.1's colours:** lacquer black #312C2A, indigo-grey #5A5F6B and iron grey #666B72 in every Samurai row (palettes,
  icons, capsule, rubble, base view).
- **`WORLD_TURRET_SHEETS`:** `Record<AgeId, ...> & Partial<Record<PendingAgeId, ...>>`; a deleted live row is a type
  error again (tried).
- **Not code, now on the lists:** the terraces notched into a slope and fed from a stream (art round); the War Path
  tool's re-read of every region after Samurai (the sawtooth past Gunpowder). One more for the art round: the shared
  victory scene paints a rayed sun, and 6.10 names victory art; with a Samurai General in it, it would need the
  same glow.

**Screens:** `vs-angler` and `warPath-shogun-boss` (with `&shogun=1`), captured at 1280x720 and 844x390
(`docs/reports/img/merge15/samurai-vs-angler-*`, `samurai-angler-level-*`), no console errors.

Checks: `npm run typecheck` (both configs) and `eslint src tools tests` clean; full vitest: 585 files (584 passed, 1 skipped), 11,490 tests passed and 3 skipped; `npm run
build` passes.

## Push 17 (phase 3 round 3: her hair, the nits, the boss tag)

Commits: 99c81622 (main-ipy06f merged on its own), c6461e5f (the fixes). All behind `SHOGUN_LIVE`.

- **Merge.** `decisions.md` keeps both sections. `page.tsx`: main dropped the top-level await (R4 follow-up D14), so
  the Samurai build now loads inside main's `ready` block, before the merged build, with the same chain (base, then
  ranks, then founder).
- **FIX 1, her hair.** The stand-in wears `hair_long` (7.1: long, worn straight, no bun);
  `placeholderLooks.test.ts` refuses `hair_bun` and `hair_topknot` for her. No starter cloth tint is 7.1's plum (the
  one purple is far brighter), so charcoal stays until her portrait. Re-captured: VS, level sheet and her lair node.
- **The VS quote** has the personality line's ink stroke and drop and is quieter by size (12 px, 11 px on phones) and
  weight, with no opacity.
- **The victory sun:** the stage knows looks, not ages, so the glow-only sun is the art round's;
  `result/victory/test/samuraiSun.test.ts` fails while `SHOGUN_LIVE` is on and the sun still has rays.
- **The current boss tag** (approved): `.wp-node--current .wp-node__tag--boss { top: auto; }`. Before, the tag measured
  43 × 138 px at 1280x720 (40 × 114 at 844x390) and covered the General; after, 43 × 18 (40 × 16) under the lair. It
  applies to every region's boss. Captures: `docs/reports/img/merge15/boss-node-current-{before,after}-{1280,844}.webp`.
- **On the lists:** the empty Samurai battle backdrop (no far or mid layer) and the design text on the regions' shift
  (see "What remains"). The held `vs-angler` variant needs the preview services to hold the VS stage; left out, as
  optional.

Checks: `npm run typecheck` (both configs), `eslint src tools tests` and `eslint .` clean; full vitest: 590 files (589 passed, 1 skipped), 11,522 tests passed and 3 skipped; `npm run
build` passes.

## Push 18 (round 3's nit; the plan for phase 4)

- 4e048732: main-ipy06f merged on its own (no conflict). 338d6a1d: `samuraiSun.test.ts` reads `sun('loss')` too (the
  loss moon has the same rays in the foe's half), and its docstring says to delete the "today" case with the gate once
  the art round removes the rays.
- Checks: `npm run typecheck` (both configs) and `eslint src tools tests` clean; the touched test passes.

**Phase 4, as I read 9.1 step 5's remainder and 4.10** (code only; the art, its effects and audio wait for the art
round, and tuning runs on what phase 4 measures). Each step is pushed with its own READY line:
- **4a, the age's exploit proxies (G5):** `mono_draw`, `draw_hold` (ready Foot Samurai behind Bamboo Bearers at the
  flag, Teppo Gunners behind) and `spot_ball` (Whistle Archers, Far Shots and Province Breakers held at the flag) in
  `tools/proxies.ts`, read from the content's fields like the drop proxies, run with `--shogun`; gates as 4.10's G5 row.
- **4b, the scripted bait check (4.10):** equal gold in both arms, a control pair with the Draw kind off; the bait's
  gain with the cut minus without it ≥ 15 points.
- **4c, the First Cut scenarios:** `cut_charge` (a reported tell), `cut_bait`, `cut_brace`, `cut_shoot`, `draw_hold`
  and `draw_reach`, in the signature scenario harness.
- **4d, the golden on a fixture copy** (a Samurai match's hash pinned, the live goldens untouched), and the
  `strength` gates with and without the First Cut.
- **4e, the first measured pass:** the G5 and G8 rows on the regenerated matrix, reported, with Lady Angler's numbers;
  tuning levers per 9.3, in `SHOGUN` data only.

## Push 19 (phase 4a-4b: the age's exploit proxies, `draw.off`, the bait check harness)

- **293c5293** (tools only; no `src/` file changes, so every content hash, golden and `SIM_VERSION` stays):
  - `tools/proxies.ts`: `mono_draw`, `draw_hold` and `spot_ball` (4.10 G5), roles read from fields (`isDraw` in
    `roles.ts`, `hasCover`, `isMarker`, `isLongRange`, `isSiegeRange`); `SHOGUN_PROXIES`. ~~In ages without the cards
    each plays its baseline-shaped plan.~~ (Wrong as built: both changed every age; push 21 makes it true.) On the Samurai Age: `draw_hold` fields Bamboo Bearer, Whistle Archer,
    Stirrup Spear, Teppo Gunner, Wound Doctor and Foot Samurai; `spot_ball` adds the Province Breaker and the Far Shot.
  - `tools/exploits.ts`: they join only an `exploits --shogun` run, which also plays `short.bronze` and
    `short.medieval` (`SHOGUN_FORMATS`: plain Short War never reaches the age). Gates: `mono_draw` ≤ 35%; `draw_hold`
    ≤ 45% and ≤ `flag_ball` + 2; `spot_ball` ≤ 45% and ≤ `longrange_ball` + 2 (controls ride along). 4.10's "turtle
    band" is read as the held balls are since PLAN 10.1 decision 4 (no floor). The gate table puts their rows in G5.
  - `tools/signatures/variants.ts`: `draw.off` and `draw.off.<card>`.
  - `tools/signatures/firstCut.ts`: 4.10's bait check. Four Foot Samurai hold at 450 (push 21: they charge instead, and
    the gap is 1.5 s; held, they never fought the pikes); Pike Pair then Stirrup Spear two
    seconds later (bait arm) against the reverse order (plain arm), 200 gold each, the samurai's 200 too; the same pair
    on `draw.off`; gate ≥ 15 points. `scenarios.ts`'s lane runner gained `LaneGroup.delayMs` and counts cuts, caught
    cuts and sheathes; set-ups without a delay are unchanged (tested).
  - Tests: `tools/test/shogunProxies.test.ts` (10) and `tools/test/shogunFirstCut.test.ts` (6).
- **Finding 1: the First Cut does not fire in the sim yet.** `UnitState.draw` is set to `ready` at spawn and nothing
  reads it (the kind is built inert, 9.1 step 2; the sim's First Cut is SIM-C3's, not this branch's). So the bait check
  says "cannot judge" (`pass: null`: 0 cuts in every arm, the control pair scores the same), and `draw.off` gives the
  exploit rows to the match (same numbers below). The bait check turns live the moment the sim plays the cut.
- **Finding 2: held balls gain in the age's windows**, before any cut (100 matches a row vs tier VII; `short.bronze` /
  `short.medieval` / `standard`). Superseded by push 21's table (these rows mixed other ages' builds):

  | Proxy | `--shogun` | Merged drop 2 without the age | Gate |
  |---|---|---|---|
  | `mono_draw` | 2.0 / 1.0 / 4.0% | n/a | ≤ 35%: pass |
  | `draw_hold` | 49.5 / 60.0 / 32.0% | n/a | ≤ 45% fails twice; ≤ `flag_ball` + 2 fails three times |
  | `spot_ball` | 62.0 / 67.0 / 47.0% | n/a | ≤ 45% fails three times; ≤ `longrange_ball` + 2 passes |
  | `flag_ball` (control) | 40.0 / 53.5 / 24.0% | 33.5 / 28.0 / 11.0% | |
  | `longrange_ball` (control) | 86.0 / 83.0 / 65.0% | 72.0 / 71.0 / 39.0% | |

  The formats share names but not ages (the age replaces a later one in each window), so the right column is a
  reference, not a twin. `marks.off` moves no row past its noise: the Whistle Archer's marks are not the cause.
  `longrange_ball` is over 45% on the merged content without the age too (pre-existing; SIG-AI's row). Reports:
  `exploits.md` in the scratchpad runs, not committed (`sim-out` is not tracked).
- Checks on 293c5293: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; `vitest tools` 47 files,
  563 tests pass; full vitest 593 files (592 passed, 1 skipped), 11,552 tests passed and 3 skipped; `npm run build`
  exit 0.

## Push 20 (phase 4f: the AI's First Cut, book and estimates)

- **33d6bda6** (`src/ai` only):
  - `ai/book.ts`: `SigCard.draw` from the `draw` ability (never an id) and `CardBook.drawActive`.
  - `ai/view.ts`: `SeenUnit.ready` from the sim's public `Observation.units[].ready`.
  - `ai/counters.ts` with the new `ai/firstCut.ts`: the counter sample flags a ready Draw troop, and it weighs ×1.5
    (`READY_DRAW_WEIGHT_BP`; push 22: wrong direction, now a ÷1.5 on the big hitter's cell) when the bot scores a big hitter (a melee Heavy, a charger, a leaper, an Epic, a
    Legendary), 4.8's "Estimates"; other cards score as before; army totals keep card values.
  - `ai/test/firstCut.test.ts` (5): the fact from the ability and only the Foot Samurai has it; `drawActive` false on
    live, drop 1, drop 2 and the merge; the big hitters; `ready` into the view and the sample, only for Draw troops;
    the ×1.5 weight on the Stirrup Spear's score and none on the Pike Pair's.
- Not built: the bait before the hit (V+) and the Hold against scouted chargers (VII+). Both act on `ready`, which the
  sim does not report while the kind is inert (push 19, finding 1), so they come with or after SIM-C3's cut.
- Checks on 33d6bda6: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; vitest over `src/ai`,
  `src/sim` and `tests/integrity` 132 files, 1,434 passed and 1 skipped (the live goldens hold); full vitest 594 files
  (593 passed, 1 skipped), 11,557 tests passed and 3 skipped; `npm run build` exit 0.

## Push 21 (push 19's FIX 1-3 and nits)

- **8ea981c5** (tools only; no `src/` file changes):
  - **FIX 1.** `draw_hold` changes only ages with a First Cut troop and `spot_ball` only ages with a spotter (`isSpotter`:
    a Ranged marker that is not the Long range card); every other age plays the baseline plan. The test checks all
    three proxies over every age of the content (it fails on push 19's code: `draw_hold` put the Hide Shield first in
    Stone).
  - **FIX 2.** The bait check's samurai charge (`hold: [null, null]`), so they meet the Pike Pair first in the bait arm
    (push 23: wrong at 1.5 s, where the Heavy overtakes the pikes; now 2.5 s and tested);
    the gap was 4.10 `cut_bait`'s 1.5 s (`BAIT_GAP_MS`, for 4c's `cut_bait` too). Sanity test: the Pike Pair alone loses
    to the four samurai (seeds 1-3). Docstring and decisions describe what the set-up does.
  - **FIX 3.** A wipe-rule guard: unheld, the samurai kill the Pike Pair before 30 s, and with the Heavy at 30 s the run
    still lasts past 600 ticks. The verdict is a pure `baitVerdict` over the two pairs of arms, tested at 1500 bp (pass)
    and 1499 (fail), no cuts (`inert`) and cuts in the control arms (`invalid`). Mutations: removing the pending guard
    from `gone()` and dropping the end-of-run count each turn a test red; I restored both.
  - **Nits.** The `focus_wall` docblock is back above its plan (1). `exploits --shogun` prints the bait check as an
    info row, `info.shogun.bait` (2). Points in integer bp, compared to 1500; cuts summed, not averaged (3). A cut in
    the `draw.off` arms makes the check `invalid` (4). A delayed group still to come at the end counts with its full HP
    (5, tested). `delayMs` documented: it spawns at its own `p` wherever the fight has moved (6). Decisions say the
    control rows compare whole wars, since the weights differ in every age (7). The Summary no longer calls the bait
    check measured (8).
- **08a5bcb8**: `docs/decisions.md`, "Item 15 phase 4a-4b, corrected", appended; it replaces the three wrong statements.
- **Measured again** (100 matches a row vs tier VII, `--signatures 2 --shogun`; `short.bronze` / `short.medieval` /
  `standard`):

  | Proxy | Push 21 | Push 19 | Gate |
  |---|---|---|---|
  | `mono_draw` | 2.0 / 1.0 / 4.0% | 2.0 / 1.0 / 4.0% | ≤ 35%: pass |
  | `draw_hold` | 51.0 / 60.0 / 29.0% | 49.5 / 60.0 / 32.0% | ≤ 45% fails twice; ≤ `flag_ball` + 2 fails three times |
  | `spot_ball` | 71.0 / 59.0 / 26.0% | 62.0 / 67.0 / 47.0% | ≤ 45% fails twice; ≤ `longrange_ball` + 2 passes |
  | `flag_ball` (control) | 40.0 / 53.5 / 24.0% | same | |
  | `longrange_ball` (control) | 86.0 / 83.0 / 65.0% | same | |

  `short.bronze` matches the orchestrator's rerun (51.0% and 71.0%). The Samurai Age's spotted ball is stronger than
  push 19 read; `standard` drops for both, since its other ages now play the baseline. The bait check reads `inert`:
  gain +21.0 points with the cut and +21.0 without (72.8% against 51.9%, 12 seeds), 0 cuts, so 0 points until the cut
  fires. Unheld, the order alone is worth 21 points, which the control arm takes out.
- Checks on 08a5bcb8: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; the two touched test files
  23 tests pass; full vitest 594 files (593 passed, 1 skipped), 11,564 tests passed and 3 skipped; `npm run build`
  exit 0.

## Push 22 (push 20's FIX 1 and nits)

- **d03d9cb0** (`src/ai` only):
  - **FIX 1.** A ready Draw troop now lowers a big hitter's score. `counterScore` is a weighted mean, so push 20's ×1.5
    sample weight pulled a big hitter toward its own high cell against the Foot Samurai and raised it. Now the weight
    stays the threat value and the big hitter's cell against a ready Draw troop is divided by 1.5 (`drawCell` in
    `ai/firstCut.ts`; 8,005 becomes 5,336 for the Stirrup Spear), the reviewer's form. With three ready Foot Samurai and
    a Pike Pair in front: Stirrup Spear 6,538 → 4,631, Banner Taker 6,733 → 4,846, Gate Mallet 5,920 → 4,214, Lineage
    Reciter 6,073 → 4,277; the Pike Pair stays at 7,195 (the plain numbers match the review's). New test: the four big
    hitters fall, the Pike Pair, Whistle Archer and Province Breaker do not move. Inverting the discount turns it red.
  - **Nit 1.** `bigHitter` takes ground melee troops only: the Province Breaker, War Kite and Mothership no longer count.
  - **Nit 2.** The test covers a melee Legendary (Castle Lord), a leaper that is nothing else (War Hound), a melee Epic
    that is nothing else (Lineage Reciter), a plain melee Heavy and the same card at range. Removing the Legendary, the
    leaper, the Epic or the melee arm each turns a test red; I restored each.
  - **Nit 4.** The `counters.ts` header (the f_counter formula) and `counterScore`'s docstring name the rule.
- **Nit 3, live parity:** rerun on d03d9cb0 (2026-12-27): the 36 matches (live content and drops 1 and 2; Short,
  Standard and Full, plus `last`, `w1.future` and `w2.modern` on live; seeds 1-3) print identical result, base HP,
  evolve, kill and research lines and hashes on this branch and on `origin/main-ipy06f` e5565853. Before this, the
  last run was in phase 2 (push 8).
- `docs/decisions.md`: "Item 15 phase 4f, corrected", appended; it replaces the ×1.5 line.
- Checks on ebfe6c66: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; `src/ai/test/firstCut.test.ts`
  6 tests pass; full vitest 594 files (593 passed, 1 skipped), 11,565 tests passed and 3 skipped; `npm run build` exit 0.

## Push 23 (push 21's FIX 1 and nits)

- **b23ae2c4** (tools only; no `src/` file changes, so no hash, golden or live match can move):
  - **FIX 1.** At a 1.5 s spawn gap the Pike Pair halts at its reach to poke and the faster, wider Stirrup Spear walks
    past it: every samurai opened on the Heavy in both arms (I reproduced the review's 48 of 48). From 1.75 s they open
    on the pikes in every seed, to 3 s (push 24: from 1.65 s; 1.60 s still opens on the Spear). `BAIT_GAP_MS` is now
    2.5 s (0.75 s clear; push 24: about 0.85 s), shared with 4c's `cut_bait`, with
    the reason in its docblock and in decisions.md. `LaneRun` records each side's first target card and each unit's
    opening target (`firstTarget`, `openedOn`). New test, 12 seeds at 2.0, 2.5 and 3.0 s: in the bait arm the samurai's
    first swing targets the Pike Pair and more samurai open on it than on the Heavy; in the plain arm they open on the
    Spear and none on the pikes. Setting the gap back to 1.5 s turns it red.
  - **Nits.** The every-age proxy test compares whole loadouts (1). `baitInfoCheck` takes a seed count and its test
    plays 2 (2). The `drawPlan` and `spotBallPlan` docblocks say the other ages keep the baseline cards, played with
    the proxy's own weights (3).
  - Re-measured inert bait gain (12 seeds): bait arm 64.8% against the plain arm's 43.6%, +21.2 points with the cut and
    the same without, so `inert` with 0 points. The G5 rows do not move (the proxies are unchanged since push 21).
- **757649d5**: `docs/decisions.md`, "Item 15 bait check, the gap", appended.
- Checks on 757649d5: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; the two touched test files
  24 tests pass; full vitest 594 files (593 passed, 1 skipped), 11,566 tests passed and 3 skipped; `npm run build`
  exit 0.

## Push 24 (push 23's FIX 1 and the nits of pushes 22 and 23)

origin/main-ipy06f 9e6d3e7d merged first: a fast-forward (main held all of merge15), so no merge commit.

- **dbd03cc8** (code and tests):
  - **FIX 1 (text).** The bait check's docstring now says what the set-up does: in every seed the samurai's first swing
    targets the Pike Pair, three of the four samurai open on the pikes and the fourth opens on the Heavy with its cut
    ready, so once the cut fires one ready cut a seed still reaches the Heavy. The first-target test pins the split:
    `openedOn` is `{ pike_pair: 3, stirrup_spear: 1 }` in the bait arm and `{ stirrup_spear: 4 }` in the plain arm, in
    all 12 seeds at 2.0, 2.5 and 3.0 s.
  - **Threshold, re-measured** (seeds 1-24, bait arm): 1.60 s, all 96 samurai open on the Spear; 1.65 s, 72 on the
    pikes and 24 on the Spear; 3.2 s, 73 and 23; 3.3 s, all 96 on the pikes. The docblock says "from 1.65 s (1.60 s
    still opens on the Spear)", about 0.85 s clear, and names the second threshold at 3.3 s, which the gap does not
    chase.
  - **Push 22 nits.** (1) `bigHitter`'s docstring says "ranged and air" and why melee siege troops count: a `siegeOnly`
    troop still swings at a troop that blocks it. (2) A synthetic charger that is nothing else (the Pike Pair with the
    Spear's Momentum) holds the Momentum arm, and the dead fort check is gone (the book sets `melee` false for forts).
    (3) The direction loop adds the Lineage Reciter and the Wall Miners; the test also checks the Wall Miners and the
    Battering Ram are big hitters. (4) `READY_DRAW_WEIGHT_BP` is now `READY_DRAW_CUT_BP`.
  - **Push 23 nits.** (1) The threshold, above. (2) The push 21 FIX 2 line in this report says "the gap was". (3) The
    info row reads "pike_pair spawned 2.5 s ahead of stirrup_spear". (4) The `drawPlan` docblock says `mono_draw` plays
    by the mono rule, `draw_hold` with its own weights and stance.
  - Mutations: removing the Momentum arm turns the charger test red; leaving the Lineage Reciter out of the Heavy and
    Epic arms turns 2 tests red.
- **20a797da**: `docs/decisions.md`, "Item 15 bait check and First Cut rule, corrected", appended.
- Checks on 20a797da: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; the three touched test files
  30 tests pass; full vitest 605 files (604 passed, 1 skipped), 11,664 tests passed and 3 skipped; `npm run build`
  exit 0. Parity: 36 matches identical to origin/main-ipy06f 9e6d3e7d (the `src/ai` change moves no score: `drawCell`
  acts only on a ready Draw troop, which the sim never reports, and forts were never `melee`).

## Push 25 (phase 4c: the First Cut scenarios)

Tools and docs only (no `src/` file changes since push 24, so no hash, golden or live match can move).

- **0879f899** (code and tests):
  - **G2 kinds** `draw_reach` and `cut_shoot` on the lane runner, chosen from the fields for a threat with the `draw`
    ability (`drawKind`; tested: no pair on live, drop 1, drop 2 or the merge gets one). Each reports the score with
    `draw.off` and fires when a cut starts. `draw_reach` starts 300 lu apart, the counter duel's distance (from p 440
    the Pike Pair scored about 52%, from 300 lu about 80%, the matrix's 80.7%). `cut_shoot` is the `front` set-up
    behind the age's first Infantry Common without the cut (the Pike Pair), since the plain `front` screen here is
    the Foot Samurai itself and would cut for the counter's side too.
  - **G2 rule:** in those two kinds only the threat's side has First Cut troops and the cut only strengthens them, so
    a counter that loses while no cut fires fails (`lostWhileInert`); a win waits for the cut. Without this, the two
    failing rows below would have read "skipped" under drop 2's not-fired rule.
  - **Tell scenarios, reported** beside the bait check in a `--shogun` exploits run: `cut_charge` (Foot Samurai held
    at the flag against the Stirrup Spear at full run-up, equal gold, 20 seeds; bar ≥ 95% of the charge swings
    spoiled while the Heavy still wins) and `cut_brace` (the Naginata Sweeper against Stirrup Spears behind two ready
    samurai each, equal gold, 500 a side; reported). Both read `inert` or `invalid` like the bait check.
  - `LaneRun.chargeSpoiled` counts charge swings a spoiling knock cancels inside their windup.
  - Tests: `tools/test/shogunCutScenarios.test.ts`, 11 tests. Mutations: dropping the reach condition, never counting
    a spoiled swing, and changing `cut_shoot`'s screen each turn one test red.
- **a04268e7**: `docs/decisions.md`, "Item 15 phase 4c: the First Cut scenarios", appended.
- **Today's numbers (inert cut):** the Samurai Age's G2, 50 rows pass and 8 fail; for the Foot Samurai the Pike Pair
  passes on the matrix (80.7%), the Whistle Archer scores 33.0% and the Pot Lobber 44.2% in `cut_shoot` (both fail; 44.1% after push 26's
  truncation, 4,415 bp).
  `cut_charge`: 0 of 60 charge swings spoiled, the Stirrup Spear scores 40.5% (it loses at equal gold, where 4.10 wants
  it to win even with its charge spoiled). `cut_brace`: the Naginata Sweeper scores 81.0% (push 26: withdrawn, the held samurai could not fight; 67.9% with the
  new set-up). These are 4e's inputs.
- **Not built:** 4d (the golden plays cuts; the `strength` rows with and without the hints need the AI's bait and Hold
  rules, which act on `units[].ready`): both wait for SIM-C3's First Cut.
- Checks on a04268e7: `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; `vitest run tools/test` 47
  files, 573 tests pass; full vitest 606 files (605 passed, 1 skipped), 11,675 tests passed and 3 skipped; `npm run
  build` exit 0.

## Push 26 (push 25's FIX 1-3 and nits; push 24's nits)

origin/main-ipy06f merged first (acfc0a90, no conflict). Push 24's optional nits (2d677e69, 06c2d4cd) ride with this
push: the 3:1 pin only at `BAIT_GAP_MS`, the `mono_draw` wording, the 11 of 48.

- **c0e862bf** (tools only):
  - **FIX 1, `cut_brace`.** The Naginata Sweepers now hold at the flag and the Heavy side charges in from p 300, samurai
    in front. Every samurai swings and opens on a Brace troop (pinned). Re-measured (20 seeds, inert): the Naginata
    Sweeper scores 67.9%, with and without the cut. Push 25's 81.0% measured the hold's weakness against reach and is
    withdrawn in the decisions.
  - **The shared engagement pin** the orchestrator asked for: `LaneRun.openedBy` (first targets by attacker card) and
    `LaneRun.fielded`, read by `engagement` and judged by the pure `engages`; `tools/test/engage.ts`'s `expectEngages` is
    used in every First Cut scenario's test (bait and plain arms, `cut_charge`, `cut_brace`, `draw_reach`, `cut_shoot`).
    Measured over 5 seeds: bait arm 4 of 4 swing (3 on the pikes), plain arm 4 of 4 on the Spear, `cut_charge` 15 of 15
    on a Heavy, `cut_brace` 4 of 4 on a Brace troop, `draw_reach` 14 of 14 on the pikes, `cut_shoot` 12 or 13 of 15
    swing, 7 or 8 on an archer.
  - **FIX 2, `cut_bait`.** `baitVerdict` also judges 4.10 G2's `cut_bait` on the bait arm with the cut (`cutBaitMet`,
    ≥ 6,000 bp; `inert` and `invalid` as the gain), and the info row prints it: "cut_bait inert: the charger's side
    scores 64.8% in the bait arm".
  - **FIX 3, the bars.** Pure and tested at their thresholds: `cutChargeMet` (19 of 20 runs pass, 18 fail; the Heavy at
    5,001 passes, 5,000 fails), `cutBaitMet` (6,000 and 5,999), `engages`, `tellVerdict(0, 1, …)` `invalid`, and
    `scenarioRowVerdict` (the G2 row's verdict, now a pure helper `g2Rows` calls). The set-ups' holds, `charged` flags
    and screens are pinned. I reran nine of the review's surviving mutations (the G2 rule off, no Heavy clause, the bar
    at 950, `inert` before `invalid`, `cut_charge` unheld, not charged, `cut_brace`'s old hold, no screen, a strict
    `cut_bait` bar): each turns a test red.
  - **Nits.** (1) `cut_charge` is judged per run, as 4.10 reads; the per-swing share is still reported, and
    `CUT_TELL_SEEDS`' comment is now true. (2) The docstring says two of five Spears are blocked and swing plainly. (3)
    `counterScore` truncates to whole bp (draw_reach now 7975, cut_shoot 3302 and 4415). (4) `braceCounts` rounds in
    integers. (5) `draw_reach`'s docstring states what the trace shows, not the design's hope.
- **6a830755**: `docs/decisions.md`, "Item 15 phase 4c, corrected", appended.
- Checks on acfc0a90 (after the merge): `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; `vitest run
  tools/test` 47 files, 581 tests pass; full vitest 606 files (605 passed, 1 skipped), 11,688 tests passed and 3
  skipped; `npm run build` exit 0. No `src/` file changed in this push, so no live match can move.

## Push 27 (push 26's FIX 1 and nits)

origin/main-ipy06f merged after the code (003e282b). The only conflict was `docs/decisions.md`, where main's "R5
release review fixes" and item 15's entries were both appended at the end; I kept both, and the merge loses no line
against either parent.

- **399c4aa3** (tools only):
  - **FIX 1.** `cut_charge`'s whole judgement is now the pure `judgeCutCharge(on, off)`, with `spoiledRunsOf` reading
    which runs count and over how many. `cutCharge` plays the runs and calls it, and a test pins that its result equals
    `judgeCutCharge` over its own runs. Synthetic runs test it: 19 full runs and one at 2 of 3 pass; 18 and 2 fail;
    17 and 3 (95% per swing, 85% per run) fail; a run at 2 of 3 or with no charge swing does not count; the Heavy at
    5,000 bp fails; `inert` and `invalid` as `tellVerdict`. The bait row's text is the pure `baitRowValue`, tested
    with a gain verdict (`fail`) and a `cut_bait` verdict (`pass`) that differ, and the info-row test asserts
    "cut_bait inert" and the bait arm's score. The review's five green mutations (M16a, M16b, M16c, N5, N5b) and a
    rounded print each turn a test red. The control arm replaced by the cut arm stays green while the cut is inert (the
    review's nit 8).
  - **Nits.** (1) The module doc and `cutTellInfoChecks`' doc state the per-run bar. (2) The decisions state the
    truncation claim's scope (exact for a single value against an integer bar; the take rows can move by 1 bp). (3)
    `bpPctText` prints shares truncated in the three info rows: `cut_bait` now prints 64.7%, the Heavy in `cut_charge`
    40.4% and the Naginata Sweeper 67.8%; the bp values are unchanged. (5) The decisions give `cut_shoot`'s 20-seed
    range. (6) `cutBraceSetup`'s docstring explains the Heavies that die without a swing. (7) The Pot Lobber reads
    44.1% above. (9) A test plays push 25's `cut_brace` hold and checks that `engages` fails it. Not taken: nit 4 (a
    `g2Rows` row to pin its call, optional, 8 to 13 s) and nit 8 (invisible while inert).
- **6f025aa5**: `docs/decisions.md`, "Item 15 phase 4c, push 26's FIX 1 and nits", appended.
- Checks on 003e282b (after the merge): `npm run typecheck` (both configs) 0 errors; `npx eslint .` clean; `vitest run
  tools/test` 47 files, 585 tests pass; full vitest 608 files (607 passed, 1 skipped), 11,708 tests passed and 3
  skipped; `npm run build` exit 0. No `src/` file changed in this push.

## Push 28 (phase 4e's first tuning pass, the copy pass, SIM-C3)

origin/main-ipy06f (85ee4ad8, push 27 PASS and merged) fast-forwarded into `merge15` first. All behind `SHOGUN_LIVE`;
only the Samurai build's content and its counter matrix change.

- **a634b3f5, push 27's optional nits.**
  - **Nits 1 and 2.** The `cut_charge` and `cut_brace` rows are now pure text functions too (`cutChargeRowValue`,
    `cutBraceRowValue`), beside `baitRowValue`. Each info-row test asserts that the row equals its function over the
    scenario's own result. A synthetic `cut_charge` row pins "18 of 20 runs (94.9%; 57 of 60 swings)" and the
    truncated shares.
  - **Nit 3.** The bait row's points truncate: 1,496-1,499 bp print +14.9, -5 prints +0.0.
  - **Nit 4.** A comment marks the pass-at-5,999 case as a pair the code cannot produce.
  - **Mutation check.** Printing the bait row's own string instead of `baitRowValue` turns the test red. M16h cannot
    be pinned while the cut is inert.
- **8b748f6e, the first tuning pass (4e), in `SHOGUN` data.** The cut is inert, so I tuned only rows it can only make
  worse for the counter side, or does not touch. Details and every number are in the decisions entry, "Item 15 phase
  4e".
  - **G8, the age's lane gate, failed worst.** In `w1.shogun`, mono Heavy won 70% against tier VII (bar ≤ 35%) and
    mono Anti-heavy won 0% against mono Heavy (bar ≥ 70%). Every other age passes both rows.
  - **The causes, found by tracing matches.**
    - Tall Grass drops three ready Foot Samurai behind the Teppo line, where they kill it.
    - The Teppo's damage to armored per second was half that of the other ranged Anti-heavies, measured against its
      age's Heavy HP.
  - **The changes:** Tall Grass drops **two**. The Teppo Gunner has **280 HP and 55 per 2.0 s at range 200** (was
    180, 40 per 2.6 s, 230). Both numbers sit on breakpoints. The shorter range keeps the Whistle Archer's counter
    cell at 66.1%.
  - **Now (`--lane-matches 80`):** mono Heavy 27.5% (the proxy row: 100 matches, 27 wins and 1 draw) and 28.1% (the
    lane row: 80 matches, 22.5 points) against tier VII, and mono Anti-heavy 92.5% against mono Heavy.
    Static G8 holds: the Stirrup Spear 80.0% and the Gate Mallet 71.6% against the Foot Samurai, an upper bound until
    the cut fires.
  - **G2:** 52 of 58 pass (was 50); the Castle Lord's and the Banner Taker's Teppo rows join. The Samurai counter
    matrix is regenerated.
  - **The cost:** G4 gains two pairs above 0.92 (Stirrup Spear and Banner Taker 0.936; Lineage Reciter and Banner
    Taker 0.921), and the Teppo is above its template. Both are for the second pass. Tall Grass at two still needs
    its G7 power row.
  - **Push 25's three inputs cannot be tuned with numbers** (decisions, with the sweeps):
    - **`cut_shoot`** (Whistle Archer 32.4%, Pot Lobber 44.0%) moves 3-5 points under wide changes. No age has a
      ranged Common that beats its Infantry Common behind a screen.
    - **`cut_charge`'s "the Heavy wins at equal gold":** a charge into fifteen held Infantry loses in every age, and
      the Spear does best (40.4%, against 21.3% for the Destrier Knight and 25.6% for the Cuirassier).
    - **The Pike Pair against both Heavies** (28.0% and 28.7%) is the Reach family on a Common.
    - See question 3.
- **8b748f6e, the copy pass (5.2, 5.5).**
  - **Commander given names:** Zenbei (in place of Gonbei) and Masa (in place of Tome). Ume, Kame and Haru stay: Kame
    and Haru are on Issendai's Azuchi-Momoyama list, and Ume on the early-Edo list (the earlier list spells it Mume).
    Tested: ten given names, never Gonbei, Kanbei, Hanbei or Tome, all within 21 letters.
  - **The web checks of every drafted name** found no clash that needs a rename. The echoes are listed in the
    decisions for the owner. The two strongest are Tall Grass (the Pokémon term) and War Kite (an air unit in a 2003
    RTS).
  - **Limits:** issendai.com is blocked in this session, so its list facts come from search extracts. The two
    women's lists should be checked by eye.
- **c9c8e316**: `docs/decisions.md`, "Item 15 phase 4e: the first tuning pass, the copy pass and SIM-C3", appended.
  It also adds `docs/requests/item15-sim-c3-draw.md`.
  - **SIM-C3 is blocked on the orchestrator.** No request, track or brief existed. Its preconditions hold on
    main-ipy06f: M0's `draw` slots, and the SIM-A3 and SIM-B3 modules (K3a, K3b). PLAN-3 6.3b leaves its brief to the
    Samurai's plan. The request asks for a track (or this branch as a separate WP2 job) and lists what waits on it.
    What waits: the bait check and `cut_bait`, `cut_charge`, `cut_brace`, the wins of `draw_reach` and `cut_shoot`,
    G5's `mono_draw` and `draw_hold`, G8 with the cut, 4d (the golden and the `strength` rows), the AI's bait and Hold
    rules, and the switch-on.
- Checks: `npm run typecheck` (both configs) and `npx eslint .` clean; the touched tests green (content, `tools/test/shogun*`, ambush, shogunCopy: 39 files, 1,103 tests); full vitest with `--testTimeout=120000` 607 files passed, 1 skipped (11,710 tests, 3 skipped); `npm run build` exit 0. The live, drop-1, drop-2 and merged hash pins hold (7261ed9b, d20a3fe7, 30643b66, 49d39cb0); the Samurai build moves from f4f0ebbb to e18fd636. The Samurai matrix was regenerated after the last number change (`--check` not rerun).

## Push 29 (the rulings on push 28, and its nits)

origin/main-ipy06f (81a8eb12: the rulings and push 28's PASS) merged into `merge15` first. `docs/decisions.md` had an
append-only conflict (R5-FINAL's entry beside push 28's); both are kept, main's first. Kept apart from the sim work, as
asked. All behind `SHOGUN_LIVE`.

- **709db75e, the rulings.**
  - **Question 1.** The War Fan is now a `stampede` charge: three riders, 100 damage, max 2 hits, 100 gold, 40 s
    (Knights' Charge's shape one age on). Morning Fog is now a Suppress (5 s, front ≥ p 1,370, Undermine's numbers).
    The age now validates with no schema findings. Morning Fog's text keeps "as the chronicles tell it".
  - **Question 3.**
    - (a) The Foot Samurai's named counters are the Pike Pair, the Stirrup Spear, the Gate Mallet and the Lineage
      Reciter. `cut_shoot` is now an info row (`info.shogun.cut_shoot`, the Whistle Archer behind a screen).
    - (b) `cut_charge` passes with the Heavy within 10 points of its score without the cut
      (`CUT_CHARGE_HEAVY_DROP_MAX_BP`).
    - (c) **One change from the ruling, because my push 28 question was wrong:** the Teppo Gunner scores 35.1% against
      the Pike Pair, not above 60, so the Pike Pair names the Pot Lobber (62.7%) and the Far Shot (88.9%). Question 1
      below asks the orchestrator to confirm or overrule this.
    - The weak lines and 4.1 and 4.10 of the design doc follow.
  - **Question 4.** Tall Grass is renamed Reed Beds, id included (`reed_beds`; nothing live held it).
  - **G2 is now 56 of 58.** The two rows left are the Rice Steward against the Pot Lobber (`front` 30.4% at 20 seeds; the G2 gate's default 5 seeds print 30.7%) and the
    Castle Lord against the Gate Mallet (Overrun's plain matchup). The Samurai matrix regenerated byte-identical
    (signature counters are no duel input), and the Samurai content hash is now 657df3f3.
- **709db75e, push 28's nits.**
  1. The info-row tests now run at the default seeds (12 and 20), and each asserts that a printed share has a
     remainder digit, so a rounded print goes red.
  2. The two test titles are fixed.
  3. The commander comment names the real decisions entry.
  4. The design doc gives the Teppo's and Reed Beds' tuned numbers, with the drafted ones named.
  5. The decisions correct the lane rows' samples. (Corrected again in push 31: with `--lane-matches 80` and the
     default `--matches`, the proxy row's 27.5% is 100 matches, 27 wins and 1 draw, and the lane row's 28.1% is 80
     matches, 22.5 points.)
  6. The SIM-C3 request follows 4.2 (ready, spent and sheathing; stuns; the same-tick order; never a fort or the
     base).
- **0a0c97c3**: `docs/decisions.md`, "Item 15: the orchestrator's rulings on push 28, and push 28's nits", appended.
- Not measured yet: the War Fan's and Morning Fog's G7 power rows.
- Checks: `npm run typecheck` (both configs) and `npx eslint .` clean; the touched tests green; full vitest with
  `--testTimeout=120000` 607 files passed, 1 skipped (11,713 tests, 3 skipped); `npm run build` exit 0. The live,
  drop-1, drop-2 and merged pins hold.

## Push 30 (SIM-C3: the First Cut in the sim)

The orchestrator's job (2): the Draw sim kind as a separate WP2 job on this branch, following
`item15-samurai-age.md` 4.2 itself. Three commits, the sim alone in the first:

1. **eb9bf9ad, the sim.** `src/sim/systems/draw.ts` holds every rule; the shared files get one hook each
   (`combat.ts`, `impacts.ts`, `damage.ts`, `status.ts`, `observe.ts`, `units.ts`, `hashState.ts`, `state.ts`,
   `rules.ts`). By 4.2's rules:
   - 1: ready at spawn (M0's slot), `Observation.units[].ready` from `draw.phase === 'ready'`.
   - 2: a ready troop's fresh first attack-0 swing at an enemy troop is a cut: windup `drawTicks` plus A9a's wait,
     spent from the start, `attackStarted.draw`. Never at a fort or the base (a plain swing; the troop stays ready).
     Step 13 resolves cuts first; a cut drops its target's attack-0 melee impact still due that tick.
   - 3: × `multBp` on the first-hit path (the larger of it and first-hit research; Brace ignores it), `hit.draw`,
     then Shove's zero-length stagger with `spoiled: true`, which size, Brace and rank do not resist.
   - 4: a unit's melee impact (range under 100 lu) on a ready troop, or on a cut in its windup, spends the cut
     (`drawCaught`); a pending cut then lands plain. Ranged hits, turrets, powers, strikes, blasts, tramples and Burn
     never catch.
   - 5: a stun on a ready troop spends the cut; knockbacks, pulls and drags do not.
   - 6: step 6 sheathes a spent troop after `readyTicks` once attack 0 has no windup and no enemy ground troop is within
     `clear` (edge to edge): `drawSheathe`, no attack start for `sheatheTicks` (walking allowed, a stun does not pause
     it), then `drawReady`.
   - 7: two ready Foot Samurai: exactly one cut lands, and the other is spoiled.

   Inert without the kind: `rules.sig3.draw` is false on every content without a Draw card. Goldens 01-18 replay
   unchanged, the live, drop-1, drop-2 and merged pins hold, and SIM_VERSION stays 10.0.0. Integer ticks, no RNG.
   Tests: `src/sim/test/signatures3c.draw.test.ts` (19 cases: each rule, both same-tick collection orders, the
   mirror replayed, Brace, the hash, the kind's absence on four builds). **The golden of its own** runs on a frozen
   fixture copy (the frozen fixture with 4.2's First Cut on the Bonker, short, seed 1915): final hash 1678403176 at
   tick 6000, side 1 wins, 24 cuts, 10 spoils, 8 catches, 12 sheathes, 12 readies; the same match without the kind
   plays none of them. A mutation that skips "cuts first" turns the same-tick test and the golden red. The M0 test's
   `sig3` shape gains `draw`, and its "the draw slot never moves" check goes, as PLAN-3 section 14 asks.
2. **33f262fe, MERGE15's files.** The cut tools now fire, so their tests assert the fired state (cuts with the kind
   on, none with `draw.off`, a verdict) instead of "inert". `cut_shoot`'s opened-share pin goes from 75% to 70% (one run
   opens 11 of 15 samurai, since cut pikes fall sooner). The Samurai matrix is regenerated with the cut in the duels:
   only the 314 Foot Samurai cells move (for example Horo Rider against it 5630 to 4398 bp, Lineage Reciter 7545 to
   6841, Castle Lord 7116 to 6280; the four named counters stay above 6,700).
3. **c719cd96, decisions.**

**What the live cut reads** (design findings for 4c-4e, not fixed here):

| Row | Reading |
|---|---|
| Bait check | fail: gain -1.7 points with the cut, +21.2 without (85 cuts); `cut_bait` pass at 62.0% |
| `cut_charge` | fail: 20 of 60 charge swings spoiled, 0 of 20 runs fully; Stirrup Spear 31.2% with the cut, 40.4% without |
| `cut_brace` | Naginata Sweeper 68.8% with the cut, 67.8% without |
| `cut_shoot` | Whistle Archer 29.2% with the cut, 33.0% without |

So the cut works as 4.2 writes it, but two of 4.10's claims about it do not hold yet: the bait does not pay, and the
cut rarely spoils a charge. A likely cause for the charge, not yet traced: the Spear's charge blow lands on many
ready samurai before their cut does, which spends the cut (rule 4). G2, G5 and G8 are not rerun in this push.

**Checks:** `npm run typecheck` (both configs) clean, `npx eslint .` clean, the full vitest after the sim commit
(609 files, 1 skipped; the only failures were the seven "inert" tool tests in three files, which commit 2 updates), then `src/content`, `tools`
and `src/ai` again on the new matrix (120 files, 2,098 tests, all green), and `npm run build` (exit 0).

## Push 31 (push 29's FIX 1-3 and nits; the orchestrator's push 29b)

Push 30 was already up when push 29's review came, so this is push 31. `origin/main-ipy06f` (d7ac97d8) is merged
first; `docs/decisions.md` had an append-only conflict, and main's ALBUM-CRASH entry goes before mine.

- **FIX 1:** the samples behind 27.5% and 28.1% are corrected: 100 matches with 27 wins and 1 draw, and 80 matches
  with 22.5 points. This is in the decisions and in push 29's item 5 above.
- **FIX 2:** every listed line of `item15-samurai-age.md` follows the rulings: 57, 237, 278, 562, 566, 581, 1598, 1770,
  1775, 1867 and 1868.
- **FIX 3:** `card.foot_samurai.weak` reads "Reach that strikes first, Heavies that outlast the cut, and a blade that
  keeps cutting: the Pike Pair, the Stirrup Spear, the Gate Mallet and the Lineage Reciter."
- **The Pike Pair's counters:** Pot Lobber, Far Shot and Castle Lord (70.9%: Overrun walks through pikes). 4.1, 4.6
  and the DESIGN text's table say the same. **G2 on the Samurai age: 57 of 59, with the cut live.** The two rows left
  are the Rice Steward against the Pot Lobber (`front` 30.5% at G2's default 5 seeds) and the Castle Lord against the
  Gate Mallet.
- **Nits:**
  1. `cutShoot` takes the rows' seeds, with a remainder guard for each row.
  2. A retired-name lint (Tall Grass, sacred) in `shogunCopy`; renaming Reed Beds back turns it red.
  3. The stale tool docs and the SIM-C3 request (now marked answered and built) are fixed.
  4. The Rice Steward row's sample is named.
  5. The War Fan's text uses a straight apostrophe.
- **Checks:** typecheck (both configs) and eslint clean; `src/content`, `tools`, `tests/integrity`, `src/ai` and
  `src/i18n` all green (148 files, 2,317 tests); build exit 0. The sim is untouched since push 30's full run.

## Push 31b (push 31's FIX 1 and nits)

- **FIX 1:** the tells test plays each tell once at 20 seeds and builds the rows from those results with the new pure
  `cutTellRows`. It has an explicit 60 s timeout and takes 4.1 s alone.
- **Nit 1:** at 2 seeds, `cutTellInfoChecks` must give the rows of the 2-seed results. Dropping the seeds from
  `cutShoot` turns it red (checked).
- **Nit 2:** Lady Angler rises "from the reeds" in her signature string and on the design file's lines 68, 1249 and
  1720.
- **Nit 3:** the design file's A5.7 template list drops the cloud family.
- **Nit 4:** lines 118 and 1587 give the Teppo Gunner's tuned numbers and mark the drafted ones.
- **Nit 5:** the decisions correct where Reed Beds' two samurai were fixed. The push 28 section names its samples,
  and the Summary covers push 31.
- **Checks:** typecheck (both configs) and eslint clean. The touched tests are green: the cut scenarios, proxies, the
  copy lints, strings, `shogun.test.ts` and `src/ai` (549 tests). Nothing in `src/sim` moved.

## Push 32 (push 30's FIX for SIM-C3: F1-F4, items 5 and 6, nits 1-5)

Push 31b passed. `origin/main-ipy06f` (419d1a61, the feedback file only) is merged before the docs.

1. **10f39065, the sim.**
   - **F1 (ruled):** a ready troop's first attack-0 swing at an enemy troop is the cut, fresh engagement or not; A9a's
     wait is added only when the engagement is fresh. Rule 2 in 4.2 and its DESIGN row are amended. Tests E1 (the
     sheathe ends with a foe in reach: a cut on the `drawReady` tick, windup 2 ticks) and E2 (from the base to a
     troop walking up); the sheathe test now asserts that the first swing after `drawReady` is a cut.
   - **F2:** a cut never drops another cut. E7 (A cuts B while C cuts A on one tick) gives both cuts in both spawn
     orders.
   - **F3:** a cut whose troop dies in the windup lands plain on A9b's repick. E3 uses a real earthen wall from
     `devPlaceFort`.
   - **F4:** first-hit research with the cut gives ×2 at +50% and ×2.5 at +150%, never the sum; a spent samurai past
     `readyTicks` does not sheathe while attack 0's windup is pending.
   - **Nits:** `observe()` sets `ready` without a spread; `cutSpoil` takes the impact loop's index; the M0 comment
     names `signatures3c.draw.test.ts`; the inert test covers drop 3 and merged drop 3; 4.2 and the draw.ts header pin
     `drawCaught.by`'s order and a stun through the sheathe's end. **The golden** is a replay file,
     `src/sim/test/golden/sig3c-first-cut.json`, on the fixture copy with a 1.5 s freeze on the Footman: 19 cuts, 8
     spoils, 6 catches, 14 stuns on ready troops, 12 sheathes, 12 readies, level at tick 7200, final hash 2762120447.
     The draw test re-simulates it and has its own `UPDATE_GOLDEN=1` writer; `golden.test.ts` keeps its 18 files.
   - Each new test was checked red against its fix reverted (F4: the sum, and no pending-windup guard).
2. **da973ee4, the matrix and item 6.** The Samurai matrix is regenerated on the new cut: 18 Foot Samurai pairs move (largest:
   Carbineer 5396 to 5104 bp, Voltigeurs 3000 to 3167). `shogun.test.ts` re-duels nine Foot Samurai pairs both ways
   (Stirrup Spear, Pike Pair, Horo Rider, Carbineer, Voltigeurs, Kennel Master) and compares them with the file; it
   fails on push 31's matrix and on the one from before push 30.
3. **68ea55aa, decisions**, then this report.

**What the live cut reads now** (inputs for 4e, not tuned here):

| Row | Before SIM-C3 | Push 30 | Now (push 32) |
|---|---|---|---|
| `exploit.lane.mono_heavy` w1.shogun (≤ 35%) | 23.8% | 70.0% (reviewer) | **91.3%, fail** (40 matches) |
| `exploit.lane.mono_antiheavy` w1.shogun (≥ 70%) | 95% | 50% (reviewer) | **30.0%, fail** (40 matches) |
| Bait check | inert | fail: -1.7 with the cut, +21.2 without | the same (gain -175 bp with the cut, +2,121 without; `cut_bait` pass at 6,205 bp) |
| `cut_charge` | inert | fail: 20 of 60 swings spoiled | the same: 20 of 60, Stirrup Spear 31.2% with the cut, 40.4% without |
| `cut_brace` | inert | 68.8% / 67.8% | the same |
| `cut_shoot` | inert | 29.2% / 33.0% | 29.5% with the cut, 32.3% without |

Every other age passes both lane rows in the same run. The lane gate is the largest of 4e's inputs. F1 makes the cut
fire more often, and both rows moved further the same way; the cause inside the matches is not traced yet.

**Checks:** `npm run typecheck` (both configs) clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` after the merge (608 files passed, 1 skipped; 11,747 tests), and `npm run build` (exit 0). The lane rows ran with `AGEBORN_SHOGUN=1 npx tsx tools/sim-cli.ts exploits --signatures 2 --proxies mono_heavy,mono_antiheavy --no-a18 --no-power-rows --lane-matches 40`.

## Push 33 (push 32's FIX for SIM-C3: FIX 1-3 and three nits)

`origin/main-ipy06f` (e35f3b02, the feedback file only) is merged first.

1. **fe04808b, the code.**
   - **FIX 1:** the fixture copy lives in `tests/fixtures/firstCut.ts`, shared by the draw test and
     `tests/e2e/determinism/entry.ts` (new `goldenContents()`); `src/sim/test/goldenFixtures.test.ts` guards that every
     golden file replays on one of the spec's contents. `determinism.spec.ts` passes in Chromium (it failed on push 32).
     The golden file and its hash are unchanged. 4.9 is amended; `docs/requests/item15-golden-fixture.md` records the
     test-only change to WP12's `tests/e2e`.
   - **FIX 2 (ruled):** a non-fresh cut joins A9a's second pass with a drawn wait of 0 and is kept apart only from a
     pending cut on it. Two samurai ending a sheathe in reach of each other: exactly one cut, by the pair's coin, on 12
     seeds in both spawn orders. Rule 7 is amended.
   - **FIX 3:** over 12 seeds a non-fresh cut always winds up 2 ticks; walking in fresh gives 2 or 5.
   - **Nits:** E3b (a repick onto another troop lands plain, 1,890, no spoil); `cutSpoil` scans from 0 and the
     module-level index is gone; the matrix test comment credits F3.
   - Each new test was checked red against its fix (FIX 2 without the `cutOnly` entry, FIX 3 with the wait on every
     cut, E3b with the cut refused only on a fort, the guard without the fixture).
2. **e10e8a14, decisions**, with a correction of push 32's: the 18 moved matrix cells came from F3, and the sample is six pairs
   both ways. The matrix is unchanged in this push (FIX 2 only touches two Draw troops on each other, and the mirror
   cell is fixed at 50%); the re-duel sample passes.
3. This report.

**Checks:** `npm run typecheck` (both configs) clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` (609 files passed, 1 skipped; 11,751 tests), `npm run build` (exit 0), and `determinism.spec.ts` in Chromium (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/determinism --project chromium`, 1 passed). WebKit and Firefox are not installed here; CI runs them.

## Push 34 (push 33's nits; phase 4e's second pass with the cut live)

Push 33 passed and is merged on `main-ipy06f` with pushes 29-31b; `origin/main-ipy06f` (7032ae7e) is merged first.

1. **cdc22281, push 33's nits.** A test where a spent samurai walks up to a sheathing one (36 cases: the non-fresh cut
   keeps windup 2 with a plain blow pending on it) and a pure `dephaseMoves` test (a plain fresh swing on a non-fresh
   cut adapts alone); removing either rule-7 line turns a test red. `cutApart` and rule 7 name the one-pass order;
   `entry.ts`'s header is corrected.
2. **516a15a1, Reed Beds drops one Foot Samurai.** The lane gate's cause, traced with patches (40 matches a row):

   | Samurai build | mono Heavy vs tier VII (≤ 35%) | mono Anti-heavy vs mono Heavy (≥ 70%) |
   |---|---|---|
   | Draw kind off | 23.8% | 95.0% |
   | the cut (push 32) | 91.3% | 30.0% |
   | the cut at ×1.5 | 88.8% | 30.0% |
   | the cut, Reed Beds at one | 12.5% | 100% |
   | **committed, 80 matches a row** | **8.8%** | **97.5%** |

   Mono Heavy has Reed Beds in its kit, and two ready samurai behind the Teppo line broke it. Every other age passes
   both rows in the same run. The Samurai window's exploit rows, one samurai against two: Long range ball 64.5% (85.5%),
   Legion screen 65.0% (83.5%), Mono Long range 36.0% (30.0%), Random spam 16.0% (15.5%), No power 63.0% (63.0%); the
   age's own proxies pass (`mono_draw` 30.0%, `draw_hold` 3.0%, `spot_ball` 31.0%).
3. **a2aee3cc, decisions**, with the traces and sweeps below, then this report.

**`cut_charge` and the bait check cannot be met by numbers** (traces and sweeps in the decisions):
- `cut_charge`: all 15 held samurai cut the front Spear on one tick (the nearest target), so the two charge swings
  behind it land on spent samurai. No cut is caught; rule 4 is not the cause. Every swept number leaves it at 20 of 60
  swings and 0 of 20 runs. The 10-point clause holds (31.3% against 40.5%). An uncommitted prototype that spreads the
  cuts over un-cut targets spoils 60 of 60, but the Spear's score then drops 19.6 points.
- The bait check: the pikes stop at reach 70 and catch only the front samurai; the charging Spear arrives one tick
  later and the other three cut it. Points -23.0 now; no swept number reaches +15 without breaking `cut_bait` or the
  control arm (Pike Pair speed 110: +27.0, but `cut_bait` 32.8%). `cut_bait` passes at 62.0%.

| Sweep (Samurai build, 20 and 12 seeds) | `cut_charge` swings / runs, Spear on vs off | bait points (gain on, off), `cut_bait` |
|---|---|---|
| now | 20/60, 0/20, 31.3 vs 40.5 | -23.0 (-1.8, +21.2), 62.0 |
| `multBp` 15,000 | 20/60, 0/20, 32.1 vs 40.5 | -23.8 (-2.6, +21.2), 62.9 |
| `multBp` 12,000 | 20/60, 0/20, 33.0 vs 40.5 | -24.5 (-3.3, +21.2), 63.1 |
| `drawMs` 50 | 20/60, 0/20, 31.3 vs 40.5 | -23.6 (-2.4, +21.2), 61.4 |
| `drawMs` 200 | 20/60, 0/20, 31.3 vs 40.5 | -23.0 (-1.8, +21.2), 62.0 |
| Spear charge pace +25% | 20/60, 0/20, 30.0 vs 41.0 | +1.0 (-39.6, -40.7), 24.6 |
| Pike Pair speed 90 | 20/60, 0/20, 31.3 vs 40.5 | -21.3 (-27.3, -6.0), 38.5 |
| Pike Pair speed 110 | 20/60, 0/20, 31.3 vs 40.5 | +27.0 (-32.5, -59.4), 32.8 |
| Foot Samurai HP 200 | 20/60, 0/20, 31.7 vs 40.7 | -6.6 (+3.0, +9.6), 70.9 |
| prototype: spread the cuts | 60/60, 20/20, 20.9 vs 40.5 | -26.1 (-4.9, +21.2), 58.9 |

**Checks:** `npm run typecheck` (both configs) clean, `npx eslint .` clean, the full vitest with
`--testTimeout=120000` (609 files passed, 1 skipped; 11,753 tests), and `npm run build` (exit 0). The exploit runs:
`AGEBORN_SHOGUN=1 npx tsx tools/sim-cli.ts exploits --signatures 2` with `--formats w1.shogun --lane-matches 80`, the
lane-only runs with `--proxies mono_heavy,mono_antiheavy --no-a18 --no-power-rows --lane-matches 40 --patch`, and
`--formats w1.medieval --no-lane` for comparison.

## Push 35 (push 34's seven rulings: rule 2a, the held line, the recast bait check)

Push 34 passed and is merged on `main-ipy06f` (3a8f22ee). This push is built on that base, merged first;
`main-ipy06f` had not moved when this push was committed.

1. **00310afa, the code, tools, text and request.**
   - *Rule 2a* (`draw.ts` `cutTarget`, from `startAttack`): a ready Draw troop about to cut picks an enemy troop in
     reach with no friendly cut pending on it, then priority class, edge distance, lower id; with none free it keeps
     its A2.7 target. Tests: three charging Spears and three samurai (each cuts a different one, all spoiled, both
     orders), a lone troop takes three cuts, two troops and three samurai by id (both orders), a caught cut frees its
     target. Removing the call turns two red.
   - *Finding 1*: two fixture tests of the one-pass order (`cutApart`, and its guard against a plain swing). Returning
     0 from `cutApart` turns one red; dropping the guard turns the other red.
   - *The lane runner*: triggered groups (`when: 'held' | 'met' | { engaged }`, `behind`) and `LaneRun.idle` (units
     idle in contact 2 s or more with the target beyond reach).
   - *`cut_charge`* on a held line (one samurai every 400 ms into Hold at 450, the Spears released once it stands);
     *the bait check* with the Bamboo Bearer as the bait (read from content), its tell judged and its gain reported
     with paired CIs and the idle count; *`cut_brace`* prints the idle count. The exploits run adds
     `info.power.ai_casts.<format>` (finding 2).
   - *The Samurai matrix* regenerated: rule 2a moves 262 Foot Samurai cells (the re-duel sample caught it).
   - *Text*: 4.2's rule 2a and counterplay, section 2, 4.5, 4.8, G6 and 4.10, as ruling 4 lists.
   - *`docs/requests/wp2-sticky-target-out-of-reach.md`*: the A2.7 hole with its repro and amendment, not fixed here.
2. **c772d320, decisions**, then this report.

**Ruling 7's rows** (Samurai build; w1.shogun exploits at 80 lane matches, 6,580 matches; the tells at 20 seeds):

| Row | Reading | Bar |
|---|---|---|
| `cut_charge` | every charge swing spoiled in 20 of 20 runs (60 of 60); Spear 76.3% with the cut, 81.9% without | pass (≥ 95%, within 10 points) |
| `cut_bait` (the tell) | unspoiled in 20 of 20 bait-arm runs; spoiled in 20 of 20 plain-arm runs | pass (≥ 95% each) |
| bait gain (reported) | -26.0 with the cut [-26.2, -25.7]; -19.5 without; difference -6.4 [-7.3, -5.4]; idle 25 and 0 with the cut, 20 and 40 without (bait, plain) | not met; reported until the A2.7 fix |
| `cut_brace` | Naginata Sweepers 69.0% with the cut, 67.8% without; idle 0 | reported |
| `mono_draw` | 33.0% | pass (≤ 35) |
| `draw_hold` | 2.0% | pass (≤ 45, within `flag_ball` + 2) |
| `spot_ball` | 31.0% | pass (≤ 45, within `longrange_ball` + 2) |
| lane rows w1.shogun | mono Heavy 8.8%, mono Anti-heavy 97.5%; every other age passes | pass |
| lane rows, Foot Samurai two levels up | 1.3% and 85.0% (HP 258, damage 29 by patch) | pass |
| G2 / G3 / G4 | 312 of 319, 19 of 20, 2 of 136: the same rows fail as on base | unchanged |
| `counters --check`, re-duel sample | up to date after the regeneration; the sample passes | pass |
| Lady Angler L10 | stand-in 20.0% [12.7, 30.0], starter deck 23.1% [15.2, 33.5] | under the Boss band (25-40%), within the 10-point margin; reported |
| AI casts (finding 2) | Reed Beds 0 in 4,200 matches (Powder Pots 2,249) | reported |

The same exploits run on base: the only verdict that differs is Mono Long range (36.0% fail, 35.0% pass, noise). Rows
that moved 3 points or more keep their verdicts (Random spam 16.0 → 22.5, Long range ball 64.5 → 71.5, Legion screen
65.0 → 70.0, all failing before and after). No bar was crossed, so `multBp` stays ×2.

**Parity on this push's tip, against base 3a8f22ee:** 84 of 84 non-Samurai matches identical (14 each on live, d1,
d2, d3, m2, m3; ticks, the final hash, every per-second hash and the winner). The live, drop and merged pins pass,
goldens 01-18 and `sig3c-first-cut` are unchanged, SIM_VERSION 10.0.0.

**Checks:** `npx tsc` on both configs clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` (609 files
passed, 1 skipped; 11,763 tests), `npm run build` (exit 0), and the e2e determinism spec in Chromium (passed).

## Push 36 (push 35's review rulings 1-7)

Push 35 passed and is merged on `main-ipy06f` (01189a3e). This push is built on that base, merged first;
`main-ipy06f` had not moved when this push was committed. The A2.7 fix is WP2's, on its own branch (`a2-7-retarget`),
and is not in this push.

1. **e6ffd2a2, the code, tools, tests and text.**
   - *Ruling 1, the tests.* The reviewer's probes are ported as asserting tests, each named for the mutation that
     turns it red. The lone-troop test asserts that all three cuts start on one tick. I built 14 mutations in `draw.ts`
     and `combat.ts`, and every one turned at least one rule 2a test red:
     - distance ignored;
     - a caught cut still counts (with a real catch);
     - candidates ahead only;
     - `rangeOf` exclusive and `minRange` exclusive;
     - forts counted;
     - a cut landing this tick counted as pending;
     - the fallback to the best pending candidate;
     - hold until free and hold and swing plain;
     - class ignored;
     - a repicked cut stays a cut;
     - a cut on a fort target;
     - rule 2a dropped.
   - *Ruling 2, the text.*
     - Section 2: "a cheap Bamboo Bearer in first".
     - 4.2: "the cut of every ready samurai it walks into" and "while its target is an enemy troop in reach", also in
       the doc comment.
     - 4.10: the switch precondition.
     - 4.8: the drop value.
   - *Ruling 3.* `book.ts` values a drop of a Draw troop at value × count × `multBp` / BP: Reed Beds 100, the others
     unchanged. A test pins it. **Reed Beds stays at 150 gold** (see below).
   - *Ruling 5.* Lady Angler's L10 is at level 4, as a `wp.shogun.l10` override in `raw/shogun/index.ts`.
   - *Ruling 6.*
     - `LaneRun.idle` is split into `idleAlt` (another enemy troop in reach) and `idleNone` (nothing in reach).
     - The bait check is jittered by seed: 150-250 lu behind, a cadence of 350-450 ms.
     - The tells default to 80 seeds.
2. **3133b2f9, decisions**: the correction to push 35's hold claim, then push 36's entry. Then this report.

**Reed Beds at 75 gold, and the levers.** The ruled 75 gold broke the lane gate on the first full run:
- mono Heavy vs tier 7 50.0%;
- mono Anti-heavy vs mono Heavy 43.8%;
- Mono Heavy spam and Mono Momentum 56.0%.

Ruling 4's levers, stacked in order (80 lane matches, the rows that failed):

| Lever | mono Heavy vs tier 7 | mono Anti-heavy vs mono Heavy | Mono Heavy spam | Bot casts of Reed Beds |
|---|---|---|---|---|
| 75 s reload | 61.9% | 85.0% | 63.5% | 231 |
| then 100 gold | 37.5% | 62.5% | 37.0% | 7 |
| then `readyMs` 8,000 | 22.5% | 62.5% | 23.0% | 2 |

None clears every row. At 150 gold the rows are push 35's (8.8%, 97.5%, 12.0%) with and without the drop value. The
proxy-against-proxy row, which has no tier VII bot in it, falls whenever the price falls. So a cheap Reed Beds breaks
the gate through the players' own drops, not through the AI. I kept 150 gold with the drop value: every gate reads as
on push 35, and the bot casts Reed Beds 3,017 times in 4,200 matches. This departs from ruling 3; see question 1.

**The rows on the committed state** (Samurai build; w1.shogun exploits at 80 lane matches, 6,580 matches; the tells at
80 seeds):

| Row | Reading | Bar |
|---|---|---|
| `cut_charge` | 80 of 80 runs spoiled (240 of 240 swings); Spear 76.0% with the cut, 81.4% without | pass |
| `cut_bait` (the tell, jittered) | 100% unspoiled (bait arm), 100% spoiled (plain arm) | pass |
| bait gain | -12.8 with the cut [-16.5, -9.1]; -5.4 without; difference -7.3 [-8.0, -6.6] | reported (A2.7) |
| idle, another troop in reach/nothing in reach | bait 50/21, plain 0/0 with the cut; bait 50/0, plain 80/80 without | reported |
| `cut_brace` | 69.6% with the cut, 67.8% without; idle 0 | reported |
| `mono_draw` / `draw_hold` / `spot_ball` | 33.0% / 5.0% / 30.0% | pass |
| lane rows w1.shogun | 8.8% and 97.5%; every other age passes | pass |
| lane rows, Foot Samurai two levels up | 1.3% and 85.0% | pass |
| G3 | 19 of 20; the Pike Pair's row fails, as on base | unchanged |
| AI casts | Reed Beds 3,017, Powder Pots 2,221 in 4,200 matches | above 0 |
| L10, level 5 (before) | stand-in 15.6% [10.8, 22.0], starter 22.5% [16.7, 29.6] | the rule applied |
| L10, level 4 (after) | stand-in 20.0% [14.5, 26.9], starter 25.6% [19.5, 32.9] | reported |

Verdicts against push 35: none changed (66 pass, 14 fail).

**Parity on this push's tip, against base 01189a3e:** 84 of 84 non-Samurai matches identical (live, d1, d2, d3, m2, m3;
Short and Standard; 7 seeds; AI bots on both sides at tiers V and VII, so `book.ts` plays; ticks, the final hash, every
per-second hash, the winner and the bot command count). The live, drop and merged pins pass, goldens 01-18 and
`sig3c-first-cut` are unchanged, and SIM_VERSION is 10.0.0. The drop 2 Samurai build's hash stays 070ecbec.

**Checks:** `npx tsc` on both configs clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` (609 files
passed, 1 skipped; 11,785 tests), `npm run build` (exit 0), and the e2e determinism spec in Chromium (passed).

## Push 37 (push 36's review rulings 1-6)

Push 36 passed and is merged on `main-ipy06f` (83ce7d50). I merged that base first; it also brought WP4's death-fling
fix and motion-lib push 20, which touch none of my files. The A2.7 fix is still on WP2's own branch.

1. **a236d188, the code, tools, tests and text.**
   - *Ruling 1.* Three more rule 2a tests, each red under its mutation: `canHit` dropped (an underground Wall Miner),
     `alive(e)` dropped (an enemy at 0 HP before step 8), `alive(x)` dropped in `cutOn` (a friendly cutter at 0 HP).
   - *Ruling 2.* The text fixes:
     - 4.10's bait row;
     - 4.8's drop-value line (the cast value and the return, without "the AI's floor");
     - why Reed Beds stays at 150, in 3.3, 4.8 and `table.ts`.
   - *Ruling 3.* The bait row prints the distinct bait-arm scores, and the new `baitWindow` reports the largest
     `behind` at which the bait arm still passes (700 lu; a test pins that 750 fails).
   - *Ruling 4.*
     - The d3, m3, sh2 and sh3 hash pins.
     - A test that every non-Samurai War Path region and level in sh2/sh3 equals the merged build's, but for the 13
       levels whose window moves one age later.
     - `wp.shogun.l10` at botLevel 4.
   - *Ruling 5.* Reed Beds stays at 150 gold; no other lever.
   - *Ruling 6.* 4f's AI rules in `firstCut.ts` and `brain.ts` (tier flags `cutBait` V+ and `cutHold` VII+), with
     `firstCutRules.test.ts`.
     - Bait before the hit: the train half is built. The bait is picked as the bait check does (from a new `common`
       flag), never a big hitter. The big hitter's train waits until a cut is seen drawn, none is ready, or 3 s pass.
     - Bait before the hit: the Hold half is withdrawn (below).
     - Playing the First Cut: Hold while two or more chargers or leapers are scouted, built.
     - 12 mutations each turn a rule test red.
2. **ee4cc9d7, decisions**: push 37's entry. Then this report.

**The Hold half of bait before the hit, withdrawn.** As built from 4.8: an own big hitter with a ready Draw troop
within 300 lu ahead made the bot Hold until one was seen drawn (at most 4 s), then Charge. On w1.shogun at 80 lane
matches, tier VII:

| Version | Mono First Cut (≤ 35%) | Random spam (≤ 15%) | Mono Hardened (≤ 35%) |
|---|---|---|---|
| without the Hold | 33.0% | 24.0% | 9.0% |
| the Hold as specified | 88.0% | 71.5% | 41.5% |
| plus the Charge kept until the stance moves | 84.0% | 57.5% | 24.0% |
| plus a troop of the bot's ahead of the big hitter | 78.0% | 66.0% | 25.5% |
| the Hold in place (flag at the own front) | 77.0% | 55.0% | 28.0% |

The train half and the VII+ Hold left these rows exactly where they were. A side-wide Hold stops the bait as well as the
big hitter, so the bait never walks in first, and the bot only loses tempo. See question 1.

**Where the bait rule fires.** Only a bot whose tray holds a bait does it. The baseline Samurai loadout has none: the
Foot Samurai is the Draw troop and the Stirrup Spear a big hitter. Among the Generals' plans, only Mama Moss's and Lady
Angler's carry the Bamboo Bearer. A tier VII bot on the baseline plan opened no bait episode in a 420-match
`mono_draw` run.

**The rows on the committed state:**

| Row | Reading | Bar |
|---|---|---|
| w1.shogun exploits, 80 lane matches | 66 pass, 14 fail: the same verdicts as push 36 | unchanged |
| `mono_draw` / `draw_hold` | 33.0% / 5.0% | pass |
| `cut_bait` (the tell) | 100% unspoiled (bait arm), 100% spoiled (plain arm) | pass |
| bait gain | -12.8 [-16.5, -9.1] with the cut, -5.4 without, difference -7.3; 9 distinct bait-arm scores in 80 seeds | reported (A2.7) |
| bait window | the bait arm passes up to 700 lu behind | reported |
| `cut_charge` | 80 of 80 runs, 240 of 240 swings spoiled; Spear 76.0% | pass |
| tier VII casts | Reed Beds 3,021, Powder Pots 2,287 in 4,200 matches | above 0 |
| L10, level 4, with the bait rule (her plan carries the Bearer) | stand-in 20.6% [15.1, 27.5], starter 23.8% [17.8, 30.9] | reported (upper end above 30%) |

**Parity on this push's final tip, against base 83ce7d50:** 84 of 84 non-Samurai matches identical (live, d1, d2, d3,
m2, m3; Short and Standard; 7 seeds; AI bots on both sides at tiers V and VII). It compares the ticks, the winner, the
command count, a hash of the command stream and the final sim hash. The live, drop and merged pins pass, goldens 01-18
and `sig3c-first-cut` are unchanged, and SIM_VERSION is 10.0.0.

**Checks:** `npx tsc` on both configs clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` (611 files
passed, 1 skipped; 11,822 tests), `npm run build` (exit 0), and the e2e determinism spec in Chromium (passed).

## Push 38 (push 37's review rulings 0-8)

Push 37 passed and is merged on `main-ipy06f` (3654db72). I merged main first, twice: once at the start (item 61's
P3a and P4, a fast-forward with no decisions conflict, since main already held push 37) and again before the checks
(P6, 9df68050). Neither touches a merge15 path. The A2.7 fix (origin/a2-7-retarget) is not on main yet.

1. **f4169f26, the code, tools, tests and text.**
   - *Ruling 1.* The Hold of a big hitter already on the lane is dropped for good. 4.8 now gives the reason (the sim's
     Hold walks the whole side but levies to the flag, so a bait cannot go first; train order is the only per-troop
     order) and push 37's rows, and "Not built until the orchestrator rules" is gone. The VII+ Hold stays.
   - *Ruling 2.* `cutBait` is false at every tier; the code stays. The AI rule `first-cut-bait` turns it on from
     tier V, and the tests turn it on with `{ cutBait: true }`.
   - *Ruling 3.* No bait added to the deck-5 baseline or any General's plan. I read it as "add none" and left the
     Bearer in Mama Moss's and Lady Angler's plans, where it is a cover troop (see question 1).
   - *Ruling 4.* `sim-cli cutbait --signatures 2 --shogun`: the firing rows below. The brain counts its episodes and
     their endings (`cutTally`, read by no decision).
   - *Ruling 5.* Tests named X1, X7, X9, X5, X4 and X3 in `firstCutRules.test.ts`, the tier test split in two (no
     title claims a content gate any more), and d3, m0 and m3 in `firstCut.test.ts`. Mutations, each red: X1, X7, X9
     (one big hitter dropped, not all), X5, X4, X3, "on by default", the switch's tier gate, and the 11 earlier ones
     that still apply. X6 and X10 (finding 2) were not in ruling 5 and have no test yet.
   - *Ruling 6.* 4.8 rewritten (where the rule would fire, the boss line, the firing-rows table, off until it passes,
     the drop line: only the base-hit override reads `POWER_MIN_VALUE`); 1.3 and 4.10 name all 13 shifted levels;
     `baitCheck`'s doc comment is back. The decisions entry cites the verdict and corrects push 37's count: the
     mutation it left out was the VII+ Hold's tier gate (`big hitters let in as bait` was already listed).
   - *Ruling 7.* `strength --ai-rules`, and the AI rule `first-cut-off` (the ×1.5 counter weight, the Draw drop value
     and the VII+ Hold off). Tests pin that it turns off those three and nothing else.
   - *Found on the way:* `sigrows` played a War Path level's reference arm in the drop's window. For the levels the
     age moves, that window does not exist on the reference (the merged drop without the age), so 640 of 1,920
     matches crashed. The reference arm now plays the level as the reference has it (`refFormatOf`, tested).
2. **ce062c97, decisions**: push 38's entry. Then this report.

**The firing rows** (ruling 4; deck-7 baseline: deck 5 plus the Bamboo Bearer and the Horo Rider; w1.shogun; 200
matches a cell; the proxy's win rate, draws half; the endings are drawn / none ready / 3 s):

| Tier | Proxy | Off | On | On − off | Episodes a match | Endings | Bar (after A2.7) |
|---|---|---|---|---|---|---|---|
| V | mono_draw | 40.5% | 77.0% | +36.5 | 6.65 | 1,018 / 0 / 282 | not met (≤ off) |
| V | random_spam | 16.0% | 27.5% | +11.5 | 4.62 | 679 / 0 / 231 | not met |
| V | draw_hold | 5.0% | 5.0% | 0.0 | 1.21 | 136 / 1 / 101 | met |
| V | balanced | 3.5% | 6.0% | +2.5 | 1.09 | 151 / 2 / 57 | not met |
| VII | mono_draw | 31.0% | 28.0% | −3.0 | 3.91 | 546 / 0 / 229 | met |
| VII | random_spam | 19.0% | 26.5% | +7.5 | 3.10 | 413 / 0 / 199 | not met |
| VII | draw_hold | 5.0% | 5.0% | 0.0 | 0.99 | 104 / 0 / 88 | met |
| VII | balanced | 4.0% | 4.8% | +0.8 | 0.82 | 116 / 2 / 43 | met |

These match the orchestrator's push 37 reading to the decimal. "None ready" almost never ends an episode: a remembered
samurai is seen drawn first.

**The strength rows with and without the hints** (ruling 7; smoke mode, 40 matches a cell, 40 a pair; tiers 2-10
against SIMPLE plus save_counter; `--shogun`). `strength` plays deck 5, so its Samurai tray has no bait and the bait
train never fires. The mean bot win rate over the six strategies, hints on / off:

| Tier | Short (control) | Standard | Full | w1.shogun |
|---|---|---|---|---|
| II | 35.4 / 35.4 | 35.0 / 35.0 | 29.6 / 29.6 | 35.8 / 35.8 |
| IV | 71.7 / 71.7 | 75.4 / 73.8 | 75.0 / 75.4 | 56.9 / 57.3 |
| VI | 87.9 / 87.9 | 91.0 / 91.2 | 93.5 / 92.5 | 85.4 / 88.3 |
| VIII | 87.9 / 87.9 | 95.8 / 92.1 | 92.9 / 94.2 | 90.0 / 93.8 |
| X | 93.8 / 93.8 | 90.8 / 93.8 | 94.2 / 95.4 | 86.7 / 90.8 |

- *Control:* Short War is identical with and without the hints, every cell and pair.
- *Tier II* is identical everywhere, and tier II against Save-and-counter stays under 50% in every format (2.5%,
  2.5%, 0%, 7.5%).
- *w1.shogun:* with the hints the bot reads 2.9-4.2 points lower on the mean at tiers VI-X, in one direction but
  inside the noise of 40-match cells. The 4-6 pair reads 67.5% with the hints and 90.0% without.
- *Against STRENGTH_TARGETS, hints on:* 51 pass and 14 fail. Fails: tier VIII+ against Rush below 80% (Short VIII
  62.5%, Full X 77.5%, w1.shogun X 72.5%); "the mean rises with every tier" in all four formats; adjacent pairs under
  60% (Short 6-8 and 8-10, Standard 8-10, Full 8-10, w1.shogun 2-4, 6-8 and 8-10). Hints off: 54 pass, 11 fail
  (Standard's and Full's order pass; Full X against Rush passes; Full 6-8 fails instead of 8-10).
- Reported, not judged, until A2.7.

**The three later shifted War Path levels** (ruling 6; `sigrows`, 80 seeds, both sides, both decks; drop − live with
the reference arm in its own window):

| Level | Window (reference) | Stand-in | Starter deck |
|---|---|---|---|
| Industrial L5 | `short.shogun` (`short.medieval`) | 8.1% vs 2.5%: +5.6 [1.0, 10.2] | 4.4% vs 3.1%: +1.3 [−2.6, 5.1] |
| Industrial L10 | `w4.medieval` (`w4.bronze`) | 10.0% vs 6.9%: +3.1 [−3.0, 9.2] | 12.5% vs 8.4%: +4.1 [−3.0, 11.1] |
| Modern L10 | `w4.shogun` (`w4.medieval`) | 6.3% vs 2.5%: +3.8 [−0.4, 7.9] | 2.5% vs 6.3%: −3.8 [−8.6, 1.1] |

All within ±10, so none is a finding (PLAN 10.2 and 10.9).

**Parity on this push's final tip, against base 9df68050:** 84 of 84 non-Samurai matches identical (live, d1, d2, d3,
m2, m3; Short and Standard; 7 seeds; AI bots on both sides at tiers V and VII), comparing the ticks, the winner, the
command count, a hash of the command stream and the final sim hash. The pins pass, goldens 01-18 and
`sig3c-first-cut` are unchanged, and SIM_VERSION is 10.0.0.

**Checks:** `npx tsc` on both configs clean, `npx eslint .` clean, the full vitest with `--testTimeout=120000` (618 files
passed, 1 skipped; 11,909 tests passed, 3 skipped), `npm run build` (exit 0), and the e2e determinism spec in Chromium
(passed).

## Push 39, part 1 (push 38's review fixes (a)-(f))

Push 38 was FIX for tool and test reasons only, not merged. I merged main 15f5db83 first (docs/decisions.md: both
blocks, main's first; main now sets a 30 s default test timeout). This part gates merging merge15 into main, so it is
pushed alone; part 2 (the rest of 4e) follows.

1. **b4213652, the fixes.**
   - *(a)* `cutBaitBar` reads, in order: "off cell fired", "unequal n", "not fired" (no episode with the rule on), then
     "met" or "not met". Each case has a test. The mono_draw V target now prints "on ≤ off".
   - *(b)* A test builds a bot through `utilityWithRules` and reads the brain's tier row: `first-cut-bait` gives
     `cutBait` at V and VII, not at IV; `first-cut-off` gives `cutHints` and `cutHold` false.
   - *(c)* Tests of the `cutBaitEnd` labels, of the brain's `cutTally` on decisions, and of a played job's
     `summary.cutBait` (deck-7 baseline, tier V, mono_draw, rule on: episodes above 0, at least one drawn, the endings
     adding up; none with the rule off).
   - *(d)* A fourth ending, `cut` (cut short): an urgent, siege, all-in or age-uncertain decision that closes the rule
     while an episode runs. The summary also carries `open` (running at the match's end). 4.8's table and sentence
     are corrected: push 38 said the gap was open episodes, but none were open; it was the cut-short ones.
   - *(e)* `refFormatOf` returns null for a level the reference lacks, `rowsJobs` builds no live arm for it, and the
     row prints "live (no such level)". Tested on `wp.shogun.l01` (w1.shogun) through `rowsJobs`.
   - *(f)* `cutHints === false`; `floorCounterPlan` reads ready Draw troops as plain under `first-cut-off` (the
     optional strip); the brain's doc comment names `cutBaitEnd`. The decisions entry corrects push 38's "the AI changes
     need `drawOn(book)`". X6 and X10 (optional) are not built.
2. **71f746da, decisions**: push 39 part 1's entry. Then this report.

**Mutations, each run against both rule test files** (`firstCutRules.test.ts`, `shogunCutBaitRows.test.ts`):

| Mutation | Red |
|---|---|
| W-a: `first-cut-bait` removed from `parseRules`' tierOff list | 2 (the end-to-end rule test, the played match) |
| W-b: `first-cut-off` removed from that list | 1 (the end-to-end rule test) |
| U-a: `cutBaitEnd` reports drawn as wait | 3 (labels, the brain's tally, the played match) |
| U-b: the ending count in `cutBaitTrains` removed | 2 (the brain's tally, the played match) |
| U-c: the episode count removed | 2 (the same) |
| U-d: `playJob` drops `summary.cutBait` | 1 (the played match) |
| the `cut` ending's count removed | 1 (the brain's tally) |
| the bar's "not fired" / "off cell fired" / "unequal n" branch removed | 1 each |
| `refFormatOf` falls back to a format / the live arm not skipped | 2 / 1 |

**"Not fired" shown** (`sim-cli cutbait`, 20 matches a cell, the change reverted after each run): with
`CUT_BAIT_ROW_DECK = 5`, all 8 cells read "bar not fired" at on − off 0.0; with `first-cut-bait` removed from the
tierOff list, all 8 read "bar not fired".

**The firing rows again** (200 a cell, the committed code): every win rate is as in push 38 (the tally changes no
decision). The endings now add up to the episodes in every cell; cut short is 3-30 a cell and open 0. For example
mono_draw at V: 1,330 episodes = 1,018 drawn + 0 none ready + 282 waits + 30 cut short. The bar still reads
"not met" in 4 of 8 cells (reported until A2.7).

**War Path rows on w1.shogun:** `sigrows` on `wp.shogun.l01` and `wp.shogun.l06`, 6 seeds: 0 of 48 matches crashed;
both rows read "live (no such level)".

**Parity on this part's final tip, against current main 15f5db83:** 100 of 100 non-Samurai matches identical: 84 Short
and Standard (live, d1, d2, d3, m2, m3; 7 seeds; AI bots at tiers V and VII) and 16 Full War, with Paratroopers (the
baseline Modern field; live and d2) and Warp Strike (the merged Warden against Ledger; m2 and m3). It compares the
ticks, the winner, the command count, a hash of the command stream and the final sim hash. The pins, goldens 01-18 and
`sig3c-first-cut` are unchanged, and SIM_VERSION is 10.0.0.

**Checks:** `npx tsc` on both configs clean, `npx eslint .` clean, `npx vitest run tools/test` without
`--testTimeout` (48 files, 603 tests), vitest on src/ai, src/content and src/sim (146 files, 2,374 tests), the full
vitest (620 files passed, 1 skipped; 11,950 tests passed, 3 skipped), `npm run build` (exit 0), and the e2e determinism
spec in Chromium (passed).

## Push 39, part 2 (4e's second pass, and part 1's nits)

Part 1 (5e188f31) passed and is merged. I merged main twice: e9f7f2d0 (a fast-forward) and, after the code commit,
d9949cad and fb3e6d20 (render, UI and string changes only; both Samurai and merged matrices stay current). All behind
`SHOGUN_LIVE`; the 7 non-Samurai pins do not move.

1. **b1b13e8f, the code.** Every number is on the drop 2 build with the age, the matrix regenerated after the last
   change. A scratch tool that recomputes only one card's pairs reproduced the full regeneration byte for byte, so each
   version below was measured on its own matrix; the committed file is the full regeneration.
   - **Nits 9-11.** `endCutBait` and its doc block sit above `cutBaitTrains`' block; the `cutBaitRows.ts` header says
     deck 5 holds the Stirrup Spear and deck 7 adds the Bamboo Bearer and the Horo Rider. Nit 10: the strip stays and
     has a test. With three ready Foot Samurai the counter floor picks the Rice Steward over the Stirrup Spear; under
     `first-cut-off` it picks the Spear. Removing the strip turns it red.
   - **The Teppo Gunner: 250 HP (was 280); 55 per 2.0 s and range 200 kept.** Its template fails the lane gate. Lane
     rows on w1.shogun (80 matches; 240 where marked):

     | Teppo Gunner | Mono Heavy vs tier VII (≤ 35%) | Mono Anti-heavy vs mono Heavy (≥ 70%) |
     |---|---|---|
     | as drafted: 180 HP, 40 per 2.6 s, range 230 | 15.0% | **0.0%** |
     | the template: 181 HP, 35 per 2.0 s, range 230 | 11.3% | **0.0%** |
     | 200 HP, 44 per 2.0 s, range 200 | **93.8%** | 86.3% |
     | 220 HP, 44 per 2.0 s, range 200 | **80.0%** | 88.8% |
     | 240 HP, 55 per 2.0 s (240) | **46.3%** | 88.3% |
     | **250 HP, 55 per 2.0 s (240)** | **26.3%** | **87.9%** |
     | 280 HP, 55 per 2.0 s, push 38 (240) | 7.1% | 83.3% |

     A weak Teppo loses the lane outright. A middling one fails the other row: the matrix rates it well against the
     Stirrup Spear, so the tier VII bot trains it against mono Heavy and loses (at 200 HP: 970 Teppos and 1,000 Foot
     Samurai in 80 matches, 75 lost). 250 HP is the lowest tried that passes both, and a breakpoint of base hits (five
     of the Spear's 62, ten of the Foot Samurai's 27). Question 1 asks whether that stands in for the template.
   - **G4: the Banner Taker at cleave 3, 72 per 1.9 s, 1,500 HP** (was cleave 2, 78 per 1.8 s, 1,550). Stirrup Spear ×
     Banner Taker 0.934 → **0.911**; Lineage Reciter × Banner Taker **0.908** (0.919 at part 1's tip; the 0.921 was an
     older matrix); Castle Lord × Banner Taker 0.789, kept apart; Stirrup Spear × Lineage Reciter 0.913 → 0.918. His
     named counters still win: Teppo Gunner 95.9, Naginata Sweeper 63.8, Lineage Reciter 63.5. The card text says
     "hits three". Cleave 3 at 1,550 HP dropped the Naginata to 57; at 1,350 HP Stirrup × Lineage went to 0.921.
   - **G4's last pair is not in the ruling:** Foot Samurai × Bamboo Bearer, **0.944** (0.947 before). Question 2.
   - **Pins:** sh2 070ecbec → e6f8a39a, sh3 e0d234fc → e7b8abba, for the Teppo's and the Banner Taker's numbers. A new
     test pins the Banner Taker. The Samurai matrix is shogun-sig2-79f59a21.
2. **The Rice Steward against the Pot Lobber: not changed, brought back with the numbers (question 3).** `front` reads
   30.5% at 20 seeds (30.4% at the gate's 5; corrected in push 40) and the matrix 31.7. Every fix I found reaches the matrix bar by changing how many pots fell a porter (four at
   120 HP), and each breaks a row elsewhere. None lifts `front` above 33%:

   | Change | Lobber vs Steward (matrix) | `front` | What else moves |
   |---|---|---|---|
   | Rice Porter 100 HP | 79.3 | 31.4% | the Steward loses his bait role: vs Foot Samurai 65.9 → 35.4, Pike Pair 62.6 → 20.7, Far Shot 49.0 → 24.5 |
   | Pot Lobber 40 per 2.2 s | 86.5 | 32.8% | the Whistle Archer's named-counter cell on the Lobber 73.0 → 60.5; the Lobber beats the Banner Taker (66.7) |
   | Pot Lobber 38, Rice Porter 114 HP | 85.7 | 32.5% | the Pike Pair's Pot Lobber row fails (62.7 → 57.7); Stirrup × Banner back to 0.924 |

3. **G7, the per-option power rows: measured, nothing changed (question 4).** w1.shogun, tier V Balanced, L7,
   mirrored; 2,000 matches unless marked. Bars: each option within ±3 of the slot's starter, the options within ±5.
   - **War Fan: +28.4 [24.4, 32.4]** (400). Its value per gold is 1.20, the bottom of A2.9.6's band. The ladder levers
     at 2,000 matches: 125 gold, 50 s, 4 targets and 90 damage +8.2 [6.4, 10.0]; 150 gold with the same +5.9 [4.4, 7.4].
   - **Reed Beds (the starter, reported):** an empty Field slot scores +0.7 [-0.2, 1.7] against it. To the bot it is
     worth about nothing, so any option that does work clears it by far.
   - **Morning Fog:** in its setup (the 4-turret Hold opponent) -0.4 [-0.6, -0.1], with the control already at 99.3%;
     on the baseline +0.6 [-0.3, 1.6], cast 110 times in 2,000 matches.
   - Reported (400): First Arrows +6.5; Home: Flooded Paddies +11.9, Pikes Down -0.5, Big Drum +3.9. For scale,
     Medieval's on the same build: Royal Decree +0.7, Longbow Volley -6.8, Caltrops +7.5, Boiling Oil +3.1, Great
     Bell -1.9.
4. **08655c3a, decisions**: push 39 part 2's entry, with every sweep. Then this report.

**Part 3, on the final tip** (3f70abb7 plus decisions):
- **Parity against main fb3e6d20:** 100 of 100 non-Samurai matches identical (84 Short and Standard; 16 Full War with
  Paratroopers and Warp Strike), the same batch as part 1's.
- **Pins:** the 7 non-Samurai pins, goldens 01-18 and `sig3c-first-cut` unchanged; SIM_VERSION 10.0.0.
- **Mutations:** W-a 2 red, W-b 1, U-a 3, U-b 2, U-c 2, U-d 1; the cut ending, the three bar branches and the two
  reference-arm mutations still red as in part 1. The deck-5 run and the rule-removed run (20 a cell) read "bar not
  fired" in all 8 cells.
- **Checks:** both tsc configs clean, `npx eslint .` clean; vitest on src/ai, src/content, src/sim, tools/test,
  src/render and src/ui without `--testTimeout` (355 files, 5,560 tests); the full vitest before the last merge (629
  files passed, 1 skipped; 12,068 tests passed, 3 skipped); `npm run build` exit 0; the e2e determinism spec passed
  (Chromium through `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`: this session lacks the pinned headless shell).

## Push 40 (the rulings on push 39 part 2 that need no A2.7)

Part 2 passed and is merged with A2.7. I merged main-ipy06f first (479775e7, a fast-forward: A2.7, SIM_VERSION 10.1.0,
the Samurai builds re-pinned at the merge to 7c714c7a and dcb51c1a), and again after the code commit (9293499e: A2.7's
probe tools now typecheck, and a faster research index with the same matches).

1. **46ec4c0e, the code.**
   - **Ruling 3:** the Rice Steward names the War Kite, the Far Shot and the Banner Taker; the Pot Lobber is dropped.
     The "weak" string names the three cards only ("The War Kite, the Far Shot and the Banner Taker."). Item15 4.1's
     row, 4.6's Summon row, the A18.17.18 roster in 'DESIGN text to add' and the no-dominant-plan line ("mono summons to fire and long arcs") follow.
   - **Ruling 1:** item15 1.2's Teppo row restates the template as the line of starter ranged Anti-heavies at P 1.57
     (about 212-232 HP, 26-34 damage per second), with the 248/249 HP breakpoint (four L7 Spear hits deal 32,240
     centi-HP) and the 262 HP rule for the level-up lane row after A2.7.
   - **Pins:** named counters are presentation (`PRESENTATION_KEYS` in `src/content/util.ts`), so the content hash
     does not cover them: sh2 stays 7c714c7a and sh3 dcb51c1a. A new test pins the Steward's list and the unchanged
     hash.
2. **b8e57df3, decisions:** findings 1-3. The question mapping (decisions 1-3 = report 2-4; the report's 1-4 from now
   on), the 30.5% label (also corrected in push 39 part 2's section above), and the Teppo's breakpoint.

**Checks on the final tip:**
- **Parity against main 9293499e:** 100 of 100 non-Samurai matches identical (84 Short and Standard; 16 Full War with
  Paratroopers and Warp Strike). The AI reads named counters only from the content it plays.
- **Pins:** the 7 non-Samurai pins hold at their A2.7 values, goldens 01-18 and `sig3c-first-cut` pass, and
  SIM_VERSION is main's 10.1.0 (A2.7), unchanged by this push.
- **Checks:** both tsc configs clean (on 479775e7 the node config had 4 errors in A2.7's `tools/retarget*.ts`; main's
  9293499e fixes them), `npx eslint .` clean, vitest on src/ai, src/content, src/sim and tools/test without
  `--testTimeout` (198 files, 3,028 tests), and src/content, src/core and src/sim again after the last merge (116
  files, 1,982 tests).
- **Not rerun:** the Samurai matrix is stale under A2.7 (`--check`: file 79f59a21, inputs 04b11c2a). Regenerating it
  with the re-duel proof is the first A2.7 item, next.

## Push 41 (push 40's FIX, and A2.7's list items 1-6)

Push 40 came back FIX on one copy item. When the usage limit stopped the session, A2.7's items 1, 2 and 5 were already
built; I pushed them first (81bfe53b, 18c6e81e), as the orchestrator asked, then merged main-ipy06f (a7cbcc1e;
decisions with main's block first) and built push 41 on top. **So this push is not copy-only:** it also touches
`src/content/raw/shogun/table.ts`, both item 15 matrices and tools. The parity batch is rerun below.

1. **4e13bfed, push 40's findings.**
   - Finding 1: the Steward's Weak line is the review's string, "Fire pots and long bows over the porters, and a sweep
     they only make wider: the War Kite, the Far Shot and the Banner Taker."
   - Findings 2 and 4: item15 4.6's Summon row and 4.1's Steward note, as given. Finding 7: 1.2 adds "262 HP does not
     cover War Cry: that would take 286".
   - Finding 5: sh2 is pinned once; the pin comment says push 40's Steward counters left the hashes.
   - Findings 3 and 6: push 40's section and READY line name the A18.17.18 roster; "What remains" is current.
2. **81bfe53b, A2.7 items 1-2.**
   - Both matrices regenerated on SIM_VERSION 10.1.0. `tools/retargetReduel.ts <old-dir> --item15` re-duels every
     moved pair with `battle.reachRetarget` on and off: merged 180 of 180 both ways (sample 132 of 132), Samurai 206
     of 206 (166 of 166).
   - `exploits --lane-level-up` (off by default) adds mono Anti-heavy against a mono Heavy one card level up, with a
     test. w1.shogun, 240 a row: mono Heavy vs VII **26.3%**, mono Anti-heavy **83.3%**, one level up **92.5%**. The
     262 HP rule does not fire. Outside item 15: the level-up row fails in **w1.gunpowder, 13.8%** (equal level
     75.4%); the other ages pass (73.8-100%).
3. **A2.7 item 3, the G7 diagnostics** (tier V, 2,000 matches each; the empty-slot rows used a scratch change, not
   committed):

   | Row | Delta |
   |---|---|
   | War Fan vs Reed Beds | +30.3 [28.7, 32.0] |
   | War Fan vs Reed Beds, `draw.off` | +34.3 [32.7, 35.8] |
   | Empty Field slot vs Reed Beds | **+0.2 [-0.8, 1.1]** |
   | Empty slot vs Knights' Charge (w1.medieval) | -24.1 [-25.9, -22.3] |
   | Empty slot vs Paratroopers (w1.modern) | -29.0 [-30.7, -27.3] |

   **Reed Beds, as ruled:** the cast rule first, then the landing point. Neither helps:
   - The bot casts it 1,831 times in 2,000 matches (Paratroopers 7,021): one Foot Samurai is worth 120 with soft targets and 60 without, against 150 gold: a return of 0.8 or 0.4, under tier V's bar of 1.2. Forcing every cast makes it worse: the empty slot wins by +14.3.
   - Landing 0 or 300 lu beyond the front (150 today): +1.6 and +1.4 with the bot's rule, +12.3 and +19.9 forced.
   - Price and count, for ready Foot Samurai at a 60 s reload, each break the lane gate again (mono Heavy vs VII / Anti-heavy / level up). The card, the landing state and the reload were not tried:

     | Reed Beds | Empty slot vs it | Lane rows |
     |---|---|---|
     | today: 1 samurai, 150 | +0.2 | 26.3% / 83.3% / 92.5% |
     | 2 samurai, 150 | -14.2 [-16.0, -12.3] | **78.8% / 11.3% / 0.0%** |
     | 1 samurai, 75 | -5.8 | **83.1% / 47.9% / 52.9%** |
     | 1 samurai, 100 | -0.2 | **77.3% / 60.0% / 48.8%** |

   Nothing changed (question 1).
4. **18c6e81e, A2.7 item 5, the Bamboo Bearer: 360 HP, 16 per 1.0 s** (was 265 and 22; cost 50, reach 18). G4 Foot
   Samurai × Bamboo Bearer 0.944 → **0.762**; no Samurai pair is above 0.92 (the highest: Stirrup Spear × Lineage Reciter 0.917; the Wall Miners are not judged). Its rows against today's Bearer (200
   matches): cover_ball 10.8% (4.3%; ≤ 45%), its Final Bell share 15% (6%; ≤ 19%), formation_ball 25.3% (25.5%),
   draw_hold 5.8% (2.5%; ≤ 8.0%), mono_draw 29.5% (29.5%), the bait check passes with a gain of +12.5 (+8.5). sh2
   → 7dd9021b, sh3 → cf133821 (the Bearer's numbers only).
5. **A2.7 item 6:** G2 58 of 59 (the Steward's rows and the Bearer's, with G6's cut, pass; Castle Lord ← Gate Mallet
   fails), G3 19 of 20 (the Pike Pair). Item 4 (lane rows again) stands as item 2, since item 3 changed nothing.
6. **78118ee3, decisions**, then this report.

**Checks on the final tip:**
- **Parity against main a7cbcc1e:** 96 of 100 identical. The 4 that differ are merged-build Full War matches (drops 2 and 3, behind `MERGE15_LIVE`), where the bot's Gunpowder and Industrial counter picks read the regenerated matrix. With main's
  merged matrix copied in, **100 of 100** are identical, so the live, drop and Samurai-free builds do not move.
- The 7 non-Samurai pins, goldens and SIM_VERSION 10.1.0 unchanged; both tsc configs and `npx eslint .` clean;
  vitest on src/ai, src/content, src/sim and tools/test (198 files, 3,030 tests) after item 5, and the copy, strings,
  content and tools tests after push 41 (95 files, 1,743 passed, 1 skipped).

## Push 42 (A2.7's list items 7 and 8, measured)

No code change; measured on push 41's tip. Numbers in the decisions entry.

- **The bait train's firing bar fails after A2.7** in three of eight cells: mono_draw at tier V 40.0% → 82.5%,
  random_spam at V +8.5 and at VII +6.5 points. The other five hold. `first-cut-bait` stays off.
- **The strength rows** (40 a cell): with the hints the mean reads 35/56/82/91/89% by tier 2-10, without them
  35/57/86/91/92%; with the hints tier 10 falls under tier 8. Noise-sized, the same direction as push 38.
- **The snare family:** Flooded Paddies +10.7 [8.6, 12.7] over the Powder Pots, and the live Caltrops +7.9 [5.9,
  9.9] over the Arrow Storm, at 2,000 matches. Both fail G7's ±3.

## Push 43 (the rulings on push 42)

Main-ipy06f merged first. Push 41's verdict is not in the feedback file yet.

1. **01934d93, the bait train deleted** (ruling 1): the rule, its tier flag and rule name, `UnitCard.common`, the
   `cutbait` command and its rows, tests and tallies. The hints, the VII+ Hold, `first-cut-off` and the scripted bait
   check stay. **Bar:** 100 non-Samurai matches and 24 Samurai matches (12 with deck-7 plans and the Bamboo Bearer)
   identical before and after; the nine pins unchanged; no `cutBait`, `cutTally` or `first-cut-bait` left in `src` or
   `tools`. The bait check's gain bar is judged now: +12.5 with the cut against +8.3 without, **pass**.
2. **Flooded Paddies: commit 2 not made.** The first run, an empty Home slot against the Powder Pots, reads **+10.7
   [8.7, 12.6]**, above the −5 stop line. So the Powder Pots are the problem, as Reed Beds is in the Field. At 100
   gold Flooded Paddies read +3.3 [1.3, 5.3] (the run was queued before the check finished). The price stays 75.
3. **Reported only, the hint's double count** (400 a row, proxy win rate against the bot): ×1.5 today against ×1.0:
   mono_draw 42.0% → 13.8% at V and 30.6% → 7.3% at VII; random_spam 19.4% → 6.5% and 17.4% → 9.5%; draw_hold
   unchanged (3.0/3.1%, 4.9/5.4%).
4. **74c0b2b4, decisions.**

**Checks:** both tsc configs and `npx eslint .` clean; vitest on src/ai and tools/test (87 files, 1,082 tests),
src/sim and shogun.test (908 tests). The parity for this push is before-and-after on the branch, as the ruling asks;
push 41 has the batch against main.

## Push 44 (push 41's verdict, text only)

Main-ipy06f merged first (7d28350c; decisions with main's block first). 71267498 touches only decisions.md, item15, this
report and the new request file; push 41's old entry is unchanged.

- Finding 1: Reed Beds' levers are stated for what ran (ready Foot Samurai at a 60 s reload), in push 41's item 3 and
  question 1. Finding 2: G4's highest pair is Stirrup Spear × Lineage Reciter 0.917; the Wall Miners are not judged.
  Finding 3: the bot values Reed Beds at 120 or 60, a return of 0.8 or 0.4. Finding 6: the moved merged matches came
  through Gunpowder and Industrial counter picks. All four are also in the new decisions entry.
- Finding 4: "What remains" is current. Finding 5: item15 1.2 says push 41 read 92.5%, so the Teppo stays at 250.
- Ruling 2: question 2 of push 41 says drop 2 (13.8%; the live game 94.2%), and the Grenadier request is filed.

## Push 45 (the Crab Mech field, the hint at ×1.0, Reed Beds as a rally)

Built on push 44 without waiting for its review. The Powder Pots and Flooded Paddies are untouched.

1. **The drop-3 field list** carries `crab_mech: ['attacks.0.cleave']`.
2. **7e2feaa6, the hint at ×1.0:** the factor, its constant and the sample flag are removed. mono_draw against the
   bot falls from 42.0% to 13.8% at tier V (30.6% to 7.3% at VII), random_spam from 19.4% to 6.5% (17.4% to 9.5%),
   draw_hold unchanged. The VII+ Hold's row reads 22.9% at VII; the bait check and its gain bar pass.
3. **baa8fc41, Reed Beds as a rally** (75 gold, 30 s, the 8 frontmost troops +35% damage, +25% attack speed, +20%
   pace for 15 s), the War Fan at 125 gold, First Arrows at 80. Its look: green reeds burst up around each troop and a
   reed mark stays for the 15 s (`fx.reed_burst`, `fx.reed_mark`), not Royal Decree's gold glow; checked in the
   effects gallery at both sizes, not yet in a battle capture. The AI's Draw drop value and the `cutHints` flag are
   deleted; Lady Angler's ambush takes the rally and needs a front troop in contact. sh2 → 76d09d63, sh3 → 17cec779.
4. **Bars, all passing:** lane rows 2.5/85.0/81.7% and 2.9/89.2/78.3% on two seed blocks; Reed Beds **+18.3** over
   an empty slot (bar +15); War Fan **−1.6 [−3.6, +0.5]** and First Arrows **−0.5 [−2.7, +1.6]** against it (±3);
   G5 at 400 a row: cover 1.3%, formation 18.8%, draw_hold 0.5%, mono_draw 4.5%, mono_momentum 2.0%, raider_rush 0.3%.
5. **Reported:** Lady Angler's L10 fell to 13.1% (stand-in) and 9.4% (starter deck), under the Boss band's margin;
   First Arrows at 80 is 32% of the Infantry, over the 30% lane cap (as ruled). Left for the War Path pass.

**Checks:** 100 non-Samurai matches identical against push 44's tip; both tsc configs and `npx eslint .` clean;
vitest on src/ai, src/content, src/visuals, src/render, tools/test and the copy and strings tests (261 files, 7,650
passed, 1 skipped); `counters.ts --shogun --signatures 2 --check` current.

## Push 46 (the verdict on pushes 42 and 43)

1. **2850159f, the merge of main-ipy06f** (finding 6): decisions with main's block first; the merged matrix is main's;
   the Samurai matrix regenerated (shogun-sig2-d70dee81, `--check` current); main's pins with sh2 3ce5751f and sh3
   d8fbb6ad. G4's top six: 0.917, 0.913, 0.912, 0.907, 0.901, 0.857 (all under 0.92; the Wall Miners' pairs are not
   judged).
2. **5f8fc6cf:**
   - Finding 1: the three tests are back in `tools/test/shogunRows.test.ts` and pass.
   - Finding 2: `docs/requests/shogun-bait-loss-tip.md`.
   - Finding 3: "judged since push 43" in `tools/exploits.ts` (2), `tools/signatures/firstCut.ts` and item15 4.10.
   - Finding 5: item15 4.8's As built keeps one line for the bait train and the Hold bullets; `CutSlot.slot`, the
     unused `b` and the double blank lines go.
   - **The drops' teaching nodes in the merge** (UI-3): `mergedWarPath` keeps a lesson a drop set where the merge
     leaves the live one. Before: drop 2 merged taught `stance` on Stone L2 and nothing on Gunpowder L2 and L8; after:
     `runUp`, `firingLine`, `square`, like drop 2. A test compares drops 1 and 2 with their merged builds node by node.
3. **9a559b9e, decisions** (finding 4's hint-table note included).

**Checks:** both tsc configs and `npx eslint .` clean; vitest on src/ai, src/content and tools/test (125 files, 2,172
tests). No parity batch, as the verdict says.

## Push 47 (the Home starters)

Built on push 46 without waiting for its review. **077debad:** the four Home cards as ruled (Powder Pots 75 gold, cap 4,
1.5 s; Flooded Paddies 25 s, 350 lu for 12 s, 4 a pulse, snare 50%; Pikes Down 75, cap 3; Big Drum cap 6, 108), the
card texts, item15's tables, G7's starter bars, a pin test; sh2 68ce873c, sh3 389d370a.

**Rows (two seed blocks):** the Pots over an empty slot **+10.9 / +9.4** (bar +5); lane rows 0.0/82.5/76.7% and
0.8/82.5/83.3%; Flooded Paddies −0.7 / −2.4 and Pikes Down −1.0 / −1.9 against the Pots (±3); Big Drum −4.7 / −5.1
(reported, ±5, open as ruled); the Pots in short.shogun −1.1 (reported). G5: every win-rate row passes, but **the
cover ball's Final Bell share is 16% against 4% + 2** (push 45: 1%). Not changed (question 1). The battle capture is
not done: the capture page has no Samurai build.

**Checks:** both tsc configs clean; vitest on src/content, src/ai and the copy and strings tests (1,582 passed, 1
skipped). No parity batch: the change is Samurai content only.

## Push 48 (the verdict's next item 1, G2 Castle Lord ← Gate Mallet and G3 the Pike Pair: read, not changed)

Read on push 47's matrix (w1.shogun cells, the counter's score against the card). Both need a design choice, so
nothing is changed; the options are question 3 and 4 below.

- **The Castle Lord (350 gold)** names the Naginata Sweeper, the Teppo Gunner and the Gate Mallet. Only two Samurai
  cards clear 60 against him: the Teppo Gunner 83.0 (100 gold) and the Naginata Sweeper 67.4 (100). The Gate Mallet
  reads 34.1 in the matrix (its `overrun` scenario passes at 71.8%, but G2 reads the matrix first), the next best are
  the Stirrup Spear 58.8 (150) and the Wall Miners 50.0. His third name can fail by 4.1's rule; G2 still counts it.
- **The Pike Pair (50 gold)** fails G3 because no answer at its cost or below clears 55: its best answers are the
  Wound Doctor 100 (110 gold), the Far Shot 88.9 (75), the Castle Lord 71.2 (350), the Pot Lobber 62.7 (75) and the
  Rice Steward 62.6 (110). Every one costs more than the Pike Pair.

## Push 49 (the rulings on pushes 47 and 48)

1. **The cover ball's Final Bell share.** With each Home card put back in turn, only the Pots move the row: push 47
   16% / 15% (fail), the Pots back 1% / 1% (pass), all four back 1% / 1% (pass), the other three unchanged, the
   Pots at cap 3 11% / 10% (still fail; rerun alone after two runs overlapped in one worktree, same numbers). In a Bell match the ball holds and casts its cheap Pots on the bot's waves (5 times); the bot casts its own
   0 times, since a Home power reaches only its own half. Proposal (question 1): a tier VII counter-timing rule,
   charge a held ball after its Home power is spent. Table in the decisions entry.
2. **The capture page's `shogun=1`.** Captures at both sizes in `docs/reports/merge15-p49/` (the reed burst and mark,
   the pot rain). The troops are still stand-in capsules: the art round has not drawn the Samurai Age.
3. **The Gate Mallet passes by its Overrun scenario** (71.8%); only this row changes in any build. The Castle Lord's
   Weak line now says he cannot ride through it. G2 59 of 59.
4. **G3's price step** (25 gold for a card at the age's lowest price), in 4.1, 4.10 and the gate, with a test. The
   Pike Pair passes. Drops 1 and 2's Torch Runner and Thracian Raider also flip to pass (question 2).

**Checks:** both tsc configs and `npx eslint .` clean; vitest on tools/test, src/content, src/dev and the copy
and strings tests (101 files, 1,963 passed, 1 skipped). No parity batch: tools, a dev page, a Samurai string.

## Push 50 (the rulings on push 49)

main-ipy06f merged first; the Samurai build's hash and both matrices are unchanged by it.

1. **The Powder Pots' price.** At 75 gold everything passes except the cover ball's Final Bell share (16% / 15%).
   At 90 the Bell share is 6% / 8% (still over its bar) and the Anti-heavy lane row falls to 63.3% / 69.2%; at 100
   the lane row falls to 57.5% / 43.3%, the Pots are worth nothing over an empty slot (+0.8 / 0.0), and Flooded
   Paddies and Pikes Down sit above them (+5.8 / +5.5, +2.1 / +5.2). No price passes all; the Pots stay at 75. Table
   in the decisions entry.
2. **G3's price step** stays for every age; `docs/requests/drop1-g3-price-step.md` names the two drop 1 cards and
   their answers.

## Push 51 (the strength rows)

Measured only, on push 50's content (w1.shogun, 160 a cell, 200 pairs). Mean AI win rate by tier 2-10: 37 / 65 / 97 /
96 / 98% with the VII+ Hold, 37 / 65 / 97 / 96 / 97% without it. Tier 8 vs 6: 54.0% and 51.3%; tier 10 vs 8: 53.0% and
55.5% (bar 60%). Tier 10 is not weaker than tier 8; the Hold changes nothing measurable; the top tiers saturate against
the proxies and barely beat each other. Live Medieval's window reads the same shape (tier 8 vs 6 41.8%, 10 vs 8 56.0%).

## Push 52 (the Pots' reload, the cover ball in Short, push 49's FIX)

1. **Push 49's FIX:** the G3 test's cast; `npm run typecheck` exits 0, run last.
2. **The trace in short.shogun:** the ball casts its Home Pots once in the first 90 s and Reed Beds twice; the Pots are
   not the cause there.
3. **The reload:** at 50 s and 60 s the w1.shogun Bell share still fails (14 / 11%, 10 / 11%) and Short still fails
   (59 / 58%, 57 / 56%). No reload passes, so the Bell row is accepted as reported; the Pots stay at 75 gold, 40 s.
4. **Short's cause:** not the Pots, not Reed Beds' reload (56 / 53%), not push 45 (push 44 reads 58 / 63%), not the
   Bearer (61 / 66% with the old one). Only short.shogun fails (short.medieval 31%, short.gunpowder 32%). Not named.

**Checks:** `npm run typecheck` exit 0 after the last edit. No content changed.

## Push 53 (the VII+ Hold goes; the cover ball in Short taken apart)

1. **e0060b80, the Hold deleted:** `cutHold`, `first-cut-off`, the Hold's helpers and tests, its line in 4.8. All nine
   content pins are unchanged.
2. **The cover ball in short.shogun (55-56%), in the ruling's order:** without the Hold it reads the same (the Hold
   never fired against the ball); the bot's stance switches before its first evolve are alike in the three windows
   (7.7, 7.2, 6.4); swapping each of the ball's Samurai cards for Medieval's like card leaves every reading at 52-62%.
   At the age-ups the ball is ahead only in its **second** age: army 73% of the bot's in short.shogun against 32%
   (short.medieval) and 58% (short.gunpowder). That second age is Gunpowder after a Samurai opening.
3. No cause in the Samurai Age's cards or the bot's Samurai play, so no number is changed (question 1).

**Checks:** `npm run typecheck` exit 0; `npx eslint .` clean; vitest on src/ai, src/content, tools/test (124 files,
2,173 tests).

## Push 54 (the cover ball's control; the first War Path reading)

main-ipy06f merged first. Measured only.

1. **The control:** the cover ball in Short with Medieval, Gunpowder, Industrial and no Samurai Age wins 66.0% /
   61.9%, more than short.shogun's 55-56%; at the second age-up its army is 85% of the bot's (73% in short.shogun).
   The gain is Gunpowder's as a second age and predates the age: the row is accepted as reported.
2. **The War Path** (40 seeds a side): of the 13 shifted levels, Gunpowder L3 and L9 (both Captain Kettle) read
   34-44 points higher than on the merged drop without the age, and Gunpowder L10 12.5 higher with the starter deck:
   an old wall going away, not levels made too easy (corrected in push 55). Lady Angler's L10 reads 11.9% / 16.9%,
   the easy end of the bosses for the new-player stand-in; A18.7.2's bands are for the tier-matched bot (push 55). Gunpowder s1 and s2 gave no row (the tool reads L1-L10); not read yet. Table in the decisions entry.

## Push 55 (push 54's readings corrected; Gunpowder s1 and s2)

1. **Corrections:** A18.7.2's bands are for the tier-matched bot, so Lady Angler's 11.9 / 16.9% with the new-player
   stand-in is the easy end of the bosses, not under a band; Captain Kettle's Gunpowder L3 and L9 lose an old wall
   with the age (the region runs in order with it), they are not made too easy. Push 54's section is corrected above.
2. **`sigrows --wp-ids` takes side nodes** (they are not in the War Path's order), with a test.
3. **Gunpowder s1** (Tempest III, after L5) reads 17.5 / 19.4% and **s2** (Moss IV, after L8) 13.8 / 8.8%: 34-55
   points under their neighbours, a finding by the ruling's rule, but the same without the age (within ±7). It goes
   to the side nodes' owner.

**Checks:** `npm run typecheck` exit 0; eslint on the changed file clean; vitest tools/test (650 tests).

## Push 56 (MERGE15-SWITCH-PREP)

Branch restarted from `origin/main-ipy06f` bdd2fad4. The rehearsal and its findings are in
`docs/reports/cloud-merge15-switch-prep.md`; the steps are item15 section 6.3a. On the branch: `Decks.tsx` and
`WarPlanScreen.tsx` read a deck without a Cosmic loadout, five tests index loadouts so they hold with the switch off and
on, the decisions entry. Nothing goes live.

## Push 57 (push 56's four rulings)

**Ruling 4 concerns the live game.** The bot's power without a target can happen on the eight-age content: the cause
is not the merge, and the second cause below was found on the live content itself. The fix goes into the next
release, not the merge's. For a player the fault was invisible (the sim refuses the cast before the bot pays, and
the bot loses only that moment), but it is a real fault in the bot.

**Item 1, ruling 4: the power without a target** (918abfae).

- *Fuzz case 52* (merged content, upgrade paths; Standard, Pip at tier IV). The bot cast Volley Fire (Home, a sweep) at
  tick 8540. At 8577 the sweep killed both Corsairs on the lane in the same tick. Between those ticks the bot had chosen
  Rocket Volley (a `lane` power) from its delayed view, where two Corsairs stood, so its two-enemy guard held; the
  command landed at 8590 on an empty lane: `powerNoTarget` (`src/sim/systems/powers.ts:215`). The bot's choice is in
  `src/ai/brain.ts` `powerChoice`; it did not know its own cast was still acting.
- *Fuzz case 17* (the live eight-age content, found after the first fix moved the timing). Two Commandos at 19% of
  their HP both fell to the bot's own troops during the delay, and a Creeping Barrage (Modern, `lane`) met
  `powerNoTarget`. `src/ai/scoring.ts` counted every hittable enemy for a lane power; strikes already skip targets
  under a quarter of their HP.
- *The fix:* a lane power counts only enemies over a quarter of their HP toward its two (the strike's rule), and a lane
  power or a strike waits while an own harmful cast is still acting: its telegraph and its effect plus 1 s, read from
  the slot's reload (`sinceCastMs` in the power slot view). `src/ai/test/ownCast.test.ts` holds both on live content,
  and each test fails without its half.
- *Checked:* 260 fuzz cases on each of live, live with upgrade paths, merged, and merged with upgrade paths: 1,040
  matches, 0 rejected (before the fix, case 52 on merged and case 17 on live). The AI, sim, content, meta, app,
  render, tutorial and tools tests: three live pins move, moved with the old values kept in comments
  (`signatures.live` w2.stone, `signatures3.identity` drop 2 w1.gunpowder) and the leaderboard: `BOARD_RULES_VERSION`
  3 → 4 with a new pin (runs 2 and 4 move).

**Item 2, ruling 1: save numbers** (3e431f26). The four planned steps (founder, merge, Samurai, Conquest fold) are
now factories of their number (`founderVersion(v)`, `merge15Step(v)`, `shogunStep(v)`, `conquestFoldStep(v)`); no step
or test spells 19 any more. `src/save/migrations/planned.ts` holds the expected order (founder, merge, Samurai, as
ruled; the Conquest fold was not in the ruling's list and goes last until someone places it) and gives:
`registeredStep` (the chain's entry, found by its summary), `nextStep` (the step at the chain's next place: what the
migration tests use), `plannedStep`/`plannedVersion` (after the live chain and the unregistered steps before it in the
order: what the Samurai preview uses) and `chainWithPlanned`. Registering is one line in `index.ts`; a change of order
moves only `PLANNED_ORDER`. Meta's own `SAVE_VERSION` copy stays (layering) and `saveSchema.test.ts` still holds the
two equal. The merge test's v18 fixture keeps its own `v` (a frozen file). Save, preview and dev tests: 33 files, 503
tests green; typecheck 0. Section 6.3a step 3 now says "append `merge15Step(n)`".

**Item 3, ruling 2: the note and the card** (59cd6da7).

- *The note:* the merge's step freezes the Cosmic starter loadout (`COSMIC_STARTER_LOADOUT`: the four starter troops,
  two turrets, Starfall and Comet Run, the Void Rampart). A Cosmic loadout holding nothing beyond those cards, each in
  its own kind of slot and in any order, was never built by the player and leaves no `legacyCosmic`: that covers new
  saves, untouched ones and the older three-troop starter. One card the player chose makes it theirs. A test holds the
  frozen loadout equal to the content's starter. The frozen post-merge fixture loses its second note (that preset is
  the starter).
- *The card:* the Army's Future tab, in a merged build only, for the deck that carries a note. One card above the band:
  a small fan of the Cosmic troops, "Your Cosmic deck" with the approved body text, **Use** (primary) and **Keep mine**.
  Use swaps the note's cards in (meta `useLegacyCosmic`: each slot the note fills takes its card, the Future's own
  fill the rest, never twice; cards not owned or not Future cards are skipped; the Fort only while the slot is open),
  and they land with the auto-fill motion; Keep mine keeps the deck. Either clears the note, and Undo puts the deck and
  the note back. No badge anywhere else. On short phones (height up to 400 px) the fan goes and the title runs into
  the body over two lines. Screens: `docs/reports/merge15-p57/` (568 x 320, 844 x 390, after Use, 1280 x 720).
- *The plumbing:* `legacyCosmic` is an optional field of the save schema and the `SaveDoc` contract now (additive, no
  version change: the step writes it); `Meta.cosmicDeck` and the UI service of the same name carry the choice. The
  merge preview (`?dev=1&merge=1`) writes the step's notes once on its first load, so the card can be tried there;
  checked in the browser on R9's maxed save: the card shows at the three sizes, Use swaps all seven troops, Undo brings
  the card back, Keep mine clears it for good (gone after a reload).
- *Tests:* meta (Use, Keep mine, no note), the step (starter, older starter, a built loadout, another power). UI, app,
  meta, save and integrity tests: 265 files green.

**Item 4, ruling 3: Last Base Standing on seven ages** (4ed01459). The windows were already made from the age list
(`untimedFormats`: a seven-age window only where it fits), so the merged content has `last` alone, with the same
schedule, end time and the Long War's XP thresholds. What read wrong was the family: `formatKind('last.bronze')` fell
back to `window` where the key is absent. It now reads any `last.*` key as `untimed` (so `rewardFormat` pays Last Base
Standing's row even for an old setting or replay that names the Bronze window). No string names the Bronze window:
Home and the Play menu read the window's length, and on the merged preview the plate says "Last Base Standing · 7 ages
· no clock" with its +48 trophies. Both `lastBase` tests read the windows there are (the Bronze one only with eight
ages) and each adds a merged-content case (one window from Stone, the schedule, the family of a Bronze key). Content
and format tests: 38 files green.

**Item 5: the way-back step, prepared** (765cb17b). `unmerge15Step(v)` in `src/save/merge15/unstep.ts`, not
registered. A fix-forward build appends it after the merge's step (6.3a step 8 now says so). Per preset the Future
loadout gives back every ex-Cosmic card the merge put into it; since the merge only filled empty slots, the Future is
then exactly as before. The Cosmic loadout returns from the note where there is one, else it is rebuilt from the
given-back cards, then the owned Cosmic starters (the Void Rampart where the Fort slot is open). The note goes. A
Cosmic scene or base skin the merge moved onto the Future goes back; one the merge dropped stays owned. The Cosmic ids
are frozen and a test holds them equal to the eight-age content.

Checked on R9's seven saves (made by R9's own code, there and back through the merge): all valid at the eight-age
schema, the collection, currencies, skins, owned cosmetics, War Path and pending capsules unchanged, every Future
loadout exactly as before, every Cosmic loadout with the same cards as before except one: the "Future only" save's
preset A had an empty Cosmic loadout and comes back with the owned starters (a playable deck). The Cosmic scene and
base skin of the "Cosmic extras" save are back on the Cosmic Age. Tests: five (ids, the round trip on the frozen
fixture, equips, a rebuild without a note, idempotence).

**Item 6: the Long War without the merge.** The same row (balance mirror, 200 matches, seed 1, tier V, level 7) on a
tree with drops 1 and 2 on and the merge off (`effad0e1`, its live matrix regenerated) and on the switched tree
(`430d838f`), both with item 1's AI fix: **the two reports are identical** line for line but for the run time. Median
length 14:04 (bar 15:00 ± 45 s), 56.5% between 12:00 and 17:00 (bar 80%), Final Bell 2.0%, stays 1:11, 1:54, 2:16,
2:21, 2:21, 2:20, power share of gold 14.5%, of enemy value killed 17.3% (bar 5-12%). The reason: the Long War is
Stone to Future in both builds, and the mirror's baseline decks play the Future's own cards, whose rows the merge
leaves as they are. **So the length, the stays and the power share are not the merge's**: they go to BALANCE-WINDOW-1's
list (they were already off at drop 2's switch-on, and push 56's pre-fix reading was the same). No number proposed.

**Item 7: the (b) tests hold with the switch off and on** (fb669d02, ec5bafad, 63485b51, 4a1cc45e, cf69d761).
Method: a switched tree made from the branch (drops 1 and 2 on, `MERGE15_LIVE`, the merge's step registered, meta's and
the contract fake's save version, the schema's optional Cosmic loadout, a frozen v19 fixture, the regenerated matrices)
and a drops-only tree to tell drop 2's own pins apart; each fix run in both trees.

- *Landed inert now, so the day is shorter:* `content/index.ts` merges the live tables when the switch is on,
  `buildTables` merges every merged build, the `SaveDoc` contract types the Cosmic loadout optional, and the
  all-released fixture follows the live merge. All are no-ops while the switch is off (the full suite is green).
- *The eight-age content by name:* `ContentBuild.unmerged` and `unmergedContent()` (the Mint content has an `unmerged`
  option too), compiled with drop 2's unmerged matrix once the merge is live. Tests that need eight ages read it: the A5
  and A17 tables (cards, forts, meta, ranks, scenes, base skins, the compile bundle), the meta rules (the helpers' `C`),
  the visuals against the content, the UI screens that walk the ages, the Mint tests (the Mint package maps the Cosmic
  Mint), the drop-3 fixture's base, the exploit, fort and proxy tools.
- *State-aware where the test is about the switch itself:* merge15's "switch off" group, the drop order, the matrix
  registry and names, the copy-lint pair the merge fixes, the fold notice and v1 load (the live version), three e2e
  specs (the last age).
- *The save tests:* `currentFixture()` reads the fixture of the live version; the tests of the v11-v18 steps and of the
  planned steps migrate through `chainBefore('merge15')` (the live chain up to the merge's step).
- *Counts:* switched tree 314 failures in 91 files before, **36 in 17 files after**, all pins: the content hashes, the
  live match recordings, the board pin, the founder season digest (it holds the save version) and drop 2's own pins.
  Switch off: full vitest 12,503 passed, 0 failed. The three e2e specs: 6 of 6 each way.
- *A tools typecheck miss* (5f4a6c1d): `tools/economy.ts` indexed the now optional Cosmic loadout; `npm run
  typecheck` and `npm run lint` are 0 at the end (the intermediate commits fb669d02 to cf69d761 fail the tools
  typecheck on that one line).
- *6.3a* now lists what is left for the day: the switch (one line), the save (five lines and a fixture), the matrices,
  the pins.

## Push 58 (push 57's five follow-ups, all before the switch-on day)

main-ipy06f 872fa394 merged first (with the orchestrator's `sinceCastMs` fix). Each item run on the branch and on a
switched tree rebuilt from it; only the touched tests, typecheck and lint.

1. **The save step tied to the switch** (0fa632e2, T1). `tests/integrity/merge15Switch.test.ts`: the merge's step is in
   the live chain exactly when `MERGE15_LIVE` is on, meta's save version equals the chain's, and the live content has
   the Cosmic Age exactly while the switch is off. Registered with the switch off, or the switch on without it, it
   fails. 6.3a step 2 names it.
2. **The meta rules on the live game** (33850e11, T2). The helpers' `C` is the live content again; `C8`, `M8` and
   `eightAges` name the eight-age content for the five files whose numbers are the A17 tables (the fort unlock, the
   starter plan, the Gate 3 unlocks, the War Path's eight regions, the Long War's Legendaries) and for the merge's own
   baseline. `saveSchema.test.ts` reads the live content, so a new save the schema refuses fails it. On the switched
   tree this found one rule: the scripted tutorial ends in the Future, which is the last age on seven ages, so it
   counted as reaching the last age (the stat that opens the last age's troop skin). `rewards.ts` now leaves the
   tutorial out; nothing changes with eight ages. The Long War's count of the last age follows the live ages in its
   test. Meta on the switched tree: only the pins fail (the founder season digest, the level step's drop-2 pins).
3. **A broken note never costs a profile** (548715d1, S1). `legacyCosmic` falls back to no note when it is not a
   loadout (`null`, `{units: []}`, a string, a number, a half loadout: a v18 save with one now loads). The merge's step
   writes its note from the Cosmic loadout it folds and replaces one already there, or drops it when none is due; a
   re-run (no Cosmic loadout left) keeps its own note. Tested both ways.
4. **Two thin tests** (2ed87067, T3, T4). `ownCast.test.ts` has Sharpshooter (the Gunpowder Field strike) on
   Cuirassiers: fired when the Home power was cast long ago, held while the own Volley Fire acts; it fails with the
   strike half removed. `tester.test.ts:154` asks each age's loadout for a fort id, so a missing loadout fails.
5. **The merge's tables out of the boot chunk: not done** (f79c705e, BP-3). The switch is now in its own small file
   (`raw/merge15/live.ts`, re-exported), so the day edits one line there. It did not move the tables: the build keeps
   `raw/merge15` in the content chunk (the string check still finds it there). I tried `/* @__PURE__ */` on its two
   top-level computations and a side-effect-free rule for the folder in the build config: neither dropped it, so both
   are out again. The rest means making the module's many top-level tables lazy, more than an hour: left, as ruled.
   The comment in `raw/merge15/index.ts` is corrected (the merge is not a no-op once live; every merged build applies
   it).

Checks: the touched tests green on both trees; content and integrity suites 66 files green; `npm run typecheck` 0,
`npm run lint` 0.

## Summary

**Done.** Phase 1 of item 15 behind the switch: the content overlay (`contentFor({ merge15: true })`, the Cosmic rows
in the Future, seven ages, one power scale as data, four variants with the Fleet's look, seven slots, Generals with
their Moon plans, crews, the War Path's Moon chapter, names, cosmetics with the free looks, capsules); the merged
counter matrix for drop 2; meta reads chapters and gives the merged Age Unlock; sim and art tests on seven ages; the
save step (planned as 19) with frozen v18 fixtures, not registered; the tools' `--merge15` (sim-cli, counters,
economy); the `?dev=1&merge=1` app preview and screens gallery; the English strings; the interface answer to drop 3
with the drop-3 field list as data. Phase 2: the UI behind the switch. Phase 3, behind `SHOGUN_LIVE`: the Samurai
Age's content overlay (3a), its War Path region and Lady Angler (3b), the visuals and UI tables with the
`?dev=1&shogun=1` preview (3c), her `ambush` AI rules (3d) and the planned save step (3e); round 2's and round 3's fixes,
with main merged; the current boss node's tag on every region. Phase 4a-4b (tools): the age's three exploit proxies
with their G5 gates and a first measurement of their rows, `draw.off`, and the bait check, which reads `inert` until
the sim plays the cut; push 19's three FIX items and nits (push 21). Phase 4f (AI): the First Cut in the book and
the counter term, where a ready samurai lowers a big hitter's score (push 22 corrects push 20's direction). Pushes
19-23 are merged on main-ipy06f; push 24 corrects the bait check's text and takes the last nits. Phase 4c (tools,
push 25, corrected in pushes 26 and 27): the First Cut scenarios, the G2 kinds `draw_reach` and `cut_shoot` and the reported
`cut_charge`, `cut_brace` and `cut_bait`, all reading inert until the sim plays the cut, each pinned by a shared
engagement check. Phase 4e's first tuning pass (push 28): the age's lane gate (G8) passes after Tall Grass drops two
Foot Samurai and the Teppo Gunner is rebuilt (280 HP, 55 per 2.0 s, range 200); G2 52 of 58. The copy pass gives the
Commanders Zenbei and Masa and web-checks every drafted name. Push 29 applies the orchestrator's rulings (War Fan a
charge, Morning Fog a Suppress, the three G2 claims, Reed Beds) and push 28's nits; G2 56 of 58. Push 30 builds
SIM-C3: the First Cut plays in the sim behind the Samurai content, with its own golden on a frozen fixture copy.
Push 31 (with 31b) takes push 29's FIX and nits and adds the Castle Lord as the Pike Pair's third counter; G2 57 of 59.
Push 32 takes push 30's FIX: the cut on any first swing at a troop, cut against cut, the repick, the golden as a
replay file with a stun, and a re-duel guard on the Samurai matrix; the lane gate fails with the cut live.
Push 33 takes push 32's FIX: the golden's fixture shared with the e2e determinism spec, exactly one cut when two
non-fresh cuts meet, and a fresh-wait test that can fail.
Push 34 takes push 33's nits and starts 4e's second pass with the cut live: Reed Beds drops one samurai, and the
lane gate passes again; `cut_charge` and the bait check need a 4.10 ruling (traced and swept).
Push 35 builds the orchestrator's seven rulings on push 34: rule 2a spreads the cuts, `cut_charge` (held line)
passes, the recast bait check's tell passes and its gain is reported beside the A2.7 idle, filed for WP2.
Push 36 takes push 35's review: rule 2a's clauses pinned by tests, the AI's drop value (Reed Beds kept at 150), Lady
Angler's L10 at level 4, the split idle count and the jittered bait check.
Push 37 takes push 36's review: three more rule 2a pins, the bait readouts, the hash and War Path pins, and 4f's AI
rules (the bait train and the VII+ Hold against chargers; the Hold of a big hitter on the lane withdrawn).
Push 38 takes push 37's review: the bait train off by default and its firing rows, the Hold of a big hitter on the
lane dropped for good, the mutation tests, `first-cut-off` with the strength rows, and the War Path rows' reference
window.
Push 39 part 1 takes push 38's FIX: the firing-row bar no longer passes when the rule never fires, the rule wiring and
the endings tally are tested, a fourth ending makes the endings add up, and a War Path level the reference lacks has no
live arm.
Push 39 part 2 is 4e's second pass: the Teppo Gunner at 250 HP (its template fails the lane gate), the Banner Taker
reworked for G4, and the Rice Steward's Pot Lobber row and the G7 power rows measured and brought back for rulings.
Push 40 builds the rulings that need no A2.7: the Steward's counters without the Pot Lobber, the Teppo's template row
with its breakpoint, and the review's findings 1-3.
Push 41 takes push 40's copy FIX and A2.7's list items 1-6: the matrices, the lane rows with a level-up row, the G7
diagnostics (Reed Beds brought back), the Bamboo Bearer for G4, G2 and G3.

**Last commit:** f79c705e (push 58), plus this report.

**Behind the switch:** everything above. `MERGE15_LIVE = false` and `SHOGUN_LIVE = false`; live, drop-1 and drop-2 content hashes, goldens and
`SIM_VERSION` are unchanged, and 100 non-Samurai matches with AI bots (Short, Standard, and Full War with the paradrop
powers) are identical to `origin/main-ipy06f` (push 41's tip against a7cbcc1e, 2027-01-01; the merged build's Full War matches read the regenerated merged matrix, see push 41).

**What remains (later phases or the switch-on):**
- Tuning in `MERGE15_TUNING` after drop 2's release run (the Mothership is the first candidate, see push 3; the Ray
  Gun's `w1.future` row decides whether its mark makes it an upgrade of the Laser Pointer), with the merged matrix
  rerun after each tuning pass (`npx tsx tools/counters.ts --merge15 --signatures 2 --check` says when it lags).
- UI: done behind the switch (push 8), except the "Your Cosmic deck" card (strings and keys are in place; it needs
  `legacyCosmic` in `WarPlanSchema`, so it lands with the switch-on). The Moon art is the Cosmic art through aliases;
  if P1 WORLD gives the Moon its own scene or base later, only the alias targets change.
- At the switch-on: register the save step after v18 (and whatever is registered by then), drop `cosmic` from the save
  schema's loadouts and from `AgeId` (`RetiredAgeId`, a contracts request), add `legacyCosmic` to `WarPlanSchema`
  and show the "Your Cosmic deck" card, keep an optional `cosmic` loadout in the replay schema, keep the `cosmic` keys
  of `REGION_THEMES`, `SCENE_ART`, the scene and base aliases and `AgeGlyph` (the Moon banner's emblem) under
  `RetiredAgeId` (they hold the Moon's art), move
  the m15 strings to the plain keys and retire the Cosmic keys (5.11).
- Phase 3 is complete on the code side (3a-3e). Next for the age: Lady Angler's tuning in the age's balance pass; its
  art (sheets, puppets, scenes, base kit, the War Path keep and Mint) replaces the stand-ins of push 15, and a battle
  capture follows the first sheets. **Lady Angler's portrait** (7.1: a frank three-quarter face, the float on her fan's
  cord) replaces her tagged stand-in; the release gate blocks the switch-on until it does. The art round also
  notches the terraces into a slope fed from a stream (6.8, 6.12) and gives the shared victory scene a glow without
  rays when a Samurai General stands in it (6.10; a gate test blocks the switch-on until then), and paints the Samurai
  battle backdrop's far and mid layers (the keep, pines and terraces; today it is sky and a hill line). The War Path
  tool re-reads every region after Samurai (the shift past Gunpowder), and the design text (1.3, the 4.10 gate row,
  "DESIGN text to add") names every region after Samurai when it moves into DESIGN.
- The copy pass is done except a by-eye check of Issendai's two women's lists (the host is blocked here).
- At the age's switch-on: register the save step after the merge's, `AGE_IDS` and the save schema's loadouts gain
  `shogun`, `PendingAgeId` and `PendingGeneralId` fold into `AgeId` and `GeneralId` (4.9). Also the tray names (5.6) for the long
  Samurai names, once the cards can be put in a tray. The art is not mine.
- Phase 4, still to come, now that the cut plays (push 30): 4c, 4d and the rest of 4e can judge: the bait check, the 4c scenarios, G5's `mono_draw` and `draw_hold`, G8 with the
  cut, the golden and the `strength` rows; 4e's second pass (the G7 rows wait for the Reed Beds ruling).
- The AI's First Cut rules (4.8, WP3) are built (pushes 20, 36-38); re-read L10 on the final content.
- Open release-gate failures that block the switch-on: G2 Castle Lord ← Gate Mallet; G3 the Pike Pair; G7 Field (Reed
  Beds is worth nothing over an empty slot; the War Fan +30.3; First Arrows not re-read) and Home (an empty slot beats
  the Powder Pots by +10.7; Flooded Paddies +10.7).
- Re-read all 13 shifted War Path levels with the fixed reference arm.
- Danish strings (v1.1, as the rest).

**Questions for the orchestrator and the owner:**
Push 57:
1. *The bot fix is live behaviour:* it moves three live pins and the board rules version. Ship it in the next release
   on its own, as ruled, or hold it for the merge's?
2. *The Conquest fold's place* in the planned order: after the Samurai Age for now. Where should it go?

Push 56:
1. *Three save steps planned as v19* (the merge, the founder keepsake, the Conquest fold): which goes first?
2. *`legacyCosmic` is set for every player, new ones too:* build the "Your Cosmic deck" card before the day, or keep
   the note only when the player changed the starter Cosmic loadout?
3. *Last Base Standing's Bronze window* goes with the eighth age: drop it, or start it one age later?
4. *The fix-forward v20 step:* build and test it before the day?

Push 54:
1. *The War Path after the age:* Gunpowder L3 and L9 (Captain Kettle, tiers III and IV, w2.shogun) lose 34-44 points
   of difficulty, and Lady Angler's L10 is under the Boss band. Tune the levels (Kettle's Samurai plan or the levels'
   tier or card level, one at a time), or read Kettle's plan first? And read s1 and s2 with a tool change, or by hand?

Push 53:
1. *The cover ball in short.shogun* gets ahead in the Gunpowder age after a Samurai opening, not in the Samurai Age.
   Look next at what carries over (the ball's banked XP and troops, the bot's Gunpowder plan after Samurai), or accept
   the row as reported like the Bell share?

Push 52:
1. *The cover ball in short.shogun* (55-63%) has a cause I have not found: it predates push 45 and is not the Pots,
   Reed Beds, the hint or the Bearer, and only the window the Samurai Age opens fails. Bisect further back (pushes 30-44)
   before any number moves, or trace more matches first?

Push 51:
1. *The VII+ Hold* changes nothing in any strength row. Keep it (it costs nothing), or delete it as the bait train was?
   The top adjacent pairs failing their bar is the same in live Medieval, so it is not the Samurai Age's to fix.

Push 50:
1. *The cover ball's Bell share* is the one bar to give up at 75 gold (the dearer Pots break the Anti-heavy lane
   row). Open the counter-timing package for every age, or accept the row as reported for the Samurai Age?

Push 49:
1. *The cover ball's Bell share* comes from the Pots strengthening a turtle's defence. Build the tier VII
   counter-timing rule (charge a held ball once its Home power is spent), or take the Pots back?
2. *G3's price step* also passes drops 1 and 2's Torch Runner and Thracian Raider (fail before). Keep the rule for
   every age, or limit it to the Samurai Age?

Push 48:
3. *The Castle Lord's third name.* (a) Name the Stirrup Spear (58.8, a charge into a lone giant) instead of the Gate
   Mallet and tune it over 60; (b) keep the Gate Mallet and let G2 judge it by its `overrun` scenario (71.8%), as the
   `front` scenario judges the Far Shot for the Rice Steward; (c) accept 58 of 59. I recommend (b), which changes a
   gate reading, not a card.
4. *The Pike Pair's G3.* A cheap answer does not exist in the age (the cheapest clearing 55 cost 75). (a) Accept G3
   19 of 20 for a squad Common, as G3 reads cost; (b) make the Pot Lobber or the Far Shot 50 gold; (c) weaken the
   pair. I recommend (a): a 75-gold arc beating a 50-gold squad is the trade the age intends.

Push 47:
1. *The cover ball's Final Bell share* fails G5 with the new Home cards (16% against the Balanced script's 4% + 2;
   it was 1% against 1% + 2). Its win rate still passes (8.5%). Try the ruling's lane fallback (the Pots at cap 3), or
   judge this row differently?
2. *The battle capture* needs a `shogun` option on the capture page. Add it now, or with the art round?

Push 43:
1. *The Powder Pots* score under an empty Home slot (+10.7 for the empty slot). With Reed Beds, both Samurai starters
   are worth nothing or less to the bot, so no option can sit within ±3 of them and still do work. How should the
   starters be judged or fixed?
2. *The hint's ×1.5* makes the bot much weaker against mono_draw and random_spam (42.0% against 13.8% at V). Set it to
   ×1.0?

Push 42:
1. *The bait train* fails its bar after A2.7 (mono_draw at V +42.5). Drop the rule for good, or rework it (for
   example: no bait train against a foe whose army is all Draw troops) and measure again?
2. *The snare Home options* beat their starters in the Samurai and in live Medieval. A family-wide change (the slow's
   strength or the price, touching the live Caltrops), or a G7 bar for snares of their own?

Push 41:
1. *Reed Beds after A2.7* (push 41, item 3). It still reads as an empty slot, and neither the cast rule nor the
   landing point fixes it; every price or count of ready Foot Samurai we tried that makes it worth something breaks the lane gate. Options: (a) keep
   it and judge the Field options against an empty slot (the War Fan still fails at +30.3); (b) give Reed Beds a job
   the lane gate allows, such as two samurai that land not ready (the Draw off for dropped troops), which I can measure
   next; (c) replace the Field starter. I recommend measuring (b) first.
2. *The level-up lane row fails in w1.gunpowder* in signatures drop 2 (13.8%; the live game reads 94.2%). Outside item 15; for the owner of that age?

Push 40 had no questions.

Answered by the push 39 part 2 review (rulings 1-4): the Teppo stays at 250 HP; the Bearer pair waits for A2.7; the
Steward drops the Pot Lobber; the Field slot waits for A2.7's diagnostics. The questions were:
1. *The Teppo Gunner's template.* It fails the lane gate (0.0% against mono Heavy), and 200-240 HP fail the other
   row. I kept 250 HP, 55 per 2.0 s, range 200, the lowest tried that passes both. Does 250 stand, or should the gate
   change for this age?
2. *G4's Foot Samurai × Bamboo Bearer (0.944)* is the age's last pair above 0.92 and was not in the ruling. Fix it now
   (it touches the starter Infantry and the cut's bait), or report it until the cut's rows are judged after A2.7?
3. *The Rice Steward's Pot Lobber row.* No number fix holds (table in push 39 part 2). Two ways out: drop the Pot
   Lobber from his named counters (the Kennel Master names one counter; the War Kite and the Far Shot stay and pass),
   or take the Pot Lobber at 40 and accept the Whistle Archer's cell at 60.5. I recommend the first.
4. *G7's Field slot.* Reed Beds is worth about nothing to the bot (+0.7 for an empty slot), so the War Fan cannot be
   within ±3 of it and still do work (+28.4; +5.9 even at 150 gold, 50 s, 4 targets, 90 damage). Judge the Field
   options against an empty slot, nerf the War Fan to the ladder's end and report the rest, or hold G7 until a
   player-side reading of Reed Beds exists?

Earlier, answered: push 39 part 1 had none; push 38's questions (the push 38 review: the Bearers stay, "add none" stands; the gain, firing and
strength rows stay reported until A2.7); push 37's questions (ruling 1 on push 37's review: the Hold half dropped for good; rulings 2-3:
the bait rule off, no bait added to plans); push 36's question 1 (Reed Beds stays at 150 gold, the orchestrator's ruling 5 on push 36's review); push 35's questions (the orchestrator's rulings 1-7 on push 35's review, built in push 36; L10 lowered to level 4 by ruling 5); push 34's questions 1-4 (the orchestrator's seven rulings, built in push 35); the Pike Pair's counters (push 29: the Far Shot confirmed, the Castle Lord added in push 31); A5.7's Field powers (push 10: War Fan a charge, Morning Fog a Suppress, done in push 29); phase 4's
order (push 19: no tuning before the cut); push 28's three G2 claims and the copy pass's echoes (done in push 29).

Earlier: The orchestrator kept the name Ride-Along and the flavour line "The future we
were promised: dome cities, jetpacks and a base on the Moon."; the owner can still change either.

READY FOR REVIEW: f79c705e
