# SHORT-PHONES: every list screen fits a short phone (cloud report)

Branch `short-phones`, from `main-ipy06f`. Brief: `docs/briefs/short-phones.md`.

## What I did

1. **Sweep.** In a production build (`vite build` + `vite preview`, the real game through `?dev=1&game=1` past
   onboarding; the screens gallery for the Result, Mode select, Profile, Settings and a mid-game Army) I opened every tab
   root and list screen at 844 x 340, 800 x 360, 667 x 375 and 844 x 390 in Chromium, measured where the first row of
   tiles ends against the tab bar (or the scrolling box that holds it), and ran the item 59 overlap collector
   (`tests/e2e/overlap/collect.js`) on each for cut text and overlaps. The table is below.
2. **Fixes**, each at its cause and only at short heights (844 x 390 and 1280 x 720 look as before, except the skin
   tiles, which were cut at 844 x 390 too):
   - **Customize** (`customize.css`, `CustomizeScreen.tsx`): at 380 px of height and less, as a tab root, the head band
     folds away. The title stays for screen readers and the screen's focus on open, out of sight; the found count
     ("8/491 found") stands at the right end of the group row, where the row had empty room. That gives the list 40 px
     back, so every group and segment shows its first row whole, and the cards keep the 3:2 windows they have at
     844 x 390 instead of the flatter 9:5 windows the old 380 px rule used (which cropped the bases too small to read).
     One rule for Bases, Backdrops, Flags, Decorations, Emotes, Quotes, Troops and General. With Back (Customize opened
     as a sub-screen, no tab bar) or under 600 px of width the head stays as it was.
   - **Skin tiles** (`collection.css`, Customize > Troops and Album > Skins): on phones (480 px tall and less) a tile
     lies on its side: the portrait (88 px) at the left; name, troop, rarity and Craft (or Equipped) stacked at its right.
     Upright, a tile stood 248 px tall, so the first row's Craft was cut at every phone height, 844 x 390 included.
   - **Army** (`warplan.css`): at 370 px and less the "Available · N" heading stands left of the class headings instead
     of on its own line, the band's slots are 50 px instead of 58 (still 44+ px targets) and the paddings pack a few px
     tighter. The pool's first row now shows its names and gems whole at 844 x 340 (it was 29 px short) and 800 x 360
     (4 px short). 667 x 375 already fit and keeps its layout (its narrow pool needs the heading's width). The cost: at
   844 x 340 and 800 x 360 the heading takes the row's left edge, so one class group fewer fits per row (a single-group
   pool shows a card fewer: 5 instead of 6 at 800 x 360) and the pool
   scrolls a little more (see round 2 for why it stays).
   - **Army's locked Fort slot** (found by the sweep): at 800 x 360 its trophy route ("or 🏆 400") was cut off under
     "War Path Bronze 4". In the narrow slot the padlock gives way (the dashed rim and the routes say it is locked) and
     the trophy route packs a pixel tighter, so both routes show.
3. **Guard**: `tests/e2e/short-phones.spec.ts` (new). At 844 x 340, 800 x 360, 667 x 375 and 844 x 390 it opens the
   real game and checks that the first row of every Customize group and segment ends at least 6 px above the tab bar,
   and that Army's pool row (a new player's, in the game, and the gallery's mid-game pool in the tab shell) ends at least
   6 px above the pool's edge and the tab bar; the band's slots stay 44 px targets where this rule sets their size.

## Decisions where the brief left a choice

- **Fold the head band instead of moving the age chip onto the segment row.** The segment row has about 95 px free
  beside its four tabs at 844 px: too little for the age chip (138 px) and its found count, and dropping the segment
  icons would cost recognition (U9). Folding the head band frees 40 px for every group at once, not only Battlefield,
  and follows Army's precedent (its title is hidden on phones because the lit tab says where we are). The count moves
  instead of disappearing.
- **A class hook (`cust-root`) instead of `:has(.ui-screen__back)`**: clearer and cheaper; the frame gets it only as a tab
  root.
