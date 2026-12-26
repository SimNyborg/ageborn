# Feedback for cloud builder fix55-ui (item 55 P3 UI)

Read-only for the builder. Sections are added newest last. Your reviewer's verdicts are on rev55-ui; this file carries the orchestrator's notes.

## One more item for P3 (orchestrator)
REVIEW-3 found, while reviewing ranks, that on a notched phone (844x390 with the iPhone's safe-area insets) Home's RANKED/ONLINE chip sits under the Customize tab and its "R" is cut off. It comes from main (seen at 62b4e923), not from the ranks branch. Home's chip and clipping are in your package's area (ui-2 and ui-6's clipping checks): fix it with the rest, check it with the notch inset at 844x390, and note it in your report.


## fix55-ui round 1: FIX (REVIEW, orchestrator's local review round 6, 2026-12-26)

Your cloud reviewer got stuck on a permission prompt, so the orchestrator reviewed your delivery locally (with an adversarial verifier). Fix the FIX items below, merge current main-ipy06f into fix55-ui first (fix59, a separate delivery, also touches theme CSS; keep its rules), then mark READY FOR REVIEW: <sha> at the top of your report. The orchestrator reviews it again.

## fix55-ui round 1: FIX

Reviewed commit: origin/fix55-ui head `b69b88f0` (code `43074212`), merged with `--no-ff` onto the merge tree `50048107`
(merge commit `564c375a` in my scratch worktree). The merge was clean, with no conflicts. This is the first review: the
cloud reviewer never wrote a verdict.

Documents read: the brief (`orch/p55/p3-builder-final.md`), audit 2 section 5.3 and the UI audit's findings 1, 2, 6, 11
and 12, the orchestrator's feedback note (the notch chip), the builder's report `docs/reports/cloud-fix55-ui.md`, both
request files, and the committed captures.

### Checks run

- `npx tsc --noEmit -p tsconfig.json` and `-p tsconfig.node.json`: both clean (exit 0).
- `npx eslint` on the 17 touched TS/TSX files: clean.
- vitest on the touched tests and neighbours (`src/ui/components/test`, avatar, `src/ui/screens/test`, home, warPath,
  result, `powerVignettes.test.ts`, content schema/cosmetics/meta, `src/i18n`, and integrity strings, hardcoded strings,
  copy lint, copy review, layers, palette, hard rules, motion, lint rules, determinism, ids, fonts): 66 files, 1,073
  passed, 1 skipped, 0 failed.
- Playwright (global 1.63, Chromium 1243, scale 1) against my own dev server on port 5302:
  - Home: `home-last`, `home-search`, `home-found`, `home-online` at 844x390 (no notch and a 47 px notch through
    `Emulation.setSafeAreaInsetsOverride`; the app has no safe-area hook of its own) and 1280x720.
  - My copy of the notch guard: tab bar gap to the mode button, cut tab labels and tab width at 812x375 (44 px),
    844x390 (47 px), 852x393 (59 px), 932x430 (59 px), 844x390 and 667x375 (no notch). I ran it over 14 Home variants
    and every live mode (Ranked, Quick, Daily, Skirmish, Daily board, Arena 1).
  - fix59's own overlap scanner (`tests/e2e/overlap/collect.js` taken from `fix59`) on the same Home variants.
  - Result: `result-heavyGap` (844x390, 844x340, 1280x720, plus timed shots of the collect moment), `result-retreat`,
    `result-loss` (notch), `result-warPath`. Recap row containment at 844x340, 844x390, 800x360 and 667x375, before
    and after injecting fix59's 2 px recap rim.
  - Other screens: `customize-quotes` (844, 844 with notch, 1280), the six Customize tabs measured with and without the
    notch, keyboard selection of the last age tab on Customize > Backdrops, `capsules-sundial`, `settings`,
    `home-unlock`, `collection/new`, `army`, `army-bronze` (844, 1280, 2x crop), `army-field-locked`.
  - Art: the dev `currency` and `avatarstyle` pages, a sheet of 18 power vignettes on their age plates at 96 px and
    200 px, the favicon at 16 to 64 px on light and dark plus a mock tab, the 180 px touch icon, and the Powder Bay
    island at 2x.
- `git merge-tree` of this branch against `fix59` (see "Against fix59" below).
- Not run: the e2e runner itself. The project's Playwright wants Chromium 1194, which is not installed. Its web server
  also reuses port 4173, which other reviewers share. I replicated the new notch test and the containment checks by
  hand instead.

### What passes

- **The notch chip (orchestrator's item).** At 844x390 with 47 px a side, the tabs are 74.8 px wide and end 8 px
  before the mode button; "Customize" is whole and the "R" of Ranked is clear. I measured the same 8 px at 812 (44 px),
  852 (59 px) and 932 (59 px) for every live mode. Without a notch nothing changes: 88 px tabs and a 36 px gap at 844,
  and 72 px tabs at 667. fix59's overlap scanner finds no overlap on Home's Ranked, search, found and online plates at
  844 with the notch. Captures: `notch-home-last-844x390-47.png`, `notch-home-search-cancel-844x390-47.png`.
- **ui-1 Dust.** A pale moonstone heap with gold, rare-teal, epic and jade flecks. It has no star, halo or violet, and
  sits cool and distinct beside Amber's warm resin in the top bar. All three LODs read (dev `currency` page). The glint
  is a gold fleck facet: idle every 4.2 s on `shine`, and once per landing in `collect.ts` `pulse()`. Reduce motion stops
  it. The collect motes and chips are grit and shards, and no violet is left. Capture: `dust-topbar-844-x3.png`. The owner
  still has to approve the look (V4).
- **ui-2 favicon.** The Wordmark shield and hourglass on `#0f1218`. It reads at 16 px in a tab, and the 180 px PNG is
  opaque on slate, which is right for iOS. The `index.html` line is correctly a WP0 request.
- **ui-6 clipping.**
  - Result recap: at 420 px tall or less, four rows show and nothing scrolls inside the box. No row is cut at 844x390,
    844x340, 800x360 or 667x375, and they still fit with fix59's thicker rim.
  - The tip has its own two-line row beside Open Army.
  - Quotes: the tab scrolls fully into view at 844 and at 844 with the notch, with a fade on the start edge.
  - The new budget pages and the clip and containment checks are sound for the states they open.
- **art-8 power cards.** Eight of the nine read as their battle moment at 96 px: Rockslide, Stampede, Great Bell,
  Royal Decree, Smoke Screen, Sharpshooter, Field Hospital and Great Magnet. The reticle, plus signs and music notes are
  gone. Aegis is FIX 2.
- **art-4 Powder Bay.**
  - The hull now shows, moored in a lagoon in the island's top, with near water lapping it, kegs on the beach and the
    old rocking motion (`powder-bay-1280-x2.png`).
  - The far ship became a lighthouse with a lit lantern. The glow is justified, because the lantern is a real light
    source (T-R5).
  - Home now has five different cloud shapes.
- **art-10 hats.** The Hoplite helmet has cheek guards, a verdigris brow, a crest and a swaying tail. The General's
  crown is an iron circlet with gold spikes and the emblem over the brow. Both read at 180 and 64 px. The ids are kept,
  so LEGACY_MAP still equals v12.
- **ui-12.**
  - The Language row is gone from Settings. I agree with removing the whole row: a control with one choice says
    nothing.
  - The Field "coming soon" branch and the bare `warPath` source variant are gone. Nothing in `src` or in merge15's
    switch-off path still uses them; I grepped.
  - The seven strings were deleted with their code, which `strings.test` requires. The two one-line edits outside the
    listed files (`CollectionPanels.tsx`, `schema.ts`) were needed for the removal and are fine.
- **ui-11.** "Unlocked" (`home-unlock`) and "Cancel" (searching) are in sentence case, and `.ui-tag--new` is green
  with ink text.
- **Hard rules.** No sim, content data, `package.json` or lockfile change. No new strings. The delivery adds UI and
  visuals only and keeps the layering.

### Against fix59 (the edges and overlap work, local branch `fix59` at `001b2759`)

- **Files both touch:** `src/i18n/ui.en.json`, `src/ui/screens/home/lobby.css`, `src/ui/screens/result/result.css`,
  `src/ui/screens/warPath/warPath.css` and `src/ui/theme.css`.
- **Text conflicts:** none. `git merge-tree b69b88f0 fix59` merges these five files cleanly.
- fix59's real conflicts (`docs/decisions.md`, `src/app/ui/TutorialBubble.tsx`, `src/ui/screens/vs/vs.css`) show up
  the same way between fix59 and `50048107` alone, so they are not caused by this branch.
- fix59 does not touch any file this branch removed code from: Settings, `plan.ts`, `cosmetics.ts`, `types.ts`,
  `icons.tsx`, `collect.ts`, `currency.css`, `Tabs.tsx` and `powerVignettes.ts`.

Overlaps in meaning, all of them compatible:

- **The notch allowance goes stale.** `fix59:tests/e2e/overlap.spec.ts` allows "the RANKED/ONLINE chip under the
  Customize tab on a notched phone" (variant `^home`, size `n$`). Once this branch lands, nothing needs that entry.
  Delete it in whichever merge comes second, so the scanner guards the fix.
- **Button rims.** fix59 draws a rim outside each button face as a box-shadow: 2 px on the mode button and 3 px on the
  XL Battle. The 8 px layout gap between the tab bar and the mode button therefore looks about 6 px wide. That is
  still clear; nothing to change.
- **Recap rim.** fix59 thickens `.result__recap` from 1 px to 2 px. I injected that and the recap rows still fit at
  every size above.
- **The Unlocked kicker.** fix59 moves the `.wp-unlock__new` markup into an over layer and keeps the class, so this
  branch's sentence-case rule still applies.

### FIX items

**FIX 1 (S2): the selected tab does not scroll into view when its strip is not at the left edge of its parent**
(`src/ui/components/Tabs.tsx:61-62`)

- **What is wrong:** `.ui-tabs` is `position: relative` (`theme.css:1790`), so the strip is every tab's
  `offsetParent`, and `tab.offsetLeft` is already measured from the strip. Line 62 subtracts `box.offsetLeft` as well,
  which is the strip's own offset inside its parent. Every target is therefore wrong by that amount.
- **How I saw it, on Customize > Backdrops** (the age strip sits 293 px into its parent):
  - Selecting Cosmic Age at 844x390 leaves the tab 19 px past the strip's end, with `scrollLeft` 0 of 18.
  - With the 47 px notch it is 79 px past the end, with `scrollLeft` 4 of 82. Only the icon peeks out and the label is
    hidden (`tabs-age-cosmic-cut-844-notch.png`).
  - Future Age is cut by 16 px.
  - A late-game player whose Backdrops open on the Cosmic tab sees it cut from the start.
- **A second problem:** `pad` is 24 px but the edge fade is 40 px. On Customize > Emotes with the notch, the selected
  tab ends 9 px from a fading edge, so part of it is masked.
- **Why the test missed it:** the budget spec only opens `customize-quotes`, where the last tab is clamped to the
  maximum scroll, so the error never shows.
- **Smallest fix:**
  - Use `const left = tab.offsetLeft;`, or measure from rects:
    `tab.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft`.
  - Raise `pad` to at least 44 px, so a selected tab clears the 40 px fade.
  - Add a guard: open `customize-backdrops`, focus the age strip, press End, and assert that the selected tab lies
    inside the strip and at least 40 px from any faded edge. Do the same on the folder strip with Emotes selected,
    with the notch.

**FIX 2 (S3): the Aegis card reads as an arrow hitting a target** (`src/visuals/parts/powerVignettes.ts:107`)

- **What is wrong:** the centre shield `vig.aspis.b` is maroon with a gold ring and a gold centre dot, which is an
  archery bullseye. The vignette puts a glancing arrow and a white spark right on it.
- **How I saw it:** at 96 px in the Army deck row and the power sheet, a player reads "an arrow hits the bullseye",
  which is the opposite of a protective power (`aegis-in-deck-1280-x2.png`, `power-cards-200.png`). It is also the
  kind of off-meaning stock symbol that the AI-tells pass flags.
- **Smallest fix:** give `vig.aspis.b` one bold blazon instead of the ring and dot, for example a lambda, a scorpion or
  a Gorgon face. Keep the locked shields, the spears and the glancing arrow.

**FIX 3 (S3, a merge-time action for the orchestrator): the two redrawn hats keep their old names**

- **What is wrong:** `src/i18n/avatar.en.json` still says "Horned Helm" for a hornless bronze hoplite helmet, and
  "Tin Crown" for an iron and gold circlet.
- **Why it cannot wait:** P4 (fix55-copy) is merged and closed without renaming them, so nothing else will fix this.
  If this branch merges alone, the General panel labels the new art wrongly.
- **Fix:** apply `docs/requests/fix55-ui-hat-names.md` in the same merge ("Hoplite Helm", "General's Crown"), with
  section 5.4's `decisions.md` line that the ids are historical.

### Nits (optional)

- **Touch icon link.** Apply `docs/requests/fix55-ui-apple-touch-icon.md` (one `index.html` line) with the merge.
  Until then iOS asks for `/apple-touch-icon.png` at the domain root, outside `/ageborn/`, and the new 180 px icon is
  never used.
- **The New marker is still red in the live game.** `.ui-tag--new` is used only on the dev components page. The live
  "new" markers, `.ui-card__new` (`cardTile.css`) and `.cos-tile__new` (`customize.css`), are still red. The builder
  flagged this. A request to those files' owners would finish what ui-11 intended.
- **The wallet chip covers the tip.** During the Amber collect on a defeat, the wallet chip covers the tip's first line
  and "+15" floats over Open Army for about 1.5 s, at both 844 and 1280 (`result-heavyGap-wallet-chip-844.png`). This
  is the "Amber pill" half of audit finding 6; the brief's list left it out.
- **Capsules has scroll with no sign of it.** The right column scrolls and the Sundial notice runs on below the fold.
  The capsule shelf scrolls sideways with "Clay Capsule" cut at the edge and no fade (`capsules-sundial-844.png`). The
  same fade as the tabs would help.
- **Dead Diorama comment.** In `Diorama.tsx:310`, `kitTheme`'s doc comment now sits above `Lagoon`'s doc comment and
  no longer belongs to its function.
- **No decisions.md lines.** The choices taken (the whole Language row removed, the strings deleted early, New moved to
  green, the lighthouse) are in the report but not in `docs/decisions.md`.
- **The 336 px dock width is copied into the notch rule** (`lobby.css:566`). The live modes all keep that width. Only
  the Friend Duel dev mock is wider: it still overlaps by 23 px at 844 with the notch and is cut by 2 px without it.
  That mock cannot be reached in the shipped game, but the guard would not catch a live mode that grows.
- **For the owner's V6 look at the power cards:** Smoke Screen's brass barrel reads close to a spyglass at 96 px,
  Great Magnet's lift magnet reads close to a clothes iron, and Field Hospital's stretcher is hard to make out.
- **The lighthouse is mostly hidden at 844.** The War Path card covers it, so only the lantern shows above the card.

### Answers to the builder's questions for the reviewer

1. The one-line edits outside the listed files and the seven strings deleted early are fine. They were needed for the
   removal and the strings test demands it.
2. Yes: removing the whole Language row is right.

## fix55-ui round 2: PASS, merged (orchestrator's local review, 2026-12-26)

2b448ff9 (head f263c2c9) is merged on main-ipy06f. Both round 1 FIX items are fixed (the tab strips keep the selected tab clear of the fades at every size; the Aegis lambda reads as a shield turning an arrow). At the merge the orchestrator applied the hat names ("Hoplite Helm", "General’s Crown") and the apple-touch-icon line in index.html; both requests are marked done.

Still open, for a later round of yours (not blocking): the new-markers request (docs/requests/fix55-ui-new-markers.md) leaves the card tile's "NEW" in capitals (ui.card.new, pinned in src/ui/components/test/components.test.tsx:207) and makes New green, which Customize already uses for "in use" (the check badge, "Equipped", "In wheel"); pick a hue Customize does not use for state and cover the card string, then update the request. The tab-scroll guard in ui-budget.spec.ts waits a fixed 800 ms; waiting until scrollLeft stops changing would be safer on slow CI. The round 1 leftovers (wallet chip over the Result tip during the Amber collect, the Capsules column and shelf without a fade, the lighthouse behind the War Path card at 844) stay on your list. Push the request update and mark READY FOR REVIEW when done; otherwise write DONE at the top of your report.

## fix55-ui round 4: PASS, merged (orchestrator, 2026-12-26)

2778a67b (head e16ea825) is merged on main-ipy06f with items 59 and 60 (fix59): the New markers are a paper label with an ink rim, which passes the rims gate, and the tab-scroll guard waits for scrollLeft to hold. fix55-ui is done; thank you. The remaining round 1 leftovers (wallet chip over the Result tip during the Amber collect, the Capsules column without a fade, the lighthouse behind the War Path card at 844) move to the next UI pass.
