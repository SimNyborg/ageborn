# Track AI-3 report: the bots' drop-3 rules (milestone A3)

Branch `d3-ai`, from `main-ipy06f` 6159b8b, merged up to `main-ipy06f` 86d38206 (M0, G3a, K3a, K3b, C3a, C3b and
GATES-3 included). Brief: `docs/signatures/PLAN-3.md` 6.5, DESIGN A18.17.18 "The AI".

## Status (newest first)

- 2027-01-02 ~02:40 UTC, **round 8** (REV-DEPTH-B and the orchestrator's rulings on 7838e5b0): merged
  `main-ipy06f` (only `docs/decisions.md` conflicted, both sides kept). The Epic ask is out of General play (it cost
  5.8 points at III and IV on fresh seeds, over the 3 accepted) and runs only where a match teaches the lesson
  (`rule:teach:<lesson>`; the two lines that set it from a War Path level are requested). S2-1 fixed and tested. The
  shipped AI against the AI off: 6 against 7 on 576 fresh matches. The Dive lesson: 10 and 11 of 16 on fresh seeds.
  T3's per-gold table added. See "Round 8". Checks: tsc on both configs and lint clean; the full vitest
  649 files passed, 1 skipped, 12,392 tests passed, 3 skipped; `npm run build` OK.

  **READY FOR REVIEW 751d007c**

- 2027-01-02 ~00:55 UTC, **round 7: the Future on the real sim** (the orchestrator's brief of 2027-01-01 23:31):
  merged `main-ipy06f` 86d38206 (C3b, fast-forward). New: the Epic ask (III+, the bots field the Dive Bomber, the EMP
  Saboteur and the Sky Hermit once an age) and the planter in the strike ranking (the lead's answer 2). Removed, for
  moving no outcome on C3b's Future: the EMP ×1.25 against hardlight, the EMP tap, the hardlight flag limit, the cycle
  bait, the Sky Hermit's marks in a power's value and the overrun base-threat read. The tests run on the real drop 3
  (the fake content is gone). See "The Future on the real sim". Checks: tsc on both configs and lint clean;
  the full vitest 645 files passed, 1 skipped, 12,287 tests passed (one visuals test, `src/visuals/test/gpuUpload.test.ts`
  "a burst fills a frame", failed under load and passes alone, 12 of 12; not AI-3's); `npm run build` OK.

  READY FOR REVIEW 7838e5b0 (superseded by round 8).

- 2026-12-27 ~00:55 UTC, **round 6** (REVIEW-D3S at 03581092): FIX on one sentence of the split request, which the
  orchestrator fixed; the code passed on fresh seeds and is merged on `main-ipy06f`. Merged `main-ipy06f` again
  (clean). The nits are taken in the report only: the probe seats the proxy on alternating sides by default
  (`SIDE0=1` for side 0 only), the `SPLITV` line names its arm, and the overlong lines and the Summary's wrap are
  fixed. No code changed.

- 2026-12-26 ~23:30 UTC, **round 5 FIX answered** (REVIEW-D3S at bbb13ba0, `docs/feedback/d3-ai.md`): merged
  `main-ipy06f` f9026fc (only `docs/decisions.md` conflicted, both sides kept). The split's diver trigger is off:
  `splitWanted` keeps the Moon Whale and the ready Clock Titan. The win numbers are refiled with the lead
  (`docs/requests/sig3-ai-split-wave.md`), the report's round 4 claims are corrected, and the A/B table now has the
  proxy's score on alternating sides (below, "Round 5 FIX"). The nits are taken. Checks: see "Round 5 FIX".

  **READY FOR REVIEW 03581092**

- 2026-12-26 ~20:55 UTC, **round 4 FIX answered** (REVIEW-D3S at 46cd8611, `docs/feedback/d3-ai.md`): merged
  `main-ipy06f` 1c96c62 (only `docs/decisions.md` conflicted, both sides kept). The dive answers no longer help the
  diver: the real-sim A/B against `mono_dive` with each dive rule alone is below ("Round 4 FIX"), the cause was the
  cap on the anti-air cell (fixed), and the split's diver trigger is narrowed to the diver's reach, with the numbers
  to the lead (`docs/requests/sig3-ai-split-wave.md`). The nits are taken. Checks: tsc on both configs, lint, src/ai,
  the goldens, the content signature test and tools/test (79 files, 1,008 tests), the full vitest (581 files passed,
  1 skipped; 11,441 tests passed, 3 skipped) and `npm run build`.

  READY FOR REVIEW bbb13ba0 (superseded by round 5).

- 2026-12-25 ~20:45 UTC, merged `main-ipy06f` bd123bd (SIM-B3's real-dive follow-ups, GATES-3's chip names and
  `drop3Fixture`, CONTENT-3's buildTables order fix). Only `docs/decisions.md` conflicted (both sides kept). No AI
  code changed; src/ai, the goldens, the content signature test and tools/test pass (76 files, 985 tests), the 7
  identity rows and the real-sim tests still hold. GATES-3's `drop3Fixture` is a plumbing fixture with starting
  values, so the Board Bandit's read stays on my fixture until C3b's real row. C3b is not merged yet. Full vitest: 541
  files passed (1 skipped), 10,910 tests passed (3 skipped); `npm run build` OK.
- 2026-12-25 ~18:50 UTC, **the real-sim phase on Modern**: merged `main-ipy06f` with K3a, K3b and C3a (db0a46e1 and
  the pose re-file). The rules run on the real sim and C3a's Modern content; see "On the real sim (C3a)" below. New:
  `signatures3.real.test.ts` (3 tests) and `sig3OffContent` / `stripSig3` in `sig3Helpers.ts`. The Future's rules
  wait for C3b.
- 2026-12-25 ~17:25 UTC, merged `main-ipy06f` def64b6 (item 15's Future and Cosmic merge phase 1 behind its switch,
  and the lint ignore for `docs/`). The 7 identity rows still hold, `npm run lint` is clean again, and src/ai, the
  goldens, the content signature test and tools/test pass (68 files, 880 tests). K3a, K3b and C3a are not merged yet.
- 2026-12-25 ~15:20 UTC, merged `main-ipy06f` with the lead's rulings round 1 (PLAN-3 14.1). No ruling names AI-3;
  two confirm what the rules already assume: a stunned diver hangs and lands on its locked x (the hold break reads
  `diving.p`), and Fuse and Dive membership is judged at the cast (the AI reads only the records). Nothing to change.
- 2026-12-25 ~14:50 UTC, round 1 FIX answered (REVIEW-D3S, `docs/feedback/d3-ai.md`); `main-ipy06f` e5f0529 merged
  (MINT-42's AI hunks, clean). See "Round 1 FIX" below.
- 2026-12-25 ~13:12 UTC, third push: the whole vitest suite (478 files, 10,233 tests, 2 skipped) and `npm run build`
  pass on this branch. The inert half is done; the real-sim half waits for K3a, K3b and C3a in `main-ipy06f`. I poll
  `docs/feedback/d3-ai.md` and `main-ipy06f` every 15 minutes.
- 2026-12-25 ~13:03 UTC, second push (1b8ab15): the `overrun_rush` smoke read (Modern 20%, the Board Bandit fixture
  100%; a request to the lead and CONTENT-3, `docs/requests/sig3-ai-board-bandit.md`).
- 2026-12-25 ~12:58 UTC, first push (ce192f8): every rule of the tier table is built behind the switch and unit-tested
  on a fake drop-3 content (`src/ai/test/sig3Helpers.ts`) with synthetic observations. Live, drop-1 and drop-2 play is
  hash-identical to `main-ipy06f` 9c12174 (`signatures3.identity.test.ts`, plus the unchanged
  `signatures.live.test.ts` and every earlier AI test). Not yet done: the real-sim runs (they wait for K3a, K3b and
  C3a) and the `overrun_rush` smoke read (next push, see "Not done yet").

## Round 8 (REV-DEPTH-B and the orchestrator on 7838e5b0: FIX, the Epic ask costs wins)

Every claim below is on seed blocks nobody used while the rule was built: 60000+ for the round robins, 64200+ for the
Dive lesson, 70000+ for the per-gold table. The probe is the round 7 one with a `SEEDBASE` (appendix).

**S1-1 and the rulings 1 and 2: the ask leaves General play.** The reviewer measured the ask at tier VII on fresh
seeds: +39 / −64 (576 matches, p = 0.018), so my round 7 "no measurable cost" came from neutral seed sets. I checked
the tiers the orchestrator left open, III and IV, on 360 fresh matches each (`w1.future`, the ask alone against the
AI off): **III 46.1% against the mirror's 51.9% (+14 / −35), IV 45.0% against 50.8% (+14 / −35), 5.8 points each**,
over the 3 points the ruling accepts. On `w1.modern` (216 each) it is neutral (III +4 / −4, IV +1 / −2), but the
Future's cost decides, so the tiers fall out too. The ask now runs only in a match that teaches a lesson, at any tier,
for that lesson's card: the profile carries `rule:teach:<lesson>` (`botProfile({ teaches })`, read as
`OpeningPlan.teach`), and `dive`, `emp` and `pulse` pick the Dive Bomber, the EMP Saboteur and the Sky Hermit by
their facts (no card or level id in the AI). The session and meta owners pass a War Path level's `teaches` to the
profile: two lines, requested in `docs/requests/sig3-ai-teach-lesson.md`. Until they land, nothing sets the token, so
the ask does not run anywhere in the game.

**S2-1 and ruling 3: the ask lapses with its goal.** `noteFielded` now reads the lane and the queue on every decision
on drop-3 content, and the ask is dropped (`dropAsk`, no bonus left behind) whenever the bot is all-in or urgent, an
enemy is within 300 lu of its gate, another counter goal runs, or the match teaches no lesson. The renewal cooldown is
gone (a lapsed ask renews next decision). New test: an ask under an urgent rush is dropped and the Dive Bomber scores as
any card.

**Ruling 4: the shipped AI against the AI off, fresh seeds.** Every kept rule on one side (no ask: no lesson is
taught in General play), tier VII: `w1.future` 360 matches, **50.7% against the mirror's 51.1%, +4 / −7**;
`w1.modern` 216 matches, 46.3% against 45.4%, +2 / −0. Together 576 matches, 6 against 7: no measurable cost.

**The Dive lesson, fresh seeds** (`wp.modern.l02`, `w2.industrial`, tier V, bot level 6; Boomsworth with
`rule:teach:dive` against the Echo bot on the baseline plan, 16 matches a row, sides alternating):

| Player stand-in | Matches with a dive | Dive Bombers |
|---|---|---|
| Echo at tier V (the level's tier) | **10 of 16** | 12 |
| Echo at tier III | **11 of 16** | 13 |

Most matches now, once the two lines of the request and UI-3's node patch land. The lesson's ask runs at the level's
tier; nothing else changes on that level.

**Ruling 5, a finding for T3: at 200 gold these Epics are worth little to a bot.** Each drop-3 Epic fielded through
its lesson's ask on both sides (the round robin, tier VII, 144 matches a row, seeds 70000+), against the cards the same
bots field most. Damage in the sim's hit points, per 100 gold spent on the card:

| Card | Trained | Damage | Kills | Its signature |
|---|---|---|---|---|
| EMP Saboteur (200) | 106 | 22,655 | 0.33 | 0.11 walls switched off, 0.12 mechs stunned |
| Sky Hermit (200) | 32 | 50,589 | 0.63 | 1.53 enemies marked |
| Dive Bomber (200) | 66 | 13,796 | 0.56 | 0.73 dive strikes |
| Photon Knight (50), Pulse Trooper (75), Walker Mech (150), Rail Gunner (100) on the Future | 837 to 4,723 | 84,274 to 111,461 | 0.73 to 1.04 | |
| Mortar Team (75), Bazooka Trooper (100), Tankette (150), Rifleman (75) on Modern | 296 to 1,119 | 72,205 to 135,465 | 0.91 to 2.33 | |

So per gold the EMP Saboteur does about a quarter of a common Future troop's damage, the Sky Hermit about three
fifths, and the Dive Bomber about a sixth of a Modern troop's. Their signatures do not make up for it in these
matches: 0.11 walls off per 100 gold is about one switched-off wall per five Saboteurs. That is why fielding them
loses matches. For T3 to judge whether a card is too weak or the bot uses it badly: the bot uses each one as its card
does by itself (the EMP and the pulse fire on their own cycle, the dive picks its own point), and the only bot rules
that act on them are the ones measured above, so I read it as the cards' value at their price, not the bot. That is a
reading, not proven.

**Corrected from round 7:** "It does not cost wins" (section 2 of "The Future on the real sim") and "No measurable
cost" (its section 3 and the summary) were wrong for the ask; they held only on the seed sets I used while building
it. The lines are marked below.

## The Future on the real sim (A3 round 7, C3b merged)

Round 7's text; round 8 above corrects the Epic ask's claims.

The orchestrator's brief of 2027-01-01: the Future on the real sim in place of the fixtures, keep the rules that earn
their place in an A/B against the AI off and remove the rest; say which cards are still never trained and why (with
DROP2-BOTS' near-tie rule in a scratch merge); make Boomsworth field the Dive Bomber on `wp.modern.l02`; and the lead's
answers to questions 2 to 5. Content: `contentFor({ signatures: 3 })` at `main-ipy06f` 86d38206 (C3b's 40 Future
signatures on the merged Future). Live, drop 1 and drop 2 do not move (`signatures3.identity.test.ts`, the goldens).

**Method.** A probe (the appendix) seats two bots or a GATES-3 proxy and a bot, with the side running the drop-3 AI
alternating by seed. The other side has the drop-3 AI off: `sig3On` reads false for it, the same gate the live game's
`sig3Active` false closes (every rule sleeps). Each rule can be switched on alone for the "on" side. Per arm: the on
side's score, the matches that flip against the all-off arm (paired seeds), the matches whose on-side commands differ
at all (so a rule that never fires shows `differ 0`), and GATES-3's drop-3 event counts. General play is a round
robin of the nine Generals with a Future (or Modern) War Plan, each ordered pair once a seed set, tier VII, card level
7, `w1.future` (72 matches a seed set).

### 1. Which cards the bots never train, and why

Trains over 72 General matches (`w1.future`, tier VII), by card, summed over the Generals whose plan holds it:

| Card (drop-3 signature) | In whose Future plan | Today | With DROP2-BOTS' near-tie rule (scratch merge c930e288) | Plus the Epic ask (below) |
|---|---|---|---|---|
| EMP Saboteur | Twins, Rook, Warden | 11 | 10 | 63 |
| Sky Hermit (`gravity_sage`) | Tempest | 0 | 0 | 16 |
| Clock Titan | Warden | 24 | 25 | 18 |
| Barrier Trooper (hardlight) | Moss | 418 | 404 | 412 |
| Repair Drone | Pip, Tempest | 40 | 40 | 35 |
| Board Bandit (`void_skimmer`) | Kettle | 48 | 114 | 114 |
| Strafer, Bug Nanny, Tendril Nurse, Moon Whale | nobody | 0 | 0 | 0 |

EMP pulses in those 72 matches: 18 today, 14 with the near-tie rule, 110 with the ask as well; Sky Hermit pulses 0, 0
and 38 (48 marks); hardlight walls switched off 3, 3 and 11. On Modern (the same round robin on `w1.modern`, scratch
merge plus the ask) the Dive Bomber is trained 33 times (Boomsworth 17, Warden 16; REVIEW-D3S counted 0 for Warden),
the Bulldozer 2 (Ledger).

Why. The near-tie rule acts on two cards of one group within 400 bp, and these gaps are far wider. When the Epic is
a legal train at all, the best train outscores it on average by 8,982 bp (the EMP Saboteur, Twins), 12,969 (Rook),
9,307 (Warden) and 10,563 (the Sky Hermit). Their duel cells against the Future's common troops are 0 to 0.15 (the
Saboteur 0.08 to 0.10 against the Photon Knight, the Barrier Trooper and the Walker Mech; the Sky Hermit 0 to 0.16;
the Dive Bomber 0.5 against most Modern troops): the duel matrix cannot measure a dive, an EMP switch or a pulse, as it
cannot measure a tunnel (DROP2-BOTS' step 3). And at 200 gold they are legal in few decisions (the Sky Hermit in 41 of
Tempest's Future decisions, the Photon Knight in 840) while cheap troops win the rest. I did not touch the train choice; the Epic ask
(below) is a saving goal once an age, drop 3 only.

Still never trained, with both rules:
- **The Strafer, the Bug Nanny, the Tendril Nurse and the Moon Whale:** no General's Future War Plan holds them, so the
  bots can field them only in a player-built or random plan. A content question (plans), filed in
  `docs/requests/sig3-ai-epic-plans.md`.
- **The Bulldozer** (Ledger, 2 in 72) and, outside drop 3's cards, Ledger's Walker Mech, Hover Tank and Asteroid Golem
  (0 each; same group as his Crab Mech, gaps of 4,540 to 5,554 bp, beyond the near-tie band), Boomsworth's Particle
  Cannon (0; an aimed Epic without a drop-3 fact, gap 8,775) and Warden's Mothership (0). Their cells, not a drop-3
  rule.

### 2. The Epic ask (new, III+, drop 3 only)

Once an age, the bot saves for the first drop-3 signature Epic of its tray (one that dives, switches hardlight off or
pulses: the Dive Bomber, the EMP Saboteur, the Sky Hermit, the Strafer) and trains it (`sig3.ts` `epicAsk`,
`epicAskBonus`; one hook in `brain.ts` next to the counter goal, one term in the train score). The ask is A16.3's
counter goal for that card for 30 s, renewed every 30 s until the card is on the lane or queued, and the card scores
+30,000 while the ask runs. It waits while the bot is all-in, under urgent pressure or with an enemy within 300 lu of
its gate (the counter goal's own lapse). It reads no card id.

~~It does not cost wins~~ (wrong, round 8: on fresh seeds it costs 5 to 6 points; the ask is out of General play): on
the Future, ask alone against AI off, +7/−5 flips (72 matches) and +10/−15 (144, seeds 8000+; p = 0.42), pooled 17
against 20; on Modern +1/−0 and +2/−2 (144). It is what lets the Future rules be
measured at all: without it the EMP, the Hermit and the Dive Bomber seldom reach the lane.

### 3. Each Future rule against the AI off

With the ask on both sides (so the cards are fielded), each rule alone on one side against the AI off, 72 General
matches (`w1.future`, tier VII), plus targeted proxies (GATES-3's, 48 matches a cell, the proxy on alternating sides):

| Rule (tier) | General play: differ / flips to / against | Targeted | Verdict |
|---|---|---|---|
| Living troops ahead of mechs into a scouted EMP (V+) | 5 / +3 / −0 | | **kept** |
| A tagged healer only for an army it treats (III+; the Nurse never on mechs) | 8 / +1 / −0 | `heal_ball` all on: 8 differ, +1 / −0 | **kept** |
| Split a banked wave against a ready Clock Titan or a Moon Whale (V+) | 1 / 0 / 0 (the Moon Whale is in no plan) | | **kept** (the lead's ruling on question 3; it cannot be judged before a General fields the Whale) |
| The EMP switch ×1.25 against a hardlight wall (III+) | 0 | `hardlight_ball` against Twins, Rook, Warden: 2, 1 and 1 differ, no flip | removed |
| Charge for at most 4 s into a switched-off wall (V+) | 0 | 0 differ with 158, 297 and 253 walls switched off (the bot is already on Charge when a wall goes off) | removed |
| No held ball behind own hardlight near a scouted EMP (VII+) | 0 | 0 | removed |
| Bait a primed Time Stop, EMP or pulse (VII+) | 0 (110 EMP pulses in those matches) | Modern round robin: 0 | removed |
| A power on enemies the own Sky Hermit marked ×1.5 (V+) | 0 (48 marks) | | removed |
| An unblocked overrunner is a base threat (III+) | 0 | `overrun_rush` against Echo and Kettle: 2 and 2 differ, −1 / 0; on Modern against Echo and Ledger 1 and 1, no flip | removed |

The Strafer's glint and strafe: no General fields the Strafer, and GATES-3's `mono_air` (the Strafer with the air
cards) against Echo VII changes 38 of 48 matches with all rules on (before the removals) and flips none (83 strafe locks). The dive rules
(the estimate, the anti-air ×1.25, no form-up, the hold break) are drop 3's Modern rules, reviewed in rounds 4 to 6,
and stay; against strafes they act and cost nothing.

Removed, so each rule's code, hook and tests are gone; the tests now pin that the removed reads move nothing (the
rules test's "has no hardlight rule left", "baits no primed cycle", "weighs no Sky Hermit mark" and "reads no
unblocked Bulldozer or Board Bandit"). The book keeps the facts (`hardlight`, `empSwitch`, `pulse`, `overrunSize`,
`timeStop`): the living-first read, the Epic ask, the sweeper and the split use them, and GATES-3's AI-off strip list
does not change.

**The shipped drop-3 AI against the AI off** (every kept rule and the ask on one side), 144 fresh General matches:
`w1.future`: the AI side scores 48.6% where the off-against-off mirror gives 50.3%, with 13 flips to the AI and 16 against (p = 0.71); `w1.modern`: 47.6% in both, 2 against 2.
(Round 8: with the ask in it, this was a cost on fresh seeds; without the ask, 576 fresh matches read 6 against 7.)

### 4. The Board Bandit as he is now

GATES-3's `overrun_rush` (only overrunners while the tray has one, Charge) on C3b's Future, against the bot at tier
VII, 48 matches, the proxy on alternating sides: **10.4%** against Echo, **2.1%** against Kettle (the bar is 25%). On
the fixture it was 100%; C3b's half damage to bases and the Bandits blocking each other did it, as the lead says (no
stopper bonus). On Modern the Bulldozer's row reads 14.6% against Echo and 8.3% against Ledger.

### 5. The Dive lesson (`docs/requests/d3-ui-warpath-dive-node.md`)

`wp.modern.l02` (`w2.industrial`, tier V, bot level 6), Boomsworth on his War Plan against the Echo bot on the baseline
plan as the player's stand-in (UI-3's check), 16 seeds, sides alternating, drop 3 on:

| Stand-in | Before | With the Epic ask |
|---|---|---|
| Echo at tier V (the level's tier) | 0 of 8 matches with a dive (0 Dive Bombers) | **7 of 16** (9 Dive Bombers; the first at 156 to 316 s) |
| Echo at tier III | 0 of 8 | **12 of 16** (14 Dive Bombers) |

A plan change alone does not do it (swapping the Mortar Team, the Radio Operator or the Rifleman out: 0 in 8 each;
the Dive Bomber in `signatureCards`: 0 in 8). Against the same-tier stand-in it is not yet "most matches": Boomsworth
loses 14 of those 16 and spends every coin on defence (the ask's saving goal ran in 584 decisions, with 200 gold in
hand in 20). A player on level 2 of Modern will mostly be weaker than a tier V bot, so the node will mostly show the
plane, but not every time. Drop 3 off, the level plays as today (the ask sleeps). Filed for UI-3 and the lead in
`docs/requests/sig3-ai-dive-node.md`.

### 6. The lead's answers (questions 2 to 5)

- **2, strike ranking: done.** A planter with a pending charge on an own unit counts ×1.5 in the strike ranking too
  (`sig3StrikeWeight`, `PowerContext.sig3StrikeBp`, V+), so a strike aims at the thrower: in the rules test a strike
  goes at the Sticky Bomber with the weight and at a Radio Operator beside it without. Cost: 0 of 144 Modern General
  matches differ (the strike rarely has a planter in reach), so it costs nothing.
- **3, the split's halves:** half the gold, unchanged.
- **4, the stopper bonus:** no AI rule (the overrun read is removed as well, above).
- **5, the split's diver trigger:** it leaves the tier table, as shipped since round 5.

### 7. The tests, switched from the fixtures

The fake drop-3 content (`fakeDrop3`, `fake3`, `fake3Book`, `fake3Without`) is gone from `sig3Helpers.ts`;
`signatures3.rules.test.ts` runs on `contentFor({ signatures: 3 })` (30 tests, with the Epic ask, the strike ranking
and the removals), and `signatures3.real.test.ts` checks C3b's Future facts next to C3a's (the Barrier Trooper's
hardlight, the Saboteur's switch, both heal tags, the Hermit's pulse, the Titan's and the Strafer's glints, the
Bandit's Overrun). `sig3OffContent` and `stripSig3` stay until GATES-3's `jobs.ts` hook lands (it has not).

## Round 5 FIX (REVIEW-D3S at bbb13ba0)

**1. The narrowed split still helped the diver.** Confirmed by REVIEW-D3S and the orchestrator's verifier on wins:
narrowed to the diver's reach, the split left dive damage flat but let `mono_dive` win more often (the split alone
18 against 5 flipped matches; pooled with fresh seeds 22 against 7, p = 0.008). My round 4 probe seated the proxy on
side 0 only and read dive damage, so it missed this.

- *Fix.* The diver trigger is off. `splitWanted` (`sig3.ts`) now fires only on a Moon Whale on the lane or a Clock
  Titan whose cycle reads ready; it no longer reads the own front. The rules test now checks that a ready diver never
  splits the wave (in reach, out of reach, a strafer, a spent one) and that an unlit Clock Titan does not either.
- *The lead.* `docs/requests/sig3-ai-split-wave.md` now carries the win numbers and asks the lead to confirm that the
  diver trigger leaves the tier table. It comes back only with a measured gain. Question 5 is updated.
- *The A/B after the fix* (the shipped code; the probe in the appendix, now with the proxy on alternating sides:
  side 0 on even seeds, side 1 on odd; n 96 a cell, paired seeds, 1,440 matches an arm; dive damage per match against
  all rules off; the split column is gone because the split no longer fires on Modern):

| Bot, plan, seeds | Tier | Estimate | Anti-air ×1.25 | No form-up | Hold break | All on | `mono_dive` score, off → on (flips to proxy / to bot) | Base damage taken, off → on |
|---|---|---|---|---|---|---|---|---|
| Warden, baseline plan, seeds 8100+ | V | +1% | −3% | +0% | +0% | −2% | 5.2% → 5.2% (1 / 1) | −5% |
| Warden, baseline plan, seeds 8100+ | VII | +0% | −4% | +0% | −1% | −4% | 3.1% → 3.1% (0 / 0) | −1% |
| Warden, baseline plan, seeds 8100+ | IX | +0% | −9% | +0% | +0% | −9% | 3.1% → 3.1% (0 / 0) | −14% |
| Warden, baseline plan, seeds 7100+ | V | +0% | −5% | +0% | +0% | −5% | 10.4% → 10.4% (0 / 0) | −4% |
| Warden, baseline plan, seeds 7100+ | VII | +0% | +1% | −1% | +0% | +1% | 8.3% → 7.3% (0 / 1) | −7% |
| Warden, baseline plan, seeds 7100+ | IX | −1% | −4% | +0% | −3% | −8% | 1.0% → 1.0% (0 / 0) | −12% |
| Warden, its War Plan, seeds 9100+ | V | +1% | −11% | +0% | +0% | −9% | 7.3% → 7.3% (2 / 2) | −4% |
| Warden, its War Plan, seeds 9100+ | VII | +0% | −1% | +0% | −3% | −3% | 12.5% → 14.6% (2 / 0) | +3% |
| Warden, its War Plan, seeds 9100+ | IX | +1% | −6% | +0% | −1% | −7% | 3.1% → 4.2% (1 / 0) | −4% |
| Boomsworth, its War Plan, seeds 9100+ | V | +0% | −2% | +0% | +0% | −1% | 1.0% → 1.0% (0 / 0) | −4% |
| Boomsworth, its War Plan, seeds 9100+ | VII | +0% | −2% | +0% | +0% | −2% | 0.0% → 0.0% (0 / 0) | −1% |
| Boomsworth, its War Plan, seeds 9100+ | IX | +0% | +1% | +0% | +0% | +0% | 2.1% → 2.1% (0 / 0) | +0% |
| Echo, baseline plan, seeds 8100+ | V | −1% | −2% | +0% | +0% | −3% | 0.0% → 0.0% (0 / 0) | −5% |
| Echo, baseline plan, seeds 8100+ | VII | +0% | −2% | +0% | +0% | −2% | 1.0% → 1.0% (0 / 0) | +0% |
| Echo, baseline plan, seeds 8100+ | IX | +1% | −1% | +0% | −4% | −3% | 0.0% → 0.0% (0 / 0) | −4% |

  All rules on: dive damage lower in 13 of 15 cells, flat in 1 and +1% in 1 (mean −3.8%). Over the 1,440 paired
  matches the proxy scores 3.89% off and 4.03% on: 6 matches turn its way and 4 the bot's (sign test p = 0.75). The
  anti-air ×1.25 alone also flips 6 and 4; the estimate, no form-up and the hold break alone flip none. The bot's base
  takes less damage in 12 of 15 cells. REVIEW-D3S's arm "every rule but the split" (6 against 4, p = 0.75) and the
  verifier's "diver trigger off" (12 against 7, p = 0.36) agree: no significant cost left (round 6 pools the three
  fresh samples of the shipped behaviour: 24 against 13, p = 0.10, mostly the anti-air cell, with dive and base damage
  lower in each).
- *Corrected in "Round 4 FIX" below.* "The proxy never wins more" was wrong (that probe seated it on side 0 only),
  "costs about nothing" was about dive damage only, and "no form-up never fires" was wrong: it reads in every cell
  with V+ plans on (631 reads in REVIEW-D3S's on arms), early in a match before the first anti-air is out, with no
  measurable effect.

**Nits.**

- *The direction test's margin.* `signatures3.real.test.ts` now allows two Bazookas of slack
  (`on.bazooka >= off.bazooka - 2`). With the split's diver trigger off it reads 48 against 46 Bazookas and 1.9% more
  dive damage (limit 5%); with the cap put back it still fails ("expected 40 to be greater than or equal to 44").
- *Alternating sides.* The probe seats the proxy on side 0 on even seeds and side 1 on odd (`ALT=1` in round 5; the
  default since round 6) and counts flipped matches against the off arm. `SPLITV=any` and `SPLITV=reach` replay the
  removed diver triggers. With the split arm alone (`ARMS=off,split`, Warden VII, seeds 8100+, n 16), `any` gives
  +30% dive damage and doubles the proxy's score (6.3% → 12.5%); with all rules on, REVIEW-D3S's round 6 rerun gives
  +22% and the same scores.
- *No form-up.* The round 4 line is corrected (above).

**Checks this round:** tsc on both configs and lint clean; src/ai, the goldens, the content signature test and
tools/test (81 files, 1,017 tests); the full vitest (591 files passed, 1 skipped; 11,539 tests passed, 3 skipped);
`npm run build` OK.

## Round 4 FIX (REVIEW-D3S at 46cd8611, real sim on C3a's Modern)

**1. The dive answers made the bot weaker against divers.** Confirmed, found the cause, and fixed it.

- *Method.* GATES-3's `mono_dive` proxy (`createProxy3`, the divers-only plan) against the bot, `w1.modern`,
  signatures 3, level 7, paired seeds. Each dive rule is switched off or on by itself in the test process (the
  probe in the appendix replaces the rule functions of `sig3.ts` for the bot; the production code has no switch):
  the dive estimate (`diveThreatExtra`), the anti-air ×1.25 (`sig3Cell`), the split (`splitWanted`), "no form-up"
  (`diverOverhead`) and the hold break (the VII+ tap). "Off" is all five off; REVIEW-D3S showed that arm equals the
  off content (`sig3OffContent` plus `stripSig3`) at VII. Measures per match: damage the bot's troops took from
  dive strikes (the hits of a diver on its strike tick), the proxy's wins, and the base damage the bot took.
- *Before the fix* (Warden, baseline plan, seeds 8100+, n 32, dive damage against off): the ×1.25 alone +40%, +40%
  and +6% at V, VII and IX; the split alone +7%, −3%, −6% here, but +5% to +34% in 8 of 9 cells over the other seed
  set and the two War Plans; estimate, no form-up and hold break about 0.
- *The cause of the ×1.25.* The cell was capped at 1. C3a's Bazooka Trooper scores 10,000 against the Dive Bomber (the
  cap) and the Rifleman 7,933, so ×1.25 gave the Bazooka nothing and the Rifleman 9,916. The bot swapped its best
  anti-air for the weaker one: 7.3 Bazookas and 7.6 Riflemen a match with the rule on, against 9.1 and 4.8 off (Warden
  VII). Riflemen are hit by dives more than twice as often (8.0 against 3.6 hits a match), and divers do not die more
  (5.6 against 5.5 a match). The Bazooka deals 76% of the damage the bot does to divers (off). Fix: ×1.25 without the
  cap, so the answers keep their order (`sig3Cell`; the EMP switch's ×1.25 too, for the same reason). The brain reads
  a counter score above 1 as it is (it only multiplies it). I tried two other forms: capping the summed score instead
  (no change: a sample of divers only still caps the Bazooka) and weighting the diver ×1.25 in an anti-air card's
  sample (no change against divers only).
- *The split.* The design's own rule (V+: split a banked wave while an enemy diver that reads primed is on the lane).
  Likely cause: a dive marks only standing troops, and the troops at the front stand either way (A18.17.18: "split
  waves merge again at the front"), so holding half the wave back only weakens the push for a while. Tuned inside the
  design: the diver trigger now needs the diver to reach the own front (its search reach from the own front-most
  ground troop, the own gate when none is out). Narrowed, its dive damage is flat (+0.5% on average) and it gains
  nothing measurable (corrected in round 5: it still cost wins, and its diver trigger is now off). The numbers and a
  recommendation to drop the diver trigger are with the lead (`docs/requests/sig3-ai-split-wave.md`); the Clock Titan
  and Moon Whale triggers are unchanged and wait for C3b.
- *After the fix* (the shipped code; dive damage per match against all five rules off; the two last columns compare
  all rules off with all on):

| Bot, plan, seeds | Tier | Estimate | Anti-air ×1.25 | Split | No form-up | Hold break | All on | `mono_dive` wins, off → on | Base damage taken, off → on |
|---|---|---|---|---|---|---|---|---|---|
| Warden, baseline plan, seeds 8100+ (n 32) | V | +4% | -1% | +3% | +0% | +0% | +14% | 9.4% → 9.4% | -8% |
| Warden, baseline plan, seeds 8100+ (n 32) | VII | +0% | +4% | +1% | +0% | +0% | +3% | 9.4% → 9.4% | -3% |
| Warden, baseline plan, seeds 8100+ (n 32) | IX | +0% | +0% | -2% | +0% | -1% | +0% | 3.1% → 0.0% | -21% |
| Warden, baseline plan, seeds 7100+ (n 32) | V | +2% | -6% | +4% | +0% | +0% | +3% | 18.8% → 15.6% | -13% |
| Warden, baseline plan, seeds 7100+ (n 32) | VII | +0% | -3% | +5% | +0% | +0% | +4% | 3.1% → 0.0% | -22% |
| Warden, baseline plan, seeds 7100+ (n 32) | IX | -1% | -4% | +1% | +0% | -4% | -7% | 0.0% → 0.0% | -12% |
| Warden, its War Plan, seeds 9100+ (n 24) | V | +0% | -19% | -4% | +0% | +0% | -15% | 4.2% → 4.2% | +5% |
| Warden, its War Plan, seeds 9100+ (n 24) | VII | +0% | -5% | +1% | +0% | +0% | -11% | 4.2% → 4.2% | -2% |
| Warden, its War Plan, seeds 9100+ (n 24) | IX | +0% | -5% | +0% | +0% | +0% | -6% | 0.0% → 0.0% | -7% |
| Boomsworth, its War Plan, seeds 9100+ (n 24) | V | +3% | -15% | +7% | +0% | +0% | +6% | 0.0% → 0.0% | +4% |
| Boomsworth, its War Plan, seeds 9100+ (n 24) | VII | +0% | +0% | -3% | +0% | -4% | -6% | 4.2% → 0.0% | -21% |
| Boomsworth, its War Plan, seeds 9100+ (n 24) | IX | -1% | +1% | +0% | +0% | +0% | +0% | 4.2% → 4.2% | -1% |
| Echo, baseline plan, seeds 8100+ (n 32) | V | +0% | -7% | +0% | +0% | +0% | -5% | 0.0% → 0.0% | -2% |
| Echo, baseline plan, seeds 8100+ (n 32) | VII | +1% | -1% | -5% | +0% | +0% | -4% | 0.0% → 0.0% | -2% |
| Echo, baseline plan, seeds 8100+ (n 32) | IX | +3% | -3% | +0% | +0% | -4% | -3% | 0.0% → 0.0% | -6% |

  All rules on: dive damage lower in 8 of 15 cells, flat in 2 and higher in 5 (at most +14%, Warden V on one seed
  set; +3% on the other); the mean is −1.8% (it was higher in 16 of 17 cells in the review). The proxy's score here
  is with it on side 0 only and does not rise in any cell (fewer wins in 4), but round 5 shows that the narrowed split
  did cost wins with the proxy on alternating sides; the bot's base takes less damage in 13 of 15. "No form-up" does
  fire (corrected in round 5), with no measurable effect.

**Nits.**

- *Epics in General play.* Ledger never fields the Bulldozer and Warden never fields the Dive Bomber (REVIEW-D3S's
  count, the existing train scoring on live and drop 2 alike). Raised with the lead and CONTENT-3 in
  `docs/requests/sig3-ai-epic-plans.md`; "Dives are rare" below now names the Bulldozer too.
- *A direction pinned.* `signatures3.real.test.ts` now plays a divers-only side (the Dive Bomber trained whenever
  affordable; `mono_dive` in miniature, kept in src because the app's typecheck must not reach `tools/`) against
  Warden VII on 8 seeds, with the rules on and off. It asserts that the bot trains at least as many Bazooka Troopers
  with the rules on, and takes at most 5% more dive damage. The fix gives 47 against 46 Bazookas and equal dive
  damage; with the cap back the test fails (41 against 46, 18% more dive damage).
- *"What moves"* now names its sample and is rerun wider (240 paired matches, below).
- *`sig3OffContent` against GATES-3's `drop3OffBook` and `stripDrop3`.* Kept until the `jobs.ts` hook lands; then
  the tests switch to GATES-3's (noted under "Not done yet").

## Round 1 FIX (REVIEW-D3S at b6259a5)

1. **The tests pin the design's numbers.** The expectations are now literals from A18.17.18: ×1.25 for both counter
   cells (each checked below the cap, so the factor shows), ×1.5 for the dive estimate, the planter and the pulse mark,
   4 s for the EMP window, 3 s (60 ticks) between the split's halves, 3 troops for the hold break, 300 lu (+ 20) for
   the EMP ball. The planter and the mark weight are tested through the brain's own `powerCtx` (tier V on, IV and drop
   2 off; the mark after two decisions that see the own Hermit's glint go out), and they move the power's value. A new
   tap test sends the bot back to Hold at the 80th tick after the EMP tap lands although the wall stays off. Your four
   surviving mutations now fail, and so do `MARKED_POWER_BP`, `DIVE_THREAT_BP`, `HOLD_BREAK_MIN` 3 → 2 and
   `EMP_BALL_LU` 300 → 200 (each run against `signatures3.rules.test.ts`, 31 tests).
2. **The drop-3 logic lives in `sig3.ts`.** Moved out of `brain.ts`: the tap state machine (`sig3Taps`, `commitTap`),
   the hardlight ball's flag (`empBallSpot`), the living-first reorder (`livingFirstOrder`) and the power weight
   (`sig3PowerWeight`); `DecisionTrace.sig3` is `Sig3Read` from `sig3.ts`. The stance block is back in its old shape
   (`falling` and `wantHold` inside the `if`, no `defendingFlag`); `brain.ts` keeps one call per hook and goes from
   +225 to +97 lines against `main-ipy06f`. One behaviour change came with it: a running tap now always goes back to
   Hold when it is over (before, it stayed on Charge when the plain stance read no longer wanted Hold). A tap restores
   the Hold it interrupted; the plain stance logic decides again after its dwell.

Nits:
- **Last Stand stays on top**: while a tap is offered or due, Last Stand scores `TAP_LAST_STAND_SCORE`, one above the
  tap (question 1 withdrawn).
- **Who re-records the identity rows**: the header of `signatures3.identity.test.ts` now names it (the track whose
  change moves a row, in the same commit, with the reason on the row; the lead approves in that track's review).
- **Checks this round**: both `tsc` configs clean; `npx eslint src/ai tools` clean; src/ai, the goldens, the content
  signature test and tools/test pass (68 files, 880 tests). `npm run lint` on the whole tree reports 48 errors, all in
  `.ts` files under `docs/design-history/item55-audit-2/design/` and `docs/reviews/d1r2-ui/` that came with
  `main-ipy06f` (da20787, "item 55 audit 2"), none in this branch's paths; for whoever owns the lint config or those
  files.
- **GATES-3's "nothing is cleared" test** fails once this branch is merged (it then clears `sig3Active`). That is
  GATES-3's to update; whoever merges second should expect it.

## What was built

| Commit | What |
|---|---|
| (first) | Book facts, observation fields, tier columns, `src/ai/sig3.ts`, the brain, counter and power hooks |
| (first) | `sig3Helpers.ts` (fake drop 3, gone since round 7), `signatures3.rules.test.ts` (29 tests; 30 on the real drop 3 since round 7), `signatures3.identity.test.ts` (7 matches) |

### The switch

Every rule checks `CardBook.sig3Active` (via `sig3On`), which is true only when some card carries a drop-3 fact:
`AttackDef.fuse`, a `dive` ability, `cover.hardlight`, `emp.hardlightOffMs > 0`, `heal.tags`, a `timeStop` that
applies a `mark` status (the pulse), or `SignatureDef.primed`. Three facts are annotations only and never make a card
a signature card on their own, because live and earlier content already have them: `deathBlast` (`onDeathExplode`),
`timeStop` (`freezeMs > 0`) and `overrunSize` (drop 2's `overrun.maxSize`). Live, drop-1 and drop-2 books read
`sig3Active` false and carry no drop-3 fact on any card (tested).

### The book (`book.ts`) and the view (`view.ts`)

- `SigCard` gains `fuse`, `dive { shape, half, search, telegraphTicks }`, `hardlight`, `empSwitch { radius, offTicks }`,
  `healTags`, `pulse { radius, markTicks, markBp }`, `primed`, and the annotations `deathBlast`, `timeStop`,
  `overrunSize`. `UnitCard` gains `tags` and `size` (plain card data, needed for heal tags, mechs and overrun limits).
  `formationBreaker` also counts a dive (the Strafer; the Dive Bomber already counted as a bomber).
- `SeenUnit` gains the four observation fields, only when present: `fuse { tick, by }`, `diving { p, half, impactTick }`
  (half in milli-lu), `coverOff` and `primed`.

### The tier columns (`tiers.ts`)

`sig3Answers` from III, `sig3Plans` from V, `sig3Timing` from VII (A18.17.18's three bands).

### The rules (`sig3.ts`), and where the brain uses them

| Tier | Rule | How |
|---|---|---|
| all | A diver in its telegraph ×1.5 in the pressure sum | `diveThreatExtra`: its locked point within the pressure radius with an own ground troop under it; the ×1 it already counts where it flies is not counted twice |
| III+ | The Sticky Bomber trains with or after a front | `fuseTrainBonus`: −8,000 while no fronting ground troop is out or queued |
| III+ | Anti-air ×1.25 against a scouted diver | `sig3Cell` in `counterScore`, sample flag `diver` from the book (the EMP switch's ×1.25 against hardlight: removed in round 7) |
| III+ | A plan's healer matches its army's tags | `healTagsBonus`: −6,000 while no own troop (out or queued) carries the healer's tags |
| any tier, a taught lesson only (round 8) | Once an age, the lesson's drop-3 Epic is fielded (the Epic ask) | `Sig3Track.epicAsk`: A16.3's counter goal for the card, 30 s at a time until it is out or queued, and `epicAskBonus` +30,000 on its train while the ask runs; dropped while all-in, urgent, with an enemy within 300 lu of the gate or another counter goal |
| V+ | A planter ×1.5 in a power's value and in the strike ranking (round 7) | `PowerContext.sig3Bp` and `sig3StrikeBp`: the enemies named as `by` on own units' pending fuses |
| V+ | No Hold to form up under a diver without own anti-air | `holdToFormUp` returns false while `diverOverhead` |
| V+ | Living troops ahead of mechs into a scouted EMP | `livingFirstWanted` (EMP on the lane or on the public Scouted list; own front-most ground troop a mech or none; no living troop queued) lifts the best living train above the best mech train, in a banked wave or a burst |
| V+ | Split a banked wave against a primed Clock Titan or a Moon Whale (the diver trigger is off since A3 round 5) | `Sig3Track.splitGate`: the first half (half the gold) goes as a wave, then 3 s without trains, then the second half within 10 s; one split per spending spree |
| VII+ | Break the hold under a locked bomb | A Charge tap (kind `dive`) when a bomb's locked point covers at least 3 own held, unengaged ground troops and a command landing next tick leaves enough ticks for the slowest of them to walk `halfLu`; never for a strafe; back to Hold once the bomb has landed and at least the 3 s stance gap has passed |

Removed in round 7 (no outcome moved on C3b's Future; "The Future on the real sim"): the EMP switch ×1.25 against a
hardlight wall (III+), the overrun base-threat read (III+), the Charge tap into a switched-off wall (V+), a power on
the Sky Hermit's marks (V+), the hardlight ball's flag limit (VII+) and the cycle bait (VII+).

Every stance rule only offers a command while `View.stanceReady`, so the stance gap (`AI_STANCE_GAP_TICKS` 60),
the reaction floor, the decision interval and the snapshot delay all hold. The generals' plan swaps are CONTENT-3's
data (`PlanSwap`), nothing in the AI. No raid guard.

## Decisions (also in `docs/decisions.md`, "Signatures drop 3 (AI-3)")

1. **The dive estimate at every tier.** A18.17.18 puts "Estimates" outside the tier table, like drop 1's charging ×2,
   so it applies at every tier on drop-3 content.
2. **Taps outrank every other action but Last Stand** (`TAP_SCORE`). A tap costs no gold and its window is a second or
   two; urgent trains scored up to about 52,000 in the test scenes and would have delayed it past the bomb. Trains and
   casts wait one decision interval. A tap that the lane does not show within 2 s (the command never landed) is
   dropped. While a tap runs, the plain stance and flag logic stay out of it, and it goes back to Hold when over.
3. **The split is a gold split.** The brief says "split a banked wave (at least 3 s apart)": the first half is half
   the gold at the start, then a 3 s pause, then the rest as a wave within 10 s.
4. **Pulse marks are inferred** (the mark weight was removed in round 7). The observation has no mark field, so the bot reads its own Hermit's glint going out
   and counts a mark conservatively (its duration minus one decision interval).
5. **The sweeper read** (the Moon Whale) is limited to Legendary `followBehind` cones in ages that carry drop-3 facts,
   so the Lindworm and older cones keep drop 2's play on a drop-3 content.
6. **The hardlight ball's limit** (removed in round 7) clamps the flag both when the bot takes Hold and when it moves the flag; below the
   nearest legal flag it does not hold.
7. **The planter and mark weights acted through the power's value only** (until round 7: the planter now also counts in the strike ranking, the mark weight is gone). The strike target ranking (`strikeK`) is
   unchanged, so a strike picks a planter only when it is also among the best targets by the old ranking (a limitation;
   see the questions).
8. **Lesson 3** (Cover, hardlight Cover and stagger fronts count in the held-ball read) needed no change:
   `shieldWall` reads every `cover` ability (hardlight included) and `lineFrontValue` reads `cover` and `shove` (the
   Assault Gun's splash stagger, the Deckhand's bash). Tested on the fake content.

## Measurements

- `signatures3.identity.test.ts`: 7 fixed bot-vs-bot matches recorded on `main-ipy06f` 9c12174 and replayed on this
  branch with the same command stream and final hash: live `w1.modern` and `w1.future`, drop-1 `short`, drop-2
  `w1.gunpowder`, `w1.industrial`, `w1.modern` and `standard`.
- `signatures.live.test.ts` (12 matches and 6 fuzz cases) and the other AI tests pass unchanged; `golden.test.ts` and
  `src/content/test/signatures.test.ts` pass.
- Two whole matches on the fake drop-3 content (`w1.modern`, `w1.future`, tiers VII and IX) end and replay to the same
  hash. The sim has only the M0 stubs, so these show only that nothing throws and the rules stay deterministic.

### On the real sim (C3a, `contentFor({ signatures: 3 })`, `w1.modern`)

- **The facts.** C3a's book carries exactly the drop-3 facts the fake helper patched in for the five Modern drop-3
  cards (the Sticky Bomber's Fuse, the Dive Bomber's bomb dive and glint, the Bulldozer's medium Overrun, the Sandbag
  Carrier's Cover, the Assault Gun's stagger); `signatures3.real.test.ts` checks the kinds the rules key on, not the
  numbers, so CONTENT-3's tuning does not break it. C3a also gives Modern drop-1 and drop-2 signatures the fake lacked
  (Bazooka Shatter, Behemoth Hardened, Commando Raider, Ghillie Aimed, Tankette Momentum); the rule tests do not
  depend on them.
- **The records reach the bots.** The observation carries `fuse`, `diving` and `primed` on the real sim (counted in a
  scratch run: up to 1,560 unit-ticks with `fuse` and 640 with `diving` a match); `coverOff` waits for the Future's
  hardlight cards.
- **Determinism.** 16 General matches (Rook, Twins, Boomsworth, Warden, Ledger and Moss on their War Plans, tiers III
  to IX, 2 seeds each) and 18 with a drop-3 card forced into the epic slot all replay to the same hash and commands.
- **What moves.** A/B against the AI with drop 3 off for one side (`sig3OffContent` plus `stripSig3`, the full strip
  list below). Sample (round 4, the current code): 10 General pairings (Rook-Boomsworth both ways, Warden-Twins both
  ways, Ledger-Moss both ways, Boomsworth-Warden both ways, Echo-Rook, Ledger-Warden) × tiers III, V, VII and IX
  (both sides the same) × seeds 501-503, each played on and with each side off in turn: 240 paired matches. The off
  side played differently in 25 of 240, and the winner changed in 3. By the off side's General: Rook 13 of 36, Twins
  9 of 24, Boomsworth 2 of 48, Warden 1 of 60, Ledger, Moss and Echo 0. So on Modern the drop-3 AI shows mostly as
  the planters' train timing. (Round 3's narrower sample, 16 matches, found 11 of 16 on the planting side and no
  flips; REVIEW-D3S's 240-match sample on other seeds found 25 changed streams and 10 flips.)
- **Dives and overruns are rare in bot play** (as REVIEW-D3S found; Ledger never fields the Bulldozer, Warden never the
  Dive Bomber, `docs/requests/sig3-ai-epic-plans.md`): even with the Dive Bomber forced into the plan, it was trained
  in 1 of 9 matches (8 dives). Every dive hit a side on Charge, so the hold break (a VII+ tap from Hold) never had a
  case; the split (V+, against a primed diver with a banked wave; that trigger is off since round 5) did not trigger
  either. Neither is a fault: both need a held ball under a bomb, which the Generals' Modern play seldom makes. G6's
  forced scenario (a held wall on Hold, ruling REVIEW-D3S 1) is where they will show.
- **`overrun_rush` on C3a's Modern** (the same proxy as below, against Echo, n = 20): Bulldozer with Infantry 20% and
  the Bulldozer alone 15% at tier VII; the Bulldozer alone 0% at tier III; 15% at tier VII with the signature rules
  off (GATES' current `sigOff`). Under the 25% bar, at smoke size.

### `overrun_rush` at smoke size (the done criterion; details and method in `docs/requests/sig3-ai-board-bandit.md`)

On the fake drop-3 content, against Echo at tier VII, n = 10 each (a scratch script over GATES' `playJob`, the
`tunnel_rush` mono strategy with a tray of only the rushing cards): Modern's Bulldozer with Infantry 20%, the
Bulldozer alone 20% (both under the 25% bar, at smoke size). A Future fixture with the Board Bandit at item 15's merge
factor: **100%** (6 of 6 against tier X, 10 of 10 with the AI's signature rules off); the same Bandit without Overrun
60%; a White Knight rush 0%. So the Bandit's row rushes on this fixture with or without the AI's rules, and Overrun
takes it from 60% to 100%. A stopper train bonus, tried in a scratch copy up to +30,000, did not move it (the bot
still trained mostly White Knights), so I did not keep it. The request asks the lead to read it again on C3b's real
row and to use A18.17.18's content levers first.

## What "AI off" must strip (for GATES-3, `tools/lib/jobs.ts`)

Observation fields (`stripSignatures`): `units[].fuse`, `units[].diving`, `units[].coverOff`, `units[].primed`.

Book (`sigOffContent`): `sig3Active = false`. The per-card drop-3 facts (`fuse`, `dive`, `hardlight`, `empSwitch`,
`healTags`, `pulse`, `primed`, `deathBlast`, `timeStop`, `overrunSize`) live on `SigCard`, so the existing
`u.sig = null` already clears them, and with them the sample flags, the sweeper set and every rule that reads a card.
Two plain card facts stay, on purpose: `UnitCard.tags` and `size` (card data every content has, read by no rule while
`sig3Active` is false), and `formationBreaker`, which keeps the Strafer's dive bit as it keeps drop 1's shove bit; it
acts only against observed formations, which `stripSignatures` already removes.

## Not done yet

- GATES owns `tools/lib/jobs.ts`, whose `sigOff` does not yet clear `sig3Active` or strip the drop-3 observation
  fields (GATES-3's `drop3OffBook` and `stripDrop3` do, in `tools/signatures/drop3AiOff.ts`). Once the hook lands,
  AI-3's tests switch from `sig3OffContent` and `stripSig3` to those.
- The Moon Whale's split and the Strafer's and the Bug Nanny's play wait for a War Plan that holds them
  (`docs/requests/sig3-ai-epic-plans.md`).

## Questions for the lead

1. ~~Tap priority~~: answered in round 1 (Last Stand stays on top).
2. ~~Strike targeting~~: answered (yes); done in round 7.
3. ~~The split's halves~~: answered (half the gold).
4. ~~The Board Bandit's stopper bonus~~: answered (no AI rule; the content change did it: 10.4% and 2.1%).
5. ~~The split's diver trigger~~: answered (it leaves the tier table).
6. ~~The Epic ask~~: ruled (round 8): only where a match teaches the lesson.
7. ~~The Dive lesson~~: 10 and 11 of 16 on fresh seeds with the lesson's token; it waits for the two lines in
   `docs/requests/sig3-ai-teach-lesson.md` and UI-3's patch.

## Summary

Phases done: the rules on fake observations (all tiers); the switch and its identity proof; review round 1 fixed
(round 2 PASS); the real-sim phase on Modern (K3a, K3b, C3a); review rounds 4 to 6 fixed (the dive answers against
`mono_dive`); round 7, the Future on the real sim (C3b): the Epic ask, the planter in the strike ranking, six rules
removed, the tests on the real drop 3, the Board Bandit's `overrun_rush` at 10.4% and 2.1%, and the Dive lesson's
count; round 8, the ask out of General play (only a taught lesson), S2-1, 576 fresh matches at 6 against 7, and
T3's per-gold table. Behind the switch: every drop-3 rule (`sig3Active` is true only in `contentFor({ signatures: 3 })`; the live
game, drops 1 and 2 are hash-identical). Open: the two lines that pass a level's lesson to its bot
(`sig3-ai-teach-lesson.md`) and the Generals' plans (`sig3-ai-epic-plans.md`). Last pushed commit: see the Status list.

## Appendix: the `overrun_rush` smoke script

Save it as `docs/signatures/reports/overrun-smoke.ts` (the imports are relative to that folder) and run it from the
repository root with `npx tsx docs/signatures/reports/overrun-smoke.ts <n> <tier>` (`ONLY=<label part>` picks rows,
`SIGOFF=1` turns the bot's signature rules off). Kept here because `tools/` is GATES' path.

```ts
// overrun_rush at smoke size (A18.17.18 G5 proxy, AI-3's done criterion) on the fake drop-3 content.
// Proxy: the mono pattern on Charge (tunnel_rush's strategy; no tunneler in these ages, so it trains its tray at
// random) with a tray of only the overrunner (+ infantry on Modern), vs Echo at tier VII on the baseline plan.
import type { AgeId, CardId, CompiledContent, Loadout } from '../../../src/contracts';
import { fake3 } from '../../../src/ai/test/sig3Helpers';
import { playJob, type MatchJob } from '../../../tools/lib/jobs';
import { loadBots } from '../../../tools/lib/modules';
import { baselinePlan, clonePlan, type Plan } from '../../../tools/lib/plans';

function rushPlan(c: CompiledContent, tray: Partial<Record<AgeId, CardId[]>>): Plan {
  const plan = clonePlan(baselinePlan(c));
  for (const [age, l] of Object.entries(plan) as [AgeId, Loadout][]) {
    const want = tray[age];
    const units: (CardId | null)[] = want ? [...want] : l.units.filter((id) => id && c.units[id]?.group === 'infantry' && c.units[id]?.rarity === 'common' && !c.units[id]?.abilities.some((a) => a.kind === 'raider' || a.kind === 'tunnel'));
    while (units.length < l.units.length) units.push(null);
    l.units = units as Loadout['units'];
  }
  return plan;
}

const futureFixture: CompiledContent = (() => {
  const c = structuredClone(fake3) as CompiledContent;
  const u = c.units.void_skimmer;
  if (!u) throw new Error('no board bandit');
  // Item 15's merge brings Cosmic cards into the Future at x 33,200 / 44,800 (DESIGN A18.17.18 roster); the drop-3 row
  // drops its vsBaseDamage.
  const m = (x: number) => Math.trunc((x * 33200) / 44800);
  c.units.void_skimmer = { ...u, age: 'future', hp: m(u.hp), attacks: u.attacks.map(({ vsBaseDamage: _v, ...a }) => ({ ...a, damage: m(a.damage) })) };
  return c;
})();

const futureNoOverrun: CompiledContent = (() => {
  const c = structuredClone(futureFixture) as CompiledContent;
  const u = c.units.void_skimmer;
  if (!u) throw new Error('no board bandit');
  c.units.void_skimmer = { ...u, abilities: u.abilities.filter((a) => a.kind !== 'overrun') };
  return c;
})();

async function main(): Promise<void> {
  const bots = await loadBots();
  const n = Number(process.argv[2] ?? 20);
  const tier = Number(process.argv[3] ?? 7);
  const rows: [string, string, Partial<Record<AgeId, CardId[]>>][] = [
    ['modern bulldozer+infantry', 'w1.modern', { modern: ['bulldozer', 'trench_raider', 'sandbag_carrier'] }],
    ['modern bulldozer only', 'w1.modern', { modern: ['bulldozer'] }],
    ['future board bandit', 'w1.future', { future: ['void_skimmer'] }],
    ['future control: White Knight rush', 'w1.future', { future: ['photon_knight'] }],
    ['future control: Board Bandit without Overrun', 'w1.future', { future: ['void_skimmer'] }],
  ];
  const age: Record<string, AgeId> = { 'w1.modern': 'modern', 'w1.future': 'future' } as never;
  for (const [label, format, tray] of rows.filter((r) => !process.env.ONLY || r[0].includes(process.env.ONLY))) {
    // The Board Bandit is a Cosmic card on today's content (before item 15's merge): the Future fixture moves it there.
    const c = label.includes('without Overrun') ? futureNoOverrun : format === 'w1.future' ? futureFixture : fake3;
    const plan = rushPlan(c, tray);
    const base = baselinePlan(c);
    let wins = 0;
    let done = 0;
    for (let i = 0; i < n; i += 1) {
      const subject = (i % 2) as 0 | 1;
      const plans: [Plan, Plan] = subject === 0 ? [plan, base] : [base, plan];
      const proxy = { kind: 'proxy' as const, proxy: 'tunnel_rush' as const };
      const bot = { kind: 'bot' as const, generalId: 'echo', tier, ...(process.env.SIGOFF ? { sigOff: true } : {}) };
      const job: MatchJob = { id: i, tag: label, seed: 9000 + i, format, level: 7, plans, seats: subject === 0 ? [proxy, bot] : [bot, proxy], subject };
      const r = playJob(job, bots, c);
      const w = r.summary.winner;
      if (r.error) console.log('ERR', r.error);
      if (i === 0) console.log('  proxy trained', JSON.stringify(r.summary.sides[subject].trained), 'bot trained', JSON.stringify(r.summary.sides[1 - subject]?.trained), 'bot turrets', JSON.stringify(r.summary.sides[1 - subject]?.spent), 'reason', r.summary.reason, 'ticks', r.summary.ticks);
      if (w === subject) wins += 1;
      done += 1;
    }
    console.log(`${label} (${format}, ${age[format]}, vs Echo ${tier}): proxy wins ${wins}/${done} = ${Math.round((wins * 1000) / done) / 10}%`);
  }
}
void main();
```

## Appendix: the dive probe (rounds 4 to 6)

Run from the repo root with a vitest config that extends the repo's and includes only the probe (below). Environment:
`TIERS` (5,7,9), `GENS` (warden), `PLAN` (`base` or `general`), `N`, `SEED`, `ARMS` (off, est, cell, split, noform,
tap, all), `OUT`; `CARDS=1` adds trains, dive hits per card and damage to divers. `VARIANT` (`nocap`, `scorecap`,
`weight`) replays the cell forms tried in round 4, and `SPLITV` (`any`, `reach`) the removed diver triggers of the
split (with the shipped code, leave both unset). The proxy sits on alternating sides by default (side 0 on even
seeds, side 1 on odd), and the flipped matches are counted against the first arm; `SIDE0=1` seats it on side 0 only,
as round 4's runs did. Replace
`<repo>` with the checkout's absolute path and `<scratch>` with the probe's folder.

```ts
// vitest.config.ts (in a scratch folder)
import base from '<repo>/vitest.config';
import { mergeConfig } from '<repo>/node_modules/vitest/dist/config.js';
const c = mergeConfig(base, { root: '<repo>', test: { testTimeout: 0, hookTimeout: 0 } });
c.test.include = [process.env.F ?? '<scratch>/probe.test.ts'];
export default c;
```

```ts
// Real-sim A/B of AI-3's dive rules against GATES-3's mono_dive proxy, each rule alone (A3 rounds 4 and 5).
import { test, vi } from 'vitest';
const G = globalThis as unknown as { ARM: Set<string> };
G.ARM = new Set();
vi.mock('<repo>/src/ai/sig3', async (orig) => {
  const m = (await orig()) as typeof import('<repo>/src/ai/sig3');
  return {
    ...m,
    sig3Cell: (...a: Parameters<typeof m.sig3Cell>) => (G.ARM.has('cell') ? m.sig3Cell(...a) : (a[2].diver === true && !a[2].hardlight ? a[3] : m.sig3Cell(...a))),
    splitWanted: (...a: Parameters<typeof m.splitWanted>) => {
      if (!G.ARM.has('split')) return false;
      // SPLITV replays the diver triggers A3 rounds 4 and 5 removed: 'any' (any ready diver, A18.17.18 as written) or
      // 'reach' (round 4's narrowing: a ready diver within its search reach of the own front). Unset: the shipped rule.
      const v = a[0] as any;
      const ground = v.mine.filter((x: any) => !x.air);
      const front = ground.length ? Math.max(...ground.map((x: any) => x.p)) : 0;
      const diver = (u: any) => u.def?.sig?.dive != null && m.cycleReady(u) && (process.env.SPLITV === 'any' || Math.abs(u.p - front) <= u.def.sig.dive.search);
      return (process.env.SPLITV != null && v.foes.some(diver)) || m.splitWanted(...a);
    },
    diveThreatExtra: (...a: Parameters<typeof m.diveThreatExtra>) => (G.ARM.has('est') ? m.diveThreatExtra(...a) : 0),
    diverOverhead: (...a: Parameters<typeof m.diverOverhead>) => (G.ARM.has('noform') ? m.diverOverhead(...a) : false),
    sig3Taps: (v: never, tr: never, t: { sig3Plans: boolean; sig3Timing: boolean }, ...r: never[]) => (m.sig3Taps as (...x: unknown[]) => unknown)(v, tr, G.ARM.has('tap') ? t : { ...t, sig3Timing: false }, ...r),
  };
});

vi.mock('<repo>/src/ai/counters', async (orig) => {
  const m = (await orig()) as typeof import('<repo>/src/ai/counters');
  const { counterBp } = await import('<repo>/src/ai/book');
  const BP = 10000;
  const variant = (): string | null => (G.ARM.has('cell') ? (process.env.VARIANT ?? null) : null);
  function score(book: any, card: string, sample: readonly any[], breakF: boolean, sig3: boolean, v: string): number {
    const u = book.units[card];
    const breaker = breakF && u?.formationBreaker === true;
    let num = 0, den = 0;
    for (const s of sample) {
      if (s.weight <= 0) continue;
      const fort = book.forts[s.card];
      let cell = fort ? (u ? (fort.kind === 'tower' ? u.vsTowerBp : u.vsStructureBp) : BP / 2) : counterBp(book, card, s.card);
      if (breaker && s.formed === true) cell = Math.min(BP, Math.trunc((cell * m.FORMATION_BREAK_BP) / BP));
      let w = s.weight;
      if (sig3 && s.diver === true && u?.hitsAir) {
        if (v === 'nocap' || v === 'scorecap') cell = Math.trunc((cell * 12500) / BP);
        else if (v === 'weight') w = Math.trunc((w * 12500) / BP);
      }
      if (sig3 && s.hardlight === true && u?.sig?.empSwitch) cell = Math.min(BP, Math.trunc((cell * 12500) / BP));
      num += cell * w; den += w;
    }
    const out = den > 0 ? Math.trunc(num / den) : BP / 2;
    return v === 'scorecap' ? Math.min(BP, out) : out;
  }
  return {
    ...m,
    fCounter: (ctx: any, card: string) => {
      const v = variant();
      if (!v) return m.fCounter(ctx, card);
      const cur = score(ctx.book, card, ctx.now, ctx.breakFormations === true, ctx.sig3 === true, v);
      if (!ctx.next || ctx.next.length === 0) return cur;
      const nxt = m.counterScore(ctx.book, card, ctx.next);
      return Math.trunc((cur * (BP - m.PREDICT_BLEND_BP) + nxt * m.PREDICT_BLEND_BP) / BP);
    },
  };
});
import type { CardId, CompiledContent, SimEvent, Side } from '<repo>/src/contracts';
import { createSim } from '<repo>/src/sim';
import { contentFor } from '<repo>/src/content/drops';
import { HeadlessMatch } from '<repo>/tools/lib/driver';
import { matchTickCap } from '<repo>/tools/lib/jobs';
import { loadBots } from '<repo>/tools/lib/modules';
import { baselinePlan, sideConfig, type Plan } from '<repo>/tools/lib/plans';
import { createProxy3, PROXIES3 } from '<repo>/tools/signatures/drop3Proxies';
import { generalPlan } from '<repo>/src/ai/test/sigRuns';

const ALL = ['cell', 'split', 'est', 'noform', 'tap'];
const ARMS: Record<string, string[]> = {
  off: [], est: ['est'], cell: ['cell'], split: ['split'], noform: ['noform'], tap: ['tap'], all: ALL,
  ...(process.env.EXTRA ? JSON.parse(process.env.EXTRA) : {}),
};

test('dive probe', async () => {
  const content = contentFor({ signatures: 3 }) as CompiledContent;
  const bots = await loadBots();
  const tiers = (process.env.TIERS ?? '5,7,9').split(',').map(Number);
  const gens = (process.env.GENS ?? 'warden').split(',');
  const planKind = process.env.PLAN ?? 'base';
  const n = Number(process.env.N ?? 32), seed0 = Number(process.env.SEED ?? 8100);
  const arms = (process.env.ARMS ?? Object.keys(ARMS).join(',')).split(',');
  const lines: string[] = [];
  for (const gen of gens) for (const tier of tiers) {
    const row: Record<string, any> = {};
    for (const arm of arms) {
      G.ARM = new Set(ARMS[arm]);
      const acc = { dmg: 0, score: 0, strikes: 0, hitUnits: 0, baseDmg: 0, ticks: 0, kills: 0, cards: {} as Record<string, number>, hitCards: {} as Record<string, number>, aaDmg: {} as Record<string, number> };
      const owner = new Map<number, string>();
      for (let i = 0; i < n; i++) {
        const seed = seed0 + i;
        const proxySide: Side = process.env.SIDE0 ? 0 : ((i % 2) as Side); const foe: Side = (1 - proxySide) as Side;
        const botPlan: Plan = planKind === 'general' ? ({ ...baselinePlan(content), ...(generalPlan(content, gen) ?? {}) } as Plan) : baselinePlan(content);
        const pc = sideConfig(content, PROXIES3.mono_dive.plan(content), { level: 7, label: 'Proxy', isBot: false });
        const bc = sideConfig(content, botPlan, { level: 7, label: 'AI', isBot: true });
        const sim = createSim({ seed, format: 'w1.modern', content, sides: proxySide === 0 ? [pc, bc] : [bc, pc] });
        const seats = [
          { side: proxySide, controller: createProxy3('mono_dive', content, proxySide, seed, 'w1.modern') },
          { side: foe, controller: bots.create(content, { generalId: gen, tier, side: foe, seed, format: 'w1.modern' }) },
        ];
        const out = new HeadlessMatch(sim, seats).run({ maxTicks: matchTickCap(content, 'w1.modern'), onEvents: (ev: readonly SimEvent[]) => {
          const strikers = new Set<number>();
          for (const e of ev) if (e.e === 'dive' && e.phase === 'strike') strikers.add(e.id);
          if (strikers.size) acc.strikes += strikers.size;
          for (const e of ev) {
            if (e.e === 'unitSpawned') { owner.set(e.id, e.card); if (e.side === foe && !e.summoned) acc.cards[e.card] = (acc.cards[e.card] ?? 0) + 1; }
            if (e.e === 'died' && content.units[owner.get((e as {id:number}).id) as CardId]?.abilities.some((a) => a.kind === 'dive')) acc.kills += 1;
            if (e.e === 'hit' && content.units[owner.get(e.targetId) as CardId]?.abilities.some((a) => a.kind === 'dive')) { const k = e.sourceKind === 'unit' ? (owner.get(e.sourceId) ?? '?') : e.sourceKind; acc.aaDmg[k] = (acc.aaDmg[k] ?? 0) + e.damage; }
            if (e.e === 'hit' && strikers.has(e.sourceId)) { const c = owner.get(e.targetId) ?? '?'; acc.hitCards[c] = (acc.hitCards[c] ?? 0) + 1; }
            if (e.e === 'hit' && strikers.has(e.sourceId)) { acc.dmg += e.damage; acc.hitUnits += 1; }
            if (e.e === 'baseDamaged' && e.side === foe) acc.baseDmg += e.damage;
          }
        } });
        const w = out?.winner ?? null;
        acc.ticks += sim.state.tick;
        const sc = w === null ? 0.5 : w === proxySide ? 1 : 0;
        acc.score += sc; (acc as any).per = [...((acc as any).per ?? []), sc];
      }
      row[arm] = acc;
    }
    const off = row.off ?? row[arms[0] as string]!;
    for (const arm of arms) {
      const r = row[arm]!;
      const rel = off.dmg ? Math.round(((r.dmg - off.dmg) * 100) / off.dmg) : 0;
      let up = 0, down = 0;
      for (let k = 0; k < n; k++) { const d = (r.per[k] ?? 0) - (off.per[k] ?? 0); if (d > 0) up++; else if (d < 0) down++; }
      lines.push(`${gen} ${planKind} T${tier} ${arm.padEnd(10)} proxyScore ${r.score} flips ${up}/${down}`);
      lines.push(`${gen} ${planKind} T${tier} ${arm.padEnd(10)} dmg/m ${(r.dmg / n).toFixed(0).padStart(5)} (${rel >= 0 ? '+' : ''}${rel}%) strikes/m ${(r.strikes / n).toFixed(2)} hits/strike ${(r.hitUnits / Math.max(1, r.strikes)).toFixed(2)} proxy ${((r.score * 100) / n).toFixed(1)}% base/m ${(r.baseDmg / n).toFixed(0)} s/m ${(r.ticks / n / 20).toFixed(0)} diverDeaths/m ${(r.kills / n).toFixed(1)}`);
      if (process.env.CARDS) { const fmt = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, x]) => `${k}:${(x / n).toFixed(1)}`).join(' '); lines.push('   trains ' + fmt(r.cards)); lines.push('   hitBy  ' + fmt(r.hitCards)); lines.push('   dmgToDivers ' + Object.entries(r.aaDmg as Record<string, number>).sort((a, b) => b[1] - a[1]).map(([k, x]) => `${k}:${(x / n / 1000).toFixed(0)}`).join(' ')); }
    }
  }
  (await import('node:fs')).appendFileSync(process.env.OUT ?? '<scratch>/out.txt', lines.join('\n') + '\n');
});
```

## Appendix: the round 7 and 8 probes

Run like the dive probe (a vitest config in a scratch folder that extends the repo's, `F` naming the probe). `probe8`
is the A/B: `PMODE` (`generals` or `proxy:<id>`), `FMT`, `AGE`, `TIER`, `SEEDS` (seed sets of the round robin), `N` and
`GEN` (proxy mode), `ARMS` (`off`, `all` and each rule: `ask`, `divecell`, `holdbreak`, `living`, `heal`, `fuse`,
`split`, `dive`, `strike`), `ASKBOTH=1` (the drop-3 AI on both sides), `TEACH=<lesson>` (every bot's match teaches
that lesson, so the ask runs), `SEEDBASE` (the first seed of the round robin), `STATS=<cards>` (round 8's per-gold
table), `TRAINS=1`, `OUT`. The
removed rules' arms ran on the tree before the removals (the same probe with their mocks: `empcell`, `emptap`,
`empball`, `bait`, `mark`, `overrun`). `census` counts trains over the round robin (run in the scratch merge with
`drop2-play-review` for the near-tie column). `l02` is the Dive lesson's count (`PTIER` the stand-in's tier, `TEACH=dive` the lesson's token, `LSEED` the first
seed, `NOSIG=1` skips the `signatureCards` variant).

```ts
// A3 round 7: the drop-3 AI's Future rules on the real sim. One side plays with the rules of the arm, the other with
// the drop-3 AI off (sig3On false); sides alternate; paired seeds. Mocks are gated by the side whose controller runs.
import { test, vi } from 'vitest';
const G = globalThis as unknown as { ARM: Set<string>; CUR: number; ON: number };
G.ARM = new Set(); G.CUR = -1; G.ON = -1;
const on = (r: string) => G.CUR === G.ON && G.ARM.has(r);
const askOn = () => (process.env.ASKBOTH ? true : on('ask'));
vi.mock('<repo>/src/ai/sig3', async (orig) => {
  const m = (await orig()) as typeof import('<repo>/src/ai/sig3');
  return {
    ...m,
    sig3On: (b: Parameters<typeof m.sig3On>[0]) => (process.env.ASKBOTH || (G.CUR === G.ON && G.ARM.size > 0) ? m.sig3On(b) : false),
    Sig3Track: class extends m.Sig3Track { epicAsk(v: any, b: any, l: any) { return askOn() ? super.epicAsk(v, b, l) : null; } },
    epicAskBonus: (...a: Parameters<typeof m.epicAskBonus>) => (askOn() ? m.epicAskBonus(...a) : 0),
    sig3Cell: (...a: Parameters<typeof m.sig3Cell>) => {
      const s = a[2];
      if (s.diver === true && !s.hardlight && !on('divecell')) return a[3];
      return m.sig3Cell(...a);
    },
    sig3Taps: (v: any, tr: any, t: any, ...r: any[]) => (m.sig3Taps as any)(v, tr, on('holdbreak') ? t : { ...t, sig3Timing: false }, ...r),
    livingFirstWanted: (...a: Parameters<typeof m.livingFirstWanted>) => on('living') && m.livingFirstWanted(...a),
    healTagsBonus: (...a: Parameters<typeof m.healTagsBonus>) => (on('heal') ? m.healTagsBonus(...a) : 0),
    fuseTrainBonus: (...a: Parameters<typeof m.fuseTrainBonus>) => (on('fuse') ? m.fuseTrainBonus(...a) : 0),
    splitWanted: (...a: Parameters<typeof m.splitWanted>) => on('split') && m.splitWanted(...a),
    diveThreatExtra: (...a: Parameters<typeof m.diveThreatExtra>) => (on('dive') ? m.diveThreatExtra(...a) : 0),
    diverOverhead: (...a: Parameters<typeof m.diverOverhead>) => on('dive') && m.diverOverhead(...a),
    sig3StrikeWeight: (...a: Parameters<typeof m.sig3StrikeWeight>) => (on('strike') ? m.sig3StrikeWeight(...a) : () => 10000),
  };
});
vi.mock('<repo>/src/ai/openings', async (orig) => {
  const m = (await orig()) as typeof import('<repo>/src/ai/openings');
  return { ...m, parseOpenings: (...a: Parameters<typeof m.parseOpenings>) => ({ ...m.parseOpenings(...a), ...(process.env.TEACH ? { teach: process.env.TEACH } : {}) }) };
});
import type { CompiledContent, SimEvent, Side } from '<repo>/src/contracts';
import { createSim } from '<repo>/src/sim';
import { contentFor } from '<repo>/src/content/drops';
import { HeadlessMatch } from '<repo>/tools/lib/driver';
import { matchTickCap } from '<repo>/tools/lib/jobs';
import { loadBots } from '<repo>/tools/lib/modules';
import { sideConfig, baselinePlan } from '<repo>/tools/lib/plans';
import { Drop3Tally } from '<repo>/tools/signatures/drop3Events';
import { createProxy3, PROXIES3 } from '<repo>/tools/signatures/drop3Proxies';
import { botSide, generalPlan } from '<repo>/src/ai/test/sigRuns';

const ALL = ['ask', 'divecell', 'holdbreak', 'living', 'heal', 'fuse', 'split', 'dive', 'strike'];
const ARMS: Record<string, string[]> = { off: [], all: ALL, ...Object.fromEntries(ALL.map((r) => [r, [r]])), allbut: [] };

function fnv(h: number, s: string): number { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }

test('probe7', async () => {
  const content = contentFor({ signatures: 3 }) as CompiledContent;
  const bots = await loadBots();
  const fmt = (process.env.FMT ?? 'w1.future') as any;
  const age = process.env.AGE ?? 'future';
  const tier = Number(process.env.TIER ?? 7);
  const mode = process.env.PMODE ?? 'generals'; // generals | proxy:<id>
  const arms = (process.env.ARMS ?? 'off,all').split(',');
  const seedsPer = Number(process.env.SEEDS ?? 1);
  const gens = Object.keys((content.generals as any).list).filter((g) => (generalPlan(content, g) as any)?.[age]);
  // Matches: generals: each ordered pair (i != j), the ON side alternating with the seed; proxy: N seeds, alternating.
  type M = { seed: number; a: string; b: string; onSide: Side };
  const ms: M[] = [];
  if (mode === 'generals') {
    for (let i = 0; i < gens.length; i++) for (let j = 0; j < gens.length; j++) if (i !== j) for (let s = 0; s < seedsPer; s++) {
      const seed = Number(process.env.SEEDBASE ?? 7000) + i * 100 + j * 7 + s * 1000; ms.push({ seed, a: gens[i]!, b: gens[j]!, onSide: (seed % 2) as Side });
    }
  } else {
    const n = Number(process.env.N ?? 48); const gen = process.env.GEN ?? 'echo';
    for (let s = 0; s < n; s++) ms.push({ seed: 9000 + s, a: mode, b: gen, onSide: (s % 2) as Side });
  }
  const lines: string[] = [];
  const base: Record<string, { sc: number[]; h: number[] }> = {};
  for (const arm of arms) {
    G.ARM = new Set(arm === 'allbut' ? ALL.filter((r) => r !== process.env.BUT) : ARMS[arm]);
    const sc: number[] = []; const h: number[] = []; const tally = new Drop3Tally(content); const trains: Record<string, number> = {};
    const STAT = (process.env.STATS ?? '').split(',').filter(Boolean);
    const st: Record<string, { n: number; gold: number; dmg: number; kills: number; off: number; stuns: number; marks: number; strikes: number }> = {};
    for (const c of STAT) st[c] = { n: 0, gold: 0, dmg: 0, kills: 0, off: 0, stuns: 0, marks: 0, strikes: 0 };
    for (const mt of ms) {
      let sides: [any, any]; let seats: any[];
      if (mode === 'generals') {
        sides = [botSide(content, 7, generalPlan(content, mt.a)), botSide(content, 7, generalPlan(content, mt.b))];
        const gs = [mt.a, mt.b];
        seats = ([0, 1] as Side[]).map((side) => ({ side, inner: bots.create(content, { generalId: gs[side]!, tier, side, seed: mt.seed, format: fmt }) }));
      } else {
        const px = mt.a.slice(6) as any; const proxySide = (1 - mt.onSide) as Side;
        const pc = sideConfig(content, PROXIES3[px as keyof typeof PROXIES3].plan(content), { level: 7, label: 'Proxy', isBot: false });
        const gp = generalPlan(content, mt.b);
        const bc = gp ? botSide(content, 7, gp) : sideConfig(content, baselinePlan(content), { level: 7, label: 'AI', isBot: true });
        sides = proxySide === 0 ? [pc, bc] : [bc, pc];
        seats = [{ side: proxySide, inner: createProxy3(px, content, proxySide, mt.seed, fmt) }, { side: mt.onSide, inner: bots.create(content, { generalId: mt.b, tier, side: mt.onSide, seed: mt.seed, format: fmt }) }];
      }
      G.ON = mt.onSide;
      let hh = 2166136261;
      const wrapped = seats.map((s) => ({ side: s.side, controller: { snapshotDelayTicks: s.inner.snapshotDelayTicks, onTick: (o: any) => { G.CUR = s.side; const r = s.inner.onTick(o); G.CUR = -1; if (r.length && s.side === mt.onSide) hh = fnv(hh, o.tick + JSON.stringify(r)); return r; } } }));
      const sim = createSim({ seed: mt.seed, format: fmt, content, sides });
      const owner = new Map<number, string>();
      const out = new HeadlessMatch(sim, wrapped).run({ maxTicks: matchTickCap(content, fmt), onEvents: (ev: readonly SimEvent[]) => {
        tally.push(ev);
        let caster: string | null = null;
        for (const e of ev as any[]) {
          if (e.e === 'unitSpawned') { owner.set(e.id, e.card); if (!e.summoned && e.side === mt.onSide) trains[e.card] = (trains[e.card] ?? 0) + 1; if (!e.summoned && st[e.card]) { st[e.card].n++; st[e.card].gold += (content.units[e.card] as any).cost; } }
          if (!STAT.length) continue;
          const src = (id: number | null | undefined) => (id == null ? undefined : st[owner.get(id) ?? '']);
          if (e.e === 'hit' && e.sourceKind === 'unit') { const x = src(e.sourceId); if (x) x.dmg += e.damage; }
          if (e.e === 'died') { const x = src(e.killerId); if (x) x.kills++; }
          if (e.e === 'hardlight' && !e.on) { const x = src(e.by); if (x) x.off++; }
          if (e.e === 'dive' && e.phase === 'strike') { const x = src(e.id); if (x) x.strikes++; }
          if (e.e === 'abilityUsed') caster = owner.get(e.id) ?? null;
          if (e.e === 'statusApplied' && caster && st[caster]) { if (e.kind === 'stun') st[caster].stuns++; if (e.kind === 'mark') st[caster].marks++; }
        }
      } });
      const w = out?.winner ?? null;
      sc.push(w === null ? 0.5 : w === mt.onSide ? 1 : 0); h.push(hh);
    }
    if (!base.off && arm === 'off') base.off = { sc, h };
    const b = base.off;
    let up = 0, dn = 0, diff = 0;
    if (b) for (let k = 0; k < ms.length; k++) { if (h[k] !== b.h[k]) diff++; const d = sc[k]! - b.sc[k]!; if (d > 0) up++; else if (d < 0) dn++; }
    const tot = sc.reduce((x, y) => x + y, 0);
    const c = tally.counts;
    const label = arm === 'allbut' ? 'all-' + process.env.BUT : arm;
    lines.push(`${mode} ${fmt} T${tier} ${label.padEnd(10)} n ${ms.length} onScore ${(tot * 100 / ms.length).toFixed(1)}% vsOff +${up}/-${dn} differ ${diff} | emp ${c.empPulses} wallOff ${c.hardlightOff} pulses ${c.pulses} marks ${c.pulseMarks} strafeLock ${c.diveLock.strafe} bombLock ${c.diveLock.bomb} primedOn ${c.primedOn}`);
    for (const [c, x] of Object.entries(st)) lines.push(`   stat ${c}: trained ${x.n} gold ${x.gold} | per 100 gold: dmg ${(x.dmg * 100 / Math.max(1, x.gold)).toFixed(0)} kills ${(x.kills * 100 / Math.max(1, x.gold)).toFixed(2)} wallsOff ${(x.off * 100 / Math.max(1, x.gold)).toFixed(2)} stuns ${(x.stuns * 100 / Math.max(1, x.gold)).toFixed(2)} marks ${(x.marks * 100 / Math.max(1, x.gold)).toFixed(2)} diveStrikes ${(x.strikes * 100 / Math.max(1, x.gold)).toFixed(2)}`);
    if (process.env.TRAINS) lines.push('   on-side trains ' + Object.entries(trains).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k}:${v}`).join(' '));
  }
  (await import('node:fs')).appendFileSync(process.env.OUT!, lines.join('\n') + '\n');
});
```

```ts
// Train census: every General with a plan for the age against every other, both sides, on a format.
import { test } from 'vitest';
import type { CardId, CompiledContent, SimEvent, Side } from '@/contracts';
import { createSim } from '@/sim';
import { contentFor } from '@/content/drops';
import { HeadlessMatch } from '<repo>/tools/lib/driver';
import { matchTickCap } from '<repo>/tools/lib/jobs';
import { loadBots } from '<repo>/tools/lib/modules';
import { Drop3Tally } from '<repo>/tools/signatures/drop3Events';
import { botSide, generalPlan } from '@/ai/test/sigRuns';

test('census', async () => {
  const content = contentFor({ signatures: 3 }) as CompiledContent;
  const bots = await loadBots();
  const fmt = (process.env.FMT ?? 'w1.future') as any;
  const age = process.env.AGE ?? 'future';
  const tier = Number(process.env.TIER ?? 7);
  const seeds = Number(process.env.SEEDS ?? 1);
  const gens = Object.keys((content.generals as any).list).filter((g) => (generalPlan(content, g) as any)?.[age]);
  const trains: Record<string, Record<string, number>> = {};
  const tally = new Drop3Tally(content);
  let n = 0;
  const spawn: Record<string, number> = {};
  for (let i = 0; i < gens.length; i++) for (let j = 0; j < gens.length; j++) {
    if (i === j) continue;
    for (let s = 0; s < seeds; s++) {
      const seed = 5000 + i * 100 + j * 7 + s;
      const g = [gens[i]!, gens[j]!];
      const sim = createSim({ seed, format: fmt, content, sides: [botSide(content, 7, generalPlan(content, g[0]!)), botSide(content, 7, generalPlan(content, g[1]!))] });
      const seats = ([0, 1] as Side[]).map((side) => ({ side, controller: bots.create(content, { generalId: g[side]!, tier, side, seed, format: fmt }) }));
      new HeadlessMatch(sim, seats).run({ maxTicks: matchTickCap(content, fmt), onEvents: (ev: readonly SimEvent[]) => {
        tally.push(ev);
        for (const e of ev) if (e.e === 'unitSpawned') {
          if (e.summoned) { spawn[e.card] = (spawn[e.card] ?? 0) + 1; continue; }
          const gg = g[e.side]!; (trains[gg] ??= {})[e.card] = ((trains[gg] ??= {})[e.card] ?? 0) + 1;
        }
      } });
      n++;
    }
  }
  const out: string[] = [`${fmt} tier ${tier} matches ${n}`];
  for (const g of gens) {
    const plan = ((generalPlan(content, g) as any)[age].units ?? (generalPlan(content, g) as any)[age]) as CardId[];
    out.push(`${g}: ` + plan.map((c) => `${c}:${trains[g]?.[c] ?? 0}`).join(' '));
  }
  out.push('summoned ' + JSON.stringify(spawn));
  out.push('counts ' + JSON.stringify((tally as any).counts ?? (tally as any).result?.() ?? tally));
  (await import('node:fs')).writeFileSync(process.env.OUT!, out.join('\n') + '\n');
});
```

```ts
// wp.modern.l02: does Boomsworth field the Dive Bomber? Variants of his Modern plan (drop 3 on).
import { test, vi } from 'vitest';
const G = globalThis as unknown as { DB: number };
G.DB = 0;
vi.mock('<repo>/src/ai/sig3', async (orig) => {
  const m = (await orig()) as typeof import('<repo>/src/ai/sig3');
  return { ...m, fuseTrainBonus: (...a: Parameters<typeof m.fuseTrainBonus>) => m.fuseTrainBonus(...a) + (a[0].id === 'dive_bomber' ? G.DB : 0) };
});
import type { CompiledContent, SimEvent, Side } from '@/contracts';
import { createSim } from '@/sim';
import { contentFor } from '@/content/drops';
import { HeadlessMatch } from '<repo>/tools/lib/driver';
import { matchTickCap } from '<repo>/tools/lib/jobs';
import { loadBots } from '<repo>/tools/lib/modules';
import { botSide, generalPlan } from '@/ai/test/sigRuns';
import { botProfile, createBot } from '@/ai';

test('l02', async () => {
  const base = contentFor({ signatures: Number(process.env.SIG ?? 3) }) as CompiledContent;
  const bots = await loadBots();
  const lvl = (base as any).warPath.levels[process.env.LVL ?? 'wp.modern.l02'];
  const region = (base as any).warPath.regions.find((r: any) => r.age === lvl.region);
  const tier = Math.max(0, (region?.baseTier ?? 0) + lvl.tierOffset + ((base as any).warPath.difficulty.tierOffset?.normal ?? 0));
  const fmt = lvl.format;
  const variants: Record<string, (c: any) => void> = {
    cur: () => { G.DB = 0; },
    ...Object.fromEntries((process.env.BONUS ?? '').split(',').filter(Boolean).map((b) => ['bonus' + b, () => { G.DB = Number(b); }])),
    ...(process.env.NOSIG ? {} : { sig: (c: any) => { G.DB = 0; c.generals.list.boomsworth.signatureCards = [...c.generals.list.boomsworth.signatureCards, 'dive_bomber']; } }),
    ...(process.env.SWAPS ? Object.fromEntries(process.env.SWAPS.split(',').map((sw) => [sw, (c: any) => { const [o, i] = sw.split('>'); const l = c.generals.list.boomsworth.warPlan.modern; l.units = l.units.map((x: string) => (x === o ? (i === 'null' ? null : i) : x)); }])) : {}),
  };
  const n = Number(process.env.N ?? 8);
  const out: string[] = [`${lvl.id} ${fmt} tier ${tier} botLevel ${lvl.botLevel}`];
  for (const [name, f] of Object.entries(variants)) {
    const c = structuredClone(base) as any; f(c);
    const per: string[] = []; const gk: Record<string, number> = {}; const diag = { mod: 0, rich: 0, legal: 0, gap: 0 }; let dives = 0, trainsDB = 0, withDive = 0, wins = 0; const tr: Record<string, number> = {};
    for (let s = 0; s < n; s++) {
      const seed = Number(process.env.LSEED ?? 4200) + s; const bs: Side = (s % 2) as Side; const ps = (1 - bs) as Side;
      const sides = [null, null] as any[];
      sides[bs] = botSide(c, lvl.botLevel, generalPlan(c, 'boomsworth')); sides[ps] = botSide(c, lvl.botLevel, null);
      const sim = createSim({ seed, format: fmt, content: c, sides: sides as any });
      const inner: any = process.env.TEACH ? createBot(botProfile(c, { generalId: 'boomsworth', tier, teaches: process.env.TEACH }), bs, seed, c) : bots.create(c, { generalId: 'boomsworth', tier, side: bs, seed, format: fmt }); let prev: any = null;
      const wrap = { snapshotDelayTicks: inner.snapshotDelayTicks, onTick: (o: any) => { const r = inner.onTick(o); const t = inner.traces[inner.traces.length - 1];
        if (t && t !== prev) { prev = t; const tc = t.candidates.filter((x: any) => x.action.kind === 'train'); const db = tc.find((x: any) => x.action.card === 'dive_bomber');
          if (modAt !== null && dbAt === null) { const k = (t.goal?.kind ?? 'none') + (t.goal?.card === 'dive_bomber' ? ':DB' : '') + (o.me.gold >= 200000 ? '+rich' : ''); gk[k] = (gk[k] ?? 0) + 1; } if (o.me.ageIndex >= 5) { diag.mod++; if (o.me.gold >= 200000) diag.rich++; } if (db) { diag.legal++; diag.gap += tc[0].score - db.score; } } return r; } };
      const seats = [{ side: bs, controller: wrap }, { side: ps, controller: bots.create(c, { generalId: 'echo', tier: Number(process.env.PTIER ?? tier), side: ps, seed, format: fmt }) }];
      let d = 0; let modAt: number | null = null; let dbAt: number | null = null;
      const o = new HeadlessMatch(sim, seats).run({ maxTicks: matchTickCap(c, fmt), onEvents: (ev: readonly SimEvent[]) => { for (const e of ev) { if (e.e === 'dive' && (e as any).phase === 'telegraph') d++; if (e.e === 'unitSpawned' && !e.summoned && e.side === bs) { tr[e.card] = (tr[e.card] ?? 0) + 1; if (e.card === 'dive_bomber') { trainsDB++; dbAt = dbAt ?? sim.state.tick; } if (modAt === null && (c.units[e.card]?.age === 'modern')) modAt = sim.state.tick; } } } });
      per.push(`s${seed}:mod@${modAt === null ? '-' : Math.round(modAt / 20)}s db@${dbAt === null ? '-' : Math.round(dbAt / 20)}s end@${Math.round(sim.state.tick / 20)}s ${o?.winner === bs ? 'W' : 'L'}`);
      dives += d; if (d > 0) withDive++; if (o?.winner === bs) wins++;
    }
    out.push('  ' + per.join(' ')); out.push('  goals ' + JSON.stringify(gk));
    out.push(`${name.padEnd(28)} matches with a dive ${withDive}/${n} dives ${dives} DB trains ${trainsDB} boomsworth wins ${wins}/${n} modernDecisions ${diag.mod} gold>=200 ${diag.rich} DBlegal ${diag.legal} meanGap ${diag.legal ? Math.round(diag.gap / diag.legal) : '-'} | ` + Object.entries(tr).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' '));
  }
  (await import('node:fs')).appendFileSync(process.env.OUT!, out.join('\n') + '\n');
});
```
