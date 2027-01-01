# Cloud builder FIX55-UI: item 55 P3 UI, icons, clipping and the last stubs

Branch `fix55-ui`, from `origin/main-ipy06f`. Brief: `docs/design-history/item55-audit-2.md` section 5.3 (ui-1 S1, ui-2,
ui-6, art-8, art-4, art-10's art, ui-12's Settings and dead code, ui-11).

DONE (2026-12-26 16:54 UTC): round 2 is PASS and merged on main-ipy06f. Round 4 (head 2778a67b, merged with
main-ipy06f at 30011b7c) answers the two non-blocking items and waits for the orchestrator's next pass; no new verdict
came in six hours of polling `docs/feedback/fix55-ui.md` every 15 minutes. Open for a later round: the New markers
request (other owners), the wallet chip over the Result tip, the Capsules column and shelf without a fade, the
lighthouse behind the War Path card at 844.

## Round 4

READY FOR REVIEW: 2778a67b1398e1772e31e3a53acf172d7f173be0 the two non-blocking items from "fix55-ui round 2: PASS, merged" (the New markers request revised off green, the tab-scroll guard waits for the scroll to stop), on top of origin/main-ipy06f (69a3bec2, a fast-forward: fix55-ui was already merged there), then cbe9c5f4 (fix-album, no shared files) merged in at 30011b7c; this report sits one commit above that merge

Answers the "Still open" paragraph of `docs/feedback/fix55-ui.md` section "fix55-ui round 2: PASS, merged".

| Commit | What |
|---|---|
| `ba898a2a` | ui-11: New becomes a paper label. `--ui-new` in `theme.css` (the paper text white, `#f4efe4`) with ink text and an ink rim, on `.ui-tag--new` and Home's "Unlocked" label (`.wp-unlock__new`, which was green). `docs/requests/fix55-ui-new-markers.md` rewritten to match. |
| `2778a67b` | ui-6: the tab-scroll guard in `ui-budget.spec.ts` waits until `scrollLeft` holds still for ten frames, instead of a fixed 800 ms, and now also for the strip that scrolls on open. |

