# Track F2-GATES report: the tools for drop 2's fix round F2, then the re-check

Worktree `S/wt-sig-gates`, branch `f2-gates` (from `f2-lead` 7d3aff8: `main-ipy06f` e05d1e4 and the F2 plan). Brief:
`docs/signatures/PLAN-2.md` section 8 (8.1 the decisions, 8.3 "F2-GATES"). Lock tag `GATES`. Drop 1's release run 3
(its go file on `main-ipy06f` 13c2280) is not touched.

## Status (newest first)

- 2026-12-26 ~12:00 UTC: cloud round 3 is in (`gates-f2r3-1` to `-5`, measured a89f0b8). All 52 batches are present
  with round 2's match counts (G5 +400 for `tunnel_stack`), 0 crashes. They are merged into `reports/f2r3` and the
  table is built on a checkout of a89f0b8. G1 13 of 14: the Iron Mantlet −10.3 against drop 1 is the only row out
  (round 2 +4.3). G1P 4 of 5: the Carbineer's self probe −3.1. G5's `raider_rush` in `short.medieval` reads 14.0%.
  The table and the read are in `docs/signatures/reports/f2r3-gates.md`.
- 2026-12-25 ~20:45 UTC: cloud round 3 prepared.
  - The candidate: f2-lead dd86bede, round 3's numbers (the two late raiders held back, the Steam Golem at today's
    pace, three numbers; drop 2 content 8fd22de2, sig2-902857be).
  - Merged into f2-gates with main-ipy06f b02b03f6. The measured commit is a89f0b8.
  - The hold-back tests now read the content as built, and the `holdback` variant takes the drop's `weakVs`.
  - Go file `tools/gates/f2-round-3.json`: round 2's list, less the two raiders' G1 rows and the hold-back column. That
    leaves 52 batches in five shards of about 39-47 minutes.
  - The tiny check: all 52 exit 0, and main's changes move neither drop (A/B identical).
  - Correction: round 2's Gunpowder lane row was measured, at 75.0%, and passes. The summary had called it unmeasured.
- 2026-12-25 ~15:40 UTC: the lead's three follow-ups.
  - `tunnel_stack` is a drop-2 G5 proxy, gated ≤ 25% (5346936). The Balanced script trains the age's tunneler three
    at a time, banking for all three.
  - The finisher: both tunnel proxies' Final Bell share ≤ the Balanced script's + 2.
  - The raider scenario plays the raider's own age. Every raider G2 row reads as before.
  - `forts --variant` and multi-card `revert.a+b` (d8766be).
  - The Industrial camp row's bisection at the gate's 1,000 a row (`reports/f2r2/diag/camp`):

    | Entry | Camp vs wall Bell Δ |
    |---|---|
    | drop 2 | −13.0 |
    | drop 1 | −4.7 |
    | Riveter reverted | −10.7 |
    | Carbineer reverted | −14.1 |
    | Steam Golem reverted | −7.6 |
    | Riveter and Steam Golem reverted | −3.4 PASS |
    | all three reverted | −3.8 PASS |
    | links.off | −13.3 |
    | no de-phase | −14.5 |

    Most of the gap is the Steam Golem's change, and the Riveter's adds to it; the formations and the de-phase play
    no part.
  - At 400 the row cannot bisect: on the same first 400 seeds drop 1 itself reads −13.3 (drop 2 −11.3).
  - Smoke: `tunnel_stack` 3.0% in `short.medieval` and 2.0% in Standard.
