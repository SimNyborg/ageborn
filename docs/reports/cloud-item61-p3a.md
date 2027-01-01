VS-skærmen har færre tekstlinjer: banneret om "Push past the middle" er væk, spilform og længde står i én mærkat, og AI'ens niveau står sammen med dens tier, med en note når niveauet afviger fra arenaens.
Profilen har nu kun fire knapper: Tilbage, flaget, én "Edit" (navn og udseende) og "More stats"; en kamp i listen åbnes ved at trykke på selve rækken.
Profilen scroller ikke længere på en telefon på langs; kun kamplisten scroller inde i sin egen boks.

# Cloud report: ITEM61-P3a (item 61, VS and Profile: findings 15 and 16)

Branch `item61-p3a`, from `origin/main-ipy06f` at `99bd700`. Plan: `docs/design-history/item61/simplicity-plan.md`,
section P3a, with the Step 0 corrections.

## What I built

**VS** (`src/ui/screens/vs/VsScreen.tsx`; text lines only, VS has no controls)

- The timed wars' crumble banner (`vs-rope`, "Push past the middle. From 10:00, ...") is gone. Last Base Standing keeps
  `vs-last`.
- Mode and length share one pill: "Ladder · Medium War", "Ranked · Short War", "Quick Battle · Medium War",
  "Daily Challenge · Medium War", "War Path · Level 3 · name". The training match keeps its single format pill.
- The AI's tier and level share one plate on every AI VS (owner item 58 Q3): "Tier III · Level 4", "Level 1" for a
  scripted General (Grogg, who had no level before). Where an arena level applies (Ladder vs AI, Quick Battle) a level
  off the arena's bot level says by how much: "Tier II · Level 6 · 2 above the arena", "... · 1 below the arena".
  Nowhere else (Conquest, the Daily, War Path, a picked Skirmish, the tutorial) and never with Standard levels.
- "Plan Lv 4.2" reads "Average level 4.2", on your side and on the found player's.
- Kept as the plan lists: portraits, names, AI and Player chips, trophies and arena, flags, connection bars, rank seats,
  the epithet, the General's line, the boss quote, Daily modifiers, "Both sides: every card Lv {n}", Warm-up, the
  leaderboard chip, disclosures, "Plays by the same rules as you".

**Profile** (`src/ui/screens/profile/ProfileScreen.tsx`, `profile.css`)

- One "Edit" beside the name opens a small panel ("Edit profile") with the name field and "Change look" (a jump to
  Customize › General). Both pencils are gone; the avatar is no longer a button.
