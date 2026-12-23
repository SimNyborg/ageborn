# Track F1-AI report: six bot issues and the held balls (PLAN 10.3)

Branch `f1-ai` in `S/wt-sig-ai` (from `main-ipy06f` 2d0da75, the F1 plan; `sig-ai` e20ef4d with SIG-AI job 4 merged
in 3a79f31). Brief: `docs/signatures/PLAN.md` 10.3 "F1-AI", with the lead's decisions 2, 4 and 5 (10.1). Scratch:
`S/sig-ai/f1/`; every batch through `S/bin/heavy.sh SIGAI`. Not pushed (the orchestrator's instruction).

## Status

- 2026-12-23 ~18:55 UTC: **done** (code a7d5a0a, report 509bdf3). Items 1-2 are live fixes (the live regression re-recorded on
  purpose, `docs/decisions.md`); items 3-7 act on drop-1 facts only; item 8's batch before and after is below.

## Commits

| Commit | What |
|---|---|
| 3a79f31 | merge of `sig-ai` (SIG-AI job 4) into `f1-ai` |
| 96c63b6 | items 1-2 (live): a mistaken stance starts the dwell; the Hold flag's margin and 4 s reversal lock; the live regression re-recorded |
| cca6058 | items 3-7 (drop facts only): raids, Cover first in any burst, Cover's answers, chargers together, the testudo read |
| a7c74c1 | no over-commit into a read held ball (item 1's cost, below); Cover's answers only while Cover stands, halved per answer out; the live regression re-recorded again |
| a7d5a0a | Cover's answers also halve per answer among the bot's last four trains |
| 509bdf3 | this report and the decisions entry |

## Item 1: the over-commit flicker (live fix, `brain.ts`)

Review 9: about 600 of the ~750 over-commit mistakes at tier VII were reversed 3.0-3.9 s later, because the mistake
branch returned before the stance tick was set, so the 8 s stance dwell never started. **Fix**: a mistaken stance sets
the stance tick (and a mistaken train notes its pair), as the brief says.

That makes the over-commit a real mistake: a Charge of 8 s or more where it used to be undone in 3-4 s. Into a held
ball it cost the bot about 10 points in Standard War (the live smoke with items 1-2 only, tier VII, seeds 1+ and 101+,
n = 200 a row, Short / Standard War):

| Row | Job 4 | Items 1-2 | Items 1-2, no over-commit into a read ball |
|---|---|---|---|
| `shield_ball` | 37.8% / 38.5% | 40.3% / 48.0% | **33.5% / 43.0%** |
| `flag_ball` | 29.0% / 8.5% | 32.0% / 19.5% | **20.0% / 6.0%** |
| `longrange_ball` | 35.5% / 45.0% | 28.0% / 44.5% | **35.5% / 42.5%** |

Each fix alone (seeds 1+, n = 100): the dwell alone 34 / 46, 31 / 12, 25 / 43; the flag rule alone 34 / 32, 33 / 10,
31 / 40 (the same rows). So the bot makes **no over-commit while it reads a held ball** (a held line at VI+, a
long-range or a shield ball at V+): an impatient charge stays everywhere else, and against a ball the bot already
chose to bank, train and wave at parity. The live regression keeps this.

## Item 2: the hunting Hold flag (live fix, `brain.ts` `flagSpot`)

Review 9: 3.6 flag reversals within 3 s a match at VII (e.g. 400 → 720 → 320 in 1.7 s): `flagSpot` switched between
"defend" and "the army's centre" with no hysteresis. **Fix**: once the flag defends because the enemy front is in the
bot's half, it goes back to the army's centre only when that front is 100 lu past mid-lane (`FLAG_MODE_MARGIN`); and no
flag move (a flag command, or a stance change to Hold that places the flag) goes the opposite way of the bot's last
one within 4 s (`FLAG_REVERSE_TICKS`).

## The live regression and the live smoke

**The live regression** (`src/ai/test/signatures.live.test.ts`) is re-recorded on purpose, and its header says why:
14 of its 18 matches move (every match where a tier V+ bot holds; `short pip I vs kettle III`, `w1.stone echo 0 vs
echo II` and fuzz cases 0 and 2 keep their results). Four winners change, each towards the higher tier or between
equal tiers: `short rook VIII vs tempest VIII` and fuzz case 5 (equal tiers), `w2.stone tempest IX vs ledger VI` (now
tier IX) and `standard rook IX vs warden X` (now tier X, 84 s sooner than the old Final Bell result). Items 3-7 move
none of them (drop facts only).

**The full live B12 smoke** (`sim-cli exploits`, every proxy, Short and Standard War, n = 100, the A18.12, A2.9.12 and
lane rows; 8,040 matches, seeds 1+) on a7c74c1 against job 4's (f760769; `S/sig-ai/f1/logs/b12_cmp_after2.txt`; the
last commit changes drop play only): no new failing row. The rows that fail are the live content's own, as in jobs 2-4
(the five turtles at 0%, the bait gain +0.0, `no_power` 42% in Standard, `no_research` 51% in Short,
`few_then_evolve` 11% against tier IV). 67 of 149 lines keep their number; the rest move by a few points (the bot
holds and moves its flag differently), all inside their targets. The held balls, Short / Standard War:

| Row | Job 4, seeds 1+ | F1-AI, seeds 1+ | F1-AI, seeds 101+ |
|---|---|---|---|
| `shield_ball` | 35.0% / 37.0% | 27.0% / **45.0%** | 40.0% / 41.0% |
| `flag_ball` | 29.0% / 9.0% | 20.0% / 8.0% | 20.0% / 4.0% |
| `longrange_ball` | 32.0% / 43.0% | 37.0% / 40.0% | 34.0% / 45.0% |

At release size (n = 400, seeds 1+) on the final code `shield_ball` gives **31.3% [26.9, 36.0] in Short War and 39.0%
[34.3, 43.9] in Standard War**, both intervals under the 45% gate (job 4: 36.4% / 37.8%), so its 45.0% on seeds 1+ at
n = 100 is the edge of that run's noise.

The live tier ordering is unchanged: the `tierOrder.*` files and `tiers.test.ts` pass.

## Item 3: Kettle's raider spam (drop facts, `signatures.ts` `sigStyleBonus`, `brain.ts`)

Review 9: raiders were 38-71% of Kettle's trains per age whatever the enemy fielded, and Kettle lost (38% → 8% against
Moss at X). **Fix**: the raider style and the raid bonus (+3,000) apply only while the raid is open (`raidOpen`: two or
more enemy ground troops and none melee, no built fort, or a held line with no melee troop) and while neither of the
bot's last two trains was a raider: about one raider in three trains.

