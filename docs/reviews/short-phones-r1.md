## SHORT-PHONES round 1 (7a95c956): FIX

Reviewer: REV-SHORT-PHONES (cloud). Branch `short-phones` at `7a95c956` (READY line names `6423bfac`; the head only adds
the report) against its merge-base with `origin/main-ipy06f`, `75723b5b` (the branch already contains main-ipy06f's tip,
so the diff is the package alone). Brief `docs/briefs/short-phones.md`, report `docs/reports/cloud-short-phones.md`.

### Summary

Customize and the skin tiles are good work and ready: the folded head band is a clean, well-placed answer (every
group and segment now clears the tab bar by 16.7 px or more at 844 x 340, the found count reads well at the right end
of the group row, the title is still the focused `h1` for screen readers, and Customize with Back keeps its head), and
the sideways skin tile fixes a cut that also hit 844 x 390. Nothing outside the skin tiles changes at 844 x 390 or
1280 x 720 (checked by element geometry, not only pixels). Gates are green and the new spec turns red when the fold is
removed.

It is FIX because the Army half does not meet the brief's bar: the fix and its guard only cover a pool whose first row
is Powers. Any troop or turret card in the pool carries a copies bar, and a row of those is still cut at the pool's
edge at 844 x 340 (17 px), 667 x 375 (14 px) and 844 x 390 (19 px, pre-existing), and is 3.9 px from the edge at
800 x 360 (under the 6 px margin). That is the pool most players see. The report frames it as a two-line-name corner
case; it is not. Finding 1 gives a fix I prototyped in the head build (one-line troop rows then fit at every size);
two-line names stay an orchestrator decision and do not block. Findings 2 to 4 are small.

### How I checked

- Diff `75723b5b..7a95c956`: 10 files. Code only in `src/ui/screens/collection/collection.css`,
  `src/ui/screens/customize/{customize.css,CustomizeScreen.tsx}` (a class hook, no logic), `src/ui/screens/warplan/warplan.css`;
  plus `tests/e2e/short-phones.spec.ts`, the report and its three images, and an append to `docs/decisions.md`. Nothing
  in `src/sim`, `src/ai`, `src/content`, `src/render`, `src/ui/hud`, `src/ui/screens/pause`, `src/i18n` or
  `docs/DESIGN.md`. Scope: ok.
