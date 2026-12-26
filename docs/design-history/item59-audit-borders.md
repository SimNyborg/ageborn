# Item 59 audit: edges on boxes and buttons (AUDIT59-BORDERS)

Owner's ask (queue item 59): "remove every place with those strange AI-coloured edges on boxes and buttons".
Audited build: `origin/main-ipy06f` at `b02b03f6`, dev server, local worktree (removed afterwards). Rules: CLAUDE.md
"No AI tells", `docs/research/ai-tells.md` (UI-1, UI-2, UI-5, ART-8, X-3), A11 (ink outline, cel shading, one highlight
shape per part), `docs/ui-plan.md` 3.4 and 3.6, `docs/ui-principles-short.md`.

## Verdict

The owner is right, and the cause is narrow. The UI draws its edges in two languages at once. One is the game's own:
a 2 to 3 px dark ink rim (`--ui-ink`) on bars, sliders, avatars, class icons, card art and the parchment name field. The
other is a stock dark-web look: a 1 px light slate hairline (`#6b7890` at 30 to 70%) with a 1 px white inner line,
glossy button bands, coloured outlined pills, soft coloured halos, and a white browser focus ring with a glow. The second
set is on 155 of 156 gallery screens, and 132 screens show both sets side by side. That mix is what reads as generated.

Most of it comes from about twenty shared rules in `src/ui/theme.css` and one HUD token, so one UI package can remove it.
The focus ring needs about ten lines of code as well as CSS. None of these groups is in fix55-ui's brief (see the end).

Proposed replacement, all in A11's language: every neutral rim becomes `--ui-ink` (2 px on controls, 3 px on big shapes),
coloured buttons get their face colour darkened 45% around face and lip, one hard highlight band replaces the gloss,
meaning moves into fills and bands instead of thin coloured outlines, glow stays only on events, and keyboard focus gets
one drawn frame that appears only while the player uses Tab or the arrow keys. The proposal is a working stylesheet:
`docs/design-history/item59-audit/borders/proposal.css`. Every "after" capture below is this file
injected over the live build.

## Method

- **DOM rim scan** (`borders-tools/rimscan.js`): for every visible element and its `::before`/`::after`, the computed borders,
  outline, box-shadow rings, inset lines, glows, `drop-shadow` glows, `border-image` and border-box gradients, each
  classified as ink, light hairline, coloured, translucent and so on. Run over:
  - all 156 gallery variants at 844x390 (mid state) and at 1280x720 (maxed state), plus 10 new-player variants;
  - the HUD states sandbox (`#sandbox/hud`), the component gallery, and the real first screen of the game.
- **States**:
  - a phone tap path (touch emulation: tap Army, then Battle);
  - a desktop keyboard shortcut (key 3);
  - Tab navigation;
  - pointer held down (pressed);
  - hover through the gallery's own states;
  - the computed `-webkit-tap-highlight-color` of every control.
- **Dark**:
  - `emulateMedia({ colorScheme: 'dark' })`: no effect, because the CSS has no `prefers-color-scheme` rules;
  - Chromium launched with `--enable-features=WebContentsForceDark`: this one changes the page (group 7).
- **Source counts**: a declaration-level grep over all 55 CSS files under `src/` (`borders-tools/srccount.cjs`).

Captures are under `docs/design-history/item59-audit/borders/` (JPEG). The scan scripts and raw JSON are
under `/tmp/claude-0/s/448263306536/scratchpad/item59/borders-tools/`.

## The groups, ranked by what a player notices first

### 1. The white glowing focus ring on the primary button (S1)

- **What the player sees**: a thick white ring with a soft white halo around the big button. It is on the very first
  screen of the game (Battle on the title island, before any tap). It is also on Home's Battle, War Path's Play, VS,
  Mode select, Pause, Result and modal close buttons. In the gallery, 56 of 156 phone screens show it on first paint.
