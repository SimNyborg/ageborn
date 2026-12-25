# Review: FIX55-CAMPAIGN (item 55, audit 2, section 5.6, P6 campaign and capsules)

Reviewer: REV55-CAMPAIGN (cloud). Builder branch `fix55-campaign`, report `docs/reports/cloud-fix55-campaign.md`.
Sections newest last.

## fix55-campaign round 1: PASS (merge-ready 24123360e00d319ad843312b2fadd73b2d6e9f20)

Scope: push 1, ui-7 only (`tierLabel`/`tierWord`). design-7, design-5's tag, ui-12 and design-8 are still to come
and are not judged here.

### How I checked

- Commit `24123360` (49604c5c plus a merge of `origin/main-ipy06f`), trial-merged onto current `origin/main-ipy06f`
  (`f2ba3e4e`) in a scratch worktree: fast-forward, no conflict. Diff: 10 files, all inside P6's paths plus
  `docs/decisions.md` and a new test.
- `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite on the merge: 522 files passed, 1 skipped;
  10,716 tests passed, 3 skipped (includes the goldens and `tests/integrity`).
- Simulation: `src/sim` and `src/save` untouched, `SIM_VERSION` still `10.0.0`. 36 seeded bot-vs-bot matches
  (`tools/sim-cli.ts match`, seeds 1-12 across Short, Standard and Full, echo tiers 2-10 vs 5; live, `--signatures 1`
  and `--signatures 2`) give identical final hashes on the merge and on `origin/main-ipy06f`.
- Saves and capsule odds: not touched by this push (no file under `src/save`, `src/meta`, `src/content`).
- Captures at 844x390 and 1280x720 of Mode select (new, mid), Home (new, Quick selected, Skirmish), Profile (new,
  mid, More stats open), Conquest, the War Path and its level-1 sheet, and the real game's first launch, with the
  DOM text scanned for `Tier 0` on each: none found anywhere.
- Call sites: every `tierNumeral` in the UI now goes through `tierLabel`/`tierWord` except `VsScreen.tsx:302`,
  which the brief gives to P5. No other string interpolates a raw tier (`{tier}` appears only in `ui.vs.tier`,
  `app.vsTier` and `warPath.ui.tierLine`).

### What holds

- `tierLabel` and `tierWord` round exactly like `tierNumeral`, so a fractional tier never splits the two paths; the
  test covers -2 to 12. Profile's by-tier row lost its local `r.tier <= 0` special case, and its progress-bar label
  (which read "Tier 0" to screen readers before) now says "Rookie" too.
- The `tierWord` split is the right call: "AI strength Rookie" and "Highest AI tier beaten: Rookie" read as words;
  "Tier Rookie" or a bare "0" would not.
- At game scale the level sheet (`docs/reviews/fix55-campaign/r1-levelsheet-rookie-1280.jpg`), the Profile stat
  (`r1-profile-rookie-844.jpg`) and the by-tier list (`r1-profile-bytier-1280.jpg`) sit in their neighbours' type
  and spacing; nothing clips or wraps at 844x390.
- `decisions.md` notes that "Rookie" also names the Rookie AI disclosure, as the brief asks, with a reason.
- AI-tells pass and copy guide: no new string; the one word reused ("Rookie") is the game's own tier name.

### FIX items

None.

### Nits (not blocking)

1. "AI strength Rookie · Plays by the same rules as you" reads slightly clipped now that the slot can hold a word;
   "AI strength: Rookie" or "Rookie AI" would scan better. The key `warPath.ui.tierLine` is P4's
   (`src/i18n/warpath.en.json:204`), so this is a note for the copy editor, not for this branch.
2. On the War Path level-1 sheet the tier stays "Rookie" on every difficulty segment (Old Grogg has `tiers: null`).
   That predates this push and is correct for the tutorial General, but a player tapping Hard sees no change in the
   strength line. Worth a look when design-5's per-level constraints land.

## fix55-campaign round 2: FIX

Scope: push 2, design-7 (the `script` kind, the Odds sheet's Supply section), design-5's level tag, ui-12 (Friend
Duel card). design-8 and P1 are still to come.

### How I checked

- Commit `651f35f7`, trial-merged onto current `origin/main-ipy06f` (`b02b03f6`) in a scratch worktree: clean merge,
  no conflict. 28 files.
- `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite on the merge: 10,791 passed, 3 skipped (goldens and
  `tests/integrity` included).
