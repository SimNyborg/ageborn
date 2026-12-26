# Cloud report: FIX55-OPPONENTS (item 55 P5, found players with armies of their own)

DONE. Review round 4 passed (merge-ready 073ec7efb9aa7bb98262e94bcaffd50c72864ac7). No feedback or new review arrived in the four hours after the last push. Waiting on: the orchestrator's merge, and the owners of `src/ui/hud/EmoteWheel.tsx` and `src/ui/screens/fixtures/matches.ts` for the two open requests. Left for item 58 phase B and change 10: see "What item 58's phase B must keep" below.

Brief: `docs/design-history/item55-audit-2.md` section 5.5 (design-2, then design-1, then design-4). Branch
`fix55-opponents`, from `origin/main-ipy06f` at `baa4de7d`.

## Round 4: PASS (merge-ready 073ec7efb9aa7bb98262e94bcaffd50c72864ac7)

Nothing to fix. The reviewer's four nits are for item 58 and are added to "What item 58's phase B must keep" below:

- Gate on at least 300 paired seeds, or on pooled samples: one 160-seed run swings 11-13 points on some Twins levels
  and Arena 8 Full War read +6.2 on my seeds and -10.1 on the reviewer's (pooled, both fine).
- Look first at the Twins' Gunpowder L8 and Cosmic L3 when change 10 reruns the War Path: a little harder on both
  samples (-5 to -7), already under their role bands on live.
- Drop `recruits.byArena[8]` once the anchors are refit on found players: a watchful Arena 8 player could notice that
  a found player rarely fields Rares or Epics from Gunpowder on.
- Move `recruits` onto `Content`, so the schema and the content hash cover it (`byArena` included).

## Push 4: review rounds 2 and 3