**New markers.** Customize uses green for in use (the check badge, "Equipped", "In wheel") and gold for equipped and
tried on; red means danger; the rarity frames own cyan, amethyst and gold. The paper label takes none of them, is the
brightest small thing on a dark tile, and has 15.9:1 ink contrast. The revised request now covers every red or green
New a player sees: `.ui-card__new` (card tile), `.cos-tile__new` and `.cust-newdot` (Customize), `.gen-tile__new`
(General's frames and banners, the same red pill, missed in the first version), plus the card string `ui.card.new`
"NEW" to "New" and its pin at `components.test.tsx:207`. The Capsule show's stamps stay in capitals on purpose and are
left out. Seen at 844 x 390 with the CSS injected: `docs/reports/fix55-ui/new-markers-paper.png` (Album row next to all
four rarity frames, Customize tiles next to the green Equipped check, Home's Unlocked label); the Unlocked label also
checked at 1280 x 720.

**Tab-scroll guard.** Run with the fix in place: 6 of 6 pass. With `Tabs.tsx` put back to the old scroll target: 5 of
6 fail, as before, so the guard still catches the bug.

**Still on my list, not touched in this round** (all outside these two items): the wallet chip over the Result tip
during the Amber collect, the Capsules column and shelf without a fade, the lighthouse behind the War Path card at 844.

**Checks.** Typecheck clean, lint clean, vitest `src/ui/components`, `src/ui/screens/home`, `src/ui/screens/warPath`
25 files and 243 tests passed, UI budget 344/344 (844 x 390, 844 x 340, 800 x 360, 1280 x 720 and the notch cases).
No sim, content, package or lockfile change.

## Round 3

READY FOR REVIEW: 2b448ff908b7dfb6c27ba2d1b693a3c8ebb9f873 answers to "fix55-ui round 1: FIX" (FIX 1 tab scroll, FIX 2 Aegis, nits), on top of origin/main-ipy06f (bebb6b7e) merged in at a1d8c257; this report sits one commit above it

Answers `docs/feedback/fix55-ui.md` on `main-ipy06f`, section "fix55-ui round 1: FIX" (the orchestrator's local review
round 6). `origin/main-ipy06f` at `bebb6b7e` is merged in first (merge `a1d8c257`, clean, no conflicts). fix59 is not on
`main-ipy06f` yet, so its theme rules and its overlap allowance arrive with whichever merge comes second; the notch
allowance in `fix59:tests/e2e/overlap.spec.ts` can be deleted then, as the review says.

| Item | Commit | What changed |
|---|---|---|
| FIX 1 (S2) tab scroll | `e74056ef` | the selected tab scrolls fully into its strip, clear of the 40 px fade |
| FIX 2 (S3) Aegis | `944ab207` | the centre shield carries a gold lambda, not a ring and dot |
| FIX 3 (S3) hat names | none | a merge-time action for the orchestrator, as the review says (see below) |
| Nits | `96300c5d`, `2b448ff9` | `decisions.md` lines, the `kitTheme` comment, a request for the live New markers |

### FIX 1: the selected tab scrolls into view (`src/ui/components/Tabs.tsx`, `tests/e2e/ui-budget.spec.ts`)

The review is right: `.ui-tabs` is `position: relative`, so the strip is each tab's `offsetParent` and `offsetLeft` is
already strip-relative; subtracting `box.offsetLeft` threw the target off by the strip's offset in its parent. The
target is now `tab.offsetLeft` when the strip is the `offsetParent` (offsets ignore an entrance scale, which rects do
not), and the rects with `scrollLeft` otherwise. The padding is 44 px, so a selected tab clears the 40 px edge fade.

Measured at 844 x 390 (distance from the strip's start and end; a fade is on only where the strip can scroll further):

| Strip, selection | No notch | 47 px notch |
|---|---|---|
| Backdrops' ages, End (Cosmic Age) | 352 / 0, at the end, no end fade | 292 / 0, at the end, no end fade |
| Backdrops' ages, End then Left (Future Age) | 298 / 58 | 238 / 58 |
| Backdrops' ages, Home then 3 right (Gunpowder Age) | 174 / 152 | 174 / 92 |
| Customize folders, opened on Emotes | 641 / 73 | 575 / 45 |
| Customize folders, End (Quotes) | 715 / 0 | 621 / 0 |

New guard in the UI budget spec (6 tests): Backdrops' age strip after End and after End then Left, and the folder
strip opened on Emotes, each with and without the 47 px notch. The selected tab must lie inside the strip and at least
40 px from an edge that fades. Without the fix 5 of the 6 fail ("Cosmic Age ends inside the strip", "Future Age...",
"Emotes..."); with it all 6 pass.

### FIX 2: Aegis (`src/visuals/parts/powerVignettes.ts`)

`vig.aspis.b` now carries one bold gold lambda, the Spartan blazon, on its maroon field, in place of the ring and dot.
The locked shields, the spears, the glancing arrow and its spark stay. Capture: `docs/reports/fix55-ui/fix2-aegis-lambda.png`
(the Army deck tile at 2x): it reads as a painted hoplite shield turning an arrow.

### FIX 3: hat names

`src/i18n/avatar.en.json` is P4's file, and the review files this under the orchestrator's merge:
`docs/requests/fix55-ui-hat-names.md` holds the two strings ("Hoplite Helm", "General's Crown"). This round adds the
`decisions.md` line that the ids (`hat_horned_helm`, `hat_tin_crown`) are historical, so the merge only needs the two
strings.

### Nits

- **Touch icon link:** unchanged; it stays the WP0 request (`docs/requests/fix55-ui-apple-touch-icon.md`), for the merge.
- **The live New markers:** new request `docs/requests/fix55-ui-new-markers.md` for `.ui-card__new` (`cardTile.css`)
  and `.cos-tile__new` (`customize.css`): green with ink text, no dark text shadow, sentence case.
- **Dead Diorama comment:** `kitTheme`'s doc comment is back above `kitTheme`.
- **decisions.md:** new section "Item 55 P3" with the Language row, the strings, New in green, the lighthouse, the hat
  ids, the notch rule and the Aegis blazon.
- **Not done, outside the brief's list:** the wallet chip over the Result tip during the Amber collect (audit finding 6's
  Amber pill half), and the Capsules column and shelf that scroll without a fade. Both are fair; they belong to a later
  round or to their screens' owners.
- **The 336 px in the notch rule:** kept. Every live mode keeps that dock width; only the unreachable Friend Duel mock is
  wider. A live mode whose dock grows fails the guard on Home's plates; the review is right that a new mode's own plate
  would need a guard of its own.
- **For the owner's V6 look:** the review's notes on Smoke Screen (spyglass), Great Magnet (iron) and Field Hospital
  (stretcher) are passed on to the owner below, not changed in this round.
- **The lighthouse at 844:** only its lantern shows above the War Path card there; at 1280 it shows whole. Left as is.

### Checks (round 3)

All on the merged tree (`origin/main-ipy06f` at `bebb6b7e`; no newer commits before the push):

- `npm run typecheck` and `npm run lint`: clean.
- Full vitest: 561 files passed, 1 skipped; 11,106 tests passed, 3 skipped.
- `npm run build`: passes.
- UI budget e2e (`ui-budget.spec.ts`, Chromium, dev server): 344 of 344 passed, the 6 new tab-scroll tests and the 12
  notch tests included.
- Captures: the tab-scroll table above (measured with and without the notch) and the Aegis tile at 2x.
- No sim, golden, `SIM_VERSION`, content data, `package.json` or lockfile change.

## Closing of round 2 (2026-12-26 03:14 UTC)

No reviewer file (`rev55-ui` never appeared) and no new orchestrator note in the 4 hours after the round 2 push, polled
every 15 minutes. Last work commit `430742121220d9d727a356db5b3d56c37d0e1cf5`; round 1 and round 2 both await a verdict.
Open for the owner: the Dust look (V4) and the power cards (V6; the review asks the owner to look closely at Smoke Screen, Great Magnet and Field Hospital at 96 px). Open for other packages: the requests in
`docs/requests/fix55-ui-*.md` (the apple-touch-icon link for WP0, the hat names for P4). Not done in P3: the
landmarks' blank boards.

## Round 2

READY FOR REVIEW: 430742121220d9d727a356db5b3d56c37d0e1cf5 the orchestrator's notch chip (Home's tabs fit beside the mode button on notched phones), on top of origin/main-ipy06f merged in at 354f08af; this report sits one commit above it

Answers `docs/feedback/fix55-ui.md`, "One more item for P3 (orchestrator)". The reviewer's file
(`docs/reviews/fix55-ui.md` on `rev55-ui`) did not exist when this round started, so round 1 has no verdict yet.

### The notch chip (`src/ui/screens/home/lobby.css`, `tests/e2e/ui-budget.spec.ts`), commit `43074212`

Cause: the shell bar's side margins are `16 px + the safe area`, and Home's dock (the 152 px mode button, an 8 px gap
and the 176 px Battle) keeps its width. At 844 x 390 with 47 px a side the row has 718 px for 440 px of tabs and the
336 px dock, so the tab bar ran 58 px under the mode button and Customize covered the "R" of Ranked. Container queries
cannot read `env()`, so no breakpoint could see the notch.

Fix: on Home, at 800 px wide and up and 480 px tall and under (every notched iPhone in landscape is 812 px wide or more),
the tab width is `clamp(64px, (100cqw - margins - safe areas - dock - 8px) / tab count, the usual token)`. Measured:

| Viewport, safe area a side | Tab width | Gap to the mode button |
|---|---|---|
| 812 x 375, 44 px | 69.6 px | 8 px |
| 844 x 390, 47 px | 74.8 px | 8 px |
| 852 x 393, 59 px | 71.6 px | 8 px |
| 932 x 430, 59 px | 87.6 px (just under the token) | 8 px |
| 844 x 390, none | 88 px (unchanged) | 36 px |
| 812 x 375, none | 80 px (unchanged) | 44 px |
| 667 x 375 and 1280 x 720 | unchanged (outside the rule) | 27 px and 184 px |

Every label ("Customize" is the longest) stays whole at 69.6 px, and every tab stays wider than 44 px. The tabs on other
screens are untouched (the rule needs `.hub-dock`). New guard in the UI budget spec: Home's last-picked, searching and
found plates at 812, 844, 852 and 932 px with each phone's insets (Chromium sets them, as in `hud.spec`): the tab bar
ends 8 px or more before the mode button, no tab label is cut, and a tab is 64 px or wider. It fails without the fix
("the tab bar ends -58 px before the mode button") and passes with it.

Captures: `docs/reports/fix55-ui/notch-844-before.png` and `notch-844-after.png` (844 x 390, 47 px a side).

The `336px` in the rule mirrors the dock's widths at that size (lobby.css's `--minw: 152px` and the XL button token's
176 px). If the dock grows, the new guard fails, so the overlap cannot come back unnoticed.