- 2026-12-25 ~15:30 UTC: item 8's Sapper measurement fixes (docs/design-history/item8-burrowing.md 3.4 and 5), no
  tuning number moved:
  - the G2 tunnel scenario's guard stands at its gate (p 20, between the 40 lu surfacing point and the gate);
  - the scenario plays the tunneler's own age (`w1.<age>`, the Industrial base, 16,960 HP, which the open run does not
    kill);
  - one Sapper against one guard is the gated row;
  - the stack (three Sappers against one, two and three guards) is reported beside it;
  - G3 reads a tunneler's answers from the same scenario.

  On round 2's tree (5 seeds):
  - Riveter, Coal Miners and Steam Golem keep 0% of a single Sapper's raid (round 1's scenario: 100%, 59%, 15% against
    three Sappers and a guard held at p 80, with the base dead).
  - The stack keeps 44/20/26% against one/two/three Riveters, 47/50/42% against Coal Miners, and 0% against Steam
    Golems. The gate turrets alone keep 30%.
  - G2 243 of 267 (both of the Sapper's named counters pass). G3 36 of 40: every same-age ground card answers a single
    Sapper.
- 2026-12-25 ~14:30 UTC: cloud round 2 is in (`gates-f2r2-1` to `-5`, measured 3665de6): merged into `reports/f2r2`,
  the table built, the hold-back read beside the drop with three local diagnoses (`reports/f2r2/diag`: the hold-back
  with drop 1's matrix rows for the two cards, and today's two cards spammed in drop 1's game); summary in
  `docs/signatures/reports/gates.md`, the reading sent to the lead. Next: item 8's Sapper measurement fixes.
- 2026-12-25 ~12:30 UTC: cloud round 2 prepared. f2-lead 6efc1d5c (round 2's numbers, sig2-08564c53, SIG-CONTENT's
  texts) merged into f2-gates on main-ipy06f (f8d07459). New: the `holdback.<card>+<card>` variant and
  `tools/gates/holdback.sh` (the raider hold-back beside the drop: the Powder Monkey's and the Dispatch Rider's G1 rows,
  the raider rush in `short.medieval`), the rush fielding a held-back raider by its Raider chip (`isRaiderCard`). Go
  file `tools/gates/f2-round-2.json` (measured 3665de6): 54 batches in five shards of about 41-47 minutes, shard 2 adds
  the hold-back. The tiny check: all 57 exit 0. Main's changes do not move drop 1 or drop 2 play: identical field for
  field against the same tiny run without main. Tests: both tsc projects clean; tools, golden and signature tests 520
  pass with long timeouts.
- 2026-12-25 ~10:00 UTC: cloud round 1 is in (`gates-f2r1-1` to `-5`, measured 3eabfd9): merged into `reports/f2r1`,
  the table built; summary in `docs/signatures/reports/gates.md` ("Drop 2, F2 cloud round 1"), the reading sent to
  the lead. The same day drop 1's release run 3 table (79afd5a, with the Full War length ablation).
- 2026-12-25 ~07:40 UTC: cloud round 1. Merged f2-lead 72c7088 (round 1's numbers, sig2-1ae4952b) as 8fb298a, then
  db310fb (SIG-CONTENT's texts on top: strings and tests only, the same content hashes) as 26cd4d4, at the lead's
  request; the AI-off test now also pins the content's own `sig2Active` true (the raid guard reads it) and passes. Both
  tsc projects clean; tools, golden and signature tests 429 pass. Round 1's go file, `tools/gates/f2-round-1.json`, from the lead's batch list: 59 batches (every drop-2 release
  batch and the nine drop-1 references, which this round plays since drop 1's content moved, d20a3fe7; no Legion, no
  bench), in three shards of about 95-100 minutes, or five of about an hour (`shards_5`). The README has the shard
  table and the merge. To watch in the reading (the lead): `raider_rush` in `short.medieval` (25-27% locally, at the
  25% ceiling) and the Highlander (today's card already 3 over drop 1 on drop 2's content). Measured commit 3eabfd9;
  the tiny check of all 59 there exits 0 with no crash.
- 2026-12-25 ~05:55 UTC: the Carbineer's self probe per the lead's ruling (next commit): the Carbineer is read on itself,
  today's card in its own slot (the `today.carbineer` twin) against the drop's baseline, judged against 0; the Bomb
  Bowler's row stays as information. `balance --today-self`, `run.sh` batch `g1p.carbineer` (`carbineer:industrial:self`
  in `lists.ts probes`). A tiny run through the kit: both probe batches exit 0, 0 crashes, the twin fights (its own
  line in the damage table), the G1P rows read as ruled. tsc and eslint clean, tools tests 358 pass.
- 2026-12-25 ~05:45 UTC: a8b7c94: the AI-off card book (`ai.off`) also sets `sig2Active` false, drops Spotting and
  the observation's burrowed flag (PLAN-2 section 7's notes for the gates track); test on drop 2's content.
- 2026-12-25 ~05:40 UTC: the Spotting row per the lead's rulings: b297ef4 gates the marker's value (with the marker
  minus without, ≥ +2 points; Industrial +2.4 pass, Medieval +0.0 fail at 20 seeds; Spotting shots reported), and the
  next commit adds Spotting's own share as an info row (with Spotting minus `spotting.off`: +0.0 in both ages). The
  Medieval Sunder row and Spotting's own share go on the owner's list (the lead); a design pass on the family follows F2.
- 2026-12-25 ~05:10 UTC: merged f2-lead 6c6e8cf (X2 sig2-f7e00363; a mark draws a spotter's fire) as 52f7ee6 and
  ran the Spotting row at 20 seeds an age: **0 Spotting shots** in Industrial (63.2% with and without the extra reach,
  60.8% without the marker) and Medieval (59.1% throughout), the guns 70, 150 or 250 lu behind the marker alike: the
  lane's Hold is side-wide, so the guns walk to the flag whatever their start (identical scores). In scratch probes (not
  committed) the guns pinned where they spawn (speed 0) and the Flare Spotter's range at 300 or 400 still fired no shot;
  at range 400 the marked-first targeting cost 11.7 points (guns at the flag) or 3.4 (pinned 250 back). The reading
  sent to the lead: a gun seems to acquire targets only inside its own range, so a marked enemy beyond it is never
  picked and the extra reach cannot fire.
- 2026-12-25 ~04:45 UTC: items 1-5 and the lead's tool bug (`line.<card>` replaced the content's Firing Line and
  Square) in f76657f; tsc and eslint clean, tools tests 353 pass. The Spotting row still fires no shot on f2-lead's sim
  with the guns 70, 150 or 250 lu behind the marker (Industrial and Medieval, 5 seeds each): the guns take the front
  enemy in range first, as the lead found; it waits for the lead's sim change (a mark draws a spotter's fire).
  Item 6 (the confirmation rounds' go files) waits for the lead's batch list.

## What was built

| Item | What | Where |
|---|---|---|
| 1 (8.1 item 3) | `G1_PROBES[2]`: Fusilier → Blunderbuss, Riveter → Coal Miners, Carbineer → Bomb Bowler, Cuirassier → Dragoon (today), Steam Golem → Steam Tractor (today); the Corsair keeps today's rules, so no probe (the lead, 2026-12-25) | `tools/signatures/report.ts` |
| 2a (item 8) | `line_ball` judged as a held ball: wins ≤ 45% (no floor) and at most `formation_ball`'s win rate in the same format + 5 points; its Bell row stays | `tools/exploits.ts` (`lineBallMax`, `HELD_AND_CONTROL`, `heldControlCheck`) |
| 2b (item 11) | Overrun's answer rows pass when Overrun takes ≤ 2 points from the answer (its score off minus on); no trample is the answer working. G2's named-counter pairs against the Matriarch keep the matrix's plain verdict and note what Overrun takes | `tools/signatures/scenarios.ts`, `kinds.ts`, `static.ts` |
| 2c (item 11) | Focus against a summoner passes when Focus adds ≤ 2 points against the summons; the chaff row keeps its ≥ 60% | `tools/signatures/kinds.ts` |
| 3 (item 10) | G6: the Wedge always gets forced rows from drop 2 on (Cuirassiers, Steam Golems in threes; they judge, the bots' rows are reported); the Phalanx's forced row trains 2 Iron Mantlets before each group of Steam Drillers (`TrainGroup.lead`), its plan fielding them; a note on every row whose subject never formed its formation (the tally counts `formed` per side and kind) | `tools/signatures/formations.ts`, `tools/proxies.ts`, `tools/lib/metrics.ts` |
| 4a (item 9) | Spotting shots a match (`projectileFired.spotted`, the side that plays the card's plan) in `balance`'s card results on content with Spotting, its live row's beside it | `tools/lib/metrics.ts`, `tools/balance.ts` |
| 4b (item 9) | the Spotting row's guns stand 150 lu behind the marker (`SPOT_GUNS_BEHIND_LU`; 70 before) | `tools/signatures/kinds.ts` |
| 5a (item 7) | the lane rows at 400 matches a row and age at release from drop 2 on | `tools/gates/run.sh` (`N_LANE`) |
| 5b (item 7) | every duel beside its reference content's (drop 1 for drop 2, the live content for drop 1), noted on the check and in the table | `tools/signatures/duels.ts`, `tools/sim-cli.ts` |
| 5c (item 12) | the Firing Line and Square scenarios play equal gold (`lineCounts`: at least three line troops, the other side nearest the same gold); each note names both sides' gold | `tools/signatures/scenarios.ts` |
| 1b (item 3, the lead's ruling) | the Carbineer's self probe: the baseline deck with today's Carbineer (`today.carbineer`: the reference content's rules under the twin id `carbineer_today`, the drop's counter rows) in its slot against the drop's baseline, `today − drop` judged against 0 with G1's rule; no live row (a mirror). The Bomb Bowler's row is information only. The Carbineer's G1 row stays the control | `tools/signatures/variants.ts`, `tools/balance.ts` (`todaySelf`, `todaySelfTest`), `tools/sim-cli.ts` (`--today-self`), `tools/signatures/report.ts`, `tools/gates/lists.ts`, `tools/gates/run.sh` |
| bug (the lead) | `line.<card>` keeps the content's own `links.firingLine` and `links.square` (drop 2, or a `--patch` of it) and adds the starting values only where the content has none (drop 1): a patched Square now reaches the G2 Square scenario | `tools/signatures/variants.ts` |

Each item has a test in `tools/test` (metrics, balance, signatures2, signatures.formations, signatures.duels,
signatures.report, gates.lists).
