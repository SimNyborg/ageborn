# Cloud report: FIX55-OPPONENTS (item 55 P5, found players with armies of their own)

Brief: `docs/design-history/item55-audit-2.md` section 5.5 (design-2, then design-1, then design-4). Branch
`fix55-opponents`, from `origin/main-ipy06f` at `baa4de7d`.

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

design-1 and design-4 follow in the next pushes.
