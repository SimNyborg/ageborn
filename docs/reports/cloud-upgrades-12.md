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
| 3. UI | done | `c78eb482` |
| 4. Measurements and tuning | done (measured; rank III one age later kept after the review) | `8a445ab2`; review round in the commit after `0af2e97b` |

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

### phase 1 round 1 (FIX), answered in the commit after `37ceb820`

1. Hash tags: the turret path hashes under −121, the side's `miracleAge` under −122 and a projectile's `path` under
   −123 (`src/sim/hashState.ts`), a block of their own beside MINT-42's −42; A.9 says so. Goldens and replay pass
   (switch off hashes nothing new), and the switch-on tests pass.
2. Banners: "War Drums and Rally reach 50% further."
3. Phalanx: "Infantry gain Brace: immune to knockback and charge bonuses."
- N1: the event mapper's comment now names `src/render/councilMarks.ts` (built in phase 3), which draws the marks
  from state.
- N2: noted, no action.

### phase 1 round 2 (PASS), nit folded into the commit after `1bf70dcd`

- Phalanx's Brace now stops an Overrun like a card's Brace: `overrunPassable` (`src/sim/systems/overrun.ts`) also
  returns false for `pathBraced(e)`. New test in `src/sim/test/signatures2b.overrun.test.ts` (a bonker passes before
  Phalanx and stops it after). Off the switch nothing changes (no unit has a path effect); all 56 sim test files pass,
  goldens included. A.9's table lists `overrun.ts`.
- `origin/main-ipy06f` is merged into the branch (`baa8599e`). It conflicted in ten files, all with the lead-a-troop
  prototype (item 28) and `docs/decisions.md`: the hash tags (lead's −71/−73 beside ours, −121 to −123), the state
  and observation fields, the event mapper's silent cases, the proxy ids, the sim-cli flags and report title, and
  `damage.ts`, where Phalanx's brace now sits inside the strike's bonus rule (a strike still hits braced troops, as
  item 28 wants). Every resolution keeps both sides. After the merge: typecheck, lint and build clean; the full suite
  passes (462 files, 9,998 tests, 2 skipped), goldens and replays included.

### phase 3 round 1 (FIX), answered in the commit after `d384a107`

1. *Tray pips clipped two-line names:* the pips are now a short row under the class icon, filling left to right as
   in the popover (`src/ui/hud/paths.css`). On the tightest phone trays, where the icon drops under the price, the row
   sits beside the icon on its left with 6 px pips; on the 667 x 375 tray (no names) at the card's foot; and the pips
   step aside while a card shows its wait. Measured in the seven-troop tray at 844 x 390: the row ends 4 px above the
   first line of "Hunting Wolves" and "Sabertooth" (2 px at 800 x 360). New `tests/e2e/councilPips.spec.ts`: 14
   checks (667 x 375, 800 x 360, 812 x 375, 844 x 340, 844 x 390, 852 x 393 and 1280 x 720, in the four-troop tray
   and the tightest tray). It injects `CardPips`' markup into each card of a production tray (the overlay is dev only)
   and fails when the row touches a word of the name, the price or the class icon, or leaves the card. All 14 pass
   on the new CSS and all 14 fail on the old one. New `src/ui/hud/test/cardPips.test.tsx` pins the markup the spec
   injects. The spec checks the name's words, as hud.spec does for the class icon, not the whole name box. The box's
   top 12 px is the scrim's fade: the class icon already sits on it in those trays, and no pip fits between the price
   and that fade on a 48 px card. A.6 "As built" says so.
2. *Phase 1 items 1-3:* answered in `d384a107`, which came after the judged head `37ceb820` (see the section above).
- N1: the contact sheet now waits for P3's marks bundle (`levelMarksReady`, when the provider has it) before it
  draws, so `t=400` freezes with P3's marks on. Not tried against `p3-marks` here (that branch is not merged into
  this one).
- N2: kept as cut. The base wall courses (Thick Walls, Keep Walls) and the turret bands are not drawn in the
  prototype; listed under "Not done yet" so the owner check knows that the two base picks show only in the Council
  sheet and the base's HP.