### Checks (round 2)

All on the merged tree (`origin/main-ipy06f` at the merge, no newer commits before the push):

- `npm run typecheck` and `npm run lint`: clean.
- Full vitest: 546 files passed, 1 skipped; 10,950 tests passed, 3 skipped.
- `npm run build`: passes.
- UI budget e2e (`ui-budget.spec.ts`, Chromium, dev server): 338 of 338 passed, the 12 new notch tests included.
- Captures at 844 x 390 with the notch (before and after); 1280 x 720 is outside the rule and measured unchanged
  (120 px tabs, 184 px to the mode button).
- No sim, golden, `SIM_VERSION`, content, `package.json` or lockfile change.

## Round 1

READY FOR REVIEW: 2eb2e36f4decfc4c60abcaf46cf57999a9d27fcd all eight P3 items (ui-1, ui-2, ui-6, art-8, art-4, art-10, ui-12, ui-11), merged with origin/main-ipy06f; this report sits one commit above it

Status: all eight items built, one commit each, with captures under `docs/reports/fix55-ui/`. No sim change: no
golden, `SIM_VERSION`, save version or content data changed (one type union and its schema line lost a variant no item
uses). No `package.json` or lockfile change. `origin/main-ipy06f` (with depth-stakes and depth-board) is merged in.

