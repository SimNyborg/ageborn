# Cloud builder ITEM12-SWITCH-PREP: the upgrade paths' switch-on, rehearsed (report)

Branch `paths-pace`, started again from `main-ipy06f` at `d6415a34` on 2027-01-02. Brief:
`docs/briefs/item12-switch-prep.md`. `LIVE_UPGRADE_PATHS` stays false; the live content hash (`ae96420f`),
`SIM_VERSION` (10.1.0), goldens and the save version are unchanged. Nothing a player sees moves.

## Ejerens prøve (dansk)

Link (på telefonen, liggende): **https://simnyborg.github.io/ageborn/preview/?dev=1&paths=1**

Tryk Battle: det er en almindelig kamp med dine egne kort, men med de nye opgraderinger, og dit eget spil røres ikke.
I kampen vælger du opgraderinger til dine tropper med knappen Council, og når du har sat et tårn op, giver et tryk på
tårnet og så et tryk mere det en rang, så det skyder hårdere (rang III lader dig vælge Heavy Shot eller Tar Shot).
Læg mærke til, om det er let at se, hvad hver opgradering gør, om de små prikker på kortene og tårnene kan ses, og om
en Full War føles lige så lang som før.

(Preview-byggeriet skal være bygget fra en `main-ipy06f` med dette arbejde i, for at standardtempoet er med. Med
drop 1 ved siden af: `?dev=1&sig=1&paths=1`, som forhåndsvisningens liste allerede har.)

## 1. Built behind the switch

- **The default overlay takes the `fullWar` pace step** (commit `a2e3a3fb`, PATHS-PACE ruling 1):
  `DEFAULT_UPGRADE_PACE = 'fullWar'` in `src/content/upgradePaths.ts`, and `withUpgradePaths(base, bot, pace)` defaults
  `pace` to it; `pace: null` is the overlay before the ruling. Pins in `src/content/test/upgradePaths.test.ts`: the
  default overlay on the live content `59f260e1`, the pre-ruling overlay `8410ad4a`. The tools play the default under
  `--upgrades 1`; `--upgrades-pace none` plays the pre-ruling overlay; report params always carry `upgradesPace`
  (`none` for none) and titles name it only when it is not the default (`tools/lib/upgrades.ts`, its test).
  `docs/decisions.md` has the entry.
- **Gate 6's text** (commit `02949df7`): A.7's gate 6 in `docs/design-history/item12-upgrade-paths.md` now carries
  ruling 2's reading (the 850 ms is the sim's budget; the whole war with both bots is reported beside it and does not
  hold the switch-on), and A.7 gained the SIM 10.1.0 gate 3 and gate 6 numbers.

## 2. The rehearsal

Two scratch worktrees of this branch (not committed), each with the switch steps of §3 applied, the whole vitest suite
run, then the failing files run again after each fix:

