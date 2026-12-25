# Cloud report: MERGE15 (queue item 15, phase 1: the Future and Cosmic merge behind a switch)

Branch `merge15`, from `origin/main-ipy06f`. Plan: `docs/design-history/item15-merge-future-cosmic.md` 6.3, using
sections 2, 3, 5 and 6. Nothing here is live: `MERGE15_LIVE = false`, and only `contentFor({ ..., merge15: true })`,
`sim-cli --merge15` and (later) `?dev=1&merge=1` build the merged age.

## Push 1 (content overlay, interface answer)

**Done**

- `src/content/raw/merge15/` (new): the overlay `applyMerge15(raw, meta)`, its data and the power scale.
  - The Cosmic rows (21 units, 6 turrets, 6 forts) join the Future with their ids, after the Future's rows; the Cosmic
    table is gone, the age list stops at the Future (seven ages), and the Future becomes the last age (`xpToNext` null).
  - One power scale (3.4): every Cosmic number × 33,200 / 44,800, half up, as data (`rescale.ts`). Checked against the
    design's examples (Deckhand 519 HP and 67 damage, Hover Tank 1,859 and 133, Mothership 1,556, Glass Rain 282).
  - Twins as variants (3.5): Ray Gun marks (15% for 2 s), Shard Launcher fires 4 × 67 with splash 40, Bolt Buoy chains
    two hops at 75%, Shuttle Pad levies a gunner at 35% every 12 s.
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
  the live texts under the plain keys. A camp spec may now name its levy's key stem (`camp.levyStem`, core, additive).
- New test: no two shown cards of one age share a name or a description, live and merged (passes on both).
- Screenshots of the merged preview (`docs/reports/img/merge15/`): the Army's Future tab with the ex-Cosmic cards in
  their Cosmic art (`army-future-844.webp`, `army-future-1280.webp`) and the one Future region of 20 levels
  (`warpath-844.webp`, `warpath-1280.webp`).

**Last commit:** see `git log origin/merge15`.

**Full checks before the final push:** `npm run typecheck` and `npm run lint` clean; full `vitest run`: 477 files,
10,252 passed, 1 failed, 2 skipped; the failure (an integrity check on a `*Key` property name) is fixed and its files
(`tests/integrity`, `src/core`, the merge tests) rerun green;
`npm run build` green (the merge's data stays in the lazy `drops` chunk). The 36 matches again identical.

## Summary

**Done.** Phase 1 of item 15 behind the switch: the content overlay (`contentFor({ merge15: true })`, the Cosmic rows
in the Future, seven ages, one power scale as data, four variants, seven slots, Generals, crews, the War Path's Moon
chapter, names, cosmetics, capsules); meta reads chapters and gives the merged Age Unlock; sim and art tests on seven
ages; the save step v19 with frozen fixtures (not registered); the tools' `--merge15`; the `?dev=1&merge=1` app
preview and screens gallery; the English strings; the interface answer to drop 3.

**Last commit:** the head of `origin/merge15` (this report's commit, after `beb2d25e`).

**Behind the switch:** everything above. `MERGE15_LIVE = false`; live, drop-1 and drop-2 content hashes, goldens and
`SIM_VERSION` are unchanged, and 36 matches are hash-identical to `origin/main-ipy06f`.

**What remains (later phases or the switch-on):**
- Tuning in `MERGE15_TUNING` after drop 2's release run (the Mothership is the first candidate, see push 3), and the
  merged counter matrix (`counters.m15.sig<n>.json`) from a `counters --merge15` run.
- UI: the chapter banner at L11 and the Moon landscape on the map, the Album's crew headings, the "Your Cosmic deck"
  card (strings and keys are in place; the card needs the save's `legacyCosmic` field in the schema, so it lands
  with the switch-on). These need art and screenshot passes.
- At the switch-on: register v19 (after v18), drop `cosmic` from the save schema's loadouts and from `AgeId`
  (`RetiredAgeId`, a contracts request), move the m15 strings to the plain keys, retire the Cosmic keys (5.11), keep an
  optional `cosmic` loadout in the replay schema, and the power source line names the Moon (today
  `warPath.regionShort.cosmic` reads "Cosmic").
- Danish strings (v1.1, as the rest).

**Questions for the owner:**
1. The Shuttle Pad's levy needs a new name (the Long Shot's skin is also "Space Cadet"). I chose **Ride-Along**, a weak
   gunner who hitched a lift on the shuttle. OK, or another name?
2. The merged Future's flavour line is the design's draft: "The future we were promised: dome cities, jetpacks and a
   base on the Moon." Keep it?

## Push 5 (answer to the orchestrator's note)

The orchestrator's note: item 35 also planned an unregistered "v19", and the real numbers are assigned at the
switch-on. The step's number now lives in one constant, `MERGE15_SAVE_VERSION` (19 for now) in
`src/save/merge15/step.ts` (renamed from `v19.ts`; the export is `merge15Step`). The tests read the constant, and the
frozen result fixture is `post-merge.json` (its own `v` is ignored by the test, which compares with
`MERGE15_SAVE_VERSION`), so renumbering is a one-line change. The pushes above that say "v19" mean this step.
