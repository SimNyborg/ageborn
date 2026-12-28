# Cloud builder ECON-MEASURE: items 12, 42 and 58 change 7 (report)

Branch `econ-measure`, started from `main-ipy06f` at `daea4ebe` on 2026-12-28 and merged with it before each push.
Brief: `docs/briefs/econ-measure.md`. Switches `LIVE_UPGRADE_PATHS` and `LIVE_MINT` stay off; the live content hash
(`7261ed9b`), the default overlay's hash (`ede96c0d`), `SIM_VERSION`, goldens and the save version are unchanged.

**Kort til ejeren (dansk):** Botternes langsomme tænketid med opgraderingsstierne skyldes ikke rang-opslag, men to
tabelsøgninger i `src/core`; en rettelse på én fil får botterne til at bruge 55-59 % mindre tid uden at ændre et eneste
match, og den ligger klar som anmodning til ejerne. Balance- og exploit-testene kan nu køre med og uden Mint, og
botterne bygger så rent faktisk Mints. Full War med stierne blev 40 sekunder for lang; at rykke Overdrive og Siege 30
sekunder frem retter det (foreløbige tal, de endelige kommer efter A2.7-rettelsen). Ændring 7 (træk dig tilbage under
dine tårne) er neutral i Short, men ligger under 50 % i Standard, både med og uden rangerede tårne (cirka 1 point
under uden rang og 3 med, over tre stikprøver, uden at intervallet går fri af 50), og ingen af de to løftestænger
hjælper. Designnoten for Mint og stier på den samlede aldersliste er
skrevet; intet er bygget til Samurai-alderen.

## 1. The bots' think time with the paths on (item 12 gate 6)

Request: `docs/requests/econ-measure-ai-think-time.md`, patch `docs/requests/econ-measure-research-index.patch`.

The rank reads are not the cause. `node --cpu-prof` over 15 Full War tier V mirrors puts the extra time (paths on
minus off) in two pure scans of the research table in `src/core/research.ts`: `researchPick` (a linear `find`,
called per owned foe pick per tick from `estimate.observe`) and `startablePicks` (a nested scan, called from
`nextIncomePick` in `decide`). War Council III has 48 picks against 28 live, and longer wars own more of them, so
both scans grow.

