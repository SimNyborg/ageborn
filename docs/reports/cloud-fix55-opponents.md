# Cloud report: FIX55-OPPONENTS (item 55 P5, found players with armies of their own)

Brief: `docs/design-history/item55-audit-2.md` section 5.5 (design-2, then design-1, then design-4). Branch
`fix55-opponents`, from `origin/main-ipy06f` at `baa4de7d`.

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

  Arenas 2-6 sit within 6 points of the labelled bots either way (the sampling error of a 200-seed difference is
  about 5 points). **Arena 8 is the exception**: found players win 14 points more in Short War and 20-30 more in
  Standard. The cause is the cards, not the levels or the Epics: on 100 Arena 8 Standard seeds, no level spread
  gave 71 (the base 67), one Epic fewer 69, no forced core groups 62, and a starter weight of 20 instead of 9 gave 56
  (the labelled twin 47). In the late arenas the cards a player collects beat the starter Commons that every General
  plan holds today. design-4 removes most of those starters from the General plans, and on the same seeds its plans
  win 62 of 100 in Arena 8 Standard (47 today), level with the found players' 65. So I keep the tables as they are and
  rerun the check against design-4's plans in the next push; if design-4 does not land, the lever is the starter
  weight (`recruits.ownership.starter`, 9 → 20 brings Arena 8 Standard from +20 to +9).

### What item 58's phase B must keep

- Change 3 step 6 (the level step): replace `arena.botLevel` + the ±1 roll in `recruit` with the step's level; the
  per-card spread stays on top of it, and "Cards Lv +N" reads `opponentPlanLevel` (the true mean), not the base.
- Change 10 (up to 3 plans per General, picked at VS): a found player keeps its own drawn plan; its VS style tag reads
  the brain's style, which stays true because the plan is drawn with that brain's lean.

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
