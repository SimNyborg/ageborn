# Item 58: the lead's decisions on the skill board's six findings

Decisions on the six design findings of item 58 phase A (cloud builder DEPTH-BOARD, branch `depth-board` at
548b30b; its report is `docs/reports/cloud-depth-board.md` and the tables are in `docs/reports/skill-board/`).
The design is `docs/design-history/item58-strategic-depth.md`, sections 3.3 (changes 2 and 3), 4 and 6. The lead
(SIG-LEAD) wrote this on 2026-12-25, as a read of the board's numbers and the sim's rules. No new run was needed:
each call below rests on a measured table or on a rule in the code, cited where it is used. Live behaviour does not
change: every rule here stays behind `createBotWithRules` until its change ships, and drops 1 and 2 are untouched.

Each finding gets a verdict (the row is wrong, the design is wrong, or both) and what changes.

## 1. The AI floor cannot pass SK9 and SK9b together

**Numbers** (`phase2-floor-board.md`; Arena 1, L1, 200 matches a cell):

| Floor | Cheap spam vs 0 / II | New player vs 0-II |
|---|---|---|
| Live | 73.0% / 62.0% | 64.3% |
| The whole floor | 33.0% / 34.0% | 47.3% |
| Home defence only | 59.5% / 52.5% | 65.8% |

**Verdict: the design foresaw it; one threshold is wrong.** Section 3.3 already names the fallback if SK9b fails:
phase the floor in by arena, with Home defence from match 3 and the counter floor from Arena 2. The board measures that
fallback at 65.8% for the new player, inside the band. What it leaves open is SK9 in Arena 1. There the target
(spam ≤ 40% / ≤ 25%) was written before any floor existed: today's 87% against tier II was its only number.

