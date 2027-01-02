# MERGE15-SWITCH-PREP: the day Future and Cosmic become one age, rehearsed

Cloud builder MERGE15, branch `merge15` (restarted from `origin/main-ipy06f` bdd2fad4), 2027-01-02. Brief:
`docs/briefs/merge15-switch-prep.md`. Nothing goes live: `MERGE15_LIVE` stays false on the branch, the live hash stays
`ae96420f`, and the Samurai Age stays out.

## Verdict

The merge can be switched on, and **players' saves survive it**: seven saves from R9's own code (fresh, mid, maxed, and
four made from the maxed one) migrate to v19 with nothing owned lost, every loadout legal, boot into Home in the
browser, and start a battle; R9's export codes import into the new build. The rehearsal found **348 vitest failures in
93 files** and **43 of 855 Chromium e2e failures** with drops 1 and 2 and the merge on. One step was missing from the
plan, and four things the lead must decide before the day:

0. **Meta's own `SAVE_VERSION` (`src/meta/rules.ts`) must move to 19 with the save's.** Without it every new save is
   made as v18, fails the v19 validator and is never stored: a new player loses everything on reload. It caused 37 of
   the 43 e2e failures (rerun with the bump: 37 pass; the 6 left are tests that ask for the Cosmic Age tab).
   `saveSchema.test.ts` catches it. Added to section 6.3a step 3.

1. **Three save steps are planned as version 19** (the merge, the founder keepsake, the Conquest fold). Whichever is
   registered later is renumbered first; `founderSwitch.test.ts` already expects the founder one past the live chain.
2. **Every player, new ones included, gets a `legacyCosmic` note**, and the "Your Cosmic deck" card that shows it is
   not built. A fresh R9 save has a half-filled Future and a half-filled Cosmic loadout: the Cosmic troops fill the
   Future's empty slots, but its turrets and powers cannot fit, so the note is kept. Either build the card before the
   day, or keep the note only when the player changed the Cosmic loadout (the step would freeze the starter loadout, as
   it freezes the troop order).
3. **Last Base Standing loses its Bronze window.** Its format family assumes eight ages (a seven-age window from Stone
   and one from Bronze); with seven ages `last.bronze` is gone and the family's kind reads `window`
   (`lastBase.test.ts` in content and meta).
4. **A bot issued a power with no target** on the merged content with the upgrade paths (`fuzz.test.ts`, case 52:
   Standard, Pip at tier IV, the Field power at 7:09, p 150, `powerNoTarget`). Not seen on the eight-age content;
   the cause is not found.

The rollback is a **fix-forward build**, not a revert (below). The Mint's Cosmic Mint (Ore Crane) disappears with the
age (the Mint is behind its own switch; `ai/test/mint.test.ts`); the Mint package maps it before both go live.

## What I did

1. **Drops 1 and 2 on a scratch tree** (`/home/user/m15sp`, never pushed), as PLAN 9 R4 and PLAN-2 9 write them. The
   live hash reads `effad0e1`, the same as drop 2's rehearsal, so their steps hold as written. I started their matrix
   regeneration and stopped it once the merge was on, since every matrix is regenerated again after the switch.
2. **The merge switched on** in one set of edits (section 6.3a of the merge design, steps 2-4): `MERGE15_LIVE`, the live
   tables merged in `src/content/index.ts`, `buildTables` merging every merged build (drops 0 and 1 would otherwise
   keep eight ages), the save step registered as v19, `WarPlanSchema` and the `SaveDoc` contract with an optional
   `cosmic` loadout and `legacyCosmic`, four matrices regenerated (7 minutes). The live hash reads `430d838f`, seven
   ages.