- **Why**: `ScreenHost.tsx:268-279` (and `Modal.tsx:45`, `:138`) focus the screen's `[data-autofocus]` primary on every
  screen change. Chrome counts a script focus as "focus-visible" when the last input was a key, or when there was no
  input yet. So the ring shows:
  - at boot;
  - on desktop after every shortcut the game teaches (1 to 5, Space, Esc, Enter);
  - not after a phone tap (checked: tap Army then Battle leaves `:focus-visible` false).
- **Sources**: 21 `:focus-visible` rules in 10 files, with four different looks.
  - White, 3 px, plus a 35% white halo:
    - `theme.css:498-502` (`.ui-root :focus-visible`, 6 px halo);
    - `theme.css:996-1006` (`.ui-btn:focus-visible .ui-btn__face`, 8 px halo);
    - `hud.css:156-158`;
    - `keywordChip.css:129-131`.
  - Gold, 3 px: `theme.css:3059-3062` (inputs), `shared.css:54`, `collection.css:136` and
    `customize.css:797, 1212, 1423, 1603, 1853`.
  - Pale gold, 2 px: `cardDetail.css:1148`.
  - Custom: `warPath.css:556`, `home.css:253-258`.
  - The same look without focus: `app.css:1106-1108` (`.ab-age__btn.is-suggested`, a translucent white ring).
- **Replacement**:
  - One drawn focus frame for every control: ink, then pale gold `#ffd466`, then ink.
    `outline: 3px solid var(--ui-primary-light); outline-offset: 3px; box-shadow: 0 0 0 3px var(--ui-ink), 0 0 0 9px var(--ui-ink)`.
    On buttons it sits on the face and keeps the lip shadows. No white, no blur.
  - It shows only during keyboard navigation:
    - a `data-kbd` flag on `.ui-root` and `.ab-root` is set by Tab, Shift+Tab and the arrow keys, and cleared on
      `pointerdown` (ScreenHost and AppRoot, about ten lines);
    - the frame rules sit under `[data-kbd]`;
    - shortcut keys do not set the flag, so the autofocused primary stays clean at boot, after taps and after shortcuts;
    - Tab users still see the frame on every control (WCAG 2.4.7).
  - The parchment text field keeps its own focus outline.
  - `.ab-age__btn.is-suggested` becomes a hard gold rim between inks, not translucent white.
- **Captures**:
  - `00-title-844-before/after`: the game's first screen;
  - `01-home-844-before/after`;
  - `05-key-shortcut-1280-before`: the ring after pressing 3;
  - `04-tap-army-then-battle-844`: no ring after taps;
  - `06-tab-focus-1280-before/after`: Tab focus, white square ring and halo against the drawn frame;
  - `14-result-ring-844-before`: the ring on the Result's "Open capsule".

### 2. The light slate hairline around every dark box (S1 by volume)

- **What the player sees**:
  - every panel, chip, info pill, tab, segment, slate button, toast, modal, sheet, screen header, action bar and tab bar
    has a thin light grey outline, often with a white line along its top;
  - over the Home island and the map it reads as glass;
  - next to the ink-rimmed bars and avatars it reads as a second author.
- **Count**: 155 of 156 screens, 1,800 elements, 91 classes. 132 screens also show ink rims.
- **Sources** (one token and a literal used everywhere):
  - Theme:
    - `--ui-edge: #6b7890` (`theme.css:68`); the button's `--edge: var(--ui-edge)` (`:857`, secondary `:1150`, drawn
      at `:893`);
    - literal `rgba(107, 120, 144, 0.3-0.7)`: panel `:803`, gold panel `:812`, panel head `:823`, screen head `:694`,
      action bar `:762`;
    - chip `:1274`, pills `:1318`, toggle track `:1606`, segments `:1701` and `:1747`, active tab `:1836`;
    - modal `:1936` and `:1965`, sheet `:2050` and `:2135`, toast `:2200-2201` and `:2233`, tab bar `:2285`.
  - HUD: `--hud-edge: rgba(255, 255, 255, 0.1)` (`hud.css:28`), with 14 border uses and 2 ring uses.
  - Screens: 95 hairline border declarations in 24 files. The largest are warplan.css 10, flagAtlas.css 8,
    leaderboard.css 7, hub.css 5, live.css 4, cardDetail.css 4, warPath.css 4, pause.css 3, result.css 3,
    customize.css 3 and lobby.css 2. There are also 17 one-pixel light rings written as box-shadow (hud.css 5,
    live.css 2, keyStats.css 2, warplan.css 2, lobby.css 2 and others).