- Simulation: `src/sim` untouched, `SIM_VERSION` `10.0.0`; the same 36 seeded matches (live, drops 1 and 2) give
  identical hashes on the merge and on `origin/main-ipy06f`.
- Capsules: content changes only by the new `kinds.script` entry; odds tables, bag and pity rules untouched.
  `sim-cli drops --mode smoke`: 17 pass on both trees, but the merge's numbers differ from base (deterministic: two
  runs of the merge are identical). Traced below (S2-1).
- Saves: no migration file, `SAVE_VERSION` unchanged; the schema picklist only widens, so every v18 save loads as
  before (the save suites pass). See nit 2.
- Captures 844x390 and 1280x720: the Modes panel, the War Path level-8 sheet, the Capsules tray and the Odds sheet
  (fixture states new and mid, both of which hold legacy allowance, so Supply shows there as it should), and the
  builder's no-allowance captures checked against the code.
- Not run: `tests/e2e/ui-budget.spec.ts` (`modes-panel`). The project's pinned Playwright wants a headless shell
  this container does not have; my captures of the panel show nothing clipped.

### What holds

- The scripted third capsule really is the same capsule in the normal path: `scriptFor` decides before the kind, the
  random stream is untouched, and the allowance dance in `open.ts` is gone. Pity counts as before.
- The Odds sheet drops the Supply chips and rewrites the reveal note only when the save has no allowance and no
  Supply Capsule; keeping the odds while a Supply Capsule waits is the honest call, and the decision is logged.
- design-5: `puzzle` is out of `SHOWN_ROLES`, and "Level 8 · No Economy research" sits in the role line's one text
  run at both sizes (`docs/reviews/fix55-campaign/r2-level8-tag-1280.jpg`, `r2-level8-tag-844.jpg`). The tag only
  appears where the goals already show, so it reveals nothing hidden.
- ui-12: the panel's "vs players" group now holds Ranked alone and reads clean; no greyed-out promise
  (`r2-modes-panel-1280.jpg`). Friend Duel stays in the online dev mock. The retired key is left for P4 with a
  request, as 5.0 asks.
- New strings ("Starter Capsule", "Sundial Capsules show their tier when you open them.", "No Economy research")
  pass the copy guide and the AI-tells pass: plain, the game's own nouns, no filler. Reusing "Starter Capsule"
  instead of a new name is sound: the tray and the show already use it for scripted capsules 1-5.

### FIX items

1. **S2. The capsule granted at "capsule 2 opened" is not always scripted, and off-script it now lies.** Script
   steps advance when a pity-counting capsule is *granted* (`grantCapsuleAt`, `scriptFor` at `grant.ts:166`), but the
   unlock fires when the second capsule is *opened* (`open.ts:120`). A player who earns capsules 3-5 before opening
   capsule 2 (any three finished matches with the tray left alone) reaches the unlock with `scriptStep` 5, so the
   grant at `open.ts:147` runs off-script. Before this push that was a Supply Capsule rolled on the published Supply
   odds (78% Bronze, 22% Silver to Aeon) and labelled "Supply Capsule". Now it is a `script` capsule with
   `scriptIndex: null`: always Bronze (`grant.ts:212`), random contents, and labelled "Starter Capsule" in the show
   (`capsuleKind.script.name`) and "Set to get you started" in the tray (`CapsulesScreen.tsx:49`), which is false.
   Reproduced on the merge: fresh saves, seeds 1-6, grant five `win` capsules, open the first two: the extra capsule
   is `{kind: 'script', tier: 'bronze', scriptIndex: null}` every time. The `drops` tool shows the same path (its saves
   start past the script), which is why its numbers moved. `scriptKind.test.ts`'s third case says this grant is
   "never granted so": it is.
   **Fix:** grant `script` only while the script still applies (`scriptFor(save, t) !== null`, or
   `save.scriptStep < t.capsules.script.length`); otherwise keep the old grant (a `daily` with the bank restored, whose
   odds the sheet then lists because a Supply Capsule is pending), or another kind whose name and odds are true.
   Give `FROM_KEY.script` a line that is true for an unscripted capsule, or make sure one never exists. Add a test for
   "capsules 3-5 granted before capsule 2 is opened", and rerun `drops --mode smoke`: it should then match base.

