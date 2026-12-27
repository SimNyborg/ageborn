Customize har nu fire faner i toppen (General, Troops, Battlefield, Emotes) i stedet for otte, og ingen fane er skåret af på en telefon.
Battlefield og Emotes viser deres samlinger som en lille række over listen, så forhåndsvisningen ved siden af beholder sin fulde højde.
I General er knapperne til ansigtsdele mindre og hele, Fortryd vises først efter en ændring, og Shuffle har sit ord under ikonet.

# Item 61, package P6: Customize in four groups (cloud report)

Branch `item61-p6`, from `origin/main-ipy06f` at `99bd700`. Plan section: `docs/design-history/item61/simplicity-plan.md`,
"P6. Customize (finding 10)".

## What I built

- **Four groups.** The top folder tabs are General, Troops, Battlefield and Emotes, each with icon and label. They fit
  at 667 px. Battlefield holds Bases, Backdrops, Flags and Decorations; Emotes holds Emotes and Quotes.
- **Segment row.** A group of several collections shows them as the existing pill `Tabs` at the top of the list column
  (through `SegmentContext` in `MockLayout`), so the preview stage, the emote wheel and the quote wheel keep the height
  they had. Under 760 px the segments drop their icons and keep their words.
- **Which segment opens.** A group opens on the segment it showed last on this visit, else on the first segment with
  NEW items, else on its first.
- **NEW dots** sit on the group tab (`group-new-<group>`) and on the segment (`tab-new-<tab>`); opening a segment marks
  its items seen as before (age-paged collections unchanged).
- **Deep links.** The router's `CustomizeTab` ids are unchanged (`groups.ts` maps them), so "Try it on", the
  Collection's flag button (`tab: 'flags'`), Profile's pencil and the old `look` id land on their segment. No router
  change, no save change.
- **General.** Part tabs are compact (icon over a 12 px label, 58 x 50 px, 8 px apart) in a strip with edge fades like
  the shared `Tabs`; a deep link's selected slot scrolls into view. Undo shows only after a change. Shuffle keeps its
  word (icon over label, top-right of the stage, 52 x 54 px), clear of the portrait frame at 844 and 667 px.
- Back on the tab root was already gone (Step 0).

Files: `src/ui/screens/customize/{CustomizeScreen.tsx,groups.ts (new),CollectionPanels.tsx,GeneralPanel.tsx,customize.css,general.css}`,
`src/i18n/ui.en.json` (`ui.customize.groupBattlefield` "Battlefield", `ui.customize.groupEmotes` "Emotes"),
`docs/ui-plan.md` 4.5 (one new bullet), `docs/decisions.md` (one entry).

## Targets (chrome, `tests/e2e/controls.ts`, real flow with the tab bar)

| Screen | Viewport | Baseline | Target | Now |
|---|---|---|---|---|
| General (q-m17) | 844 x 390 | 22 | ≤ 18 | **18** |
| General (q-m17) | 1280 x 720 | 24 | (≤ 18, phone figure) | **21** |
| Troops | both | 13 | ≤ 9 | **9** |
| Battlefield › Flags, Decorations | both | 13 | ≤ 13 | **13** |
| Battlefield › Bases, Backdrops | both | 21 | ≤ 13 | **21** (age row, see below) |
| Emotes › Emotes, Quotes | both | 13 | ≤ 11 | **11** |
| Tiles (swatches and shapes on General) | both | 13 | unchanged | 13 |
| Clipped group or segment tab at 844, 800, 667 | | Quotes, General cut | none | **none** |

Baseline here means my own before run on `99bd700` (the same numbers as `baseline.jsonl` where it has the row: q-m17
22 phone and 24 desk). Gallery rows (dev routes, which keep a Back button and no tab bar) against `baseline.jsonl`:
general 18 → 14 (phone) and 20 → 17 (desk), look 18 → 14 and 20 → 16, troops 9 → 5, emotes 9 → 7; bases and flags
had no baseline row (17 and 9 now).

