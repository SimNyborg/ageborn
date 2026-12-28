## ECON-MEASURE round 1 (89685495): FIX

Reviewer REV-ECON, 2026-12-28. Branch `origin/econ-measure` at head `89685495` (READY FOR REVIEW `a1c286a6`, the
head only adds the ready line), against its merge-base with `origin/main-ipy06f`, `764c8d3f`. Everything below was
re-run on this machine in scratch worktrees next to the repository; no number is copied from the report.

**Summary.** The code is sound and stays inside the package's paths. With both switches off, 42 of 42 seeded matches
play identically at base and head, and with the paths on the default overlay is also unchanged (42 of 42). The balance
and exploit suites without the Mint produce the same reports as before, byte for byte apart from timing. With the Mint
they field it (39 Mint placements in 12 tier V Standard mirrors, 0 without). The pace step and all the change 7 rows
reproduce exactly at the report's seeds, and the think-time patch keeps 80 of 80 match hashes while cutting the bots'
time by more than half. The verdict is FIX for the report, not the code: three of its claims do not hold as written
(change 7 without ranked turrets in Standard, the Mint balance smoke playing longer, and gate 3 "passes" without an
interval), the design note misstates what the pace step is keyed on, and two SK4 numbers do not reproduce. All fixes
are text in the report and the note; no code change is asked for.

### Claims and measurements