3. **`AgeId` without `cosmic` was tried and dropped**: 371 type errors in about 60 files, mostly the raw Cosmic tables
   (the merge's input) and the art and sound tables that hold the Moon's looks under the old key. Widening the content
   definitions' `age` instead gave 442. The live content has no `cosmic` age either way, so the switch keeps the type.
4. **The saves** (below), **the way back** (below), **played** at both sizes (below), **the rows** (below).
5. **Sorted** every failure (below) and brought the two UI guards and five test edits that hold with the switch off and
   on to the branch.

## The save

Made by R9's own code (57e3e64c, `src/app/tester.ts` and `meta.newSave`), stored by R9's `LocalSaveStore` (so the
envelope, checksum and key are R9's), then loaded by the switched build:

| Save | v | Lost | Illegal slots | Import of R9's code | `legacyCosmic` | Browser: Home, battle |
|---|---|---|---|---|---|---|
| fresh (new save) | 18 → 19 | nothing | 0 | ok | set | Home (the first match), battle starts |
| mid (three weeks in) | 18 → 19 | nothing | 0 | ok | set | Home, battle starts |
| maxed (Everything unlocked) | 18 → 19 | nothing | 0 | ok | set in 3 presets | Home, battle starts |
| Cosmic loadout only (Future empty) | 18 → 19 | nothing | 0 | ok | not set: all fit | Home, battle starts |
| Future loadout only (Cosmic empty) | 18 → 19 | nothing | 0 | ok | not set in preset A | Home, battle starts |
| three different presets | 18 → 19 | nothing | 0 | ok | set | Home, battle starts |
| Cosmic scene and base skin worn, a Daily won in the Cosmic window, the final-age quest running, stars in both regions | 18 → 19 | nothing | 0 | ok | set | Home, battle starts |

"Lost" compares cards, copies, levels (the collection), currencies, troop skins, cosmetics, War Path stars, powers,
forts, pending capsules and presets before and after. The worn Cosmic scene and base skin moved to the Future (the
Future wore its classic), the Daily's Cosmic Age Capsule reads `future`, and the Moon chapter's stars stay (240 of
240 on the maxed save). Both slots keep the pre-step copy as `ageborn.backup.pre-v19`. No console errors.

## The way back

What a plain revert does on the day, tried in the browser: the maxed save was migrated by the switched build (slot B
v19), then R9 was served on the same origin. R9 boots with the banner "Your save is from a newer version of Ageborn.
Reload the page to update. Nothing is saved until then." It shows the older slot (v18). After a battle and a reload,
both slots are unchanged: **nothing the player does on the reverted build is saved**, and the reload only brings back
the same banner. The v19 save itself is safe and untouched.

A **fix-forward build** was tried too: the save step kept registered, the schema change kept, `MERGE15_LIVE` back to
false (eight ages). It reads the v19 save with no error, boots into Home, and its Army shows the Cosmic Age with an
empty deck (10 empty slots; the default powers fill in). So the player keeps playing and saving, and loses only the
Cosmic deck's layout, which `legacyCosmic` still holds where it did not fit.

**Recommendation (the lead's call):** never revert the save version. If the merge has to come back out, ship a
fix-forward build: `MERGE15_LIVE` false, the v19 step kept, and a v20 step that rebuilds each preset's
`loadouts.cosmic` from `legacyCosmic` where there is one, else from the Cosmic starter cards the player owns. Build
and test that v20 step before the day, so it is ready in an hour if needed.

## Played (switched build, maxed save migrated, 844 x 390 and 1280 x 720)

Screenshots are on the scratch tree (`/tmp/.../scratchpad/tour/`), not committed. No console errors on any screen.

- **Home:** the island and the Battle panel as before; War Path 240/240.
- **Army:** "Future Age · Full and ready", 68 Future cards available; the ex-Cosmic cards carry their merged names
  (Deckhand, Queue Jumper, Rock Candy, Board Bandit). **No "Your Cosmic deck" card** (not built; finding 2).
- **War Path:** "Future Age · Level 20 of 20", the Moon chapter at 30/30, the boss The Warden's Throne.
- **Capsules:** the odds sheet opens with the Sundial bag and the tier rows.
- **Progress:** the quest "Reach the final age by 3:00 (Short), 6:45 (Medium) or 11:30 (Long)" now means the Future.
- **A Long War** on the capture page (both seats AI) reaches the Future Age as its last age.
- **Not played:** the merged chapter's boss battle, the Album's merged crew headings and Customize's Future scenes at
  both sizes were opened but not looked at screen by screen; sound (headless).

## The rows on the switched content

- **Future lane rows** (`laneRows.ts w1.future 60001 500`): mono Anti-heavy against mono Heavy 100%, with the Heavy a
  level up 94.7% [92.8, 96.6], mono Heavy against tier VII 0.7%. All pass.
- **The Long War** (balance mirror, 200 matches): median length 14:04 (bar 15:00 ± 45 s, fail), 56.5% of matches
  between 12:00 and 17:00 (bar 80%, fail), Final Bell 2.0%; stays by position 1:11, 1:54, 2:16, 2:21, 2:21, 2:20
  (positions 2-6 over their bands: with one age fewer each age lasts longer). Power share of kills 17.3% (bar 5-12%).
- **The nine twin pairs** (w1.future, tier V, 400 matches, against the baseline card of the slot):

  | Pair | First | Second |
  |---|---|---|
  | White Knight / Deckhand | (baseline) | −6.9 |
  | Barrier Trooper / Crystal Guard | −1.5 | +7.5 |
  | Hover Biker / Board Bandit | −8.1 | **−25.0** |
  | Crab Mech / Asteroid Golem | −1.3 | +1.6 |
  | Arc Lobber / Star Mortar | −1.1 | **−16.5** |
  | Repair Drone / Tendril Nurse | (baseline) | +1.6 |
  | Jetpack Trooper / Strafer | +1.9 | +2.2 |
  | Projectionist / Swarm Matron | +0.4 | +1.1 |
  | Clock Titan / Sky Hermit | +19.9 (a Legendary against the Rare slot) | +1.4 |

  Reported, not tuned: Board Bandit and Star Mortar read far under their twins; drop 3 gives the second card of each
  pair its own job.

## The failures, sorted

Kinds: (a) a pin or recording that moves, (b) a test that assumed eight ages or save v18, (c) a real fault. Vitest on
the switched tree: 348 failures in 93 files.

| Files (failures) | Kind | What |
|---|---|---|
| `compile`, `signatures` (3), `signatures.drop2`, `signatures.drop3`, `signatures.schema`, `upgradePaths`, `counters` | a | the live hash `ae96420f` → `430d838f`; the constant 2; the default overlay `6aa51831`; the counter hash `7e69bb8f` |
| `boardRules` | a | new pin `430d838f.11.1.0.b3` |
| `ui3Inert` (2), `signatures3.hash` (2), `signatures3b.inert`, `levelStepOff` (2), `levelStepOn`, `founder` (season), `feats`, `rewards` | a | recordings and rewards on live content |
| `signatures.live`, `signatures3.identity` | a, note | they play drop 0 by name, and drop 0 is merged once the switch is on: they move too (drop 2's list said they would not) |
| `store` (28), `migrations` (7), `schema` (6), `exportImport` (4), the v14-v18 migration tests (1-3 each), `fortReplay`, `backdropMigration`, `conquestFoldNotice`, `ownerPreview` (2), `founderKeepsake` (5) | b | `SAVE_VERSION` 18 → 19 and the missing v19 frozen fixture |
| `saveSchema` (3) | c | meta's `SAVE_VERSION` still 18 (finding 0); fixed on the scratch tree |
| `founderMigration` (21), `conquestFoldMigration` (7), `founderSwitch`, `merge15Migration` (3) | c | the three steps planned as 19 (finding 1) |
| `cards` (39), `forts` (13), `meta` (5), `warPath.tierShift` (5), `meta warPath` (3), `scenes` (2), `release` (2), `baseSkins`, `ranks`, `signatures.warPath`, `shogun` | b | the A5 Cosmic tables, eight regions, the Cosmic rows of scenes, skins and ranks |
| `manifest` (32), `unitSheets` (21), `levelMarksAges` (4), `visuals forts` (2), `artAge` (2), `cosmetics.bases`, `backdropScenes`, `powerVignettes`, `visuals mint` | b | visuals keyed by the content age: the ex-Cosmic cards now read `future` and draw from the Cosmic sheets through `artAgeOf` |
| `merge15` (10), `merge15.meta` (8), `dex`, `warPathModel`, `signatures.drop3.order` (3), `tester` (9) | b | "the switch is off" tests and eight-age expectations |
| `a17` (5), `realContent`, `sim mint` (2), `heavyGap`, `matchmaking`, `trophies`, `twinInCharge`, `cardClass` (2), `mintNames` (2), `customize`, `interactions`, `matchArt`, `narration`, tools `exploits` (2), `forts` (2), `mint.suites`, `proxies`, `signatures.report`, `signatures3` (2) | b | eight ages, eight windows, eight Mints, the Cosmic Age tab, the Cosmic Unlock Capsule at Gate 3 |
| `strings` | b, day's work | the Cosmic keys the content no longer uses (`age.cosmic.*`, nine): retire them (5.11) |
| `copyLint` | b | the near-copy `clone_bay=warp_barracks` is fixed by the merge: delete it from the allowlist |
| content and meta `lastBase` | c | Last Base Standing's Bronze window (finding 3) |
| `ai/test/fuzz` | c | the power with no target (finding 4) |
| `ai/test/mint` | c, for the Mint | the Cosmic Mint disappears |

**Not fixed on the branch** (the brief asks for the (b) and (c) fixes): the (b) edits are mostly one line each but
touch about 80 test files, and several need a choice of what the test should read once the Cosmic age is gone (a
fixture of eight ages, or the merged seven). I made the ones the switch needs in the UI code (`Decks.tsx`,
`WarPlanScreen.tsx`: a deck without a Cosmic loadout) and five test files that index loadouts, all green with the
switch off; the rest is the next push's work, with this table as its list, once the lead has read the four findings.

**Chromium e2e** on the switched build (855 tests, 51.6 min): 795 passed, 43 failed, 17 skipped. With meta's
`SAVE_VERSION` at 19 the 43 were rerun (25 min): 37 pass. The 37 were kind (c), the missing step (finding 0): flows 4
(reload keeps state), the onboarding, the HUD tests that build a fresh profile (hud-card-6 and hud-fort missing), the
announcer, the Flag Atlas, the test profile, the staged HUD and the draw ledger. The 6 left are kind (b): four Album
jumps that pick the Cosmic Age, Customize round 3's base skin on its age, and the memory test that browses Customize
through every age.

## What I did not check

- The (b) test edits and the (c) fixes (above).
- The merged chapter's boss battle played to the end, the Album and Customize screen by screen, sound.
- The full vitest and e2e suites with the switch off after the branch's edits (one targeted run instead: 40 files, 847
  tests, green).
- The smoke tables' two halves (PLAN-2 9 steps 1 and 8) and a regeneration of drop 1's and 2's matrices before the
  merge (stopped as redundant).

Commits: d9ad00e4 (the UI guards, five tests, section 6.3a), 13e4812f (decisions), be4fdf83 (6.3a step 3).

READY FOR REVIEW: be4fdf83
