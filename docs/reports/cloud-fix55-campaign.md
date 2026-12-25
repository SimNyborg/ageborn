# FIX55-CAMPAIGN: P6 campaign and capsules (item 55, audit 2, section 5.6)

Branch `fix55-campaign`, from `origin/main-ipy06f`. Brief: `docs/design-history/item55-audit-2.md` section 5.6.
Newest section first.

## Push 2: design-7, design-5's tag, ui-12

READY FOR REVIEW: 651f35f75cc89d947a09e0907db95235e3ecbbaf design-7 (scripted capsule kind, Odds sheet Supply section), design-5's level tag, ui-12
(Friend Duel card), plus the merge of origin/main-ipy06f

Round 1 (ui-7): PASS, no FIX items. Nit 1 (the "AI strength {tier}" wording) is P4's string: passed on in
`docs/requests/p4-campaign-retired-keys.md`. Nit 2 (Grogg's level-1 sheet stays "Rookie" on every difficulty, since
Grogg has no tiers) predates this branch and is right for the tutorial General; noted for the authored levels.

### design-7, the scripted third capsule (S2)

- New capsule kind `script` (`PendingCapsule.kind` in `src/contracts/save.ts`, both schema picklists,
  `capsules.kinds.script` in `src/content/capsules.ts`: climbs from Bronze, counts for pity, named "Starter Capsule").
  `openCapsule` (`src/meta/capsules/open.ts`) grants it right after capsule 2 instead of a `daily`. The roll is the
  scripted branch of `grantCapsuleAt` either way, so cards, tier, climb and the random stream are identical (test
  compares a `script` grant with a `daily` grant of the same save field by field); it no longer takes an allowance and
  puts it back. `daily` stays for the legacy allowance.
- Name: "Starter Capsule", not the audit's "Grogg's Capsule". Decision: the capsule show and the tray already call
  every scripted capsule "Starter Capsule" (`capsule.kind.starter`, `ui.capsules.starterSource`), and the Odds sheet
  says "Starter Capsules 1-5 hold set cards"; one name for one thing beats a new one.
- No save step: a save that already holds the old `daily` third capsule shows it as "Starter Capsule" already
  (`scriptIndex`), and its contents are rolled.
- The Odds sheet: `OddsModel.supplyShown` (allowance left, Home's test, or an unopened Supply Capsule in the tray).
  Without it the Supply odds are gone and the reveal note reads "Sundial Capsules show their tier when you open
  them." Decision: the brief named only the allowance test; a player holding a Supply Capsule must still see its odds.
- Paths outside the brief's list, needed for a new kind: `src/contracts/save.ts`, `src/save/schema.ts`,
  `src/content/schema.ts`, `src/capsule/catalog.ts` (climb set), `src/ui/screens/capsules/CapsulesScreen.tsx` (the
  kind's source line), `src/ui/components/oddsModel.ts`, and `src/content/test/strings.test.ts` (accepts content keys
  from `campaign.en.json`).
- Tests: `src/meta/test/scriptKind.test.ts` (3), `src/ui/components/test/oddsSupply.test.tsx` (3), and the four meta
  tests that expected the third capsule to be a `daily`.

### design-5's code, the level tag (S2)

- `puzzle` leaves `SHOWN_ROLES` (`LevelSheet.tsx`). `constraintTagKey(level)` tags a level whose ★★ goal constrains
  play: "Level 8 · No Economy research". Shown only with the goals (every puzzle level is past `goalsFromLevel`).
- Test: `src/ui/screens/warPath/test/levelTag.test.tsx` (every puzzle level and no other gets the tag; the rendered
  sheet says "No Economy research" and not "Puzzle").

### ui-12, the Friend Duel card (S2)

- `ModesSheet.tsx`: no locked "Coming with online play" card. Friend Duel shows only in the online dev mock
  (`online`), unlocked. The Modes panel's "vs players" now holds Ranked alone.
- The dead key `ui.modesPanel.friendSoon` is P4's (`ui.en.json`): left in place, skipped by the UI strings test, and
  requested for deletion in `docs/requests/p4-campaign-retired-keys.md`.
- Tests: two interaction tests rewritten; `tests/e2e/ui-budget.spec.ts`'s `modes-friend` case becomes `modes-panel`.

### Checks

`npm run typecheck` and `npm run lint` clean. `npx vitest run src/ui src/app src/meta src/capsule src/content
src/save`: 225 files, 3268 passed. Captures (844x390 and 1280x720, looked at; committed):
`design5-levelsheet-tag-phone.jpg`, `design7-odds-revealnote-phone.jpg`, `design7-odds-no-supply-desktop.jpg`,
`ui12-modes-panel-phone.jpg`. The Modes panel with one "vs players" card reads clean; the Odds sheet closes up where
the Supply chips were.

### Next

design-8 (owner said yes: switch on by default in its review push, save step unregistered), then P1 (owner said yes)
as its own push.

## Push 1: ui-7 (tierLabel)

READY FOR REVIEW: 24123360e00d319ad843312b2fadd73b2d6e9f20 ui-7 (tierLabel; commit 49604c5c plus the merge of origin/main-ipy06f)

### ui-7, tier 0 reads "Rookie" (S3)

- `tierLabel(tier, t, key = 'ui.vs.tier')` and `tierWord(tier, t)` next to `tierNumeral` in
  `src/ui/components/format.ts`. Tier 0 (after the numeral's rounding, and anything below) renders
  `ui.vs.tierRookie` ("Rookie"); every other tier stays "Tier IV".
- Call sites: Home plate (`plate.tsx`), Home's opponent row (`parts.tsx`), Mode select (Quick Battle difficulty
  hints, the Skirmish and Quick tier chips, the Daily's difficulty hints), the title screen's three chips (key
  `app.vsTier`), the War Path level sheet ("AI strength Rookie"), Profile (highest tier beaten, the by-tier rows and
  their bar labels), and Conquest. VS (`VsScreen.tsx:302`) is P5's call site, as the brief says.
- Decision: `tierWord` exists because two strings frame the tier themselves ("AI strength {tier}" and Profile's bare
  figure); giving them "Tier Rookie" or a bare "0" would both be wrong.
- `decisions.md` notes that "Rookie" also names the Rookie AI disclosure.
- Tests: `src/ui/components/test/tierLabel.test.ts` (Rookie for tier 0 and below, numerals for I to X, rounding, no
  "Tier 0" for any tier from -2 to 12). `npx vitest run src/ui src/app`: 1484 passed.
- Capture: `docs/reports/fix55-campaign/ui7-levelsheet-rookie-phone.jpg` (War Path level 1 at 844x390). Mode select
  at 1280x720 looked at too (Quick Battle reads "Tier IV" as before).