- N3: the lane stamp is stronger. The turret squashes 14% (was 8%) over 100 ms and springs back past its height,
  eight wider dust puffs kick out (was six), and the plate pip pops from 1.6 (was 1.35). The final look waits for the
  art pass.

### phase 3 round 2 (PASS), nits answered in the commit after `38cef305`

- N1: a card counting its gold wait no longer hides its pips. They stay at opacity 0.35 and drop to layer 2, under
  the wait pill, wherever a small card brings the two together (`paths.css`). `councilPips.spec.ts` now also checks
  this on every size and tray (opacity 0.35, under the pill); 14/14 pass on the production build.
- N2 (the dark pill crosses the portrait's face on phone trays): left for the art pass, listed under Not done yet.
- N3 was already fixed in `b25db42e` before this review landed: `overrunPassable` returns false for a foe braced by
  Phalanx (`src/sim/systems/overrun.ts:35`), with a test in `signatures2b.overrun.test.ts`.

### phase 4 round 1 (FIX), answered in the commit after `0af2e97b`

Same runs as phase 4 (`balance --mode smoke --mirror 800 --tier 5 --seed 101 --upgrades 1`, 4 workers); the
re-run of the baseline reproduced phase 4's mirror numbers exactly (the sim and the bots are unchanged).

1. *Gate 5, measured:* the metrics now count the rank III turret forks (`rankBranches`), the mirror tallies every
   Council pair (picks started and kept) and the fork (`pickPairs` in `tools/lib/upgrades.ts`), `balance` prints them
   as a table and gates the least-taken side of a new pair bought 40+ times at 25% (`mirror.<format>.pickBalance`).
   **Gate 5 fails.** Smaller side's share, Short / Standard / Full (pairs bought under 40 times left blank):

   | New pair | Smaller side | Short | Standard | Full |
   |---|---|---|---|---|
   | Economy III: Guildhall / Levy | Guildhall | 0% (71) | 0% (151) | 0% (190) |
   | Command III: Quartermasters / Last Stand Drill | Last Stand Drill | 1.1% (181) | 3.8% (394) | 5.3% (588) |
   | Heavy III: Juggernaut / Breaker | Juggernaut | 17.9% (162) | 14.9% (308) | 16.9% (360) |
   | Infantry III: Veterans / Phalanx | Phalanx | 19.4% (263) | 18.4% (461) | 22.6% (531) |
   | Ranged II: Fire Arrows / Pierce | Pierce | - | 18.3% (71) | 20.5% (122) |
   | Anti-armor III: Tank Killers / Harriers | Harriers | 12.5% (96) | 24.2% (260) | 30.7% (394) |
   | Ranged III: Marksmen / Quick Nock | Marksmen | - | - | 37.1% (62) |
   | Defences I: Watchtowers / Thick Walls | | 47.5% (40) | 35.2% (54) | 50.0% (94) |
   | Command II: Standing Orders / Master Gunners | | 48.3% (460) | 49.5% (749) | 47.8% (1,044) |
   | **Turret fork: Heavy Shot / Tar Shot** | Heavy Shot | 38.4% (229) | 40.8% (502) | 36.1% (620) |

   Support III, Defences II-III and Ranged III in Short and Standard are bought too rarely to judge (under 40). The
   bots choose by `aiHint` and counter scoring, so this is an AI question, like gate 2; no number was changed for it.
   Several live pairs are as lopsided (Granary 100% against Forage, Market 99%), which is not new.
2. *Gate 6, measured:* 40 tier V mirror Full Wars in one thread, run twice; each match then replayed and timed
   alone (the sim's time, as the B3 bench reads it):

   | Full War, 40 matches | Sim only: median | p95 | Whole match with both bots: median | p95 |
   |---|---|---|---|---|
   | paths on (two runs) | 140 / 138 ms | 243 / 228 ms | 828 / 828 ms | 1,284 / 1,134 ms |
   | paths off (two runs) | 121 / 108 ms | 183 / 156 ms | 524 / 512 ms | 775 / 765 ms |

   **Gate 6 passes** for the sim (far under 850 ms). With the bots thinking, a Full War on the paths takes a median of
   828 ms and a p95 over 1.1 s (+60%; the matches also last 13:19 against 11:29 on average in this sample). The
   bots' rank reads are where to profile before switch-on.
3. *Rank III one age later (kept):* run on Standard and Full (800 each) as a content patch, then moved into the
   overlay (`councilThree.unlockAt`; a 40-match check plays identically with and without the patch).

   | Format | Run | Median | Final Bell | Upgrade share | Buys | Side 0 score |
   |---|---|---|---|---|---|---|
   | Standard | off (today) | 10:33 | 8.1% | - | - | 48.9% |
   | Standard | on, phase 4 | 11:01 | 9.3% | 19.7% | 9 | 47.7% |
   | Standard | on, rank III later | 10:48 | 8.6% | 19.6% | 9 | 49.6% |
   | Full | off (today) | 14:31 | 2.3% | - | - | 53.1% |
   | Full | on, phase 4 | 15:05 | 5.8% | 19.8% | 11 | 48.1% |
   | Full | on, rank III later | 14:56 | 4.5% | 20.0% | 12 | 48.9% |

   Gate 3: the medians now pass in both formats (+15 s and +25 s); the Final Bell is within noise in Standard
   (+0.5 points) and still above today's in Full (+2.3 points, about 2.5 standard errors). Exploit rows on Standard
   with the change: `no_upgrades` 28.0% [20.1, 37.5] (unchanged), the three turtles 0%. It moves every gate 3 number
   the right way and costs nothing elsewhere, so it is kept; A.3 rule 3, A.7 and `docs/decisions.md` say so.
- *Gate 2, for the owner (4.3):* no price lever moves the share, because the bots rank turrets only while they
  defend and how much they research is set by their plan. Two proposals, neither measured yet: (a) an AI rule that
  ranks a turret in calm moments (spare gold, no wave to answer); (b) a shorter research gap per tier for the bots
  (`researchGapTicks`, A18.5.8). (a) touches only the turret side and is the closer fit to "1 coin in 4". Written in
  A.7.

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

## Measurements (phase 4)

Every run is `npx tsx tools/sim-cli.ts <cmd> --mode smoke --workers 4`, with `--upgrades 1` (on) against the same
run with `--upgrades 0` (off). Balanced mirror = tier V, General Echo, seed 101, `--matches 0 --no-scenarios`, 800
matches per format unless said. New in the tools for this phase: the metrics count turret ranks and their gold
(`turretRanked`), the mirror reports the upgrade share and purchases under the switch and gates them (A.7 gate 2), the
proxies rank their turrets on the overlay (`turretRanks`; Arsenal maps to rank I, Quick Loaders to rank II), and the
rows `no_upgrades`, `turret_rank_turtle` and `keep_turtle` exist (the turtles in the turtle band).

**Balanced mirror (800 per format):**

| Format | Run | Median | Final Bell | Research share | Upgrade share | Buys per side | Side 0 score |
|---|---|---|---|---|---|---|---|
| Short | off | 7:21 | 3.6% | 16.8% | - | 5 | 47.7% |
| Short | on | 7:20 | 3.9% | 16.3% | 19.2% | 6 | 48.5% |
| Standard | off | 10:33 | 8.1% | 17.1% | - | 7 | 48.9% |
| Standard | on | 11:01 | 9.3% | 16.7% | 19.7% | 9 | 47.7% |
| Full | off | 14:31 | 2.3% | 17.6% | - | 9 | 53.1% |
| Full | on | 15:05 | 5.8% | 16.9% | 19.8% | 11 | 48.1% |

Headless speed (Short plus Full mix, 2,006 matches, 4 workers): 339 ms per match off, 485 ms on (+43%). The Full War
alone was not timed; at this ratio it stays under the 850 ms of gate 6, but the cost is real (see "Open").

**Exploit rows** (tier VII, 100 per row and format): `no_upgrades` vs the upgrading Balanced script wins 29.0%
[21.0, 38.5] Short and 28.0% [20.1, 37.5] Standard (off, `no_research` won 51.0% Short and 27.0% Standard).
`turret_rank_turtle`, `keep_turtle`, `tech_turtle`, `fallback_turtle` and `turret_turtle` all win 0.0% [0.0, 3.7]
against tier VII in both formats, with the switch on and off alike (a live finding, not caused by the paths), and
never reach the Final Bell. `few_then_evolve` passes on (8.5% / 9.0% vs Normal, 2.0% / 1.0% vs Hard).

**Strength** (smoke, Short and Standard): on 31 pass, 2 fail (tier 8 vs 6 Short 52.5%, tier 10 vs 8 Short 52.5%);
off 3 fails (tiers not strictly rising in Short, tier 10 vs 8 Short 40.0% and Standard 52.5%). 40 matches per pair,
so the two runs are alike within their noise.

**Go/no-go (A.7):**

1. `no_upgrades` at most 30%: **pass** (29.0% / 28.0%, both near the line).
2. Upgrade share 20-30% Standard, 15-25% Short; 10-16 buys Standard: Short **pass** (19.2%); Standard **fail by a
   hair** (19.7%, 9 buys). The owner's "about 1 coin in 4" is closer to 1 in 5 today.
3. Final Bell not above today's, medians within ±30 s: Short **pass**; Standard median +28 s and the Bell +1.2 points
   (within noise at 800 matches); Full **fail** (median +34 s, Bell 2.3% → 5.8%).
4. Turtles at most 45% and at most 50% at the Bell: **pass** (0%, as live).
5. Each side of a pair or fork taken at least 25% by tier V: **not measured** (the tools have no per-pick report yet).
6. First-mover 47-53%: **pass** everywhere on (it improves Full from 53.1% to 48.1%); Full War under 850 ms: see above.

**Tuning tried (numbers only, each reverted, Standard 800 unless said):**

| Change | Upgrade share | Buys | Median | Bell |
|---|---|---|---|---|
| none (prototype numbers) | 19.7% | 9 | 11:01 | 9.3% |
| turret ranks 75 / 150 / 225 (lever 2) | 19.7% | 9 | 11:05 | 8.9% |
| bot turret-rank score 7,000 → 10,000 | 19.7% | 9 | 11:04 | 11.0% |
| default General turret-rank bias 0 → 3,000 | 19.6% | 9 | 11:04 | 11.5% |
| rank III 250 → 315 (lever 3), Standard / Full | 19.2% / 19.3% | 9 / 11 | 11:01 / 15:05 | 10.5% / 5.1% |

Why nothing moved: the bots rank a turret only when they defend (the turret weight is near zero while they lead), so
a cheaper rank or a higher score does not make them buy more, and the research count (7 in Standard) is set by the
bot's plan, not by price. A probe of 24 Standard mirrors showed it plainly: in most matches one side buys 3-6 ranks
(the side behind, at the underdog price) and the other buys none. The prototype numbers are therefore kept as
designed; no lever was committed.

**What would reach the targets (for the owner or the next builder):** the share and the buys need the bot to rank in
calm moments too (an AI rule, not a number, which the brief kept out of phase 4); the longer Full War is the paths'
extra defence, and the next lever to try is "rank III one age later". Both are listed under "Open".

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

- Phase 4 open: the bots' upgrade share is 19-20% (target about 25%) and Standard buys 9 (target 10-16), for the
  owner (gate 2 proposals above); gate 5 fails on six new pairs (an AI question); with rank III one age later the
  Full War's Final Bell is still 4.5% against 2.3%; the overlay costs about 43% headless
  speed (the AI's rank reads are the first place to profile).
- Phase 3 limits: no wall courses on the base for Thick Walls and Keep Walls (the owner check sees those two picks
  only in the Council sheet and the base's HP); no turret bands; no rank-up sound of its own; the contact sheet
  does not show P3's art marks (other branch); on phone trays the pips' dark pill crosses the portrait's face
  (an art-pass note, phase 3 round 2 N2).

## Questions

- `.gitignore` ignores every `reports/` folder (for tool output), so `docs/reports/` is ignored too. This report is
  force-added (`git add -f`) at the path the brief names; `.gitignore` itself is not changed. If the orchestrator
  wants reports tracked normally, a `!docs/reports/` line next to `!docs/art-round/reports/` would do it. MINT-42's
  phase 0 commit seems to have missed its report for the same reason.
