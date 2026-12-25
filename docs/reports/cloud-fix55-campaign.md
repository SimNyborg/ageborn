# FIX55-CAMPAIGN: P6 campaign and capsules (item 55, audit 2, section 5.6)

Branch `fix55-campaign`, from `origin/main-ipy06f`. Brief: `docs/design-history/item55-audit-2.md` section 5.6.
Newest section first.

## Push 5: round 3 FIX (design-8)

READY FOR REVIEW: 028d4abdf8dbb8fea0d576a8f719adf5f2987453 the round 3 FIX (Conqueror chests already reached) and nits
1, 3 and 5, plus the merge of origin/main-ipy06f. P1 (five capsule tiers) follows as its own push.

### FIX 1 (S2): a chest already reached when the fold ships

- `src/meta/conquest.ts`: new `settleConquerorMilestones(save, content, now, folded)` pays every Conqueror milestone the
  track has reached and nobody has paid, as a War Path Capsule of the milestone's tier, plus its title.
  `conquest.milestonesClaimed` stays the record, so a chest Conquest paid never pays twice. `applyConquerorMilestones`
  keeps its level check and calls it.
- It runs on the first timer tick (`src/meta/timers.ts`; boot ticks every loaded save, so a veteran's chest is in the
  tray before any screen shows the track) and after every War Path result, whatever level was played
  (`src/meta/warPath.ts`; a chest still due there shows with the result).
- `src/content/conquestFold.ts`: the track's `next` is the first chest not paid, so the sheet never calls a later
  chest "next" while one is reached and unpaid (in practice the tick has already paid it).
- `src/app/tester.ts`: the tester profiles mark the chests their stars reach as claimed, as a player at that point
  would have them; otherwise their first tick would hand out chests the tester tests do not expect.
- Tests (`src/meta/test/conquestFold.test.ts`, "a chest the track had already reached when the fold shipped"): the
  reviewer's case (Stone, Bronze and Medieval at 3 stars, no Conquest: track 12, nothing claimed) shows "next" 9 before
  and 18 after; the first tick pays the 9 chest once and a second tick nothing; a War Path result on a level outside
  the track pays it once; a chest Conquest paid is never paid again, and nothing pays with the switch off.
- Captures (dev page, the reviewer's save; the page is reloaded so boot ticks it as a real load):
  `r3fix-r3tray-phone.jpg` (the chest waits in the tray: "Jade Capsule, From the War Path"),
  `r3fix-r3boss-phone.jpg` and `r3fix-r3boss-desktop.jpg` (Mama Moss: "12/27 stars · next chest at 18").

### Nits

1. Done: carried stars on a node not beaten yet are gold outlines on the empty star (`WarPathMap.tsx`, `warPath.css`);
   the old duller colour never reached the star, whose fill is fixed (`r3fix-wpmap-phone.jpg`, the Stone boss).
2. Not changed: the icons that would fit are taken (the crown marks the boss row, the flag the Lieutenant header,
   the trophy the road). A Conqueror mark of its own needs new art, so I left it for the art pass.
3. Done: `conquestFoldStep.up` builds a new object and leaves its input alone.
4. Noted for the merge order (`ResultScreen.tsx`); nothing changed in it in this push.
5. Written into `docs/decisions.md`: the fold is one-way; `warPath.carried` is frozen once the step has run.

### Checks

- `npm run typecheck` 0, `npm run lint` 0 on the merge.
- Whole vitest suite on the merge: 546 files passed, 1 skipped; 10,950 tests passed, 3 skipped. `npm run build` 0.
- `src/sim` untouched; `SIM_VERSION` unchanged.

## Push 4: round 2 FIX (design-7)

READY FOR REVIEW: fcd9d6aa873653ae9173f9e90938ab8aba972619 the round 2 FIX (the scripted third capsule off-script) and nit 1, on top of push 3
(design-8, still awaiting review), plus the merge of origin/main-ipy06f

### FIX 1 (S2): the capsule at "capsule 2 opened" off-script

- `src/meta/capsules/open.ts`: the Starter Capsule (`script`) is granted only while `scriptFor(save)` still has a
  step. Past the script (capsules 3-5 earned before capsule 2 was opened) the extra capsule is the old first Supply
  Capsule again: kind `daily`, rolled on the Supply odds, the allowance put back as before. Its name and the odds the
  sheet lists (a Supply Capsule is pending, so the Supply section shows) are true. No unscripted `script` capsule can
  exist any more, so `FROM_KEY.script` ("Set to get you started") stays true.
- Test: `src/meta/test/scriptKind.test.ts`, "capsules 3-5 granted before capsule 2 is opened" (seeds 1-6: the extra
  capsule is a `daily` with `scriptIndex: null`, the bank unchanged, no `script` in the tray). The old third case
  ("never granted so") is gone with the path.
- `npx tsx tools/sim-cli.ts drops --mode smoke`: 17 pass, and the report is identical to `origin/main-ipy06f`'s
  line for line (only the progress line and the report path differ).

### Nits

1. Done: `supplyShown` ignores a pending `daily` with a `scriptIndex` (the old scripted capsule 3), with a test.
2. Noted for the orchestrator: widening the save picklist (`script`) without a version step means an old cached
   page rejects a save holding a `script` capsule as invalid rather than too new. The window is small (a new player
   between capsule 2 and 3, inside the Pages cache window). The clean way is the one the reviewer names: let the
   orchestrator register the `script` kind together with this package's save step (design-8's
   `CONQUEST_FOLD_SAVE_VERSION`), so an old build sees `tooNew`. That step needs no code for it: a version bump is
   enough, because the new value only appears in saves written by the new build.
