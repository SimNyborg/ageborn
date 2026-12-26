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
