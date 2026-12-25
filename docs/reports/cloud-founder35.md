# Cloud builder FOUNDER-35: report

Owner queue item 35 (the founder reward). Branch `founder35`, from `origin/main-ipy06f` (c08318ee).

## Phase 1: the design (2026-12-25)

- `docs/design-history/item35-founder-reward.md`: launch = the public release; window = every save started on or
  before a close date in the build (recommended 30 days after launch), existing saves included, ended for good by a
  closing build; earned through a three-hand Founders' Wall (1, 3, 7 wins that count, no deadline); Cave Wall banner,
  Founder title, Cornerstone Frame, a Rare skin of the player's choice and 2,500 Amber; save v19 (prepared, not
  registered) plus an `ageborn.founder` keepsake that Reset progress keeps; six owner decisions; a Danish summary.
- Read only; no code changed. Waiting for "GO phase 2" in `docs/feedback/founder35.md`.

## Phase 2: the build (2026-12-25, branch `founder35b`)

READY FOR REVIEW: 3c23f958d4e2cbf0e4bbd532df9fe4c6b248407a

Built on the GO's working assumptions. Everything sits behind `content.founder.phase`, which stays `'off'` with
`closesAt: null`; with the switch off the live game is byte-identical (meta test "the switch off changes nothing").
`founder35b` is `origin/founder35` (the first session's two commits) merged with `origin/main-ipy06f` (no conflicts).

### What is built

- **Content, contracts, save** (first session, kept): founder tables, `RewardStep` `founder`, the optional
  `SaveDoc.founder`, a schema repair that never erases a Founder, the prepared save step
  (`FOUNDER_SAVE_VERSION = 19` in one constant, not registered), and the `ageborn.founder` device keepsake.
- **Meta** (first session, plus `closeFounderWelcome`): grant in the open window, the three hands at 1/3/7 counting
  wins, the skin pick (or 200 Dust when every Rare skin is owned), `restoreFounder` from the keepsake.
- **App**: `src/app/founder.ts` `freshSave` restores a Founder from the keepsake at first launch and at Reset
  progress; the UI services gained `pickFounderSkin` and `closeFounderWelcome`.
- **Art** (`src/ui/components/avatar/founderArt.ts`): the Cave Wall banner (ochre hand stencils on limestone cloth)
  and the Cornerstone Frame (dressed limestone, quoins, a keystone with one hand), drawn in the ProfileArt families
  and reviewed beside bark, bone, tusk, crest and chrome at 16-150 px (`?dev=1#founder/still`). An `ochre` ribbon
  tier for the Founder title.
- **Screens**: the one-time welcome on Home (after Customize unlocks, over everything like a modal; a two-column
  layout on short landscape screens), the Result step (the hand pressing onto the wall, the looks, Wear it, the pick
  button), the Profile card (wall, since, next hand, pick, info), the skin pick sheet, Customize Special rows for the
  frame and banner and the title first in its list, the Settings › About line and the Reset step's "kept" line.
- **Dev previews**: `?dev=1&founder=1#screens/founder-*` (welcome, profile 0/2/3/full, result hand 1/2/3,
  customize, settings, home).

### Decisions where the design left a choice

- **Welcome copy**: the design's "Win three times and fill the wall" was wrong (the wall needs 7 wins). Now:
  "Wins that count fill the Founders' Wall. At 1, 3 and 7 wins you get ...".
- **Welcome honesty**: the card shows one pressed hand as the mark and the wall empty, not a filled wall the player
  has not earned.
- **Restore sets wins to the reached hand's threshold**, so a reset Founder with two hands needs 4 more wins for the
  third (no hand is ever paid twice; tested).
- **The founder looks stay outside the cosmetics rows** (first session's choice, kept): found players (bots) can
  never wear them (3,000-seed test) and the release filter never touches them.
- **The Founder title is marked seen** when Customize lists it, so no stray fresh pip.

### Measures

Economy, founder off vs on (`founderPreview`), 30 seeds, the engaged player (7 matches a day):

| Measure | Off | On | Gate |
|---|---|---|---|
| Collector: mean War Plan level on day 7 | 3.626 | 3.680 (+0.054) | ≤ +0.25 |
| War-Plan-only: median day every plan card is L10 (548 days) | 464 | 464 (0) | ≤ 2 days |

The 2,500 Amber lands in the first two days and is spread over the collection, so the curve barely moves.

Checks before push: `npm run typecheck` and `npm run lint` clean; new tests `src/content/test/founder.test.ts` (6),
`src/ui/screens/test/founder.test.tsx` (13), `src/app/test/founderKeepsake.test.ts` (6), the meta welcome test;
full vitest suite 10,632 passed, 3 skipped (515 files); `npm run build` green. Screenshots reviewed at 844x390 and 1280x720.

Name search: "Cornerstone Frame" and "Cave Wall" banner found in no other game. "Founder Wall" exists as a
recognition page in Asteria's founder pack; ours is an in-game wall of hand stencils, so I kept the name (see questions).

### Screenshots

`docs/reports/cloud-founder35/`: `welcome-844x390.jpg`, `welcome-1280x720.jpg`, `result-hand1.jpg`,
`profile-wall-states.jpg`, `skin-pick-844x390.jpg`, `customize-special-1280x720.jpg`, `contact-sheet.jpg`.

### Not done

- No Playwright e2e for the founder flow (unit and UI tests cover it; the e2e suite was not run in this session).
- The match scene does not draw profile banners by id, so the Cave Wall banner shows on Profile, Customize and
  Result, not in battle (same as every other profile banner today).
- Registering the save step and switching `phase` on are the orchestrator's (the switch test fails until both
  happen together).

### Questions

1. Keep the name "Founders' Wall" despite Asteria's "Founder Wall" page, or rename (for example "The Hand Wall")?
2. The welcome waits for Customize to unlock. A brand-new Founder sees it after a few matches, not on first
  launch. Fine, or should it come sooner?
