# Track AI-2 report: the bots' drop-2 rules (milestone A2)

Branch `d2-ai`, from `main-ipy06f` 0fae5b3 (M0 included: `src/contracts/content.ts` has `AttackDef.focus`). Brief:
`docs/signatures/PLAN-2.md` 6.6.

## Status (newest first)

- 2026-12-22, final: done. Measured on the real drop-2 content (`d2-content` b070217) with the real sims
  (`d2-sim-a` fa83ec3, `d2-sim-b` c3b295b) and GATES' proxies (`d2-gates` 3d2f9f0) in a scratch merge: the book
  reads every drop-2 fact from the real overlay, and the drop-2 rules move GATES' drop-2 exploit rows only within
  noise. The failing rows fail the same way on drop 1 or come from the drop-2 content, not from these rules (see
  "Measured on the real drop 2"). `main-ipy06f` 603ac8c merged.
- 2026-12-22 ~21:40 UTC: the rules are built and unit-tested on a fake drop-2 content (`src/ai/test/sig2Helpers.ts`)
  and measured on the real Tunnel sim in a scratch merge of `d2-sim-b` 8712d26 and `d2-gates` a097b27 (the overlay,
  C2, is not out yet). The live regression and drop 1's AI tests are unchanged. Next: the real overlay and the merged
  K1/K2 once they are in `main-ipy06f`.

## What was built

| Commit | What |
|---|---|
| 1e5f54e | Book facts, tier columns, the rules (first cut) |
| 901b1a7 | Unit tests on a fake drop-2 content |
| ece7894 | The gate guard timed to the surfacing, Momentum on the fake Cuirassier and Steam Golem, the report draft |
| (final) | The real drop-2 measurements in this report |

### The book (`book.ts`), drop-2 facts read from content fields, never card ids