- Built base (`75723b5b`) and head (`7a95c956`) for production and served both. A Playwright script opened, in the real
  game past onboarding (`?dev=1&game=1`), Home, Army, Capsules, Progress, every Customize group and segment, Album >
  Skins (via Progress > Feats) and Customize as a sub-screen (Album > Skins > Customize, with Back); and in the screens
  gallery (`#screens/<id>/fill`) Army mid, Army first (new), Army warn, Army fort-locked, Album, Album skins, Capsules,
  Progress, Settings, Profile, Mode select, Result (win, War Path), War Plan, Customize troops, backdrops, quotes. Each
  at 844x340, 800x360, 667x375, 844x390 and 1280x720, Chromium, scale 1. First-row margin measured with the spec's own
  method (first row's bottom against the tab bar or the clipping scroll box, whichever is higher).
- "Nothing changes at 844x390 and 1280x720": pixel diff, then, because the game has ambient motion and a random general
  per new save, a geometry diff of every element under the UI root. Result: identical layouts on every screen except
  Customize > Troops, Album > Skins and the gallery's Customize troops at 844 x 390 (the announced skin tiles). The
  remaining differences are 1 px animation phases (cloth sway, result rays, card entrance scale), the random general's
  name width, and the lazily mounted Card Album cards; none is layout.
- WebKit: not available in this container (Chromium only; `playwright install` is not allowed). Not checked.

### Gates (Chromium)

- `npm run typecheck` 0, `npm run lint` 0.
- `npx vitest run src/ui src/app tests/integrity`: 182 files passed, 1 skipped; 2060 tests passed, 2 skipped.
- Playwright `short-phones`, `overlap`, `ui-budget`, `darkMode`, `simple-customize`, `simple-army`, `flows`:
  448 passed, 0 failed (8.7 min, 3 workers).
- Mutation: removed the whole Customize fold block (`@container ui-root (max-height: 380px) and (min-width: 600px)`)
  in a scratch worktree, rebuilt, reran `short-phones.spec.ts`: 2 failed, 10 passed ("Customize > Bases at 844x340: the
  first row ends at 298.4, 6 px above 288 at the latest"; "Customize > Quotes at 667x375 ... 317.6 ... 319"). The guard
  bites.

### Per screen: first-row margin, base → head (px; negative = cut)

Customize and Album against the tab bar (Album has none: the viewport); Army against the pool's own scroll edge, which
is stricter than the tab bar. "ok" = at least 6 px everywhere it should be.

| Screen | 844x340 | 800x360 | 667x375 | 844x390 | 1280x720 | Verdict |
|---|---|---|---|---|---|---|
| Customize > General | 68.2 → 108.2 | 88.2 → 128.2 | 72.2 → 116.2 | 87.2 → 87.2 | 408 → 408 | ok |
| Customize > Troops | -104.5 → 58.4 | -84.5 → 78.4 | -77.5 → 89.4 | -62.5 → 60.4 | 229 → 229 | ok (sideways tiles) |
| Customize > Bases | -10.4 → 20.1 | 12.9 → 44.1 | 19.5 → 54.6 | 14.1 → 14.1 | 272 → 272 | ok |
| Customize > Backdrops | -0.3 → 27.6 | 23.1 → 51.8 | 25.9 → 57.6 | 21.6 → 21.6 | 273 → 273 | ok |
| Customize > Flags | 15.2 → 45.7 | 38.5 → 69.7 | 45.1 → 80.2 | 39.7 → 39.7 | 296 → 296 | ok |
| Customize > Decorations | -2.3 → 28.2 | 21.0 → 52.2 | 27.6 → 62.7 | 22.2 → 22.2 | 276 → 276 | ok |
| Customize > Emotes | -13.8 → 16.7 | 9.5 → 40.7 | 16.1 → 51.2 | 12.7 → 12.7 | 279 → 279 | ok |
| Customize > Quotes | -9.1 → 30.9 | 10.9 → 50.9 | 1.4 → 45.4 | 24.9 → 24.9 | 309 → 309 | ok |
| Album > Skins | -107 → 15.9 | -87 → 35.9 | -98.2 → 24.6 | -61 → 61.9 | 271 → 271 | ok (sideways tiles) |
| Army, Powers row (game new player; gallery mid) | -35 → 8.9 | -10.1 → 29.9 | 11.7 → 11.7 | 7.0 → 7.0 | 159 → 159 | ok |
| Army, troop row with copies bars (gallery `army-first/new`) | -61 → **-17.1** | -36.1 → **3.9** | **-14.3** → **-14.3** | **-19** → **-19** | 133 → 133 | **cut** (finding 1) |
| Army, two-line names + bars (`army-warn`, `army-fort-locked`) | -82.8 → **-36.9** | -57.9 → **-15.9** | **-42.8** → **-42.8** | **-40.8** → **-40.8** | 110 → 110 | **cut** (finding 1) |
| Army, locked Fort slot routes | n/a → both show | trophy route cut → both show | trophy only (pre-existing rule: 38 px slot, tap tells both) | both show | both show | ok |
| Home, Capsules, Progress, Settings, Profile, Mode select, Result, War Plan, Album > Cards | unchanged | unchanged | unchanged | unchanged | unchanged | ok (no change; builder's sweep agrees) |

Other checks from the brief, all at 844x340, 800x360, 667x375, 844x390:

- Touch targets: Craft buttons on sideways tiles 53 x 44 min; owned tile buttons 248 x 104; band slots 50 px at
  ≤ 370 px (spec asserts ≥ 44 at 800 px and wider). Ok.
- Folded Customize head: the lit Customize tab carries `aria-current="page"`; the accessibility tree still reads
  `region "Customize"` → `heading "Customize" [level=1]` → `8/491 found` → the group tablist. Focus on open lands on the
  `h1` (now a 1 x 1 clipped box, so no visible ring) and the next Tab goes to the General group; same order as base.
  Found chip at 667 px: 97 px clear of the Emotes tab. Ok.
- Customize as a sub-screen (with Back): no `cust-root`, head 40 px tall, title 91 px wide, at every size. Ok.
- Container query in the real app: the fold, the sideways tiles and the Army packing all apply in the game itself
  (`.ui-root` is `container: ui-root / size` in `theme.css`), not only in the gallery. Chromium only.
- Sideways skin tile: name, troop, rarity and Craft or Equipped read at a glance; a two-line equipped name ("Night Shift
  Deckhand" forced into the equipped tile at 800 x 360) keeps 8 px between the rarity and "Equipped"; no text clipped.

### Findings

1. **Army: a troop or turret row is still cut on phones, and the guard only tests Powers rows (blocking).**
   Where: `src/ui/screens/warplan/warplan.css` (the 370 px rule), `src/ui/components/cardTile.css:320` (`.ui-card .ui-copies`:
   16 px tall plus 10 px margin under the name), `tests/e2e/short-phones.spec.ts` (both Army tests).
   Why: every owned troop or turret in the pool shows a copies bar (`showCopies={!locked}`, `CardTile.tsx:406`), so a
   pool card is 26 px taller than a Power card. The spec's two Army cases are a new player's pool (only Stampede, a
   Power) and the gallery's mid pool (six Powers), the only rows with no bars, so they pass while the common row fails:
   `army-first/new` (one-line names, bars "0/2") ends 17.1 px past the pool edge at 844 x 340, 14.3 at 667 x 375 and
   19 at 844 x 390, and sits 3.9 px from it at 800 x 360. The bar is the only place a phone player sees progress toward
   an upgrade and the green "1/1 ↑" ready state (U-principles: recognition, immediate feedback); on phones it is now
   hidden under the edge on the first screen of Army. The report's "Not done" calls this a two-line-name case and says
   "no padding answer fits"; the one-line case is the norm.
   Fix (prototyped, see the image): inside `@container ui-root (max-height: 480px)`, scoped to `.army-pool`, let the
   copies bar ride on the card frame's foot instead of standing under the name. `.ui-card` is a flex column (frame,
   name, class name, copies), so this is order and margin, no markup change:
   `.army-pool .ui-card .ui-copies { order: 1; position: relative; z-index: 2; height: 14px; margin: -11px 4px 0; }`,
   `.army-pool .ui-card .ui-copies__text { line-height: 12px; }`,
   `.army-pool .ui-card:has(.ui-copies) .ui-card__gem { display: none; }` (the bar covers the gem's place),
   `.army-pool .ui-card .ui-card__name { order: 2; }`, `.army-pool .ui-card .ui-card__classname { order: 3; }`.
   Injected into the head build with `margin-top: -9px` it measured, against the pool edge, 5.9 px at 844 x 340,
   26.9 at 800 x 360, 8.7 at 667 x 375 and 4.0 at 844 x 390 for `army-first/new` (from -17.1, 3.9, -14.3, -19); the
   final -11 px buys the last 2 px. "0/2" stays readable in the bar and the level pill stays clear
   (`docs/reviews/short-phones/proto-army-copies-overlay-844x340.webp`). Polish it (the bar's rim against the frame,
   the green ready state); being scoped to `.army-pool`, it leaves the Album's and Card detail's bars alone.
   Two-line names are a second step this does not solve alone: `army-warn/mid` still ends 13.9 px past the edge
   at 844 x 340 and 17.8 at 844 x 390 with the overlay. That one is the open direction question (report question 1:
   clamp pool names to one line with the full name in the accessible label and Card detail, or a different phone
   layout for Army); the orchestrator should answer it, and this round does not block on it.
   Guard: add `army-first/new` to `short-phones.spec.ts` at all four sizes, asserting the whole first-row card including
   `.ui-copies` ends at least 6 px above the pool edge; keep the Powers cases; add `army-warn/mid` once the two-line
   direction is chosen, and name the open case in the report until then.

2. **The "Available" column costs a card per row at 844 x 340 and 800 x 360 too; the decision record says it does
   only at 667 (doc fix, non-blocking).**
   Where: `warplan.css`, `.army-sec--free:has(> .army-groups)` grid in the 370 px rule; `docs/decisions.md` and the
   report ("667 x 375 ... there the heading beside the groups would cost a card per row").
   Why: with the heading in its own 95 px column, multi-group pools lose their last group from the first row: `army-first`
   shows Ranged, Heavy, Turrets (Powers wraps) where base showed four; `army-warn` drops Support. The trade is
   defensible (whole names beat one more half-cut card), but the record should be true so the orchestrator can judge it.
   Fix: say in the report and in a follow-up decisions line that the packed pool shows one group fewer per row at
   844 x 340 and 800 x 360 when the pool has more groups than fit, and why that is accepted. If finding 1's fix frees
   enough height, consider dropping the side column and keeping "Available · N" on its own line.

3. **Owned sideways skin tile: the tap target stops 21 px short of the tile, and "Equipped" sits on a magic number
   (nit).**
   Where: `collection.css`, the 480 px rule: `.col-skin.is-owned { display: block }` with `.col-skin__hit` at its natural
   104 px inside a 125 px grid row; `.col-skin__on { position: absolute; left: 112px; bottom: 12px }`.
   Why: a tap on the bottom strip of an owned tile (under "Equipped", which is `pointer-events: none`) does nothing,
   while it looks like part of the button; "Equipped" also straddles the button's lower edge (button ends 303, label
   285-309 at 844 x 340). The upright tile has the same dead strip (190 of 252 px), so this is not a regression, but the
   new layout is the place to fix it. `112px` silently depends on padding 8 + art 88 + gap 8 + margin 4 + 4.
   Fix: `.col-skin.is-owned .col-skin__hit { height: 100%; }` in the phone rule, and derive the label's offset from one
   custom property (`--skin-art: 88px`; `left: calc(var(--skin-art) + 24px)`) used by `.col-skin__art` too.

4. **WebKit is unverified and Army's margin is thin (gate, not a code change).**
   Neither the builder nor this review could run WebKit. The tightest asserted case is Army's Powers row at 844 x 340
   with 8.9 px to the pool edge; WebKit's taller metrics took R6 several px. The orchestrator should see the CI WebKit
   run of `short-phones.spec.ts` (and `ui-budget`) green on the merge before shipping, especially after finding 1's fix.

Not findings, noted: the 667 x 375 Fort slot shows only the trophy route by an earlier, deliberate rule (item 61
review, finding 3), unchanged here. A longer Danish group row (v1.1) could reach the folded found chip at 600 to 700 px
wide; when Danish lands, add an overlap assertion between the chip and the last group tab.

### Images (each pair: upper = base `75723b5`, lower = head `7a95c95`)

- `docs/reviews/short-phones/sheet-844x340.webp`: Customize Bases, Emotes, Troops; Album Skins; Army (Powers row,
  troop row with bars, two-line names, locked Fort); Customize with Back.
- `docs/reviews/short-phones/sheet-844x390.webp`: the same screens (only the skin tiles change).
- `docs/reviews/short-phones/sheet-800x360.webp`, `docs/reviews/short-phones/sheet-667x375.webp`.
- `docs/reviews/short-phones/proto-army-copies-overlay-844x340.webp`: finding 1's copies bar on the card foot, injected
  into the head build (`army-first/new`, 844 x 340); a prototype, not shipped code.
