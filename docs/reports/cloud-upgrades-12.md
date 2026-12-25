# Cloud builder UPGRADES-12: report

**Kort på dansk (til ejeren):**
Din beslutning er fulgt: stierne beholdes uden forslag (a) og (b), så bottene forsker som i dag.
Grenen er flettet med den nyeste main igen, og live-spillet er stadig helt uændret.
Pardreglen fra sidste runde bliver, så hver side i et valgpar vælges mindst 32 % af gangene.
Andelen af guld til opgraderinger er derfor cirka 1 mønt ud af 5. Din egen test af spillet afgør, om det er nok.
Full War er stadig for lang (40 sekunder over i dag, flere Final Bells) og skal have sit eget tempotrin, før stierne slås til.
Grenen er klar til review. Du skal ikke gøre noget nu.

Queue item 12, in-battle upgrade paths (owner yes on 2026-12-24). The design is
`docs/design-history/item12-upgrade-paths.md` Option C with its addendum of 2026-12-24 (sections A.1-A.9; A.9 lists the files and merge hygiene), which
holds every rule and number. Branch `upgrades-12`, from `main-ipy06f`. Everything sits behind the `upgradePaths`
switch, off in the live game. **Save version: none** (no save change in any phase).

## Status

| Phase | State | Commit |
|---|---|---|
| 0. Addendum against today's code | done | `Item 12 prototype, phase 0` |
| 1. Sim and content behind the switch | done | `7c58c4bb` (report in the next commit) |
| 2. AI | done | `ce8252e2`; the FIX round's AI work in the next commit |
| 3. UI | done | `c78eb482` |
| 4. Measurements and tuning | done (measured; rank III one age later kept after the review) | `8a445ab2`; review round in the commit after `0af2e97b` |
| 4, second session | done: gate 5 levers measured (none moves a pair), both gate 2 options built and measured, the full gate table | `a8356616` (options); report in the commit after it |
| 4, third session | done: merged with main (Mint), `mint_steady_turtle` at n = 1,000, gate 5's pair rule built and measured (gate 5 passes) | merge `af0dc1ff`; the pair rule in the commit after it |
| 4, fourth session | done: the owner's gate 2 decision (no option) recorded, merged with main again (item 15's merge preview), ready for review | the merge after `92c05c9a` |

## Phase 4, fourth session (2026-12-25): the owner's decision and the second merge

**The owner's decision on gate 2.** The orchestrator's note drops the option that makes the bots research about
twice as often to reach 1 coin in 4, because it slows every battle against the AI, and keeps the overlay without it.
That description is this report's option (b), the shorter research gap (`researchGapBp`); the note calls it "(a)".
Either way the result is the same: the overlay ships with neither option. Option (a), ranking in calm moments
(`calmRankBp`), was already the weaker of the two (19.4% share, Standard 9 buys) and is not used either. The
`turretPaths.bot` field and `--upgrades-bot` stay as measurement knobs for the tools only: `withUpgradePaths(content)`
with no `bot` argument is what the preview and every gate run play (overlay hash `ede96c0d`, unchanged). The share
stays at about 1 coin in 5 (19.6-19.8%), and the owner's feel check decides at switch-on whether that is enough.

**The second merge.** `origin/main-ipy06f` moved to `6e08463a` (item 15's Future and Cosmic merge preview, item 55's
opponent and copy fixes, drop 3's content, item 58's stakes). Eight files conflicted; each keeps both sides:

- `src/app/services.ts`, `boot.ts`, `main.tsx`, `abandon.ts`: main's `Preview` (`{ drop, merge15 }`) replaces the drop
  number; the paths wrap it as before (`pathsStorage(previewStorage(mintStorage(s, mint), preview), paths)`, and
  `pathsLoaders(mintLoaders(...), preview)`; `pathsLoaders` now takes a `PreviewLike`). The dev hash check ORs
  `isPreview(...)`, the Mint and the paths. Like the Mint, the paths preview stays off with `?merge=1`: the overlay's
  age tables (rank III's `unlockAt`, the Council windows) describe today's ten ages, not the merged ones.
- `tools/lib/patch.ts`: `withUpgrades(mint ? mintContentFor({ signatures: drop }) : dropContent(drop, merged), paths, bot)`,
  with the merge, the Mint, the paths and the bot option in the cache key; the Mint and the paths are both off under
  `--merge15`. `tools/sim-cli.ts` keeps both flag lists and now refuses `--upgrades 1` with `--merge15` instead of
  silently running without the paths.
- `src/sim/state.ts`: a projectile keeps both optional fields (`path` from item 12, `delayed` from drop 3).
- `docs/decisions.md`: main's entries first, then ours.

**Checks.** Typecheck clean; eslint clean on `src/` and `tools/`. Switch off, the four live matches give the same
content hash (`7261ed9b`) and the same four match hashes on the branch and on `6e08463a` (4238350387, 3134093,
2681785552, 2249185697). The whole vitest suite passes (532 files, 10,814 tests, 3 skipped; one file skipped), and `npm run build` succeeds.

## Phase 4, third session (2026-12-25): the Mint merge and gate 5's pair rule

**The merge.** `origin/main-ipy06f` at `ab0539ad` (now with mint-42) is merged in `af0dc1ff`, with REVIEW-4's
resolutions in the design's order (drop, then Mint, then paths): `tools/lib/patch.ts` builds
`withUpgrades(mint ? mintContentFor({ signatures: drop }) : dropContent(drop), paths, bot)` with both flags in the
cache key; `tools/proxies.ts` keeps both proxy lists; `tools/sim-cli.ts` writes to
`upgradesReportDir(mintReportDir(dropReportDir(...)))` and names the Mint before the paths; `src/app/services.ts` runs
`pathsLoaders(mintLoaders(...), drop)`; the storage is `pathsStorage(previewStorage(mintStorage(s, mint), drop), paths)`
in `main.tsx`, `services.ts` and `abandon.ts`; `boot.ts` passes both switches; `main.tsx`'s dev hash check ORs both;
`docs/decisions.md` keeps main's entries first, then ours. Typecheck clean; the `src/app` and `tools` tests pass (79
files, 862 tests). `npm run lint` reports 48 errors, all in files under `docs/` that came with main
(`docs/design-history/item55-audit-2/design/*.ts`, `docs/reviews/d1r2-ui/numbers.ts`); `main-ipy06f` itself shows
the same 48, and none is in `src/` or `tools/`.

**Live play is unchanged** after the merge and after the pair rule: the same four live headless matches as below give
the same tick counts, commands, outcomes and final hashes on this branch and on `ab0539ad` (content `7261ed9b`;
4238350387, 3134093, 2681785552, 2249185697).

**Mint plus paths, `mint_steady_turtle` at n = 1,000** (`forts --mint --upgrades 1 --rows turtle --kinds mint
--formats standard --matches 1000`, with the pair rule): the Mint's Final Bell change for `mint_steady_turtle` is
−0.2 points [−1.2, +0.8] (gate ≤ +2; it sat exactly on +2 at n = 300), its wins against tier VII 14.3% (gate ≤ 45%).
All 13 rows of the run pass (`turret_turtle`, `home_turtle`, `mint_turtle` with the Mint, `flag_ball` with towers).

### Gate 5: the pair rule (an AI change, overlay only)

The levers could not move a pair because the bots choose a side by hint, never by price or effect. So the rule is in
the choice itself (`pairDraw`, `src/ai/paths.ts`, one guarded call at the end of `chooseResearch` in
`src/ai/brain.ts`): once the research choice lands on one side of a pair and the other side can start, the bot draws
between the two. The chosen side keeps 65% when only it matches the moment (its `aiHint`), else 60%. The other side's
filter is the choice's own without the income rule, so Guildhall is reached as Levy's other side (only the Treasury
bought income picks before). Two limits:

- **Overlay only.** Without `turretPaths` the function returns the choice and draws nothing, so live bots keep their
  RNG stream (the hashes above).
- **Tiers V+ only (counter scoring).** A first build drew for every tier; tier IV then lost A18.12's "a few soldiers,
  then evolve" row (19.0% / 15.0% of 100 in Short / Standard, against 8.5% / 10.0% without the rule; limit 10%).
  Tiers II-IV take the side the moment asks for, as before, and the row is back at 8.5% / 10.0%. Gate 5 is a tier V
  gate, and tier V's numbers are the same with either build.
- **65%, not 70%.** At 70% Guildhall came out at 26% / 25% (n 54 and 65), on the gate's edge; 65% gives every side at
  least 35% of the draws.

Smaller side's share of each new pair at 800 tier V mirrors per format, Short / Standard / Full (a pair bought under 40
times is not judged):

| Pair | Smaller side | Before (overlay) | With the pair rule | (b) with the pair rule |
|---|---|---|---|---|
| Economy III: Guildhall / Levy | Guildhall | 0% / - / 0% | 34% / - / 40% | - / - / - |
| Command III: Quartermasters / Last Stand Drill | Last Stand Drill | 1% / 4% / 4% | 42% / 35% / 33% | 38% / 38% / 39% |
| Heavy III: Juggernaut / Breaker | Juggernaut | 18% / 11% / 15% | 34% / 38% / 37% | 39% / 42% / 42% |
| Infantry III: Veterans / Phalanx | Phalanx | 19% / 22% / 24% | 39% / 40% / 43% | 38% / 37% / 42% |
| Ranged II: Fire Arrows / Pierce | Pierce | - / 21% / 28% | - / 32% / 41% | 27% / 39% / 40% |
| Ranged III: Marksmen / Quick Nock | either | - / - / 32% | - / - / 46% | - / 35% / 46% |
| Anti-armor III: Tank Killers / Harriers | Harriers | 12% / 26% / 33% | 38% / 40% / 44% | 42% / 42% / 46% |
| Support III: Miracle / Banners | Miracle | not judged | not judged | - / - / 35% |
| Defences I, Defences II, Command II | - | 48-49% | 43-50% | 48-50% |
| Turret fork: Heavy Shot / Tar Shot | Heavy Shot | 38% / 42% / 31% | 38% / 36% / 33% | 41% / 41% / 31% |

**Gate 5 passes**, with the overlay alone and with (b): every judged side is taken 32% or more on the overlay and
27% or more with (b), most of them 33-46%.

### The gate table, third session (800 mirrors per format; exploit rows 100 per row and format)

| Gate | Today (switch off) | Overlay + pair rule | (b) + pair rule |
|---|---|---|---|
| 1. `no_upgrades` ≤ 30% Short and Standard | - | pass (29.0%, 28.0%) | pass (29.0%, 28.0%) |
| 2. Share 20-30% Standard, 15-25% Short; 10-16 buys Standard | - | fail (19.7%, 9 buys; Short 19.4% passes) | **pass** (25.8%, 13; Short 24.9%) |
| 3. Bell not above today's; medians within ±30 s | Short 7:21, 3.6%; Standard 10:32, 8.1%; Full 14:30, 2.2% | Short pass (7:17, 2.5%); Standard pass (+7 s, Bell 9.0%, +0.9 noise); **Full fail** (+40 s, Bell 4.9%) | fail (Standard +41 s, Bell 11.0%; Full +54 s, Bell 6.5%) |
| 4. The three turtles ≤ 45%, ≤ 50% at the Bell | - | pass (0%, no Bell) | not re-run with the rule (0% before it) |
| 5. Each side of every pair or fork ≥ 25% | - | **pass** (32% or more) | **pass** (27% or more) |
| 6. First mover 47-53% | 47.7% / 48.9% / 53.1% | pass (51.2% / 52.1% / 49.6%) | pass (49.6% / 49.3% / 50.4%) |
| Live A18.12: research items per side, Standard 5-8 | 7 | pass (8) | **fail** (11) |
| Live A18.3.1: stays in positions 2-4, Standard | fail (1:58, 2:09, 2:12) | fail, as today (1:56, 2:08, 2:12) | fail, worse (2:07, 2:20, 2:24) |
| Live A18.12: "a few soldiers, then evolve" vs Normal ≤ 10% | 11.0% / 11.0% (fail by a hair) | pass (8.5% / 10.0%) | **fail** (19.5% / 15.0%; vs Hard 4.0% Short, limit 2%) |