The fix indexes the pick table once (a `WeakMap` on the frozen array) and rewrites `startablePicks` as one pass. In
a scratch worktree it cut the bots' time per match by 55-59% with the paths on (p95 per match 1,032 → 425 ms) and by
49% with them off, with identical match hashes in 40 of 40 matches in both states; `npx vitest run src/core
src/ai/test` passed on the patched tree (43 files, 510 tests). The figures are per match, not per decision (each
decision's p99 fell from 0.32 to 0.12 ms). This machine is slower than UPGRADES-12's, so read the ratios against
the 850 ms gate. The patch touches `src/core`, which this package does not own, so it is a request, not a commit.

## 2. The Mint option of the balance and exploit suites (item 42)

MINT-42 noted that the suites fielded no Mint, so `--mint` changed nothing in them. Now:

- `tools/lib/mint.ts`: `hasMintContent`, `mintCardOf(content, age)` and `withMintPlan(content, plan)` (every age's
  Fort slot takes that age's Mint).
- `tools/balance.ts`: `BalanceOptions.mint`. Unset, it is on exactly when the content holds Mints (so `--mint` turns
  it on with no new flag in `sim-cli.ts`, which this package does not own); `false` plays the Mint content with
  today's plans, as a control; `true` without the Mint content throws. Every job's plans get the Mint except the live
  G1 rows (`variant: 'live'`), which must stay today's. The report's params carry `mintPlans`.
- `tools/exploits.ts`: the same option (`ExploitOptions.mint`). With it the bot plays the Mint plan and two new
  proxies join the default list: `greed_mint` (the `mint_rush` twin: income first, a Mint on the rear pad from 0:40
  when the lane is clear) and `steady_turtle_mint` (the steady script with two turrets and Mints from the first pad).
  Targets: each ≤ 45% against the bot (`mintGreedMax`, `mintTurtleMax`); `steady_turtle_mint` also joins the Final
  Bell row (≤ 50%). Asking for a Mint proxy without the Mint content throws.
- `tools/proxies.ts`: the Mint placement logic moved into `MintPlacer`, used both by `MintDriver` (the forts tool,
  unchanged behaviour) and by a strategy's `mintSeat`, so a suite proxy places Mints exactly as the forts tool's
  wrapped twin does (a test checks the hashes match).

Checked by `tools/test/mint.suites.test.ts` (11 tests, including a tier V bot that builds a Mint in a played match)
and by smoke runs with and without the Mint (section 6).

## 3. A Full War pace step for item 12 (gate 3)

**Built:** `UPGRADE_PACE_STEPS.fullWar` in `src/content/upgradePaths.ts`, opt-in through
`withUpgradePaths(base, bot, 'fullWar')` and, for the tools, the env `AGEBORN_UPGRADES_PACE=fullWar` with
`--upgrades 1` (`tools/lib/upgrades.ts`; the title and params name it). It moves Overdrive, Siege and both Siege rope
steps 30 s earlier in every Full War format (`kind: 'full'`: `full` and `full.bronze`); the Final Bell stays at
17:30. It has its own hash (`1f1060ac` on the live content), and the default overlay is unchanged (`ede96c0d`, same
formats object). Whether the default overlay takes the step is for the switch-on commit to decide.

**Measured** (balance smoke, 800 tier V Full War mirrors, seed 101, 4 workers; gate 3: median within ±30 s of today
and no more Final Bells than today):

| Run | Median length | vs today | Final Bell | First mover | Verdict |
|---|---|---|---|---|---|
| Paths off (today) | 14:30 | | 2.25% | 53.1% | |
| Paths on | 15:10 | +40 s | 4.88% | 49.6% | fails |
| A: rank III only in the last age (`'7': [0, 2, 6]`) | 15:04 | +34 s | 6.25% | 49.8% | fails |
| B: Full War crumble as Standard's (55/105 bp/s) | 15:04 | +34 s | 1.50% | 49.7% | fails on length |
| C: Overdrive and Siege 30 s earlier | 14:40 | +10 s | 2.12% | 47.9% | passes |
| D: A and B | 15:00 | +30 s | 2.38% | 49.1% | fails (edge) |
| E: B and the clock 15 s earlier | 14:49 | +19 s | 0.25% | 49.2% | passes |
| C as built (`AGEBORN_UPGRADES_PACE=fullWar`) | 14:40 | +10 s | 2.12% | 47.9% | identical to C |

Seed 202 (a second sample of 800): today 14:34 with 3.25% Bells; paths on 15:04 (+30 s, at the edge) with 4.62%;
paths on with the pace step 14:37 (+3 s) with 1.50%.

With intervals (the round 1 review's own sample, 1,000 mirrors per arm, step against today): median +12 s, 95% CI
-12 to +76 s; mean -1.3 s, CI -23.5 to +20.9 s; Final Bells 1.6% against 3.7%. So the step passes gate 3 on the point
estimate in three samples, but the median's interval is wider than the ±30 s band; the full-size judgement with an
interval follows after A2.7.

Why C: the paths make wars longer because ranked turrets hold a base longer; the clock that ends long wars is the one
to move, and it moves both numbers the gate reads. A slower turret rank (A) makes it worse, and a harder crumble (B)
cuts the Bells but not the length. E also passes, with almost no Final Bells, but it changes two things at once and
moves the Bell share far from today's; C is the smaller change that keeps the war's shape. C leaves Short and
Standard alone.

These numbers are preliminary: the A2.7 targeting fix also moves match length and Bell share, so the final pace
numbers follow after A2.7 merges (re-run the four rows above on that tip; the command is in section 7).

## 4. Change 7: the fall-back row with turret paths (item 58)

**Built:** two proxies in `tools/proxies.ts`, `ctrbank_ranked` (`steady_ctrbank` taking its turret to rank III,
Tar Shot) and `ranked_fall_back` (the same with the fall-back habit), and a lever `fall_back_ranked` in
`tools/skill.ts` that pits them against each other. It runs only with the paths on (the live tree has no turret
ranks; without paths it sits out). With the paths on, each change 7 lever gets a gate row "≥ 50% against its
reference" (`SKILL_TARGETS.change7`). The hint line is `paths.hint.fallBack` in `src/i18n/paths.en.json`:
"Outnumbered? Fall back and fight under your turrets." It is a string only: no screen shows it yet (the UI owner
places it when change 7 ships).

Why a ranked pair: the steady scripts never rank a turret (their plans have no Defences track), so the plain
`fall_back` lever with the paths on measures the habit next to unranked turrets, which is not what change 7 is about.

**Measured** (skill smoke, 400 matches per cell, paired seeds, seed 58001; win % of the fall-back script):

| Row | Short | Standard |
|---|---|---|
| `fall_back`, paths off | 51.0% [46.1, 55.9] | 48.1% [43.0, 53.3] |
| `fall_back`, paths on (unranked turrets) | 52.3% [47.4, 57.1] | 50.9% [46.1, 55.9] |
| `fall_back_ranked`, paths on (rank III Tar Shot) | 53.4% [48.6, 58.3] | **43.6% [38.7, 48.6]** |
| lever 1: Tar Shot slow 2500 → 3000 bp | 51.9% [47.1, 56.9] | 42.6% [37.8, 47.6] |
| lever 2: rank I damage 2000 → 2500 bp | 50.2% [45.4, 55.1] | 44.0% [39.2, 48.9] |
| both levers | 49.0% [44.1, 53.9] | 44.5% [39.5, 49.5] |
| `fall_back`, paths on, seed 77001 | | 50.2% [45.4, 55.1] |
| `fall_back_ranked`, seed 77001 | | 48.3% [43.2, 53.3] |
| `fall_back`, paths on, seed 91001 (round 1 review) | 55.0% | 45.4% |
| `fall_back_ranked`, seed 91001 (round 1 review) | 50.6% | 48.5% |
| `fall_back`, paths on, three seeds pooled | | 48.8% |
| `fall_back_ranked`, three seeds pooled | | 46.8% |

SK4 holds (95.0% off, 93.5% on, target ≥ 70%) and SK4b does not fall (70.0% off, 69.0% on). These are 200 matches
each, from `npx tsx tools/sim-cli.ts skill --mode smoke --rows SK3,SK4,SK4b --levers fall_back[,fall_back_ranked]
--detect 400 --matches 200 --formats short,standard --workers 4 --no-gate --upgrades 0|1` (seed 58001, the default).
The review's 400-match run on the same seed gives SK4 95.3% off and 93.0% on, SK4b 65.3% off and 67.0% on: the same
reading.

Reading: the habit is neutral in Short. In Standard it sits below 50% with or without ranked turrets, by about 1
point unranked and 3 ranked over three seeds, and neither interval is clear of 50; neither lever moves it (all within
noise of each other). On the first seed the ranked loss was the same in matches that end at the Final Bell and in
those that end on a fallen base (a scratch split of its 400: 44.4% and 43.0%), so it is not a Bell artefact of giving
up ground. Making the turret stronger helps both sides equally, since the reference has the same ranked turret and simply holds ground in front of
it. Change 7 as written does not clear its gate in Standard. My suggestion is not to tune turret numbers for it: a
fall-back habit pays only when the turret is stronger than what the enemy brings to it, so the lever worth testing is
on the attacker's side (for example, what a push under a rank III turret costs), or the hint should read as advice for
a lost fight rather than a default. That is a design call for item 58's owner.

## 5. Design note: Mint and paths on the merged age list

`docs/design-history/econ-merged-ages.md`. `tools/lib/patch.ts` (lines 55-56) turns both off under merge15. The note
proposes: apply the Mint after the merge and Samurai on the final age list (Ore Crane leaves with the Cosmic Age);
derive `MINT_IDS` from the content; a Samurai Mint row "Silver Furnace" (`silver_furnace`) with the same numbers as
every row, kept in the shogun overlay's tables. For the paths, an 8-age Full War falls back to the 7-age rank window
and opens rank III an age early, so add `'8': [0, 2, 6]`; Standard keeps `'5'`; the pace step must be re-measured on
8 ages. Nothing is built for Samurai.

## 6. Checks

- `npm run typecheck`, `npm run lint`: clean.
- Touched tests and neighbours: `npx vitest run tools/test/mint tools/test/balance tools/test/exploits
  tools/test/proxies tools/test/plans tools/test/forts tools/test/skill tools/test/change7 tools/test/upgrades
  src/content/test src/i18n` (47 files, 1,173 tests) pass.
- Whole suite (`npx vitest run`: 623 files passed, 1 skipped; 11,977 tests passed, 3 skipped) and `npm run build`: pass.
- Suites with and without the Mint (smoke, Standard, scratch output): the balance mirror (100 tier V matches) runs
  on hash `6cc40e6b` with `mintPlans: true`, and the Stone Age stay is longer than without (1:20 against 1:12 here,
  1:20 against 1:13 in the review's run: the price of an early Mint), so the bots do build Mints. Its median length
  differed in my run (10:41 against 10:14) but not in the review's (10:21 against 10:30, seed 101): noise at 100
  matches, not a finding. The exploit suite with `--mint`
  runs `greed_mint` (13.0% against tier VII), `steady_turtle_mint` (11.5%, 1% Final Bells), `mint_rush` and `rush`,
  6 pass and 0 fail; without it `rush` alone runs as before, and asking for `greed_mint` stops with "greed_mint needs
  the Mint option (--mint)". The small balance smoke prints its usual small-sample fails with or without the Mint.
- Content hash pins unchanged: `7261ed9b` live, `ede96c0d` overlay (pinned in `src/content/test/upgradePaths.test.ts`).

## 7. Not done, and how to re-run

- The research index patch is not applied (needs the `src/core` owner; see the request).
- `sim-cli` has no `--upgrades-pace` flag (not this package's file); set `AGEBORN_UPGRADES_PACE=fullWar`.
- `patchedGameContent()`'s cache key does not name the pace step: `docs/requests/econ-measure-patch-cache-pace.md`.
- Final pace numbers wait for A2.7. Re-run:
  `npx tsx tools/sim-cli.ts balance --mode smoke --mirror 800 --tier 5 --seed 101 --matches 0 --no-scenarios --no-gate --formats full --workers 4 --upgrades 1`
  with and without `AGEBORN_UPGRADES_PACE=fullWar`, and with `--upgrades 0`.
- `MatchSummary` does not count fort placements, so the suites cannot report how many Mints were built; a counter
  would need the metrics owner.
- No screenshots: nothing visual changed.

## 8. Questions for the orchestrator

1. Change 7 does not clear its gate in Standard, with or without ranked turrets. Keep it reported (as SK3 rows) and send the finding to
   item 58's owner, or hold change 7 until a lever on the attacker's side is designed?
2. Should the default overlay take the `fullWar` pace step now (so every `--upgrades 1` run plays it), or only after
   the A2.7 re-measure? I left it opt-in.

## Round 1 FIX (text only, no code change)

1. Change 7: added the review's seed 91001 rows and the three-seed pools; the reading now says Standard sits below
   50% with or without ranked turrets (about 1 point unranked, 3 ranked, neither interval clear of 50). The Danish
   summary matches.
2. The Mint mirror's longer median is dropped as a finding (it did not reproduce); the Stone Age stay and
   `mintPlans: true` stay as the evidence, and the two medians are called noise.
3. Gate 3: added the review's intervals and "passes on the point estimate in three samples"; the judgement with an
   interval follows after A2.7.
4. Design note: the pace step is keyed to the Full War format kind (`kind: 'full'`), not a format id.
5. SK4 and SK4b: the command and sample size are given, with the review's 400-match numbers beside them.
6. Filed `docs/requests/econ-measure-patch-cache-pace.md`.


READY FOR REVIEW cd4f9227
