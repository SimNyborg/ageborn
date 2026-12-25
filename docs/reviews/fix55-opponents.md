# Review: fix55-opponents (item 55 P5, found players with armies of their own)

Reviewer: REV55-OPPONENTS. Brief: `docs/design-history/item55-audit-2.md` sections 5.0 and 5.5; findings D2-01,
D2-02 and D2-04 in `item55-audit-2-design.md`. Builder report: `docs/reports/cloud-fix55-opponents.md` on
`fix55-opponents`.

## fix55-opponents round 1: PASS (merge-ready 16cc1be0f704ef3601557d935bd8449cd5bef28f)

Scope of this push: design-2 only (the Warden through the search). design-1 and design-4 follow in later pushes.

### How I checked

- Commit `16cc1be0`, base `origin/main-ipy06f` at `baa4de7d`. The trial merge is a fast-forward (the branch starts
  at the base): no conflict. Seven files, all inside P5's paths plus one optional field in `src/contracts/meta.ts`
  (the option bag of `pickOpponent`; the report gives the reason, and it is the brief's own wording).
- `npm run typecheck` and `npm run lint`: clean.
- The touched tests and neighbours (`foundPlayer`, `matchmaking`, `foundPlayerWiring`, `vsFoundPlayer`, every
  `src/ui/screens/test/vs*`, the online and uiServices tests) and `tests/integrity`: 25 files, 199 passed.
- The whole vitest suite once: 524 files passed, 1 skipped; 10,716 tests passed, 3 skipped.
- Simulation untouched: no change under `src/sim`, `src/content`, `src/ai` or `tests/`, so `SIM_VERSION` and the
  goldens are as on the base. 36 seeded bot-vs-bot matches (`tools/sim-cli.ts match`, six General pairs including
  the Twins, Rook, Echo and the Warden, two seeds each, live and `--signatures 1` and `--signatures 2`) give the same
  final hash on the commit and on the base.
- Labelled AI modes unchanged: a dump of 1,456 opponent specs (War Path: every level at all five difficulties;
  Conquest: every board General; Daily: three difficulties; Skirmish: every General in three formats; the labelled
  Ladder; Arenas 1 to 8, several seeds) is byte-identical (spec hash and plan hash) on the commit and on the base.
- Found players against the labelled Ladder on the same saves (Arenas 1 to 8, 300 saves each, 2,400 picks): every
  pick where the labelled Ladder does not roll the Warden is identical apart from the disclosures (2,335 of 2,335).
  The 65 Warden rolls re-draw from the same stream to a spread of Generals and Commanders (no Warden).
- Not applicable this round: the 60% strength check (no level or plan change yet; it belongs to design-1).
- Captures (dev gallery, the real fixture VS screens): `fix55-opponents/r1-vs-found-player-844x390.jpg` (the found
  player's VS: no disclosure strip, nothing else moved) and `fix55-opponents/r1-vs-warden-labelled-1280x720.jpg`
  (the labelled Warden keeps "AI General" and his disclosure). Both also checked at the other size.
- Copy: no new or changed player-facing string (code comments only).

### What holds

- `OpponentOptions.online` exists, `opponentOptions` passes it only for a Ranked request, and all three Ranked call
  sites (`HomeScreen.tsx:284`, `:352`, `homeMode.ts:168`) already set `online: true`.
- `ladderOpponent` still draws the Warden roll, then skips him for an online request, so the rest of the draw is
  the same stream (`matchmaking.ts:316`). The labelled Ladder keeps him at 1 in 5 (`matchmaking.test.ts`
  unchanged and green; the new test re-checks the rate at 16-24% over 600 saves).
- `pickOpponentAt` gives a found player no disclosures, and VS draws the strip only when the foe is not a found
  player (`VsScreen.tsx:366`). The second guard is belt and braces and is tested on its own with a dressed spec.
- The announced Arena 8 event is left out, as the brief allows (a later +1 day that needs `HomeScreen.tsx`).

### FIX items

None.

### Nits (never blocking)

1. The online strip also drops the Rookie disclosure (`pickOpponentAt` returns before the A15.3 branch). In the
   real game a Ranked match cannot come before the two onboarding matches, so this never shows; a one-line comment
   saying so would stop a later reader from treating it as a bug.
2. `previewOpponent` in `src/app/uiServices.ts:121-135` still picks without `online`, so in Arena 8 it can preview
   the Warden while the Ranked match gets someone else. No screen calls it today (only the fixture services), so
   nothing shows; when design-1 lands, pass `online: true` there or delete the method.
3. Outside this package and older than it: the labelled Warden's VS reads "Plays by the same rules as you" right
   above "Brings all eight Legendaries at level 9." (see the 1280x720 capture). The two lines contradict each other.
   This is for P4 (copy), not a P5 fix.

## fix55-opponents round 2: FIX

Scope: push 2, `aa37adecae1206cc201b8d28754123e0d261e6f4` (design-1 found players, the persona leaning by brain,
ui-7's VS call site). Push 3 (`9dbfe6d0`) arrived while this round ran; it is reviewed as round 3, and where push 3
already answers an item below, round 3 says so.

### How I checked

- Trial merge of `aa37adec` onto `origin/main-ipy06f` at `63e2e18e`: clean, no conflict.
- `npm run typecheck`, `npm run lint`: clean.
- The whole vitest suite: 540 files passed, 1 failed, 1 skipped. The one failure,
  `src/ai/test/paths.test.ts` "bots rank turrets and research rank III" (5.5 s, a timeout under load), passes alone
  (22 of 22): not a failure.
- Simulation untouched: no change under `src/sim`, `src/ai` or `tests/`; `SIM_VERSION` 10.0.0 on both. The same 36
  seeded bot-vs-bot matches as round 1 (live, drops 1 and 2) give identical final hashes on the merge and on the base.
- Labelled AI modes unchanged: the 1,456-spec dump (War Path, Conquest, Daily, Skirmish, labelled Ladder) is
  byte-identical on the merge and on the base.
- The builder's strength script (`docs/reports/fix55-opponents/strength.ts`, `REF_UP=1`) rerun on four cells, 200
  seeds each, plus one cell the builder did not run: Arena 2 Short 108/106, Arena 4 Standard 124/112, Arena 8 Short
  93/121, Arena 8 Standard 70/130 (bot wins, labelled/found): the builder's numbers exactly. Arena 8 Full War, 100
  seeds: see FIX 1.
- Found plans dumped for Arenas 1, 4 and 8: seven distinct troops (five in Arena 1), the favourite in its age, Epics
  within the cap, per-card levels within ±1 of the recruit's level.
- Captures in the real game (a save past onboarding in Arena 4, Home's Battle, the search, VS):
  `fix55-opponents/r2-real-ranked-vs-844x390.jpg` and `r2-real-ranked-vs-1280x720.jpg`. The found player's card reads
  "Plan Lv 4.3" with one decimal beside yours; nothing clips or moves at either size. The dev gallery:
  `r2-gallery-vs-player-plan-lv-1-844x390.jpg` (FIX 2).
- Copy: no new player-facing string; the tier pill now reads P6's `tierLabel`.

### What holds

- A found player is a recruit: a Commander's brain, tier, name and level roll from the same stream, then its own
  drawn plan (`recruitPlan`), a favourite that always sits in its age, the brain's lean, the Epic cap, one card per
  core group, and per-card levels −1/0/+1 around the recruit's level (`recruitLevels`). No found plan equals a General
  plan in Arenas 2 to 8 (tested). The numbers live in content (`src/content/recruits.ts`).
- VS shows the found player's true mean level with one decimal, computed like the player's own (troops and turrets
  of the war's ages, `opponentPlanLevel` against `planAvgLevel`).
- The persona's temperament and evolve watch lean by brain (`persona.ts`), and the lines stay the existing, never
  mean ones.
- The labelled Ladder, War Path, Conquest, Daily, Skirmish and training are untouched (dump above).

### FIX items

1. **S2. Arena 8 found players are clearly stronger than the labelled bots they replace in the long formats, so
   Ranked there misses A6.8's 60% target.** Paired (leaving out the Warden seeds, which the script played as labelled
   losses; push 3 corrects that table): Arena 8 Standard labelled 43.5% against found 62.1% bot wins (161 seeds,
   +18.6 points); Arena 8 **Full War** 48.1% against 63.3% (79 seeds of 100, +15.2; the builder ran no Full or Last
   Base Standing cell). Arena 8 Short is level (57.8 against 60.2). The brief asks for the check because the found
   players replace the bots the tier choice is fitted on; a known 15-19 point drop in the end-game arena's longer
   formats is not something to merge and wait for item 58 phase B on. Fix in data, where it can be undone when phase
   B refits the anchors: an Arena 8 entry in `recruits.ts` (for example a per-arena starter weight, Epic cap or level
   bias, so Arenas 2-7 do not move), measured to within the other cells' ±7 points in Arena 8 Short, Standard and
   Full (and one Last Base Standing sample), with the table in the report.
2. **S2. The dev gallery's found-player VS now reads "Plan Lv 1.0" next to "1,064 Arena 4"**
   (`r2-gallery-vs-player-plan-lv-1-844x390.jpg`; dev `#screens/vs-player`). VS now reads the spec's per-card levels,
   and the `player` fixture (`src/ui/screens/fixtures/matches.ts:54-60`) carries a level map at 1 under `level: 4`.
   The gallery is the surface reviewers and the owner use to judge VS, so it must show what the game shows. Give the
   fixture the levels it plays (its `level`, or a small spread so it reads like "Plan Lv 3.9"); the file is UI's, so a
   one-line request or the orchestrator's go-ahead.

### Nits (never blocking)

1. "400 different troop lists" in Arena 1 is 46 orderings of one troop set: every Arena 1 found player fields
   Bonker, Pebbler, Tuskback, Spear Hunter and Drum Shaman in Stone (the audit's own note says that is what an
   Arena 1 player owns). Say so in the report rather than counting orderings as variety.
2. `recruits` is imported straight from `@/content/recruits` instead of riding on the `Content` object, so `--patch`
   runs and the content hash do not see it, and the strength script has to mutate it in place. Fine for now; worth
   moving onto `Content` when item 58 touches it.
3. `src/app/live/match.ts` is outside the brief's file list (one import and one argument). Harmless; name it in the
   report.
4. A found player as a recruit changes what DESIGN A6.8 and A7.1 describe (the per-card spread, no named General
   through the search). A `docs/decisions.md` line under P5 would keep the design record true.

## fix55-opponents round 3: FIX

Scope: push 3, `9dbfe6d0424337d7d26b82f64b86b8e2ef497b9f` (design-4: the Twins' alternating plan, Ada & Ivo's weight
swap at every evolve, the gate rows, the requests for the foe portrait and the other Generals' plans; it carries
push 2 unchanged).

### How I checked

- Trial merge onto `origin/main-ipy06f` at `e7ef80bb`: a fast-forward (the branch already merged it), no conflict.
- `npm run typecheck`, `npm run lint`: clean. The whole vitest suite: 542 files passed, 1 skipped; 10,926 tests
  passed, 3 skipped.
- Simulation untouched: no file under `src/sim` or `tests/`, `SIM_VERSION` 10.0.0. The 36 seeded bot-vs-bot matches
  (live, drops 1 and 2): 34 identical to the base; the 2 that differ are `rook` against `twins` (drop 1 seed 2, drop 2
  seed 1), the Twins' weight swap in the AI, which is this push's intended change. The re-recorded identity pins
  (`signatures.live.test.ts`, `signatures3.identity.test.ts`) all involve the Twins and each carries its reason.
- Labelled AI modes: of the 1,456 specs, 116 differ from the base and every one is the Twins (Skirmish 48, War Path
  45, Conquest 16, labelled Ladder 7); nothing else moved. All new Twins cards are released in live content (no empty
  slot after the release gate).
- The A6.8 check: push 3 does not touch `recruits.ts`, so round 2's measurements stand; the builder's corrected
  table (the Warden seeds now skipped) agrees with mine.
- The Twins' gate rows, my own run with the builder's script on **new seeds** (160 per level, seeds 100-259, old plan
  on `e7ef80bb` against this push), player win % at Normal: Modern L7 **56.9 → 35.0** (−21.9), Gunpowder L8 45.0 →
  39.4 (−5.6).
- No capture this round: nothing on screen changes except the troops the Twins field. The gallery item of round 2
  (FIX 2) is still open: push 3 does not touch the fixture.

### What holds

- Ada & Ivo's plan alternates by age as the brief asks, with small, readable swaps (builder turrets and healers in
  Ada's ages, runners and a shock card in Ivo's), and Cosmic left for item 15's Moon plans.
- The weight swap is content data (`GeneralDef.ageWeights`, optional in the schema), read in `readGeneral` and
  applied by the controller when the bot's own age changes; every other General and every Commander keeps one set
  (`twinsWeights.test.ts`). The edits beyond the brief's file list (`controller.ts`, `schema.ts`, `types.ts`) are named
  and reasoned in the report and in `docs/decisions.md`.
- Gate rows exist (the brief's "add gate rows for the Twins' War Path levels"), with the script in the report folder.
- The foe portrait goes to the HUD owner as a request (`docs/requests/fix55-opponents-twins-portrait.md`): clear,
  with the file, the looks to use, the age source and the easing. The brief asks for exactly that when the HUD file is
  another track's.
- The other six Generals' plans wait for item 58's change 10, with a request that holds the written plans and their
  measured War Path effect (−9 to +12 points per General, up to 40 on one level). That is a sound reason for a
  different choice: rewriting them now would move the War Path bands with no gates, and change 10 brings them.
- Round 2's nit 4 is done (the P5 section in `docs/decisions.md`), and the strength table is corrected.

### FIX items

1. **S2. Modern L7 (a Ramp level, A18.7.2 band 60-75%) now plays like a Spike.** The builder's 80 seeds: 57.5 → 42.5;
   my 160 new seeds: 56.9 → 35.0. Together that is about 4 standard errors, so it is real, not noise. Both the
   Industrial and Modern halves of its window changed (Steam Hammer and Ada's weights in Industrial; Commando,
   Bulldozer, Bulldog Sergeant and Ivo's weights in Modern), and Modern L1 (Modern alone) did not get harder, so
   start with the Industrial half or the pair. Fix: soften the swap that drives it until Modern L7 is within about
   7 points of live on at least 160 seeds, then rerun all nine Twins levels at 160 seeds and put that table in the
   report. Gunpowder L8 (−5.6 on my seeds, −11 on the builder's) should be in the same rerun.
2. **S2, carried from round 2 FIX 1. Arena 8 found players stay 14-15 points stronger than the labelled bots in
   Standard and Full War.** The report's reason for deferring (no global recruit table fixes it without moving the
   other arenas) shows that a global lever is the wrong tool, not that no data fix exists. `recruits.ts` already
   carries per-arena data (`epicCap`). An Arena 8 entry scoped to the formats that are off (Short is level at −3.7)
   leaves Arenas 2-7 where they are. Examples: a late-age starter weight, a per-arena level spread leaning to −1,
   shown truly on VS as "Plan Lv 7.x". Measure it to within ±7 points in Arena 8 Short, Standard and Full. If the
   orchestrator would rather ship the gap until item 58 phase B, that is a waiver for the orchestrator to write down,
   not a reason to pass it here.
3. **S2, carried from round 2 FIX 2.** The dev gallery's found-player VS reads "Plan Lv 1.0" beside "Arena 4"
   (`fix55-opponents/r2-gallery-vs-player-plan-lv-1-844x390.jpg`): give the `player` fixture
   (`src/ui/screens/fixtures/matches.ts:54-60`) the levels it plays, or file the one-line request.

### Nits (never blocking)

1. `UtilityController` tells a Commander from a General by looking for a `favorite:` opening
   (`src/ai/controller.ts:102`). It works today, but a check on the profile's id (`commander:` prefix) says what it
   means and does not break if a General ever gets a favourite opening.
2. Round 2's nits 1-3 still apply (Arena 1's "46 lists" are one troop set; `recruits` outside `Content`;
   `src/app/live/match.ts` outside the file list).

## fix55-opponents round 4: PASS (merge-ready 073ec7efb9aa7bb98262e94bcaffd50c72864ac7)

Scope: push 4, `ec9bc4715dd95aa70da01d80a383cccdd667f5ed` (round 3 FIX 1 the Twins' Modern and Future, `b86e2543`;
round 2 FIX 1 / round 3 FIX 2 Arena 8, `b7d03778`; round 2 FIX 2 / round 3 FIX 3 the fixture request, `84af7c1b`),
plus the branch tip `073ec7ef`, which adds only the report.

### How I checked

- Trial merge of `ec9bc471` onto `origin/main-ipy06f` at `e698c8bf`: clean (auto-merged `types.ts`,
  `matchmaking.ts`, `VsScreen.tsx`); no change to `package.json` or the lockfile.
- `npm run typecheck` and eslint on the repo: clean.
- The whole vitest suite: 555 files passed, 1 skipped; 11,103 tests passed, 3 skipped. No timeouts this time.
- Simulation untouched: no change under `src/sim` or `tests/`; `SIM_VERSION` 10.0.0. The same 36 seeded bot-vs-bot
  matches (6 pairs, 2 seeds, live and drops 1 and 2): 34 identical to the base; the 2 that differ are rook-twins
  (d1 s2, d2 s1), the intended weight swap, as in round 3.
- Labelled AI modes: the 1,456-spec dump (War Path, Conquest, Daily, Skirmish, labelled Ladder): 111 specs differ from
  the base, every one a Twins spec (116 in round 3; Modern and Future now match live again).
- The Twins' War Path levels, on seeds the builder did not use (260-419, 160 per level), the builder's
  `warpath.ts` on the base (live plans and AI) and on the merge, player win % at Normal. Below, "both" pools my 160 with
  the builder's 160 (100-259), so 320 paired seeds per level:

  | Level (role band) | live | push 4 | change | builder's change | both |
  |---|---|---|---|---|---|
  | Gunpowder L5, Lieutenant (40-55) | 36.2 | 30.0 | -6.2 | +1.9 | -2.2 |
  | Gunpowder L8, Counter (50-65) | 40.6 | 33.8 | -6.9 | -5.6 | -6.2 |
  | Industrial L10, boss (25-40) | 36.2 | 31.9 | -4.4 | -6.2 | -5.3 |
  | Modern L1, Intro (85-95) | 69.4 | 61.9 | -7.5 | +3.8 | -1.9 |
  | **Modern L7, Ramp (60-75)** | 61.2 | 60.0 | **-1.2** | -1.9 | **-1.6** |
  | Future L2, Practice (65-80) | 56.2 | 56.2 | 0.0 | +2.5 | +1.2 |
  | Future L7, Ramp (60-75) | 54.4 | 51.9 | -2.5 | -1.2 | -1.9 |
  | Cosmic L3, Mix (65-80) | 51.9 | 46.9 | -5.0 | -5.6 | -5.3 |
  | Cosmic L8, Counter (50-65) | 45.0 | 53.1 | +8.1 | -5.0 | +1.6 |
  | All nine | 50.1 | 47.3 | -2.8 | -1.9 | -2.4 |

- The A6.8 strength check for Arena 8 (`strength.ts 7 200 400 <format>`, `REF_UP=1`, fresh seeds 200-399, the
  Warden seeds left out of both sides), bot wins %:

  | Arena 8 format | labelled | found | change | builder's change (161) | both (319) |
  |---|---|---|---|---|---|
  | Standard (158) | 50.0 | 47.5 | -2.5 | -6.2 | -4.4 |
  | Full War (158) | 49.4 | 39.2 | -10.1 | +6.2 | -1.9 |

  Short was not rerun: the override starts at Gunpowder, and the new test pins Arena 8 Short and Arena 7 picks as
  identical with and without it (I read the test; it compares whole specs over 80 saves).
- The fixture request's diff (`docs/requests/fix55-opponents-vs-fixture-levels.md`): `git apply --check` passes on the
  merge. Applied for one capture only and then reverted: the gallery's `#screens/vs-player` reads "Plan Lv 3.9" beside
  "1,064 Arena 4" (`fix55-opponents/r4-gallery-vs-player-with-request-844x390.jpg`). No other capture: nothing in the
  game's screens changed in this push.
- AI-tells and copy: no new player-facing string. The new comments and decisions lines are specific and say why.

### What holds

- **Round 3 FIX 1 (Modern L7): fixed.** The Twins' Modern and Future troops are back to live; Ada still shows by her
  builder turrets in four ages, the Herbalist and the Medieval archers, Ivo by the runners, and every age by the
  weights of the twin in charge. Modern L7 is within 2 points of live on two independent samples. On the pooled 320
  seeds every Twins level is within 7 points of live, and the round 3 FIX asked for that.
- **Round 2 FIX 1 / round 3 FIX 2 (Arena 8): fixed, in data.** `recruits.byArena[8]` (Commons from Gunpowder on) is
  scoped to Arena 8's late ages, the rule is a small pure function (`ownershipAt`), and the test proves that Short and
  Arena 7 do not move. Pooled over 319 seeds, Standard and Full are within 5 points, and in the easier direction for
  the player. The builder named how to remove it (item 58 phase B).
- **Round 2 FIX 2 / round 3 FIX 3 (the gallery): answered.** A request with a tested diff to the file's owner is what
  the FIX asked for; the diff applies and produces "Plan Lv 3.9". The real game was never affected.
- Round 3 nit (Commander detection): the builder's answer holds. `botProfile` rewrites a Commander's `generalId`, so
  the `favorite:` opening is the mark the controller can see, and the comment says so.

### Nits (never blocking)

1. **The sample noise is as large as the tolerance.** Arena 8 Full War read +6.2 on the builder's seeds and -10.1 on
   mine, and Modern L1 and Cosmic L8 swing by 11-13 points between samples. Pooled, they are fine. But one run of 160
   seeds cannot tell a real 7-point shift from luck. Item 58 phase B and change 10 should gate on at least 300 paired
   seeds or on the pooled figure.
2. **Two Twins levels are a little harder on both samples.** Gunpowder L8 is -5.6 and -6.9, Cosmic L3 -5.6 and -5.0
   (Cosmic changes only by Ivo's weights). Both levels already sat under their role bands on live, and both are inside
   the tolerance. Item 58 change 10 should look at them first when it reruns the War Path.
3. **An Arena 8 found player now fields mostly Commons from Gunpowder on.** VS shows the plan level, not rarities, so
   it does not show on screen. A watchful top-arena player may still notice that their "opponent" never plays Epics late
   in the game. This is the cost of a stopgap the builder already marked for removal in phase B. Keep it on that
   list.
4. `recruits.byArena` is checked by neither schema nor content hash. This is the same root cause as round 2 nit 2
   (`recruits` lives outside `Content`).