- **Replacement**:
  - Tokens:
    - `--ui-rim: var(--ui-ink)`: `#1d1405`, the ink the bars, sliders, avatars, cards and name field already use;
    - `--ui-rim-w: 2px`: buttons, chips, pills, tabs, segments, toasts, inputs;
    - `--ui-rim-w-lg: 3px`: panels, modals, sheets, bars, the XL Battle button.
  - Dividers (panel, modal and sheet heads, screen head, action bar, tab bar top) become a 2 px ink seam.
  - HUD: `--hud-edge: var(--hud-ink)` at 2 px.
  - With the light hairline gone, the slate button face has to carry 3:1 on its own (ui-plan 3.2 used the hairline for
    that). Lift `--ui-secondary` to `#5d6c86` and its light to `#6e7d98`: the face is then 3.11:1 on surface-1 and the
    label 4.63:1.
  - Keep `--ui-edge` for the dashed empty slots, which are an affordance, not a frame.
- **Watch**: rims sit inside `border-box`, so going from 1 px to 2 or 3 px takes 2 to 4 px off the content. "Searching for
  an opponent..." wraps in `08-after`. Run `tests/e2e/ui-budget.spec.ts` after the change.
- **Captures**: `01-home-844-before/after`, `03-home-zoom-before/after` (2x), `02-army-844-before/after`,
  `07-odds-1280-before/after`, `13-card-detail-1280-before/after`.

### 3. Glossy buttons: a white inner line and a soft gloss band (S2)

- **What the player sees**: slate buttons, the Ranked plate, the gear and Auto-fill look like glass or plastic pills: a
  1 px white line across the top edge and a fading white band.
- **Sources**:
  - the button face `inset 0 1px 0 rgba(255,255,255,0.4)` (`theme.css:899`), 0.3 when pressed (`:981`) and 0.2 when
    disabled (`:1018`);
  - the selected segment, 0.25 (`:1749`);
  - the gloss band `::before`, a 38% to 4% white gradient (`:914-924`);
  - faint 6 to 8% inner lines through `--ui-highlight` and `--ui-e1` (`:120`, `:160`; 39 uses);
  - 92 inset white-line declarations in 30 files (hud.css 20, theme.css 10, live.css 7, council.css 6, hub.css 5 and
    others).
- **Replacement**:
  - One highlight shape per part (A11): a hard-edged band, 16% white on slate and 24% on gold and green, over the top
    36%. No 1 px white inner line.
  - `--ui-highlight` set to none; the faint 6% lines deleted (they are invisible at game scale and only add the glass
    look on art).
  - Keep the card frame's top bevel: it is the frame's metal highlight.
- **Captures**: `03-home-zoom-before/after`, `12-pressed-844-before/after` (2x, pointer held on Auto-fill).

### 4. Coloured outlines with no role in the palette (S2)

- **What the player sees**:
  - **Ranked search**, at the start of every Ranked match:
    - a mint neon rim, a mint inner glow, a mint scan light and mint radar pings;
    - a cyan glow on the radar;
    - a cyan rim while searching and a green rim when a player is found.
    - Mint is the Future age's colour, not a UI role.
  - **The honesty line on the odds sheet** sits in a cyan-rimmed, cyan-tinted box.
  - **Outlined pills and plates**:
    - gold, green, red, blue and violet 1 px rims at 60% on dark pills;
    - the cyan and green mode tags on Home's plate, and "Equipped";
    - a blue rim on the Result tip, steel blue on the flag atlas and profile counts;
    - gold hairlines on Home's road, the capsule slots, the deck switcher and the "New: 3 decks" tip, and a green
      hairline on the Army deck band.