Gate 6's time was not benched again: the rule adds one comparison and at most one draw per research start, next to
the second session's 200 ms (sim) and 719-766 ms (both bots). The last row is new for (b): its shorter gap applies
to every tier, and the Normal bot then spends too much on research against an early evolve; the second session's
table missed it.

### What is left before switch-on

- **Gate 2** (decided in the fourth session: no option) was the owner's call: (b) reaches the share but now fails three live rows (research count, the
  stays, "a few soldiers, then evolve") and lengthens wars. Without (b) the share stays at about 1 coin in 5.
- **Gate 3 in Full War** fails with or without the rule: +40 s and a Bell of 4.9% against 14:30 and 2.2%. The rule
  added about 14 s to Full, probably because the bots now take the holding sides (Juggernaut, Phalanx, Last Stand
  Drill) more often than the pushing ones (Breaker, Veterans); that cause is not measured. The next step is a pace change for Full War, designed and measured on its own; it is not in A.7's
  lever list.

**Recommendation (third session; the owner followed it in the fourth):** keep the overlay with the pair rule and without a gate 2 option, as REVIEW-4
suggests, and ask the owner what "about 1 in 4" meant (all gold, or the gold a player chooses to spend). If the share
must reach 1 in 4, (b) first needs a version that leaves the Normal and Hard bots' research pace alone; that is not
built or measured.

## Phase 4, second session (2026-12-25)

The branch is merged with `origin/main-ipy06f` (`9e3bd69a`; conflicts in `hashState.ts`, `rules.ts`, `units.ts`,
`proxies.ts`, `sim-cli.ts` and `docs/decisions.md`, every one resolved by keeping both sides). After the merge the
overlay plays exactly as before: the default overlay's hash is still `ede96c0d` (live content `7261ed9b`), and the
re-measured baseline equals the "rank III one age later" run of the review round (Standard 10:48, Bell 8.6%, share
19.6%, 9 buys).

**Runs.** Mirrors: `balance --mode smoke --mirror 800 --tier 5 --seed 101 --matches 0 --no-scenarios --formats
short,standard,full --workers 4 --upgrades 1`, with `--upgrades 0` for today, `--upgrades-bot calm|gap` for the two
options and `--patch <lever>.json` for the levers (patch files only; no source number changed). Exploits:
`exploits --mode smoke --matches 100 --formats short,standard --tier 7 --no-power-rows --no-lane --upgrades 1`, the
turtles with `--no-a18`, `no_upgrades` with the A18 rows. Each run takes about 5 minutes on this machine.

### Live play is unchanged with the switch off

Four live headless matches (Balanced bots; seeds 1-4, Short, Standard, Full, Standard; tiers V-V, VII-IV, X-VIII,
III-IX) on this branch and on `origin/main-ipy06f` (`f40ed382`, in a worktree): identical tick counts,
commands, outcomes and final state hashes (4238350387, 3134093, 2681785552, 2249185697). Live content hash `7261ed9b`
on both.

### Gate 5: the design's levers, in order

Smaller side's share of each new pair (picks started and kept; the times it was bought in brackets; a pair bought
under 40 times is not judged), Short / Standard / Full. "Levers" is the range over the four lever runs:

| Pair | Smaller side | Baseline | Levers 1, 2, 3 and 5 |
|---|---|---|---|
| Economy III: Guildhall / Levy | Guildhall | 0% (71) / - (34) / 0% (51) | 0% / - / 0% |
| Command III: Quartermasters / Last Stand Drill | Last Stand Drill | 1% (181) / 4% (257) / 4% (395) | 1-3% / 4-5% / 3-6% |
| Heavy III: Juggernaut / Breaker | Juggernaut | 18% (162) / 11% (252) / 15% (309) | 18-19% / 11-17% / 15-20% |
| Infantry III: Veterans / Phalanx | Phalanx | 19% (263) / 22% (356) / 24% (428) | 17-20% / 18-22% / 21-23% |
| Ranged II: Fire Arrows / Pierce | Pierce | - (29) / 21% (86) / 28% (207) | - / 13-21% / 23-29% |
| Anti-armor III: Tank Killers / Harriers | Harriers | 12% (96) / 26% (191) / 33% (310) | 12-23% / 24-34% / 31-34% |
| Ranged III: Marksmen / Quick Nock | Quick Nock | - / - / 32% (59) | - / - / 32-45% |
| Defences I: Watchtowers / Thick Walls | Thick Walls | 48% / 48% / 48% | 40-48% |
| Command II: Standing Orders / Master Gunners | Master Gunners | 48% / 49% / 48% | 47-49% |
| Turret fork: Heavy Shot / Tar Shot | Heavy Shot | 38% (229) / 42% (431) / 31% (540) | 30-44% |

The levers, each run alone on the baseline and measured at 800 mirrors per format, then dropped:

1. *Rank I 125 → 100* (every line): no pair moves (Juggernaut 11-20%, Last Stand Drill 3-6%). Share 18.6-18.9%.
2. *Turret ranks −25 gold* (75 / 150 / 225): moves only the fork (38-44%, already passing). Standard Bell 11.4%.
3. *Rank III ±25%*, as +25% on each losing side that has a number (Guildhall 2.5 → 3.125 gold/s, Last Stand Drill
   35% → 43.75% and +20% → +25%, Harriers +15% → +18.75%; Pierce's 50% → 62.5% with them): every pair's count is
   within 0-5 picks of the baseline. Juggernaut (immunity) and Phalanx (Brace) have no number to raise.
4. *Rank III one age later:* already in the overlay since the review round (it is the baseline).
5. *Heavy Shot ×1.5 → ×1.35:* the fork's counts move by 1-2 (39% / 42% / 31%).

**Why no number moves a pair.** The bots choose between the two sides of a pair in `chooseResearch`
(`src/ai/brain.ts`) by the pick's `aiHint`, the General's style, the class's share of their own army, a deepening
bonus and a random tie-break. Both sides of a pair cost the same, and no pick's effect size is read, so prices and
effects cannot change the choice. Per pair:

- *Guildhall never:* it has income, so only the Treasury logic buys it, and tier V's Treasury stops at two income
  picks (`treasuryMax` 2: Granary and Market). Levy has an upkeep, not an income, so the research choice takes it.
- *Last Stand Drill 1-6%:* `defend` matches only under base pressure; Quartermasters' `power` matches whenever the
  bot has a power, which at tier V is almost always.
- *Juggernaut and Phalanx (`vsHeavy`)* lose to Breaker and Veterans (`push`): `push` matches whenever the bot's army
  is the bigger one, `vsHeavy` only when Heavies are a large share of the enemy army.
- *Pierce and Harriers (`busy`)* lose to Fire Arrows (`vsSwarm`) and Tank Killers (`vsHeavy`) in Short and Standard,
  where the lane is rarely busy (12+ units).

**For the owner (gate 5, an AI change, not built):** each failing pair needs either a different hint for its weaker
side (data, but a rule and not a number) or a pair rule in the research choice, for example "when both sides of a pair
match, alternate"; and Guildhall needs the research choice to consider an income pick once the Treasury is full.
These six pairs are reported with the numbers above.

### Gate 2: the two options, built behind the switch

Both are numbers in a new optional block `turretPaths.bot` (`TurretPathBotOptions`, `src/contracts/content.ts`) that
only the AI reads; the sim never does. `withUpgradePaths(content, 'calm' | 'gap')` adds one (the table
`UPGRADE_BOT_OPTIONS` in `src/content/raw/upgradePaths.ts`), each with its own content hash; the default overlay
carries neither and keeps its hash. Tools: `sim-cli --upgrades 1 --upgrades-bot calm|gap` (env
`AGEBORN_UPGRADES_BOT`, inherited by the workers; named in the report title and params). The live content has no
`turretPaths`, so neither option can reach live play.

- **(a) `calm`, rank in calm moments** (`calmRankScore`, `src/ai/paths.ts`): with no enemy on the bot's half, a turret
  rank scores `calmRankBp` (9,000) × f_spare, whatever the turret weight says. A first build also held back the gold of
  the bot's saving goal; it never ranked (the bots nearly always save for something), so the rank only asks for
  spare gold over its price. Swept at 300 Standard mirrors: 6,000 / 9,000 / 15,000 give 19.5% / 19.6% / 19.2%.
  **It cannot move the share**: a tier V bot has about one turret (a probe of 6 Standard mirrors: 9-11 turrets on 12
  sides at the end, and 18-25 of their 27-33 possible ranks already bought). Turret ranks are about 3 points of the
  share and could add at most about 1 more.
- **(b) `gap`, a shorter research gap** (`researchGapWith`, `src/ai/paths.ts`, read in `researchDue`): the tier's
  gap between research starts (A18.5.8: 50 s at tier V) times `researchGapBp`. Swept at 300 Standard mirrors: 7,000
  / 6,000 / 5,500 / 4,000 give 23.3% / 24.7% / 25.9% / 27.8%. Built at **5,500** (tier V: 27.5 s).

Measured at 800 mirrors per format (tier V Balanced mirror; "today" is the switch off):

| Format | Run | Median | Final Bell | Upgrade share | Research share | Buys | First mover |
|---|---|---|---|---|---|---|---|
| Short | today | 7:21 | 3.6% | - | 16.8% | (5 items) | 47.7% |
| Short | overlay | 7:20 | 3.9% | 19.2% | 16.3% | 6 | 48.5% |
| Short | (a) calm | 7:21 | 4.6% | 18.9% | 15.7% | 6 | 48.7% |
| Short | (b) gap | 7:30 | 4.5% | 24.9% | 21.9% | 8 | 52.6% |
| Standard | today | 10:32 | 8.1% | - | 17.1% | (7 items) | 48.9% |
| Standard | overlay | 10:48 | 8.6% | 19.6% | 16.8% | 9 | 49.6% |
| Standard | (a) calm | 10:56 | 11.4% | 19.4% | 16.1% | 9 | 51.8% |
| Standard | (b) gap | 11:13 | 10.6% | 25.8% | 22.9% | 13 | 49.8% |
| Full | today | 14:30 | 2.2% | - | 17.6% | (9 items) | 53.1% |
| Full | overlay | 14:56 | 4.5% | 20.0% | 17.3% | 12 | 48.9% |
| Full | (a) calm | 15:04 | 4.1% | 19.7% | 16.6% | 12 | 49.0% |
| Full | (b) gap | 15:28 | 7.2% | 25.7% | 23.0% | 16 | 52.7% |

Exploit rows against tier VII (100 per row and format): `no_upgrades` wins 29.0% [21.0, 38.5] Short and 28.0%
[20.1, 37.5] Standard with every option (it is a scripted duel; the bot options do not touch it), `few_then_evolve`
8.5% / 10.0% vs Normal and 2.0% / 1.0% vs Hard; `turret_rank_turtle`, `keep_turtle` and `tech_turtle` win 0.0%
[0.0, 3.7] in both formats with the overlay, with (a) and with (b), and none reaches the Final Bell.

Pairs under (a) and (b): the same six pairs fail (Guildhall, Last Stand Drill 1-9%, Juggernaut 11-17%, Phalanx
15-23%, Pierce 2-25%, Harriers 11-24%); under (b) Support III is bought often enough to judge, and Miracle fails too
(16% Standard, 22% Full). The fork passes under both (31-44%).

### Gate 3 in Full War after "rank III one age later"

At the same sizes (800 mirrors): Full median 14:56 against today's 14:30 (+26 s, inside ±30 s), Final Bell 4.5%
against 2.2% (+2.3 points, about 2.6 standard errors: a fail). Standard 10:48 against 10:32 (+16 s), Bell 8.6% against
8.1% (+0.5, noise). Short 7:20 against 7:21, Bell 3.9% against 3.6%.

### Gate 6: a headless Full War

40 tier V Full War mirrors (level 7, seeds 1-40) in one thread on an idle machine, each then replayed alone for the
sim's own time (the B3 bench's reading; every replay ends on the match's hash):

| Run | Sim only: median | p95 | Whole match with both bots: median | p95 | Match length (median) |
|---|---|---|---|---|---|
| today (switch off) | 175 ms | 248 ms | 550 ms | 779 ms | 13:56 |
| overlay | 197 ms | 260 ms | 719 ms | 936 ms | 15:18 |
| (a) calm | 206 ms | 260 ms | 740 ms | 888 ms | 15:08 |
| (b) gap | 196 ms | 254 ms | 766 ms | 953 ms | 15:11 |

The sim stays far under 850 ms everywhere. With both bots thinking, the median is under 850 ms in every run and the
p95 is over it on the overlay (as in the review round), with either option or without.

### The gate table (A.7), smoke size

| Gate | Overlay (no option) | (a) calm | (b) gap |
|---|---|---|---|
| 1. `no_upgrades` ≤ 30% Short and Standard | pass (29.0%, 28.0%) | pass (same) | pass (same) |
| 2. Share 20-30% Standard, 15-25% Short; 10-16 buys Standard | fail (19.6%, 9 buys; Short 19.2% passes) | fail (19.4%, 9) | **pass** (25.8%, 13; Short 24.9%) |
| 3. Bell not above today's; medians within ±30 s | Short pass; Standard pass (+16 s, Bell +0.5 noise); Full fail (Bell +2.3) | fail (Standard Bell +3.3, Full +34 s) | fail (Standard +41 s, Bell +2.5; Full +58 s, Bell +5.0) |
| 4. The three turtles ≤ 45%, ≤ 50% at the Bell | pass (0%) | pass (0%) | pass (0%) |
| 5. Each side of every pair or fork ≥ 25% | fail (six pairs) | fail (six pairs) | fail (seven with Miracle) |
| 6. First mover 47-53%; Full War ≤ 850 ms | pass (48.5-49.6%; sim 197 ms) | pass (48.7-51.8%; 206 ms) | pass, near the edge (49.8-52.7%; 196 ms) |
| Live A18.12: research items per side, Standard 5-8 (median) | pass (8; today 7) | pass (7) | **fail** (11; Short 7 and Full 13 against today's 5 and 9) |
| Live A18.3.1: stays in positions 2-4, Standard (1:30-1:45, 1:35-1:50, 1:40-1:55) | fail, as today (1:56, 2:09, 2:13; today 1:58, 2:09, 2:12) | fail, as today (1:56, 2:09, 2:14) | fail, worse (2:07, 2:21, 2:23) |

The last two rows are live design gates, not A.7's; REVIEW-4 asked for them (phase 4 round 2) and they come from the
same runs. Today's live game already misses the stays in positions 2-4 by 13-19 s, so that row is not new with item
12; the overlay and (a) leave it where it is, and (b) adds 9-12 s. The research count is new: (b)'s shorter gap buys
4 more research items per side in Standard, above A18.12's 5-8.

### Recommendation

(Superseded by the third session above, which adds three live rows that (b) fails.)

(b) is the only option that gives the owner's "about 1 coin in 4" (25-26% in every format, 13 buys in Standard), and
it costs nothing on gates 1, 4 and 6. It makes wars longer: more gold goes to research and less to troops, so pushes
come later (Standard +41 s and Full +58 s against today, more Final Bells). (a) moves nothing, because the bots have
almost no turrets to rank, and it adds Final Bells in Standard; it is not worth keeping.

So: choose (b) if the share matters most, and follow it with a pace step before switch-on. That step is not in the
design's lever list and is not designed yet; it would be designed and measured on its own. Or keep the overlay without an option and accept about 1 coin in 5, with a shorter Full War. Gate 5 fails
either way and needs the AI change above. Phase 4 cannot pass all six gates with numbers alone.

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

### owner decision on gate 2 ("1 in 4"), answered in the merge after `92c05c9a`

- *Drop the option, keep the overlay without it:* done; no option is in the overlay, and no code changed for it (see
  "Phase 4, fourth session" for the (a)/(b) label).
- *Finish the merge of main with REVIEW-4's resolutions:* the first merge (`af0dc1ff`) used them; main has moved
  since, so it is merged again with the same order (drop, then Mint, then paths) and item 15's preview added beneath.
- *Ready for review:* yes. The feedback file is not edited from here; this line is the mark.

### phase 4 round 2 (PASS, owner decisions open), answered in the merge `af0dc1ff` and the commit after it

- *Two live rows for the table:* added to both gate tables: research items per side (A18.12, Standard 5-8) and the
  stays in positions 2-4 (A18.3.1). Today's game already misses the stays by 13-19 s, so that row is not new with
  item 12; (b) adds 9-12 s and 4 research items. A third live row turned up in the same runs: (b) fails A18.12's "a
  few soldiers, then evolve" against Normal (19.5% / 15.0%, limit 10%; today 11.0% / 11.0%).
- *The merge:* done with REVIEW-4's resolutions, in the design's order (see "Phase 4, third session"). The switch-off
  identity holds (four live matches, same hashes as `ab0539ad`), and the `src/app` and `tools` tests pass.
- *`mint_steady_turtle` at n = 1,000 in Standard:* the Mint's Bell change is −0.2 points [−1.2, +0.8], under the +2 gate.
- *Gate 5's AI change:* built (the pair rule), measured, and gate 5 passes. Guildhall is reached through the research
  choice as Levy's other side.
- *Full War's Final Bell:* still open (4.9% against 2.2%); it needs a pace step of its own.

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

- Phase 4: gate 2 is decided (no option; the share stays at about 1 coin in 5 until the owner's feel check). Gate 3
  fails in Full War (+40 s, Bell 4.9% against 2.2%) and needs a pace step of its own. Gate 5 passes with the pair rule.
  With both bots thinking, a Full War's p95 is over 850 ms (the sim alone is about 200 ms): profile the bots' rank
  reads before switch-on.
- Phase 3 limits: no wall courses on the base for Thick Walls and Keep Walls (the owner check sees those two picks
  only in the Council sheet and the base's HP); no turret bands; no rank-up sound of its own; the contact sheet
  does not show P3's art marks (other branch); on phone trays the pips' dark pill crosses the portrait's face
  (an art-pass note, phase 3 round 2 N2).

## Questions

- `.gitignore` ignores every `reports/` folder (for tool output), so `docs/reports/` is ignored too. This report is
  force-added (`git add -f`) at the path the brief names; `.gitignore` itself is not changed. If the orchestrator
  wants reports tracked normally, a `!docs/reports/` line next to `!docs/art-round/reports/` would do it. MINT-42's
  phase 0 commit seems to have missed its report for the same reason.