| Report claim | My measurement | Verdict |
|---|---|---|
| Scope: only owned paths | 18 paths in `git diff --stat 764c8d3f 89685495`, all owned (list below); nothing in `tools/lib/{patch,jobs,metrics}.ts`, `tools/strength.ts`, `tools/sim-cli.ts`, `tools/signatures/**`, `src/ai/**`, `src/sim/**`, `src/core/**`, `src/content/raw/**`, `src/content/generated/**` | CONFIRMED |
| Switches off, hashes unchanged | `LIVE_UPGRADE_PATHS = false`, `LIVE_MINT = false`; no diff under `src/sim`, `src/core`, `src/ai`, `src/content/raw`, `src/content/generated`, `tests`; `SIM_VERSION` `10.0.0`; live content `7261ed9b`, default overlay `ede96c0d`, Mint content `6cc40e6b` (printed by my runs); golden, golden fixtures, hash tags, replay, compile and upgradePaths tests: 6 files, 63 tests pass | CONFIRMED |
| Live parity at base and head | 42 bot-vs-bot matches (Short, Standard, Full War x 14 seeds, tiers III/V/VII): 42/42 identical hash and length, switches off; 42/42 with `AGEBORN_UPGRADES=1` (default overlay) | CONFIRMED |
| Think-time patch keeps every match | 42/42 (mixed formats, paths on), 42/42 (paths off), and 4 x 40 Full War tier V (two rounds, on and off): 160/160 identical | CONFIRMED |
| Bots' time per match falls 55-59% (on), 49% (off) | Full War tier V, 40 seeds, sequential, two rounds. Paths on: median 472 → 185 ms and 442 → 197 ms (−61%, −55%); p95 598 → 268 and 557 → 274 ms (−55%, −51%). Paths off: median 276 → 143, 266 → 164 ms (−48%, −39%). Whole match p95, paths on: 1,073 → 676 and 988 → 717 ms | CONFIRMED (off: 39-48%, a little below 49%) |
| Decision p99 0.32 → 0.12 ms | not measured | UNTESTED |
| `npx vitest run src/core src/ai/test` passes on the patched tree | `npx vitest run src/core src/ai` plus the two golden files: 45 files, 549 tests pass; eslint and tsc clean; the patch also applies cleanly to `main-ipy06f` | CONFIRMED |
| Suites change nothing without the Mint | Balance (Standard mirror 100, seed 101) base vs head: data identical except `avgMatchMs`; exploits (`rush`, `eco_greed`, Standard, 60) base vs head: data, params and checks identical | CONFIRMED |
| The Mint is fielded with `--mint` | 12 tier V Standard mirrors on the Mint content: 39 `fort` commands with the Mint plan, 0 with today's plan, 0 on the live content; balance `mintPlans: true`, Stone stay 1:20 against 1:13 | CONFIRMED |
| The Mint balance mirror plays longer (10:41 against 10:14) | Seed 101, Standard mirror 100: 10:21 with the Mint against 10:30 without (shorter). The report names no seed | REFUTED as written (finding 2) |
| Exploits `--mint`: `greed_mint` and `steady_turtle_mint` run; asking for `greed_mint` without the Mint stops | Standard, 60 per proxy, tier VII: `greed_mint` 10.0% [4.7, 20.1], `steady_turtle_mint` 12.5% [6.3, 23.2], Bell 2%, all pass; without `--mint`: "exploits: greed_mint needs the Mint option (--mint)" | CONFIRMED |
| Pace step: seed 101 rows (off 14:30 / 2.25%, on 15:10 / 4.88%, step 14:40 / 2.12%) | 870.65 s / 2.25%, 910.1 s / 4.875%, 880.9 s / 2.125% on hashes `7261ed9b`, `ede96c0d`, `1f1060ac` | CONFIRMED (exact) |
| Pace step passes gate 3 | My own sample, 1,000 Full War tier V mirrors per arm, seeds 1-1000, same seeds in each arm: median off 14:18, on 15:00, step 14:30. Median vs today: on +43 s (95% bootstrap CI +18 to +107), step +12 s (CI −12 to +76). Mean vs today: step −1.3 s (CI −23.5 to +20.9). Step vs on: median −31 s (CI −38 to −24) | point estimate CONFIRMED; "passes" not established at 95% (finding 3) |
| Final Bell with the step at or below today (2.2% reference) | 1.6% (16/1000, Wilson 1.0-2.6) against 3.7% today and 4.8% paths on in the same sample | CONFIRMED |
| The step changes nothing with the paths off | `AGEBORN_UPGRADES_PACE=fullWar` without the switch: 40/40 Full War hashes identical to the plain run; overlay without a step keeps `formats` identical (`toBe`) | CONFIRMED |
| SK4 holds (95.0% off, 93.5% on), SK4b does not fall (70.0%, 69.0%) | Seed 58001, 400 each: SK4 95.3% off, 93.0% on; SK4b 65.3% off, 67.0% on | conclusion CONFIRMED; numbers do not reproduce (finding 5) |
| `fall_back` at or above 50% without ranked turrets | Seed 58001: Short 52.3%, Standard 50.9%; seed 77001 Standard 50.2% (all exact). New seed 91001: Short 55.0%, **Standard 45.4% [40.7, 50.4]**. Standard pooled over three seeds: 48.8% (n 1,200, about ±2.8) | Short CONFIRMED; Standard REFUTED (finding 1) |
| About 46% in Standard when both rank the turret | 43.6% (58001), 48.3% (77001), 48.5% (91001, new): pooled 46.8% (n 1,200, about 44.0 to 49.6) | CONFIRMED |
| Neither lever saves it | Lever 1 42.6%, lever 2 44.0%, both 44.5% in Standard (exact) | CONFIRMED |
| Paths-off `fall_back` 51.0% / 48.1% | 51.0% / 48.1% (exact) | CONFIRMED |
| Hint line follows the copy guide | "Outnumbered? Fall back and fight under your turrets.": no em dash, no exclamation, "Fall back" is the HUD's own stance label (`hud.stance.fallback`), "turrets" is the glossary term; it is the item 58 line word for word | CONFIRMED |
| Typecheck, lint, tests | `npm run typecheck` and `npm run lint` clean; `npx vitest run tools src/content src/i18n tests/integrity`: 115 files, 1,913 passed, 1 skipped | CONFIRMED |
| Whole suite 623 files and `npm run build` | not run | UNTESTED |

Touched paths: `docs/decisions.md` (append only), `docs/design-history/econ-merged-ages.md`,
`docs/reports/cloud-econ-measure.md`, `docs/requests/econ-measure-ai-think-time.md`,
`docs/requests/econ-measure-research-index.patch`, `src/content/test/upgradePaths.test.ts`,
`src/content/upgradePaths.ts`, `src/i18n/paths.en.json`, `tools/balance.ts`, `tools/exploits.ts`,
`tools/lib/mint.ts`, `tools/lib/upgrades.ts`, `tools/proxies.ts`, `tools/skill.ts`, `tools/test/change7.test.ts`,
`tools/test/mint.suites.test.ts`, `tools/test/skill.test.ts`, `tools/test/upgrades.switch.test.ts`.

Mutation checks: making `balanceMint` ignore `mint: false` turns "fields the Mint in every plan with the Mint content,
and not with mint: false" red (`expected 'gold_sluice' to be undefined`); making the default overlay always apply the
`fullWar` step turns "the pace steps ... the default overlay is unchanged" red. Both reverted.

