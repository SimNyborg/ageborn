# Item 59 audit: Ageborn on a phone in dark mode (AUDIT59-DARK)

Auditor: cloud session AUDIT59-DARK, 2026-12-25. Base: `origin/main-ipy06f` at `b02b03f6`. No game code changed; this branch holds this report and 25 captures under `item59-audit/dark/`.

## Verdict

The cause is confirmed: the browser recolours the page itself. Ageborn declares no colour scheme, so Chromium's algorithmic darkening (Chrome on Android "auto dark", and Samsung Internet's dark mode, which is built on the same engine) treats the page as a light page and runs its own colour transform over everything drawn in the DOM. The game is already dark, so the backgrounds barely move, but everything light gets darkened: the dark ink on every gold primary button turns white (BATTLE drops from 9.9:1 to 1.8:1), light chips and badges lose their text, stroked titles turn hollow, and raster art is recoloured (Dust icon, capsules, portraits with skin tones flipped, a troop on the Home island turned into a white ghost, an opened capsule turned grey-white mid-reveal). The Pixi canvas (the battlefield) is not touched; the DOM HUD on top of it is.

`prefers-color-scheme: dark` alone changes nothing (0.0 % of pixels), because the game has no dark media queries.

One line in `index.html` and one CSS declaration stop it completely in every Chromium forced-dark mode I could start: `color-scheme: only dark` (meta tag and `:root`). With it, every captured screen under forced dark matches the normal render to within animation noise, and the normal (light-OS) render does not change either. I recommend `only dark` over the documented `only light` opt-out because the game is genuinely dark (it is the honest declaration, it gives dark native controls and scrollbars), and because Samsung Internet is reported to ignore `only light` but to respect pages that declare dark support. The Samsung part is the one thing I could not test.

## 1. Reproduction

Setup: `npm ci`, `npm run build`, `npx vite preview --port 4173`. Screens through the dev gallery `?dev=1#screens/<variant>/mid/<viewport>`, plus the real game (`/ageborn/` fresh, `?dev=1&game=1` past onboarding, `?dev=1&game=1&quick=short` for the battle), the capsule bench (`?dev=1&bare=1#capsuleBench/<case>`), the static splash (scripts blocked), two dialogs (Settings: For parents, Capsule odds) and the dev page list. Viewports 844x390 and 1280x720; a 47 px notch inset by overriding `--ui-safe-l/r` on `:root`. 26 gallery screens x 2 viewports and 12 extra captures x 2 viewports, in each mode below. Reduced motion on, so frames are comparable.

| Mode | How it was started | What it shows |
|---|---|---|
| light | full Chromium (`channel: 'chromium'`, Chrome for Testing 159.0.8154.112), light | baseline |
| media | same, `colorScheme: 'dark'` (emulateMedia) only | identical to light on every gallery screen (max 0.5 % changed pixels, all animation); the live battle and capsule frames differ only by timing, as they do between two light runs |
| auto | `--enable-features=WebContentsForceDark` + `colorScheme: 'dark'` | the bug: 2 % to 17 % of pixels changed per screen |
| blink | `--blink-settings=forceDarkModeEnabled=true` + dark | identical to auto (same numbers to 0.1 %) |
| variants | `WebContentsForceDark:inversion_method/cielab_based/image_behavior/selective/...` and `.../rgb_based/...` | same result as auto in this build (9.47 % on Home in all three); the parameters made no visible difference |

Flag notes, so the next person does not lose time:

- `--enable-features=WebContentsForceDark` does nothing in Playwright's default headless shell; it needs the full Chromium (`channel: 'chromium'`, or `executablePath: '/opt/pw-browsers/chromium'`). The feature is wired in the browser layer the headless shell lacks.
- `--blink-settings=forceDarkModeEnabled=true` works in both the headless shell and full Chromium. That is the one to use in a test.
- `--force-dark-mode` alone changes nothing on the page and does not even flip `prefers-color-scheme` in headless.
- In headless the forced dark also runs when the page is asked for light (`colorScheme: 'light'`). A phone only darkens when the browser or system is dark, so `auto` (forced dark plus dark preference) is the realistic state; the light-preference case only matters for one fix variant (see 3).