| Item | Commit | What the player sees now |
|---|---|---|
| ui-1 Dust | `0bb15bf7` | a pale moonstone heap of fine grit with rarity flecks; one fleck catches the light on each counter tick |
| ui-2 favicon | `d94fc4bc` | the emblem's shield and hourglass on slate, plus a 180 px home-screen icon |
| ui-6 clipping | `3c7a6930` | no cut text in the Result recap on a phone; the selected tab scrolls into view, strips fade at a cut edge |
| art-8 power cards | `49a857b2` | nine cards show the moment the power lands, drawn from the age's props |
| art-4 Home island | `32b3d9ce` | Powder Bay's ship floats in a lagoon on the island; a lighthouse behind; two new cloud shapes |
| art-10 hats | `cec72109` | the Hoplite's crested bronze helmet and a General's crown with the Ageborn emblem |
| ui-12 stubs | `358e01e8` | no disabled "Dansk" choice in Settings; dead "coming soon" code and strings gone |
| ui-11 caps | `590fd242` | "Unlocked" and "Cancel" in sentence case; the New tag is green, not the destructive red |

### ui-1: Dust (`src/ui/components/{icons.tsx, collect.ts, collect.css, currency.css}`)

- **Icon.** A rounded heap of fine grit (computed path: a soft peak with a grainy edge of small bumps), moonstone
  colours `#eef2f7` / `#b4bfcd` / `#7d8a9d`, a cel shade band on the right, a foot band and a rim light. Flecks in
  the rarity colours: gold, blue (rare), amethyst (epic) and green (`TIER_COLOR.jade`). No star, no halo, no violet.
- **Three LODs.** At 18 px and under: the heap and two big flecks (gold and blue), so it reads as a grey heap with
  sparks and never as a blob. 19-30 px: four flecks. Larger: four flecks and a stipple of grains.
- **Motion.** On the counter, one fleck (the gold one) catches the light: an opacity glint every 4.2 s on shining
  counters, and once on each landing tick of the collect flight (`pulse()` lights `.ui-cur__glint`). Reduce motion
  stills it.
- **Collect flight.** The motes (`collect.ts`) are grit clumps now: three grains and one fleck, tinted silver, gold,
  blue, amethyst or green in a fixed cycle that is mostly silver. The shed glints are chip shards for both currencies.
- **Amber stays apart.** At 24 px Dust is cool and pale next to Amber's warm orange; captures below.
- Captures: `v4-dust-topbar.png` (Dust next to Amber in the top bar, 844 and 1280), `v4-dust-sizes.png` (every size
  and LOD on dark and light plates).

