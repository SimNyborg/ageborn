# Signatures drop 3: the parallel build plan (Modern and the merged Future Age)

Drop 3 of queue items 51 and 52 (owner approval 2026-12-08: "a signature for every troop, counters you can see,
formations"). **The spec is `docs/DESIGN.md` A18.17**: drops 1 and 2's rules hold (A18.17.1-A18.17.17), and
A18.17.18 holds drop 3's kinds, interactions, formations, the full 60-card roster, the counter web, AI, safeguards,
switch, gates, teaching and lessons, written by the lead from three parallel drafts (kinds, Modern, the merged Future)
and revised after three critics (balance and sim, players and copy, the plan) on 2026-12-25. Drop 2's plan,
`docs/signatures/PLAN-2.md`, is the pattern; this plan changes what drop 3 needs.

Three owner decisions of 2026-12-24/25 shape drop 3 (all final):
1. **Future and Cosmic are one Future Age** (`docs/design-history/item15-merge-future-cosmic.md`): every card of both
   stays, the ex-Cosmic cards drop to the Future's power scale, and the nine near-twin pairs become variants with
   distinct jobs. Drop 3 is therefore Modern (20 cards) and the merged Future (40 cards): still 60 cards.
2. **The freed slot becomes the Samurai Age**, a separate design (`item15-samurai-age.md`), not part of this drop's
   content; its contract list rides drop 3's contract pass at M0 and its Draw kind is built inert beside drop 3
   (section 4).
3. **Item 58** (the game feels flat; make it more strategic and skill-based): drop 3's signatures must create
   decisions, timing windows and counterplay both players can see and act in at phone speed, not passive stat bumps
   (`docs/design-history/item58-strategic-depth.md`; the skill board's decisions in `item58-board-decisions.md`).

## 1. What is in place, and what drop 3 is

**In place** (on `main-ipy06f` at 3ff732a or later):

| What | Where | State |
|---|---|---|
| Drop 1's kinds: Momentum, Cover and the coverage rule, Hardened, Shatter, Shove (Stagger), Aimed Shot, Raider, War Cry statuses, Siege range, the formation pass with the grace | `src/sim/**` | built; switch-on (R4) after release run 3 (PLAN section 10.7), `SIM_VERSION` 11.0.0 |
| Drop 2's kinds: Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting; the Firing Line and the Square | `src/sim/**`, `drop2.ts` | built behind its switch; X2 runs now on drop 1's F1e numbers and fix round F2 is under way (PLAN-2 section 8); its switch-on (R2, 11.1.0) waits for drop 1's |
| The built kinds drop 3 reuses: called strikes (a delayed impact), EMP, Time Stop, Heal, Riders, Death Blast, Summon, Volley with `scatter`, the leap machinery, the Lead's struck-splash stagger | `src/sim/**` | built |
| The release switch, `contentFor({ signatures })`, `SIGNATURE_DROPS` and `SIGNATURE_COUNTERS` in `src/content/drops.ts`, the overlays, `--signatures <n>`, `?dev=1&sig=<n>`, the gate kit (`tools/gates/`), G1's judging rule and probes | `src/content/**`, `tools/**` | built in drops 1 and 2 |
| Item 15's merge: the merged roster, the rescale (× 33,200 / 44,800), the twins' resolution, the phases | `item15-merge-future-cosmic.md` | designed; phase 0 now; phase 1 (the `merge15` overlay) after drop 1's switch-on; no `merge15` code yet |
| The Samurai Age: placement, the First Cut (`draw`), roster, contracts | `item15-samurai-age.md` | designed (merge 6fbdf01); its contract list waits for drop 3's pass |
| Item 57 (troops that move unnaturally): MOTION-LIB re-renders the starters and every age's Commons (batch 1 has its GO) | `docs/feedback/motion-lib.md` | running on a Blender slot |
| Item 58: the diagnosis, change 8 (caught committed, judged at the cast), the skill board | `item58-strategic-depth.md`, `item58-board-decisions.md` | designed; SK3 reported, not gated, until its phase C |
| This plan and A18.17.18 | `docs/signatures/PLAN-3.md`, `docs/DESIGN.md` | this commit |

**What drop 3 is** (A18.17.18 has the rules and numbers):
- **Ages:** Modern (20 cards) and the merged Future (40 cards: the City, the Fleet and the Moon). No new card.
- **Two new kinds, the EMP switch and five small rules** (plus the variant field below), each inert on content without
  it:

| Kind | What it does | Data | Cards |
|---|---|---|---|
| **Fuse** | a landed swing deals 30% at once and sticks a charge that blows 2 s later for 70% of the hit, splashing troops within 40 lu; it fizzles if its thrower is dead, stunned or under an enemy power's running telegraph then (judged at the cast) | `AttackDef.fuse` | Sticky Bomber |
| **Dive** | every few seconds it locks the densest group of standing enemies, shows a shadow or a strip, flies to the spot and strikes it after a 2 s telegraph; spoiled if the diver is dead, stunned or under an air-hitting power then; the bomber flies with its own front | `AbilityDef` `dive`, shapes `bomb` and `strafe`, `escortLu` | Dive Bomber (bomb), Strafer (strafe) |
| **The EMP switch** | an EMP switches enemy hardlight Cover off for 3 s | `cover.hardlight`, `emp.hardlightOffMs` | Barrier Trooper, EMP Saboteur |
| Heal tags | a healer treats only allies with its tags (an identity field) | `heal.tags` | Repair Drone (`mech`), Tendril Nurse (`bio`) |
| Pulse status | a periodic pulse marks instead of stunning | `timeStop.statuses` | Sky Hermit |
| Volley row | a volley's shells land in a row behind the aim point, no RNG (an identity field) | `AttackDef.volleyStepLu` | Star Mortar |
| Splash stagger | a shove on a splash shot staggers the impact's primary (today it is dropped) | `AttackDef.shove` on a splash attack | Assault Gun |
| Primed | one shared glint while a cycle that waits for enemies is ready; a `primed` event for the view, the same flag for bots | `SignatureDef.primed`, event `primed`, `Observation.units[].primed` | Dive Bomber, Strafer, EMP Saboteur, Clock Titan, Sky Hermit |

- **Signature variants** (`SignatureDef.variant`, presentation and gates): Heal `repair` and `mend`, Summon `decoys` and
  `brood` in the merged Future, Flying `carpet` on the Sky Fortress in Modern; the integrity test counts a family
  plus its variant, so Modern has 20 signatures over 19 families and the Future 40 over 38.
- **Drop-1 and drop-2 families on drop-3 cards** (no new sim code beyond the splash stagger): Momentum (Tankette,
  Hover Tank), Cover (Sandbag Carrier, Barrier Trooper), Hardened (Behemoth 17, Crab Mech 16), Shatter (Bazooka
  Trooper, Needle Gunner), Stagger (Assault Gun, Deckhand), Aimed Shot (Ghillie Sniper, Dish Crawler), Raider
  (Commando, Hover Biker), Overrun (Bulldozer medium, Board Bandit small), Burn (Lance Corporal), Focus (Tank Popper),
  Backstep (Moonlings), Death Blast (Crystal Guard), Riders (Drone Carrier).
- **Tags against the art** (data): the Asteroid Golem becomes `bio`, the Projectionist's Stand-In loses `mech`; every
  Future mech's line says "mech".
- **Formations:** no new formation and no bonus change. Memberships: `cover` Sandbag Carrier, Barrier Trooper; `shove`
  Deckhand; `reach` Walker Mech, Can Opener; `beast` Swarmling. The two ranged chargers get no `charger` role (their
  Wedge would add nothing but a push).

## 2. Rules for every track

1. **The release switch (A18.17.13).** Drop 3 lives in `src/content/raw/signatures/drop3.ts` (two parts,
   `drop3Modern` and `drop3Future`), an overlay on drops 1 and 2 and on item 15's `merge15` overlay (section 7a).
   Tools, tests and dev pages reach it with `contentFor({ signatures: 3 })`, `--signatures 3` and `?dev=1&sig=3`. The
   live game, drop 1, drop 2 and the merge never see it.
2. **Additive and inert.** Every new sim rule acts only when content carries its field; new state is hashed only when
   present (the X0 pattern), under drop 3's reserved hash tags −81 to −89. Every golden on `main-ipy06f` stays
   byte-identical and `SIM_VERSION` stays as it is until drop 3's switch-on. Live, drop-1, drop-2 and merge play stay
   identical: the AI's regression tests and the earlier drops' tests must not change.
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
   diff; the lead or the owning track applies it. In a shared sim file you add one hook call per kind, nothing else;
   the logic lives in your own modules (drop 2's `sig2aRules.ts` pattern).
8. **Nothing tuned before X3** (lesson 2): smoke rows before X3 find broken things, never numbers. Every lever is read
   on a regenerated matrix.
9. **Copy:** `docs/copy-guide.md` for every string; no em dashes; every number in a string is read from the data by a
   test; each shared rule string holds for every card that uses it; the keyword "Stagger", never "push"; "armor",
   "first hit"; never "lu" in a player string.
10. **The AI-tells pass** (`docs/research/ai-tells.md` Part 8) on every report: each new effect, sound, clip and line
    seen or heard at game scale next to its neighbours before it is called done.

## 3. Milestones

| # | Milestone | Who | Needs | Ends with |
|---|---|---|---|---|
| M0 | The contracts (types only, B15.5) with the Samurai's list; every drop-3 state slot, hash tag (−81 to −89) and compile stub; no-op stubs for the delayed impact's dispatch hook; the hash-tag uniqueness test; the event mapper's no-op cases | lead | this plan | every golden unchanged; the slots tested as inert |
| I15 | The interface with item 15 (section 7a) confirmed by both leads | lead + item 15's lead | M0 | `docs/requests/sig3-item15-interface.md` agreed |
| G3a | The variant-aware integrity test and the vanguard test (small; first) | GATES-3 | M0 | `tests/integrity/signatures.test.ts` counts family plus variant |
| K3a | Fuse and Dive, with the delayed impact in SIM-A3's own module | SIM-A3 | M0 | each kind with its tests on a fixture copy; event counts in a scripted 80-unit battle |
| K3b | The EMP switch, heal tags, the pulse status, the volley row, the splash stagger, the `primed` helper (event and observation) | SIM-B3 | M0 | the same |
| K3c | The Samurai's Draw kind, inert | SIM-C3 (the Samurai's sim track) | M0, after K3a and K3b merge | `item15-samurai-age.md` 4.2's tests on a fixture copy |
| C3a | `drop3Modern`, the schema, the strings (Modern and the keywords), the Modern plan swaps, `contentFor({ signatures: 3 })` on Modern | CONTENT-3 | M0, G3a | `signatures.drop3.test.ts` (Modern) |
| S3 | The 20 drop-3 sound ids and assets, registered | AUDIO-3 | M0 | the registry test on `--signatures 3` |
| W3 | The W3 Modern and W4 Future pose clips and the primed anchors | ART-3 | M0, MOTION-LIB's batch for each shared card | sheets and manifest entries within the byte budget |
| V3 | The tells, effects and sound mapping on scripted streams, then on the real sim | VIEW-3 | M0, then K3a, K3b, C3a, S3 | screenshots at both sizes, Lite and Reduce motion |
| U3 | Chips and variants, glyphs, captions (Modern first), then the Info preview beats | UI-3 | M0, C3a; the beats after V3's mapper cases and effects | screenshots |
| A3 | The bots' drop-3 rules on fake observations, then on the real sim | AI-3 | M0, then K3a, K3b, C3a | live, drop-1 and drop-2 play unchanged; `overrun_rush` at smoke size before the Future rows land |
| G3 | The tools and gates for drop 3: proxies, scenarios, SK rows, the event counts, the smoke table, the shard table, "AI off" | GATES-3 | M0, then C3a | `reports/d3-gates.md` |
| | **Drop 1's switch-on** (PLAN section 9, R4) | drop 1's lead | | `SIM_VERSION` 11.0.0 |
| M15 | Item 15 phase 1: the `merge15` overlay (the Cosmic rows folded into the Future, the rescale, the turret and fort variants), with its visuals' `ArtAge` | item 15's tracks | drop 1's switch-on | `contentFor({ signatures, merge15: true })` |
| C3b | `drop3Future` as deltas over the merged rows, its strings, the variants, the tag audit, the Future plan swaps, the copy pass in crew order | CONTENT-3 | C3a, I15, M15's content, G3a | `signatures.drop3.test.ts` (both ages); a smoke G4 on its first matrix |
| | **Drop 2's switch-on** (PLAN-2 R2) | drop 2's lead | | `SIM_VERSION` 11.1.0 (or 12.0.0) |
| M20 | Golden `signatures-3` on `tests/fixtures/signatures3.ts`, with a test that counts what it plays | lead | K3a, K3b, drop 2's switch-on | the golden |
| | **The merge's release** (item 15 phase 1, its own release, no `SIM_VERSION` step) | item 15's lead | drop 2's switch-on | the merged Future live |
| C3c | Every Future patch re-derived from the merge's final rows; the patch-only test re-run | CONTENT-3 | the merge's release | `drop3Future` on the shipped merge |
| X3 | `generated/counters.sig3.json` on drop 2's and the merge's final numbers | CONTENT-3 | C3c, K3a, K3b | the drop-3 matrix |
| T3 | Tuning on X3 (G1-G8, the probes, G4 hard, WP, the SK rows), the named counters renamed on the last matrix | lead + GATES-3 (TUNE-3) | X3 | every row green or reported |
| RV3 | REVIEW (the AI-tells pass, item 57's motion check) | REVIEW | T3, V3, U3, S3, W3 | the S1 and S2 list |
| F3 | Fix round (section 6.12) | lead + F3 tracks | RV3 | REVIEW's S1s closed, a release-size run green |
| R3 | The owner's video, the switch-on (section 12) | lead | F3 | drop 3 live, the release after the merge's |

## 4. Order: what starts now, and what waits

```
now ──────────── drop 1 switch-on ────── drop 2 switch-on ── merge release ── C3c, X3 ── T3 ── RV3, F3 ── R3
 M0 ─┬─ I15 (with item 15's lead)        M20 golden
     ├─ G3a integrity ─ C3a Modern rows ─── M15 ── C3b Future rows ───────────── C3c ── X3
     ├─ K3a (Fuse, Dive), K3b (small kinds), then K3c (the Samurai's Draw, inert)
     ├─ S3 sounds; W3 clips after MOTION-LIB's batch for each shared card
     ├─ V3, U3 (scripted, then Modern on the real sim) ── Future on the real sim (after C3b and the ArtAge work)
     ├─ A3 (fake observations) ────────── on drop-3 content (after C3a, C3b)
     └─ G3 tools and scenarios (test fixture) ── smoke rows on C3a, then C3b (smoke G4 on both first matrices)
```

**The critical path, with expected dates** (estimates from today's state; each date moves with the gate before it):

| Gate | Expected | What it waits on |
|---|---|---|
| Drop 1's switch-on (R4) | 2026-12-28 to 2027-01-04 | release run 3 (PLAN 10.7) |
| M15, the merge's content rows | about 2027-01-12 | drop 1's switch-on, then item 15's build (17-24 agent-days in all) |
| C3b | about 2027-01-19 | M15's rows and I15 |
| Drop 2's switch-on (R2) | 2027-01-11 to 01-22 | F2 and release run 2 (PLAN-2 8.2), after R4 |
| The merge's release | 2027-02-01 to 02-12 | drop 2's release run (the merge's tuning needs the machines after it), the save migration |
| C3c and X3 | 2-3 days after the merge's release | the merge's final rows |
| T3 | about two weeks after X3 | 3-4 cloud runs (section 9) |
| RV3 and F3 | about one week | REVIEW's list |
| R3, drop 3 live | 2027-03-01 to 03-12 | the owner's video |

So the live Future shows its nine look-alike pairs for about **4 weeks (3-5)** between the merge's release and drop 3's.
Other releases (the Mint, the upgrade paths, item 56's scenes, the ranks) may ship in that gap: none of them touches the
nine pairs (owner question 2).

**Now, behind the switch** (the kinds are inert without content, so nothing here can change the live game, drop 1,
drop 2 or the merge):
- M0: the contracts and the shared slots (lesson 15), and I15 with item 15's lead.
- G3a, then C3a: the Modern half of the overlay, its schema, strings and plan swaps. Until the merge's overlay exists,
  `contentFor({ signatures: 3 })` compiles Modern alone and leaves the Future and Cosmic as live, unsigned; the
  integrity test checks only ages with signatures, so that is consistent. It compiles with drop 2's matrix file until
  X3: fine for building and smoke runs, not for tuning.
- K3a and K3b: every kind with its unit tests, on fixture copies that carry the fields (Modern's and the merged
  Future's starting numbers can be typed into a fixture without the merge); then K3c.
- S3 sounds. W3 clips once MOTION-LIB has re-rendered each shared card (section 6.9).
- V3 and U3 on scripted streams, then on Modern on the real sim; A3 on fake observations; G3's tools, proxies,
  scenarios and shard table on a drop-3-shaped test fixture.

**After drop 1's switch-on:** item 15's phase 1 builds the `merge15` overlay. **C3b waits for its content rows** (the
fold and the rescale) and for I15, because drop 3's Future patches are deltas over the merged rows; the Future's
real-sim scenes (V3), its UI checks (U3) and the bots on Future content (A3) wait for C3b and for item 15's `ArtAge`
work (item 15 3.7 and 5.13: without it the merged Future's palettes and effect variants are wrong in screenshots).

**After drop 2's switch-on:** golden `signatures-3` (M20), recorded once on drop 2's version so it is not re-recorded
for it.

**After the merge's release:** C3c (the re-sync), X3 (the drop-3 matrix needs drop 2's final numbers and the merged
Future's tuned ones), then T3, RV3, F3 and R3.

**Other items:**
- **The Samurai Age (decided).** The owner picked it, so item 15 6.4 applies: its contract list
  (`item15-samurai-age.md` B15.5) joins M0 and WP0 bumps once; SIM-C3, the Samurai's own sim track, builds the Draw
  kind inert from its 4.2 after K3a and K3b merge; its golden follows drop 3's; its art pilot takes the first free
  Blender slot (section 6.9). Its content, AI and tuning come after drop 3's switch-on. Its effort is in its own
  budget (`item15-samurai-age.md` 9.2), not in section 10.
- **Item 57.** MOTION-LIB owns the starters' and Commons' sheets while its batches run; ART-3 renders drop-3 poses
  only from `main-ipy06f`'s sheets after MOTION-LIB's batch for that card, or hands its clips to MOTION-LIB as one of
  its batches if the orchestrator prefers. Item 57's motion check is an exit item of G10 and RV3.
- **Item 58.** Change 8's "judged at the cast" is the source check of Fuse and Dive. A planted charge and a diver join
  change 8's committed states only with their own passing lever rows. The SK rows of A18.17.18 run on the skill board
  where it exists, else as GATES-3 scenario rows.
- **Items 12, 42 and 58** may bump `SIM_VERSION` before drop 3; the lead schedules the versions and the golden numbers.

## 5. The tracks

| Track | Owns (exact) | Brief |
|---|---|---|
| **lead** | `src/contracts/**`; `docs/DESIGN.md`; `docs/signatures/**` (plans, briefs, `reports/d3-lead.md`, `video-3.md`, `release-3.md`); the M0 slots and stubs in `src/sim/state.ts`, `rules.ts`, `hashState.ts`, `units.ts`, `systems/projectiles.ts` (the dispatch hook's no-op stub); `src/sim/test/hashTags.test.ts`; the golden `signatures-3` and `tests/fixtures/signatures3.ts` (M20) | 6.1 |
| **SIM-A3** | in `src/sim/`: `systems/delayedImpact.ts`, `systems/fuse.ts`, `systems/dive.ts`, `sig3aRules.ts` (new); one hook call per kind in `systems/projectiles.ts` (the dispatch), `systems/combat.ts` or `systems/impacts.ts` (a charge sticks), `systems/abilities.ts` (the dive search), `systems/movement.ts` (the dive flight and the escort), `observe.ts` (`fuse`, `diving`); `src/sim/test/signatures3a*.test.ts` | 6.2 |
| **SIM-B3** | in `src/sim/`: `systems/hardlight.ts`, `primed.ts`, `sig3bRules.ts` (new); one hook call per rule in `systems/abilities.ts` (the switch, heal tags, the pulse status), `systems/formations.ts` (`coverOff`), `systems/projectiles.ts` and `systems/impacts.ts` (the splash stagger), the volley code, `observe.ts` (`coverOff`, `primed`); `src/sim/test/signatures3b*.test.ts` | 6.3 |
| **SIM-C3** | the Samurai's Draw kind, inert, in its own modules (`systems/draw.ts`, `sig3cRules.ts`) with one hook per shared file, as `item15-samurai-age.md` 4.2 | 6.3b |
| **CONTENT-3** | `src/content/raw/signatures/drop3.ts` (new) and its entries in `SIGNATURE_DROPS` and `SIGNATURE_COUNTERS` (`src/content/drops.ts`); in `src/content/`: `schema.ts`, `compile.ts` (`plainLevy`), `test/signatures.drop3*.test.ts`; `src/i18n/content.en.json` (drop-3 keys and the keyword rewordings); later `generated/counters.sig3.json`; `tools/counters.ts` | 6.4 |
| **AI-3** | `src/ai/sig3*.ts` (new) and the drop-3 hooks in `src/ai/**`; `src/ai/test/signatures3*.test.ts` | 6.5 |
| **VIEW-3** | `src/visuals/effects/signatureRecipes.ts` (drop-3 recipes); effect and icon ids in `src/visuals/manifest.ts`; `src/render/eventMapper.ts` (the drop-3 cases); `src/render/signatureFeel.ts`; the drop-3 hunks of `src/render/feel.config.json` (events to sounds, gaps, the fizz runtime); `src/dev/sigfx/**` (drop-3 scenes); `src/render/test/signatures3*.test.ts` | 6.6 |
| **AUDIO-3** | the drop-3 sound ids in `src/audio/sounds.ts`, the `signatures3` sheet and its assets, the drop-3 case in `src/audio/test/registry.test.ts` | 6.7 |
| **UI-3** | `src/core/keywordGlyphs.ts` (Fuse, Dive and the variants); `src/ui/screens/cardDetail/**`, `collection/**`, `src/ui/components/**` (the chip); `src/render/showcase/**`; `src/i18n/ui.en.json`; `src/tutorial/hints.ts`, `src/i18n/tutorial.en.json`; the two War Path teaching nodes as a dev patch for the switch-on commit | 6.8 |
| **ART-3** | the drop-3 pose clips and primed anchors: `art/blender/units/<card>.py` of the cards in 6.9 (after MOTION-LIB's batch for each), their drop-only sheets, their `src/visuals/manifest.units.ts` entries | 6.9 |
| **GATES-3** | `tools/**` except `tools/counters.ts` (new drop-3 tools in `tools/signatures/` until F2 closes), including `stripSignatures` and `sigOffContent` in `tools/lib/jobs.ts`; `tests/integrity/**` additions (the variant rule, the vanguard test); drop 3's shard table for `tools/gates` | 6.10 |
| **TUNE-3** | the lead with GATES-3; numbers only, in `drop3.ts` through CONTENT-3 | 6.11 |
| **F3 tracks** | named by the lead from REVIEW's list (6.12) | 6.12 |

## 6. Briefs

Every brief assumes only the repo. Read first, in this order: `CLAUDE.md`; this plan (sections 1-5 and your brief);
`docs/DESIGN.md` A18.17.1-A18.17.5, A18.17.13, A18.17.17 and A18.17.18 (read the sections you need with offsets);
`item15-merge-future-cosmic.md` sections 3.3-3.5; the drop-3 contracts in `src/contracts/` (search for "drop 3"); drop
2's reports in `docs/signatures/reports/d2-*.md` and drop 1's fix-round reports `f1-*.md` for the patterns and the
mistakes your track's twin met.

### 6.1 Lead: M0, I15, M20, rulings

1. **The contracts** (A18.17.18 "Contracts"), types only, with DESIGN B15.5: the content fields, the state slots, the
   four events, the four observation fields, and the Samurai's list (`item15-samurai-age.md` B15.5).
2. **The shared slots** (lesson 15), before the SIM tracks split: `UnitState.coverOffUntil`, `diveReadyTick` and
   `diveAt`, `SideState.diveLockTick`, the Samurai's `UnitState.draw`; their hash tags (drop 3 −81 to −89, the
   Samurai −91 to −93, hashed only when present); compile stubs in `rules.ts` (the compiled `fuse`, `dive`,
   `hardlight`, `healTags`, `pulseStatuses`, `volleyStep`, `primed` read from content and unused); a no-op dispatch
   hook in `systems/projectiles.ts` that calls an empty `stepDelayed` SIM-A3 replaces. No delayed-impact logic: that is
   SIM-A3's. Tests: the slots are absent from the state and the hash on live, drop-1, drop-2 and merge content; every
   golden byte-identical; `hashTags.test.ts` fails on any repeated tag in `src/sim/hashState.ts`.
3. **The event mapper's no-op cases** for `fuse`, `dive`, `hardlight`, `primed` and the Samurai's three events (VIEW-3
   and the Samurai's view track replace them).
4. **I15:** write section 7a's proposal into `docs/requests/sig3-item15-interface.md` and agree it with item 15's lead
   before C3a merges; C3b depends on the agreed text.
5. **M20, golden `signatures-3`** after drop 2's switch-on: the list in A18.17.18, with a test that counts each item.
   T3 or F3 may re-record it when they change a drop-3 rule, with the reason in the commit.
6. **Rulings** on the tracks' open questions, written into this plan as section 14, as PLAN-2 section 7 did.

### 6.2 SIM-A3: Fuse and Dive

Learn the patterns first: called strikes (`callStrike` in the abilities system and `p.kind === 'strike'` in
`systems/projectiles.ts`), drop 2's Burn (credit to a source) and Focus (an attack field), the windup cancel, the
power cast state (for "judged at the cast").
1. **The delayed impact** (`systems/delayedImpact.ts`, compiled in `sig3aRules.ts`): one record type for both kinds
   (the checked source id, the carrier or the locked x, radius, cap, shape), hashed under the M0 tags only while one
   is pending; the carrier-follow and the fixed point; the source check on the arrival tick: dead, stunned, or inside
   the zone of an enemy power whose telegraph is running and that can hit it (air for a diver). Reached from
   `systems/projectiles.ts` by the M0 dispatch hook.
2. **Fuse.** `AttackDef.fuse { delayMs, nowBp, blastBp, radius, needsPlanter }`, exactly as A18.17.18's table: the
   now-hit through the pipeline; the charge created when the swing resolves on a living primary (a troop or a fort;
   the base takes the whole hit at once); the carrier-follow in step 10; the planter check and the blast collected on
   its tick; the point splash under the area rule, never covered and skipping the leap filter; the dud; the carrier
   dead before the blast tick or killed by an earlier impact of the blast's step 13 (a point splash at its last x,
   every target at the secondary share); underground (the surface, the carrier untouched); the credit; the `fuse`
   events and `units[].fuse` in the observation. Tests: stick and blow; each dud cause (death, stun, a power cast on
   the planter before the blast that lands after it; a stagger does not); a leaping or hopping carrier still hit; the
   carrier dying first and dying in the same step 13; a fort carrier; the base; marks and Hardened at the blast tick;
   several charges; credit and bounty; hashing only while a charge is pending; both orders and a twin mirror.
3. **Dive.** `AbilityDef` `dive { … }` as A18.17.18: readiness; the search on ticks where `tick % 5 === 0` over
   standing troops only (on the lane before the last movement step and not moved in it), centre to centre, the point
   counted; the sliding window over the side's x-sorted standing troops, O(k); `minTargets`; the side lockout; the
   lock (`diveAt`) and the telegraph event; the dive flight to the locked x (step 15; the remaining distance over the
   ticks left, rounded up); the landing as a fixed-point delayed impact with the diver check; the bomb (splash) and
   strafe (line) shapes; forts as a called strike; the escort (`escortLu`; its normal drop keeps today's targets);
   `units[].diving`. Tests: the point rule and each tie-break; a marching wave never dived and no cooldown spent;
   fighting, held and blocked troops counted; no dive under `minTargets`; the lockout between two divers; the flight
   (plane over the point on the landing tick); the escort (never more than `escortLu` past its front, back when the
   front falls back, its gate when none is out); spoiled by death, by a stun and by an air-hitting power cast in the
   telegraph; a held troop that leaves the circle on Charge is missed and one pulled in is hit; decoys and squads as
   bait; underground troops ignored; both shapes' caps; both orders and a twin mirror.

Done: K3a merge-ready; every golden unchanged; a "how to use" note per kind in your report; each kind's event count
in a scripted 80-unit battle (a kind that cannot fire is a blocking finding, lesson 22).

### 6.3 SIM-B3: the switch and the small kinds

1. **The EMP switch.** `cover.hardlight`, `emp.hardlightOffMs`, `coverOffUntil`; the order inside a pulse (strip,
   switch, stun); in step 7 the switch zeroes the trooper's `coverBp` and `coverStops` and removes it from this tick's
   coverers; the formation pass treats it as having no `cover` role (no grace for it; its partners keep theirs); on
   again on the first tick ≥ `coverOffUntil`; later ends win; other stuns keep the built next-tick rule; the
   `hardlight` events (off and on); `units[].coverOff`. Tests: a shot in the same tick passes; the wall re-forms
   without it; it still blocks raiders; forts ignore it; two Saboteurs in one tick; the end tick.
2. **Heal tags.** `heal.tags` filters the pick list. Tests: the Repair Drone passes a `bio` ally, the Tendril Nurse a
   `mech` one; Burn still halves the heal.
3. **The pulse status.** `timeStop.statuses` with both freezes 0 compiling to no stun (not to one tick). Tests: the
   mark on every enemy in the radius, air and Legendaries at full; Spotting reads it; a power hit on a marked troop is
   raised (pipeline step 6).
4. **The volley row.** `AttackDef.volleyStepLu` with `volley`; the schema refuses `scatter` beside it (CONTENT-3).
   Tests: three shells at the aim point, +40 and +80 lu away from the shooter, no RNG drawn.
5. **The splash stagger.** In `collectProjectileImpact`'s splash branch, a shot's `shove` is copied onto the impact
   (knockback from the shot's own, 0 for the Assault Gun) as the Lead's struck-splash path does; `impacts.ts`
   staggers only the primary. Tests: the primary's windup spoiled, Focus reset, no push; the other splash targets
   untouched; no live, drop-1 or drop-2 content changes (no splash shover exists).
6. **`primed`** (`primed.ts`): one helper derives readiness from the timers (the next-use tick of `dive`, `emp` or
   `timeStop`, and the side lockout where it has one); `observe.ts` reads it for `units[].primed`, and the sim emits
   `primed { id, on }` when it flips (events are not hashed). Tests: each of the five cards, the event and the
   observation agree on every tick of a scripted battle, and no field or event on live content.

Done: K3b merge-ready; every golden unchanged. The orchestrator merges SIM-A3 first; SIM-B3 then merges `main-ipy06f`.

### 6.3b SIM-C3: the Samurai's Draw, inert

From `item15-samurai-age.md` 4.2 and its B15.5: the `draw` kind in its own modules, one hook per shared file, after
K3a and K3b have merged; inert until content uses it; its golden after drop 3's. Its brief, effort and report belong
to the Samurai's plan; this plan only orders it.

### 6.4 CONTENT-3: the drop-3 overlay, schema and strings

1. **C3a (now, after G3a):** `drop3Modern`, a `SignatureOverlay` part with `drop: 3` (see `drop2.ts` and its helpers):
   a patch for every Modern card (A18.17.18's Modern table: family, Strong and Weak keys, named counters, the changed
   rows only, the Sky Fortress's `variant: 'carpet'`), the hold-back order's comment (6 Commando, 7 Hover Biker),
   memberships, and the Modern plan swaps through `PlanSwap` (Boomsworth the Dive Bomber, Rook the Sticky Bomber, Moss
   the Sandbag Carrier, Kettle the Commando and the Tankette). Register it in `SIGNATURE_DROPS` and
   `SIGNATURE_COUNTERS` so `contentFor({ signatures: 3 })` applies drops 1-3; before `merge15` exists it compiles
   Modern alone.
2. **C3b (after I15 and M15's content):** `drop3Future`, the 40 patches written as deltas over item 15's merged rows
   (section 7a: helpers in drop 2's `plus()` pattern; arrays such as `heal`, `emp`, `timeStop` and `riders` built from
   the base row's values, never copied absolutes); the variants; the tag audit (the Asteroid Golem `bio`, the Stand-In
   without `mech`); the Swarmling's `beast`; the Future plan swaps on item 15's loadouts (Boomsworth the Star Mortar,
   Rook the EMP Saboteur, Moss the Barrier Trooper, Kettle the Hover Biker, the Board Bandit and the Hover Tank,
   Tempest the Beacon Keeper and the Sky Hermit); `contentFor({ signatures: 3 })` implies `merge15: true` from then on,
   and the compiler refuses `drop3Future` without merged rows. **Before C3b merges, a copy pass:** read the 40 Future
   lines in crew order (City, Fleet, Moon) against item 15 3.2, at most one gravity word and one shard word in the age,
   one concrete object per line, checked against each card's art script.
3. **C3c (after the merge's release):** re-derive every Future patch from the merge's final rows and re-run the
   patch-only test; any payment set against a moved base is reported to the lead.
4. **The schema** accepts every new field; it refuses `volleyStepLu` beside `scatter`, `timeStop.statuses` with a
   non-zero freeze, and `dive.escortLu` on a unit without the `bomber` ability. `plainLevy` strips `cleave`; levies
   inherit an `onHit` slow (live ranged levies already carry their template's); tests on both levies of
   `contentFor({ signatures: 3 })`.
5. **Strings** in `src/i18n/content.en.json`: `card.<id>.sig.desc`, `strong` and `weak` for every card with a new
   line, and the mech suffix on every Future mech's line (kept cards get it as a text-only change); `kw.fuse`,
   `kw.dive`, the variant keys (`kw.<family>.<variant>.name` and `.rule`); the keyword rewordings of A18.17.18
   (`momentum`, `daze`, `volley`, `overrun`, `warCry`, `sunder`, `riders`). The copy guide; one age-true detail per
   line; no line shared with another age's; chip names at 12 letters or fewer; the Board Bandit's Weak line names its
   blockers by class, never "medium".
6. **Tests** (`signatures.drop3.test.ts`): the roster lists (every collectable card of both ages has its planned
   family; the family-plus-variant rule itself lives only in GATES-3's integrity test); each patch names only what it
   changes; every number in a drop-3 string, keyword rules included, read from the data; each reworded shared rule
   checked against every card that uses it (a Momentum line says "knocks back" exactly when its `knockback` > 0); a
   card's `mech` tag matches "mech" in its line in both ages; live, drop-1, drop-2 and merge content unchanged by drop
   3's module.
7. **X3** (after C3c): `npx tsx tools/counters.ts --signatures 3` writes `counters.sig3.json`. Named counters are
   renamed only on the last matrix (lesson 12).

### 6.5 AI-3: the bots' drop-3 rules

From A18.17.18's AI section: the book facts (read from content fields, never ids: `fuse`, `dive`, `hardlight`,
`empSwitch`, `healTags`, `deathBlast`, `overrunSize`, `primed`); the estimates (a diver in its telegraph ×1.5 against
the standing troops under its point, a planter ×1.5 in a power's value); the tier table (III-IV: the Sticky Bomber
with a front, anti-air and the Saboteur ×1.25 against scouted divers and hardlight walls, a plan's healer by tags, the
**overrunner base-threat read** (an unblocked overrunner, per `overrunSize`, braced troops and forts, read by the
base's own defence as A18.17.11's raider read); V-VI: no Hold-to-form under a diver without anti-air, Charge into a
`coverOff` wall for at most 4 s, living troops ahead of mechs into an EMP, split a banked wave against a primed diver
or Clock Titan or a Moon Whale, a power on enemies marked by its own Sky Hermit's pulse; VII+: break the hold (one
Charge tap of 3 s or more, only for held, unengaged troops, only when its decision lands with enough ticks left for its
slowest troop there to walk `halfLu`), baiting a primed cycle, no held ball behind hardlight near a Saboteur); the
Generals' plan swaps (with CONTENT-3). The held-ball read counts Cover, hardlight and stagger fronts from day one
(lesson 3). Every rule keeps the stance cooldowns, `AI_STANCE_GAP_TICKS`, the 300 ms reaction floor, the decision
interval and the snapshot delay. Your report lists every observation field and book fact "AI off" must strip; GATES-3
implements the stripping (6.10). Live, drop-1 and drop-2 play unchanged (`signatures.live.test.ts` and the earlier AI
tests). No raid guard. Build on fake observations first; then on the real sim once K3a, K3b and C3a are merged; the
Future's rules on C3b. **Done** includes an `overrun_rush` read at smoke size on Modern (the Bulldozer) and on a
Future fixture (the Board Bandit) before the Future rows land (lesson 18).

### 6.6 VIEW-3: the tells, effects and sound mapping

One readable tell per kind at 844 × 390 with up to 80 units (A18.17.10's rules: one tell per mechanic, at most one
state icon per unit, glow only as a signal; A11 and A12), all ids through the manifest:
- **Fuse:** a small charge on the carrier's hull with a sputtering fuse whose spark shortens toward `blastTick` (Modern
  is the 1940s: no electronic beeper); the bomber's hand spark in time (a code fallback until ART's optional
  `detonate`); `fx.fuse_blast` shows the 40 lu ring; `fx.fuse_dud` is a fizzle puff that reads at a glance as "it
  failed".
- **Dive:** the bomb's ground shadow darkens and tightens over the telegraph (`fx.dive_shadow`) while the plane
  wheels and dives to it (the optional `dive` clip or the sprite pitched), so plane, shadow and bomb meet at one point;
  the strafe's dotted strip (`fx.strafe_line`) then a stitch of hits along it (`fx.strafe_stitch`); `fx.dive_spoiled`
  when the diver falls or freezes in time.
- **The EMP switch:** the wall's glance (`fx.hardlight_glance`), a flicker-out (`fx.hardlight_off`) and a boot-up
  (`fx.hardlight_on`); the formation glyph holds 0.5 s after the member leaves (lesson 6); the Sandbag's sand puff
  (`fx.sand_glance`).
- **The rest:** `fx.geode_burst` and the Crystal Guard's slab crack stages (required; from item 40's damage stages),
  `fx.pulse_ring` with a ground tint under the marked troops for 4 s (no per-unit mark glyph), `fx.ring_pull` (the Can
  Opener), `fx.stagger_splash` (the HE shell), the Star Mortar's three stars in a row, the Board Bandit's tumbling
  small troops and its per-pass kick, the Drone Carrier's two drones hovering just above its deck (from a manifest
  anchor until ART's optional `deck`).
- **Primed:** one shared cue, a signal-colour glint of at least about 6 px at 844 × 390, at one anchor per primed card
  (ART-3's anchors, or your own hand-placed offset table until they exist, stated in your report), driven by the
  `primed` event; Lite a static sprite, Reduce motion a static glint. A test checks that the glints and the
  observation's `primed` agree over a scripted battle.
- **Sound mapping** (after S3 lands, so the registry test passes): the drop-3 hunks of `feel.config.json` map each
  drop-3 event to AUDIO-3's ids with their gaps (`feel.tuning.soundGapMs`), and `signatureFeel.ts` runs the fizz: its
  rate read from `blastTick`, at most one fizz train per side, the enemy's cues 3 dB lower.
Map the new events; add drop-3 scenes to the sigfx page (scripted streams first, real-sim scenes once K3a, K3b and C3a
are merged, the Future's after C3b and item 15's `ArtAge` work). Check Lite and Reduce motion; screenshots at both
sizes in your report.

### 6.7 AUDIO-3: sounds (from M0; lesson 1)

The 20 ids of A18.17.18 in a `signatures3` sheet, registered in `src/audio/sounds.ts`: Fuse's stick, rising fizz,
blast and dud; Dive's fall across the telegraph, bomb, strafe run and spoil; the hardlight glance, down and up, and
the EMP switch; the sand glance, the Sky Hermit's sigh, the geode burst (three variants), the board kick (three
variants), the bash and shell staggers, the two charge rises (tracks, hover). Primed is silent. Age-true: Modern's cues
sound like the 1940s (a sputtering fuse, not a beeper), the Future's like the promised future. Short, distinct, each
played back to back with its age's set and in a busy battle for fatigue before the sheet is called done. **ElevenLabs:**
about 20 nodes at the default 4 takes (about 80 takes) in one run under one approval, asked of the orchestrator before
the run (AUDIO-2's pattern); takes, credits used and the curation in your report. Add a drop-3 case to
`src/audio/test/registry.test.ts`: every drop-3 beat plays its own cue, no stand-in (review 9b's rule for drop 1). The
switch-on waits for the registry test on `contentFor({ signatures: 3 })`.

### 6.8 UI-3: chips, card detail, captions

- The keyword glyphs for Fuse and Dive, and the variant chips (`kw.<family>.<variant>.name`) in `keywordGlyphs.ts`;
  Flying's `carpet` keeps the Flying chip.
- First-seen captions (`hint.sig.fuse`, `hint.sig.dive`, `hint.sig.coverHardlight`, `hint.sig.sunderPulse`,
  `hint.sig.primed`), each led by its chip's word. Fuse, Dive and the pulse go through drop 2's urgent caption path
  (the Sapper's), shown on the stuck charge, the shadow or the ring so the player can still answer; the others wait for
  the calm gate. `hint.sig.primed` shows once, on the first cycle spent on a bait. The "charge now" advice only if
  `emp_window` passes ≥ +5.
- The Info preview beats of A18.17.18 (the `signature` showcase move), built last, on VIEW-3's mapper cases and
  effects: the charge and its fizzle, the held clump and the dive, the strip, the wall switched off and back, a glint
  baited, the drone passing a soldier dummy.
- The Strong and Weak lines (data-driven) checked on drop-3 cards; the Collection's family filter with the variants.
- The two War Path teaching nodes (Dive in early Modern; the EMP switch in the Future's City half) as a dev patch for
  the switch-on commit (live War Path rows stay frozen until then); the Future's waits for item 15's region rework.
- Screenshots at both sizes on `?dev=1&sig=3`; the Future's after item 15's `ArtAge` work; the copy guide for every
  string.

### 6.9 ART-3: pose clips and anchors

On a machine with the art pipeline (`docs/art-round/COMMON.md`; Blender), as drop 2's ART-2:
- **Order and files.** MOTION-LIB owns the starters' and Commons' sheets while its batches run. For each card both
  touch (the Tankette, Sandbag Carrier, Barrier Trooper, Hover Tank, Can Opener and Board Bandit), wait for MOTION-LIB's
  batch, then render from `main-ipy06f`'s post-MOTION-LIB script and sheet; or the orchestrator hands drop 3's clips
  to MOTION-LIB as one of its batches. Drop-only poses go in their own sheets (`<slug>.sig3.x`, drop 2's rule).
  **Blender slots:** MOTION-LIB first, the Samurai pilot on the first free slot (its owner look check gates its long
  pole, `item15-samurai-age.md` 9.1), ART-3 next (it is small and needed only by RV3).
- **Required:** W3 Modern the Tankette's `charge` (and the Tin Tankette skin's), the Sandbag Carrier's `shield_lock`;
  W4 Future the Barrier Trooper's `shield_lock`, the Hover Tank's `charge`, the Can Opener's `spear_set`, the Board
  Bandit's `board_hop` with its per-pass kick (it is what tells the Bandit from the Hover Biker). **Optional:** the Dive
  Bomber's `dive`, the Ghillie Sniper's `aim`, the Sticky Bomber's `detonate`, the Strafer's `strafe`, the Dish
  Crawler's `aim`, the Moonlings' `hop_back`, a Drone Carrier `deck` anchor.
- **The primed anchors:** a new `anchorsLu.primed` exported from Blender for the five primed cards (Dive Bomber,
  Strafer, EMP Saboteur, Clock Titan, Sky Hermit) and the Grandfather Clock skin, and the Lite static glint sprites;
  if the export is not ready when VIEW-3 needs it, VIEW-3 keeps a hand-placed offset table and says so.
- **Budget:** each drop-only sheet at or under ART-2's average bytes per pose clip, totals reported; decoded sheets
  within `sheetBudget`'s 600 MB cap.
- Cosmic art keeps its `cosmic` family. Judge each clip beside its neighbours at game scale, with item 57's motion
  check (frame strips at game scale, the AI-tells pass), before reporting done.

### 6.10 GATES-3: tools and gates

- **First (G3a):** the integrity test counts a family plus its `variant` (a family repeats in an age only with distinct
  variants; Flying keeps its exception), and the vanguard test (no vanguard is a raider or an overrunner). C3a and C3b
  depend on it.
- `--signatures 3` and `--merge15` in every tool; the reference content for drop 3 is drop 2 plus the merge until the
  merge is live, then live (section 7a). New drop-3 tools go in `tools/signatures/` until F2 closes (F2-GATES owns the
  rest of `tools/**` meanwhile).
- **"AI off" fully off:** `stripSignatures` drops `units[].fuse`, `diving`, `coverOff` and `primed` (and the `primed`
  event from AI stats), and `sigOffContent` nulls the drop-3 book facts AI-3 lists; a test that the bot's decisions on
  drop-3 content with AI off equal those on content without drop 3's AI facts.
- G5's new proxies: `overrun_rush` (Modern: the Bulldozer with infantry; the Future: the Board Bandit rush),
  `hardlight_ball`, `heal_ball`, `decoy_screen`, `mono_dive`, `mono_fuse`, `mono_air`, `mono_mech`, `air_base_share`,
  `form_then_charge`; formats `short.industrial`, `full` and `w2.modern`.
- G2's scenarios of A18.17.18 (`fuse_window`, `fuse_dud`, `dive_ball`, `dive_spread`, `dive_aa`, `dive_bait`,
  `decoy_bait`, `hardlight_wall`, `heal_tags`, `death_blast` with the Crystal Guard mirror, `overrun`, `volley_row`,
  `pulse_window`, `splash_stagger`, `charge` for both chargers); a scenario whose kind fires 0 times **fails**
  (lesson 19).
- G4 as a hard gate on the 780 Future pairs and Modern's, with the watch list, and a smoke G4 on the first C3a and C3b
  matrices.
- G6: Dive's and the EMP switch's breaker rows. WP: the Modern and Future regions at Normal tier, drop against
  reference, every level within 10 points.
- **The SK rows:** SK1 and the two-rule-script row (`steady_ctrbank` against `steady`) in `w2.modern` and
  `w1.future`, drop 3 against the reference; SK2 at smoke size at X3 and at the board's size in the release run; the
  SK3 levers (`dive_hold`, `emp_window`, `fuse_snipe`, `bait_cycle`, `split_wave`) each with its SK13 row (the board's
  decision-5 method) and a human-latency row (a decision every 1.2-2.5 s, plus 0.5-1.0 s of drag for a power cast). On
  the skill board, or as scenario rows if the board's scripts are not on `main-ipy06f`.
- **The event counts:** charges stuck, blasts, duds, dives, spoils, switches, splash staggers and charges per match,
  per kind, in the smoke table (lesson 14).
- **The shard table** for `tools/gates` (the gates README's per-drop shard regexes): section 9's rows over five shards,
  `w1.future` split in two.
- Report in `docs/signatures/reports/d3-gates.md`. Your smoke rows before X3 find broken things, not numbers.

### 6.11 TUNE-3: tuning on X3 (the lead with GATES-3)

1. Event counts first (lesson 14): a kind that rarely fires is a rule or AI question, not a number question.
2. G1 on the 36 changed cards and the probes (and the reported unchanged air-hitting Commons): each candidate lever is
   read at 1,000 matches on its own regenerated matrix (F1e's rule, PLAN 10.7; PLAN-2 8.1 item 4), several candidates
   per round in parallel; release size only on the cloud confirmation rounds (section 9).
3. G4 hard: the variant's numbers first (HP and damage shape, Hardened N, cleave count, reach, range, speed), then the
   signature's parameters; a lever on a kept card adds its G1 row and its string; a pair still over 0.92 goes back to
   the lead as a rule question.
4. G5, G6, WP and the SK rows with the levers below; G2 renames last.

| Lever (in order) | For |
|---|---|
| Fuse `nowBp` 3,000 → 5,000 (with `blastBp` 5,000), then `needsPlanter` false; `delayMs` never below 2,000 | the Sticky Bomber if duds dominate |
| Dive `damage`, `maxTargets` 6 → 4, `minTargets` 2 → 3, `escortLu` 60 → 100, the drop 44 → 55; never a shorter telegraph (a phone player needs it) | the Dive Bomber |
| Strafe `halfLu` 60 → 50, `damage` 70 → 60, `maxTargets` 4 → 3 | the Strafer |
| `hardlightOffMs` 3,000 → 2,000 or 4,000 | the EMP switch's G6 row and `emp_window` |
| The Hover Tank's `runUpLu` 120 → 80 (a shorter clear run) | its charges per match if slows leave it almost none |
| The Board Bandit's HP, speed and `trampleBp`; the Bulldozer's `maxSize` medium → small | `overrun_rush` |
| The hold-back order (6 Commando, 7 Hover Biker) | `raider_rush` |
| The Projectionist: the EMP's, Time Stop's and the pulse's triggers skip summons that deal 1 damage or less, or the Stand-In's `maxAlive` 3 → 2 and `everyMs` 6,000 → 8,000 | the Projectionist over +3, or `decoy_bait` |
| The Drone Carrier's rider damage 6 → 5, then its point-defence laser | its G1 row |
| The Crystal Guard's burst 120 → 90, radius 60 → 45 | its G1 row, `death_blast` |
| The Walker Mech's `reach` membership | its G6 row over +8 |
| The Walker Mech's and the Barrier Trooper's HP and damage shape | G4 against the Crab Mech and the White Knight |
| Cover 25 → 20%, link 48 → 40 lu (drop 1's levers) | the held balls |

### 6.12 F3: the fix round (between REVIEW and R3)

Planned like F1 (PLAN section 10) and F2 (PLAN-2 section 8): the lead reads REVIEW's list and the last run and names
the tracks, at least F3-SIM (sim fixes, with the tracks' modules), F3-CONTENT (texts, renames, numbers), F3-AI,
F3-VIEW/UI (tells and screens) and F3-GATES (tool fixes, the confirmation rounds and the release-size re-check). Exit:
REVIEW's S1s closed and its S2s fixed or ruled, every gate row green or with the owner with the lead's reading, a
release-size run green.

## 7. Shared files and interfaces

| File | Who | When |
|---|---|---|
| `src/contracts/**` | the lead only (one contract pass for drop 3 and the Samurai) | any change by request (`docs/requests/sig3-contracts-<topic>.md`); item 15's contract needs (e.g. `RetiredAgeId`) by request into the same pass where the timing fits. UPGRADES-12, MINT-42 and LEAD-PROTO edit it now: their merged commits come first, M0 rebases on them |
| `docs/DESIGN.md` | the lead only | tracks send corrections in their report |
| `docs/decisions.md` | every track, append only | its own dated entries under "Signatures drop 3 (<TRACK>)" |
| `src/sim/state.ts`, `rules.ts`, `units.ts`, `hashState.ts` | the lead at M0; afterwards one hook call per kind by SIM-A3, SIM-B3 and SIM-C3, noted in their reports | SIM-A3 merges first, then SIM-B3, then SIM-C3; drop 3's hash tags −81 to −89 and the Samurai's −91 to −93 only (UPGRADES-12 holds −121 to −123, MINT-42 −42, LEAD-PROTO −71 to −73) |
| `src/sim/observe.ts`, `systems/abilities.ts`, `combat.ts`, `impacts.ts`, `damage.ts`, `targeting.ts`, `formations.ts`, `movement.ts`, `projectiles.ts` | one hook call per kind by the SIM track that owns the kind (section 5) | the same order; in-flight edits by UPGRADES-12, MINT-42, LEAD-PROTO and item 58's board merge first, and each SIM track rebases on them |
| `src/sim/sig3aRules.ts`, `sig3bRules.ts`, `systems/delayedImpact.ts`, `fuse.ts`, `dive.ts`, `hardlight.ts`, `primed.ts` | SIM-A3 (the first five), SIM-B3 (the last three) | new files, no conflicts |
| `src/content/raw/signatures/drop3.ts` | CONTENT-3 | any time; never the `merge15` rows (item 15's tracks own them: drop 3 patches over them) |
| `src/content/drops.ts`, `compile.ts`, `schema.ts` | F2-CONTENT, item 15's content track and CONTENT-3, hunk by hunk | merge order F2-CONTENT, then item 15, then CONTENT-3 |
| `src/content/generals.ts`, the merged Future loadouts | item 15's tracks | drop 3's General changes go through `PlanSwap` in `drop3.ts` |
| `src/i18n/content.en.json` | CONTENT-3 for drop-3 keys; item 15's copy track for its keys; UPGRADES-12 and MINT-42 for theirs | one key, one owner; coordinate in reports |
| `src/render/eventMapper.ts` | VIEW-3 (drop-3 cases); UPGRADES-12 and MINT-42 for theirs | from VIEW-3's first commit (it replaces the lead's no-op cases) |
| `src/render/feel.config.json` | VIEW-3 for the drop-3 hunks | after S3 merges (the registry test fails on an unregistered sound) |
| `src/visuals/manifest.ts` | VIEW-3 for effect and icon ids; ART-3 only through `manifest.units.ts` | additive |
| `src/audio/sounds.ts`, `src/audio/test/registry.test.ts` | AUDIO-3 | additive |
| `art/blender/units/<card>.py` and the sheets of the Tankette, Sandbag Carrier, Barrier Trooper, Hover Tank, Can Opener and Board Bandit | MOTION-LIB first (item 57), FACES where it re-renders a face, then ART-3 | ART-3 starts a card only after MOTION-LIB's batch for it has merged |
| `src/ai/**` | AI-3 for `src/ai/sig3*.ts` and the drop-3 hooks; UPGRADES-12, MINT-42 and item 58's board for theirs | drop-3 logic in new `sig3*` files; hooks after the in-flight merges |
| `tools/counters.ts` | CONTENT-3 | any time |
| `tools/**` (else), `tests/integrity/**` | GATES-3; F2-GATES while F2 runs (release run 2 and its go files) | drop-3 additions in `tools/signatures/` until F2 closes, then `tools/lib/jobs.ts` and the shard table |
| `src/content/raw/<age>.ts`, `economy.ts`, `warPath.ts` (live rows) | nobody | until the switch-on commit (the lead); the War Path nodes as UI-3's dev patch |
| `package.json`, the lockfile, CI workflows | nobody | request through the orchestrator |

**Interfaces** (A18.17.18 is the source of truth):
- **Content fields everyone reads:** `AttackDef.fuse`, `AttackDef.volleyStepLu`; `AbilityDef` `dive` (with
  `escortLu`); `cover.hardlight`; `emp.hardlightOffMs`; `heal.tags`; `timeStop.statuses`; a `shove` on a splash
  attack; `SignatureDef.variant`, `SignatureDef.primed`; drop 1's and 2's fields as before.
- **Events** (the sim emits; VIEW, AI stats and GATES read): `fuse { id, by, phase, x, blastTick }`,
  `dive { id, phase, shape, x, halfLu, impactTick }`, `hardlight { id, on, by?, untilTick? }`, `primed { id, on }`;
  the built `hit`, `abilityUsed` (the EMP pulse), `statusApplied` (the pulse's mark), `glanced`, `knockback`
  (the splash stagger's `spoiled`).
- **Observation** (AI): `units[].fuse`, `.diving`, `.coverOff`, `.primed`; drop 1's and 2's as before.
- **String keys** (CONTENT writes, UI reads): `card.<id>.sig.desc`, `card.<id>.strong`, `card.<id>.weak`,
  `kw.fuse.*`, `kw.dive.*`, `kw.heal.repair.*`, `kw.heal.mend.*`, `kw.summon.decoys.*`, `kw.summon.brood.*`; captions
  `hint.sig.fuse`, `hint.sig.dive`, `hint.sig.coverHardlight`, `hint.sig.sunderPulse`, `hint.sig.primed` (UI,
  `tutorial.en.json`).
- **Effect ids** (VIEW registers): the list in A18.17.18; icons `icon.kw.fuse`, `icon.kw.dive`.
- **Sound ids** (AUDIO registers): `fuse_stick`, `fuse_fizz`, `fuse_blast`, `fuse_dud`, `dive_fall`, `dive_bomb`,
  `strafe_run`, `dive_spoiled`, `hardlight_glance`, `hardlight_down`, `hardlight_up`, `emp_switch`, `sand_glance`,
  `pulse_sigh`, `geode_burst`, `board_kick`, `stagger_bash`, `stagger_shell`, `charge_rise_tracks`,
  `charge_rise_hover`.
- **Clip and anchor names** (ART renders, VIEW plays with fallbacks): `charge`, `shield_lock`, `spear_set`,
  `board_hop`; optional `dive`, `aim`, `detonate`, `strafe`, `hop_back`; the anchors `primed` and `deck`.

### 7a. The interface with item 15 (I15: to agree with item 15's lead before C3a merges)

The drop-3 side's proposal; C3b depends on the agreed version in `docs/requests/sig3-item15-interface.md`:
1. **The signature and the order.** `contentFor(opts: { signatures: number; merge15?: boolean })` applies drop 1,
   drop 2, `merge15` and drop 3, in that order. `merge15` is item 15's own overlay kind, not a `SignatureOverlay`: it
   moves rows between ages, which `UnitPatch` cannot (it has no `age`).
2. **The merged rows.** Item 15's content track exports `mergedFutureRows` (the folded, rescaled and tuned rows by id)
   from its module (`src/content/raw/merge15/`). `drop3Future` imports them and writes each patch as a delta over
   them (drop 2's `plus()` pattern: an added field, a scaled number, an array built from the base row's values), never
   as a copied absolute, so a retune of the merge cannot be silently reverted.
3. **At the merge's switch-on.** Item 15 folds its rows into `raw/future.ts` and keeps `mergedFutureRows` as a
   re-export of the live rows, so `drop3.ts`'s import does not move. `AgeId` loses `cosmic` then: `drop3.ts` names no
   Cosmic age or file. `contentFor({ signatures: 3 })` refuses `drop3Future` without merged rows (from the overlay or
   from live content).
4. **Tools.** `--merge15` in every tool until the merge is live; `referenceContent(3)` is drop 2 plus `merge15` until
   then, live after.
5. **Shared files** (one owner per hunk, the merge order in section 7): `drops.ts`, `compile.ts`, `schema.ts`;
   `src/contracts/**`; `generals.ts`; `content.en.json`; the War Path rows (item 15's until drop 3's switch-on commit).

## 8. Threats and answers (for CONTENT's Strong and Weak lines and GATES' G3)

The named counters are A18.17.18's tables; these are the wider answer sets (costs in gold; powers and turrets by
name). Each threat has two answers at different costs, one costing no more than the threat, except Modern's cheap
infantry trio (a live G3 property, PLAN 10.7).

**Modern**

| Threat | Answers (cost) | Why |
|---|---|---|
| Tankette, Momentum (150) | SMG Squad (75, chaff), Bazooka Trooper (100), Sticky Bomber (100); the Rifleman (75) denies the run | chaff eats the double shell; ×3 and Brace; a slow empties the run-up |
| Assault Gun, Stagger (150) | Bazooka Trooper (100), Gyrocopter (200), Anti-Tank Gun (175) | ×3 from beyond its 90 lu; it cannot hit air; a turret |
| Behemoth Tank, Hardened (350) | Mortar Team (75), Bazooka Trooper (100, Shatter), Sticky Bomber (100) | big hits; Shatter skips the armor; ×2 against Legendaries |
| A Sandbag wall with shooters behind | Rifle Grenadier (75), Mortar Team (75), Radio Operator (110), Dive Bomber (200) | lobs, arcs, call-ins and dives pass cover; a wall stands, so a dive finds it |
| SMG Squad (75) | Trench Raider (50, cleave), Rifle Grenadier (75), Mortar Team (75), Dive Bomber (200) | many small bodies |
| Trench Raider, Bulldog Sergeant, Sandbag Carrier (50) | Rifle Grenadier (75), Tankette (150), Assault Gun (150) | splash; Heavy beats Infantry (no answer at 50: live) |
| Commando, Raider (50) | Trench Raider (50), Bulldog Sergeant (50), Sandbag Carrier (50), MG Nest (150) | only melee and structures stop it; the Rifleman's slow helps a blocker |
| Bulldozer, Overrun (200) | Bazooka Trooper (100), Sticky Bomber (100), Tankette (150) | braced or large troops block it; ×3 |
| Rifleman, Snag (75) | Sandbag Carrier (50), Trench Raider (50), Mortar Team (75) | cover; melee; outranged |
| Rifle Grenadier, Lob (75) | Rifleman (75), Gyrocopter (200), Assault Gun (150) | range 260 over 230; air; Heavy |
| Mortar Team, Long range (75) | Sticky Bomber (100), Gyrocopter (200), Paratroopers | inside its 90 lu minimum; air; behind the front |
| Bazooka Trooper, Sticky Bomber (100) | Trench Raider (50), Rifleman (75), Rifle Grenadier (75), Bulldog Sergeant (50) | light troops take less |
| A stuck charge (Fuse) | stopping the thrower within 2 s: a kill (burst fire, the Ghillie Sniper), a stun (Concussion Shells), a power cast on him (Sniper Team, Concussion Shells); infantry in front of the hulls | a dud; the bomber is light melee and must reach a hull |
| Radio Operator, Combat Medic (110) | Mortar Team (75), Ghillie Sniper (200), Gyrocopter (200) | they stand at the back |
| Gyrocopter, gunship (200) | Rifleman (75), Bazooka Trooper (100), MG Nest (150), Flak Gun (175), AA Screen | anti-air |
| Dive Bomber, Dive (200) | Rifleman (75), Bazooka Trooper (100), Flak Gun (175), the Sniper Team cast in the telegraph, AA Screen in the home half; a wave kept moving | anti-air meets it over its own front and at the point; standing troops are its only marks |
| Ghillie Sniper, Aimed Shot (200) | Sandbag Carrier (50), SMG Squad (75), Gyrocopter (200), Concussion Shells or Sniper Team during the aim; the Assault Gun's HE shell | block, bait, reach, spoil |
| Bulldog Sergeant, Frenzy (50) | Rifle Grenadier (75), Assault Gun (150), Tankette (150) | burst before the rage |
| Sky Fortress, Flying (350) | SMG Squad (75), Bazooka Trooper (100), Flak Gun (175), Gyrocopter (200) | anti-air early, before it is over your army |

**The merged Future**

| Threat | Answers (cost) | Why |
|---|---|---|
| Hover Tank, Momentum (150) | Can Opener (100), Tank Popper (100), Android Pair (50), Deckhand (50), Long Shot (75), Hush Monk (110) | Brace and ×3; chaff eats the double shot; a stagger spoils it; a slow empties the run |
| Walker Mech, Reach (150) | Rail Gunner (100), Lance Corporal (100), EMP Saboteur (200), Android Pair (50) | double through a file; ×3 and Burn; a stun; its slow, heavy blows waste themselves on chaff |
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
| Board Bandit, Overrun small (50) | Hover Biker (50), Rail Gunner (100), Can Opener (100), any wall | the Hover Biker is medium; Anti-heavies are braced; forts stop it |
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
| Strafer, Dive (200) | Long Shot (75), Needle Gunner (75), Rail Gunner (100); a spread front; two cheap troops as bait | anti-air, best inside the 2 s while it flies to the strip; fewer than two standing troops in reach means no strafe |
| Dish Crawler, Aimed Shot (200) | Deckhand (50), Barrier Trooper (50), Projectionist (110), EMP Saboteur (200), Queue Jumper (200); a power on the aim | spoil, block, bait, stun, reach |
| Overload Android, Frenzy (200) | Tank Popper (100), Lance Corporal (100), EMP Saboteur (200) | burst it past half; a stun |
| Queue Jumper, Leap (200) | Deckhand (50) beside the shooters, Asteroid Golem (150), Clock Titan (350) | melee near the back; a freeze |
| Sky Hermit, the pulse (200) | Star Mortar (75), Queue Jumper (200); a cheap troop walked in to spend the pulse | the back line; deny the window |
| Beacon Keeper, War Cry (110) | Needle Gunner (75), EMP Saboteur (200), Queue Jumper (200) | strip; reach |
| Clock Titan, Time Stop (350) | Tank Popper (100), Lance Corporal (100), Projectionist (110) | ×2 against Legendaries; Stand-Ins bait the stop, then the wave goes in the 20 s after |
| Drone Carrier, Riders (350) | Arc Lobber (75), Tank Popper (100), Lance Corporal (100) | arcs; the ramp; ×3 |
| Mothership, Call-in (350) | Long Shot (75), Needle Gunner (75), Rail Gunner (100), Drone Carrier (350) | anti-air; shoot it down before it crosses your army |
| Moon Whale, Cone (350) | Tank Popper (100), Can Opener (100), Swarm Matron (200) | the ramp; the pull; a swarm outlasts the song |
| A held heal ball (a mech front, a Repair Drone, shooters behind a Barrier Trooper) | Star Mortar (75), Lance Corporal (100), EMP Saboteur (200), Strafer (200), Sky Hermit (200) with the Arc Lobber | depth, Burn, the switch, the strafe on a standing ball, a marked window with Spotting |

## 9. Machines and release runs

- **This machine** (shared; heavy batches through `S/bin/heavy.sh`, short ones through `S/bin/quiet.sh`): M0, the SIM
  tracks' tests, CONTENT-3, AI-3, GATES-3's tool work, the smoke rows (200-1,000 matches), TUNE-3's candidate rows at
  1,000 matches each on its own regenerated matrix.
- **Three cloud machines for the confirmation rounds** (PLAN-2 8.2's pattern): each round is a lead commit plus a go
  file GATES-3 writes from the lead's batch list, in drop 2's shard format; about an hour a round; two or three
  rounds in T3 and one in F3.
- **Five cloud shards for each release-size run** (drop 1's runs: about 268,000-276,000 matches and about one to two
  hours each). Drop 3's table holds 36 G1 rows and the reported ones, the probes, G2's scenarios, G4 on 190 Modern and
  780 Future pairs, G5 in three formats, G6, G7 and G8 paired, WP and the SK rows: **about 300,000-350,000 matches, about
  2-2.5 hours on five shards**, `w1.future` split over two shards. **3-4 release-size runs:** after T3's last round,
  after F3, the final one before R3 (and one more only if a run fails).
- **Credit.** Cloud runs spend the owner's promotional credit, then the Max plan's usage (no paid credits). The
  orchestrator approves each round and run under the owner's standing go for the five machines, or asks first.

## 10. Effort (agent-days)

| Track | Drop 3 |
|---|---|
| Lead: M0 contracts (with the Samurai's list) and shared slots, I15, M20 golden, rulings | 1.5-2 |
| SIM-A3: the delayed impact, Fuse, Dive (the flight and the escort) | 3.5-4.5 |
| SIM-B3: the switch, heal tags, the pulse status, the volley row, the splash stagger, `primed` | 2-2.5 |
| CONTENT-3: two halves, deltas, C3c, 60 patches, strings, the copy pass, the matrix | 3.5-4.5 |
| AI-3 (with the overrunner read) | 2.5-3.5 |
| GATES-3 (scenarios, SK and WP rows, "AI off", the shard table) | 3-4 |
| TUNE-3 (lead + GATES-3; 36 G1 rows, G4 hard on 780 pairs, G4 forcing changes to kept cards, 3-4 release-size runs) | 12-16 |
| VIEW-3 (the sound mapping and the fizz runtime included) | 4-5 |
| UI-3 | 2-2.5 |
| ART-3 (clips, anchors, a skin's clip, the Lite sprites, the byte budget) | 1.5-2.5 |
| AUDIO-3 | 1-1.5 |
| REVIEW (RV3) | 1-1.5 |
| F3 fix round | 4-6 |
| R3: the owner's video, release notes, the switch-on | 1 |
| **Total** | **about 43-57** |

Item 51 planned drop 3 at 18-24 and item 15 added 1.5-2.5 for the twins; the first version of this plan said 29-36.
The difference is what drops 1 and 2 actually cost: drop 1 planned 5-7 days of tuning for 22 rows and needed T,
F1-TUNE, F1-TUNE 2, F1d, F1e and three release-size runs, and is still not switched on ten days later; drop 2 passed 6
of 16 G1 rows on its first run and is in F2. Drop 3 has 36 G1 rows, G4 as a hard gate on 780 pairs, 15 new G2
scenarios, ten proxies and the SK rows, and now budgets its fix round. About 18-22 agent-days (M0, I15, G3a, K3a, K3b,
C3a, S3, G3's tools, A3 on fakes, V3 and U3 on Modern, W3 once MOTION-LIB has passed its cards) can run now behind the
switch; the rest waits for the merge and drop 2's switch-on (section 4, with its dates).

## 11. Risks and the cut list

| Risk | Answer |
|---|---|
| The merge slips, and C3b and X3 with it | The now-work does not depend on it; if the merge is more than one release late, the lead may ship `drop3Modern` alone, decided at X3 and told to the owner |
| A never-cut kind fails its gates late | Per-age switch-on (`drop3Modern` and `drop3Future` ship apart) and pre-designed fallbacks that pass integrity and G4: Fuse → the Sticky Bomber's slap takes Burn (drop 2's kind; Modern has none); the Dive Bomber → its live kit as Flying `variant: 'dive'`; the splash stagger → the Assault Gun takes Siege range (`coverPass`, its HE shells burst behind cover; Modern has none). The Future's kinds (the strafe, the switch, heal tags, the pulse, the volley row) are the twins' separations, so no same-age fallback passes G4: if one fails, `drop3Future` waits and Modern ships alone |
| Tuning drags on a 40-card age (780 pairs, G4 hard) | A smoke G4 on the first C3a and C3b matrices; the Walker Mech and Barrier Trooper already have duel-visible changes; the variant's numbers first; tune only on X3; F3 budgeted |
| The thrower rule makes the Sticky Bomber weak, or nobody uses the window | Its dud share, `fuse_snipe` and its human-latency row are reported first; levers `nowBp`, then `needsPlanter` off |
| Dive too strong against held balls or useless against a moving army | `dive_ball`, `dive_spread`, `dive_bait`, `mono_dive`; levers `damage`, `maxTargets`, `minTargets`, `escortLu`; never a shorter telegraph |
| The Projectionist's Stand-Ins spend every cycle for free | The Stand-In loses `mech`; `decoy_bait` and its G1 row; levers in 6.11 |
| The held balls grow (hardlight walls, heal balls, decoy screens) | `hardlight_ball`, `heal_ball`, `decoy_screen` and drop 1's balls in the smoke table; the bot reads every shield front from day one; Dive and the switch as breakers |
| The Hover Tank rarely charges in Future starter mirrors (the Long Shot's slow) | Its charges per match at C3b smoke; the interplay is designed (screen it behind infantry, kill the Long Shots first), as the Tankette's with the Rifleman; lever `runUpLu` |
| A Common overrunner rushes the base | The overrunner base-threat read from tier III; `overrun_rush` ≤ 25% at smoke size before the Future rows; the Board Bandit's levers |
| Air base damage grows | The Dive Bomber escorts its own front and keeps today's drop targets; `air_base_share` within +5 of live |
| Too much on a phone at 80 units (charges, shadows, strips, glints, rings) | One dive per side per 2 s (the lockout), small charge sprites, one fizz train per side, one shared glint on five cards, a ground tint instead of mark glyphs, G10 among 80 units, Lite and Reduce motion |
| Bots do not use or answer the mechanics | Event counts, the SK rows, the tiers' rules, `strength` gates |
| The drop does not loosen item 58's dominant line | SK1, SK2 and the two-rule-script row; if SK2 does not move, the decision claims go back to the lead |
| Silent tells (drop 1's S1) | AUDIO-3 from M0; the registry test and its no-stand-in case gate the switch-on |
| Two tracks on one binary sheet (item 57) | ART-3 waits for MOTION-LIB's batch per card |
| Look-alike texts across ages (review 9) | One age-true detail per line; a test that no two cards of different ages share a description |

**Cut list** (cut from the top):
1. The optional clips (code fallbacks exist).
2. The two War Path teaching nodes (the captions and the Info preview stay).
3. The bots' tier VII+ "break the hold" and bait (the tier III-VI rules stay).
4. The Queue Jumper's glint (already only if a read shows it matters).
5. The primed observation field for bots (the view's event stays; bots estimate the cycles from the lane, as for War
   Cry).

**Never cut:** Fuse, Dive (both shapes), the EMP switch, heal tags, the pulse status, the volley row and the splash
stagger (each makes a card distinct in its age, A18.17.1 and item 15 1.2, or is the age's showpiece), with the
fallbacks above if one fails late; the counter web of both ages; the tells and their sounds; G4; the gates.

## 12. R3: the release

As PLAN section 9 (R1-R4), with drop 3's specifics:
- **Before the switch-on:** golden `signatures-3` current; every gate row green or with the owner with the lead's
  reading; the owner's video from `docs/signatures/video-3.md` (the lead writes it: a Fuse that blows and one that
  fizzles under a stun, a Dive Bomber's shadow, flight and bomb on a held ball, a strafe, the EMP switching a wall off
  and back, a glint baited and the wave sent after it; on phone landscape, as `video-1.md`).
- **The switch-on commit:** `LIVE_SIGNATURE_DROP` 3; `drop3Modern` and `drop3Future` (or one part) into
  `LIVE_OVERLAYS`, so drop 3's data and strings move into the live chunk; `generated/counters.json` regenerated on the
  live content; the AI's live regression re-recorded; the War Path nodes; the next minor `SIM_VERSION`; the live hash.
- **Checks:** the onboarding and UI-budget e2e, the sound sheet loading for live players, `npm run build`, CI green.
- **Release notes** in `docs/signatures/release-3.md`, in the owner's plain words, and a rollback commit ready (one
  revert restores drop 2's live state).

## 13. Questions for the owner

Only these two need the owner; every other choice in the drafts and the critics' findings is the lead's, recorded in
`docs/decisions.md`.

1. **Start the half of drop 3 that cannot change the game now, or wait until drop 2 is live?** About 18-22 of 43-57
   agent-days (the new rules, the Modern cards, sounds, tools; the clips once item 57's re-render has passed those
   cards) can be built now behind the switch, beside drop 1's and drop 2's releases and the merge. **Recommended:
   start now.** Nothing a player sees changes, and it shortens the weeks between the merge and drop 3, when the Future
   shows its look-alike cards. Waiting saves little: the work is the same, and drop 1's and drop 2's lessons are
   already in the design.
2. **About four weeks (three to five) with look-alike cards in the Future: acceptable?** The merge ships in its own
   release before drop 3 (item 15's plan, because it changes saves and is easiest to check and undo alone). From the
   merge's release (expected early to mid February) to drop 3's (expected early to mid March), the merged Future has
   nine pairs of cards that play alike, and other releases (the Mint, the upgrade paths, new scenes) may ship in that
   gap. **Recommended: yes**, with drop 3 as the next signature release. The alternative is to hold the merge back and
   ship both together: no look-alikes, but a bigger, riskier release that is harder to undo, and the merge's save
   change waits about a month longer.

## 14. The lead's rulings

(Written as the tracks report, as PLAN-2 section 7 did.)

### 14.1 Round 1 (2026-12-25): SIM-A3, CONTENT-3 and REVIEW-D3S

The questions in `docs/signatures/reports/d3-sim-a.md` ("Questions for the lead" 1-7), `d3-content.md` (1-4) and
REVIEW-D3S's three points, relayed by the orchestrator. Each ruling names who acts.

**SIM-A3:**
1. **"Judged at the cast" (Fuse and Dive).** Item 58 change 8's reading: membership is judged when the cast starts,
   not on the arrival tick. A cast counts against a pending charge or dive if it can hit the source (air for a diver),
   its telegraph runs on some tick of the record's window (from the stick or the lock to the blast or the landing), and
   the source stood in its zone on the tick the cast started; for a cast already running when the record was made,
   on the record's first tick (the stick or the lock). A source that walks into a running cast's zone later does not
   count; one that walks out after the cast started still duds or spoils. Build it as proposed: casts start in step 1,
   so the trailing `stepDelayed` marks each record whose source is in the zone of a cast started that tick, a new
   record checks the casts already running when it is made, and the blast or landing reads the mark. Kills and stuns
   on the blast or landing tick are read on that tick, as before. A test: a cast started 1 tick before the blast that
   lands 1 s after it makes a dud; a source that enters a running zone does not.
2. **A now share that kills:** the charge sticks (the primary was alive when the swing resolved) and blows at the
   carrier's last x with every target at the secondary share, as the dead-carrier rule says. Kept: no hidden "only on a
   survivor" rule, and the 70% is not lost to overkill.
3. **An underground carrier:** everything around it at the secondary share, no primary, the carrier untouched. Kept:
   it mirrors the dead carrier; no neighbour is promoted.
4. **The escort with no ground troop out:** the line is the own gate plus `escortLu`, as A18.17.18 says ("its own gate
   when none is out" is the reference point, and `escortLu` is measured from it). Kept.
5. **A stunned diver in its dive** hangs where it is; it is spoiled if it is still stunned on the landing tick; if the
   stun ends earlier it catches up by the built rule (the remaining distance over the ticks left, rounded up). The
   landing is always on the locked x, wherever the plane is. Kept.
6. **`signatures3.m0.test.ts`** (the lead's file, request `docs/requests/sig3-sim-a-m0-test.md`): done by the lead on
   `d3-lead`. The last case no longer checks `diveAt` or `diveLockTick`; it checks only the hardlight and draw slots.
   SIM-B3 and SIM-C3 may each drop their own slot's check from that case in the commit that builds their rule, without
   a further request.
7. **Stale comments in `rules.ts`** ("no rule reads `fuse` or `dive`"): SIM-A3 corrects them on its own branch, in the
   commit that makes them stale, so the lead's edit does not conflict with SIM-A3's hunks. The same holds for SIM-B3
   and SIM-C3 with the hardlight and draw comments.

**CONTENT-3:**
1. **The Conscript's damage 17 → 16** (the levy follows the Trench Raider): kept. Levies are derived at compile time by
   rule, and pinning one would be a special case in content. It is a changed row: GATES-3 gives the Conscript's camp a
   G1 row beside the Trench Raider's; the levy's text names no number ("A very weak levy"), so no string changes.
2. **The Tankette's `idleResetMs` 2,000:** right. Momentum does not read it (the Momentum rule in A18.17: "`idleResetMs` unused"), the
   schema keeps it positive, and drops 1 and 2 write 2,000. The lead corrected the Tankette's and the Hover Tank's rows
   in A18.17.18 from 0 to 2,000.
3. **`kw.flying.carpet.name`:** remove the key. A18.17.18: Flying keeps its old exception and its chip, and there the
   variant only feeds the count. So a Flying variant's chip reads `kw.flying.name` and its rule `kw.flying.rule`; only
   variants outside Flying (Heal `repair`/`mend`, Summon `decoys`/`brood`) get `kw.<family>.<variant>.name` and
   `.rule`. Put the choice in one helper in `raw/signatures/keys.ts` (for example `kwChipKeys(signature)`) that
   `signatureStringKeys` and the UI both call, so UI-3 does not re-derive it.
4. **The pose split** (`docs/requests/sig3-content-pose-drops.md`): ART-3 runs it, as the owner of the drop-only sheets
   (6.9), on the first free Blender slot. It is a re-file without a render (minutes), so it goes ahead of ART-3's renders
   and of the Samurai pilot's next job on that slot; where MOTION-LIB's batch for the Tankette or the Sandbag Carrier is
   in flight, it re-files on top of that batch's merged sheets. The orchestrator merges ART-3's re-file commit and C3a in
   one step, the re-file first, so `main-ipy06f` never carries C3a with a red `poseDrops.test.ts`. Until then C3a stays
   on `d3-content`, and its branch reports the two known failures.

**REVIEW-D3S:**
1. **G6 on a near-zero formation** (`dive.bomb` against the Sandbag wall: 55 bp with and without the dive). The cut
   ("to ≤ 0, or by ≥ 5") is meaningless on a formation that is not a readable layer in its scenario, so:
   - Dive's G6 row is gated only on a scenario where the formation without the dive reads at least +2 points (G6's own
     floor). Below that it is reported, not gated.
   - GATES-3 forces the scenario that makes the wall a layer: a held ball of the wall's cards on Hold against
     straight-shooting pressure, trained in threes (G6's forced row), and runs `dive.bomb` there.
   - A run in which the diver never locks (no `dive { phase: 'telegraph' }` event) is invalid, not a pass or a fail:
     the scenario is wrong. Identical numbers with and without the dive are the first sign of that; GATES-3 reports the
     lock count beside each Dive row.
   - If no forced scenario lifts the Sandbag wall to +2, the wall fails G6's +2 row itself: that is a CONTENT-3 lever
     (cover numbers), and the Dive row waits for it.
2. **Standing after a leap or hop:** no. A troop does not count as standing on the tick after it lands; it counts from
   the first search where it has spent a whole movement step without being displaced ("anything that moved never").
   SIM-A3's `isStanding` already does this for Pounce and Backstep. The same must hold for every other displacement in
   the last movement step: a blink (Leap), a knockback, a pull or a drag. SIM-A3 adds one test per displacement kind
   (or shows that `moved` already records it).
3. **The keyword rewordings are not behind the switch:** accepted, by design. A18.17.18 rewords seven shared rules so
   that they hold for every card that uses them, and a rule key is shared by every drop, so it cannot be per drop
   without forking keys. Live play shows no keyword chip or rule (the live game plays drop 0, and the chips appear only
   on cards with a signature), so live play and its text do not change. Drops 1 and 2 show the new wording from C3a's
   merge; CONTENT-3's test reads each reworded rule against every card of drops 1 to 3 that uses it. GATES-3's copy
   check runs on both drops' previews once C3a lands.