3. `HomeScreen.tsx:554` (the Friend Duel comment) is not a P6 path; left for whoever touches Home next.

## Push 3: design-8, Conquest folds into the War Path (switch on)

READY FOR REVIEW: f690a22e563e88b720d07ea1f48dc0728c528e50 design-8 (Conquest folds into the War Path behind `CONQUEST_FOLD_LIVE`, on; save step
prepared, not registered), plus the merge of origin/main-ipy06f

No review of push 2 yet when this went up; no FIX items open.

### The switch

`CONQUEST_FOLD_LIVE` in `src/content/conquestFold.ts`, one constant, **on** as the orchestrator asked. Off restores
the board exactly as before (its tests run with it off: `src/meta/test/conquest.test.ts`, and the board's UI cases
in `screens`, `interactions`, `a15` and `realMeta` switch it off for their case only).

### What the player sees with it on

- No Conquest card in Mode select, the Modes panel or Home's nav. The Conquest route (an old link or saved route)
  lands on the War Path. A Conquest result pays nothing (the board never opens).
- **The nine Conqueror levels:** each Conquest General's node on the War Path, the region boss they are, or for
  Baroness Ledger (no boss) her first Lieutenant node, Bronze L5. Their sheet gets a row "Conqueror · 6/27 stars ·
  next chest at 9" (castle icon, like Profile's stat), or "All 27 stars · every chest claimed".
- **Carried stars:** a General's Conquest stars show on that node (map: the same stars in a duller gold while the
  node is unbeaten; sheet: "From Conquest · 3 stars carried over. The first-clear reward still waits."). They are no
  clear: the node stays locked or current and its first-clear rewards still pay. Decision: the brief said "each
  Conquest star moves to that General's War Path boss node"; writing them into `warPath.stars` would mark the node
  beaten, skip levels nobody played and cost a Conquest veteran the boss's capsule, Epic and Amber (the Cosmic boss's
  Aeon among them). So they live apart (`warPath.carried`) and count only where Conquest's stars counted: the
  milestones and the title.
- **The milestones** (9, 18, 27: Jade, Jade, Aeon and the title Conqueror) pay from the Conqueror track: the stars on
  the nine levels, own or carried, whichever is more per level. They pay as War Path Capsules of the milestone's tier
  when a new own star lands on a Conqueror level; `conquest.milestonesClaimed` stays the record, so a chest Conquest
  paid never pays twice. Region star totals and star forts count own stars only (they pay for War Path play).
- Profile's "Conquest stars" becomes "Conqueror stars" (6/27); the result screen's progress bar follows the track.
- **Arena 3's gate:** "Conquest opens" becomes "Bigger capsules: more cards and Amber" (new gate reward kind
  `biggerCapsules`, which pays nothing itself: it names the all-ages capsule tables that start at Arena 3, already
  real). Decision: the gate needed a reason to exist that belongs to the game; that change is the real one at that
  gate.