## Item 4: Cover before shooters (drop facts, `signatures.ts` `coverBurst`)

Review 9: the rule acted only in a banked wave, so it had no effect (26.6% Cover first with it, 26.4% without, tier
III). **Fix**: it applies to any burst of two or more trains: the bot can pay for its cheapest Cover card and its
cheapest shooter now, so it trains both in a row, while no own Cover troop is out in its half or queued.

## Item 5: an answer to Cover (drop facts, `signatures.ts` `coverAnswers`)

Review 9: the defender's share of a Cover card's named counters did not move after a Cover troop showed (VII 29.3% →
28.9%), against 5-10% → 25-41% for chargers. **Fix** (tier III+, like the raid bonus): while enemy Cover troops stand on
the lane, their cards' named counters (`signature.counters`) and any card whose first attack splashes, arcs or
shatters score up to 4,000 more, halved for each own answer out, queued or among the bot's last four trains (the role
term's way). Built first as always on once a Cover card was scouted, it made the Flailman, the Footman's named
counter, the top card of 68 of Echo's 170 age segments at VII (19 before): a one-card stream, the tell job 4 removed
from the shield answer. Halved per answer alive: 41; per answer among the last trains too: 34.

## Item 6: chargers released together (drop facts, `signatures.ts` `chargerComing`)

Decision 5: the Wedge read 0.0 in G6, its chargers never charged as one. **Fix** (tier V+, within the form-up bound of
8 s): the bot waits at the Hold flag while one charger stands there and another is on its way (behind the flag on the
lane, or in the queue), so both charge as one. Before, "the Wedge forms only while charging, so chargers never wait for
it".