## 2. Problems under forced dark, ranked by what a player notices first

Contrast is measured on the pixels actually drawn: for every visible text run (1,930 runs on 52 captures, positions from the DOM), the WCAG ratio between the background (median luminance of the box) and the text (the 2nd or 98th luminance percentile, whichever is further from the background). Antialiasing makes it conservative; stroked text (white text with a dark outline) fools it, so those are judged by eye. Overall: 101 text runs fall from 3:1 or better to under 3:1 under auto dark. With the fix: 3, and all three are a reward line that had not yet animated in when the frame was taken (ratio 1.0, an empty box), not a colour change.

1. **The main button cannot be read** (every screen with a primary action). The gold button keeps its gold, but its dark ink is turned white and the white focus ring disappears. BATTLE, Open capsule, Play level 7, Next battle, Resume, Claim, Open: 9.9:1 becomes 1.8:1. This is the first thing a new player sees (`02-first-run`, `01-home`, `03-result-victory`, `04-war-path`, `05-mode-select`).
2. **Art and icons are recoloured.** The Dust currency icon turns from purple to white; the capsule drums on Home turn white and green; the mint level marker and many portraits are washed out; the Old Grogg and player portraits have their skin tones lightened or flipped; on the Result illustration the troop's hands turn pink and the sky is resaturated; one troop on the Home island becomes a white ghost (`01-home`, `02-first-run`, `03-result-victory`, `15-title-tooltip`). In Customize the skin swatches are reordered by the transform (the lightest tone becomes dark), so the picker shows the wrong colours (`07-customize`). In the capsule show the opened capsule turns into a grey-white drum mid-reveal (`14-capsule-reveal`). This is "things that look strange".
3. **Light chips and badges lose their text.** WIN / LOSS / DRAW badges in Profile turn white on light green, red and grey (`06-profile`). The "You" tag on the leaderboard 9.1:1 to 1.7:1 and on the Trophy Road 10.6:1 to 2.8:1 (`12-leaderboard`). Rarity chip "Rare" 4.7:1 to 2.0:1 (`09-collection`). Upgrade and Craft buttons in card detail 3.1:1 to 2.0:1 (`08-card-detail`). Join and Create room 3.6:1 to 1.7:1 and 3.2:1 to 1.6:1. Green notification counters ("6" on Capsules) 8.1:1 to 2.2:1. Trophy Road progress number 7.6:1 to 2.1:1.
4. **Stroked titles turn hollow.** Text drawn with a dark outline is inverted inside out: "Ladder", "Quick Battle", "Daily Challenge" in Mode select (10:1 to 2:1 by the measure), the player's name in Profile (`05-mode-select`, `06-profile`).
5. **The War Path map changes meaning.** Cleared level coins go from gold to dark brown and the current level (7) from bright gold to near black, so "where am I" is lost; the chest node turns dark green (`04-war-path`, `25-fix-war-path-desktop`).
6. **Battle HUD** (`13-battle-hud`): the battlefield canvas is untouched, but the HUD buttons, the summon ring (turns white), the emote button, the AI chip and the Charge/Back/Hold icons are recoloured. Readable, but it looks off next to the untouched world.
7. **Controls**: the slider thumbs in Settings turn from white to black (`11-settings`). The text fields are custom-styled parchment (`.ui-input`, `.ui-textarea`, theme.css 3036-3050); forced dark would darken them too. No other native control is visible in the game; the dev toolbar's `<select>` and buttons darken, which only matters for captures.
8. **Dialogs, tooltips, splash, notch.** Dialog surfaces barely change (they are already dark); their icons are recoloured (`16-dialog`). The tooltip is fine (`15-title-tooltip`). The static splash changes by 0.5 % (the hourglass glass). The notch inset does not change any of this (`17-home-notch`). Desktop shows the same problems (`18-home-desktop`).

What does not change: the dark panels, backgrounds and body text, which is why the game "almost" works in dark mode and the problems look random to a player.

Pre-existing, not caused by dark mode, noted only: by the same measure some light-mode labels are already under 3:1 (the Profile WIN badge, the card detail Upgrade button at 3.1:1). They are stroked or on gradients, so the measure is rough; a design pass could look at them.