### Nits (not blocking)

1. `supplyShown` (`oddsModel.ts:255`) also counts a legacy pending `daily` that is really scripted capsule 3 (a save
   that opened capsule 2 before this push and has not opened 3). That player sees the Supply odds and "Sundial and
   Supply Capsules" without holding a Supply Capsule. `&& c.scriptIndex === null` fixes it.
2. Widening the save picklist without a version step means an old cached page that loads a save holding a `script`
   capsule rejects it as `invalid` (not `tooNew`), loads nothing and sets the copies aside
   (`store.localStorage.ts:203-233`); its first write then fills both slots with a fresh game, so a reload into the
   new build loads that, and the progress survives only in the set-aside copies. The window is small (a new
   player in the Pages cache window after the deploy), but it is the case `tooNew` exists for. The orchestrator
   may prefer to let `script` ride on the save step it registers for this package.
3. `HomeScreen.tsx:554` still says Friend Duel's "coming later" card lives in the panel. Not a P6 path; one line for
   whoever next touches Home.

## fix55-campaign round 3: FIX

Scope: push 3 (design-8, Conquest folds into the War Path, `CONQUEST_FOLD_LIVE` on, save step prepared) and push 4
(round 2's FIX and nit 1), reviewed together at `fcd9d6aa`. P1 is still to come.

### How I checked

- Commit `fcd9d6aa`, trial-merged onto current `origin/main-ipy06f` (`b02b03f6`): fast-forward, no conflict. 68 files.
- `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite on the merge: 536 files passed, 1 skipped; 10,818
  tests passed, 3 skipped (goldens and `tests/integrity` included).
- Switch off: with `CONQUEST_FOLD_LIVE = false` in the scratch tree, `vitest src/meta src/save src/content
  src/ui/screens src/app` fails only the 11 cases of the two fold suites that assert the switch is on; every other
  case (the board's, Gate 3's `conquestUnlock`, Mode select's card) passes as on `origin/main-ipy06f`.
- Simulation: `src/sim` untouched, `SIM_VERSION` `10.0.0`; the 36 seeded matches (live, drops 1 and 2) give identical
  hashes on the merge and on `origin/main-ipy06f`.
- Saves: `src/save/migrations` untouched, so every v18 save loads exactly as before with the switch on or off;
  `warPath.carried` is optional in contract and schema. The prepared step's tests run the frozen v18 fixture, every
  frozen fixture v1-v18 through the chain plus the step, idempotence, and the frozen General-to-level table against
  `conquerorLevels(content)` with and without merge15. The step derives what `carriedStars` already derives, so
  registering it changes nothing on screen.
- Capsules: `drops --mode smoke` on the merge is now identical to `origin/main-ipy06f`'s report line for line.
- Captures 844x390 and 1280x720 (dev pages, fixture `mid`: Pip 3, Kettle 2 and Moss 1 Conquest stars, no milestone
  claimed): the War Path map, the Bronze boss and Bronze L5 sheets, Mode select, Profile with More stats, the Trophy
  Road, and the old Conquest route.

### What holds

- Round 2's FIX 1 is fixed as asked: the Starter Capsule is granted only while `scriptFor` has a step, else the old
  Supply grant with the bank restored; the new test covers capsules 3-5 earned before capsule 2 is opened, and the
  `drops` report no longer moves. Nit 1 is fixed with a test.
- design-8 does what the brief asks: no Conquest card in Mode select (`r3-modeselect-1280.jpg`), the Modes panel or
  Home's nav; the old route lands on the War Path; a Conquest result pays nothing; the 9/18/27 chests and the
  Conqueror title move to the nine Conqueror levels and never pay twice (`milestonesClaimed` stays the record);
  Gate 3's "Conquest opens" becomes "Bigger capsules: more cards and Amber", which is true (`allAges.fromArena` 3 is
  that gate's arena); the board data stays in `generals.ts`.
- Keeping carried stars apart from `warPath.stars` is the better reading of the brief, and the report says why: a
  carried star that counted as a clear would skip levels and cost a veteran the boss's first-clear capsule, Epic and
  Amber.
- The milestone capsule moves from kind `conquest` to `warPath`; both count for pity and have no climb, so odds and
  pity are unchanged.
- New strings ("Conqueror", "9/27 stars · next chest at 18", "2 stars carried over. The first-clear reward still
  waits.", "Conqueror stars", "All 27 stars · every chest claimed", "Bigger capsules: more cards and Amber") pass the
  copy guide and the AI-tells pass. The sheet's two new rows sit in the existing row style and do not clip at 844x390.

### FIX items

1. **S2. A Conqueror chest that is already earned when the fold ships is not paid, and the sheet says it was.**
   `applyConquerorMilestones` runs only from `applyWarPath` when a *new* star lands on a Conqueror level
   (`src/meta/warPath.ts:275-278`). A save whose track already stands at or past a milestone on the day the switch
   goes on (own stars on bosses the player has beaten, plus carried Conquest stars, `max` per level) never had that
   chest paid: Conquest only counted Conquest stars. It stays unpaid until the player earns a new star on one of the
   nine levels, which for a player who has 3-starred every boss so far means the next region's boss. Meanwhile the
   sheet reads "Conqueror · 9/27 stars · next chest at 18" (`track.next` skips reached milestones, `LevelSheet.tsx`
   conqueror row), so the 9 chest looks paid. The dev fixture `mid` shows exactly this
   (`docs/reviews/fix55-campaign/r3-boss-sheet-9of27-1280.jpg`: 9/27, `milestonesClaimed: []`). Reproduced in meta:
   every Stone, Bronze and Medieval level at 3 stars, no Conquest: track 12, milestone 9 reached and unclaimed; a win
   on Gunpowder L1 pays nothing.
   **Fix:** settle reached, unclaimed milestones without waiting for a new star: run the payout on a path every save
   takes once the switch is on (the meta pass that runs at load or on the next War Path result of any level, with
   the steps shown where capsules from that pass are shown), and keep the guard that a Conquest-paid milestone never
   pays twice. Add a test for "track already at 9 when the fold ships, nothing claimed". If a chest can be reached
   and unpaid for a moment, the sheet must not call the next milestone "next".

### Nits (not blocking)

1. At game scale the carried stars on a locked node read as earned stars: the duller gold (`#c9a24a`,
   `warPath.css:759`) is hard to tell from the beaten nodes' gold next to it, and the node also wears its lock
   (`r3-map-carried-844.jpg`, the Bronze boss). A mark of its own (outlined stars, or Conquest's crest beside them)
   would say "carried, not cleared" without the sheet.
2. The sheet's new Conqueror row uses `CastleIcon`, the same icon as the Objective row two lines above. A crown or
   banner would keep the rows apart.
3. `conquestFoldStep.up` assigns `doc['warPath']` on its input. `migrate` clones before stepping
   (`migrations/index.ts:84`), so it is safe, but the sibling steps all build a new object; worth matching before the
   step is frozen.
4. `ResultScreen.tsx` is on 5.0's busy-file list; this push changes four lines in it. A note for the orchestrator's
   merge order, not a change.
5. Once the step has run, `warPath.carried` is frozen. If the switch is ever turned off and on again, Conquest stars
   won during the off period are not carried. Fine while the fold is one-way; say so in the switch-on note.

## fix55-campaign round 4: PASS (merge-ready 028d4abdf8dbb8fea0d576a8f719adf5f2987453)

Push 5: the round 3 FIX (Conqueror chests already reached) and nits 1, 3 and 5, plus the merge of
`origin/main-ipy06f` (`e7ef80bb`). P1 (fewer capsule kinds and tiers) is still to come as its own push and is not
part of this verdict.

### How I checked

- Trial merge of `028d4abd` onto `origin/main-ipy06f` (`e7ef80bb`) in a scratch worktree: a fast-forward (main is an
  ancestor). The builder's own change since round 3 is `c717a621` and `6218336d`: 9 files, 101 lines added, 20
  removed.
- `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite: 547 files, 10,950 tests passed, 3 skipped (goldens,
  `tests/integrity`, the save step's frozen v18 fixtures and the fold suites included).
- Sim: `src/sim` is identical to main and `SIM_VERSION` is still 10.0.0. Main's own sim changes since round 3 moved
  the hashes, so I took a fresh baseline on `e7ef80bb`: 36 seeded bot-vs-bot matches (seeds 1-12, Short, Standard and
  Full, live and drops 1 and 2) give the same hashes on the merge. `drops --mode smoke` gives a report identical to
  main's.
- Switch off (`CONQUEST_FOLD_LIVE = false`, then restored): `vitest src/meta src/save src/content src/ui/screens
  src/app` fails only the 13 cases in the two fold suites, all of which expect the switch on (the 11 from round 3
  plus the two new tick and result cases). The new "nothing with the switch off" case passes.
- The real app, not the dev page: the round 3 save (every Stone, Bronze and Medieval level at 3 stars, no Conquest,
  track 12, nothing claimed, save v18) written to `localStorage` through `LocalSaveStore`, then loaded. Captures at
  844x390 and 1280x720.

### What holds

- Round 3 FIX 1 is fixed. On load the slot written by the boot holds `milestonesClaimed: [9]` and one pending
  `warPath:jade` capsule; two more reloads leave both unchanged, so the chest pays once. The tray shows "Jade
  Capsule · From the War Path" (`r4-tray-jade-844.jpg`). Mama Moss's sheet then reads "Conqueror · 12/27 stars · next
  chest at 18" (`r4-boss-sheet-12of27-1280.jpg`), which is now true. The save stays v18: the step is still prepared
  and unregistered.
- `settleConquerorMilestones` keeps `conquest.milestonesClaimed` as the one record, so a chest Conquest paid never
  pays again, and it is a no-op with the switch off. It runs in `tickTimersAt` and after every War Path result, so
  every save reaches it. `grantCapsuleAt` has no tray cap, so a chest is never marked claimed without the capsule.
- `track.next` is now the first chest not paid, so the sheet cannot skip an unpaid chest even for the moment between
  reaching it and the next tick.
- The new tests cover exactly the round 3 case: next 9 before and 18 after, one payment from the tick and none from a
  second tick, one from a War Path result outside the track, none for a Conquest-paid chest, none with the switch off.
- The tester profiles marking their reached chests as claimed is the right call: a real player at that point has had
  them, and the tester tests would otherwise get chests they do not expect.
- Nit 1: carried stars on a node not beaten yet are now gold outlines on the empty star, and filled stars stay for
  beaten nodes only. At 844x390 the Bronze boss's two carried stars read as different from the filled stars on
  levels 4 to 6 next to it (`r4-carried-outline-844.jpg`). The node states are only beaten, current and locked, so no
  earned star can lose its fill.
- Nit 3: `conquestFoldStep.up` now builds a new object. Nit 5 is in `docs/decisions.md`. Nits 2 and 4 have sound
  reasons in the report (the fitting icons are taken; `ResultScreen.tsx` is untouched in this push).
- AI-tells pass and copy guide: no new strings in this push.

### Nits (not blocking)

1. A veteran whose chest is paid at boot just finds a Jade Capsule in the tray, "From the War Path", with nothing
   saying it is the Conqueror 9-star chest. Worth a line in the switch-on note (or a one-time toast when the fold
   pays a backlog), so the capsule has a reason the player can see.
2. The UI test name "a Conqueror level not beaten yet shows the track and its carried stars; the map shows them
   dull" (`src/ui/screens/warPath/test/conquestFold.test.tsx`) still says "dull" after nit 1; "outlined" would match.

## fix55-campaign round 5: PASS (merge-ready 6b16f0ef6687432e8eaa20107aa7e20e4cd39f2f)

Push 6: P1, five capsule tiers (Jade and Platinum retired), on top of push 5 (passed in round 4). The owner said yes
to P1; the orchestrator's conditions were that the odds sheet stays honest (every kind and tier the player can open is
listed with its odds) and that pity carries over.

### How I checked

- Trial merge of `6b16f0ef` onto `origin/main-ipy06f` (`e7ef80bb`, unchanged since round 4): a fast-forward.
  `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite: 547 files, 10,915 tests passed, 3 skipped.
- Sim: `src/sim` identical to main; the 36 seeded bot-vs-bot matches (live, drops 1 and 2) give the round 4 baseline
  hashes.
- `drops --mode smoke`: 16 pass, 0 fail. The 17th check of the baseline was Platinum's sure-skin rarity, which has no
  tier left. I also ran `drops --mode full` (10^6 openings): 16 pass; the stack-rarity roll is at p = 0.76 and the
  Supply odds at p = 0.30, so moving `src/meta/test/drops.test.ts` from seed 100 to 200 is a chance miss of a
  10^5-sample test, not a bias.
- `economy` on the merge and on `e7ef80bb`: the report's table holds line for line (Legendary to max 102 → 105 days,
  Rare 99 → 97, all Legendaries owned 22 → 21, daily copies 238 → 241, the same one pre-existing failure,
  "Focused War Plan at L7").