- A playable match row is one button that opens its replay (a chevron at its end; hover tint and chevron nudge, press dip,
  the game's keyboard focus ring; still under Reduce motion). A row from an older build is a plain row with "Older version". No per-row Watch button.
- The favourite card, results by AI tier and the collection milestones moved into the "More stats" panel with the
  other figures. "More stats" keeps the "More" family's quiet toggle look but opens a Modal.
- At 844x390 the page does not scroll: identity, the three key figures, More stats and the match list, which scrolls
  inside its own panel (it now fills its column).
- `RankCard`, the flag entry and the "AI" match tags are unchanged.

**Dev gallery**: one appended block, `vs-ladder-gapup` and `vs-ladder-gapdown` (Ladder vs AI in Arena 4 at +2 and -1).

## Targets

Counted with `tests/e2e/controls.ts` on my own `vite preview` build, against `baseline.jsonl` (gallery rows; phone
844x390 / desktop 1280x720).

| Target | Baseline | Now | Plan |
|---|---|---|---|
| VS text, timed war vs AI (`g-vs-general`) | 14 / 15 | 11 / 11 | base − 3 |
| VS text, Ranked (`g-vs-player`) | 13 / 13 | 10 / 10 | base − 1 |
| VS text, other AI VS: Conquest Warden (`g-vs-warden`) | 15 / 16 | 12 / 12 | base − 2 |
| VS text, other AI VS: Daily (`g-vs-daily`) | 18 / 18 | 14 / 14 | base − 2 |
| VS text, Commander (`g-vs-commander`, my before run) | 14 / 14 | 10 / 10 | base − 3 |
| VS text, training match 1 (`g-vs-grogg`, my before run) | 10 / 10 | 11 / 11 | see note |
| Profile chrome (`g-profile-mid`) | 5 / 5 | 4 / 4 | ≤ 4 |
| Profile tiles | 6 / 11 | 5 / 11 | reported |
| Profile `[data-testid^="replay-"]` | 10+ | 0 | 0 |
| Every Profile control ≥ 44 px | yes | yes (Edit 88x44, rows 353x52, More stats 416x44) | yes |

Profile chrome now: Back, the flag, Edit, More stats. The phone tile count drops by one because the favourite card left
the page; the rows remain tiles.

Note on match 1: the training VS gains one line ("Level 1") because the plan puts the AI's level on every AI VS,
including the scripted ones. Match 2 (Pip, a Short War) loses the banner's two lines, so it comes out at base − 2.
If the owner wants no numbers at all in match 1, hiding it is a one-line change in `VsScreen.tsx`.

Flow rows (the real game from a fresh profile, `flow.mjs` and `flow2.mjs` at phone size against my build):

| Flow row | Baseline | Now | Plan |
|---|---|---|---|
| `r-16-vs-match2` text | 12 | 10 | base − 2 |
| `q-m22-vs-ranked` text | 13 | 10 | base − 1 |
| `q-m03-profile` chrome | 5 | 4 (Back, flag, Edit, More stats) | ≤ 4 |

At 667x375 (the overlap gate's small size) "Edit" is 64 px wide and the name's fitted size reserves its room; where the
card is narrower than 220 px the name takes the whole line and Edit sits under it.

## Strings

Added (English, `ui.vs` and `ui.profile`): `ui.vs.matchPill`, `tierLevel`, `tierGap` ("{tier} · {level}", for the gap
case), `levelN` ("Level {n}", a scripted General), `avgLevel`, `avgLevelNone`, `levelAbove`, `levelAboveOne`,
`levelBelow`, `levelBelowOne`; `ui.profile.edit`, `editTitle` ("Edit profile", the panel's title), `changeLook`,
`watchRow` ("Watch replay: {result} vs {name}, {format}").

Left unused (for the orchestrator's one deletion pass; listed in `strings.test.ts`'s retired set so the suite stays
green): `ui.vs.planLevel`, `ui.vs.planLevelNone`, `ui.vs.ropeTitle`, `ui.vs.ropeRow`, `ui.profile.editName`,
`ui.profile.watch`. Also unused now, in `avatar.en.json` (not mine): `avatar.ui.edit` (the avatar button's label).

AI-tells pass (Part 8) on every new string: plain words, sentence case, no em dashes, no "Lv" in new text, verbs on the
two new buttons ("Edit", "Change look"); "Level 6 · 2 above the arena" says the fact a player needs and nothing more.

## Decisions where the plan left a choice

- **War Path pill**: "War Path · Level 3 · name" (one pill), not the level pill alone: "Level 3" next to the AI's new
  "Level 4" plate would read as the same kind of level.
- **`{when}` in `ui.profile.watchRow`** became the result: a replay has no date. Reads "Watch replay: Win vs Captain
  Kettle, Short War".
- **The gap string** is the plan's "Level {n} · {d} above the arena", joined to the tier with `ui.vs.tierGap`, so the
  plate reads "Tier II · Level 6 · 2 above the arena". It fits on one line at 844x390 (checked in the shots).
- **More stats as a Modal** rather than the inline expander: opened inline it would make the page scroll at 844x390,
  which the plan rules out. The toggle keeps its old look, so it still reads as "more of the same".
- **Change look** saves a name typed first (an empty one is not saved), so nothing typed is lost by the jump.
- **No owner decisions** in this section, so no switches.

## Tests

- New: `src/ui/screens/test/simple-vs.test.tsx` (level line per mode, gap only where an arena level applies, one pill,
  no banner, kept disclosures), `src/ui/screens/test/simple-profile.test.tsx` (one Edit, Change look, row buttons, older
  rows, More stats), `tests/e2e/simple-profile.spec.ts` (chrome ≤ 4 and the labels, no `replay-` ids, no page scroll,
  44 px, panels open and close; phone and desktop), `tests/e2e/simple-vs.spec.ts` (text caps against the baseline, no
  controls, the arena gap; phone and desktop).
- Changed assertions about my screens only: `screens.test.tsx` (VS level lines), `interactions.test.tsx` and
  `general.test.tsx` (Profile's Edit), `strings.test.ts` (retired keys).
- Run and green: typecheck, lint, the whole vitest suite (612 files), `npm run build`, e2e `simple-profile`,
  `simple-vs`, `modes`, `flows`, `controls`, `customize`, `darkMode`, `flagAtlas`, `overlap`, `tester`, `ui-budget`,
  `boot` (local config against my preview; 425 + 20 + 18 tests). Two findings came up on the way and are fixed: the
  overlap gate's profile name was cut at 844x390n and 667x375 by the wider Edit (the name's fitted size now reserves
  Edit's room), and the rims gate refused my own focus-visible ring on the row (the game's keyboard ring draws it).

## Requests and notes for the orchestrator

- `ui-budget.spec.ts` rows: Profile 5 → 4 chrome at both sizes; VS text rows as in the table.
- DESIGN: A9 #4 (VS) and A9 #13 (Profile) can take the ui-plan 4.8 and 4.11 text I added.
- Remove after the last merge: the six `ui.*` keys above and `avatar.ui.edit`.

## Shots

Committed under `docs/design-history/item61/p3a/` (phone, 844x390): `before-vs-ladder-ai.png`, `after-vs-ladder-ai.png`,
`after-vs-arena-gap.png`, `after-vs-ranked.png`, `before-profile.png`, `after-profile.png`, `after-profile-edit.png`,
`after-profile-more.png`.


## Round 1 (review of ca20279d: FIX 1, nits)

- **FIX 1 (training VS gained a line): fixed.** The AI's level plate is hidden on both training matches, like the
  player's own level there; every other AI VS keeps it. `simple-vs.test.tsx` asserts no `vs-ai-level` on matches 1 and
  2 and the plate on general, commander, warm-up, Warden, Daily and Echo. ui-plan 4.8 and the decisions entry say so.
  Counts: `g-vs-grogg` 10 / 10 (its baseline), `r-16-vs-match2` (flow) in the table below.
- **Nit 2 (bare desktop column): taken.** From 1000x600 up the favourite card and results by AI tier also sit under the
  key figures in a quiet panel (read-only figures and one tile; chrome stays 4). Below 600 px high it is hidden, so the
  phone page still does not scroll. More stats keeps the full set.
- **Nit 3 (empty list): taken.** The history panel stretches to the column's height, empty or not.
- **Nit 4 (literal durations): taken.** The row transitions use `var(--ui-dur-small-out)`.
- **Nit 5 ("Lv" beside "Level" on the Daily):** left as the plan says; flagged for the words pass.
- **Nit 6 (pre-existing):** browser back with a Profile panel open leaves Profile, and the tier rows show the robot icon
  with the AI chip; both as on base, not changed here (the first is the shared Modal's back handling, not my files).

| Row | Baseline | Round 1 |
|---|---|---|
| `g-vs-grogg` text | 10 / 10 | 10 / 10 |
| `r-16-vs-match2` text (flow, phone) | 12 | 9 |
| `g-vs-general` text | 14 / 15 | 11 / 11 |
| `g-profile-mid` chrome | 5 / 5 | 4 / 4 (tiles 5 / 12, the desktop glance adds the favourite tile) |
| `g-profile-new` chrome | | 4 / 4 |

READY FOR REVIEW a5427352