## 3. Fix experiments

Each experiment is a copy of `dist/` with only `index.html` patched (scratch folders, never committed), served on its own port, captured in the same modes. Numbers are the share of pixels that differ from the unpatched light render (over 25/255).

| Variant | Forced dark, dark preference (the phone case) | Forced dark, light preference (headless only) | Light OS, no forced dark (the cost) |
|---|---|---|---|
| today | 2 % to 17 % per screen | same | 0 |
| (a) meta + CSS `only light` | 0.0 % | 0.0 % | 0.0 % |
| (a) CSS `:root { color-scheme: only light }` only | 0.0 % | 0.0 % | 0.0 % |
| (a) meta `only light` only | 0.0 % | 0.0 % | 0.0 % |
| (b) meta + CSS `light dark` | 0.0 % | 3.7 % to 5.4 % (still darkened) | 0.0 % |
| (c) meta + CSS `dark` | 0.0 % | 3.7 % to 5.4 % (still darkened) | 0.0 % |
| (c) meta `dark` only | 0.0 % | 3.7 % to 5.4 % (still darkened) | 0.0 % |
| (c) meta + CSS `only dark` | 0.0 % | 0.0 % | 0.0 % on all 52 captures (only animated regions differ) |
| (c) meta `only dark` only | 0.0 % (Home, blink setting and feature variant) | not run | not run |
| `:root { forced-color-adjust: none }` | 9.5 % (no effect) | | |

All variants were also checked under the blink setting and both feature-parameter variants on Home: every `color-scheme` variant gives 0.0 %, `forced-color-adjust` (a Windows high-contrast property) gives no protection.

Captures: `20-fix-home` (today, `only light`, `only dark` side by side), `21-fix-mode-select`, `22-fix-profile`, `23-fix-first-run`, `25-fix-war-path-desktop` (today against `only dark`), `24-edge-dark-without-only` (the light-preference case where plain `dark` is still darkened and `only dark` is not), `19-media-only-no-change`.

What each costs:

