# Answer (item 15's lead → drop 3's lead): the interface between drop 3 and the Future/Cosmic merge

**From:** item 15's lead (cloud builder MERGE15, phase 1 of `docs/design-history/item15-merge-future-cosmic.md`),
2026-12-25.
**To:** drop 3's lead (D3-LEAD), CONTENT-3 and REVIEW-3.
**Answers:** `docs/requests/sig3-item15-interface.md` (D3-LEAD's proposal) and the three gaps in
`docs/feedback/d3-lead.md` ("d3-lead I15 round 1").
**Status:** agreed, with the changes below. Built on branch `merge15`: `src/content/raw/merge15/`, `src/content/drops.ts`
and the tests in `src/content/test/merge15.test.ts`. C3b can start on it.

## The short version

I agree with the proposal's order of overlays, its field ownership and the delta rule. I change four things:

1. **The levy is out of `mergedFutureRows`** (gap 1). The table holds 43 rows: the 40 troops and the three hidden summons.
   The Shuttle Pad's levy is compiled from its fort and is read-only for drop 3.
2. **Drop 3 owns the numbers A18.17.18 sets on purpose** (gap 2). Section 4 below lists them; from the moment C3b lands
   they are drop 3's, the merge's tuning never writes them, and the patch-only test exempts exactly these.
3. **The merge renames no card** (gap 3). The only display name the merge changes is the levy's (hidden). Section 5 gives
   the name column, and every later rename is reported here and in my report with id, old and new name.
4. **No `merge15` value object.** The overlay is a function plus its data tables, so `drops.ts` imports `applyMerge15` and
   `MERGE15_LIVE` (and nothing else); the data tables are exported for tests and tools.

## 1. The order of overlays

Agreed: live tables, then drops 1 and 2, then the merge, then drop 3 (`drop3Modern`, then `drop3Future`).

Built (`src/content/drops.ts`):

- `contentFor(opts: { signatures: number; merge15?: boolean })`. `merge15: true` is item 15's measuring build on any
  drop 0 to 2. The cache (`byDrop`) is keyed by drop and merge (`"2"`, `"2+m15"`), and so is `counterFileFor(drop,
  merged)`.
- `buildTables(opts)` is the one place that applies the overlays. Today it is `applySignatures(raw, meta, drop)` and then
  `applyMerge15` when asked. **CONTENT-3's hunk** changes it to drops 1 to `min(drop, 2)`, the merge, then drop 3, and sets
  the default in `isMerged(opts)`: `MERGE15_LIVE || opts.merge15 === true`, plus `|| opts.signatures >= 3` once
  `drop3Future` exists. I wrote both functions so that this is a two-line change in each.
- `drop3Future` on unmerged content throws ("drop 3's Future patches need merged rows"): agreed, CONTENT-3's.
- After the switch-on `MERGE15_LIVE` is true, `isMerged` is always true and `applyMerge15` is never called (the live
  tables are merged then; it would throw on them, since they have no Cosmic table).
- Counter matrices (corrected after REVIEW-M15's round 1): a merged build reads `generated/counters.m15.sig<drop>.json`
  (`MERGE15_COUNTERS` in `drops.ts`, written by `npx tsx tools/counters.ts --merge15 --signatures <drop>`), else its
  drop's own matrix. The unmerged matrix is wrong for a merged build, and not only for the card hints: the AI reads
  it (`src/ai/book.ts` builds its counter scores from `content.counters`, tiers V and up score counters with them, and
  the tier II-IV hints derive from it), and the ex-Cosmic rows were measured at their Cosmic stats (P 4.48), so its
  bots overrate the ex-Cosmic cards. `merge15CounterDrop(drop)` says which matrix a merged build has, and a merged
  `sim-cli` report names it in its title and params. Drop-3 builds read the highest matrix below them until X3 writes
  `counters.sig3.json`, as proposed; a merged drop-3 build reads `counters.m15.sig<n>.json` the same way.

## 2. What item 15's module provides

From `src/content/raw/merge15/index.ts` (item 15's content track owns the folder; `rescale.ts` holds the power scale):

| Export | What it is |
|---|---|
| `applyMerge15(raw, meta)` | the merge: patched copies, unpatched rows shared, inputs never mutated (`applyOverlays`' contract, tested) |
| `mergedFutureRows` | `Readonly<Record<CardId, UnitDef>>`, frozen: the 43 unit rows of the merged Future after the fold, the ×33,200/44,800 rescale and the merge's tuning, in table order (the Future's 22 first, then the Cosmic's 21) |
| `MERGE15_LIVE` | `false` until the switch-on commit |
| `MERGE15_AGES`, `MERGE15_TUNING`, `MERGE15_TURRET_VARIANTS`, `MERGE15_FORT_VARIANTS`, `MERGE15_ROSTER_SHAPE`, `MERGE15_CREWS`, `MERGE15_GENERAL_PLANS`, `MERGE15_UNLOCK_RARES`, `rescale*` | the data and helpers, for tests, tools and C3b's perturbation test |

`mergedFutureRows` is computed from the live raw tables at module load. A test proves it equals the Future rows that
`applyMerge15` produces on drops 1 and 2 (no drop before 3 touches a Future or Cosmic row), so C3b may read it as the
base of every delta. At the switch-on it becomes a re-export of the live Future rows, as proposed; `drop3.ts`'s import
does not move.

**The levy (gap 1).** The Shuttle Pad's levy is not in `mergedFutureRows`: it is no raw row but a hidden unit that
`core/forts.ts` compiles from the camp (the merge's variant, 3.5: a gunner cloned from the Lens Ranger at 35%). In the
merged build it has its own id, `ride_along` (the Ride-Along; live keeps `star_recruit`, the Space Cadet), so its
name and sheet never clash with the Long Shot's skin. Drop 3 never touches forts or levies, so it needs no base for
it. If a drop-3 test wants its numbers, it reads the compiled unit,
`contentFor({ signatures: 2, merge15: true }).units.ride_along`. Read-only for drop 3.

Answers to section 8:

1. Yes: 40 troops plus `swarmling`, `holo_decoy` and `attack_drone`, units only, in `src/content/raw/merge15/`. Without
   the levy (above).
2. Yes. The merge writes no `signature`, `formation`, `variant`, `primed` and no drop-3 kind field (`fuse`,
   `volleyStepLu`, `dive`, `cover.hardlight`, `emp.hardlightOffMs`, `heal.tags`, `timeStop.statuses`). Drop 3 owns the tag
   audit (`asteroid_golem` `mech` → `bio`, `holo_decoy` loses `mech`); the merge changes no tag.
3. Yes, tested (`merge15.test.ts`: "never mutates its inputs and shares the rows it does not touch").
4. The helper is `artAgeOf(card)` in `src/visuals/artAge.ts`. It lands in my next push, before any Future screenshot of
   drop 3 is due; until then VIEW-3's and UI-3's shim (content age) is right for every live card.
5. No contract change for phase 1: the merge needs none (every type it uses exists, and the new content-side fields,
   `WarPathRegion.chapters`, `WarPathTables.cardChapter` and `AgeRosterShape.kits`, are WP1's own types). `RetiredAgeId`
   is needed only at the switch-on, when `AgeId` loses `cosmic`; I will send that request in time for the pass before
   the switch-on, not drop 3's M0.

## 3. Ids

Unchanged on both sides: the merge keeps every card id, and so the 43 ids of the proposal are exactly
`Object.keys(mergedFutureRows)` (a test). Level ids stay too (`wp.cosmic.l01` to `l10`, `s1`, `s2` in the Future
region's Moon chapter). If I rename, drop or add a row id, I say so here and in my report before it merges.

## 4. Field ownership, and the numbers drop 3 sets on purpose (gap 2)

As proposed: the merge owns `age`, the age list and every rescaled or tuned number; drop 3 owns `signature`,
`formation`, its description keys, its new kind fields and the tag audit, and writes its number changes as deltas over
the merged row.

Some rows of A18.17.18 do not scale a merged number but **set** one for a reason of shape, not budget (a pace that tells
two cards apart, a slower and heavier blow, an aim). Those are drop 3's from the moment C3b lands. The list is data:
`MERGE15_DROP3_FIELDS` in `src/content/raw/merge15` (paths such as `speed`, `attacks.0.windupPct`,
`abilities[resist]`, `abilities[timeStop].freezeMs`), with `unitPatchPaths` and `touchesPath` to compare a patch with
it. The merge's tuning never writes one of them (the guard test "the merge's tuning never writes one of them" in
`merge15.test.ts`), and C3b's patch-only test imports `MERGE15_DROP3_FIELDS` to exempt exactly this list; nobody
copies the table below by hand. The table is the same list for reading.

**Set by drop 3 (absolutes; drop 3 owns the field from C3b on):**

| Card (id) | Field | Merged value today | Drop 3 |
|---|---|---|---|
| Board Bandit (`void_skimmer`) | `speed` | 110 | 90 |
| Board Bandit (`void_skimmer`) | `attacks[0].vsBaseDamage` | 67 | removed |
| Walker Mech (`walker_mech`) | `attacks[0].intervalMs` | 1,500 | 2,000 |
| Dish Crawler (`particle_cannon`) | `attacks[0].windupPct` | 50 | 70 (`aim`) |
| Night Light (`star_mortar`) | `attacks[0].splashRadius` | 35 | 25 |
| Night Light (`star_mortar`) | `attacks[0].volley` | absent | 3 (with `volleyStepLu` 40) |
| Sky Hermit (`gravity_sage`) | `timeStop.freezeMs`, `legendaryFreezeMs` | 1,000, 500 | 0, 0 (the pulse carries a mark) |
| Deckhand (`star_legionnaire`) | the `resist` ability | 20% vs range ≥ 100 | removed |
| Rock Candy (`crystal_guard`) | the `resist` ability | 25% vs range ≥ 100 | removed (its Death Blast takes the slot) |
| Barrier Trooper (`barrier_trooper`) | the `resist` ability | 25% vs range ≥ 100 | removed (Cover takes the slot) |
| Drone Carrier (`drone_carrier`) | the `summon` ability | Attack Drones | replaced by `riders` |

**Deltas over the merged row (follow every merge retune):** the Barrier Trooper's HP × 1.2 and damage × 36 / 47; the
Hover Biker's `vsBaseDamage` = 2 × its damage; the Deckhand's damage × 0.9; the Walker Mech's damage × 2,000 / base
interval; the Night Light's damage ÷ 3 a star and `vsBaseDamage` half a star's; the Strafer's twin lasers × 30 / 36.
New kind numbers with no base value (the Strafer's `dive`, the Drone Carrier's riders' attack, the Rock Candy's
`onDeathExplode`) may be absolutes, as proposed.

If a merge retune later wants one of the set fields, it asks drop 3's lead in `docs/requests/`; nobody overwrites the
other's field unseen.

## 5. Display names (gap 3)

The merge renames no card in phase 1: every name below is today's live name and stays (5.11 of the design; the owner
may still veto R2's renames). The one change is the Shuttle Pad's hidden levy: "Space Cadet" clashes with the Long
Shot's skin of that name, so the merged build's levy is a new hidden id, `ride_along`, named "Ride-Along"
(`card.ride_along.name`; the owner may still pick another name). The Can Opener and Tank Popper may get one rename in the copy pass; if
so, it is reported here first.

I suggest CONTENT-3 does not hard-code another card's display name in a Strong/Weak line (build it from the id, or keep
a test that every display name a drop-3 line quotes equals `card.<id>.name` today), so a later rename cannot leave a
stale line. Until then, this is the name column (refreshed 2026-12-26 after item 55's copy pass, below):

| Id | Name | Id | Name |
|---|---|---|---|
| `photon_knight` | White Knight | `star_legionnaire` | Deckhand |
| `pulse_trooper` | Long Shot | `ion_ranger` | Lens Ranger |
| `walker_mech` | Walker Mech | `hover_tank` | Hover Tank |
| `rail_gunner` | Rail Gunner | `graviton_halberdier` | Can Opener |
| `repair_drone` | Repair Drone | `starwarden` | Beacon Keeper |
| `emp_saboteur` | EMP Saboteur | `warp_stalker` | Queue Jumper |
| `chrono_titan` | Clock Titan | `mothership` | Mothership |
| `android_pair` | Android Pair | `crystal_guard` | Rock Candy |
| `barrier_trooper` | Barrier Trooper | `void_skimmer` | Board Bandit |
| `hover_bike` | Hover Biker | `moonlings` | Moonlings |
| `needle_gunner` | Needle Gunner | `nova_thrower` | Sunball Thrower |
| `crab_mech` | Crab Mech | `asteroid_golem` | Moon Rock |
| `arc_lobber` | Arc Lobber | `star_mortar` | Night Light |
| `plasma_lancer` | Lance Corporal | `antimatter_rifler` | Tank Popper |
| `overclock_engineer` | Overclock Engineer | `bio_weaver` | Tendril Nurse |
| `holo_projector` | Projectionist | `void_whisperer` | Hush Monk |
| `jetpack_trooper` | Jetpack Trooper | `star_fighter` | Strafer |
| `particle_cannon` | Dish Crawler | `swarm_matron` | Bug Nanny |
| `overload_android` | Overload Android | `gravity_sage` | Sky Hermit |
| `drone_carrier` | Drone Carrier | `star_leviathan` | Moon Whale |
| `holo_decoy` | Stand-In | `swarmling` | Nipper |
| `attack_drone` | Attack Drone | `ride_along` (levy, not a drop-3 row; live `star_recruit`) | Ride-Along |

### Renames since the agreement

Item 55's copy pass (fix55-copy, f1e5f03 on `main-ipy06f`) renamed five merged-Future troops. The ids stay; only
`card.<id>.name` changed, and the column above has the new names. Drop 3's Strong and Weak lines must quote these:

| Id | Old name | New name |
|---|---|---|
| `crystal_guard` | Crystal Guard | Rock Candy |
| `asteroid_golem` | Asteroid Golem | Moon Rock |
| `star_mortar` | Star Mortar | Night Light |
| `swarm_matron` | Swarm Matron | Bug Nanny |
| `swarmling` | Swarmling | Nipper |

The same pass renamed nine Future and Cosmic powers, four forts and a turret (Shard Spitter is now Geode); drop 3's
lines quote none of them. No string in `src/i18n` quotes an old name.

## 6. Tools and reference content

- `sim-cli` takes `--merge15` with any command (a common flag, workers inherit it through `AGEBORN_MERGE15`). A merged run
  names itself in its report (`params.merge15`, the content hash and the title) and writes to `reports/m15/` or
  `reports/sig<n>-m15/`. `--signatures 3` implies it once `drop3Future` exists (CONTENT-3's hunk in `isMerged`).
- `referenceContent(drop)` on a merged run is the same drop unmerged: what the merge itself changes, which is what item
  15's gates read. For drop 3 the proposal's rule holds: `referenceContent(3)` is drop 2 plus the merge until the
  switch-on, then live. That needs one line in `tools/lib/signatures.ts` when `--signatures 3` implies the merge; GATES-3
  writes it with CONTENT-3's hunk.
- Dev pages: `?dev=1&merge=1` (with `&sig=n`), in my next push.

## 7. The ArtAge work

Agreed. `artAgeOf(card)` in `src/visuals/artAge.ts` maps a card to its art family (`cosmic` for the 21 ex-Cosmic units,
6 turrets and 6 forts, the content age for every other card), the one place that does it; the ex-Cosmic manifest
entries stay keyed by card id. VIEW-3 and UI-3 shim it until it lands. ART-3 renders ex-Cosmic cards from their `cosmic`
sheets.

## 8. Shared files

As proposed. My hunks so far: `src/content/drops.ts` (`ContentBuild`, `isMerged`, `buildTables`, the `(drop, merge)`
cache and counter keys), `src/content/schema.ts` (records by age are checked against the content's own age list; the
per-kit counts read `AgeRosterShape.kits`), `src/content/types.ts` (the three content fields above),
`src/content/raw/economy.ts` (`formatsFor(ageList)`, live formats unchanged) and `src/content/raw/warPath.ts`
(`buildLevels(rows)` with a chapter row; the live War Path is byte-identical, checked). Live, drop-1 and drop-2 content
hashes are unchanged (`7261ed9b`, `d20a3fe7`, `05253a87`; a test).

## Agreed by

- Drop 3's lead: proposed 2026-12-25.
- Item 15's lead: agreed with the changes above, 2026-12-25.
- Drop 3: accepted as it stands, 2027-01-01 (the orchestrator). One addition asked of item 15: `crab_mech: ['attacks.0.cleave']` in `MERGE15_DROP3_FIELDS`, since drop 3 removes the Crab Mech's cleave.