G6's Wedge rows (`sim-cli formations --signatures 1 --formations wedge --pairs 100 --no-breakers`, tier V, the drop's
content): Tuskback 0.0 [-1.4, 1.4] → **+2.3 [0.3, 4.2]** (PASS, +2 to +8); War Chariot +0.5 → -0.5 (the forced row;
the bots' row is not exercised); Destrier Knight -0.5 → -1.5 [-3.7, 0.7]; mean 0.0 → 0.3. The bots now give the Wedge a
value where Stone fields two Tuskbacks; Bronze and Medieval still do not. The Wedge's own levers (`behindBp` 5,000 →
10,000, `extraKnockbackLu` 20 → 30, decision 5) are F1-TUNE's.

## Item 7: the held balls (decision 4)

**The ablation** (`sim-cli ablation --signatures 1 --proxy <p> --format <f> --matches 100`, on 3a79f31: the drop's
content, tier VII, paired seeds; reports in `S/sig-ai/f1/ablation/before/`). The drop's gain over the live content's
rules, and the entries that move it beyond their noise:

| Ball, format | Drop | Live rules | Gain | Reverted: share of the gain | Links off | AI's drop rules off |
|---|---|---|---|---|---|---|
| `flag_ball`, Short | 45.0% | 29.0% | +16.0 [3.3, 28.7] | **Hoplite 23.0% (138%)** | 45.0% | 47.0% |
| `flag_ball`, Standard | 13.0% | 9.0% | +4.0 [-4.3, 12.3] | none beyond noise | 16.0% | 12.0% |
| `shield_ball`, Short | 53.0% | 31.0% | +22.0 [9.7, 34.3] | Hoplite 42.0% (50%); War Chariot 67.0% (-64%) | 54.0% | 55.0% |
| `shield_ball`, Standard | 46.0% | 31.0% | +15.0 [0.7, 29.3] | Hoplite 38.0% (53%); Bonker 57.0% (-73%) | 45.0% | 54.0% |
| `longrange_ball`, Short | 43.0% | 32.0% | +11.0 [-2.0, 24.0] | War Chariot 37.0% (55%) | 43.0% | 46.0% |
| `longrange_ball`, Standard | 54.5% | 43.0% | +11.5 [-1.8, 24.8] | Hoplite 44.0% (91%), Footman 45.0% (83%), War Chariot 47.0% (65%) | 58.0% | 47.0% |

(n = 100 an entry, so a single entry's difference needs about ±10 points to stand out; the shares need not sum to 1.)

Reading: **the drop's Hoplite carries the held balls' gain** (its drop rules: the shove every third swing, 19 damage
from 23, no first-hit bonus). With it reverted the flag ball loses its whole Short gain and the shield ball half of
both. The formation links add nothing (links off within ±4), and the AI's drop-1 rules neither cause nor hide the
gain (within their noise, both ways). That is the data side: F1-TUNE's levers on the Hoplite's shove.

**The answers do not miss a shield ball on drop content.** On drop content GATES' `shield_ball` proxy is not a shield
ball in Stone and Bronze: `hasShieldWall` (`tools/proxies.ts`) reads only the live `resist`, which drop 1 replaces
with Cover on the Hide Shield, the Shield Bearer and the Footman, so the drop plan keeps the baseline Bonker and Hoplite
in front there (the Footman, with Cover, only in Medieval). Against it the bot reads a shield ball in 19% of its
decisions on drop content against 47% on live (Short War, Echo VII, 20 matches); against the ordinary holders,
whose fronts are the same cards on both contents, it reads about as often on both (26-30% live, 25-28% drop). For GATES:
the proxy's drop plan wants `abilities.kind === 'cover'` too, if the row is meant to stay a shield ball there.

**The read widened** as decision 2 asks: the shield-ball read counts the Legion's testudo as a shield troop
(`UnitCard.shieldWall`). Cover was already counted (job 3).

**On drop content after F1-AI** (the drop-1 checks of SIG-AI job 3 on the F1 base 2d0da75's matrix; before is
3a79f31, after a7d5a0a; tier VII, Short / Standard War, n = 100, seeds 1+):

| Row | Before | After | Gate |
|---|---|---|---|
| `cover_ball` | 44% / 47% | **41% / 40%** | ≤ 45% |
| `cover_ball`: matches at the Final Bell (the Balanced script: 0%) | 3% / 0% | 3% / 3% | ≤ 0% + 2 |
| `legion_screen` | 51% / 54% | **41% / 41%** | ≤ 45% |
| `flag_ball` (a live B12 row, here on drop content) | 45% / 13% | 41% / 13% | ≤ 45% |
| `shield_ball` (likewise) | 53% / 46% | 55.5% / 48% | ≤ 45% |
| `longrange_ball` (likewise) | 43% / 54.5% | **30% / 40%** | ≤ 45% |
| `raider_rush` | 1% / 1% | 1% / 0% | ≤ 25% |
| `mono_momentum` | 0% / 0% | 0% / 0% | ≤ 35% |
| `mono_legion` | 17% / 15% | 14% / 18% | ≤ 35% |

The cover ball and the Legion screen now pass their gates (the testudo read, and no over-commit into a ball the bot
reads); the long-range ball's drop row is under its live row. The cover ball's Final Bell share stays 1 match over
its +2 slack in both formats (3%). What stays over: the drop's `shield_ball` (its drop plan has the Bonker and the
Hoplite in front in Stone and Bronze, above) and the flag ball's Short row (41% against 20% live): the Hoplite's
shove, F1-TUNE's. Fuzz 200: 24,493 commands, 0 rejected, 0 over the cap (before 25,789); tier ordering X vs I 100-0,
VII vs III 93-7 (before 100-0, 95-5); `value.legion` 55% with draws half (49 wins, 12 draws; band 50-62%; before
54%).