### ui-2: favicon (`public/favicon.svg`, `public/apple-touch-icon.png`)

- The Wordmark emblem's shield and hourglass on slate `#0f1218`, without the swords (they turn to noise under 32 px).
- 180 px `apple-touch-icon.png`, rendered from `docs/reports/fix55-ui/apple-touch-icon.svg`.
- The `<link rel="apple-touch-icon">` line belongs to WP0's `index.html`: request `docs/requests/fix55-ui-apple-touch-icon.md`.
- Capture: `ui2-favicon-sizes.png` (16, 32, 48, 64 px).

### ui-6: clipping (`Tabs.tsx`, `theme.css`, `result.css`, `tests/e2e/ui-budget.spec.ts`)

- **Result recap.** `.result__recapBody` loses `overflow:auto`; at a max height of 420 px the recap shows four rows
  (turret kills and evolves hide). At 340 px with a level badge, the rows tighten (line-height 17 px) so nothing sticks
  out.
- **Tabs.** The selected tab scrolls into view inside its strip only (instant the first time, smooth after, instant
  under reduce motion). While the strip can scroll, a 40 px mask fades the cut edge.
- **Budget spec.** New strict pages: result-heavyGap, result-retreat (a defeat recap), customize-quotes and
  capsules-sundial. Clip checks on `.result__stats li` and `.result-tip__text`, plus containment checks (each recap row
  inside `.result__recap`, the tip text inside `.result-tip`, the selected tab inside its tablist). The checks fail on
  the old CSS (the Evolves row, the Quotes tab) and pass now.
- **Decision.** The clip checks live in the spec as selectors, so `ResultScreen.tsx` needs no `data-clip-check`
  attributes and was not touched (see "ResultScreen" below).
- Captures: `ui6-result-defeat-844.png`, `ui6-customize-quotes-844.png`.

### art-8: power cards (`src/visuals/parts/powerVignettes.ts`)

Each card shows the moment the power lands, from the age's own props, and the generic symbols are gone (no reticle, no
plus signs, no music notes):

- Rockslide: a crag edge with slabs mid-tumble and dust. Stampede: two aurochs (0.7 and 1.0 scale), clods and dust.
- Aegis: three locked hoplite shields, spears, a glancing arrow and a spark.
- Great Bell: the belfry, the bell mid-swing and its sound arcs. Royal Decree: the herald's trumpet with its crowned
  banner unrolling and call arcs.
- Smoke Screen: a smoke wall with a musket barrel poking through. Sharpshooter: a barrel, a smoke puff, the muzzle
  flash and a shako knocked off.
- Field Hospital: a tent, a stretcher, a bandage roll and a satchel. Great Magnet: a lift magnet yanking a rifle and a
  helmet through the air.
- The unused `vig.bell` and `vig.scroll` parts are removed.
- Capture: `v6-power-cards.png` (the 96 px sheet, the Army deck row with Aegis among the Bronze powers, and the battle
  tray with Rockslide and Stampede).

### art-4: Home island (`Diorama.tsx`, `ArenaScene.tsx`, `warPath/skyArt.tsx`)

- **Powder Bay.** The ship stood behind the island's rim, so only its masts showed, like masts on a plank. It now
  floats in a lagoon cut into the back rim (the channel opens to the sky), hull at the waterline with the near water
  lapping it, rocking on the old `hd-ship` motion, with three powder kegs on the beach.
- **Backdrop.** The far ship would now be a duplicate, so it is a lighthouse on a headland with a lit lantern. It moved
  to the left, because the battle panel covers the right third of Home at every size.
- **Clouds.** Two new shapes: a long low bank and a lopsided tower. Home's five clouds are now five different shapes.
- Not done: "the blank boards behind the right base" (`landmarks.tsx`) was a maybe in the brief; I left it.
- Capture: `art4-powder-bay.png` (1280 and 844).

### art-10: hats (`src/ui/components/avatar/starter.ts`)

- `hat_horned_helm` is the Hoplite's helmet: polished bronze, cheek guards over the ears, a verdigris rim cut in two
  brow arches with a short nose guard, a red horsehair crest whose tail trails back behind the head (sways).