- `SigCard` gains `burn` (an attack's `onHit` applies `burn`), `focus` (`AttackDef.focus`), `backstep`,
  `tunnel { surface }`, `overrun`, `rampage` (the abilities), `marker` (an attack applies a status in
  `economy.spotting.marks`) and `spotter` (a first attack with a `minRange`, on content with Spotting).
  `sigCard(u, spotMarks)` takes the content's marks (default none).
- `UnitCard.healer` (the `heal` ability), `CardBook.spotting` (`economy.spotting.extraLu`, or null).
- `SeenUnit.burrowed` (optional; from `Observation.units[].burrowed`).
- Live and drop-1 content carry none of these: every new flag is false, `tunnel` null and `spotting` null there
  (tested, `signatures2.rules.test.ts`). The drop-1 `line` role is absent and so are `links.firingLine` and
  `links.square`.

### The tier columns (`tiers.ts`)

- `sig2Answers` (III+, as drop 1's Cover first): the tunneler as a base threat for the turrets, the gate turret, Burn
  against healers.
- `sig2Plans` (V+, as drop 1's formations): the gate guard, Tunnel use, the Spotting marker, the Firing Line, the
  Square.

### The rules (`signatures2.ts`, hooks in `brain.ts`)

1. **An enemy tunnel trail (III+).** Every burrowed enemy counts at its card value in the pressure the base's own
   defence reads (turrets and mounts, beside drop 1's unblocked raiders), wherever it is: its trip ends at the gate.
   Not as urgency (drop 1 measured that raider urgency made the bot spend everything at once).
2. **A gate turret (III+).** While an enemy tunneler is on its way, a turret whose minimum range lies beyond the
   nearest surfacing point (40 lu: the Boiler Mortar's 170, the Mortar Pit's 60) drops to a last resort, and a
   gate-zone turret (the Steam Hammer) scores +50%.
3. **One melee troop at the gate (V+).** When a burrowed enemy will surface within 3 s (its distance to the
   surfacing point over its card speed), or a tunneler is up within 150 lu of the gate, and no own melee troop stands
   within 150 lu of the gate or waits in the queue, melee cards (ground, not siege-only, not tunnelers) score
   +6,000, and that one train goes even when the bot would otherwise not train (a float, a camp bank; never while
   baiting). The bot has no command for one troop, so it trains one: it spawns at the gate as the tunneler comes up.
   The first cut used an 8 s lead and measured nothing: a fresh troop walks out of the gate on Charge and Hold and
   was gone when the tunneler surfaced.
4. **Tunnel against turtles and forts (V+).** A tunneler scores +5,000 on Charge while the enemy Holds, has two
   turrets or more, or has a built fort; off Charge it scores −6,000 (spawned off Charge it walks the lane, A18.17.17).
5. **Burn against healers (III+, the `vsHeal` hint).** Burn cards +3,000 while an enemy healer is on the lane or on
   the enemy's public Scouted list.
6. **Keep a marker alive (V+).** A marker card +4,000 while own Spotting guns (on the lane or queued) have no marker
   alive or queued.
7. **The Firing Line (V+), built like walls.** A line card trained in a banked wave makes its own card (not another
   line card) score drop 1's pair bonus (+5,000 for 8 s): the Firing Line forms between troops of one card. Before a
   Charge from Hold the bot waits (drop 1's form-up wait, at most 8 s) while fewer than `min` of a line card stand at
   the flag and another of that card walks up behind the flag or is queued. It does not wait for the line itself:
   the sim forms a Firing Line only while its troops shoot, which they never do at an empty flag.
8. **No charge into a Square (V+).** While the enemy shows a Square, or a Firing Line of a `line` card on content
   with `links.square` (it squares the moment a charger comes), Momentum troops and leapers score −4,000 and guns
   (splash, arcs, siege range) +3,000 ("guns before cavalry", item51 5.5); held chargers and leapers are not released
   while such a troop stands within their run-up, reach and the Square's trigger (drop 1's form-up wait bounds it).
9. **No rule** for Focus, Overrun, Rampage and Backstep: the drop's counter matrix answers them. Nothing scores chaff
   or summons up against a Focus card; they come only where counter scoring prefers them.

The trace reports what moved a score (`DecisionTrace.sig2`: `guard`, `square`, `marker`, `burn`), absent otherwise.

## Measured (scratch, real Tunnel sim, fake drop-2 content)

Scratch tree: this branch + `d2-sim-b` 8712d26 + `d2-gates` a097b27 (their proxies), `scratch/ab.ts`; the tier VII
Balanced bot on the baseline plan, L7, mirrored seats, seeds 1+; "off" switches both drop-2 columns off. `d2-sim-a`
and `d2-sim-b` conflict in `src/sim/units.ts`, so Burn, Focus, Rampage and Spotting were not run on the real sim yet.

| Proxy, format, n | Rules on | Rules off |
|---|---|---|
| `tunnel_rush`, `w1.industrial`, 80 | proxy wins 0%; its Sappers' base damage 191,490 | 0%; 214,500 |
| `tunnel_rush`, `short.medieval`, 60 | 0% (729,148 → see note) | 1.7% |
| bot with the Sapper in slot 6 vs `siege_turtle`, `w1.industrial`, 60 | turtle 3.3% (4 draws); bot Sapper base damage 55,870 | 7.5% (9 draws); 38,601 |
| the same vs `turret_turtle` | 0%; 92,653 | 0%; 21,649 |
| `line_ball`, `w1.gunpowder`, 60 | 0% | 1.7% |
| `formation_ball`, `w1.gunpowder`, 60 | 17.5% | 14.2% (inside the noise at n = 60) |

Note: in `short.medieval` the rush's base damage with the rules on was 714,978 against 729,148 off. The tunnel rush
never threatens the bot (the `tunnel_rush` gate is ≤ 25%), so the guard only trims the Sappers' base damage (−11% in
`w1.industrial`). The first cut (an 8 s lead) moved it by 0.4%.

## Measured on the real drop 2 (scratch)

Scratch tree: this branch + `d2-sim-a` + `d2-sim-b` (their conflicts in `src/sim/rules.ts` and `src/sim/state.ts`
resolved there as a union: `backstepTick` and `trampled` moved into `UnitRt`; SIM-LEAD will meet the same conflict)
+ `d2-content` + `d2-gates`; typecheck clean.

The book on the real overlay: Sapper `tunnel` at 40 lu; Fusilier and Carbineer `line`; Steam Driller `focus`;
Lindworm `burn`; Voltigeurs `backstep`; Mammoth Matriarch `overrun`; Hydra `rampage`; Flare Spotter and Warhammer
Sergeant `marker`; nine spotters (Atlatl, Cretan, Scorpion, Coehorn, Bronze Cannon, Rocket Cart, Mangonel, Yeoman,
Trench Mortar); `links.firingLine` and `links.square`; Spotting +100 lu.

`sim-cli exploits --signatures 2`, n = 40, formats short, short.medieval and standard, 2,920 jobs, no crash. Rules on
against off (both drop-2 columns switched off in the scratch tree); every row not listed is identical:

| Row | On | Off |
|---|---|---|
| `line_ball` short.medieval | 20.0% | 17.5% |
| `focus_wall` short.medieval | 32.5% | 37.5% |
| `formation_ball` short.medieval | 10.0% | 7.5% |
| `formation_ball` standard | 12.5% | 11.3% |
| `cover_ball` standard | 42.5% (PASS) | 47.5% (FAIL) |

Passing with the rules on: `tunnel_rush` 2.5% / 0% / 15%, `focus_wall` 42.5% / 32.5% / 27.5%, `mono_momentum`.

Failing with the rules on, compared with drop 1 (`--signatures 1`, same n and seeds):

| Row | Drop 2 | Drop 1 |
|---|---|---|
| `line_ball` short | 62.5% | 62.5% |
| `line_ball` short.medieval | 20.0% | 30.0% |
| `cover_ball` short.medieval | 70.0% | 70.0% |
| `raider_rush` short.medieval | 52.5% | 35.0% |
| `line_ball` standard | 7.5% (below the band) | not run |

`line_ball` short and `cover_ball` short.medieval fail identically on drop 1, so they are drop-1 matters (the drop-1
matrix or T1's tuning), not A2's. `raider_rush` short.medieval is worse on drop 2, but the rules on/off run shows no
difference on that row, so the drop-2 content (not the bots' rules) moves it; it belongs to X2/T2. Drop 2 has no
counter matrix of its own yet (`counterFileFor`), so I did not tune any number against these rows.

## Checks

- `tsc` on both projects, `eslint src/ai`: clean.
- `signatures2.rules.test.ts` (15 tests): the book's facts, live and drop-1 books without them, the tier columns,
  each rule on and off.
- The live regression (`signatures.live.test.ts`, 18 matches), drop 1's matches (`signatures.matches.test.ts`) and
  the live fuzz (`fuzz.test.ts`) pass with no re-recording; every other AI test passes.
- Final run after merging `main-ipy06f` 603ac8c: all of `src/ai` plus `src/sim/test/golden.test.ts` and
  `src/content/test/signatures.test.ts`, 26 files, 329 tests, green.

## Open questions for the lead

- **The Square's end (item51 5.5: "VII+ time a charge for when an enemy Square has just ended").** Not built: the
  observation shows a Square only while it stands (`formation: 'square'`), and a bot that waits for it to end waits
  for its own chargers to leave the trigger. I would build it only if G2's Square scenario shows chargers still dying
  in squares with rule 8.
- **Powers on a tunneler.** Powers hit a burrowed troop at 50%; the power scoring counts it at full value. Rare, so
  left as is.
- **Generals' styles.** Drop 1's styles read drop-1 facts only. If the drop's War Plans give Boomsworth the Trench
  Mortar and the Flare Spotter, his artillery style could also count Spotting guns; not in the brief, so not built.
- **The failing rows above** (`line_ball` short, `cover_ball` and `raider_rush` short.medieval): for X2/T2, or
  for the lead to rule they are drop-1 debts.
- `foeOnMyHalf` counts a burrowed enemy in the bot's half like any troop (no bank while it travels). That is the old
  rule applied to the new kind; I left it.

## Notes for other tracks

- GATES-2: for a "signature AI off" seat on drop 2 (`tools/lib/jobs.ts`), `sigOffContent` already silences every
  drop-2 rule that reads `UnitCard.sig`; two more reads need clearing: `stripSignatures` should also drop
  `units[].burrowed` (the tunnel trail, rules 1-3), and `sigOffContent` should set the book's `spotting` to null.
- CONTENT-2: the rules key on `formation: 'line'`, `links.firingLine`, `links.square`, `economy.spotting.marks`,
  `tunnel.surfaceLu`, `onHit` `burn` and the `heal` ability, and on nothing else of the overlay.