Desktop General is 21: the wider editor shows ten part tabs side by side (Face to Extras). I capped it at 22 in the
spec rather than hide part tabs on a wide screen to reach a phone number.

## Decisions where the plan left a choice

- **Pill `Tabs` for the segments, not `Segmented`:** the NEW dot needs a tab badge and the tests a test id per option;
  `Segmented` has neither, and I may not change `components/`.
- **Segment row in the list column:** my first build put it full width under the group tabs. At 844 x 390 it pushed the
  Bases stage and the emote wheel under the tab bar (seen in the shots), so I moved it.
- **Bases and Backdrops keep their age row** (8 age tabs): the plan's Battlefield target counted groups, segments and
  tabs only. A stepper like P4's would bring them to 15, but browsing skins across ages would take up to seven taps
  instead of one. Left as a question below.
- **Group test ids** are `group-<group>`; segments keep `tab-<tab>`, so the existing tests that click `tab-flags` and
  the like still find the segment after the group.

## Tests and checks

- Unit: `customize.test.tsx` (groups and segments, NEW dots on group and segment, last segment remembered, deep links
  incl. `look`), `general.test.tsx` (first tab is `group-general`, Undo hidden until a change and gone after undoing,
  Shuffle's word), `customizeIcons.test.tsx`, `customizeStage.test.tsx`: 74 passed.
- e2e (Chromium, `playwright.local.config.ts` against my preview): new `simple-customize.spec.ts` (caps at 844 x 390
  and 1280 x 720, no cut tab at 844 x 390, 800 x 360 and 667 x 375, 44 px hit areas, Undo after a change),
  `customize.spec.ts` (its `openCustomize` now picks group then segment), `flagAtlas.spec.ts`, `darkMode.spec.ts`,
  `ui-budget.spec.ts`: 368 passed. `tester.spec.ts` "Customize › General on a phone" passed (it now picks a part first,
  since Undo shows only after a change).
- `memory.spec.ts`: one navigation line changed (group before `tab-bases`); I did not run that spec (long, DPR 2,
  autopilot).
- typecheck and lint clean; `npm run build` green; the whole vitest suite: 610 files, 11,809 tests passed (3 skipped).
- AI-tells pass (Part 8) on the two new strings: "Battlefield" and "Emotes" are plain game words that name what the
  groups hold; no em dash, sentence case, no new icon style (existing tab icons).

## Shots

Committed under `docs/design-history/item61/p6/` (844 x 390, quantised PNG): `before-general_844.png`,
`after-general_844.png`, `before-bases_844.png`, `after-battlefield-bases_844.png`, `after-emotes_844.png`,
`after-troops_844.png`. I looked at every group and segment at 844 x 390, 800 x 360, 667 x 375 and 1280 x 720.

## Not done, requests and notes

- **Keys left unused in `ui.en.json`:** none (`ui.customize.bases` and `ui.customize.emotes` now label segments).
- **`ui-budget.spec.ts` rows:** no change needed (it passes); the row `customize-emotes` with strip `.ui-tabs--folder`
  now measures a strip that no longer scrolls.
- **DESIGN edit for the lead:** A9 Customize row: "Four groups: General, Troops, Battlefield (Bases, Backdrops, Flags,
  Decorations), Emotes (Emotes, Quotes); segments at the top of the list column." (plan table, P6 row).
- Known and unchanged: in Bases at 844 x 390 the card row starts under the segment row, so the card prices sit under
  the tab bar until the list scrolls (the stage stays in view). Emotes, Quotes and Backdrops already scrolled before.
- The list column's heading in Bases ("Base skin · Stone Age") repeats the selected age chip. Dropping it would give
  the cards back 30 px; I left it, as the plan does not name it.

## Questions

1. Bases and Backdrops: keep the age row (one tap to any age, 21 controls) or use an age stepper like P4's Army
   (15 controls, more taps)? I kept the row.

READY FOR REVIEW f21affd