### The save step (prepared, not registered)

- `src/save/conquestFold/step.ts`, version in one constant: `CONQUEST_FOLD_SAVE_VERSION = 19`. That is the same
  planned number as merge15's step; the orchestrator renumbers at the merge. `src/save/migrations/index.ts` is
  untouched.
- It writes `warPath.carried` from `conquest.stars` through a frozen General-to-level table and leaves `conquest`
  and `warPath.stars` as they are; idempotent; a save without Conquest stars gets `{}`.
- Until it is registered, `carriedStars` reads the same numbers from `conquest.stars`, so the switch works on
  today's v18 saves and registering the step changes nothing a player sees (tested).
- `warPath.carried` is optional in the contract and the schema (`src/contracts/save.ts`, `src/save/schema.ts`).
- Tests (`src/save/test/conquestFoldMigration.test.ts`, 8): the frozen table equals `conquerorLevels(content)` with
  and without merge15; the frozen v18 fixture (`conquestFold/fixtures/pre-fold.v18.json`) through the live chain plus
  the step equals `post-fold.json` and validates; no clear; idempotent; odd Conquest data; and every frozen fixture
  v1-v18 through the chain plus the step validates.

### Files

- New: `src/content/conquestFold.ts`, `src/save/conquestFold/{step.ts, fixtures/*}`, tests
  `src/meta/test/conquestFold.test.ts` (9), `src/ui/screens/warPath/test/conquestFold.test.tsx` (7),
  `src/save/test/conquestFoldMigration.test.ts` (8).
- meta: `conquest.ts` (`folded` argument, `applyConquerorMilestones`), `warPath.ts` (calls it on a new star),
  `titles.ts` (the title counts the track), `trophies.ts` (the gate kind).
- content: `arenas.ts` (Gate 3), `types.ts`/`schema.ts` (`biggerCapsules`).
- UI: `ModeSelectScreen.tsx`, `ModesSheet.tsx`, `home/parts.tsx`, `ConquestScreen.tsx` (redirect),
  `warPath/{LevelSheet.tsx, WarPathMap.tsx, warPath.css}`, `model/{warPath.ts, result.ts}`, `ResultScreen.tsx`,
  `ProfileScreen.tsx`, `TrophyRoadScreen.tsx`.
- Strings: six new keys in `src/i18n/campaign.en.json`. Keys that go quiet while folded (they stay for the switch-off
  path) and the `title.conqueror.unlock` wording are listed for P4 in `docs/requests/p4-campaign-retired-keys.md`.
- e2e: `tests/e2e/modes.spec.ts` skips the board test while folded and checks Mode select has no Conquest card.

### Checks

- `npm run typecheck` 0, `npm run lint` 0.
- vitest `src` + `tests/integrity`: 494 files passed, 1 skipped; 10,296 tests passed, 3 skipped.
- Playwright `tests/e2e/modes.spec.ts` + `ui-budget.spec.ts` (chromium): 314 passed, 1 skipped (the board test).
- No sim change: `src/sim` untouched, `SIM_VERSION` unchanged; goldens pass in the run above.

### Captures (looked at)

- `docs/reports/fix55-campaign/design8-boss-sheet-desktop.jpg`, `design8-boss-sheet-phone.jpg`: Stone boss with Pip's
  3 Conquest stars carried, Conqueror row, carried note, first-clear reward still offered.
- `design8-map-carried-phone.jpg`: the boss node with its carried stars, unbeaten.
- `design8-modeselect-phone.jpg` (no Conquest card), `design8-gate3-phone.jpg` (Gate 3), `design8-profile-desktop.jpg`
  (Conqueror stars 6/27).
- Seen, not mine: on the War Path the current boss node's "BOSS" tag renders as a tall gold bar over the portrait in
  these captures, with or without the fold (same picture on the same save with Conquest empty). Worth a look by the
  War Path visuals owner; I left it alone.

### Next

P1 (fewer capsule kinds and tiers), as its own READY FOR REVIEW push.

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

