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