READY FOR REVIEW: ec9bc4715dd95aa70da01d80a383cccdd667f5ed review rounds 2 and 3 (round 3 FIX 1 the Twins' Modern and Future, b86e2543; round 2 FIX 1 / round 3 FIX 2 Arena 8, b7d03778; round 2 FIX 2 / round 3 FIX 3 the fixture request, 84af7c1b), merged with `origin/main-ipy06f` at `028d4abd`; the report commit on top holds only this report

### Round 3 FIX 1: Modern L7 (and the other Twins levels)

The new Modern troops drove it, not Ada's Industrial: on 160 fresh seeds (100-259), Modern L7 read 56.9 live, 35.0
on push 3, 45.6 on push 3's plan without the weight swap, 48.8 with only the Commando kept, and 55.0 with Modern's old
troops and everything else of push 3 (Ada's Steam Hammer, the weight swap). So Modern keeps its old troops; Ivo pushes
there by his weights. The full rerun then showed the two Future levels at -7.5 (the Repair Drone in place of the
Walker Mech): the Future keeps its old troops too, with Ada's Cryo Pod. Ada's ages still differ by her builder turrets
in all four (Log Roller, Trebuchet, Steam Hammer, Cryo Pod), the Herbalist in Stone and the archers in Medieval; Ivo's
by the runners in Bronze and Gunpowder; and every age by the weights of the twin in charge.

All nine Twins levels, 160 fresh seeds each (seeds 100-259, not the seeds the plan was tuned on), player win % at
Normal, live (the plan and AI before item 55) against this push:

| Level (window) | live | this push | change |
|---|---|---|---|
| Gunpowder L5 (Bronze-Gunpowder) | 38.1 | 40.0 | +1.9 |
| Gunpowder L8 (Medieval-Gunpowder) | 45.0 | 39.4 | -5.6 |
| Industrial L10, boss (Bronze-Industrial) | 36.2 | 30.0 | -6.2 |
| Modern L1 (Modern) | 56.9 | 60.6 | +3.8 |
| Modern L7 (Industrial-Modern) | 56.9 | 55.0 | -1.9 |
| Future L2 (Modern-Future) | 46.9 | 49.4 | +2.5 |
| Future L7 (Modern-Future) | 61.2 | 60.0 | -1.2 |
| Cosmic L3 (Future-Cosmic) | 48.8 | 43.1 | -5.6 |
| Cosmic L8 (Future-Cosmic) | 51.9 | 46.9 | -5.0 |
| All nine | 49.1 | 47.2 | -1.9 |

Every level within 6.2 points (a level's difference has a standard error of about 5.5 at 160 seeds). The script takes
`LEVELS` and `FROM` now, for exactly this rerun. One AI-identity pin moved again (`w1.future twins VIII vs boomsworth
VI`: Boomsworth wins, as before item 55), re-recorded with its reason.

### Round 2 FIX 1 / round 3 FIX 2: Arena 8 in the long formats

First, what drives it (Arena 8 Standard, 100 seeds, the same labelled side; found-player excess in points): the push 3
tables +19.0; Epic weight 1 +19.0; Epic cap 1 +17.7; starter weight 1000 +17.7; no leans +16.5; no core groups +10.1;
Rare and Epic weight 1 +3.8; Commons 9, the rest 1, -3.8. So the Rares and Epics a recruit draws do it. But a lower Rare
weight in every age made Short 20 points weaker (Short is Stone to Medieval and was level), so the lever has to stop
at the ages Short does not play.

The fix, in data: `recruits.byArena` (by arena index) overrides the ownership weights from an age on
(`fromAge`). Arena 8 fields Commons from Gunpowder on (`{ common: 12, rare: 1, epic: 1 }`); Short's ages and every
other arena are untouched (tested: Arena 8 Short and Arena 7 picks identical with and without it; Arena 8 Standard's
late Commons share up by more than 15 points). Commons 9 left Full War at +8.7, so 12. Arena 8, bot wins %, the
Warden seeds left out:

| Arena 8 format (seeds without the Warden) | labelled | found | difference |
|---|---|---|---|
| Short (161) | 60.9 | 60.2 | -0.6 |
| Standard (161) | 47.2 | 41.0 | -6.2 |
| Full War (161) | 42.2 | 48.4 | +6.2 |
| Last Base Standing (121) | 38.8 | 38.0 | -0.8 |

Short is measured on the final data (the override cannot reach it); the other three on the override passed through the
script's `RECRUITS` switch, the same numbers as the committed data. Item 58 phase B, which refits the tier anchors on
found players, can drop the override.

### Round 2 FIX 2 / round 3 FIX 3: the gallery's "Plan Lv 1.0"

`src/ui/screens/fixtures/matches.ts` is UI's, so a request with a tested diff:
`docs/requests/fix55-opponents-vs-fixture-levels.md`. With it the gallery reads "Plan Lv 3.9" (3.875, checked with
`opponentPlanLevel` on the fixture). Until it lands the gallery keeps "Plan Lv 1.0"; the real game was never affected.

### Nits

- Round 3 nit 1 (`favorite:` rather than the `commander:` prefix): `botProfile` replaces a Commander's id with its
  personality General's (`generalId: source`, `src/ai/personalities.ts`), so the controller never sees the prefix; the
  favourite opening is the one mark a Commander's profile carries. The comment at `controller.ts:100` says so. A
  `commander` flag on `BotProfile` would say it outright, but that is a contract change for item 58 to weigh.
- Round 2 nit 1: right. Every Arena 1 found player fields the same Stone troops (Bonker, Pebbler, Tuskback, Spear
  Hunter and Drum Shaman, all an Arena 1 player owns); its whole Short plan, turrets and Medieval included, comes in 43
  distinct card sets over 400 saves. Real variety starts in Arena 2: 400 distinct card sets in 400 saves (Arena 8
  too).
- Round 2 nit 2: agreed; `recruits` should ride on `Content` when item 58 touches it (then `--patch` and the content
  hash see it).
- Round 2 nit 3: `src/app/live/match.ts` is outside the brief's list: one import and one argument, to pass the
  found player's brain to the persona.
- Round 2 nit 4: done in push 3, and the Arena 8 override has its own line now.

### Checks before this push

- After the last merge: `npm run typecheck` and eslint on the repo (my scratch folder aside): clean. The whole vitest
  suite: 548 files passed, 1 skipped; 10,966 tests passed, 3 skipped. `npm run build`: OK.
- No Playwright capture: nothing on screen changes in the game (the fixture is a request; which troops the Twins and
  Arena 8's found players field is not a screen).

## Push 3: design-4 (Ada & Ivo), the final strength check

READY FOR REVIEW: 9dbfe6d0424337d7d26b82f64b86b8e2ef497b9f design-4 (the Twins' alternating plan with its gate rows, 92c87668; the weight swap at every evolve, 0abcf74d and 0754247c; the requests for the foe portrait and every other General's plans), merged with `origin/main-ipy06f` at `e7ef80bb`; the report commit on top holds only this report

### What is built

- **Ada & Ivo's plan alternates** (`src/content/generals.ts`, `TWINS`). Ada's ages (Stone, Medieval, Industrial,
  Future) bring her builder turrets (Log Roller, Trebuchet, Steam Hammer, Cryo Pod), a healer in Stone and Future, and
  in Medieval a second line of archers in place of the Destrier Knight. Ivo's ages (Bronze, Gunpowder, Modern) bring
  runners (Thracian Raider, Powder Monkey, Commando) and in Modern the Bulldog Sergeant and the Bulldozer. Cosmic
  stays: item 15's Moon plans copy every General's Cosmic plan (`merge15.meta.test.ts`).
- **Gate rows for the Twins' War Path levels**: `docs/reports/fix55-opponents/warpath.ts` plays every War Path level
  (or one General's) at Normal on old and new plans with the same seeds; the reference player is a save's own plan at
  the level's bot level with the Balanced brain at the level's tier. Rows below.
- **AI-identity pins.** Two rows of `src/ai/test/signatures.live.test.ts` and two of
  `src/ai/test/signatures3.identity.test.ts` play the Twins' plan, so they moved; re-recorded in the same commit with
  the reason on each row, as both files ask for a live content change (three keep their winner, one now goes to the
  higher tier). Nothing in the sim changed: no file under `src/sim`, `SIM_VERSION` and the goldens as they were.
- **Ada & Ivo swap weights at every evolve.** Each age carries the weights of the twin in charge (content data,
  `GeneralDef.ageWeights`, optional in the schema): Ada builds and holds (Ada 45/75/55/60/70/50/65 in the order aggr,
  turret, economy, greed, patience, legendary, hold), Ivo pushes (75/35/45/60/45/50/25). `readGeneral` reads them and
  `UtilityController` swaps `BrainConfig.weights` when the observed age changes; the brain reads the weights at every
  decision, so nothing else moves. Every other General reads no sets and keeps one, and so does a Commander that
  copies the Twins' brain (a found player is not Ada and Ivo; its profile is the one kind with a favourite card). Test:
  `src/ai/test/twinsWeights.test.ts`. One more pin re-recorded (`signatures3.identity.test.ts`, `w1.future twins VIII
  vs boomsworth VI`: the higher tier, the Twins, now wins). I first wrote this as a request, because
  `src/ai/personalities.ts` waited for upgrades-12; upgrades-12 merged on `main-ipy06f` during this push, so it lands
  here. It needed `src/ai/controller.ts`, `src/content/schema.ts` and `src/content/types.ts` beyond the brief's file
  list: the swap has no other home. Mild sets on purpose: a strong contrast (Ada 35/85/60/55/75/50/80, Ivo
  85/25/40/60/30/50/10) made the Twins' Cosmic levels 18-24 points easier (gate rows below).
- **Requests** (the files are other tracks'):
  - `docs/requests/fix55-opponents-twins-portrait.md`: the foe portrait (`foeSpeaker` in `src/ui/hud/EmoteWheel.tsx`,
    the HUD's) shows the twin in charge of the foe's age, with an eased swap at the evolve.
  - `docs/requests/item58-change10-general-plans.md`: a trimmed plan for each of the six other ladder Generals, keeping
    only the starter Commons its style needs, with its measured War Path effect.

### Why the other Generals' plans wait

I wrote and measured all six (24 seeds on every War Path level, old against new). Shared troops between two Generals
fell from 24-40 (mean 33.5) to 19-33 (mean 27.1), but the War Path moved by -9 to +12 points per General (Moss and
Ledger easier, Rook harder) and by up to 40 points on single levels (Rook's Modern boss 45.8 → 4.2). Item 58's change 10
gives each General up to three plans with a matchup table and its own gates, after drop 2; it is the place to rewrite
the plans and rerun the War Path bands together. The brief ties this item to change 10, so I built only the Twins.

### Gate rows: the Twins' War Path levels

Player win % at Normal, 80 seeds a level (a level's 95% interval is about ±11 points):

| Level (window) | live | new plan | + strong swap | + mild swap (this push) |
|---|---|---|---|---|
| Gunpowder L5 (Bronze-Gunpowder) | 36.2 | 35.0 | 35.0 | 38.8 |
| Gunpowder L8 (Medieval-Gunpowder) | 46.2 | 34.4 | 27.5 | 35.0 |
| Industrial L10, boss (Bronze-Industrial) | 40.0 | 43.1 | 43.8 | 40.6 |
| Modern L1 (Modern) | 58.1 | 61.9 | 60.0 | 60.0 |
| Modern L7 (Industrial-Modern) | 57.5 | 43.8 | 61.9 | 42.5 |
| Future L2 (Modern-Future) | 55.0 | 45.6 | 37.5 | 49.4 |
| Future L7 (Modern-Future) | 54.4 | 56.2 | 53.1 | 57.5 |
| Cosmic L3 (Future-Cosmic) | 42.5 | 45.6 | 66.9 | 36.9 |
| Cosmic L8 (Future-Cosmic) | 58.1 | 55.6 | 76.2 | 54.4 |
| All nine | 49.8 | 46.8 | 51.3 | 46.1 |

Measured before the last merge of `main-ipy06f` (upgrades-12 sits behind its switch, so live play is the same).

The bigger plans I tried first were much stronger: with the Hussar, the Trench Mortar, the Clockwork Tinker or the Arc
Lobber in their ages the boss fell to 8-19% and Gunpowder L8 to 26-29%. Swapping the builder turrets alone moved
nothing (49.4 against 49.0 over the nine). Modern L7 (-15) and Gunpowder L8 (-11) are the two to watch; both sit at
the edge of the interval, and over the nine levels the Twins are 3.7 points harder than live.

### The A6.8 strength check, final

Rerun on this push's code before the weight swap and the last merge (found players with the design-1 tables, the
labelled Ladder with this push's Twins plan), 200 seeds a cell. Found players never play the Twins' weight swap. **Correction to push 2's table:** its Arena 8 rows counted the labelled Ladder's Warden matches (no found
player replaces him) as labelled losses. The script now marks them `skip` and leaves them out of both rates; push 2's
other rows were right. Bot win % against the same reference:

| Arena, format | labelled | found | difference |
|---|---|---|---|
| 2 Short | 53.5 | 53.0 | -0.5 |
| 2 Standard | 48.0 | 52.0 | +4.0 |
| 4 Short | 63.0 | 56.0 | -7.0 |
| 4 Standard | 60.5 | 56.0 | -4.5 |
| 6 Short | 58.5 | 51.5 | -7.0 |
| 6 Standard | 51.5 | 52.5 | +1.0 |
| 8 Short (161 seeds without the Warden) | 64.0 | 60.2 | -3.7 |
| 8 Standard (161 seeds without the Warden) | 47.8 | 62.1 | +14.3 |

Seven of eight cells sit within 7 points (the sampling error of a difference is about 5). **Arena 8 Standard War stays
14 points above the labelled bots**, so there a Ranked player would win less often than the 60% target. The cause is
the late ages' collected cards against the starter Commons the General plans hold (push 2). No recruit table fixes it
without breaking another arena: the starter weight at 20 made Arenas 4 and 6 9-15 points weaker and left Arena 8
Standard at +14; one Epic fewer, no level spread or no forced core groups changed Arena 8 Standard by -5 to +4. The
fix belongs to item 58 phase B: change 3 step 5 fits the tier anchors by measurement, and for Ranked those anchors
should be measured on found players (or carry a per-format correction), not on General plans. Change 10's trimmed
General plans would narrow the gap: in push 2's run (before the last merge) they won 62 of 100 Arena 8 Standard
seeds, against the found players' 65 and today's plans' 47.

### Checks before this push

- `npm run typecheck`, eslint on the repo (my scratch folder aside): clean, after the last merge.
- After the last merge: the whole vitest suite (542 files passed, 1 skipped; 10,926 tests passed, 3 skipped) and `npm run build`: OK.
- No Playwright capture this round: nothing on screen changes except which troops the Twins field in battle.
- Copy: no new player-facing string.

## Push 2: design-1 and ui-7

READY FOR REVIEW: aa37adecae1206cc201b8d28754123e0d261e6f4 design-1 (found players with armies and levels of their own, the persona leaning by brain, the A6.8 strength check) and ui-7's VS call site; merged with `origin/main-ipy06f` at `b02b03f6` (the report commit on top holds only this report and two captures)

### Review round 1

PASS at `16cc1be0`, no FIX. The three nits:

1. The Rookie line in `pickOpponentAt`: done (`bb773e8c`), a comment says why a found player never needs it (Ranked
   opens after onboarding, so the Rookie window is over before the first search).
2. `previewOpponent` picks without `online`: kept on purpose. It is the labelled Ladder's preview, and its tests
   (`src/app/test/metaUi.test.ts`) define it that way; no screen previews a found player, whose VS comes from the
   search. If a screen ever needs it, `opponentOptions` is the one place to pass the flag.
3. The Warden's VS line "Plays by the same rules as you" next to his disclosures: outside this package (the copy
   track, P4, owns `general.*` strings). Noted here for the orchestrator.

### What is built

- **design-1, found players (S1).** An online request gets a recruit (`recruit` in `src/meta/matchmaking.ts`): the
  same seeded brain, tier and name draw as before, then
  - a **favourite card** drawn from the arena's troops, which always sits in its age's loadout (the Commander id
    `commander:<brain>:<favourite>` carries it, so the brain's favourite-card opening still works);
  - each age's seven troops by a **seeded weighted draw** from what that arena's player could own
    (`recruitPlan`): one card per core group (infantry, ranged, heavy, anti-armour), then fills, with the
    ownership weights, an Epic cap per arena and a lean per brain (`src/content/recruits.ts`, data): Kettle leans to
    infantry, Moss to ranged, support and her turrets, Ledger to heavies, Boomsworth to ranged and his turrets, Rook to
    anti-armour. Two turrets by weight; powers from the brain's General;
  - **per-card levels** (`recruitLevels`): the arena's bot level plus a seeded -1/0/+1 per card (25/50/25), so the
    mean stays on the bot level and a found player's plan reads "Plan Lv 3.9" like yours;
  - the labelled Ladder, War Path, Conquest, Daily, Skirmish and training are untouched (tests below).
- **VS** shows the true mean of the found player's levels with one decimal (`opponentPlanLevel` in
  `src/ui/screens/vs/VsScreen.tsx`), beside your own "Plan Lv". Captures:
  `docs/reports/fix55-opponents/found-player-vs-844x390.jpg` and `found-player-vs-1280x720.jpg`.
- **Persona temperament by brain** (`src/app/live/persona.ts`): Kettle is mostly cocky, Moss mostly quiet, Pip mostly
  friendly, Rook sporting; Rook and the Twins also react more often when you evolve (`BRAIN_WATCH`). Never mean.
- **ui-7's VS call site.** P6's `tierLabel` landed on `main-ipy06f` (`b02b03f6`), so the VS tier pill uses it: tier 0
  reads "Rookie", never "Tier 0".
- Tests: `src/meta/test/foundPlayer.test.ts` grows the design-1 checks (no found plan equals any General's plan in
  Arenas 2-8; every plan legal: seven distinct troops of the age, two turrets, the rarity cap, released, in the
  arena's pool, the Epic cap, the core groups, the favourite in its age; per-card offsets within ±1 with the mean
  held and most plans reading a fractional level; labelled opponents still field General plans at one level).
  `src/app/test/foundPlayerPersona.test.ts` (the temperament leanings and the evolve watch).
  `src/app/test/metaUi.test.ts`'s "Home's ranked request" test now checks the new rule (same tier and seed, a
  Commander with no disclosure) instead of an identical bot. `vsFoundPlayer.test.tsx` adds the Rookie pill.

### Measurements

- **Variety.** 400 found players per arena: 400 different troop lists in each of Arenas 2-8. Arena 1 has 46: its
  pool holds five troops per age, so a real Arena 1 player can own little else (the audit's own note).
- **A6.8 strength check** (`docs/reports/fix55-opponents/strength.ts`). The 60% target comes from the tier choice, so
  it holds if a found player wins as often as the labelled bot it replaces. Each seed plays both against the same
  reference player (the save's own plan at the arena's bot level, the Balanced brain one tier up) on the same seed.
  "Twin" replaces the labelled bot by the found player's twin: same brain, tier and level with the brain's General
  plan, so only the plan and the level spread differ. Bot wins of 200 seeds:

  | Arena, format | labelled | found | twin labelled | twin found |
  |---|---|---|---|---|
  | 2 Short | 108 | 106 | 117 | 106 |
  | 2 Standard | 95 | 104 | 96 | 104 |
  | 4 Short | 124 | 112 | 127 | 112 |
  | 4 Standard | 124 | 112 | 122 | 112 |
  | 6 Short | 115 | 103 | 94 | 103 |
  | 6 Standard | 102 | 105 | 89 | 105 |
  | 8 Short | 93 | 121 | 112 | 121 |
  | 8 Standard | 70 | 130 | 90 | 130 |

  (Push 3 corrects the Arena 8 rows of this table: they counted the Warden matches as labelled losses.)
  Arenas 2-6 sit within 6 points of the labelled bots either way (the sampling error of a 200-seed difference is
  about 5 points). **Arena 8 is the exception**: found players win 14 points more in Short War and 20-30 more in
  Standard. The cause is the cards, not the levels or the Epics: on 100 Arena 8 Standard seeds, no level spread
  gave 71 (the base 67), one Epic fewer 69, no forced core groups 62, and a starter weight of 20 instead of 9 gave 56
  (the labelled twin 47). In the late arenas the cards a player collects beat the starter Commons that every General
  plan holds today. design-4 removes most of those starters from the General plans, and on the same seeds its plans
  win 62 of 100 in Arena 8 Standard (47 today), level with the found players' 65. So I keep the tables as they are and
  rerun the check against design-4's plans in the next push; if design-4 does not land, the lever is the starter
  weight (`recruits.ownership.starter`, 9 → 20 brings Arena 8 Standard from +20 to +9).
  (Push 3: design-4 was narrowed to the Twins, and a starter weight of 20 made Arenas 4 and 6 too weak; see there.)

### What item 58's phase B must keep

- Change 3 step 6 (the level step): replace `arena.botLevel` + the ±1 roll in `recruit` with the step's level; the
  per-card spread stays on top of it, and "Cards Lv +N" reads `opponentPlanLevel` (the true mean), not the base.
- Change 10 (up to 3 plans per General, picked at VS): a found player keeps its own drawn plan; its VS style tag reads
  the brain's style, which stays true because the plan is drawn with that brain's lean.
- (Push 3) Change 3 step 5 (tier anchors by measurement): measure Ranked on found players, not on General plans;
  Arena 8 Standard is +14 points stronger with them (push 3's table).
- (Push 3) Change 10: the Twins' plan from push 3 becomes one of their plans (Ada's and Ivo's ages alternate), and the
  six trimmed plans in `docs/requests/item58-change10-general-plans.md` are the measured starting point for the rest.
  Leave Cosmic alone, or change item 15's Moon plans with it.
- (Round 4) Gate on 300+ paired seeds or pooled runs; check the Twins' Gunpowder L8 and Cosmic L3 first; drop
  `recruits.byArena[8]` after the refit; move `recruits` onto `Content` (schema and hash).

## Push 1: design-2

READY FOR REVIEW: 16cc1be0f704ef3601557d935bd8449cd5bef28f design-2 (the report commit on top holds only this report)

### What is built

- **design-2, the Warden through the search (S1).** `OpponentOptions.online` (and the same optional field in the
  contract's option bag, `src/contracts/meta.ts`) marks a Ranked request from Home's Battle;
  `opponentOptions` in `src/app/uiServices.ts` passes it. `ladderOpponent` still draws the Warden roll, then
  skips him for an online request, so the pick goes on from the same stream (`src/meta/matchmaking.ts`).
  `pickOpponentAt` gives a found player no disclosures, and VS draws the disclosure strip only when the foe is
  not a found player (`src/ui/screens/vs/VsScreen.tsx`). The labelled Ladder keeps the Warden at 1 in 5 Arena 8
  matches (`matchmaking.test.ts` unchanged and green).
- Tests: `src/meta/test/foundPlayer.test.ts` (600 Arena 8 found players: no Warden, no disclosure; every arena
  and the first Ladder match: no disclosure; the labelled rate still 16-24%), `src/ui/screens/test/vsFoundPlayer.test.tsx`
  (a found player's VS shows no strip even when its spec carries a disclosure; the Warden's VS still shows his),
  `src/app/test/foundPlayerWiring.test.ts` (only a Ranked request carries `online`).

### Decisions

- The contract gets one optional field rather than a second meta method: it is the brief's own wording
  ("`OpponentOptions` carries `online`"), and it keeps one pick function for every request.
- The announced Arena 8 event ("The Warden challenges you" on Home) is the brief's later +1 day and needs
  `HomeScreen.tsx`; not built in this package.

### Not done yet

design-1 and design-4 followed in later pushes.
