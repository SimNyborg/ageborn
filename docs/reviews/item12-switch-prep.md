PASS (ITEM12-SWITCH-PREP, paths-pace 3931202e; head 5d793bbd adds only the READY line)

## ITEM12-SWITCH-PREP review (code, the switch-on rehearsal, versions, the owner's text)

The code is right and players see nothing new. The switch-on recipe works in order B, but three of its steps need
clearer words before switch day (findings 1 to 3). Tests would catch every gap in them, so none of this holds the
package.

### 1. The live content is untouched; the default overlay carries the Full War pace step

- On a clean 3931202e, the live content `content.hash` is `ae96420f`. `withUpgradePaths(content)` is `59f260e1`
  (Full War moved: `formats.full` differs), and `withUpgradePaths(content, null, null)` is `8410ad4a`, the pre-ruling
  overlay. These are the pins in `upgradePaths.test.ts`.
- `upgradePaths.test`, `golden.test` (goldens 01-19), `compile.test`, `release.test` and `upgrades.switch.test`:
  77 of 77 pass.
- The only callers of the new default are the owner preview (`pathsPreview.ts`) and the tools. No game code path
  calls `withUpgradePaths` while `LIVE_UPGRADE_PATHS` is false.
- The tools name what they measure. The report params always carry `upgradesPace` (`none` for no step). The title
  adds `pace <id>` only when it is not the default. `parseUpgradesPace('')` is the default and `'none'` is null.

### 2. The switch-on, done in order B (scratch worktree of 3931202e, not committed)

- **Drop 1's R4 steps 2 and 4:** `LIVE_SIGNATURE_DROP = 1`, `LIVE_OVERLAYS = [drop1]`, and `counters.json` taken from
  `counters.sig1.json` with the `sig1-` prefix dropped.
- **Step 2:** `LIVE_UPGRADE_PATHS = true`, plus the `index.ts` and `drops.ts` wiring word for word. It typechecks.
- **Step 4:** the strings moved (see finding 1). The manifest part was left out, to see what fails.
- **Step 5:** a minimal version. `withUpgradePaths` throws when content that already has the paths is asked for
  another bot option or pace step, and `upgradesOn()` throws "the paths are live".
- **Step 6:** the eight files repointed to `contentBeforePaths` as listed, with `src/ai/test/paths.test.ts` repointed
  for the whole file.
- **Whole suite after steps 1-6:** 84 failed in 35 files. 3 of those went away once the strings were merged the right
  way (finding 1), so **81 remain**:

| What is left | Tests | In the report? |
|---|---|---|
| Step 7 pins: live hash and switch (`compile` 4, `signatures` 3, `.schema` 1, `.drop2` 2, `.drop3` 1, `merge15` 2, `shogun` 1, `release` 1, `upgradePaths` 4, `sim/paths` 1, `realContent` 1) | 21 | yes |
| Step 7 recordings (`signatures.live` 13, `signatures3.identity` 7, `3a.war` 3, `3b.inert` 3, `ui3Inert` 4) and `boardRules` 1 | 31 | yes |
| AI precondition (`fuzz` 1, `tierOrder.upper` 2, `tierOrder.vii-iii` 1, `signatures.matches` 1) | 5 | yes. `src/ai/test/lead.test.ts`, which the report names, passed in this run (seed-dependent?) |
| Step 5 tools (`upgrades.switch` 10, `exploits` 2, `change7` 1, `lbs` 1, `tools/lead` 1) | 15 | yes, but `upgrades.switch` is 10 with the guard, not 4 (finding 2) |
| Step 6 leftovers: `ai/paths` gate 2 whole matches (throws under the step 5 guard), `matchSetup` item 58 Ladder-only | 2 | the matchSetup one yes; the gate 2 one only partly (finding 2) |
| Step 4's manifest (`tests/integrity/ids.test.ts`: `turret.path.heavy`, `turret.path.tar`) | 1 | yes, as an open either/or (finding 3) |
| Drop 1's own, still red with the paths off (`signatures3.hash` live and liveReachOff, `levelStepOff` 2, `levelStepOn` 1, `signaturePolish` 1) | 6 | yes, as "9 already failing from drop 1". R4 owns them |

