# Signatures drop 3: the parallel build plan (Modern and the merged Future Age)

Drop 3 of queue items 51 and 52 (owner approval 2026-12-08: "a signature for every troop, counters you can see,
formations"). **The spec is `docs/DESIGN.md` A18.17**: drops 1 and 2's rules hold (A18.17.1-A18.17.17), and
A18.17.18 holds drop 3's kinds, interactions, formations, the full 60-card roster, the counter web, AI, safeguards,
switch, gates, teaching and lessons, written by the lead from three parallel drafts (kinds, Modern, the merged Future).
Drop 2's plan, `docs/signatures/PLAN-2.md`, is the pattern; this plan changes what drop 3 needs.

Three owner decisions of 2026-12-24/25 shape drop 3 (all final):
1. **Future and Cosmic are one Future Age** (`docs/design-history/item15-merge-future-cosmic.md`): every card of both
   stays, the ex-Cosmic cards drop to the Future's power scale, and the nine near-twin pairs become variants with
   distinct jobs. Drop 3 is therefore Modern (20 cards) and the merged Future (40 cards): still 60 cards.
2. **The freed slot becomes the Samurai Age**, a separate design, not part of this drop (its Draw kind may join drop
   3's contract pass, section 4).
3. **Item 58** (the game feels flat; make it more strategic and skill-based): drop 3's signatures must create
   decisions, timing windows and counterplay both players can see, not passive stat bumps
   (`docs/design-history/item58-strategic-depth.md`; the skill board's decisions in `item58-board-decisions.md`).

## 1. What is in place, and what drop 3 is

**In place** (on `main-ipy06f` at 3ff732a or later):

| What | Where | State |
|---|---|---|
| Drop 1's kinds: Momentum, Cover and the coverage rule, Hardened, Shatter, Shove (Stagger), Aimed Shot, Raider, War Cry statuses, Siege range, the formation pass with the grace | `src/sim/**` | built; switch-on after release run 3 (PLAN section 10.7), `SIM_VERSION` 11.0.0 |
| Drop 2's kinds: Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting; the Firing Line and the Square | `src/sim/**`, `drop2.ts` | built behind its switch (K1, K2, C2 merged); X2, T2 and the switch-on (11.1.0) wait for drop 1's |
| The built kinds drop 3 reuses: called strikes (a delayed impact), EMP, Time Stop, Heal, Riders, Death Blast, Summon, Volley with `scatter`, the leap machinery | `src/sim/**` | built |
| The release switch, `contentFor({ signatures })`, the overlays, `--signatures <n>`, `?dev=1&sig=<n>`, the gate kit (`tools/gates/`), G1's judging rule and probes | `src/content/**`, `tools/**` | built in drops 1 and 2 |
| Item 15's merge: the merged roster, the rescale (× 33,200 / 44,800), the twins' resolution, the phases | `item15-merge-future-cosmic.md` | designed; phase 0 now; phase 1 (the `merge15` overlay) after drop 1's switch-on |
| Item 58: the diagnosis, change 8 (caught committed), the skill board | `item58-strategic-depth.md`, `item58-board-decisions.md` | designed; the board's phase A run; SK3 reported, not gated, until its phase C |
| This plan and A18.17.18 | `docs/signatures/PLAN-3.md`, `docs/DESIGN.md` | this commit |

**What drop 3 is** (A18.17.18 has the rules and numbers):
- **Ages:** Modern (20 cards) and the merged Future (40 cards: the City, the Fleet and the Moon). No new card.
- **Two new kinds and six small fields** (plus the variant field below), each inert on content without it:

| Kind | What it does | Data | Cards |
|---|---|---|---|
| **Fuse** | a landed swing deals 30% at once and sticks a charge that blows 1.5 s later for 70% of the hit, splashing troops within 40 lu; it fizzles if its planter is dead or stunned then | `AttackDef.fuse` | Sticky Bomber |
| **Dive** | every few seconds it locks the densest enemy group, shows a shadow or a strip, and strikes that spot after the telegraph; spoiled if the diver is dead or stunned then | `AbilityDef` `dive`, shapes `bomb` and `strafe` | Dive Bomber (bomb), Strafer (strafe) |
| **The EMP switch** | an EMP switches enemy hardlight Cover off for 3 s | `cover.hardlight`, `emp.hardlightOffMs` | Barrier Trooper, EMP Saboteur |
| Heal tags | a healer treats only allies with its tags | `heal.tags` | Repair Drone (`mech`), Tendril Nurse (`bio`) |
| Pulse status | a periodic pulse marks instead of stunning | `timeStop.statuses` | Sky Hermit ("Crush") |
| Volley row | a volley's shells land in a row behind the aim point, no RNG | `AttackDef.volleyStepLu` | Star Mortar |
| Slow-proof run-up | slows no longer end the charge's run-up | `firstHitBonus.runUpIgnoresSlows` | Hover Tank |
| Primed | the view lights a card's own part while its cycle is ready; bots read the same flag | `SignatureDef.primed`, `Observation.units[].primed` | Dive Bomber, Radio Operator, EMP Saboteur, Clock Titan, Sky Hermit, Strafer, Beacon Keeper, Mothership, Queue Jumper |

- **Signature variants** (`SignatureDef.variant`, presentation and gates): Heal `repair` and `mend`, Summon `decoys` and
  `brood` in the merged Future, so the integrity test passes with 38 families over 40 cards.
- **Drop-1 and drop-2 families on drop-3 cards** (no new sim code): Momentum (Tankette, Hover Tank), Cover (Sandbag
  Carrier, Barrier Trooper), Hardened (Behemoth 17, Crab Mech 16), Shatter (Bazooka Trooper, Needle Gunner), Stagger
  (Assault Gun, Deckhand), Aimed Shot (Ghillie Sniper, Dish Crawler), Raider (Commando, Hover Biker), Overrun
  (Bulldozer medium, Board Bandit small), Burn (Lance Corporal), Focus (Tank Popper), Backstep (Moonlings), Death Blast
  (Crystal Guard), Riders (Sky Fortress, Drone Carrier).
- **Formations:** no new formation and no bonus change. Memberships: `cover` Sandbag Carrier, Barrier Trooper; `shove`
  Deckhand; `reach` Walker Mech, Can Opener; `charger` Tankette, Hover Tank; `beast` Swarmling.

## 2. Rules for every track

1. **The release switch (A18.17.13).** Drop 3 lives in `src/content/raw/signatures/drop3.ts`, an overlay on drops 1
   and 2 and on item 15's `merge15` overlay. Tools, tests and dev pages reach it with `contentFor({ signatures: 3 })`,
   `--signatures 3` and `?dev=1&sig=3`. The live game, drop 1, drop 2 and the merge never see it.
2. **Additive and inert.** Every new sim rule acts only when content carries its field; new state is hashed only when
   present (the X0 pattern). Goldens 01-19 stay byte-identical and `SIM_VERSION` stays as it is until drop 3's
   switch-on. Live, drop-1, drop-2 and merge play stay identical: the AI's regression tests and the earlier drops'
   tests must not change.
3. **Pure and deterministic** (CLAUDE.md, DESIGN B2, B3): integer maths, the seeded RNG only and no new use of it, no
   `Date`, no floats in stat maths, the B3 order (A18.17.18 places each kind). Layering is enforced by lint and the
   import-graph test. Content is data, strings go through i18n, art through the ArtProvider and the manifests.
4. **Your own machine and branch.** Branch from `main-ipy06f` at the M0 commit or later (check that
   `src/contracts/content.ts` has `AttackDef.fuse`; if not, stop and report). Commit at least every 45 minutes and
   push to your branch. Never push to `main` or `main-ipy06f`; the orchestrator merges. `npm install` first. Never
   change `package.json` or the lockfile.
5. **Your report:** `docs/signatures/reports/d3-<track>.md` (git-ignored: `git add -f`): a status line, what you built
   with commit hashes, open questions for the lead, notes for the other tracks.
6. **Tests before each push:** `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit`,
   `npx eslint <your paths>`, vitest on what you touched, `src/sim/test/golden.test.ts` and
   `src/content/test/signatures.test.ts` (the live hash). UI and view changes: Playwright screenshots at 844 × 390 and
   1280 × 720, in Lite and Reduce motion.
7. **Owned files only** (section 5). A change to a file you do not own goes in your report as a request with the exact
   diff; the lead or the owning track applies it.
8. **Nothing tuned before X3** (lesson 2): smoke rows before X3 find broken things, never numbers. Every lever is read
   on a regenerated matrix.
9. **Copy:** `docs/copy-guide.md` for every string; no em dashes; every number in a string is read from the data by a
   test; the keyword "Stagger", never "push"; "armor", "first hit".
10. **The AI-tells pass** (`docs/research/ai-tells.md` Part 8) on every report: each new effect, sound, clip and line
    seen or heard at game scale next to its neighbours before it is called done.

## 3. Milestones

| # | Milestone | Who | Needs | Ends with |
|---|---|---|---|---|
| M0 | The contracts (types only, B15.5), the shared delayed impact and every drop-3 state slot, compile stub and hash tag (no behaviour), the event mapper's no-op cases | lead | this plan | goldens 01-19 unchanged; the slots tested as inert |
| K3a | Fuse and Dive | SIM-A3 | M0 | each kind with its tests on a fixture copy |
| K3b | The EMP switch, heal tags, the pulse status, the volley row, the slow-proof run-up, `primed` in the observation | SIM-B3 | M0 | the same |
| C3a | The Modern half of `drop3.ts`, the schema, the strings (Modern and the keywords), `contentFor({ signatures: 3 })` on Modern | CONTENT-3 | M0 | `signatures.drop3.test.ts` (Modern) |
| S3 | The 20 drop-3 sound ids and assets, registered | AUDIO-3 | M0 | the registry test on `--signatures 3` |
| W3 | The W3 Modern and W4 Future pose clips | ART-3 | M0 | sheets and manifest entries |
| V3 | The tells and effects on scripted streams, then on the real sim | VIEW-3 | M0, then K3a, K3b, C3a | screenshots at both sizes, Lite and Reduce motion |
| U3 | Chips and variants, glyphs, the Info preview beats, captions (Modern first) | UI-3 | M0, C3a | screenshots |
| A3 | The bots' drop-3 rules on fake observations, then on the real sim | AI-3 | M0, then K3a, K3b, C3a | live, drop-1 and drop-2 play unchanged |
| G3 | The tools and gates for drop 3: proxies, scenarios, the event counts, the smoke table | GATES-3 | M0, then C3a | `reports/d3-gates.md` |
| | **Drop 1's switch-on** (PLAN section 9, R4) | drop 1's lead | | `SIM_VERSION` 11.0.0 |
| M15 | Item 15 phase 1: the `merge15` overlay (the Cosmic rows folded into the Future, the rescale, the turret and fort variants) | item 15's tracks | drop 1's switch-on | `contentFor({ merge15: true })` |
| C3b | The Future half of `drop3.ts` on `merge15`, its strings and the variants | CONTENT-3 | C3a, M15's content | `signatures.drop3.test.ts` (both ages) |
| | **Drop 2's switch-on** (PLAN-2 R2) | drop 2's lead | | `SIM_VERSION` 11.1.0 (or 12.0.0) |
| M20 | Golden 20 on `tests/fixtures/signatures3.ts`, with a test that counts what it plays | lead | K3a, K3b, drop 2's switch-on | golden 20 |
| | **The merge's release** (item 15 phase 1, its own release, no `SIM_VERSION` step) | item 15's lead | drop 2's switch-on | the merged Future live |
| X3 | `generated/counters.sig3.json` on drop 2's and the merge's final numbers | CONTENT-3 | C3b, K3a, K3b, the merge's release | the drop-3 matrix |
| T3 | Tuning on X3 (G1-G8, the probes, G4 hard), the named counters renamed on the last matrix | lead + GATES-3 (TUNE-3) | X3 | every row green or reported |
| R3 | REVIEW, the owner's video, the switch-on (`LIVE_SIGNATURE_DROP` 3, the next minor `SIM_VERSION`) | lead | T3, V3, U3, S3, W3 | drop 3 live, one release after the merge |

## 4. Order: what starts now, and what waits

```
now ─────────────── drop 1 switch-on ───────── drop 2 switch-on ──── merge release ──── X3 ── T3 ── R3
 M0 ─┬─ K3a (Fuse, Dive)                       M20 golden 20
     ├─ K3b (small kinds)
     ├─ C3a Modern rows ──────── M15 (merge15) ── C3b Future rows ──────────────────── X3
     ├─ S3 sounds, W3 clips
     ├─ V3, U3 (scripted, then Modern on the real sim) ── Future on the real sim (after C3b)
     ├─ A3 (fake observations) ─────────────────── on drop-3 content (after C3a, C3b)
     └─ G3 tools and scenarios (test fixture) ──── smoke rows on C3a, then C3b
```

**Now, behind the switch** (the kinds are inert without content, so nothing here can change the live game, drop 1,
drop 2 or the merge):
- M0: the contracts and the shared slots (lesson 15: drop 2's SIM tracks met in `units.ts`, `rules.ts` and
  `state.ts`).
- K3a and K3b: every kind with its unit tests, on fixture copies that carry the fields (Modern's and the merged
  Future's starting numbers can be typed into a fixture without the merge).
- C3a: the Modern half of the overlay, its schema and strings. Until the merge's overlay exists,
  `contentFor({ signatures: 3 })` compiles Modern alone and leaves the Future and Cosmic as live, unsigned; the
  integrity test checks only ages with signatures, so that is consistent. It compiles with drop 2's matrix file until
  X3: fine for building and smoke runs, not for tuning.
- S3, W3: sounds and clips (the Future's rigs exist already under `cosmic` and `future`).
- V3 and U3 on scripted streams, then on Modern on the real sim; A3 on fake observations; G3's tools, proxies and
  scenarios on a drop-3-shaped test fixture.

**After drop 1's switch-on:** item 15's phase 1 builds the `merge15` overlay. **C3b waits for its content rows** (the
fold and the rescale), because drop 3's Future patches are written over the merge's numbers; so do the Future's
real-sim scenes (V3), its UI checks (U3) and the bots on Future content (A3).

**After drop 2's switch-on:** golden 20 (M20), recorded once on drop 2's version so it is not re-recorded for it.

**After the merge's release:** X3 (the drop-3 matrix needs drop 2's final numbers and the merged Future's tuned ones),
then T3 and R3. Item 15 6.4: keep the gap between the merge's release and drop 3's to one release, since the live
Future shows the nine pairs as twins in between (owner question 2).

**Other items:**
- **The Samurai Age:** its Draw kind's contract joins M0 if its design is final by then (item 15 6.4); otherwise it
  takes its own contract bump later. Its content, AI and tuning come after drop 3's switch-on.
- **Item 58:** change 8 (caught committed, owner question 2 of item 58) already covers the Dish Crawler's aim and the
  Hover Tank's rush; a planted charge and a diver join its states only with their own passing lever rows. The SK rows
  of A18.17.18 run on the skill board where it exists, else as GATES-3 scenario rows.
- **Items 12, 42 and 58** may bump `SIM_VERSION` before drop 3; the lead schedules the versions and the golden numbers.

## 5. The tracks

| Track | Owns (exact) | Brief |
|---|---|---|
| **lead** | `src/contracts/**`; `docs/DESIGN.md`; `docs/signatures/**` (plans, briefs, `reports/d3-lead.md`); the M0 slots in `src/sim/state.ts`, `rules.ts`, `hash.ts`, `units.ts`, `systems/projectiles.ts`; `src/sim/test/golden/20-*.json` and `tests/fixtures/signatures3.ts` (M20) | 6.1 |
| **SIM-A3** | in `src/sim/`: `systems/fuse.ts`, `systems/dive.ts` (new) and one hook call per kind in the shared files; `src/sim/test/signatures3a*.test.ts` | 6.2 |
| **SIM-B3** | in `src/sim/`: `systems/hardlight.ts` (new) and small, local edits to the EMP, heal, time-stop, volley and run-up code; the `primed` projection in the observation builder; `src/sim/test/signatures3b*.test.ts` | 6.3 |
| **CONTENT-3** | `src/content/raw/signatures/drop3.ts` (new) and its line in `signatures/index.ts`; in `src/content/`: `schema.ts`, `drops.ts`, `compile.ts` (`plainLevy`), `test/signatures.drop3*.test.ts`; `src/i18n/content.en.json` (drop-3 keys and the keyword rewordings); later `generated/counters.sig3.json`; `tools/counters.ts` | 6.4 |
| **AI-3** | `src/ai/**` (the drop-3 rules) and `src/ai/test/signatures3*.test.ts` | 6.5 |
| **VIEW-3** | `src/visuals/effects/signatureRecipes.ts` (drop-3 recipes); effect and icon ids in `src/visuals/manifest.ts`; `src/render/eventMapper.ts` (the drop-3 cases); `src/render/signatureFeel.ts`, `feel.config.json`; `src/dev/sigfx/**` (drop-3 scenes); `src/render/test/signatures3*.test.ts` | 6.6 |
| **AUDIO-3** | the drop-3 sound ids in `src/audio/sounds.ts`, the `signatures3` sheet and its assets | 6.7 |
| **UI-3** | `src/core/keywordGlyphs.ts` (Fuse, Dive and the variants); `src/ui/screens/cardDetail/**`, `collection/**`, `src/ui/components/**` (the chip); `src/render/showcase/**`; `src/i18n/ui.en.json`; `src/tutorial/hints.ts`, `src/i18n/tutorial.en.json`; the two War Path teaching nodes (by request to the War Path's owner) | 6.8 |
| **ART-3** | the drop-3 pose clips: `art/blender/units/<card>.py` of the cards in 6.9, their sheets, their `src/visuals/manifest.units.ts` entries | 6.9 |
| **GATES-3** | `tools/**` except `tools/counters.ts`; `tests/integrity/**` additions (the variant rule, the vanguard test) | 6.10 |
| **TUNE-3** | the lead with GATES-3; numbers only, in `drop3.ts` through CONTENT-3 | 6.11 |

## 6. Briefs

Every brief assumes only the repo. Read first, in this order: `CLAUDE.md`; this plan (sections 1-5 and your brief);
`docs/DESIGN.md` A18.17.1-A18.17.5, A18.17.13, A18.17.17 and A18.17.18 (read the sections you need with offsets);
`item15-merge-future-cosmic.md` sections 3.3-3.5; the drop-3 contracts in `src/contracts/` (search for "drop 3"); drop
2's reports in `docs/signatures/reports/d2-*.md` for the patterns your track's drop-2 twin used.

### 6.1 Lead: M0, M20, rulings

1. **The contracts** (A18.17.18 "Contracts"), types only, with DESIGN B15.5: the content fields, the state slots, the
   three events, the four observation fields.
2. **The shared slots** (lesson 15), before the SIM tracks split: `UnitState.coverOffUntil` and `diveReadyTick`,
   `SideState.diveLockTick`, their hash tags (after drop 2's, hashed only when present), their compile stubs in
   `rules.ts` (the compiled `fuse`, `dive`, `hardlight`, `healTags`, `pulseStatuses`, `volleyStep`, `slowProof` read
   from content and unused), and the delayed impact: `ProjectileRt` kinds `fuse` and `dive` with `needs`, `carrier`,
   `radius`, `maxTargets` and `shape`, their arrival path in `systems/projectiles.ts` (carrier-follow, fixed point, the
   source check) with no caller yet. Tests: the slots are absent from the state and the hash on live and drop-2
   content; goldens 01-19 byte-identical.
3. **The event mapper's no-op cases** for `fuse`, `dive` and `hardlight` (VIEW-3 replaces them).
4. **M20, golden 20** after drop 2's switch-on: the list in A18.17.18, with a test that counts each item.
5. **Rulings** on the tracks' open questions, written into this plan as section 12, as PLAN-2 section 7 did.

### 6.2 SIM-A3: Fuse and Dive

Learn the patterns first: called strikes (`callStrike` in the abilities system and `p.kind === 'strike'` in
`systems/projectiles.ts`), drop 2's Burn (credit to a source) and Focus (an attack field), the windup cancel.
1. **Fuse.** `AttackDef.fuse { delayMs, nowBp, blastBp, radius, needsPlanter }`, exactly as A18.17.18's table: the
   now-hit through the pipeline; the charge created when the swing resolves on a living primary (a troop or a fort;
   the base takes the whole hit at once); the carrier-follow in step 10; the planter check and the blast collected on
   its tick; the splash under the area rule; the dud; the carrier dead (last x) or underground (the surface, the
   carrier untouched); the credit; the `fuse` events and `units[].fuse` in the observation. `plainLevy` strips `fuse`
   (CONTENT-3 owns `compile.ts`: send the hunk). Tests: stick and blow; each dud cause (death, stun; a stagger does
   not); the carrier dying first; a fort carrier; the base; marks and Hardened at the blast tick; several charges;
   credit and bounty; hashing only while a charge is pending; both orders and a twin mirror.
2. **Dive.** `AbilityDef` `dive { … }` as A18.17.18: readiness, the search every 5 ticks (the sliding window over the
   side's x-sorted list, O(k)), `minTargets`, the side lockout, the lock and the telegraph event, the landing as a
   fixed-point delayed impact with the diver check, the bomb (splash) and strafe (line) shapes, forts as a called
   strike, `onlyDives` in targeting, `units[].diving`. Tests: the point rule and each tie-break; no dive under
   `minTargets` (no cooldown spent); the lockout between two divers; spoiled by death and by a stun; a troop that steps
   out of the circle in the telegraph is missed and one pulled in is hit; decoys and squads as bait; underground troops
   ignored; both shapes' caps; `onlyDives` (the Dive Bomber still bombs forts and the base); both orders and a twin
   mirror.

Done: K3a merge-ready; goldens 01-19 unchanged; a "how to use" note per kind in your report; each kind's event count
in a scripted 80-unit battle.

### 6.3 SIM-B3: the switch and the small kinds

1. **The EMP switch.** `cover.hardlight`, `emp.hardlightOffMs`, `coverOffUntil`; the order inside a pulse (strip,
   switch, stun); the troop leaves this tick's coverers at once and the formation pass treats it as having no `cover`
   role (no grace for it; its partners keep theirs); later ends win; the `hardlight` events (off and on);
   `units[].coverOff`. Tests: a shot in the same tick passes; the wall re-forms without it; it still blocks raiders;
   forts ignore it; two Saboteurs in one tick.
2. **Heal tags.** `heal.tags` filters the pick list. Tests: the Repair Drone passes a `bio` ally, the Tendril Nurse a
   `mech` one; Burn still halves the heal.
3. **The pulse status.** `timeStop.statuses` with both freezes 0 compiling to no stun (not to one tick). Tests: the
   mark on every enemy in the radius, air and Legendaries at full; Spotting reads it; a power hit on a marked troop is
   raised (pipeline step 6).
4. **The volley row.** `AttackDef.volleyStepLu` with `volley`; the schema refuses `scatter` beside it (CONTENT-3). Tests:
   three shells at the aim point, +40 and +80 lu away from the shooter, no RNG drawn.
5. **The slow-proof run-up.** `firstHitBonus.runUpIgnoresSlows`. Tests: a slow, a snare and a Dread aura keep the
   run-up and still slow the pace; a stun, a pull, a stop and a stance change still empty it; Brace and the Square
   still cancel the bonus.
6. **`primed`.** In the observation builder: for a unit whose signature has `primed`, true while its cycle ability's
   next-use tick has passed (and its side lockout, where it has one). Derived, never hashed. Tests: each of the nine
   cards, and no field on live content.

Done: K3b merge-ready; goldens 01-19 unchanged. The orchestrator merges SIM-A3 first; SIM-B3 then merges `main-ipy06f`.

### 6.4 CONTENT-3: the drop-3 overlay, schema and strings

1. **C3a (now):** `drop3.ts`, a `SignatureOverlay` with `drop: 3` (see `drop2.ts` and its helpers): a patch for every
   Modern card (A18.17.18's Modern table: family, Strong and Weak keys, named counters, the changed rows only), the
   hold-back order's comment (6 Commando, 7 Hover Biker), memberships. Register it so `contentFor({ signatures: 3 })`
   applies drops 1-3; before `merge15` exists it compiles Modern alone.
2. **C3b (after M15's content):** the Future's 40 patches over the `merge15` rows (A18.17.18's Future table), the
   variants, the Swarmling's `beast`, plan swaps where a General's merged Future loadout needs one (`PlanSwap`);
   `contentFor({ signatures: 3 })` implies `merge15: true` from then on, and the compiler refuses drop 3's Future rows
   without it.
3. **The schema** accepts every new field; it refuses `volleyStepLu` beside `scatter`, `timeStop.statuses` with a
   non-zero freeze, a repeated family without distinct `variant`s; `plainLevy` strips `fuse` and `dive`.
4. **Strings** in `src/i18n/content.en.json`: `card.<id>.sig.desc`, `strong` and `weak` for every card with a new
   line; `kw.fuse`, `kw.dive`, the variant chip names; the keyword rewordings of A18.17.18 (`volley`, `overrun`,
   `warCry`, `sunder`, `riders`). The copy guide; one age-true detail per line; no line shared with another age's;
   chip names at 12 letters or fewer; the flavour labels ("Jolt", "Spanner", "Shard Burst", "Hover Rush", "Gravity
   Pull", "Dish Charge", "Drone Wing", "Crush", "Tracked Rush", "Trench Shovel", "HE Shell", "Waist Gunners") through
   the stock-pool and web check, listed in your report.
5. **Tests** (`signatures.drop3.test.ts`): the roster (every collectable card of both ages has a signature; families
   distinct or variants; Modern 20 families, the Future 38); each patch names only what it changes; every number in a
   drop-3 string, keyword rules included, read from the data; live, drop-1, drop-2 and merge content unchanged by
   drop 3's module.
6. **X3** (after the merge's release): `npx tsx tools/counters.ts --signatures 3` writes `counters.sig3.json`. Named
   counters are renamed only on the last matrix (lesson 12).

### 6.5 AI-3: the bots' drop-3 rules

From A18.17.18's AI section: the book facts (read from content fields, never ids); the estimates (a diver in its
telegraph ×1.5, a planter ×1.5 in a power's value); the tier table (III-IV: the Sticky Bomber with a front, anti-air
and the Saboteur ×1.25 against scouted divers and hardlight walls, a plan's healer by tags; V-VI: no Hold-to-form
under a diver without anti-air, Charge into a `coverOff` wall for at most 4 s, living troops ahead of mechs into an
EMP, split a banked wave against a primed diver or Clock Titan or a Moon Whale, a power inside an enemy Crush; VII+:
the dodge, baiting a primed cycle, no held ball behind hardlight near a Saboteur); the Generals' plan swaps (with
CONTENT-3). The held-ball read counts Cover, hardlight and stagger fronts from day one (lesson 3). Every rule keeps
the stance cooldowns, the 300 ms reaction floor, the decision interval and the snapshot delay. `stripSignatures` drops
`units[].fuse`, `diving`, `coverOff` and `primed`, and `sigOffContent` nulls the drop-3 book facts, so "AI off" is
fully off (drop 2's lesson). Live, drop-1 and drop-2 play unchanged (`signatures.live.test.ts` and the earlier AI
tests). No raid guard. Build on fake observations first; then on the real sim once K3a, K3b and C3a are merged; the
Future's rules on C3b.

### 6.6 VIEW-3: the tells and effects

One readable tell per kind at 844 × 390 with up to 80 units (A18.17.10's rules: one tell per mechanic, at most one
state icon per unit, glow only as a signal; A11 and A12), all ids through the manifest:
- **Fuse:** a small charge sprite on the carrier's hull that blinks faster toward `blastTick`; the planter's hand light
  blinks in time (a code fallback until ART's optional `detonate`); `fx.fuse_blast` shows the 40 lu ring; `fx.fuse_dud`
  is a fizzle puff that reads at a glance as "it failed".
- **Dive:** the bomb's ground shadow darkens and tightens over the telegraph (`fx.dive_shadow`), the plane pitches down
  (the optional `dive` clip or the sprite pitched); the strafe's dotted strip (`fx.strafe_line`) then a stitch of hits
  (`fx.strafe_stitch`); `fx.dive_spoiled` when the diver falls or freezes in time.
- **The EMP switch:** the wall's glance (`fx.hardlight_glance`), a flicker-out (`fx.hardlight_off`) and a boot-up
  (`fx.hardlight_on`); the formation glyph holds 0.5 s after the member leaves (lesson 6); the Sandbag's sand puff
  (`fx.sand_glance`).
- **The rest:** `fx.shard_burst` (the Crystal Guard; cracks at low HP from item 40's damage stages), `fx.crush_ring`
  and the reused mark glyph, `fx.gravity_pull` (the Can Opener), the Star Mortar's three stars in a row, the Hover
  Tank's hover trail with frost and goo sliding off during a rush, the Board Bandit's tumbling small troops, the Drone
  Carrier's two drones hovering just above its deck (placed from a manifest anchor until ART's optional `deck`).
- **Primed:** one anchor per primed card, the card's own part lit (the EMP coil, the Titan's dial, the Hermit's orb,
  the Keeper's lamp, the wing lights, the bay doors, the warp shimmer, the radio lamp); Lite a static sprite, Reduce
  motion a static glow.
Map the three new events; add drop-3 scenes to the sigfx page (scripted streams first, real-sim scenes once K3a, K3b
and C3a are merged, the Future's after C3b). Check Lite and Reduce motion; screenshots at both sizes in your report.

### 6.7 AUDIO-3: sounds (from M0; lesson 1)

The 20 ids of A18.17.18 in a `signatures3` sheet, registered in `src/audio/sounds.ts`: Fuse's stick, accelerating beep
(rate-limited, one train per side at a time), blast and dud; Dive's fall across the telegraph, bomb, strafe run and
spoil; the hardlight glance, down and up, and the EMP switch; the sand glance, the Crush pulse, the shard burst (three
variants), the board kick (three variants), the spanner and shell staggers, the two charge rises (tracks, hover).
Primed is silent. The enemy's cues 3 dB lower. Short, distinct, played back to back in a busy battle for fatigue. The
switch-on waits for the registry test on `contentFor({ signatures: 3 })`.

### 6.8 UI-3: chips, card detail, captions

- The keyword glyphs for Fuse and Dive, and the variant chips (`kw.<family>.<variant>.name`) in `keywordGlyphs.ts`.
- The Info preview beats of A18.17.18 (the `signature` showcase move): the charge and its fizzle, the shadow and the
  step-out, the strip, the wall switched off and back, a primed light baited, the drone passing a soldier dummy.
- The Strong and Weak lines (data-driven) checked on drop-3 cards; the Collection's family filter with the variants.
- First-seen captions (`hint.sig.fuse`, `hint.sig.dive`, `hint.sig.hardlight`), each shown on the telegraph or the
  stuck charge so the player can still answer it. The "charge now" advice only if `emp_window` passes ≥ +5.
- The two War Path teaching nodes (Dive in early Modern; the EMP switch in the Future's City half) by request to the
  War Path's owner.
- Screenshots at both sizes on `?dev=1&sig=3`; the copy guide for every string.

### 6.9 ART-3: pose clips

On a machine with the art pipeline (`docs/art-round/COMMON.md`; Blender), as drop 2's ART-2: W3 Modern the Tankette's
`charge`, the Sandbag Carrier's `shield_lock`; optional the Dive Bomber's `dive`, the Ghillie Sniper's `aim`, the Sticky
Bomber's `detonate`. W4 Future the Barrier Trooper's `shield_lock`, the Hover Tank's `charge`, the Can Opener's
`spear_set`; optional the Strafer's `strafe`, the Dish Crawler's `aim`, the Moonlings' `hop_back`, the Board Bandit's
`board_hop`, a Drone Carrier `deck` anchor. Drop-only poses in their own sheets (drop 2's rule). Cosmic art keeps its
`cosmic` family. Judge each beside its neighbours at game scale before reporting done.

### 6.10 GATES-3: tools and gates

- `--signatures 3` in every tool; the reference content for drop 3 is what is live before it (drop 2 plus the merge).
- G5's new proxies: `overrun_rush` (Modern: the Bulldozer with infantry; the Future: the Board Bandit rush),
  `hardlight_ball`, `heal_ball`, `decoy_screen`, `mono_dive`, `mono_fuse`, `mono_air`, `mono_mech`, `form_then_charge`;
  formats `short.industrial`, `full` and `w2.modern`.
- G2's scenarios of A18.17.18 (`fuse_window`, `fuse_dud`, `dive_ball`, `dive_spread`, `dive_aa`, `dive_bait`,
  `hardlight_wall`, `heal_tags`, `death_blast`, `overrun`, `volley_row`, `pulse_window`, the Hover Tank's `charge`
  rows); a scenario whose kind fires 0 times **fails** (lesson 19).
- G4 as a hard gate on the 780 Future pairs and Modern's, with the watch list.
- G6: Dive's and the EMP switch's breaker rows.
- **The event counts:** charges stuck, blasts, duds, dives, spoils, switches per match, per kind, in the smoke table
  (lesson 14).
- The SK rows (`dive_dodge` with its two-sided SK13 row, `emp_window`, `fuse_snipe`, `bait_cycle`, `split_wave`) on the
  skill board, or as scenario rows if the board's scripts are not on `main-ipy06f`.
- The integrity additions: the variant rule (a family repeats in an age only with distinct `variant`s; Flying keeps
  its exception) and the vanguard test (no vanguard is a raider or an overrunner).
- Report in `docs/signatures/reports/d3-gates.md`. Your smoke rows before X3 find broken things, not numbers.

### 6.11 TUNE-3: tuning on X3 (the lead with GATES-3)

1. Event counts first (lesson 14): a kind that rarely fires is a rule or AI question, not a number question.
2. G1 on the 34 changed cards and the probes, one lever at a time, each read on its own regenerated matrix at
   release size (F1e's rule).
3. G4 hard: the variant's numbers first (Hardened N, cleave count, reach, range, speed), then the signature's
   parameters; a pair still over 0.92 goes back to the lead as a rule question.
4. G5 and G6 with the levers below; G2 renames last.

| Lever (in order) | For |
|---|---|
| Fuse `nowBp` 3,000 → 5,000 (with `blastBp` 5,000), then `needsPlanter` false | the Sticky Bomber if duds dominate |
| Dive `telegraphMs` 1,500 → 1,200, `damage`, `maxTargets` 6 → 4, `minTargets` 2 → 3 | the Dive Bomber; the strafe's `halfLu` and `damage` for the Strafer |
| `hardlightOffMs` 3,000 → 2,000 or 4,000 | the EMP switch's G6 row and `emp_window` |
| `runUpIgnoresSlows` off; the Long Shot's slow 2,000 → 1,500 bp | the Hover Tank if `mono_momentum` passes 35% |
| The Board Bandit's HP and `trampleBp`; the Bulldozer's `maxSize` medium → small | `overrun_rush` |
| The hold-back order (6 Commando, 7 Hover Biker) | `raider_rush` |
| The Walker Mech's `reach` membership | its G6 row over +8 |
| Cover 25 → 20%, link 48 → 40 lu (drop 1's levers) | the held balls |

## 7. Shared files and interfaces

| File | Who | When |
|---|---|---|
| `src/contracts/**` | the lead only | any change by request (`docs/requests/sig3-contracts-<topic>.md`) |
| `docs/DESIGN.md` | the lead only | tracks send corrections in their report |
| `docs/decisions.md` | every track, append only | its own dated entries under "Signatures drop 3 (<TRACK>)" |
| `src/sim/state.ts`, `rules.ts`, `hash.ts`, `units.ts`, `systems/projectiles.ts` | the lead at M0; afterwards one hook call per kind by SIM-A3 and SIM-B3, noted in their reports | SIM-A3 merges first |
| `src/content/raw/signatures/drop3.ts` | CONTENT-3 | any time; never the `merge15` rows (item 15's tracks own them: drop 3 patches over them) |
| `src/content/generals.ts`, the merged Future loadouts | item 15's tracks | drop 3's General changes go through `PlanSwap` in `drop3.ts` |
| `src/i18n/content.en.json` | CONTENT-3 for drop-3 keys; item 15's copy track for its keys | coordinate in reports; one key, one owner |
| `src/render/eventMapper.ts` | VIEW-3 | from VIEW-3's first commit (it replaces the lead's no-op cases) |
| `src/visuals/manifest.ts` | VIEW-3 for effect and icon ids; ART-3 only through `manifest.units.ts` | additive |
| `src/audio/sounds.ts` | AUDIO-3 | additive |
| `tools/counters.ts` | CONTENT-3 | any time |
| `tools/**` (else), `tests/integrity/**` | GATES-3 | any time |
| `src/content/raw/<age>.ts`, `economy.ts`, `warPath.ts` (live rows) | nobody | until the switch-on commit (the lead); the War Path nodes by request |
| `package.json`, the lockfile, CI workflows | nobody | request through the orchestrator |

**Interfaces** (A18.17.18 is the source of truth):
- **Content fields everyone reads:** `AttackDef.fuse`, `AttackDef.volleyStepLu`; `AbilityDef` `dive`; `cover.hardlight`;
  `emp.hardlightOffMs`; `heal.tags`; `timeStop.statuses`; `firstHitBonus.runUpIgnoresSlows`; `SignatureDef.variant`,
  `SignatureDef.primed`; drop 1's and 2's fields as before.
- **Events** (the sim emits; VIEW, AI stats and GATES read): `fuse { id, by, phase, x, blastTick }`,
  `dive { id, phase, shape, x, halfLu, impactTick }`, `hardlight { id, on, by?, untilTick? }`; the built `hit`,
  `abilityUsed` (the EMP pulse), `statusApplied` (the Crush mark), `glanced`.
- **Observation** (AI): `units[].fuse`, `.diving`, `.coverOff`, `.primed`; drop 1's and 2's as before.
- **String keys** (CONTENT writes, UI reads): `card.<id>.sig.desc`, `card.<id>.strong`, `card.<id>.weak`,
  `kw.fuse.*`, `kw.dive.*`, `kw.heal.repair.name`, `kw.heal.mend.name`, `kw.summon.decoys.name`,
  `kw.summon.brood.name`; captions `hint.sig.fuse`, `hint.sig.dive`, `hint.sig.hardlight` (UI, `tutorial.en.json`).
- **Effect ids** (VIEW registers): the list in A18.17.18; icons `icon.kw.fuse`, `icon.kw.dive`.
- **Sound ids** (AUDIO registers): `fuse_stick`, `fuse_beep`, `fuse_blast`, `fuse_dud`, `dive_fall`, `dive_bomb`,
  `strafe_run`, `dive_spoiled`, `hardlight_glance`, `hardlight_down`, `hardlight_up`, `emp_switch`, `sand_glance`,
  `crush_pulse`, `shard_burst`, `board_kick`, `stagger_spanner`, `stagger_shell`, `charge_rise_tracks`,
  `charge_rise_hover`.
- **Clip names** (ART renders, VIEW plays with fallbacks): `charge`, `shield_lock`, `spear_set`; optional `dive`, `aim`,
  `detonate`, `strafe`, `hop_back`, `board_hop`; the anchor `deck`.

## 8. Threats and answers (for CONTENT's Strong and Weak lines and GATES' G3)

The named counters are A18.17.18's tables; these are the wider answer sets (costs in gold; powers and turrets by
name). Each threat has two answers at different costs, one costing no more than the threat, except Modern's cheap
infantry trio (a live G3 property, PLAN 10.7).

**Modern**

| Threat | Answers (cost) | Why |
|---|---|---|
| Tankette, Momentum (150) | SMG Squad (75, chaff), Bazooka Trooper (100), Sticky Bomber (100); the Rifleman (75) denies the rush | chaff eats the double shell; ×3 and Brace; a slow empties the run-up |
| A Tankette Wedge | Sticky Bomber (100), Rifleman (75), Bazooka Trooper (100) | the blast splashes the partner; a slowed Tankette falls out of step; ×3 |
| Assault Gun, Stagger (150) | Bazooka Trooper (100), Gyrocopter (200), Anti-Tank Gun (175) | ×3 from beyond its 90 lu; it cannot hit air; a turret |
| Behemoth Tank, Hardened (350) | Mortar Team (75), Bazooka Trooper (100, Shatter), Sticky Bomber (100) | big hits; Shatter skips the armor; ×2 against Legendaries |
| A Sandbag wall with shooters behind | Rifle Grenadier (75), Mortar Team (75), Radio Operator (110), Dive Bomber (200) | lobs, arcs, call-ins and dives pass cover |
| SMG Squad (75) | Trench Raider (50, cleave), Rifle Grenadier (75), Mortar Team (75), Dive Bomber (200) | many small bodies |
| Trench Raider, Bulldog Sergeant, Sandbag Carrier (50) | Rifle Grenadier (75), Tankette (150), Assault Gun (150) | splash; Heavy beats Infantry (no answer at 50: live) |
| Commando, Raider (50) | Trench Raider (50), Bulldog Sergeant (50), Sandbag Carrier (50), MG Nest (150) | only melee and structures stop it; the Rifleman's slow helps a blocker |
| Bulldozer, Overrun (200) | Bazooka Trooper (100), Sticky Bomber (100), Tankette (150) | braced or large troops block it; ×3 |
| Rifleman, Snag (75) | Sandbag Carrier (50), Trench Raider (50), Mortar Team (75) | cover; melee; outranged |
| Rifle Grenadier, Lob (75) | Rifleman (75), Gyrocopter (200), Assault Gun (150) | range 260 over 230; air; Heavy |
| Mortar Team, Long range (75) | Sticky Bomber (100), Gyrocopter (200), Paratroopers | inside its 90 lu minimum; air; behind the front |
| Bazooka Trooper, Sticky Bomber (100) | Trench Raider (50), Rifleman (75), Rifle Grenadier (75), Bulldog Sergeant (50) | light troops take less |
| A stuck charge (Fuse) | a stun or a kill on the planter in 1.5 s (Concussion Shells, Sniper Team, burst); infantry in front of the hulls; spread armor | a dud; the bomber is light melee; the splash needs neighbours |
| Radio Operator, Combat Medic (110) | Mortar Team (75), Ghillie Sniper (200), Gyrocopter (200) | they stand at the back |
| Gyrocopter, gunship (200) | Rifleman (75), Bazooka Trooper (100), MG Nest (150), Flak Gun (175), AA Screen | anti-air |
| Dive Bomber, Dive (200) | Rifleman (75), Bazooka Trooper (100), Flak Gun (175), AA Screen; no clump to dive on | anti-air, best inside the telegraph |
| Ghillie Sniper, Aimed Shot (200) | Sandbag Carrier (50), SMG Squad (75), Gyrocopter (200), Concussion Shells or Sniper Team during the aim | block, bait, reach, spoil |
| Bulldog Sergeant, Frenzy (50) | Rifle Grenadier (75), Assault Gun (150), Tankette (150) | burst before the rage |
| Sky Fortress, Riders (350) | SMG Squad (75), Bazooka Trooper (100), Flak Gun (175), Gyrocopter (200) | anti-air early, before it is over your army |

**The merged Future**

| Threat | Answers (cost) | Why |
|---|---|---|
| Hover Tank, slow-proof Momentum (150) | Can Opener (100), Tank Popper (100), Android Pair (50), Deckhand (50) | Brace and ×3; chaff eats the double shot; a stagger spoils it; slows do not |
| Walker Mech, Reach (150) | Rail Gunner (100), Lance Corporal (100), EMP Saboteur (200) | double through a file; ×3 and Burn; a stun |
| Crab Mech, Hardened (150) | Needle Gunner (75), Tank Popper (100), Lance Corporal (100), Dish Crawler (200) | Shatter skips the shell; big hits dwarf a cut of 16 |
| Asteroid Golem, Cleave (150) | Tank Popper (100), Can Opener (100), Lance Corporal (100), Arc Lobber (75) | ×3; never feed it squads |
| White Knight, Barrier (50) | Android Pair (50), Needle Gunner (75), EMP Saboteur (200) | many small hits; Shatter and the EMP strip it |
| Deckhand, Stagger (50) | Lens Ranger (75), Asteroid Golem (150), Crab Mech (150) | kill it first; heavies shrug off a spoiled swing |
| A Barrier Trooper wall with shooters | Sunball Thrower (75), Needle Gunner (75), Star Mortar (75), EMP Saboteur (200), Glass Rain | arcs pass; Shatter skips; the EMP switches it off for 3 s; powers pass |
| Crystal Guard, Death Blast (50) | Long Shot (75), Needle Gunner (75), Lens Ranger (75) | kill it from range; keep squads off it |
| Android Pair, squad (50) | Crystal Guard (50), Lens Ranger (75), Sunball Thrower (75), Asteroid Golem (150) | burst; ricochet; lob; cleave |
| Moonlings, Backstep (75) | Lens Ranger (75), Sunball Thrower (75), Walker Mech (150), Queue Jumper (200) | ricochet; lob; reach beyond the 30 lu trigger; blink |
| The Swarm Matron's Pack (200) | Crystal Guard (50), Lens Ranger (75), Sunball Thrower (75), Asteroid Golem (150), Strafer (200) | burst, ricochet, lob, cleave, strafe |
| The Projectionist's Stand-Ins (110) | Board Bandit (50), Lens Ranger (75), Sunball Thrower (75), Queue Jumper (200) | rides over them; splash; reach the source |
| Hover Biker, Raider (50) | White Knight (50), Deckhand (50), Android Pair (50), Stand-Ins (110), Laser Pointer (150) | melee and decoys stop it; a turret |
| Board Bandit, Overrun small (50) | Hover Biker (50), Rail Gunner (100), Can Opener (100), any wall | medium, braced troops and forts stop it |
| Long Shot, Snag (75) | Barrier Trooper (50), Sunball Thrower (75), Arc Lobber (75), Jetpack Trooper (200) | cover; arcs; air |
| Lens Ranger, Ricochet (75) | Barrier Trooper (50), Star Mortar (75), Queue Jumper (200) | cover; arcs; blink |
| Needle Gunner, Shatter (75) | Sunball Thrower (75), Walker Mech (150), Board Bandit (50) | splash; a Heavy; rides over it |
| Sunball Thrower, Lob (75) | Long Shot (75), Lens Ranger (75), Jetpack Trooper (200) | range 260-270 over 240; air |
| Arc Lobber, Long range (75) | Board Bandit (50), Queue Jumper (200), Jetpack Trooper (200), Drone Swarm | rides over it; blink; air; a lane power |
| Star Mortar, Volley row (75) | Board Bandit (50), Queue Jumper (200), Strafer (200), Crab Mech (150) | the same; air; Hardened cuts each star |
| The Anti-heavies (Rail Gunner, Can Opener, Lance Corporal, Tank Popper) | White Knight (50), Deckhand (50), Android Pair (50), Moonlings (75) | light troops take less |
| The supports (Repair Drone, Tendril Nurse, Overclock Engineer, Projectionist, Beacon Keeper, Hush Monk) | Needle Gunner (75), Star Mortar (75), Lance Corporal (100, Burn), Queue Jumper (200) | the back line; anti-heal |
| EMP Saboteur (200) | Deckhand (50), Long Shot (75), Lance Corporal (100) | it stuns only mechs; living troops first; outrange it |
| Jetpack Trooper, gunship (200) | Long Shot (75), Needle Gunner (75), Rail Gunner (100), Ray Gun (150), Drone Carrier (350) | anti-air |
| Strafer, Dive (200) | Long Shot (75), Needle Gunner (75), Rail Gunner (100); a split wave | anti-air, best inside the 1 s; no clump to strafe |
| Dish Crawler, Aimed Shot (200) | Deckhand (50), Barrier Trooper (50), Projectionist (110), EMP Saboteur (200), Queue Jumper (200); a power on the aim | spoil, block, bait, stun, reach |
| Overload Android, Frenzy (200) | Tank Popper (100), Lance Corporal (100), EMP Saboteur (200) | burst it past half; a stun |
| Queue Jumper, Leap (200) | Deckhand (50) beside the shooters, Asteroid Golem (150), Clock Titan (350) | melee near the back; a freeze |
| Sky Hermit, Crush (200) | Star Mortar (75), Queue Jumper (200); step back for 4 s or bait the pulse | the back line; deny the window |
| Beacon Keeper, War Cry (110) | Needle Gunner (75), EMP Saboteur (200), Queue Jumper (200) | strip; reach |
| Clock Titan, Time Stop (350) | Tank Popper (100), Lance Corporal (100), Projectionist (110) | ×2 against Legendaries; Stand-Ins bait the stop, then the wave goes in the 20 s after |
| Drone Carrier, Riders (350) | Arc Lobber (75), Tank Popper (100), Lance Corporal (100); splash for the drones | arcs; the ramp; ×3 |
| Mothership, Call-in (350) | Long Shot (75), Needle Gunner (75), Rail Gunner (100), Drone Carrier (350) | anti-air; shoot it down before it crosses your army |
| Moon Whale, Cone (350) | Tank Popper (100), Can Opener (100), Swarm Matron (200) | the ramp; the pull; a swarm outlasts the song |
| A held heal ball (a mech front, a Repair Drone, shooters behind a Barrier Trooper) | Star Mortar (75), Lance Corporal (100), EMP Saboteur (200), Strafer (200), Sky Hermit (200) with the Arc Lobber | depth, Burn, the switch, the strafe, a marked window with Spotting |

## 9. Effort (agent-days)

| Track | Drop 3 |
|---|---|
| Lead: M0 contracts and shared slots, M20 golden, rulings | 1.5 |
| SIM-A3: Fuse and Dive | 3-3.5 |
| SIM-B3: the switch, heal tags, the pulse status, the volley row, the slow-proof run-up, `primed` | 2-2.5 |
| CONTENT-3: two halves, 60 patches, strings, the matrix | 3-4 |
| AI-3 | 2.5-3 |
| GATES-3 | 2-2.5 |
| TUNE-3 (lead + GATES-3; 34 G1 rows, G4 hard on 780 pairs) | 6-8 |
| VIEW-3 (nine primed anchors included) | 4-5 |
| UI-3 | 2 |
| ART-3 clips | 1-1.5 |
| AUDIO-3 | 1-1.5 |
| REVIEW and release | 1-1.5 |
| **Total** | **about 29-36** |

Item 51 planned drop 3 at 18-24 and item 15 added 1.5-2.5 for the twins. The difference: four small kinds and a view
field beyond Fuse and Dive (each one makes a twin distinct or a cycle readable), G4 as a hard gate on a 40-card age,
the sounds from M0, the primed tells, and drop 2's real costs (its two SIM tracks and tuning on regenerated matrices).
About half (M0, K3a, K3b, C3a, S3, W3, G3's tools, A3 on fakes, V3 and U3 on Modern, roughly 15-17 agent-days) can run
now behind the switch; the rest waits for the merge and drop 2's switch-on (section 4). Wall clock: about three weeks
with three or four agents, the tuning on shared machines the long pole.

## 10. Risks and the cut list

| Risk | Answer |
|---|---|
| The merge slips, and C3b and X3 with it | The now-work does not depend on it; if the merge is more than one release late, the lead may ship Modern alone under its own overlay id, decided at X3 and told to the owner |
| Tuning drags on a 40-card age (780 pairs, G4 hard) | A smoke G4 read on C3b's first matrix to find the pairs early; the variant's numbers first; tune only on X3 |
| The planter rule makes the Sticky Bomber weak, or nobody uses the window | Its dud share and `fuse_snipe` are reported first; levers `nowBp`, then `needsPlanter` off |
| Dive too strong against held formations or useless against a spread army | `dive_ball`, `dive_spread`, `dive_bait`, `mono_dive`; levers `telegraphMs`, `damage`, `maxTargets`, `minTargets` |
| The held balls grow (hardlight walls, heal balls, decoy screens) | `hardlight_ball`, `heal_ball`, `decoy_screen` and drop 1's balls in the smoke table; the bot reads every shield front from day one; Dive and the switch as breakers |
| The slow-proof Hover Tank dominates a starter mirror | `mono_momentum`, its probe; levers in 6.11 |
| A Common overrunner rushes the base | `overrun_rush` ≤ 25%; the Board Bandit's levers |
| Too much on a phone at 80 units (charges, shadows, strips, primed lights) | One dive per side per 2 s (the lockout), small charge sprites, one beep train per side, primed on the unit's own art, G10 among 80 units, Lite and Reduce motion |
| Bots do not use or answer the mechanics | Event counts, the SK rows, the tiers' rules, `strength` gates |
| Silent tells (drop 1's S1) | AUDIO-3 from M0; the registry test gates the switch-on |
| Look-alike texts across ages (review 9) | One age-true detail per line; a test that no two cards of different ages share a description |

**Cut list** (cut from the top):
1. The primed lights on the four second-tier cards (Radio Operator, Beacon Keeper, Mothership, Queue Jumper).
2. The optional clips (code fallbacks exist).
3. The two War Path teaching nodes (the captions and the Info preview stay).
4. The bots' tier VII+ dodge and bait (the tier III-VI rules stay).
5. The primed observation field (the view's lights stay; bots estimate the cycles from the lane, as for War Cry).

**Never cut:** Fuse, Dive (both shapes), the EMP switch, heal tags, the pulse status, the volley row and the slow-proof
run-up: each makes a card distinct in its age (A18.17.1, item 15 1.2) or is the age's showpiece; the counter web of
both ages; the tells and their sounds; G4; the gates.

## 11. Questions for the owner

Only these two need the owner; every other choice in the drafts is the lead's, recorded in `docs/decisions.md`.

1. **Start the half of drop 3 that cannot change the game now, or wait until drop 2 is live?** About half of drop 3
   (15-17 of 29-36 agent-days: the new rules, the Modern cards, sounds, clips, tools) can be built now behind the
   switch, beside drop 1's and drop 2's releases and the merge. **Recommended: start now.** Nothing a player sees
   changes, and it shortens the time from the merge to drop 3, which is when the Future shows its look-alike cards.
   Waiting saves little: the work is the same, and drop 1's and drop 2's lessons are already in the design.
2. **One release with look-alike cards in the Future: acceptable?** The merge ships in its own release before drop 3
   (item 15's plan, because it changes saves and is easiest to check and undo alone). Between the two releases the
   merged Future has nine pairs of cards that play alike. **Recommended: yes, for one release only**, with drop 3 as the
   very next release. The alternative is to hold the merge back and ship both together: no look-alikes, but a bigger,
   riskier release that is harder to undo.

## 12. The lead's rulings

(Written as the tracks report, as PLAN-2 section 7 did.)
