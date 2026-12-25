# Cloud builder DEPTH-BOARD: item 58 phase A, tools and AI

Branch `depth-board`, from `origin/main-ipy06f` at `eded276a`. Design: `docs/design-history/item58-strategic-depth.md`
(3.1 the skill board, section 4 the rows and targets, change 3 "Opponents that punish", change 1 the XP split).

Status: phase 1 (the skill board) built and smoke-run; its full board is running. Phase 2's rules and tool are built and
pushed with first small numbers; the full-size measurements are queued. Phase 3 follows.

Live-neutral throughout: no change to the goldens, `SIM_VERSION` or saves. Phase 1 touched only `tools/`. Phase 2 adds
`src/ai/rules.ts` and small blocks in `src/ai/brain.ts` and `src/ai/controller.ts` that run only when a tool asks for a
rule through `createBotWithRules`; `createBot` (the game's path) never sets one. A test plays the same match with the live
bot, with `createBotWithRules` and no rules, and with only the trace rule: commands and final hash are identical.

## Phase 1: change 0, the skill board

### What was built

- **`npx tsx tools/sim-cli.ts skill --mode smoke|full`** (`tools/skill.ts`), with `--patch f.json` and `--signatures n`
  (the shared flags every sim-cli command reads), `--rows SK1,SK3` for a subset, `--matches`, `--detect` and `--robin` to
  override the sample sizes, `--formats short,standard`, `--level`, `--floor-level`, `--ai-rules a,b` (AI experiment
  switches for phase 2, passed to every bot seat) and `--seed`. It prints the seventeen rows of section 4 (SK1-SK14 with
  SK4b, SK6b and SK9b) with today's value, the 95% interval, the target and a verdict, and writes `reports/skill.md` and
  `reports/skill.json`.
- **The scripts** in `tools/proxies.ts` (numbered 42-47 in its header): the steady opener `steady`; `steady_wave`,
  `steady_counter` and the two-rule reference `steady_ctrbank`; `greedy_open`; one knob variant per lever for the round
  robin (`steady_no_research`, `steady_no_turret`, `steady_two_turrets`, `steady_eco`, `steady_late_evolve`,
  `steady_no_power`); the five buildable SK3 levers on the reference (`ctrbank_age_window`, `ctrbank_horn_aware`,
  `ctrbank_siege_aware`, `ctrbank_cheap_answer`, `ctrbank_fall_back`); `ctrbank_slow` (SK13) and `new_player` (SK9b).
- **Plumbing.** `MatchSummary.timeline` (once a second: both bases in bp and both armies' card value) for the mirror rows
  SK5, SK6, SK6b and SK14; `SeatSpec.rules` and `BotRequest.rules` so a bot seat can ask `src/ai` for experiment
  switches through a separate `createBotWithRules` export (phase 2). Without rules nothing changes: the contract
  `createBot` is untouched, so live play and the goldens stay as they are.
- **Tests.** `tools/test/skill.test.ts` (33 tests): the rows, the cells and jobs (seat swap, level swap, the AI mirror's
  stream swap, AI rules only on bot seats), the verdict rules, the reducers (paired rate, Wilson floor, lead holder, winner
  evolved first), every new script's War Plan, the steady opener's research, determinism, and the slow twin's 3 s grid.

### Rebuilt from the design's text (the depth58 notes are not in the repo)

The design cites scratch policies and notes (`depth58`) that are not in the repo. I rebuilt them from 3.1 and section 4:

| Choice the design left open | What I chose | Why |
| --- | --- | --- |
| The steady opener's research | The first six picks of the Balanced research order, from 0:20, saving for a due pick before training | The first version never researched: it spent every coin on troops. Saving for the due pick fixed it; it now buys the Granary and all six picks. |
| Bank size | 400 gold | Between `save_counter`'s 300 and `plain_wave`'s 500; one Bronze wave of 4-5 troops. |
| The round robin's ten policies | The design names eight; I added `steady_two_turrets` and `steady_eco` | Both are levers the design discusses (turrets, economy) and both are plausible human lines. |
| How a lever is measured | The reference with the habit against the reference without, head to head, paired seeds, both seats | Section 4 asks "with against without"; head to head is the direct reading. |
| Cheapest answer | The cheapest unit scoring ≥ 0.55 against the nearest 8 foes; else the best score | 0.55 is just above neutral in the counter matrix. |
| The army lead (SK6, SK14) | A side leads when its army's card value is ≥ 1.25× and ≥ 100 gold above the other's for 5 s | The design does not define "lead"; the dead band and hold keep noise from counting as lead changes. |
| The new player (SK9b) | Starter loadout every age, 1 turret, no research, affordable troops only, half best answer and half random, 1.5-2.5 s between decisions | A matches 3-20 player: knows the counter idea, misses half the time, is slow. |
| SK14 | Partial: the two outcome links the timeline can measure (longer army lead wins; more value killed wins) | The Result-reason half needs change 2's reasons and change 6's classifier. |
| Intervals | Pair-level normal interval, widened to at least the Wilson interval over single games, clipped to 0-100 | The normal interval collapses to a point on a sweep (10 of 10 read [100, 100]). |

Rows that need something not yet built print as **stubs** (SKIP) with the reason: the SK4 Mint row (item 42), five SK3
levers (changes 8, 9, 11, 13 and item 28's Lead), SK12's plan families (change 4) and per-card rows (needs
`reports/balance.json` from `sim-cli balance --mode full`), and SK14's Result-reason half.

Verdicts: in **full** mode gated rows pass or fail on their band; triggers (SK4b, SK6b) and reports never fail. In
**smoke** mode a percentage row fails only when it is far from target (0% or 100% with the target between, or more than
15 points off); everything else is `info`. SK3's levers are reports until their change is built; the note says whether
the row would pass.

### Smoke board (live content, live AI)

`nice -n 19 npx tsx tools/sim-cli.ts skill --mode smoke --no-gate`: 1,580 matches in 132 s, 0 crashed.
Full output: `docs/reports/skill-board/phase1-smoke.md`. Smoke samples are 40 per row (4 per round-robin pair), so most
intervals are ±15 points: read it as a first look, not a verdict.

| Row | Today (smoke) | Target | First reading |
| --- | --- | --- | --- |
| SK1 two-rule / bank / counter vs plain | 100% / 80% / 75% | ≥ 85 / 70 / 70% | Decisions matter with the same cards. |
| SK2 best policy's mean; spread | `steady_ctrbank` 97%; 83 points | ≤ 85%; ≥ 50 | One line dominates (too strong a single answer). |
| SK3 levers (Short) | age window 0; horn +5; siege +7.5; cheapest answer −11; fall back +9 | +3 to +12, interval excludes 0 | All within noise at 40 matches. |
| SK4 two-rule vs greedy | 97.5% | ≥ 70% | Greed is punished. |
| SK4b steady vs greedy | 67.5% | ≥ 40% (trigger) | Not triggered. |
| SK5 winner evolved first (decisive pair) | 50% | ≥ 70% | **Smoke fail**: the race does not follow the fights. |
| SK5 tier VII mirror: evolve gap; first evolver wins | 0.8 s (p90 6.8 s); 52% | 5-15 s; 55-65% | The mirror evolves almost together. |
| SK6 lead changes; winner trailed | 4; 17.5% | ≥ 2; 10-30% | In band. |
| SK6b early damage; time left at 25-point lead | 0%; 60 s | ≥ 15%; ≥ 90 s (trigger) | Trigger fires: no base damage before Overdrive. |
| SK7 adjacent tiers | 1v0 55, 2v1 40, 3v2 90, 4v3 60, 5v4 70, 6v5 60, 7v6 60, 8v7 35, 9v8 60, 10v9 40 | 55-65% each | Uneven; tiers VIII and X do not beat their lower neighbour. |
| SK7 VII vs V; X vs VII | 64%; 40% | ≥ 65%; ≥ 60% | Tier X is not stronger than VII. |
| SK7 V → X | 78 points | ≥ 300 | The top of the ladder is flat (the Ranks P0 finding). |
| SK8 two-rule vs VII; vs X | 40%; 42.5% | ≤ 45%; ≤ 30% | Tier X is no harder than VII. |
| SK9 cheap spam vs tier 0; vs II (L1) | 67.5%; 57.5% | ≤ 40%; ≤ 25% | **Smoke fail**: the floor is missing (change 3's job). |
| SK9b new player vs 0-II (live AI) | 63% | 60-70% with the floor on | Already in band before the floor. |
| SK10 level edge | +1: 77.5%; +2: 87.5%; 183 points per level | reported | Levels are worth a lot. |
| SK11 X−V points ÷ one level | 0.43 | reported; ≥ 1.8 after phase C | Decisions are worth less than half a level. |
| SK12 held balls vs VII | long range 42.5%; shield 30% | ≤ 45% | In band. |
| SK13 slow twin, points lost | −3.8 | ≤ 10 | Attention does not cost the reference anything yet. |
| SK14 (partial) lead wins; value killed wins | 77.5%; 67.5% | ≥ 75% | Partly legible. |

### Full board

Running in the background (`--mode full`: 200 per guard row, 800 per detection row, 40 per round-robin pair, Short and
Standard). Results follow in the next push.

## Phase 2: change 3 steps 1-3, opponents that punish (interim)

### What was built

- **`src/ai/rules.ts`**: `createBotWithRules(profile, side, seed, content, rules)`, exported from `src/ai` beside
  `createBot`. Rules: `trace`, `floor` (= `floor-home`, `floor-counter`, `floor-turrets`), `last-stand`, `ab-counter`,
  `ab-no-forts`, `ab-no-punish`, `ab-no-craft`, `ab-no-turret2`, and for phase 3 `age-window`. Unknown names throw.
  A rule's random draws come from their own stream (`bot:<seed>:<side>:rules`), so a rule never reshuffles the brain's
  other draws. The `ab-*` rules work on a private copy of the tier row.
- **`src/ai/brain.ts`**: one marked block per rule, each guarded by `cfg.kit` (absent in the game).
- **`tools/punish.ts`**, `npx tsx tools/sim-cli.ts punish --mode smoke|full --parts trace,floor,stand,ab --ai-rules floor`:
  the trace cells, the floor guards, Last Stand play and the tier A/B, the live AI beside the rule in the same run.
- **`bait_switch`** proxy (the floor guard's script; it did not exist): cheapest-unit spam until the bot's army answers
  it, then the unit that beats the answer.
- The trace travels in `MatchSummary.homeTrace` (per bot seat: decisions by cause, and eligible "moments"), so it runs
  on the worker pool.

### Step 1: the trace found the cause (small run)

`punish --parts trace --trace 10` (10 matches per cell, Arena 1 at L1, Short War). Share of the threatened-gate
decisions (2+ enemy troops within 450 lu of the bot's gate, or a hit in the last 2 s) by the first reason the Home power
did not go out:

| Cell (live AI) | Action cap | Reloading | **Too little gold** | ROI bar | Mistake | Cast |
| --- | --- | --- | --- | --- | --- | --- |
| tier 0 vs new player | 19.6% | 36.1% | **37.2%** | 0.4% | 3.6% | 2.1% |
| tier 0 vs cheap spam | 21.8% | 35.3% | **34.3%** | 0.8% | 2.7% | 2.4% |
| tier I vs new player | 9.2% | 28.6% | **58.2%** | 0.8% | 0.9% | 1.1% |
| tier I vs cheap spam | 7.5% | 31.0% | **57.6%** | 0.6% | 1.3% | 0.9% |
| tier II vs new player | 2.1% | 44.5% | **48.5%** | 1.4% | 0.9% | 1.5% |
| tier II vs cheap spam | 3.4% | 29.9% | **61.0%** | 1.3% | 0.6% | 1.3% |

The cause is **gold**: at a camped gate the bot holds about 45-60 gold against a Home cost of 125, because it spends every
coin on troops. The ROI bar almost never decides it. So, as the design prescribes for this cause, `floor-home` keeps the
Home cost back from the trains while the gate is threatened and the slot is 75% or more reloaded (tiers 0-VI), and casts
a loaded, affordable Home power on auto-aim. With it, "too little gold" falls to 5-13%, and the eligible moments (runs of
decisions with the power loaded, affordable and a target) that end in a cast rise from 50-62% to 78-100% (n = 20-44
moments per cell, small). Full-size numbers follow.

### Decisions in phase 2

| Choice the design left open | What I chose | Why |
| --- | --- | --- |
| "Eligible moments" for the ≥ 80% cast row | A run of consecutive decisions with the Home power loaded, affordable and a target, at most 5 s apart; success if it ends in a cast | The tier's own mistakes (45% at tier 0) replace single decisions; the next decision casts. Per decision is also reported. |
| The gold fix's window | From 75% reloaded (the existing `homeReserve` threshold) while the gate is threatened | Trains wait at most until the power is ready; the same threshold the V+ gold ledger uses. |
| "Lone unit" | No own troop on the lane or queued; then a train needs gold for two of the card | Two queued at once walk together. |
| Last Stand: "keeps 1-2 cheap troops pressing" | Not built | The stance is army-wide; holding at the farthest flag (800 lu, the sim's limit) pulls every troop out of the 450 lu band. |
| Last Stand: "can take the base under 10% before the stand lands" | Charge when the enemy base is at 15% or less | The stand fires by itself at 10%; at 15% the press forces it. |
| `maxTurrets` interpolation | Not built | It is 4 from tier I to X, so it cannot move an integer tier (the design says the same). |

## Commands run (phase 1)

| Command | Result |
| --- | --- |
| `npm ci` | ok |
| `npm run typecheck` / `npx tsc --noEmit -p .` | 0 errors |
| `npx eslint tools/` | 0 problems |
| `npx vitest run tools/test/{skill,cli,proxies,metrics,runner,driver,rating,patch}.test.ts` | 155 passed |
| `npx tsx tools/sim-cli.ts skill --mode smoke --rows SK1,SK4,SK13 --detect 10 --matches 10` | 50 matches, 5 s |
| `nice -n 19 npx tsx tools/sim-cli.ts skill --mode smoke --no-gate` | 1,580 matches, 132 s, table above |

## Not done yet

- Phase 2 (change 3, steps 1-3: the AI trace, the floor, playing around Last Stand, the tier A/B).
- Phase 3 (change 1 as a patch in three formats with its age-window AI term).

## Questions for the owner or reviewer

- SK13 reads −3.8 points at smoke: deciding every 3 s does not hurt the reference yet. If the full board agrees, the game
  rewards attention less than the design assumes; that is a finding for changes 2 and 7, not a tool fault.