Design note (`econ-merged-ages.md`): sound and consistent with `item15-merge-future-cosmic.md` (Cosmic's 6 forts move
into the Future) and `item15-samurai-age.md` (Samurai at index 3, the Medium War becomes Stone to Gunpowder, the Long
War holds all eight ages) and the cultural review (four Japanese words in names, no disc or crest). Its rank-window
arithmetic is right: on 8 ages the 7-age row opens rank III at position 5, Industrial, and `'8': [0, 2, 6]` puts it
back on Modern and Future. It proposes the Samurai Mint row and the 8-age row and builds neither. One inaccuracy, finding 4.

### Findings

1. **Change 7 without ranked turrets does not hold 50% in Standard.** Report section 4 ("Reading") and the owner
   summary ("holder 50 %-målet uden rangerede tårne") rest on two Standard seeds (50.9%, 50.2%). A third seed, 91001,
   gives 45.4% [40.7, 50.4]; pooled over the three the plain `fall_back` row is 48.8%, its interval straddling 50.
   Why it matters: item 58's owner reads this to decide whether change 7 needs ranked turrets at all. Fix: in the
   table add the seed 91001 rows (`fall_back` Short 55.0%, Standard 45.4%; `fall_back_ranked` Short 50.6%, Standard
   48.5%) and the three-seed pools (Standard: plain 48.8%, ranked 46.8%); reword to "neutral in Short; in Standard
   below 50% with or without ranked turrets, by about 1 point unranked and 3 ranked, neither interval clear of 50";
   change the Danish summary to match. Command:
   `npx tsx tools/sim-cli.ts skill --mode smoke --matches 400 --detect 400 --formats short,standard --rows SK3 --levers fall_back,fall_back_ranked --seed 91001 --upgrades 1 --no-gate`.
2. **"The balance mirror with the Mint plays longer" does not reproduce.** Section 6 says median 10:41 against 10:14
   without naming the seed. At seed 101 (Standard, mirror 100, tier V) it is 10:21 with the Mint against 10:30
   without. A 100-match median moves that much by seed. Fix: drop "plays longer" and keep the evidence that holds
   (Stone stay 1:20 against 1:13, `mintPlans: true`), or give the seed and the command and call the length difference
   noise.
3. **Gate 3 "passes" is stated without an interval.** The Full War length is bimodal (a mode around 8 minutes and one
   at 15-16), so the median jumps between samples. On 1,000 mirrors per arm the step's median is +12 s against today
   with a 95% bootstrap interval of −12 to +76 s, so the sample does not show the gate passing with confidence; the
   mean shift (−1.3 s, −23.5 to +20.9) and the Bell share (1.6% against 3.7%) do support the step. Fix: in section 3
   add one line with these intervals and say "passes on the point estimate in three samples (seeds 101, 202 and this
   review's 1-1000)"; when A2.7 lands, judge gate 3 at full size with an interval.
4. **The design note says the pace step is keyed to Full War's format id.** `econ-merged-ages.md` section 3, row 3.
   The code keys it on the format kind (`kinds: { full: ... }`), which covers every `kind: 'full'` format, today `full`
   and `full.bronze`. Fix: "keyed to the Full War format kind (`kind: 'full'`), so every Full War format, the 8-age one
   included, takes it".
5. **SK4 and SK4b numbers do not reproduce.** The report gives SK4 95.0% / 93.5% and SK4b 70.0% / 69.0%; with
   `--seed 58001 --matches 400` they are 95.3% / 93.0% and 65.3% / 67.0%. The verdicts are the same. Fix: give the
   command those numbers came from, or replace them with these.
6. **Note for the `tools/lib/patch.ts` owner (not this package's file, nothing to fix here):** `patchedGameContent`'s
   cache key with a `--patch` file holds the bot option but not the pace step, so a process that changed
   `AGEBORN_UPGRADES_PACE` between calls would get the old content back. No tool does that today. Fix, optional:
   file `docs/requests/econ-measure-patch-cache-pace.md` asking to add `upgradesPace() ?? ''` to the key.

**The `src/core` think-time patch (`docs/requests/econ-measure-research-index.patch`) is safe to apply as written.**
It applies cleanly to `main-ipy06f`; 160 of 160 matches keep their hash with the paths on and off; the bots' time per
Full War match falls by 51-55% at p95 (55-61% at the median) with the paths on. It is pure: the `WeakMap` only memoises a lookup on the
frozen `research.picks` array (a new array gets a new entry, nothing mutates one), returns the same pick objects
`find` returned, and no order or identity reaches results: research ids are unique (`schema.ts` checks it), the
rewritten `startablePicks` keeps the table's filter order, and its `track|group|rank` key cannot collide (`group` is a
class or null, never an empty string).
