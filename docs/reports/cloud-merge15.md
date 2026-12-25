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

**Last commit:** see `git log origin/merge15`.
