# Review: fix55-opponents (item 55 P5, found players with armies of their own)

Reviewer: REV55-OPPONENTS. Brief: `docs/design-history/item55-audit-2.md` sections 5.0 and 5.5; findings D2-01,
D2-02 and D2-04 in `item55-audit-2-design.md`. Builder report: `docs/reports/cloud-fix55-opponents.md` on
`fix55-opponents`.

## fix55-opponents round 1: PASS (merge-ready 16cc1be0f704ef3601557d935bd8449cd5bef28f)

Scope of this push: design-2 only (the Warden through the search). design-1 and design-4 follow in later pushes.

### How I checked

- Commit `16cc1be0`, base `origin/main-ipy06f` at `baa4de7d`. The trial merge is a fast-forward (the branch starts
  at the base): no conflict. Seven files, all inside P5's paths plus one optional field in `src/contracts/meta.ts`
  (the option bag of `pickOpponent`; the report gives the reason, and it is the brief's own wording).
- `npm run typecheck` and `npm run lint`: clean.
- The touched tests and neighbours (`foundPlayer`, `matchmaking`, `foundPlayerWiring`, `vsFoundPlayer`, every
  `src/ui/screens/test/vs*`, the online and uiServices tests) and `tests/integrity`: 25 files, 199 passed.
- The whole vitest suite once: 524 files passed, 1 skipped; 10,716 tests passed, 3 skipped.
- Simulation untouched: no change under `src/sim`, `src/content`, `src/ai` or `tests/`, so `SIM_VERSION` and the
  goldens are as on the base. 36 seeded bot-vs-bot matches (`tools/sim-cli.ts match`, six General pairs including
  the Twins, Rook, Echo and the Warden, two seeds each, live and `--signatures 1` and `--signatures 2`) give the same
  final hash on the commit and on the base.
- Labelled AI modes unchanged: a dump of 1,456 opponent specs (War Path: every level at all five difficulties;
  Conquest: every board General; Daily: three difficulties; Skirmish: every General in three formats; the labelled
  Ladder; Arenas 1 to 8, several seeds) is byte-identical (spec hash and plan hash) on the commit and on the base.
- Found players against the labelled Ladder on the same saves (Arenas 1 to 8, 300 saves each, 2,400 picks): every
  pick where the labelled Ladder does not roll the Warden is identical apart from the disclosures (2,335 of 2,335).
  The 65 Warden rolls re-draw from the same stream to a spread of Generals and Commanders (no Warden).
- Not applicable this round: the 60% strength check (no level or plan change yet; it belongs to design-1).
- Captures (dev gallery, the real fixture VS screens): `fix55-opponents/r1-vs-found-player-844x390.jpg` (the found
  player's VS: no disclosure strip, nothing else moved) and `fix55-opponents/r1-vs-warden-labelled-1280x720.jpg`
  (the labelled Warden keeps "AI General" and his disclosure). Both also checked at the other size.
- Copy: no new or changed player-facing string (code comments only).

### What holds

- `OpponentOptions.online` exists, `opponentOptions` passes it only for a Ranked request, and all three Ranked call
  sites (`HomeScreen.tsx:284`, `:352`, `homeMode.ts:168`) already set `online: true`.
- `ladderOpponent` still draws the Warden roll, then skips him for an online request, so the rest of the draw is
  the same stream (`matchmaking.ts:316`). The labelled Ladder keeps him at 1 in 5 (`matchmaking.test.ts`
  unchanged and green; the new test re-checks the rate at 16-24% over 600 saves).
- `pickOpponentAt` gives a found player no disclosures, and VS draws the strip only when the foe is not a found
  player (`VsScreen.tsx:366`). The second guard is belt and braces and is tested on its own with a dressed spec.
- The announced Arena 8 event is left out, as the brief allows (a later +1 day that needs `HomeScreen.tsx`).

### FIX items

None.

### Nits (never blocking)

1. The online strip also drops the Rookie disclosure (`pickOpponentAt` returns before the A15.3 branch). In the
   real game a Ranked match cannot come before the two onboarding matches, so this never shows; a one-line comment
   saying so would stop a later reader from treating it as a bug.
2. `previewOpponent` in `src/app/uiServices.ts:121-135` still picks without `online`, so in Arena 8 it can preview
   the Warden while the Ranked match gets someone else. No screen calls it today (only the fixture services), so
   nothing shows; when design-1 lands, pass `online: true` there or delete the method.
3. Outside this package and older than it: the labelled Warden's VS reads "Plays by the same rules as you" right
   above "Brings all eight Legendaries at level 9." (see the 1280x720 capture). The two lines contradict each other.
   This is for P4 (copy), not a P5 fix.
