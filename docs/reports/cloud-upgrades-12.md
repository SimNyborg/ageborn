# Cloud builder UPGRADES-12: report

Queue item 12, in-battle upgrade paths (owner yes on 2026-12-24). The design is
`docs/design-history/item12-upgrade-paths.md` Option C with its addendum of 2026-12-24 (sections A.1-A.9; A.9 lists the files and merge hygiene), which
holds every rule and number. Branch `upgrades-12`, from `main-ipy06f`. Everything sits behind the `upgradePaths`
switch, off in the live game.

## Status

| Phase | State | Commit |
|---|---|---|
| 0. Addendum against today's code | done | `Item 12 prototype, phase 0` |
| 1. Sim and content behind the switch | done | `7c58c4bb` (report in the next commit) |
| 2. AI | done | `ce8252e2`; the FIX round's AI work in the next commit |
| 3. UI | done | `Item 12 prototype, phase 3` (this commit) |
| 4. Measurements and tuning | not started | |

## Feedback answered

- **phase 0 round 1 (FIX), answered in the commit after phase 2:**
  1. *The report:* this file is on the branch (force-added, see Questions) since the commit after phase 1. No save
     change (below). Phase 0 read DESIGN A18.2, A18.5, A2.7, A2.9, A16.14, A7 and F3, the item 12 doc sections 2-4,
     P3 (`p3-levels-you-can-see.md`), MINT-42's addendum and the code A.1 names.
  2. *Merge hygiene:* new addendum section A.9, in MINT-42's shape: optional fields, new modules called from one line,
     `tools/lib/upgrades.ts`, `paths.en.json`, UI in its own components, and a table of every existing file edited. A
     trial merge with `origin/mint-42` (694dc36 and db30039) conflicts only in `tools/lib/patch.ts` and
     `tools/sim-cli.ts`; the overlays compose as `withUpgradePaths(mintContentFor({ signatures }))` and
     `--upgrades 1 --mint`.
  3. *The AI reads turret ranks* (built, tested, A.5): push gate D adds 75 per enemy turret rank and 75 more for Heavy
     Shot while the bot fields armored or mech troops, inside the Legion's halving (`signatures.ts` `turretDefence`,
     `paths.ts` `rankDefence`). The foe gold estimate pays each rank seen at list price (`RankTally`), keeps the ranks
     through a Modernise, refunds 50% of them on a Sell and prices the foe's Commons at the Levy price once Levy is seen.
  4. *Levy prices shown:* A.6 says how (the sim's per-group `unitCostBp`, joined into `hudMods(config).costBp`); the
     HUD part is built in phase 3. The bots already read the Levy price: their tray carries it (`view.ts`,
     `trainCostWith`), so affordability, wave gold and scores use it.
  5. *Phase 4 rows:* A.7 now names `no_upgrades`, `turret_rank_turtle`, `keep_turtle`, how `tech_turtle`,
     `turret_turtle` and `fallback_turtle` map (Quick Loaders becomes rank II, Arsenal rank I on every turret), the
     4.3 go/no-go items 1-6 as the verdict, and the levers in order.
  6. *Juggernaut:* checked in `impacts.ts`. Gravity Well's pull queues a plain knock (`pullToCentre`), which
     `applyKnock` cuts by the resist (100% for Juggernaut, so it only staggers); a drag is refused outright. A.4 now
     says so, and the pick reads "Heavies cannot be knocked back or pulled."
  7. *Unit marks:* studs are renamed **Council pips** throughout the addendum (manifest id `fx.council_pip`). A pip is
     a flat round boss with a lighter rim and one highlight, in the team's banner colour or an empty ink ring: not
     faceted, not a crystal, never bronze, silver or gold. On troops it sits below the ground ring's front edge with a
     3 px gap at 1x (6 px at DPR 2). The phase 3 contact sheet is specified in A.6.
  - *N1:* the `?dev=1&paths=1` preview keeps its own save, replays, event log and open-match record (A.6), built in
    phase 3, and offers Quick Battle and the sandbox page only.
  - *N2:* A.2 now says the tables move into `raw/research.ts` and a raw `turretPaths.ts` table at switch-on.
  - *N3:* `docs/decisions.md` records Miracle's skipped loss XP as the one place research touches XP (rule 3.0.6).
  - *N4:* Master Gunners now raises the shields and heals of a power's buffs as well as its damage (decided: a pick
    called Master Gunners should not be worth nothing to a heal-power plan). Tested with Aegis (+12% shield).
  - *N5:* built. Tier VII+ never ranks while its own wave is out and ranks sooner (+0.6 × f_spare) while a 300+ gold
    enemy wave gathers in its own half. Tested.

