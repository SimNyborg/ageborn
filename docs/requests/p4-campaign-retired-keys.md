# Request to P4 (copy): keys P6 retired

From FIX55-CAMPAIGN (item 55, audit 2, P6), 2026-12-25. `src/i18n/ui.en.json` is P4's file, so P6 left these keys in
place and let `src/ui/screens/test/strings.test.ts` skip them (`retired`). Please delete them in your next pass and
take them out of that set:

- `ui.modesPanel.friendSoon` ("Coming with online play"): ui-12 removed the locked Friend Duel card from the Modes
  panel (`src/ui/screens/warPath/ModesSheet.tsx`); Friend Duel shows only in the online dev mock, where it has no lock.

Keys that go quiet while Conquest is folded into the War Path (design-8, `CONQUEST_FOLD_LIVE` on). They stay, because
the code still uses them with the switch off; please do not delete them, only note them:

- `ui.road.gate.conquest` ("Conquest opens"), `ui.profile.conquestStars`, `ui.result.progress.conquest`,
  `ui.mode.conquest.*`, `ui.conquest.*` and `ui.nav.conquest`.
- `title.conqueror.unlock` (`content.en.json`, "Earn 27 Conquest stars") is shown nowhere today, but if a screen ever
  shows title unlocks, with the fold it should read about the Conqueror levels, e.g. "Earn 27 stars on the Conqueror
  levels".

New P6 strings for your review are in `src/i18n/campaign.en.json`.

A note from P6's reviewer (round 1, nit 1), for your pass over `warPath.ui.tierLine` ("AI strength {tier}", your
file): since ui-7 the slot can hold the word "Rookie", so "AI strength Rookie" reads a little clipped; "AI strength:
{tier}" would scan better for both "AI strength: Rookie" and "AI strength: IV".
