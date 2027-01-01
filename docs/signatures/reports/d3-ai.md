# Track AI-3 report: the bots' drop-3 rules (milestone A3)

Branch `d3-ai`, from `main-ipy06f` 6159b8b, merged up to `main-ipy06f` f9026fc (M0, G3a, K3a, K3b, C3a and GATES-3
included; C3b not out yet). Brief: `docs/signatures/PLAN-3.md` 6.5, DESIGN A18.17.18 "The AI".

## Status (newest first)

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
| (first) | `sig3Helpers.ts` (fake drop 3), `signatures3.rules.test.ts` (29 tests), `signatures3.identity.test.ts` (7 matches) |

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
| III+ | Anti-air ×1.25 against a scouted diver; the EMP switch ×1.25 against a hardlight wall | `sig3Cell` in `counterScore`, sample flags `diver` and `hardlight` from the book |
| III+ | A plan's healer matches its army's tags | `healTagsBonus`: −6,000 while no own troop (out or queued) carries the healer's tags |
| III+ | An unblocked overrunner is a base threat | `overrunThreat`: each overrunner in the bot's half beyond the pressure radius with no own troop above its size, no braced troop and no built fort between it and the gate counts at its value in the turret pressure (the raider read's pattern) |
| V+ | A planter ×1.5 in a power's value | `PowerContext.sig3Bp`: the enemies named as `by` on own units' pending fuses |
| V+ | No Hold to form up under a diver without own anti-air | `holdToFormUp` returns false while `diverOverhead` |
| V+ | Charge for at most 4 s into a `coverOff` wall when own shooters reach it | A Charge tap from Hold (`sig3Taps`, kind `emp`), back to Hold at its flag once the wall is on again or 4 s passed and the stance gap allows |
| V+ | Living troops ahead of mechs into a scouted EMP | `livingFirstWanted` (EMP on the lane or on the public Scouted list; own front-most ground troop a mech or none; no living troop queued) lifts the best living train above the best mech train, in a banked wave or a burst |
| V+ | Split a banked wave against a primed Clock Titan or a Moon Whale (the diver trigger is off since A3 round 5) | `Sig3Track.splitGate`: the first half (half the gold) goes as a wave, then 3 s without trains, then the second half within 10 s; one split per spending spree |
| V+ | A power on enemies the own Sky Hermit's pulse marked | `Sig3Track.observe` reads the own Hermit's glint going out and marks the enemies in its radius for the mark's time minus one decision interval; `sig3Bp` ×1.5 |
| VII+ | Break the hold under a locked bomb | A Charge tap (kind `dive`) when a bomb's locked point covers at least 3 own held, unengaged ground troops and a command landing next tick leaves enough ticks for the slowest of them to walk `halfLu`; never for a strafe; back to Hold once the bomb has landed and at least the 3 s stance gap has passed |
| VII+ | No held ball behind own hardlight within 300 lu of a scouted EMP Saboteur | `hardlightFlagLimit`: the flag backs off to the Saboteur's position − 300 − 20 lu; where that is behind the nearest legal flag, the bot does not hold (it charges) |
| VII+ | Bait a primed Time Stop, EMP or pulse with the cheapest card | Drop 1's Home-power bait machinery with a `cycle` flag: banks, trains the cheapest card, released once no such glint is lit |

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
4. **Pulse marks are inferred.** The observation has no mark field, so the bot reads its own Hermit's glint going out
   and counts a mark conservatively (its duration minus one decision interval).
5. **The sweeper read** (the Moon Whale) is limited to Legendary `followBehind` cones in ages that carry drop-3 facts,
   so the Lindworm and older cones keep drop 2's play on a drop-3 content.
6. **The hardlight ball's limit** clamps the flag both when the bot takes Hold and when it moves the flag; below the
   nearest legal flag it does not hold.
7. **The planter and mark weights act through the power's value only.** The strike target ranking (`strikeK`) is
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

- **The Future on the real sim** waits for C3b: the hardlight wall and the EMP tap, heal tags, the Sky Hermit's
  marks, the Clock Titan's and the Strafer's glints, and the Board Bandit's `overrun_rush` read (100% on the fixture).
- GATES owns `tools/proxies.ts`, which has no overrun group yet, and `tools/lib/jobs.ts`, whose `sigOff` does not yet
  clear `sig3Active` or strip the drop-3 observation fields (GATES-3's `drop3OffBook` and `stripDrop3` do, in
  `tools/signatures/drop3AiOff.ts`). Once the `jobs.ts` hook lands, AI-3's tests switch from `sig3OffContent` and
  `stripSig3` to those.

## Questions for the lead

1. ~~Tap priority~~: answered in round 1 (Last Stand stays on top).
2. **Strike targeting.** Should a planter with a pending charge also rise in the strike target ranking (A2.9.9's best
   k), not only in the power's value? It is the counter the drop asks for ("stop the thrower within 2 s").
3. **The split's halves.** Half the gold, 3 s apart, is my reading. Do you want the halves sized by army value instead?
4. **The Board Bandit** (`docs/requests/sig3-ai-board-bandit.md`): its fixture row rushes at 100% with or without the
   AI's rules. Content levers first, as A18.17.18 lists them? And do you want the stopper bonus as an AI rule anyway?
5. **The split's diver trigger** (`docs/requests/sig3-ai-split-wave.md`): as written it helps the diver, and narrowed
   to the diver's reach it still costs wins. It is off since round 5. Confirm that it leaves the tier table?

## Summary

Phases done: the rules on fake observations (all tiers); the switch and its identity proof; review round 1 fixed
(round 2 PASS); the real-sim phase on Modern (K3a, K3b, C3a: facts, records, determinism, an A/B against the AI off,
`overrun_rush` 20% / 15%); review round 4 fixed (the dive answers against `mono_dive`: the uncapped ×1.25, a direction
pinned); review round 5 fixed (the split's diver trigger off; round 6 merged it, with three nits taken). Last pushed
commit: see the Status list. Behind the switch: every drop-3 rule (`sig3Active` is true only in `contentFor({
signatures: 3 })`; the live game, drops 1 and 2 are hash-identical). Remaining: the Future's rules on the real sim and
the Board Bandit's read, after C3b; the lead's confirmation on the split (question 5) and the epics in General plans
(`sig3-ai-epic-plans.md`).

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