- The real app with an old save: arena 4, save v18, without `capsule.tiers5`, a Jade and a Platinum War Path Capsule
  in the tray (rolled on the seven-tier tables) and a bag in progress of 10 slots, two of them Jade (code 3) and one
  Platinum (code 5). Loaded, then opened the ex-Platinum capsule. Captures at 844x390 and 1280x720.

### What holds

- Pity carries over: the counters are not keyed by tier and the change does not touch them. Opening the ex-Platinum
  capsule moved `pity` and `opened` as for any counted capsule, with no page error.
- The tray: after boot the save holds `warPath:silver` and `warPath:gold`, `capsule.tiers5` and the ladder card flag;
  the bag codes are untouched and the save stays v18 (`r5-tray-relabelled-844.jpg`). The ex-Platinum capsule opens as
  a Gold Capsule with every card it was rolled with: two Legendaries, its sure skin and its 3,145 Amber
  (`r5-open-ex-platinum-844.jpg`). The content checks that a retired tier's old contents meet the tier it opens as, so
  the label never promises more than the capsule holds.
- The odds sheet is honest (`r5-odds-legacy-bag-1280.jpg`): it lists the five tiers a player can open with their bag
  counts, contents, guarantees and skin odds; the legacy bag's "left" column counts the Jade slots as Silver (3 left:
  one Silver, two Jade) and the Platinum slot as Aeon (1 left), which is how they draw; the summit line names only
  Aeon; the legacy note shows. The Supply section stays hidden without allowance, as design-7 set it.