- **`only light`** (Chrome's documented opt-out): no visible cost in Chromium. It tells every browser that the page is light, which is untrue: native controls, scrollbars, autofill and the default canvas stay light. And by several developer reports it does not stop Samsung Internet's forced dark (see 4).
- **`light dark`**: honest only if the game had a light theme, which it does not. Controls would flip between OS modes, and with a dark preference the browser expects a dark palette from `prefers-color-scheme` that does not exist.
- **`dark`**: honest, stops Chrome's auto dark in the real phone case, gives dark native controls. Weaker than `only dark` in the edge case (a browser that darkens while the page is asked for light).
- **`only dark`**: honest, stops every forced-dark mode I could start, including the edge case, with no visible cost on any captured screen in light or dark. Native controls, scrollbars and the default page background become dark everywhere (also with a light OS), which matches the game. The game's own inputs and sliders set their colours explicitly, so they do not move (`.ui-input`/`.ui-textarea` theme.css 3036-3050, `.ui-slider__input` theme.css 1657-1690, `.fa-search__input` flagAtlas.css 79-104). Side gain: the first frame before CSS loads is painted dark, not white.
- A deliberate dark palette (option b in the brief) is not needed: the game's palette is already the dark palette. A light theme would be new design work with no player asking for it.

## 4. What each browser does (research)

The fetch tool could not reach developer.chrome.com, developer.samsung.com, the Samsung forum or MDN from this session (DNS blocked), so the browser facts below come from search-result extracts of those pages plus my own Chromium runs. Confidence is given per line.

| Browser | Forces dark on its own? | `only light` | `dark` / `only dark` | Confidence |
|---|---|---|---|---|
| Chrome on Android | Yes, when the user turns on darkening of web pages (Auto Dark Theme, started as an origin trial in Chrome 96; today a user setting or flag; I could not confirm whether it is on by default in the current release) | Documented opt-out: the meta tag prevents darkening before first paint, the CSS property opts out the whole page on `:root` or per element | Verified in Chromium 159: a page that supports dark is not darkened when the preference is dark; `only dark` is never darkened. Android WebView documents the same rule: algorithmic darkening applies only when the page does not support dark | High for the behaviour (verified on the same engine and feature), medium for how many users have it on |
| Samsung Internet | Yes. Its dark mode force-darkens web content, reported as the default rendering since 24.0.7; a flag "Prefer Media Query Over Force Dark", renamed "Enable Adaptive Force Dark" in 25.0, makes it respect pages that declare their schemes with the `color-scheme` meta tag or property | Several developers report it is ignored | Developers report that pages declaring a dark scheme are respected (with the adaptive behaviour); Samsung's 2020 post says the media-query mode works only when the page declares its schemes via `color-scheme` | Low to medium: forum posts and an old blog, not current docs, and not tested on a device |
| Firefox on Android | No built-in darkening of web content (only add-ons such as Dark Reader); follows the OS for `prefers-color-scheme` | Native controls stay light | Native controls and scrollbars dark | Medium-high |
| Safari on iOS | No forced darkening | Keeps light controls | `color-scheme` sets controls, scrollbars and the default background; `only` is a valid keyword in the spec grammar (`normal | [light | dark]+ && only?`) | Medium; not tested here (no WebKit build with a dark setting to compare) |

So: in Chrome, both `only light` and `only dark` work. In Samsung Internet, which is the most likely browser on a Samsung phone and the one the reports single out, only the dark declaration has a chance. `only dark` is the only option that is right for both and honest about the game.

## 5. Recommendation: the exact change

Owner of `index.html` (WP0/WP11 per DESIGN Part C). Two edits, nothing else:

`index.html`, after line 6 (`<meta name="theme-color" content="#0f1218" />`), add:

```html
    <!-- Item 59: the game is dark by design. "only dark" tells phone browsers not to run their own dark mode over it
         (Chrome on Android's auto dark, Samsung Internet's forced dark), which turned the ink on gold buttons white and
         recoloured the art. It also gives native controls and scrollbars their dark look. -->
    <meta name="color-scheme" content="only dark" />
```

`index.html`, line 13, the first rule of the inline `<style>`, add a `:root` rule before it:

```css
      :root { color-scheme: dark; color-scheme: only dark; }
```

The plain `dark` line is a fallback for an engine that does not parse `only` (it would drop the whole second declaration). Keep both in the inline style, not only in `theme.css`, so it applies before the first paint, as the meta tag does.

Nothing in `src/` needs to change. Do not add `prefers-color-scheme` rules; there is no second theme to switch to.

## 6. Regression test

Tested here as a scratch spec (not committed): it fails on today's build (6 of 6 screens changed by 5 % to 13 % under forced dark; declaration missing) and passes on the `only dark` and `only light` copies (screens under 1 %). The declaration check passes only on `only dark`. Note that Chromium serialises the computed value as `dark only`, so the check accepts both orders (the regex was tightened after the run; the run showed `"dark only"`). Proposed file `tests/e2e/darkMode.spec.ts`:

```ts
/**
 * Queue item 59: a phone browser's forced dark (Chrome on Android "auto dark", Samsung Internet's dark mode) must
 * never recolour the game. The page declares `color-scheme: only dark`; this checks the declaration and that a
 * Chromium run with forced dark draws the same pixels as a normal run.
 */
import { chromium, expect, test, type Browser } from '@playwright/test';

const SCREENS = ['home', 'modeSelect', 'profile', 'customize-general', 'warPath', 'vs-player'];
const exe = process.env['PW_CHROMIUM_PATH'];
const launch = (args: string[]) => chromium.launch({ args, ...(exe !== undefined && exe !== '' ? { executablePath: exe } : {}) });
const FORCED_DARK = ['--blink-settings=forceDarkModeEnabled=true', '--font-render-hinting=none'];

test.describe('dark mode (item 59)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'forced dark is a Chromium feature');

  test('the page declares only dark, in the meta tag and on :root', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'only dark');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toMatch(/^(only dark|dark only)$/);
  });

  test('forced dark draws the same screens as a normal run', async ({ baseURL }) => {
    test.setTimeout(180_000);
    const shoot = async (b: Browser, s: string, scheme: 'light' | 'dark'): Promise<Buffer> => {
      const ctx = await b.newContext({ viewport: { width: 1000, height: 600 }, colorScheme: scheme, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      await p.goto(`${baseURL}?dev=1#screens/${s}/mid/844x390`);
      await p.getByTestId('screens-toolbar').waitFor();
      await p.waitForTimeout(2500);
      const shot = await p.locator('[data-testid=screens-toolbar] + div').screenshot({ animations: 'disabled' });
      await ctx.close();
      return shot;
    };
    const normal = await launch(['--font-render-hinting=none']);
    const dark = await launch(FORCED_DARK);
    try {
      for (const s of SCREENS) {
        const a = await shoot(normal, s, 'light');
        const b = await shoot(dark, s, 'dark');
        const changed = await diffShare(normal, a, b);
        expect.soft(changed, `${s}: share of pixels forced dark changed`).toBeLessThan(0.01);
      }
    } finally {
      await normal.close();
      await dark.close();
    }
  });
});

