# Cloud builder FOUNDER-35: report

DONE: phase 2 passed review round 2 and a57dbc1e (code 2c383e56) is merged on `main-ipy06f` (orchestrator, 2026-12-26).
The founder switch stays off and save v19 stays unregistered until the switch-on job.

Owner queue item 35 (the founder reward). Branch `founder35`, from `origin/main-ipy06f` (c08318ee).

## Phase 1: the design (2026-12-25)

- `docs/design-history/item35-founder-reward.md`: launch = the public release; window = every save started on or
  before a close date in the build (recommended 30 days after launch), existing saves included, ended for good by a
  closing build; earned through a three-hand Founders' Wall (1, 3, 7 wins that count, no deadline); Cave Wall banner,
  Founder title, Cornerstone Frame, a Rare skin of the player's choice and 2,500 Amber; save v19 (prepared, not
  registered) plus an `ageborn.founder` keepsake that Reset progress keeps; six owner decisions; a Danish summary.
- Read only; no code changed. Waiting for "GO phase 2" in `docs/feedback/founder35.md`.

## Phase 2: the build (2026-12-25, branch `founder35b`)

Was ready for review at 3c23f958d4e2cbf0e4bbd532df9fe4c6b248407a; see round 1 below for the current state.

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
  never wear them (1,200-seed test since round 1) and the release filter never touches them.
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

`docs/reports/cloud-founder35/`: `welcome-844x390.jpg`, `welcome-1280x720.jpg`,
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

## Phase 2, round 1: the REVIEW-3 fixes (2026-12-25, branch `founder35b`)

Was ready for review at 3054dd4b757096d64d8be0c1a17bbc05d3c1deeb.

`origin/main-ipy06f` (e698c8bf) is merged in. The three conflicts were imports only: `src/app/boot.ts` keeps both
(`freshSave` and `pathsFromUrl`), `src/dev/screens/page.tsx` keeps main's lazy `drops` import with the founder
preview, and `ResultScreen.tsx` keeps both import sets.

### FIX 1: the close date

- `closesAt` is now the end of the named day in UTC-12, the last zone to finish a day: `FOUNDER_PREVIEW_CLOSES_AT`
  is 2027-03-01 23:59:59 at UTC-12, which is 2027-03-02T11:59:59Z (`1_803_988_799_000`).
- `founderCloseDate` formats in `Etc/GMT+12` (the IANA sign is reversed), so it still reads "March 1, 2027".
- `founder.welcome.body`, `founder.info.body` and `founder.about` say "on or before {date}"; the design's 4.2
  sentence and its copy table match.
- New tests. Meta: 23:59 on the named day in UTC-12 (11:59 UTC the next day) is a Founder, 12:00 UTC the next day
  is not, and the old UTC+14 end is well inside. Model: 11:59:59 UTC on 2 March reads "March 1", 12:00 reads "March 2".

### FIX 2: the Result step on a notched phone

- The step's Amber sits on the title line (as the Promoted step's Dust; `.result-reward__amber` had no style, so the
  icon also sat above the number).
- A new `step` wall size: 168 px, and 100 px on short landscape screens. The gift and its one action sit beside
  it: the looks on one line, then **Wear it** or **Pick your Rare skin** under them.
- "Cornerstone Frame" keeps to one line, and the Amber no longer crowds the wall.
- The step scrolls its row fully into the panel when it lands, and again once the gift has popped in.
- Measured with Chromium's safe-area override (47 px a side, 21 px at the foot), 7 s after the result opens:
  - **844x390**: the row ends 21 px above the panel's edge on every hand (hands 1-2: 123 px tall, hand 3: 82 px;
    before: 159-161 px and cut off).
  - **844x340**: it ends 1 px inside the panel on every hand.
  - **1280x720**: fits as before.

### Nits

- **SAVE_VERSION**: the registration notes in `src/save/migrations/founder.ts` gained step 4: raise `SAVE_VERSION`
  in `src/meta/rules.ts` to the same number, and why.
- **The slow test**: it is now 1,200 seeds (150 an arena, with and without the ranks) with a 30 s timeout of its own.
- **Byte equality**: a new test, "a season with the switch off is byte-identical to the base with no founder code",
  pins FNV-1a fingerprints of 40 matches with ticks, their rewards, and a new save. The fingerprints were frozen by
  running the same code on `main-ipy06f` e698c8bf (no founder code); this branch gives the same three.
- **Copy**: the founder step says "Wearing it", like the Promoted step.
- **Hand 3 after the pick**: the step shows the chosen skin (card art and name) with "Wearing it" where the button
  was (UI test added).

### Checks before push

`npm run typecheck` and `npm run lint` clean; founder tests 46 passed (content 6, meta 20, UI 15, app 6, with the new
ones); full vitest suite 11,166 passed, 3 skipped (559 files, 1 skipped); `npm run build` green. Screenshots reviewed at 844x390 and 844x340 with the
insets, and at 1280x720.

New screenshots in `docs/reports/cloud-founder35/` (the old `result-hand1.jpg` is replaced):

- `result-notched-844x390.jpg` and `result-notched-844x340.jpg`: hands 1-3;
- `result-hand2-1280x720.jpg`;
- `result-hand3-picked-844x390.jpg`.

### Still not done

- No Playwright e2e for the founder flow.
- No profile banners in battle.
- Registration and switch-on are the orchestrator's.

## Phase 2, round 2: the REVIEW round 6 fix (2026-12-26, branch `founder35b`)

READY FOR REVIEW: 2c383e56e6f388921bae7efd917d4af2292f6a7b

`origin/main-ipy06f` (bebb6b7e) is merged in, with no conflicts and no change to `package.json` or the lockfile.

### FIX 1 (S3): the byte-equality fingerprints

- I ran the test's own season (40 matches with ticks, their rewards, a new save) in a worktree of `main-ipy06f`
  bebb6b7e with no founder code. It gives `431fb5cb:26308`, `26791ee7:4306` and `0039b292:7183`, the same values the
  review computed on 50048107. The test now pins those, and its comment names bebb6b7e.
- If main moves again before the merge, recompute them on the new base with the same code.

### Nits

- **Design doc**: 4.1, 4.4 and the About line say "on or before 1 March 2027", and the copy table's
  `founder.welcome.wall` row has the shipped text.
- **Welcome date break**: `founderCloseDate` replaces the spaces with no-break spaces, so the date never splits.
  At 844x340 with the notch the welcome now reads "March 1, 2027." on one line (`cloud-founder35/welcome-notched-844x340.png`).
  The model tests check the no-break spaces, and the welcome test checks they reach the DOM.
- **Decisions log**: `docs/decisions.md` has a new section, "Item 35 phase 2 (FOUNDER-35)", with the switch, the
  unregistered save step, the UTC-12 close, the step's wall size, the scroll on landing and "Wearing it".

### Checks before push

`npm run typecheck` and `npm run lint` clean; founder meta and UI tests 34 passed; full vitest suite 11,185 passed,
3 skipped (567 files, 1 skipped); `npm run build` green. The welcome was checked at 844x340 and 844x390 with the
insets and at 1280x720, 7 s after it opens.
