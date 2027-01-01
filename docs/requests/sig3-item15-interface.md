# Request (LEAD of signatures drop 3 → item 15's lead): the interface between drop 3 and the Future/Cosmic merge

**From:** drop 3's lead (D3-LEAD, PLAN-3 milestone I15), 2026-12-25.
**To:** item 15's lead (the merge, `docs/design-history/item15-merge-future-cosmic.md` phase 1, 6.3).
**Status:** proposed, revised after REVIEW-3's round 1 (the levy row, the fields drop 3 sets on purpose, display
names); not yet agreed. C3b (CONTENT-3's Future patches) waits for the agreed version. C3a (Modern) does
not depend on it.
**Sources:** PLAN-3 7 and 7a, DESIGN A18.17.18 (drop 3's kinds, contracts and the Modern and Future rosters), item 15
3.3 to 3.7, 5.1 to 5.14 and 6.3 to 6.4, `src/content/drops.ts`, `src/content/raw/signatures/drop2.ts` (the `plus()`
and `today()` helpers).

## Why

Drop 3 signs the merged Future: 40 cards, 21 of them ex-Cosmic (DESIGN A18.17.18). The merge ships first, in a release
of its own right after drop 2's switch-on (item 15 6.3), and drop 3 is built while the merge is still behind its switch.
So drop 3's Future rows must be written on top of rows that do not exist in live content yet and that item 15 will keep
tuning. Without an agreed interface, either drop 3 copies today's merge numbers and silently undoes the next merge retune,
or item 15 has to re-check drop 3's file after every change. This page fixes who writes what, in which order, and what
item 15's module must export so that neither happens.

## 1. The order of overlays

`contentFor(opts: { signatures: number; merge15?: boolean })` builds content in this order:

1. the live raw tables (`raw`, `baseMetaTables`);
2. drop 1, then drop 2 (`SignatureOverlay`s, as today);
3. `merge15`, item 15's own overlay kind (not a `SignatureOverlay`: it moves rows between ages and changes the age
   list, which `UnitPatch` cannot, since a patch has no `age`);
4. drop 3: `drop3Modern`, then `drop3Future`.

The rules that follow from it:

- `merge15` is applied whenever `opts.merge15` is true, and by default for `signatures >= 3` once item 15's overlay
  exists (DESIGN A18.17.18 "Overlays and order"). `merge15` with `signatures` 0 to 2 is valid and is item 15's own
  measuring build (`contentFor({ merge15: true })`, item 15 6.3).
- `drop3Future` is applied only on merged rows. Before item 15's module exists, `contentFor({ signatures: 3 })` compiles
  `drop3Modern` alone and leaves the Future and Cosmic unsigned (so C3a, the tools and the Modern gates can run early).
  Applying `drop3Future` to unmerged content is an error, never a silent skip: the compiler throws "drop 3's Future
  patches need merged rows".
- After the merge's switch-on, live content is merged and `merge15` becomes a no-op (or is dropped from the order):
  `contentFor({ signatures: 3 })` then means drops 1 to 3 on live.
- The cache in `drops.ts` (`byDrop`) and `counterFileFor` are keyed by `(drop, merge15)`, not by the drop alone.
- Counter matrices: a merge-only build reads item 15's matrix; drop-3 builds read the highest matrix below them until
  X3 writes `generated/counters.sig3.json` (regenerated after drop 2's switch-on and again after the merge's release,
  PLAN-3 X3).

Proposed shape in `drops.ts` (CONTENT-3 writes it after item 15's hunk lands; names are suggestions):

```ts
// drops 1..min(drop, 2), as today
let tables = applySignatures(raw, baseMetaTables, Math.min(drop, 2));
// item 15's hunk: its own overlay kind
if (merged) tables = applyMerge15(tables.raw, tables.meta);
// drop 3's hunk
if (drop >= 3) tables = applyDrop3(tables, { future: merged || MERGE15_LIVE });
```

## 2. What item 15's module must provide

From `src/content/raw/merge15/` (item 15's content track owns the folder):

| Export | What it is | Used by |
|---|---|---|
| `merge15` | the overlay itself (rows moved to `age: 'future'`, the age list ending at the Future, the merged turrets, forts, powers, Generals' loadouts, War Path, album) | `drops.ts` |
| `applyMerge15(raw, meta)` | applies it, returning patched copies and never mutating its inputs (as `applyOverlays` does) | `drops.ts` |
| `mergedFutureRows` | `Readonly<Record<CardId, UnitDef>>`: every unit row of the merged Future after the fold, the ×33,200/44,800 rescale and the merge's tuning | `drop3.ts` |
| `MERGE15_LIVE` (or the same fact by another name) | `false` until the switch-on commit, `true` after | `drops.ts`, the tools |

`mergedFutureRows` holds all 40 troops of the merged Future and its hidden unit rows: the summons `swarmling`,
`holo_decoy` and `attack_drone`, and the Shuttle Pad's levy `star_recruit` (today "Space Cadet"; item 15 5.2 renames
it). The levy is there only so every perturbation test reads one table: **drop 3 never writes the levy row**, just as it
never touches turrets, forts (the Shuttle Pad `warp_barracks` included) or powers. A content test (CONTENT-3) fails if
`drop3Future` patches `star_recruit`.

At the merge's switch-on (item 15 6.3, one commit with the save migration and the `AgeId` change), item 15 folds its rows
into `raw/future.ts` and keeps `mergedFutureRows` as a re-export of the live Future rows, so `drop3.ts`'s import does not
move. `AgeId` loses `cosmic` in that commit; `drop3.ts` names no Cosmic age and no Cosmic file, so it needs no edit then.

## 3. Ids and display names

Ids are unchanged on both sides: the merge keeps every card id (item 15 3.7, 5.2), and drop 3 adds none. Display names
can change: item 15 5.2 renames the levy and lets its copy pass rename one of the Can Opener and the Tank Popper, and the
owner may still veto R2's renames. Drop 3's lines (`card.<id>.sig.desc`, `.strong`, `.weak`) name other cards by display
name, so a rename must reach them. The rule:

- **Item 15 reports every display-name change** in its report and to drop 3's lead before it merges, exactly as it
  reports id changes.
- **CONTENT-3 adds a names test** (C3b): beside each drop-3 line, `drop3.ts` lists the ids of the cards the line names
  (the G2 named counters are ids already), and the test checks that each id's current `card.<id>.name` appears in the
  line word for word. A rename that misses a line fails the build, not a review.
- The lines keep literal names (the copy guide's voice); they are not built by interpolation.

The 43 unit ids drop 3's Future rows name (40 troops and 3 hidden summons), with today's display names, and the levy
last for completeness; **R** marks
the rows where drop 3 adds only its own fields (signature, `primed`, strings) and changes nothing the merge writes,
**P** the rows where it also changes a kind, a tag, a formation or a number:

| Id | Name today | | Id | Name today | |
|---|---|---|---|---|---|
| `photon_knight` | White Knight | R | `star_legionnaire` | Deckhand | P |
| `pulse_trooper` | Long Shot | P | `ion_ranger` | Lens Ranger | R |
| `walker_mech` | Walker Mech | P | `hover_tank` | Hover Tank | P |
| `rail_gunner` | Rail Gunner | R | `graviton_halberdier` | Can Opener | P |
| `repair_drone` | Repair Drone | P | `starwarden` | Beacon Keeper | R |
| `emp_saboteur` | EMP Saboteur | P | `warp_stalker` | Queue Jumper | R |
| `chrono_titan` | Clock Titan | R | `mothership` | Mothership | R |
| `android_pair` | Android Pair | R | `crystal_guard` | Crystal Guard | P |
| `barrier_trooper` | Barrier Trooper | P | `void_skimmer` | Board Bandit | P |
| `hover_bike` | Hover Biker | P | `moonlings` | Moonlings | P |
| `needle_gunner` | Needle Gunner | P | `nova_thrower` | Sunball Thrower | R |
| `crab_mech` | Crab Mech | P | `asteroid_golem` | Asteroid Golem | P (tag) |
| `arc_lobber` | Arc Lobber | R | `star_mortar` | Star Mortar | P |
| `plasma_lancer` | Lance Corporal | P | `antimatter_rifler` | Tank Popper | P |
| `overclock_engineer` | Overclock Engineer | R | `bio_weaver` | Tendril Nurse | P |
| `holo_projector` | Projectionist | R (via its Stand-In) | `void_whisperer` | Hush Monk | R |
| `jetpack_trooper` | Jetpack Trooper | R | `star_fighter` | Strafer | P |
| `particle_cannon` | Dish Crawler | P | `swarm_matron` | Swarm Matron | R (via its Swarmling) |
| `overload_android` | Overload Android | R | `gravity_sage` | Sky Hermit | P |
| `drone_carrier` | Drone Carrier | P | `star_leviathan` | Moon Whale | R |
| `holo_decoy` (summon) | Stand-In | P (tag) | `swarmling` (summon) | Swarmling | P (formation) |
| `attack_drone` (summon) | Attack Drone | R | `star_recruit` (levy) | Space Cadet | never written |

If item 15 renames, drops or adds a row id, it tells drop 3's lead in its report before merging; a
content test (CONTENT-3) fails when `drop3Future` names an id that `mergedFutureRows` lacks.

## 4. Field ownership

One field, one writer. Where a field is item 15's, drop 3 reads it; where it is drop 3's, the merge never writes it.

**Item 15 (`merge15`) owns:**

- `age`, the age list and everything about which age a card is in;
- every rescaled or tuned number of the merge: `hp`, `damage`, `vsBaseDamage`, heals, shields, rider, summon and levy
  rows, death-blast and strike numbers, costs, speeds, ranges and intervals as the merge sets them, **except the fields
  in the table below**, which drop 3 sets on purpose and owns from its first C3b commit;
- the turret and fort variants (the Ray Gun's mark, the Shard Launcher's volley, the Bolt Buoy's chain, the Shuttle
  Pad's gunner), the merged powers, the Generals' merged Future loadouts, the War Path rows, the album;
- the strings for its own keys (item 15's copy track) in `content.en.json`.

The merge writes no `signature`, no `formation` and none of drop 3's kind fields.

**Drop 3 (`drop3Future`) owns:**

- `signature` (with `variant` and `primed`), `formation`, the description key `card.<id>.sig.desc`, `card.<id>.strong`,
  `card.<id>.weak`;
- the new kind fields: `AttackDef.fuse`, `AttackDef.volleyStepLu`, the `dive` ability (with `escortLu`), `cover.hardlight`,
  `emp.hardlightOffMs`, `heal.tags`, `timeStop.statuses`, the shove on a splash attack, and drop 1's and 2's kinds on
  the Future cards that gain them (shove, raider, momentum, burn, focus, backstep, overrun, riders and the rest);
- the tag audit (DESIGN A18.17.18): `asteroid_golem` `mech` → `bio`; `holo_decoy` loses `mech`;
- the number changes its rows list, written as **deltas over the merged row**, never as copied absolutes.

**How drop 3 writes a delta** (drop 2's `plus()` and `today()` pattern, reading `mergedFutureRows` instead of the raw
tables, evaluated at module load):

- every array a patch replaces (abilities, statuses, riders) is rebuilt from the base row's own values, with only drop 3's
  fields changed (for example the Tendril Nurse's `heal` keeps the merge's `hpPerSec`, `radius`, `targets` and `pulseMs`
  and gains `tags: ['bio']`);
- a field that has no base value (a new kind's numbers, such as the Strafer's `dive`, the Star Mortar's `volleyStepLu`
  or the Crystal Guard's new death blast) may be an absolute: no merge retune can be reverted by it;
- an existing field drop 3 changes is in the table below, and nowhere else.

**The fields drop 3 sets on purpose** (DESIGN A18.17.18's Future roster). From C3b on they are drop 3's: the merge stops
tuning them (it may still rescale a *ratio*'s base, which the ratio follows), and a merge change to one goes through drop
3's lead. Two ways to write them:
- **ratio:** computed from the merged base value, so a merge retune of the base carries through;
- **set:** an absolute or a removal, because the design fixes the value itself (a pace, a timing, a dropped field).

| Card (id) | Field | Rule | Kind |
|---|---|---|---|
| Walker Mech (`walker_mech`) | `attack.intervalMs` | 2,000 | set |
| Walker Mech (`walker_mech`) | `attack.damage` | `base.damage × 2,000 / base.intervalMs` (140 → 187) | ratio |
| Barrier Trooper (`barrier_trooper`) | `hp` | `base.hp × 6 / 5` (650 → 780) | ratio |
| Barrier Trooper (`barrier_trooper`) | `attack.damage` | `base.damage × 36 / 47` (47 → 36) | ratio |
| Barrier Trooper (`barrier_trooper`) | `abilities` `resist` | removed (Cover replaces the guard resist) | set |
| Hover Biker (`hover_bike`) | `attack.vsBaseDamage` | `2 × damage` (100 → 132) | ratio |
| Crab Mech (`crab_mech`) | `attack.cleave` | removed | set |
| Dish Crawler (`particle_cannon`) | `attack.windupPct` | 70 | set |
| Drone Carrier (`drone_carrier`) | `abilities` `summon` | removed (riders replace it) | set |
| Deckhand (`star_legionnaire`) | `attack.damage` | `base.damage × 9 / 10` (67 → 60) | ratio |
| Deckhand (`star_legionnaire`) | `abilities` `resist` | removed (the disc becomes the bash) | set |
| Crystal Guard (`crystal_guard`) | `abilities` `resist` | removed | set |
| Board Bandit (`void_skimmer`) | `speed` | 90 (a pace apart from the Hover Biker's) | set |
| Board Bandit (`void_skimmer`) | `attack.vsBaseDamage` | removed (not a raider) | set |
| Star Mortar (`star_mortar`) | `attack.damage` | `base.damage / 3` per star (3 × 47 = the merge's 141) | ratio |
| Star Mortar (`star_mortar`) | `attack.vsBaseDamage` | `base.vsBaseDamage / 3` per star (24 a star) | ratio |
| Star Mortar (`star_mortar`) | `attack.splashRadius` | 25 | set |
| Strafer (`star_fighter`) | `attack.damage` | `base.damage × 5 / 6` (36 → 30, pays for the dive) | ratio |
| Sky Hermit (`gravity_sage`) | `timeStop.freezeMs`, `legendaryFreezeMs` | 0 (its stun goes; the pulse marks instead) | set |
| Asteroid Golem (`asteroid_golem`) | `tags` | `mech` → `bio` | set |
| Stand-In (`holo_decoy`) | `tags` | loses `mech` | set |

Rounding: ratios round half away from zero to a whole number, as the merge's rescale does. If the merge's design values
differ from the parentheses when C3b starts, the ratio stands and the parentheses are only a check; CONTENT-3 re-derives
at C3c.

Drop 3's Future `PlanSwap`s apply after the merge's Generals' loadouts.

**The patch-only test** (proposed for CONTENT-3, C3b): rebuild `drop3Future` over a perturbed copy of
`mergedFutureRows` (every number scaled by a prime factor). Every field drop 3 does not own must equal the perturbed
base; every **ratio** row of the table must equal its rule applied to the perturbed base; every **set** row and every new
kind field is exempt (checked only against its design value on the unperturbed rows). A copied absolute anywhere else
fails it, and so does a table row that is written as an absolute when it should be a ratio. The exemption list is read
from one exported table in `drop3.ts`, the same one this page lists, so the test and the page cannot drift apart. The
test runs on every commit to `drop3.ts` and to `src/content/raw/merge15/`.

## 5. Tools and reference content

- Every tool takes `--merge15` until the merge is live (`--signatures 3` implies it once the overlay exists), dev pages
  `?dev=1&sig=3`.
- `referenceContent(3)` (GATES-2's rule: drop n is read against what is live before it) is drop 2 plus `merge15` until
  the merge's switch-on, then live content. The G1 rows of the 25 changed Future cards read against it.

## 6. The ArtAge work

Item 15 3.7: the visuals pick palettes, damage decals, death and effect variants and capsule walk-outs by an `ArtAge`
(the content age, or `cosmic` for the Fleet and Moon art), so the Moon crew keeps its crystal and violet while the
content says Future. Drop 3 needs this from its first Future screenshot.

- **Item 15 provides** one helper in visuals, `artAgeOf(card)` or similar, the single place that maps a card to its art
  family, and the manifest entries for ex-Cosmic cards keyed by card id (no new art).
- **VIEW-3 and UI-3** key every per-age variant they add (for example the mapper's `sig.raid.past.<age>` feel keys, the
  card frame's per-age decal) by ArtAge from their first commit, through a local shim that returns the content age until
  item 15's helper lands, then switch the shim to the helper in one line.
- **ART-3** renders ex-Cosmic cards from their `cosmic` family sheets and scripts (`public/art/units/cosmic/`,
  `art/blender/units/<card>.py`), never re-skinned as Future.
- Without ArtAge, screenshots of the merged Future are wrong, so VIEW-3's, UI-3's and ART-3's Future work (V3, U3 and
  A3 for the Future) waits for C3b and the helper; their Modern work does not.

## 7. Shared files and the merge order

As PLAN-3 7, one owner per hunk:

| File | Hunks | Merge order |
|---|---|---|
| `src/content/drops.ts`, `compile.ts`, `schema.ts` | F2-CONTENT's, item 15's (`merge15`, `(drop, merge15)` keys), CONTENT-3's (drop 3) | F2-CONTENT, item 15, CONTENT-3 |
| `src/contracts/**` | drop 3's lead only; item 15's needs (e.g. `RetiredAgeId`) by request (`docs/requests/sig3-contracts-<topic>.md`) into the same contract pass where the timing fits | lead |
| `src/content/generals.ts`, the merged Future loadouts | item 15 | drop 3 through `PlanSwap` in `drop3.ts` |
| `src/i18n/content.en.json` | one key, one owner: item 15's copy track for its keys, CONTENT-3 for drop 3's | coordinated in reports |
| The War Path rows | item 15 until drop 3's switch-on commit | |
| `src/content/raw/<age>.ts` (live rows) | nobody until a switch-on commit: item 15's for the merge, the lead's for drop 3 | merge first |

## 8. Questions for item 15's lead

1. Does `mergedFutureRows` as specified (all 40 troops plus `swarmling`, `holo_decoy`, `attack_drone` and the Shuttle
   Pad's levy, units only) cover your module, and is `src/content/raw/merge15/` the folder?
2. Do you agree that `merge15` writes no `signature`, `formation` or drop-3 kind field, and that drop 3 owns the tag
   audit's two changes (`asteroid_golem`, `holo_decoy`)? If the merge needs a tag change of its own on those rows, it
   goes in first and drop 3's audit reads it.
3. Will the merge's `applyMerge15` keep `applyOverlays`' contract (patched copies, unpatched rows shared, inputs never
   mutated)? Drop 3's cache and the determinism tests rely on it.
4. Is `artAgeOf(card)` (or your name for it) in `src/visuals/` the helper VIEW-3 and UI-3 should shim, and when does it
   land relative to the merge's content track?
5. Do you accept the table of fields drop 3 sets on purpose (section 4), and that the merge stops tuning them from C3b
   on? If the merge's own tuning needs one of them (say the Board Bandit's speed for a G4 pair), tell drop 3's lead now.
6. Will you report display-name changes (the levy, a possible Can Opener or Tank Popper rename) as you report id
   changes (section 3)?
7. Does `RetiredAgeId` (or any other contract) need to be in drop 3's contract pass? If so, send the request now; the
   pass (M0) is done and a second, small one can follow.

## Agreed by

- Drop 3's lead: proposed 2026-12-25.
- Item 15's lead: agreed 2026-12-25, with four changes (`sig3-item15-interface-answer.md`).
- Drop 3: accepted those changes 2027-01-01 (the orchestrator; docs/feedback/d3-content.md). I15 is closed.