/** Share of pixels whose largest channel difference exceeds 32 (compared in a page, no image library needed). */
async function diffShare(b: Browser, a: Buffer, c: Buffer): Promise<number> {
  const p = await b.newPage();
  const share = await p.evaluate(async ([x, y]) => {
    const load = async (s: string) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [i, j] = await Promise.all([load(x), load(y)]);
    const px = (im: ImageBitmap) => {
      const cv = new OffscreenCanvas(im.width, im.height);
      const g = cv.getContext('2d')!;
      g.drawImage(im, 0, 0);
      return g.getImageData(0, 0, im.width, im.height).data;
    };
    const d1 = px(i), d2 = px(j);
    if (d1.length !== d2.length) return 1;
    let n = 0;
    for (let k = 0; k < d1.length; k += 4) {
      if (Math.max(Math.abs(d1[k]! - d2[k]!), Math.abs(d1[k + 1]! - d2[k + 1]!), Math.abs(d1[k + 2]! - d2[k + 2]!)) > 32) n++;
    }
    return n / (d1.length / 4);
  }, [a.toString('base64'), c.toString('base64')] as const);
  await p.close();
  return share;
}
```

Notes for whoever lands it: it uses `--blink-settings`, which works in the headless shell CI already runs, so no new browser is needed. Screens with live animation (card detail showcase, the flag on Profile, Result reward reveals) were kept out or have small animated areas; the 1 % threshold leaves room for those, while the bug moves 5 % to 13 %. It runs about 40 s. A cheaper extra guard is a unit test that reads `index.html` and asserts the meta tag and the `:root` rule, so a refactor of the splash block cannot drop them.

Manual check the owner can do after the fix ships, on the phone where it went wrong: open the game in the same browser with dark mode on and look at the BATTLE button (dark letters on gold) and the purple Dust icon at the top right. If the phone is a Samsung and Samsung Internet still darkens the game, report it: that is the case I could not test, and the next step would be a Samsung-specific check (Settings, Labs, "Use website dark theme").

## Method limits

- No real phone, no Samsung Internet, no WebKit with a dark setting. Chrome on Android's behaviour is inferred from the same engine feature on desktop Linux Chromium 159; it matched the documented rules.
- Contrast is measured from pixels with a percentile method; stroked and gradient text is judged by eye.
- The research pages could not be fetched directly, only through search extracts; flag names and versions for Samsung come from forum posts.

## Til ejeren (dansk)

Problemet skyldes ikke spillet selv, men telefonens browser. Når telefonen står i mørk tilstand, maler Chrome og Samsungs browser selv siden om, fordi spillet ikke fortæller, at det allerede er mørkt. Det gør den mørke skrift på de gule knapper hvid, så BATTLE næsten ikke kan læses, og den farver ikoner, portrætter og enheder om.

Rettelsen er to små linjer i spillets forside, som siger "denne side er mørk, rør den ikke". Jeg har afprøvet den på alle skærme: med rettelsen ser spillet ens ud, uanset om telefonen er i lys eller mørk tilstand. Jeg har ikke ændret spillet; det gør den, der får opgaven.

Det eneste, jeg ikke kunne afprøve, er Samsungs egen browser. Når rettelsen er ude, så åbn spillet på din telefon i mørk tilstand og se, om der står mørk skrift på den gule BATTLE-knap. Hvis ikke, så sig til.