- `hat_tin_crown` is the General's crown: a blackened iron circlet edged in gold, two gold spikes each side and the
  Ageborn emblem (the hourglass on its bronze shield) over the brow.
- Ids stay (`look.ts` LEGACY_MAP equals `save/migrations/v12.ts`). The names are P4's: request
  `docs/requests/fix55-ui-hat-names.md` suggests "Hoplite Helm" and "General's Crown".
- Capture: `art10-hats.png` (bust 180, head 64, head 28).

### ui-12: Settings and dead code

- Settings: the Language row is gone, not just the disabled "Dansk". With English the only choice, a one-option control
  says nothing; the row comes back with the Danish build (v1.1).
- `fieldSlotLockKeys` loses the "coming soon" branch: battles play the Field slot (`FIELD_SLOT_IN_BATTLE` is on since
  the MVP pass), so an earned slot is open.
- The bare `{ kind: 'warPath' }` cosmetic source goes: no item uses it, and merge15's switch-off path only maps
  `warPathBoss` and `warPathStars`. Checked before removing.
- **Beyond the listed files (one line each, needed by the removal):** the source-icon `case` in
  `customize/CollectionPanels.tsx` and the schema variant in `content/schema.ts`. Two tests changed with the behaviour
  they tested (`interactions.test.tsx`: no language row; `army.test.ts`: no "coming soon" case).
- **Strings deleted early.** `strings.test.ts` fails on unused keys, so the same commit deleted the seven strings only
  this code read (`ui.power.fieldSoon(Short)`, `ui.settings.language/langEn/langDa/langSoon`,
  `cosmetic.ui.source.warPath`). Section 5.4 had planned these for P4; the note is in the request file above.

### ui-11: sentence case (`theme.css`, `lobby.css`, `warPath.css`)

- The green "Unlocked" kicker beside an unlock line (`.wp-unlock__new`) and the searching Battle button's "Cancel"
  (`.hub-battle.is-cancel`) are no longer forced to capitals. Only the hero Battle shouts.
- `.ui-tag--new` moves from the destructive red to the unlock kicker's green with ink text.
- Conquest's labels belong to P6 and were left.
- Capture: `ui11-sentence-case-844.png`.

### ResultScreen

- depth-stakes is merged on `main-ipy06f` (87f9c6d5) and in this branch. ranks-code has two newer commits (`ea586334`)
  that touch `ResultScreen.tsx` and are not merged yet.
- ui-6 needed no change in the file (the clip checks are selectors in the spec), so there is no diff to hand over and
  no `docs/requests/fix55-ui-result.md`. After the merge, the result pages in the budget spec were re-run (below).

### Checks

- `npm run typecheck`: clean. `npm run lint`: clean.
- vitest on touched tests and neighbours: `src/ui/components` 194, `src/visuals` 4107, home and War Path 12, avatar and
  migration 188, victory 31, screens/content/i18n/integrity 1722 (1 skipped): all pass.
- Full vitest after the merge: 521 files passed, 1 skipped; 10,712 tests passed, 3 skipped. `npm run build`: passes.
- UI budget (`tests/e2e/ui-budget.spec.ts`, 844x390, 1280x720, 844x340 and 800x360) after the merge: 326 of 326 passed.

### Observations for other owners

- Customize General's sub-strip `.gen-tabs` (`GeneralPanel.tsx`, `general.css`) cuts "Mout" at 844 px. Not mine.
- Other "new" markers still sit on red: `.ui-card__new` (`cardTile.css`) and `.cos-tile__new` (`customize.css`). The
  brief named only `.ui-tag--new`; the same reasoning applies to them.
- I edited `currency.css` as the icon's own stylesheet (the glint keyframes); the brief did not list it.

### Questions for the owner (plain words)

1. **Dust's new look** (`v4-dust-topbar.png`): Dust is now a small pale grey heap of fine grit with coloured sparkles,
   instead of the violet star. Is that the look you want? The audit recommended yes.
2. **The power cards** (`v6-power-cards.png`): each card now shows the moment the power hits (falling rocks, charging
   aurochs, shields). Do they read well at the size you see them in battle?

### Questions for the reviewer

1. ui-12 went one line beyond the listed files in two places and deleted seven strings early (see above). Fine, or
   should those go back to P4 as a request?
2. The Language row is removed entirely rather than left with one choice. Agree?