- **Count**: 47 coloured translucent rim declarations in 17 files, on 125 screens.
- **Sources**:
  - Ranked search: `ranked.css:25, 78, 99-103, 124`, `lobby.css:181, 184-195`.
  - Honesty box: `theme.css:2755-2760` (`.ui-odds__honest`).
  - Pills: `theme.css:1318-1345`. Mode tags: `lobby.css:391-406`.
  - Home: `hub.css:536` (road), `:919` (full slots). The deck tip: `shared.css:288, 315` (`.deck-hint`). Army deck
    band: `warplan.css:259`.
  - Result tip: `result.css:443`. Flag atlas: `flagAtlas.css:19`. Profile count: `profile.css:484`.
- **Replacement**:
  - Rims are ink; meaning moves into fills and bands.
  - Pills become solid plates: the meaning colour mixed 26% into surface-1, a 2 px ink rim, light text. Keep caps only
    where the copy rules allow.
  - Search is a gold top band (gold = go) on the ink-rimmed plate, with no scan light, gold pings and no glow on the
    radar. Found is a green band.
  - The honesty line becomes a parchment slip (`#e8dfc8`, ink rim, ink text). Parchment is Ageborn's own material; the
    name field already uses it.
  - Replacing the radar art itself (audit 2's hourglass idea, UI 21) is outside this edges audit.
- **Captures**: `08-ranked-search-844-before/after`, `07-odds-1280-before/after`, `13-card-detail-1280-before/after`.

### 5. Soft glows used as edges (S2)

- **What the player sees**:
  - a violet halo round every Epic card and a gold halo round every Legendary in Army and Collection;
  - a blurred gold halo breathing round the primary button;
  - a gold halo round every affordable card in the battle tray;
  - a halo that pulses forever round every new card in the capsule summary;
  - a violet glow on the summary's Dust gem.
- **Count**: 223 elements on 97 screens in the scan (plus the HUD and the capsule show).
- **Sources**:
  - card frames: `cardTile.css:113-126` (Epic `0 0 10px rgba(176,102,217,.3)`, Legendary 14 px);
  - the pulse halo: `theme.css:1071-1080` (`0 0 18px 4px var(--glow)`; 27 screens, plus 8 on green buttons);
  - foil inner glows: `theme.css:2704-2709`;
  - the HUD ready card: `hud.css:1931-1937` (`0 0 12px 1px`);
  - the capsule show:
    - `.itemNew`, an infinite glow: `capsule.module.css:520-523, 548-549`;
    - `.dustGem`, violet `#9b7bff` with a violet glow: `:142-146`;
    - `.firstTier`, a light rim and a 34 px glow: `:1043-1044`;
  - Customize tiles: the `cos-tile` and `cos-card` glows.
  - Related on the art side: the Aeon drum's indigo `#5d3dff` glow (`capsules.css:82`, `home.css:666`), which is in
    UI-1's indigo band.
- **Replacement**:
  - Rarity lives in the metal frame and its gem (A3). Frames get the 2 px ink rim and no halo.
  - The one pulse keeps its breathe and sheen, without the blurred halo.
  - A ready card keeps a hard 3 px gold inner rim between two inks.
  - New cards in the summary pop once with a NEW tag.
  - Glow stays only at the reveal moment itself (ART-8: glow is a signal).
- **Captures**: `09-army-maxed-1280-before/after`, `11-hud-1280-before/after`, `01-home-844` (pulse).

### 6. Rainbow foil rims (S2)

- **What the player sees**:
  - a pink-cyan-mint-yellow gradient border on the holo chip in the odds sheet and on a holo card in the battle tray;
  - a pink border on the holo chip in card detail;
  - a hue-cycling rainbow wash on holo card faces.
- **Sources**:
  - `theme.css:2896-2899` (`border-image`);
  - `hud.css:2017-2022` (conic border-box);
  - `cardDetail.css:802-805`;
  - `theme.css:2710-2721` with `ui-holo` (`:648-655`, `hue-rotate`).
- **Replacement**:
  - Holo is a material, never a border. Use the silver rim (`#eef3fb`) plus narrow diffraction bands in warm gold, teal
    and rose at low alpha that travel with the existing sheen.
  - No hue cycling. In chips, use the same band swatch.
- **Captures**: `11-hud-1280-before/after` (the Tuskback card, second row).

### 7. Forced dark mode repaints the edges (S2, phones with "dark websites")

- **What the player sees**: with Chrome's forced dark (Android's "darken websites", Samsung Internet's dark mode), the
  browser recolours the page:
  - the gold Battle face turns muddy;
  - capsule and coin icons invert;
  - row plates and rims in the odds sheet change.
- **Cause**: no `color-scheme` anywhere (`index.html`, `theme.css`). Emulating `prefers-color-scheme: dark` alone changes
  nothing.
- **Replacement**:
  - `color-scheme: dark` on `:root` in `theme.css`;
  - `<meta name="color-scheme" content="dark">` in `index.html` (a WP0 file, so a request).
  - Checked: with it, forced dark leaves the page alone.
- **Captures**: `10-home-844-forcedark-before/after`, `10-odds-1280-forcedark-before`. The cloud auditor covers dark
  mode in depth.

## Checked and fine (keep)

- **The ink rims**: bars, sliders, the toggle knob, avatars, class icons, the card art inset, the parchment name field,
  War Path nodes. These are the model for the fix.
- **Other parts that stay**: the button lip, the card frame's top bevel, the dashed empty slots (an affordance) and the
  coloured left bar on the Strong vs / Weak vs rows (meaning by position and colour).
- **Tap highlight**: transparent on every game control (`.ui-root`, `.ui-btn`, HUD, card tiles). No default tap highlight
  was found on the title, the gallery screens or the HUD. Only the dev pages' own controls have it.
- **The VS screen's autofocused `.ui-sr` button**: it is clipped (`clip: rect(0 0 0 0)`, 1 px), so its ring should not
  paint. This is not separately confirmed on screen, because the gallery's VS moves on to the Result by itself.
- **Hover and pressed**: buttons brighten and lift on hover; pressed changes the lip and scale, apart from the white
  inner line in group 3. A few hover rules do brighten a rim to light grey, and they belong to group 2: the War Path
  card (`hub.css:675-676`), the camp node (`hub.css:841`), Army slots (`warplan.css:583`), capsule tiles
  (`capsules.css:175`) and the flag atlas (`flagAtlas.css:615`).

## Already in work (fix55-ui) and overlap with earlier audits

- **fix55-ui's brief** (item55-audit-2.md 5.3, plus `docs/feedback/fix55-ui.md`) has none of groups 1 to 7. Its commits
  touch:
  - `.ui-tag--new`: red to a solid green plate, fine;
  - a mask fade on scrolling tab strips: not a rim;
  - the Dust icon in `icons.tsx` and `collect.ts`: it removes the violet sparkle, but `capsule.module.css:142-146`
    (`.dustGem`, violet with a violet glow) is not in its file list;
  - sentence case.
- **Audit 2 UI 20 (glass panels) and UI 21 (the info colour, the radar search icon)** were listed as "can join P3 after a
  quick check" (item55-audit-2.md 5.10). fix55-ui did not take them. Groups 2, 3 and 4 cover their edges. The glass
  `backdrop-filter` itself is still open: home.css, cardDetail.css, app.css, meta.css, narration.css, replay.css and
  capsule.module.css.
- **First audit T-R5** (glow as decoration) is the parent of group 5.

## Suggested package

- **One UI package.** Changes, in order:
  - tokens and components in `theme.css` (most of groups 1, 2, 3 and 6, and the `color-scheme`);
  - `cardTile.css`;
  - `hud.css` (the token, the ready card, holo);
  - `ranked.css`, `lobby.css` and `hub.css` (the Home plate and search);
  - `warplan.css`;
  - `cardDetail.css`;
  - the per-screen hairline declarations listed in group 2;
  - `data-kbd` in `ScreenHost.tsx` and `AppRoot.tsx`.
- **Requests**: `capsule.module.css` (WP10) and `index.html` (WP0).
- **Gate it so it stays fixed**: an integrity test that fails on:
  - light 1 to 1.5 px borders (`rgba(107, 120, 144`, `rgba(255, 255, 255, 0.0x` and `0.1x`);
  - `border-image` gradients;
  - coloured `0 0 Npx` glows on `.ui-*` boxes;
  - any `:focus-visible` rule outside `theme.css`.
- **Then**: ui-budget at 844x390 and 1280x720, and a forced-dark capture.

## Captures (JPEG, `docs/design-history/item59-audit/borders/`)

| File | Shows |
|---|---|
| `00-title-844-before/after` | the first screen: white glowing ring on Battle; after: clean, ink rims |
| `01-home-844-before/after` | Home: ring, hairlines, glossy plate, coloured pills; after: one ink rim |
| `02-army-844-before/after` | Army: green deck band, hairline tabs and buttons |
| `03-home-zoom-before/after` | 2x of Home's right column: hairlines, white inner lines, outlined pills, the ring |
| `04-tap-army-then-battle-844` | phone taps leave no ring (focus-visible false) |
| `05-key-shortcut-1280-before` | desktop: the ring after the shortcut key 3 |
| `06-tab-focus-1280-before/after` | Tab: white square ring and halo; after: the drawn ink and gold frame |
| `07-odds-1280-before/after` | cyan honesty box and hairline modal; after: parchment slip, ink rims |
| `08-ranked-search-844-before/after` | mint and cyan search plate, ring on Cancel; after: ink rim, gold band |
| `09-army-maxed-1280-before/after` | Epic violet halos, Legendary gold halo; after: ink rims, no halos |
| `10-home-844-forcedark-before/after`, `10-odds-1280-forcedark-before` | forced dark repaints; after: `color-scheme: dark` |
| `11-hud-1280-before/after` | HUD: gold glow on ready cards, rainbow holo rim, white hairlines; after |
| `12-pressed-844-before/after` | 2x, pressed: glassy Auto-fill; after: ink rim, hard band |
| `13-card-detail-1280-before/after` | card detail pills, key stats, outlined "Equipped" |
| `14-result-ring-844-before` | Result: the same white ring and halo on "Open capsule" at first paint |

## Kort note til ejeren (dansk)

De mærkelige kanter kommer fra tre ting.

1. Der er en hvid, lysende ring om den store knap, fx Battle på spillets allerførste skærm. Det er browserens fokusring.
   Spillet tænder den selv, når en skærm åbner.
2. En tynd, lysegrå streg sidder rundt om næsten alle bokse, knapper og faner, på 155 af 156 skærme. Den ligner en
   almindelig mørk hjemmeside og passer ikke til spillets tegnede stil med mørke konturer.
3. Der er farvede streger og skær uden mening: mintgrøn når du søger modstander, cyan om ærlighedslinjen ved odds, lilla
   skær om Epic-kort og regnbuekanter på holo-kort.

Forslaget er, at alle kanter bliver spillets egen mørke tusch-streg, som den allerede er på bjælker, portrætter og kort.
Knapperne får én tegnet glans i stedet for glas, og fokusringen vises kun, når nogen bruger Tab-tasten. Desuden kommer
der en linje kode, så telefoner med mørk tilstand ikke farver spillet om. Før- og efter-billeder ligger i mappen
`borders`. Du skal ikke gøre noget nu.