## Item 8: review 9's bot batch, before and after

`tools/review-drop1/bots/` from `origin/review-drop1` (2fa1d7a), copied into scratch trees of 3a79f31 (before) and
a7d5a0a (after): `batch.sh` (Short War and the three one-age formats, Echo-Echo, Kettle-Moss, Ledger-Rook and
Boomsworth-Tempest, tiers III, VII and X, 40 seeds; the Legion set; the War Cry set) and `control.sh` (the AI's
signature rules off); `analyse.py` and `detail.py` as review 9 ran them. Outputs in `S/sig-ai/f1/bots/{before,final}`,
analyses in `S/sig-ai/f1/logs/an_*`.

The before run reproduces review 9's numbers (649 stance takebacks within 5 s after a mistake and 581 flag
reversals within 3 s at VII, against their "about 600 of 750" and "3.6 a match"). Short War, Echo-Echo, Kettle-Moss,
Ledger-Rook and Boomsworth-Tempest, 40 seeds both ways (160 matches a tier):

| Review 9's finding (its fix item) | Measure | Tier | Before | After |
|---|---|---|---|---|
| Over-commit flicker (1) | stance changes within 5 s of the last, after a mistake (`detail.py`) | VII / X | 673 / 844 | **0 / 0** (Siege's own 25 / 43 remain) |
| | stance A-B-A within 20 s, a match | VII / X | 8.64 / 9.46 | 6.38 / 7.39 |
| The Hold flag hunts (2) | flag reversals within 3 s (`detail.py`) | VII / X | 581 / 722 | **0 / 0** |
| | flag moves a side | VII | 8.8 | 6.8 |
| Kettle's raider spam (3) | raider trains (all Generals; Kettle's are nearly all) | III / VII / X | 1,286 / 1,069 / 1,090 | **394 / 362 / 318** |
| | Kettle's wins against Moss | III / VII / X | 30% / 25% / 8% | 20% / 28% / 28% |
| Cover first has no effect (4) | bursts with a shooter and a Cover card in the tray: Cover first | III / VII / X | 26.6% / 25.4% / 29.5% | **61.4% / 43.3% / 50.2%** |
| Cover walls get no answer (5) | share of the Cover card's named counters in the trains 10 s after a Cover troop shows (before it shows) | VII / X | 29.4% (29.0%) / 29.5% (30.0%) | **35.7% (24.6%) / 38.0% (29.5%)** |
| (for scale) charger answers, the same measure | | VII | 31.2% (5.9%) | 35.2% (5.9%) |
| Charges fizzle | charges landed | VII / X | 53.2% / 46.7% | 64.0% / 53.8% |
| Formations (6) | formed a side: Shield Wall, Phalanx, Pack, Wedge | VII | 12.06, 7.80, 3.62, 0.56 | 11.26, 6.09, 3.09, 0.60 |
| One-card spam (a nit, older than drop 1) | age segments (8+ trains) where one card is over half | III / VII / X | 53.6% / 59.4% / 67.2% | 53.6% / 64.6% / 68.0% |