- **A, the paths before drop 1:** the paths on the live game as it is today (drop 0).
- **B, the paths after drop 1:** first drop 1's R4 steps 2 and 4 (`LIVE_SIGNATURE_DROP = 1`, `LIVE_OVERLAYS = [drop1]`,
  `counters.json` from `counters.sig1.json` with its `sig1-` prefix dropped; `--check` then says up to date; R4's
  `SIM_VERSION` bump left out, which only spares the counter regeneration), the whole suite (**15 failures, exactly R4's
  step 5 list** plus one R4 does not name: `src/render/test/signaturePolish.test.ts`, "live content forms nothing",
  bonker's `shove`: drop 1's, not the paths'), then the paths on top.

| | A: paths first | B: paths after drop 1 |
|---|---|---|
| Whole suite after the switch steps, before any test change | 94 failures in 38 files | 77 (15 drop 1's + 62 the paths') |
| After step 6's repoints | 70 in 32 files | 62 new + 9 already failing from drop 1 that the paths move again |
| What is left | the pins of step 7, the AI precondition, the tools of step 5 | the same set (one seed-dependent tier-order case differs) |

**Which order costs less: B, the paths after drop 1.** The paths commit is about the same size in both orders (about
70 tests: one shared set of rule tests, plus the live-hash pins, which move in both). The difference is drop 1: R4 is
rehearsed with its values (drop 1's hash `d4973043`, the recordings of drop 1 matches). With the paths first, every one
of those values changes (drop 1 on the paths is `2f54a6d0`), so R4's rehearsal would have to be done again and its
recorded drop-1 matches re-recorded. After drop 1, R4 stands as written and the paths commit moves the pins once more.
Neither order needs a counter regeneration for the paths (§3 step 3).

## 3. The switch-on, as exact steps

One commit (the item 12 owner's), after drop 1's R4 commit. Precondition: **`docs/requests/item12-switch-ai-sally-flag.md`
is fixed and merged** (built on this branch, §8). With the paths live the bots send Hold commands the sim refuses (`sameStance`, 11 of 12,703 in
the fuzz), which fails `src/ai/test/fuzz.test.ts`, the three `tierOrder.*` tests, `src/ai/test/lead.test.ts` and
`signatures.matches.test.ts` (drop 1's fuzz). Those six tests are not pins and may not be moved.

1. **Start from green.** A checkout with `main-ipy06f` merged, drop 1 live with R4's own failures already repointed
   (in rehearsal B six of them are still red with the paths off, and the paths commit must not be the one that moves
   them: `src/render/test/signatures3.hash.test.ts` 2, `src/meta/test/levelStepOff.test.ts` 2,
   `src/meta/test/levelStepOn.test.ts` 1, `src/render/test/signaturePolish.test.ts` 1): `npm ci`, `npm run typecheck`,
   `npm run lint`, `npx vitest run` all green with `LIVE_UPGRADE_PATHS` false.
2. **The constant and the two places that apply it:**
   - `src/content/upgradePaths.ts`: `export const LIVE_UPGRADE_PATHS = true;`
   - `src/content/index.ts`: `import { LIVE_UPGRADE_PATHS, withUpgradePaths } from './upgradePaths';` and
     ```ts
     const compiled = compileContent({ raw: live.raw, meta: metaTables, skins: skinList, counters: counterFile });
     export const content: Content = LIVE_UPGRADE_PATHS ? withUpgradePaths(compiled) : compiled;
     /** The live content without the upgrade paths (item 12): the tests of the rules before the switch read it by name. */
     export const contentBeforePaths: Content = compiled;
     ```
   - `src/content/drops.ts` (`contentFor`): the same for every drop except item 15's merged tables (the overlay's age
     tables describe ten ages), with a way to ask for a drop without the paths by name:
     `paths?: false` in `ContentBuild`, `paths=false` in the cache key (`cacheKey(...)` plus `opts.paths === false ?
     '|np' : ''`), and
     `const c = LIVE_UPGRADE_PATHS && !merged && opts.paths !== false ? withUpgradePaths(compiled) : compiled;` with
     the import next to the others. Without it the signature previews and the tools' `--signatures n` play without
     the paths.
   - The overlay's module is then part of the content chunk; `pathsPreview.ts` keeps working (`withUpgradePaths`
     returns content that already has the paths).
3. **The version: no `SIM_VERSION` bump.** The sim's code does not change at the switch (every path rule shipped inert
   in 10.x), goldens 01-19 keep their files and hashes (the golden test passed in both rehearsals), and a stored replay
   is refused by its content hash alone (`replayCompatible`: `contentHash` and `simVersion` must both match). A bump
   would also make every counter matrix stale (checked: `counters.ts --check` reports `counters.json` stale at 10.2.0),
   which is a 15-minute regeneration for nothing. The counter matrices do not depend on the paths (`--check` up to
   date with the switch on).
4. **The strings and the visual ids** (two files that other packages own; ask them first or do it in the switch
   commit with their nod):
   - **Merge, do not replace:** merge the `research` keys of `src/i18n/paths.en.json` (44 keys) into the `research`
     block of `src/i18n/content.en.json`, the paths' text winning where both have a key (War Council III keeps picks
     such as Granary, Forage, Market, Bounty Hunters, Watchtowers, Engineers and Weapons, whose strings exist only in
     `content.en.json`; replacing the block would delete 52 strings still in use). Then delete
     `research.defences.arsenal.*` and `research.defences.quick_loaders.*` (they left the Council), then take the
     `research` block out of `paths.en.json`. `tests/integrity/strings`, `src/content/test/strings.test.ts` and the
     overlay's "every string key exists" check it (the reviewer's run: all three green done this way).
   - **The two visual ids (ruled):** `tests/integrity/ids.test.ts` reads the council marks' table
     (`COUNCIL_MARK_VISUALS` in `src/visuals/councilMarks.ts`) as a visual manifest beside `src/visuals/manifest.ts`,
     so `turret.path.heavy` and `turret.path.tar` (the content's `turretPaths.branches[].visualId`) live in one place.
     Nothing is added to `manifest.ts`. The orchestrator gave the nod for `src/i18n` and the integrity test.
5. **The tools' switch retires.** With the paths in the content, `withUpgradePaths(c, bot, pace)` returns `c` as it is
   and drops the bot option or pace step without a word, so `--upgrades 1`, `--upgrades-bot` and `--upgrades-pace`
   would silently measure the default overlay and `--upgrades 0` could no longer turn the paths off. In the switch
   commit: `withUpgradePaths` throws when asked for a bot option or pace step other than the one the content carries,
   and `tools/lib/upgrades.ts` refuses `--upgrades` in any form while `LIVE_UPGRADE_PATHS` is true ("the paths are
   live"; ruled: nothing may measure the default overlay under another name). Then the tools' tests:
   `tools/test/upgrades.switch.test.ts` fails 10 cases under this guard (the reviewer's count; 4 without it): its
   subject, the switch, is gone, so it is **rewritten, not repointed**: it keeps the gate 5 pick-pair tally (with
   `contentBeforePaths` as its `live`) and the phase 4 rows that read the overlay as content, and its switch cases
   become three: `--upgrades 1`, `--upgrades 0` and `--upgrades-pace fullWar` are each refused with "the paths are
   live", and `withUpgradePaths(content, 'calm')` throws. `exploits.test.ts` (2: the overlay rows now join by
   default), `change7.test.ts`, `lbs.test.ts` (the Full War rope moves 30 s: 17400/18600 → 16800/18000; Last Base
   Standing, kind `untimed`, does not move) and `tools/test/lead.test.ts` (the lead prototype's `lead_balanced` sends
   one `leadNoUnit` on the paths: the lead owner reads it, as the paths and lead prototypes read drop 1).
6. **The tests of the rules before the paths read them by name** (the rule: a test whose subject is the game without
   the paths imports `contentBeforePaths` in place of `content`; its assertions do not change). Rehearsed
   (198 tests in these 8 files, all green but two: the constant in `src/sim/test/paths.test.ts`, step 7, and the gate 2
   test named below):
   `src/ai/test/brain.test.ts`, `a18.test.ts`, `lastBase.test.ts`, `paths.test.ts` (the `content` of
   `./helpers` becomes `import { contentBeforePaths as content } from '@/content'`; the helpers keep the live content,
   so the fuzz and the tier order play the real game), `src/ui/hud/test/council.test.ts`, `src/ui/hud/test/paths.test.ts`,
   `src/sim/test/paths.test.ts`, `src/sim/test/a18.test.ts` (their `live`). In `src/ai/test/paths.test.ts` the gate 2
   whole-match test builds its `d0` with `contentFor({ signatures: 0 })`, which carries the paths after step 2, so the
   bot options would collapse into the default (step 5) and, under step 5's guard, throw. **What it plays after the
   switch:** drop 0 without the paths by name,
   `const d0 = contentFor({ signatures: 0, paths: false }) as Content;` (step 2's option), and on it
   `withUpgradePaths(d0)`, `withUpgradePaths(d0, 'calm')` and `withUpgradePaths(d0, 'gap')` exactly as today; its
   sides and bots are built from that content in the test itself (`sideConfig(c)`, `botProfile(c, ...)`,
   `createBot(..., c)`), so no helper changes. Not drop 1: the test's own note says the calm option ranks fewer turrets
   there, so it stays a drop 0 test until its owner reads drop 1. This is reasoned from the code, not re-run.
   And `src/app/test/matchSetup.test.ts`'s item 58 Ladder-only test (a seed that no longer diverges) reads
   `contentBeforePaths`, as its drop 1 note already does for drop 1.
7. **The pins that move** (each takes the value the failing test prints). The rule for the day, as R4's: a failing
   test may move only if it pins the live hash, a constant of the switch, or something recorded on live content (or a
   drop played by name, which now carries the paths); any other failure stops the commit. The list from rehearsal A:
   - the live hash and the switch: `src/content/test/compile.test.ts` (4, the snapshot), `signatures.test.ts`,
     `signatures.schema.test.ts`, `signatures.drop2.test.ts` (2: live and drop 1), `signatures.drop3.test.ts`,
     `merge15.test.ts` (2: the hashes, and the merged build's `full` format against the live one, which the pace moved),
     `shogun.test.ts`, `release.test.ts`, `upgradePaths.test.ts` (4: "off in the live game" becomes on, the default
     overlay is the live content itself), `src/sim/test/paths.test.ts` (the constant), `src/sim/test/realContent.test.ts`
     (the live formats against the local shim's);
   - the recordings on live content: `src/ai/test/signatures.live.test.ts` (13), `signatures3.identity.test.ts` (7),
     `src/sim/test/signatures3a.war.test.ts` (3), `signatures3b.inert.test.ts` (3), `src/tutorial/test/ui3Inert.test.ts` (4);
   - `src/app/test/boardRules.test.ts`: add the pin its message asks for (the new id, e.g. `59f260e1.10.1.0.b2` in
     rehearsal A); do not raise `BOARD_RULES_VERSION`.
   In order B the live-hash values are drop 1's on the paths (`2f54a6d0` in rehearsal B for drop 1).
8. **Checks before the commit:** `npm run typecheck`, `npm run lint`, `npx vitest run`, `npx playwright test
   tests/e2e/councilPips.spec.ts tests/e2e/boot.spec.ts tests/e2e/determinism.spec.ts --project chromium --trace off`
   (the pips spec injects the pips' markup because production never had the overlay; with the paths live it can
   read the real pips: optional, in the same commit or after), `npm run build`, and gate 3's smoke row again for the record:
   `npx tsx tools/sim-cli.ts balance --mode smoke --mirror 1000 --matches 0 --no-scenarios --no-gate --formats full
   --tier 5 --seed 101 --workers 4` (expected about 14:40 and 2%; with the paths live it needs no `--upgrades`).
9. **In the browser** (`npm run play`, 844 × 390 and 1280 × 720): a fresh save plays match 1 and match 2 as before
   , a Ladder match shows the Council with War Council III and ranks a turret, a Full War's
   Siege starts at 14:00, and a replay saved before the deploy reads "Recorded on an older build".
10. **The docs:** A.2's "Tables at switch-on" and "Versions at switch-on" are replaced by these steps (the tables'
    move into `src/content/raw/research.ts` and `raw/turretPaths.ts`, and deleting `withUpgradePaths`, is a cleanup
    commit after the switch, not the switch); `docs/PROGRESS.md`, `docs/decisions.md`, release notes (what changed
    for players: War Council III, turret ranks, Full War's Overdrive and Siege 30 s earlier).
- **Rollback:** one revert commit. Saves are untouched either way; replays recorded with the paths then read as
  "older build", as replays from before the switch do after it.

## 4. Saves and matches in flight

Rehearsed with a scratch test (not committed): on this branch with the switch off it played a Short match and kept
its replay, made a new save, and left a Ladder match open (the `ageborn.openMatch.v1` record), all in one storage;
then on rehearsal A's tree (switch on, content `59f260e1`) it read that storage:

- **The save** loads through the real save store and its War Plans validate on the new content. Nothing in a save
  names a Council pick (the in-battle state is not saved), so no save step is needed.
- **The replay** stays in the list, validates, and is refused as "older build": `replayCompatible` is false (content
  `ae96420f` against `59f260e1`) and the player's status is `incompatible`, without an error.
- **The open Ladder match** counts as a Retreat on the next boot through the real meta (`settleAbandoned`, saved
  once, the record gone), as with any deploy.
- **A match after the switch** records on the new content and plays back.

## 5. Checks on this branch

- `npx vitest run src/content/test/upgradePaths.test.ts tools/test/upgrades.switch.test.ts src/ai/test/paths.test.ts
  src/ui/hud/test/paths.test.ts src/sim/test/paths.test.ts src/sim/test/signatures2b.overrun.test.ts
  src/render/test/councilMarks.test.ts tools/test/change7.test.ts`: green. `npm run typecheck`, `npm run lint`: clean.
  The whole suite: 12392 passed | 3 skipped (12395); `npm run build`: passed.

## 6. Not done

- The A.2 cleanup (the tables into `raw/research.ts` and `raw/turretPaths.ts`, `withUpgradePaths` deleted): after the
  switch, as step 10 says.
- The AI fix (request filed) and the string and manifest moves (other packages' files): listed as steps, not done.
- No e2e or browser run in the rehearsal (§3 steps 8-9 are for the switch commit).
- R4's `SIM_VERSION` bump was left out of rehearsal B; it changes only the version string and the counter matrices,
  which R4 regenerates anyway.

## 7. Questions for the orchestrator

1. Order B (the paths after drop 1)?
2. Step 5: retire the tools' `--upgrades` flags at the switch (my proposal), or keep a way to measure the game without
   the paths (`contentBeforePaths` as the tools' base under `--upgrades 0`)?
3. Step 4 touches `src/i18n` and `src/visuals/manifest.ts`: in the switch commit with the owners' nod, or as requests
   first?


## 8. Round 2: the Sally Port fix in the bots (orchestrator's ruling, 2027-01-02)

**Traced first**, on fuzz case 25 on the overlay (Mama Moss, tier X, side 0): at tick 6217 the side holds with its flag
at 380 (Sally Port owned: the flag's near end moves from 320 to 380); the bot sends a flag move to 320
(`{ t: 'stance', mode: 'hold', holdP: 320 }`, the `flag` action of `src/ai/brain.ts` line 1211's branch); the sim
clamps 320 to 380, the flag the side already has, and refuses it as `sameStance`. The bot sees 380 ≠ 320 and asks
again 1.5 s later. Case 44 (Moss, tier VIII, side 1) is the same. The cause is `flagSpot`: it clamps its aim to the
economy's near end (`econ.flagMin`, 320), not the side's.

**Built** (`src/ai/brain.ts`, the stance and flag lines only, away from AI-3's goal and train-score code):
`flagNear(v)` is the side's near end (the economy's, or an owned `sallyPort` effect's `holdMinLu`), and `flagSpot`
clamps to it; when it lies off the snap grid the aim takes the next step up, as `clampHoldP` does. The EMP back-off
(`empBallSpot`, drop 3) gets the same near end through `flagEcon(v)`, which is the book's own `econ` object when the
side has no Sally Port. Without Sally Port every value is as before, so live play does not move.

**The fuzz on the overlay** (`src/ai/test/fuzz.test.ts`, a second case; `fuzzMatches` in `src/ai/test/runs.ts` takes
the content): the same 60 matches on `withUpgradePaths(content)`, **0 rejected of 12,604 bot commands**. Without the
fix the same test gives 11 rejected of 12,703 (checked by stashing the brain change). The live case is unchanged:
60 matches, 11,058 commands, 0 rejected.

**The live game stays:** see §9's checks (`signatures.live.test.ts`, the goldens, the identity rows).

## 9. Round 2 checks

- The whole suite: 12396 passed, 0 failed, 3 skipped, with the new overlay fuzz. Among them, unchanged and green: `src/ai/test/signatures.live.test.ts`
  (13, the live recordings), `signatures3.identity.test.ts` (7), the goldens (`src/sim/test/golden.test.ts` 27,
  `goldenFixtures.test.ts`), `src/sim/test/signatures3a.war.test.ts` (6), `signatures3b.inert.test.ts` (24),
  `src/tutorial/test/ui3Inert.test.ts` (4) and the four tier-order files.
- `npm run typecheck`, `npm run lint`, `npm run build`: clean.


## 10. Round 3: the review's five edits to the steps (text only)

From `docs/feedback/paths-pace.md` (ITEM12-SWITCH-PREP PASS) and `docs/reviews/item12-switch-prep.md`:

1. Step 4, the strings: merge the paths' `research` keys into `content.en.json` (the paths' text wins), then delete
   Arsenal and Quick Loaders, then take the block out of `paths.en.json`; replacing the block deleted 52 strings in use.
2. Steps 5 and 6: `upgrades.switch.test.ts` is rewritten, not repointed (10 cases under the guard); the gate 2
   whole-match test plays drop 0 without the paths by name, `contentFor({ signatures: 0, paths: false })`, a new
   `paths: false` option of `contentFor` in step 2; no helper changes.
3. Step 4, the visual ids: `tests/integrity/ids.test.ts` reads `COUNCIL_MARK_VISUALS` (ruled).
4. Step 1: "with R4's own failures already repointed", the six named.
5. The owner's text: "på telefonen, liggende".

No code changed in this round; the steps were not rehearsed again.


READY FOR REVIEW 57a457d8