So the report's list holds. Nothing failed that it does not name or explain, and order B is the cheaper order for the
reason it gives. R4's values stand, and the paths move the pins once.

### 3. No SIM_VERSION bump: agreed

- The sim's code does not change at the switch.
- In the order-B run with the switch on, `golden.test.ts` (01-19) passed and `counters:check` stays up to date,
  which is the report's argument.
- `replayCompatible` needs both `contentHash` and `simVersion` to match. The content hash moves (`ae96420f` becomes
  `59f260e1`, or drop 1 on the paths), so an old replay is refused as "older build" without a bump. A bump would only
  make every counter matrix stale.
- Saves hold no Council pick, so no save step is needed.
- An open match is settled as a Retreat on the next boot, as with any deploy. I did not repeat the report's
  save-and-replay scratch test; the code paths it names are the right ones.

### 4. The owner's text

- It is plain Danish with no em dash.
- The link `https://simnyborg.github.io/ageborn/preview/?dev=1&paths=1` works in a production preview build (built
  with `vite build --mode preview` from 3931202e and served as on Pages). It opens the game, not the dev list, with
  Battle on screen and no page errors. A fresh profile gets the training match first, while the owner's copied save
  goes to the Ladder as the text says.
- As the text itself notes, today's preview is built from `main-ipy06f`, which does not yet contain this branch. Until
  it merges, the link plays the pre-ruling pace.

### Findings (fix in the report before switch day; none blocks this package)

1. **Step 4's string move, as worded, deletes 52 strings that are still used.**
   - "Move the `research` block of `paths.en.json` into `content.en.json`, in place of the old picks" reads as
     replacing the block.
   - Done that way, `research.economy.granary/forage/market/bounty_hunters`, `research.defences.watchtowers/engineers`,
     `research.troops.infantry.weapons` and more disappear. War Council III keeps those picks, and their strings exist
     only in `content.en.json`. Three tests fail: `tests/integrity/strings`, `content/test/strings` and the overlay's
     own "every string key exists".
   - Fix the wording: *merge* `paths.en.json`'s `research` keys into `content.en.json`'s `research` (the paths' text
     wins where both have a key), then delete `research.defences.arsenal.*` and `research.defences.quick_loaders.*`,
     then remove the block from `paths.en.json`. Done that way, all three string tests pass.
2. **Step 5 and step 6 do not fit together yet.**
   - With step 5's guard (`withUpgradePaths` throws on a bot option or pace other than the content's),
     `tools/test/upgrades.switch.test.ts` fails 10 cases, not 4. Its subject, the `--upgrades` switch, no longer
     exists, so the file needs rewriting (or deleting with the flags), not repointing.
   - `src/ai/test/paths.test.ts`'s gate 2 whole-match test still throws after the whole file reads
     `contentBeforePaths`. The whole matches build their sides from the live content through `./helpers`.
   - Say exactly what that test plays after the switch. It could be `contentFor({ signatures: 1 })` with paths off,
     or `withUpgradePaths(contentBeforePaths, 'calm')`, plus the helper that needs it. Otherwise step 6's "198 green
     but two" does not reproduce.
3. **Step 4's manifest is left as an either/or**: "add the two ids to `src/visuals/manifest.ts`, or let
   `tests/integrity/ids.test.ts` read the council marks' table". `ids.test` fails until someone picks one. Decide now
   and name the owner, since both files belong to other packages. The council-marks table
   (`COUNCIL_MARK_VISUALS`) is the better source, so the ids live in one place.
4. **nit: "på langs" in the owner's text.** Plain Danish for landscape is "liggende" (or "vend telefonen på tværs").
   Suggest: "Link (på telefonen, liggende):".
5. **nit: step 1's precondition.** "drop 1 live (R4 done)" should say "with R4's own failures already repointed".
   In rehearsal B, six of drop 1's tests (`signatures3.hash` 2, `levelStepOff` 2, `levelStepOn` 1,
   `signaturePolish` 1) are still red with the paths off, and the paths commit must not be the one that moves them.