- The bag encoding is frozen (`capsules.bagCodes`), so a bag filled before P1 reads the same, and `freshBag` writes
  only live tiers. `heldCapsule` also guards `openCapsuleWith`, so a save that is opened before its first tick cannot
  reach the capsule show with a retired tier (where `tierIndex` would throw); boot and save import both tick.
- Fixed rewards that named Jade or Platinum are mapped once where the meta tables are assembled
  (`retiredTiers.ts`), so P5's `generals.ts` and the raw tables stay untouched, and `grantCapsuleAt` maps any tier
  it is given, so a table patched elsewhere stays on the live ladder.
- Paying Silver rather than Gold for the old Jade rewards is a sound call, backed by the economy run: Gold added about
  14 sure Legendaries and put a Legendary's time to max outside its target.
- Kinds: nine to seven a player can see, with the report's reason for keeping Codex, Age and Age Unlock (each is named
  by its source, which is what T-D1 asks).
- AI-tells pass and copy guide: the three new strings are specific to Ageborn and plain. See nit 3 for one sentence.

### Nits (not blocking)

1. Two comments say no reward shrinks, which is no longer true for Jade: `capsules.ts` (`retired`: "rolled as
   `grants` (one tier up, so no reward shrinks)") and `types.ts` ("a live tier at least as high"). Jade's fixed
   rewards now pay Silver, which on the all-ages table is 800 Amber and 17/15/5/2 copies against Jade's 1,570 and
   32/23/12/4. The report says so; the comments should too.
2. The Supply odds comment says "a retired tier's share goes to the tier its rewards become", but Jade's 5% went to
   Gold (1.5% → 6.5%), not to Silver, which Jade's rewards become. The economy run used these numbers, so it is the
   comment that should change (or say why Supply differs from the fixed rewards).
3. `campaign.odds.bagLegacy`: "so it finishes with its old mix" and then "a Jade left in it opens as Silver" pull
   against each other, and the counts above it already show the new tiers. "Today's five tiers" will also read oddly
   in a month. Something like "Your current bag was filled before the five tiers. Its Jade slots open as Silver and
   its Platinum slot as Aeon; the counts above include them."
4. Not in the report's table: in `economy`, the War-Plan-only player's "blocked days 0-6" (days ending with a
   copy-ready upgrade the Amber cannot pay) goes from 0% to 14%. It is an info line, not gated, and days 11-120 move
   only 85% → 86%, but it belongs in the P1 decisions note.

## fix55-campaign round 6: PASS (merge-ready da7560e2f6b810453f2237b8c952edd125f5b9c4)

Push 7: the non-blocking nits of rounds 4 and 5. `origin/main-ipy06f` is now `028d4abd` (push 5), an ancestor of
`da7560e2`, so the merge is a fast-forward.

### How I checked

- The diff from `6b16f0ef`: comments in `capsules.ts` and `types.ts`, one string (`campaign.odds.bagLegacy`), the
  two tests that quote it or name the outline, `docs/decisions.md`, and the report with its captures. No rule,
  number or sim file changed, so the round 5 hashes, `drops` and `economy` results stand; I did not rerun them.
- `npm run typecheck` 0, `npm run lint` 0. Whole vitest suite: 547 files, 10,915 tests passed, 3 skipped.
- The real app with the round 5 legacy save (Jade and Platinum in the tray, Jade and Platinum slots in the bag):
  the odds sheet's note now reads "Your current bag was filled before the five tiers. Its Jade slots open as Silver
  and its Platinum slots as Aeon; the counts above include them." and fits at 844x390 and 1280x720
  (`r6-odds-bag-note-1280.jpg`). The relabel and the save version are as in round 5.

### What holds

- Round 5 nits 1-3 are done as asked. The new comments are true: `grants` may pay less than the old tier (Jade's
  Silver), and the Supply odds explain why Jade's share went up to Gold and why that costs no balance (the Supply no
  longer accrues).
- Round 5 nit 4 and round 4 nit 1 are written into `docs/decisions.md` (the 0% → 14% info line; the switch-on note
  should name a backlog chest paid at boot). Round 4 nit 2's test name says "outlined".
- AI-tells pass and copy guide on the new string: plain, specific, no dated "today's".

No FIX items and no new nits.