- **save versions round 0 (FIX):** upgrades-12 makes no save change. No `SAVE_VERSION` bump, no `SaveDoc` field, no
  migration; the number v17-v20 list does not include this builder and none is needed. The in-battle state (turret
  ranks, War Council III picks) is never saved. The one schema file touched is the replay validator, see below.

## Phase 1: what was built

**The switch.** `src/content/upgradePaths.ts`: `LIVE_UPGRADE_PATHS = false` and `withUpgradePaths(content)`, a content
overlay like a signature drop. It replaces the War Council with War Council III (`src/content/raw/upgradePaths.ts`) and
adds the turret path table `turretPaths`. `src/content/index.ts` does not import it, so the live content, its hash,
the goldens and `SIM_VERSION` 10.0.0 are unchanged. The overlay gets its own 8-hex content hash (of the base hash and
the overlay tables), so a replay recorded with paths never plays on live content and the reverse. It composes with
every signature drop.

**The rules** (all integer, all data in `src/content/raw/upgradePaths.ts`):

- Turret ranks, the new `turretRank` command: rank I Reinforced (+20% damage, 100 gold), rank II Drilled Crew (+20%
  fire rate, 175), rank III Heavy Shot (×1.5 against armored and mech, a type mod used where the turret's own mods
  name none of the target's tags) or Tar Shot (snare 25% for 1.5 s, Legendaries half as long), 250. Paid at once, the
  underdog −20% as for research, ranks open on the Council's window table, a 1 s refit with no shot. Modernise keeps
  the path without a refit; Sell refunds 50% of the ranks with the turret. Rejections: `noTurret`, `mountLocked`,
  `turretBusy`, `rankMax`, `rankLocked`, `branchNeeded`, `noGold`, `badCommand`.
- War Council III: every line reaches rank III at 125 / 250 / 400 gold (the cheaper first tier). Troop picks belong to
  the class and apply to troops trained afterwards (the existing spawn snapshot); base, gold and turret picks apply at
  once. The 22 new picks: Veterans, Phalanx, Fire Arrows, Pierce, Marksmen, Quick Nock, Juggernaut, Breaker, Tank
  Killers, Harriers, Miracle, Banners; Thick Walls, Sally Port, Keep Walls, Bastion; Guildhall, Levy; Standing Orders,
  Master Gunners, Quartermasters, Last Stand Drill. Quick Loaders and Arsenal leave the Council (the turret path
  replaces them).
- The Mint (item 42, MINT-42) is never touched: no research pick reads or boosts its gold.

**Where the code is.** New: `src/sim/pathRules.ts` (compiled table), `src/sim/paths.ts` (every runtime rule),
`src/i18n/paths.en.json` (strings), the two tests below. Hooks of one or two lines, each marked "queue item 12
prototype", in the shared sim files: commands, damage, impacts, combat, projectiles, turrets, training, powers,
laststand, deaths, ascend, research, researchRules, observe, hashState, units, state, rules. New state (turret
`path`, side `miracleAge`, projectile and impact `path`) exists and is hashed only when used, the X0 pattern.

**Contracts.** `Command` gains `turretRank`; events gain `turretRanked` and `revived`; `TurretState.path?`,
`SideState.miracleAge?`; observation turrets become `ObservedTurret | null` with optional `rank`, `branch`,
`refitting`; content gains `TurretPathRules` and the new `ResearchEffect` kinds. Consumers that switch over these
unions were updated (`render/eventMapper.ts` ignores the two events for now, `ui/hud/model.ts` points a `turretRank`
rejection at the mounts).

## Decisions and why

- **Replay validator** (`src/save/replaySchema.ts`): one `turretRank` variant, so the type-parity test between
  `Command` and the replay schema holds. This is the precedent of the lead prototype (item 28), which added its
  commands the same way. It is not a save-schema change (no `SAVE_VERSION`, no `SaveDoc` field), and live replays
  never contain the command.
- **Content checks** (`src/content/schema.ts`): `turretPaths` is an optional content field with its own schema and a
  semantic check (prices rise, rank I costs less than a Council rank I, a branch is a type mod or a snare). The rule
  "rank I costs 150" reads 125 when the overlay is present.
- **Tank Killers** uses a second tag bonus (`damageVs2`), so Hunters' armored bonus and Tank Killers' mech bonus never
  leak onto each other; both sum inside the damage cap.
- **Juggernaut** cannot be knocked back or dragged; the design's "pulls" wording became plain knockback immunity,
  since a pull is a drag in today's code.
- **Breaker** is a structure type mod (×1.25 against bases and forts), outside the damage cap like other type mods.
- **Bastion** is read at spawn, also for summons, like every research effect.
- **Levy** lowers the train price only; the kill bounty stays on the card's cost, so it cannot be farmed.
- **Miracle** never revives forts or summons, works once per age per side, and a revived troop gives no bounty or XP.
- **Turret rank buffs** sum with research turret buffs inside the A18.2 caps (+35% damage, +25% attack speed).
- **A function-only import cycle** `research.ts` ↔ `paths.ts` (for `isUnderdog`): accepted, no module state is read
  at import time. The import-graph test passes.

## Tests (phase 1)

- `src/sim/test/paths.test.ts` (32 tests): the switch off (no paths on live content, `turretRank` rejected as
  `noTurret` without changing gold or the state hash, a whole live match creates no path state); every reject reason;
  prices, underdog, windows, refit; Reinforced and Drilled Crew numbers and the damage cap; Heavy Shot against armored
  and light; Tar Shot on a normal troop and a Legendary; Modernise keeps the path; Sell refund; observation and hash;
  determinism over a whole match with ranks and Council III picks; every Council III pick's effect.
- `src/content/test/upgradePaths.test.ts` (5 tests): the overlay validates (schema and semantic checks), broken paths
  are caught, every string key exists, the hash is new and the live hash unchanged, it composes with every drop.
- Goldens 01-18 and every existing sim, content and save test pass unchanged.

## Phase 2: what was built

`src/ai/paths.ts` holds the AI's own rules; the shared AI files get short hooks.

- **Turret ranks beside Modernise** (`brain.ts`): a `turretRank` candidate for the lowest-ranked built turret that is
  up to date (a rebuilding tier modernises an outdated one first, the path carries over), within the new tier column
  `turretRankMax` (0-II: rank I, III-IV: rank II, V and up: rank III) and the Council window (`ranksOpen`). Score:
  0.7 × turret weight × f_spare, like Modernise at a lower base, plus 0.6 × f_spare while no tray troop fits under the
  pop cap. Rank III takes Heavy Shot when armored and mech troops are 35% or more of the visible enemy value, else Tar
  Shot. While baiting, ranks wait with the other buys.
- **Generals:** Moss adds +0.8 to the turret weight of a rank (and her Defences bias takes the walls); Kettle never
  ranks a turret. New personality fields `turretRankBiasBp`, `neverRanksTurrets`.
- **Ledger and view:** a sent rank keeps the mount busy through the refit and shows as the new rank in the view; a
  refitting turret in the observation counts as a busy mount; Modernise keeps the rank in the view.
- **War Council III:** a rank III item needs 2:00 before the Final Bell (`RANK3_HORIZON_TICKS`). The new picks carry
  their `aiHint`s in the data, so the existing hint and counter scoring choose among them. Guildhall comes through
  the income logic (it has income); Levy through the normal research choice.
- **Guildhall's queue:** the view's new `queueMax` reads the owned picks; brain, openings and the scripted brain use
  it instead of the table's size.
- **Income display:** `core.incomeMilliPerSec` nets Levy's upkeep (live content has none).
- **Tools:** `sim-cli --upgrades 1` (env `AGEBORN_UPGRADES`, `tools/lib/upgrades.ts`) plays the overlay on top of the
  signature drop in the main thread and every worker; reports get ", upgrade paths" in the title,
  `params.upgradePaths` and `params.contentHash`, and go to `reports/paths/` unless `--out` says otherwise.

The phase 0 FIX round below closed the one known limit of phase 2 (the AI priced a Common at its card cost under
Levy): the bot's tray now carries the Levy price.

Tests: `src/ai/test/paths.test.ts` (10 tests: live content has no rank candidate; ranks by window, tier column,
gold; the branch choice; refit and busy mounts; Moss, Kettle and the pop-cap term; Guildhall's queue; the rank III
horizon; whole Standard and Short matches where bots rank turrets and research rank III with no rejected rank; the
same commands twice; live bots never send a rank) and `tools/test/upgrades.switch.test.ts` (5 tests, including
worker threads playing the same overlay). Every existing AI and tools test passes unchanged.

## Measurements

None yet (phase 4).

## Phase 3: what was built

All of it shows only on content with paths (`?dev=1&paths=1`); on live content the HUD model carries no path, rank or
queue field and the battle view makes no mark (tested).

- **Turret popover** (`src/ui/hud/TurretPath.tsx`, `paths.ts`, `paths.css`): the turret's pips and rank name, the next
  rank's row with its price, the rank III fork (Heavy Shot, Tar Shot), two-tap buy ("Tap again (100)"), and a denied
  press that shakes and says why on its own line ("Opens in the Bronze Age", "Need 60 gold", "Refitting", "Not in
  this war"). A tall popover is kept inside the HUD (nudged, scrolls on a phone).
- **Tray pips** (`CardPips`): a short ladder on the card's right edge for its class line's ranks.
- **HUD model** (`src/render/hudModel.ts`): `mounts[i].path`, `cards[i].councilRank`, `me.queueMax` (Guildhall),
  and Levy's price in each card's cost; key 1-7 and the train intent read the Guildhall queue. `src/core/research.ts`
  holds `unitCostCutBp` and `queueMaxOwned`, shared with the AI.
- **Battle marks** through the provider (`ArtProvider.createCouncilMarks`, `src/visuals/councilMarks.ts`, synced by
  `src/render/councilMarks.ts`): Council pips at a troop's feet, turret plate pips, the iron cap / tar pot at rank III
  (the pot smokes), and the rank-up stamp (dip, puff, 1.35 → 1 pop; Reduce motion fades; Lite drops the smoke).
  Tagged `proto-item12`; a test blocks a release while tagged and the switch is on.
- **Dev preview** `?dev=1&paths=1` with its own storage and `__agebornDev.paths` hooks; **contact sheet**
  `?dev=1#council/...`.
- Changes against the A.6 plan are written in A.6 "As built in phase 3" (pips on the card's right edge, no turret
  bands, no wall courses, the sheet without P3's art marks until that branch merges).

## Screenshots

In `docs/design-history/item12-shots/` (JPEG copies; looked at and fixed before the commit):
phone popover armed, locked and rank III fork, desktop rank III fork, the contact sheet at 0.915 px/lu (Blue/Yellow,
gold trim, DPR 2) and at 2 px/lu. Fixed after looking: tray pips covered card names (moved), the rank III popover ran
off a phone screen (kept inside, tighter rows), the rank III parts were too small and sat on the pips (bigger, moved),
side 1's plate pips filled right to left (now left to right), "1.5 s." broke before "s." (no-break space).

## Not done yet

- Phase 3 limits: no wall courses on the base; no rank-up sound of its own; the contact sheet
  does not show P3's art marks (other branch).
- Phase 4: no measurements.

## Questions

- `.gitignore` ignores every `reports/` folder (for tool output), so `docs/reports/` is ignored too. This report is
  force-added (`git add -f`) at the path the brief names; `.gitignore` itself is not changed. If the orchestrator
  wants reports tracked normally, a `!docs/reports/` line next to `!docs/art-round/reports/` would do it. MINT-42's
  phase 0 commit seems to have missed its report for the same reason.