**Change:**
- **Adopt the phase-in.** Home defence for tiers 0-VI from match 3; the counter floor for tiers 0-II from Arena 2.
- **SK9b** is gated in Arena 1 with Home defence on: 60-70% (passes at 65.8%).
- **SK9 in Arena 1 becomes a relative row.** Cheap spam must win at least 5 points less than the new player against
  the same tiers: reading has to beat tapping the cheapest card. That is the lesson section 3.3 asks for ("read and
  answer"). Today spam reads 56-60% against tiers 0-II (the two runs) against the new player's 65.8%: a pass by 6-10
  points.
- **SK9 in Arena 2** keeps its absolute form, with the counter floor on: spam ≤ 40% against tier 0 and against tier II.
  The 25% against tier II is dropped: the whole floor reaches 34%, and no measured lever goes lower without hurting
  the new player.

## 2. `bait_switch` gains +24.7 points against a +5 limit

**Numbers** (`phase2-floor-ablation.md`, wins against tiers 0 / I / II, 200 a cell):

| Arm | Cheap spam | `bait_switch` | Guard as built (switch − spam) |
|---|---|---|---|
| Live | 67.0 / 62.5 / 57.0 | 70.5 / 64.5 / 61.5 | +3.3 |
| Home defence only | 66.5 / 59.5 / 54.0 | 74.0 / 66.5 / 64.0 | +8.2 |
| Counter floor only | 44.0 / 37.5 / 41.5 | 74.5 / 60.0 / 52.0 | +21.2 |
| The whole floor | 41.5 / 40.5 / 34.5 | 75.5 / 58.5 / 56.5 | +24.7 |

**Verdict: the row is wrong.** The guard compares the switch with plain spam, so it grows when spam gets answered,
which is the floor doing its job. The switch itself did not get stronger:
- The whole floor gives it a 63.5% mean against 65.5% live (−2.0).
- Home defence alone gives 68.2% (+2.7).

Reading the bot's answer and switching is the skill the item wants, not a hole. Section 3.3's risk was a floor that
creates a new exploit, so that is what the guard must measure.

**Change:**
- The guard becomes the switch against the floor bots minus the switch against live bots, same seeds: ≤ +5 points.
  It passes for the whole floor (−2.0) and for Home defence alone (+2.7).
- The plain spam stays SK9's business.
- No delayed-answer rule is needed. With the phase-in (finding 1), the counter floor that a switch reads only exists
  from Arena 2.

## 3. Last Stand play falls far short of the −40% target

**Numbers** (`phase2-punish-full.md`, 200 a tier): troops lost to the enemy's Last Stand change by −3% (tier III), 0%
(V) and −12% (VII). The variant that starts the hold at 4 troops: −8%, −2%, −13%. Win rate 49-50% throughout.

**Verdict: the design is wrong for today's verbs.** The sim allows a Hold flag only at own-side p 320-800
(`economy.holdFlag`, clamped in `src/sim/commands.ts`). The lane is 2,000 lu, and Last Stand's band reaches 450 lu out
from the enemy gate (`economy.lastStand.radius`), so it starts at p 1,550. "Hold just outside the band" is therefore
no stance at all, for a bot or for a player. The nearest one, a hold at 800, is a retreat of 750 lu past mid-lane.
The −40% target, and the "keep 1-2 cheap troops pressing" part, assume a per-unit or forward-hold verb that does not
exist (the stance is army-wide).

**Change:**
- **Drop the −40% target from phase A.** The `last-stand` rule stays built and off (it costs nothing and gains little).
- The target comes back with a verb that can keep troops out of the band: item 28's lead order, or a rule in change 2's
  horn work such as "troops on Charge stop at an armed enemy band's edge". That needs its own design and go/no-go,
  because it changes what every player's army does.
- **Not chosen:** extending the Hold flag to p 1,550. It would let a held ball camp at the enemy's gate, exactly the
  held-ball exploits that A18.17.14's G5 and G7 rows watch.

## 4. Tier VIII's second base turret costs 6.6 points

**Numbers** (`phase2-punish-full.md`, 800 a cell): tier VIII against tier VIII without its second base turret wins
43.4% [40.0, 46.8]. The live ladder has 8v7 at 45.6%: tier VIII is weaker than tier VII.

**Verdict: the design is wrong** (the tier row, not the measurement). The interval excludes 50% at release size. The
cause is plain in the rules: the second mount and turret cost gold that tier VIII would otherwise spend on its army,
and a second base turret only fires once the fight is at its gate.

**Change:**
- In step 4a (phase B), tier VIII drops the second base turret: one number in `src/ai/tiers.ts`, confirmed by step 4a's
  own A/B (8v7 should rise by about the 6.6 points).
- Turret prices stay as they are: they are content that every player pays, and the finding is about the bot's choice.
- Tier VIII then needs a real source of strength, the reads of phase C (step 4b), as section 3.3 already plans. The
  even-tier switches of tiers II, IV and VI measured +0 (48.4-50.0%). They stay, since they cost nothing measurable,
  and step 4a spreads counter depth instead (the A/B's one working lever: tier II 56.5%).

## 5. SK13 runs backwards

**Numbers** (`phase1-full.md`, 800): the reference script deciding every 3 s beats its 0.5 s twin by 5.7 points (55.7%).

**Verdict: the row is wrong (its method).** SK13 is meant to price attention. The reference script is not
frequency-neutral: its counter-pick re-scores the lane on every look, so the fast twin changes its mix more often, and
its bank releases on the first decision after it fills. A faster decider therefore plays a different and worse plan,
not the same plan faster. The reading still says one true thing: today's game has no verb that pays for attention,
which is the item's own complaint and consistent with SK3 (finding 6).

**Change:** SK13 plays a hysteresis version of the reference (a chosen card stays chosen until trained, the counter
pick changes only when the largest enemy group changes, the bank releases at the same gold however often it looks),
and the gate becomes two-sided, |fast − slow| ≤ 10 points. Each new verb or timing rule (changes 8 and 11, item 28)
still runs its own fast-against-slow row, as section 4 says. Nothing blocks phase A on this row.

## 6. No SK3 lever reaches +3

**Numbers** (`phase1-full.md`, 800 a lever, Short / Standard): age window −3.4 / +1.9 (with change 1: +1.7 / +2.1,
Full +4.9); horn aware +1.6 / −2.9; Siege aware +1.2 / +0.7; cheapest answer −1.8 / −4.1; fall back −2.4 / −9.8.

**Verdict: mostly the timing, partly the scripts, and one row cannot work.** SK3's target is a phase C target ("at
least three levers ≥ +3 after phase C"). Most levers belong to changes that are not built yet: age window to change 1,
cheapest answer to change 4, power read to 8, muster to 9, single value to 11. A failing SK3 today confirms the item's
diagnosis (lane skills pooled −15 points in section 1); it is not a finding against phase A.
- **Horn aware** holds at the 800 lu flag, the same limit as finding 3. It measures a retreat, so the row is excluded
  until the verb in finding 3 exists.
- **Fall back** at −9.8 in Standard is a script fault: it falls back whenever outvalued 1.3 to 1 near home, also when
  its own turrets would win the fight. The script should count its turrets' value on its side before it falls back.
- **Siege aware** stays reported, and section 3.3's rule holds: the "get past the middle" advice and the Charge glow ship
  only at ≥ +5. Today they do not ship.

**Change:** SK3 is reported, not gated, until phase C. Horn aware leaves the lever list until finding 3's verb exists;
the fall-back script counts own turrets; cheapest answer is measured after change 4, and age window with change 1 when
it merges (its merge still waits on SK8, as the board found).

## What this means for phase A's go/no-go

- **Pass** with the changes above: Home casts at 88-98% of eligible moments (≥ 80%); SK9b in Arena 1 at 65.8%; the
  relative spam row by 6-10 points; the corrected bait guard at −2.0 (+2.7 with Home defence alone); SK1, SK4, SK6 and
  SK12 as measured.
- **Open, and phases B and C's work:** SK2 (one line dominates), SK5's mirror gap, change 1's merge on SK8, SK8 against
  tier X and SK7's flat top.

The lead's call: **go for phase B**, once the board carries the phase-in floor, the relative SK9 row, the corrected bait
guard and the SK13 script fix (tools only, about half a day). Last Stand play and the horn lever wait for a verb.

## Kort resumé til ejeren

Skill-tavlen fandt seks ting, og ingen af dem stopper næste fase. To af målingerne var skæve og bliver rettet: det
"snydetrick", hvor man skifter troppetype, er ikke blevet stærkere; det så sådan ud, fordi den simple spam-taktik nu
taber, og den test, der skulle måle opmærksomhed, belønnede et script, der ombestemte sig for ofte. I den første arena
hjælper botten nu sin port med sin Home-kraft, mens den skarpe modsvar-regel først kommer i arena 2, så nye spillere
stadig vinder cirka to ud af tre kampe, og det stadig betaler sig bedre at læse kampen end at trykke på det billigste
kort. Målet om at bots skal undgå fjendens Last Stand kan ikke nås i dag, fordi hverken du eller botten kan holde
tropperne lige uden for zonen; det venter på en ny ordre, fx at kunne lede en enkelt trop. Bot-niveau VIII taber faktisk på
at købe et ekstra tårn, så det tårn fjernes fra dens plan i næste fase. Ingen af ændringerne
rører det spil, du spiller nu.
