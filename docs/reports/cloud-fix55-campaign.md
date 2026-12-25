# FIX55-CAMPAIGN: P6 campaign and capsules (item 55, audit 2, section 5.6)

Branch `fix55-campaign`, from `origin/main-ipy06f`. Brief: `docs/design-history/item55-audit-2.md` section 5.6.
Newest section first.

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

### Still to come in this package

design-7 (the scripted capsule's own kind, the Odds sheet's Supply section), design-5's tag fix, ui-12 (Friend Duel
card), design-8 (Conquest into the War Path, behind a switch, save step unregistered).