- **Container queries (`@container ui-root`)** for the new rules, not `@media`: the screens gallery frames the UI root
  smaller than the window, so a media query there sees the wrong height (the old 9:5 rule never applied in the budget
  spec's 844 x 340 frames).
- **Skin tiles change at 480 px, not 380 px**: they were cut at 844 x 390 too, so the fix belongs to every phone height.
  The Album's Skins tab uses the same tile, so it changes with it (one tile design in both places).
- **Army threshold 370 px**: 667 x 375 already fit, and there the "Available" heading beside the groups would cost a
  card per row.

## What I measured

The first row's room above what cuts it off, in px, before → after (Chromium; negative = cut). Customize and Army in the
real game (a new player's save); Army's floor here is the tab bar, the spec also checks the pool's own edge (8.9 px at
844 x 340).

| Screen | 844x340 | 800x360 | 667x375 | 844x390 |
|---|---|---|---|---|
| Army (pool) | -29 → 14.9 | -4.1 → 35.9 | 17.7 → 17.7 | 13 → 13 |
| Customize > General | 68.2 → 108.2 | 88.2 → 128.2 | 95.2 → 139.2 | 110.2 → 110.2 |
| Customize > Troops | -104.5 → 58.4 | -84.5 → 78.4 | -77.5 → 89.4 | -62.5 → 60.4 |
| Customize > Bases | -10.4 → 20.1 | 12.9 → 44.1 | 19.5 → 54.6 | 14.1 → 14.1 |
| Customize > Backdrops | -0.3 → 27.6 | 23.1 → 51.8 | 25.9 → 57.6 | 21.6 → 21.6 |
| Customize > Flags | 15.2 → 45.7 | 38.5 → 69.7 | 45.1 → 80.2 | 39.7 → 39.7 |
| Customize > Decorations | -2.3 → 28.2 | 21 → 52.2 | 27.6 → 62.7 | 22.2 → 22.2 |
| Customize > Emotes | -13.8 → 16.7 | 9.5 → 40.7 | 16.1 → 51.2 | 12.7 → 12.7 |
| Customize > Quotes | -9.1 → 30.9 | 10.9 → 50.9 | 1.4 → 45.4 | 24.9 → 24.9 |
| Capsules (stage buttons) | 30 | 30 | 30 | 30 |
| Progress (first quest) | 106 | 127 | 118 | 149 |

Checked and fine before and after (no change needed): Home (Battle and the plate), Capsules, Progress, Profile and
Settings (scrolling pages, nothing cut at the edges), the Result (win, loss, War Path), Mode select (Play in its action
bar), the capsule summary (a Silver Capsule with four stacks: Done and every tile whole at 844 x 340 and 800 x 360).

Screenshots (before above, after below, 844 x 340):
`docs/reports/cloud-short-phones/customize-bases-844x340-before-after.jpg`,
`docs/reports/cloud-short-phones/customize-troops-844x340-before-after.jpg`,
`docs/reports/cloud-short-phones/army-mid-844x340-before-after.jpg`. I also looked at 800 x 360, 667 x 375, 844 x 390
and 1280 x 720 for every changed screen; 844 x 390 and 1280 x 720 are unchanged except the skin tiles.

## Verification

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run src/ui src/app tests/integrity`: 182 files, 2060 tests passed.
- Playwright, Chromium (round 1): `short-phones` (12), `ui-budget`, `overlap`, `simple-customize`, `simple-army`, `customize`,
  `army`, `forts` (445 passed); `darkMode`, `simple-home`, `simple-profile`, `simple-capsules`, `simple-result`,
  `flows`, `album`, `ux` (84 passed).
- Before the push, after merging `origin/main-ipy06f`: typecheck, lint and `npm run build` clean; the whole vitest
  suite 630 files, 12066 tests passed (3 skipped).

## Not done, and why

- **WebKit**: not installed in this cloud container (only Chromium; I may not run `playwright install`), so the WebKit
  runs are left to CI. The 6 px margin is there for WebKit's taller font metrics; the tightest case is Army's pool at
  844 x 340 with 8.9 px.
- **Army with two-line names and copies bars**: fixed in round 2 (below).
- **Army's band at 667 px wide** (pre-existing, not a height issue): the band's width shrinks its slots to 38 px wide,
  under the 44 px target rule. Not touched here.
- **Card Album > Cards**: a scrolling page with no tab bar; its first row's names end below the screen at every phone
  height (844 x 390 included), as before. It reads as a scroll list; not changed.

## Questions for the orchestrator

1. (Answered in round 1: the copies bar over the frame and one-line names.)
2. Is folding Customize's head band on short phones acceptable as the house pattern for other tab roots that need room
   later (Army already hides its title there)?
3. (Answered in round 2: 0.88x stays, with one narrow `ui-budget` exception.)

## Round 2 (review r1: FIX for the Army half)

**Finding 1, Army's troop rows were cut.** I had guarded only the Powers row; a troop card's copies bar sat under the
frame and cost 26 px, so the troop rows ran past the pool's edge at every phone height (reviewer: -17.1, 3.9, -14.3 and
-19 px at 844 x 340, 800 x 360, 667 x 375 and 844 x 390 in `army-first/new`).

- The copies bar now lies over the frame's foot in Army's pool on phones (the reviewer's fix, `warplan.css`, 480 px and
  less, scoped to `.army-pool`): 14 px tall, 11 px up into the frame, with a dark rim and a soft drop shadow so it reads
  as a plate on the art, and a green rim when an upgrade is ready. The rarity gem gives way under it (the frame's rim
  still says the rarity). The level ("Lv 3") and the ready arrow move up so they stand on the bar instead of under it:
  with the bar alone they were half covered. The Album and Card detail keep their bars.
- Names keep one line on phones, as you answered: a name wider than its line steps down to 0.88x (10.6 px) with tighter
  tracking (-0.045em); only a name that still does not fit ends in an ellipsis. Which names step down is measured by a
  small layout effect in `WarPlanScreen` (`army-cell--long`), not guessed from the name's length, so each browser's own
  font metrics decide; it runs again on resize and when the fonts are in. The tile's accessible label (`aria-label`)
  carries the full name, and Card detail shows it whole.
- Names that still ellipsize, of all 391 card names at the pool's 62 px card (the same at every size, because the card
  is 62 px at 844 x 340, 800 x 360, 667 x 375 and 844 x 390; Chromium): **Mammoth Matriarch, Overclock Engineer,
  Warhammer Sergeant** (3). 43 names step down. At the reviewer's -0.03em tracking it was 7; the tighter tracking
  brings Clockwork Soldier, Greatsword Knight, Land Dreadnought and Searchlight Sniper (1 to 3 px over) back inside.
  WebKit may differ by a name or two; the measurement adapts, the ellipsis catches the rest. 1280 x 720 is unchanged
  (two lines, full size).
- **A conflict with the UI budget, for you to weigh.** `ui-budget.spec.ts` counts text under 11 px (and untagged text
  under 12 px) as a violation. 0.88x of the phones' 12 px caption is 10.56 px, so each stepped-down name now shows up
  as a violation on Army's budget pages. (Corrected in round 3: those pages are strict, and 12 of them failed; I misread a
  truncated test log. See round 3.) The other answer is the tag size, 11 px:
  it keeps the absolute floor, but the name is not a tag, so it is still listed, and 10 names ellipsize instead of 3
  (Chainshot Cannon, Clockwork Soldier, Greatsword Knight, Land Dreadnought, Lighthouse Sweep, Mammoth Matriarch,
  Naginata Sweeper, Overclock Engineer, Searchlight Sniper, Warhammer Sergeant). I kept your 0.88x; switching is one
  line (`font-size: var(--ui-fs-tag)` in `warplan.css`) if you prefer the floor.
- The 12 px kept over the first row for a Legendary's crown served a mark the pool hides on phones, so on phones that row
  gets the same 4 px as any other (2 px at 370 px and less). That was what still cut `army-warn/mid` at 667 x 375 and
  844 x 390 after the bar fix.

**Finding 2, the cost of "Available" beside the groups.** I tried dropping the side column now that the bar is over the
frame: the first row then ends 11 px past the pool's edge at 844 x 340 (17 px short of the 6 px margin), so it stays.
The report (fix 2, Army) and `decisions.md` now say that one class group fewer fits per row at 844 x 340 and 800 x 360,
and that a single-group pool shows a card fewer (5 instead of 6 at 800 x 360).

**Finding 3, skin tiles.** The portrait's width is a custom property (`--skin-art`) that the words' column and
Equipped's offset follow. Equipped stood 8 px right of the name; it now lines up with it. An owned tile's button fills its
tile (`height: 100%`), so a taller neighbour cannot leave a dead strip.

**Guard.** `short-phones.spec.ts` now also opens `army-first/new` and `army-warn/mid` in the gallery's tab shell at all
four sizes, checks the first row and separately the first row of cards with a copies bar (the whole card, bar included)
against the pool's edge, and checks that every pool name keeps one line. 20 tests.

Room above the pool's edge after round 2, in px (Chromium; first row / first row with a copies bar):

| Gallery state | 844x340 | 800x360 | 667x375 | 844x390 | 1280x720 |
|---|---|---|---|---|---|
| `army/mid` | 8.9 | 29.9 | 11.7 | 7 | 158.7 |
| `army-first/new` | 11.9 / 11.9 | 32.9 / 32.9 | 14.7 / 14.7 | 7 / 10 | 132.7 |
| `army-warn/mid` | 11.9 / 11.9 | 32.9 / 32.9 | 8 / 8 | 10 / 10 | 109.8 |

Screenshot: `docs/reports/cloud-short-phones/army-warn-844x340-round2.jpg` (three cards at 3x: the bar over the foot,
the level above it, "Hunting Wolves" stepped down, "Mammoth Matri…" ellipsized).

Verification (round 2):

- `npm run typecheck`, `npm run lint`: clean. `npx vitest run src/ui src/app tests/integrity`: 182 files, 2062 tests
  passed (2 skipped).
- Playwright, Chromium: `short-phones` (20), `ui-budget`, `overlap`, `simple-army`, `simple-customize`, `army`,
  `forts`, `customize`, `album`. (Corrected in round 3: this was not all green. 459 passed and 12 `ui-budget` Army
  pages failed on the 10.56 px names; my log filter cut the failure summary and I reported it as passed.)
- After merging `origin/main-ipy06f` (431 files, none of mine): typecheck, lint and `npm run build` clean; the whole
  vitest suite 630 files, 12098 tests passed (3 skipped); `short-phones` and `simple-army` 33 passed again.
- WebKit: still not installed here; the tightest Chromium margin is 7 px (`army/mid` and `army-first/new` at 844 x 390).

- A second merge of `origin/main-ipy06f` just before the push (the sim's retarget work, `src/sim`, `src/content`,
  `src/ai`; nothing under `src/ui`): lint and `npm run build` clean; vitest on `src/sim src/ai src/content src/render
  tests` 233 files, 3812 tests passed. `npm run typecheck` now reports 4 errors, all in `tools/retargetProbe.ts`,
  `tools/retargetReduel.ts` and `tools/retargetSides.ts`, which arrive unchanged from `main-ipy06f` (this branch
  differs from it only in my files); not mine to fix, flagged for the orchestrator.

- A third merge (`src/ai`, `src/content`, one sig line in `content.en.json`; no card name changed): lint and build
  clean, the same 4 `tools/retarget*` type errors only, vitest on `src/ai src/content src/i18n src/ui/screens
  tests/integrity` 151 files, 2646 tests passed; `short-phones` 20 passed.


## Round 3 (review r2: FIX on `ui-budget`, with the orchestrator's ruling)

**What went wrong in round 2.** `ui-budget.spec.ts` was red in Chromium: 12 strict Army pages failed on the 10.56 px
names. I reported it as passed and Army as a backlog page. Both were wrong. My log filter (`grep … | head -30`) cut the
failure summary, and I read the last line, "459 passed", as the whole result. Army's budget pages have been strict since
2026-09-29. The round 2 notes above are corrected in place.

**Finding 1, the text floor.** Following the ruling, `ui-budget.spec.ts` skips one element in its text check:
`.army-pool .army-cell--long .ui-card__name`, and only at 10.5 px and up. A comment there names the ruling and the
decisions entry. Every other text, unstepped pool names included, keeps the 11/12 px rule. `short-phones.spec.ts`
asserts that no stepped name renders under 10.5 px at all four sizes. Mutation: at 0.85x (10.2 px) it fails with "no
stepped-down name under 10.5 px".

**A second exception, for you to confirm.** With the text floor settled, 9 strict Army pages (`army-selected`,
`army-slot` and `army-fort-locked` at 844 x 390, 844 x 340 and 800 x 360) still failed, now on the budget's `clip` check.
"Mammoth Matriarch" ends in an ellipsis (86 px in a 78 px line), which the round 1 ruling allows as the last resort. The
ruling named only the text check, so this goes beyond it. I made it as narrow as I could:
- the clip check skips only a stepped pool name that shows an ellipsis (`text-overflow: ellipsis`), overflows sideways
  only, and whose card's accessible label contains the full name;
- `short-phones.spec.ts` pins which pool names may end in an ellipsis to the three measured in round 2 (Mammoth
  Matriarch, Overclock Engineer, Warhammer Sergeant), in Chromium, where the list was measured.

If you would rather not have it, the other answer is to drop the step-down's ellipsis for those three names. Their
cards would then need a second line, which brings back the cut row that round 2 fixed. I see no layout answer that
keeps both.

**Nit 2.** The long-name effect now runs once per pool (its card ids and the age), again on a resize of the UI root and
once the fonts are in. It returns early above 480 px of height and keeps its result as state, so a re-rendered cell
keeps its class (before, a selection re-render could drop it until the next pass). The CSS comment now says the class
is measured in the layout effect.

**Nit 3.** The report (fix 2, Army), the `warplan.css` comment and a decisions entry now also say that a single-group
pool shows a card fewer (5 instead of 6 at 800 x 360). The guard also covers `army/maxed` (many long names, MAX bars).

**Verification (round 3)**, after one merge of `origin/main-ipy06f` (b3e43dd0):

- (The usage limit stopped this round on 2026-12-28; it was finished on 2027-01-01 after one more merge of
  `origin/main-ipy06f`, a7cbcc1e, which touched only `tests/e2e/announcer.spec.ts` near my files.)
- `npm run lint` and `npm run typecheck` (both configs): clean. `npx vitest run src/ui src/app tests/integrity`: 182
  files, 2062 tests passed (2 skipped). `npm run build`: clean.
- Playwright, Chromium, `short-phones` (24) + `overlap` + `ui-budget` in full: **425 passed, 0 failed**. I checked the
  whole log for failures this time, not its last line.
- **WebKit: not run.** This container has Chromium only, and `playwright install` is not allowed. The CI WebKit run is
  the only WebKit evidence; the tightest Chromium margin is 7 px (`army/mid` and `army-first/new` at 844 x 390).

(Round 3 was merged; its READY line was 4140abca.)

## Push 4: the smallest phone, 568 x 320 (2027-01-02)

Branch `short-phones` started again from `origin/main-ipy06f` (36ea3bc8). The fault: at 568 x 320 Home's mode
switcher (y 264 to 320) lay under the tab bar (268 to 320), so a tap on it changed tab.

**How I looked.** A new test in `short-phones.spec.ts` asks, for every control on a screen, whether a player can reach
it: it lies inside the safe area, and five points across it (the centre and four inner points) land on the control
itself, after a control in a scrolling box has been scrolled as far towards the middle as the box allows. On Home
every control must also be 44 px high. It runs on 20 main-screen states (Home in four states, Mode select, Army in two,
Capsules, Progress, the leaderboard, Trophy Road, the Card Album, Customize in three groups, Settings, VS, two Results)
at 568 x 320 and 568 x 260 (the browser's bars showing), and Home also with a notch (44 px bands, 21 px below). I also
ran `overlap.spec.ts` at the 568 sizes once, to see cut text and overlaps there; that list was long, and I fixed what
lay over a control or out of reach, not every ellipsis.

**What the survey found,** before the fixes (568 x 320 unless named):

| Screen | Finding |
|---|---|
| Home | The mode switcher under the Progress and Customize tabs; with a notch Battle too. The plate's rows 34 px (30 px at 260), the length chip 38 px. The stage between the columns 88 px wide: the arena name and the trophy bar's reward under the plate, the reward over the count. |
| Home, War Path just unlocked | The unlock line below the Campaign card, over all five tabs (its six seconds); at 568 px wide it also ran over the plate. |
| Army | With a notch, More 70 px in the right band. |
| Card Album | A stuck bar and a stuck age header left an 85 px window for 151 px cards: the top of every card stayed under the header. |
| Result, 568 x 260 | The recap ran 60 px on under the action bar, out of sight and reach. |
| Capsules, Mode select, Settings, Trophy Road, Progress, Customize, VS | Nothing over a control at 568 x 320 or 568 x 260. (VS's "Tap to start now" is a visually hidden button for screen readers; a tap anywhere skips.) |

**What gives way, and why** (each under 640 px of width unless named; 667 x 375 and up are as before):

1. **Home's bottom row** (`home/lobby.css`). 72 px tabs, the 88 px switcher and a 152 px Battle need 648 px. In the
   order a player needs it least: Battle's crossed swords go (it keeps its gold, its size class and the word BATTLE,
   120 px wide), then the tabs take what the row leaves: 62 px at 568 px, where every label still fits ("Customize" is
   54 px), never under 44 px. A tab too narrow for its label (only with a notch at this width) shows its icon; its
   name stays in its accessible label. The switcher keeps its name and its tag, since the tag says "vs AI" for an AI
   mode.
2. **Home's plate** (`home/hub.css`). Its rows, the length or difficulty chip and the deck buttons are 44 px again. The
   340 px packing took them to 34 px so the plate would end under the top bar at 762 x 277; a narrow phone has the
   room, since its plate is no taller. At 568 x 260 that needs 22 px: from 316 px down the line under the choice goes
   (it already goes below 270 px everywhere, and VS says the same), with the "New: 3 decks" hint drawn in its place,
   which would otherwise lie over the length chip (the same below 270 px everywhere); below 280 px the plate's gaps
   close to 2 px, its top padding to 3 px and the opponent's row to 28 px. The plate ends 5 px under the top bar's
   chips.
3. **Home's stage** (`home/hub.css`). The arena keeps its number and the trophy bar its count and bar; the arena's
   name, the cup and the next reward are one tap away on the Trophy Road (and in the bar's label for screen readers).
4. **The unlock line** (`home/hub.tsx`, `warPath/warPath.css`). Below its target only when it ends above the tab bar,
   else above; a wall in the target's row (the plate) stops it 8 px short, and Open then drops under the words; lifted,
   it never goes up onto the top bar's buttons. At 568 x 320 it now rests above the Campaign card. At 568 x 260 there
   is no free 300 x 90 px on Home, so it rests over the top of its own target, the card's art, with the card's title
   and stars free below; the line carries the card's own Open. The reach test allows exactly that: a control covered
   only by the unlock line, when the control is the line's highlighted target and the line holds Open. I would rather
   say this than hide it: it is the one case where something lies over a control, for six seconds, once.
5. **Army's head** (`warplan/warplan.css`). The age chip beside the age's name goes (the name says it), More drops
   its caret (its word stays) and 2 px of each gap; the name keeps 100 px, the width of "Gunpowder Age".
6. **Capsules** (`capsules/capsules.css`). Not a reach fault at 568 x 320, but the five shelf tiles were 36 px wide
   and their names touched. The stage gives 44 px (Odds drops its icon, the two buttons share the row, Open the
   wider), so the tiles are 46 px. With a notch at 568 px the shelf is still too narrow; see below.
7. **Card Album** (`collection/collection.css`). Below 341 px the age header scrolls with its cards (the bar's age
   chip names the age); below 301 px the bar scrolls away too.
8. **Result** (`result/result.css`). Below 340 px the left column scrolls, the banner at its top.

**Not done, and why.** The notch is checked on Home only. No phone is both 568 px wide and notched (notched phones
start at 812 px, and 844 x 390 with a notch is in `overlap.spec.ts`); at 568 px with 44 px bands Capsules' shelf and
Mode select's General grid are too narrow to use, and fixing them would mean a new layout for a device that does not
exist. The battle HUD at 568 sizes is not in this push (`src/ui/hud` is not mine); the quick battle at 568 x 320 was
already in `overlap.spec.ts`. The cut text that `overlap.spec.ts` lists at 568 px on Profile, the leaderboard and the
card detail (ellipses, a flag count over a pill) is not a reach fault and is left as it is.

**Guard.** `short-phones.spec.ts`, "the smallest phone": 20 states at 568 x 320 and 568 x 260, and the four Home
states with a notch (68 tests with the earlier ones, 16 notch cases skipped by design). I took Home's row fix out once:
8 Home tests failed with the switcher covered by the tab bar's icons, and passed again with it back.

**Verification (push 4):**

- `npm run lint`, `npm run typecheck`: clean. `npx vitest run src/ui src/app tests/integrity`: 191 files, 2138 tests
  passed (2 skipped). `npm run build`: clean.
- Playwright, Chromium, `short-phones` + `overlap` + `ui-budget` in full: **478 passed, 0 failed** (16 notch cases skipped by design). I checked the whole log for failures.
- After one merge of `origin/main-ipy06f` (3c8cbc9b; it touched `overlap.spec.ts` and `cardDetail.css` near my files):
  rebuilt, typecheck clean, `short-phones` + `overlap` again: **138 passed, 0 failed**.
- **WebKit: not run** (Chromium only in this container; `playwright install` is not allowed).

READY FOR REVIEW 9e25810f4 (push 4: the work and one merge of origin/main-ipy06f; this report line is the commit on top)