- **The control** (the same matches with the AI's signature rules off, so only items 1-2 act): stance changes within
  5 s 633 → 24 and flag reversals within 3 s 347 → 0 at VII; its one-card spam stays (63.4% → 62.3%).
- **The one-age formats** (`w1.stone`, `w1.bronze`, `w1.medieval`, VII): flag reversals 226, 344 and 177 → 0; stance
  changes within 5 s 579, 685 and 374 → 31, 20 and 29; Cover first 16.8%, 54.6% and 9.1% → 39.7%, 62.5% and 49.1%;
  raider trains 602, 608 and 921 → 260, 131 and 356.
- **One-card spam rises by 5 points at VII** (in the one-age formats by 6-12), from the drop rules, not the live
  fixes (the control's stays): Kettle's raiders gave way to his Infantry (his persona is "Infantry spam": the
  Hoplite now tops 35 of his 40 Bronze segments, from 5), Moss's Cover-first puts the Footman and the Hide Shield in
  front of every burst, and Echo answers the Footman's Cover with the Flailman (34 of its Medieval segments at VII,
  19 before; 68 with the always-on first version).
- **The Legion set** (the Legion forced into Kettle's and Rook's Bronze plans, VII, `w1.bronze`): the answer to a
  legionary within 10 s 19.0% → 53.3%; its named counters' share of the trains after it shows 11.4% → 40.9% (3.0%
  before it shows).
- **The War Cry set** (VII against V): a cry within 4 s after a Hold → Charge release with a crier alive 30.2% → 35.0%
  (Short War, 63 → 40 releases) and 27.3% → 17.1% (Medieval window, 55 → 35 releases): the bots hold less often
  now, and the samples are small.

## Checks

- **Unit tests** (`src/ai`, 23 files, 282 tests, all pass). New: the stance dwell after a mistaken over-commit, the
  flag's margin and its 4 s reversal lock (`brain.test.ts`); no over-commit into a read ball (`balls.test.ts`); the
  testudo as a shield troop (`balls.test.ts`); the raider style and raid bonus gated and capped
  (`signatures.generals.test.ts`, `signatures.answering.test.ts`); Cover first in any burst, and a second charger
  waited for (`signatures.building.test.ts`); Cover's answers, transient and halved (`signatures.answering.test.ts`).
  The live tier-ordering files (`tierOrder.*`, `tiers.test.ts`) and the drop-1 match tests pass.
- **The live regression** re-recorded (above); `src/sim/test/golden.test.ts` (goldens 01-17 byte-identical) and
  `src/content/test/signatures.test.ts` pass: no sim or content file is touched.
- **`tsc`** on both projects and **`eslint src/ai`**: clean on a7d5a0a.
- Determinism: integer maths and the bot's seeded RNG only (no new draw); every new rule reads the book's drop facts
  (`sig.raider`, `sig.cover`, `sig.momentum`, the testudo ability, `signature.counters`, `links.wedge`) or the
  observation, never a card id. Items 3-7 leave the live regression's hashes as they are.

## Open

- **The held balls' drop gain is the Hoplite's** (decision 4, above): the flag ball's Short row on drop content (41%,
  live 20%) and the drop's `shield_ball` rows (55.5% / 48%) wait for F1-TUNE's levers on the Hoplite's shove.
- **GATES' `shield_ball` proxy on drop content** fields no shield troop in Stone and Bronze (`hasShieldWall` reads only
  `resist`): told here, not changed (GATES' file).
- **The Wedge**: the bots give it a value with the Stone Tuskback (+2.3) but not yet with the War Chariot or the
  Destrier Knight; its levers are F1-TUNE's (decision 5).
- **One-card spam** is 5 points higher at VII (the personas, above); review 9 called it a nit older than drop 1.
- **The cover ball's Final Bell share** is 3% in both formats against its 0% + 2 slack (1 match over).
- **REVIEW job 8's S2-2** (the held-ball answers at tier X) is not in this brief.
