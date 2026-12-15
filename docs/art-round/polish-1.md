# Track POLISH, job 1: the game's own fonts, the splash and one palette (queue item 55, batches Q2 and Q3)

The owner asked (queue item 55) that Ageborn shows no signs of being AI-made, and that we avoid them from now on. The
audit `docs/design-history/item55-ai-tells-audit.md` found 27 tells. Three of them are what every player sees in the
first minute: the game's fonts never ship (every title and button is the device's system font, Inter on this
machine), the splash is still the placeholder the owner rejected in queue item 3, and a violet-indigo second palette
sits on the Collection, Customize, the War Council, the capsule stage and the splash. You fix those three, plus Epic's
default purple. The owner cares a great deal that the game looks good and moves well (CLAUDE.md): aim for a polished
commercial mobile game within the A11 style.

Read first: the audit (section 0, findings T-U1, T-U2, T-U3 and T-U4 in 2.2, batches Q2 and Q3 in 3.1, the guide text
in section 4), `docs/research/ai-tells.md` Part 8 (the twelve rules), `docs/owner-queue.md` item 3 (the owner's own
words about the splash), `docs/ui-plan.md` 3.3 (the type plan), `docs/ui-principles-short.md`, `CLAUDE.md`, and
`docs/art-round/COMMON.md` sections 0, 2 and 3. Then `src/ui/theme.css`, `index.html`, the `Wordmark.tsx` logo,
`src/ui/screens/collection/collection.css`, and the canvas texts in `src/render/feel/numbers.ts`,
`src/render/mounts.ts`, `src/render/powerTargeting.ts` and `src/capsule/fx.ts`.

- **Worktree:** `S/wt-polish` (branch `polish`, at `main-ipy06f` 1323434). **Ports:** 8206-8208. **Scratch:**
  `S/polish/` (under 1 GB). **Lock tag:** `POL`. Screenshot batches through `S/bin/capture.sh POL ...`; timing runs
  only through `S/bin/quiet.sh POL ...`.
- **Report:** `docs/art-round/reports/polish.md` (`git add -f`), with your before/after boards in `S/polish/`.
- **You own:** `src/ui/theme.css` (type and colour tokens, surfaces), `public/fonts/**` (new), `index.html` (the
  splash and the font preload), the logo component, the font names in the four canvas files above, and the surface
  and background rules of the screens T-U3 names. **Shared with signatures tracks:** `src/ui/screens/collection/**`
  is SIG-UI's this week and `src/render/feel/numbers.ts` is SIG-VIEW's; touch only the background or surface rules
  and the font-family strings there, in small separate commits, and tell the orchestrator each hash so the other
  track can merge it. Never change `package.json` or the lockfile (ask the orchestrator).

## Tasks, in order

1. **Fonts (T-U1).** Choose a display face with character (titles, numbers, buttons, the evolve banner) and a text
   face that is not Inter, both under the SIL Open Font License, fitting the A11 look (chunky, warm, readable at
   phone size, with Danish letters æ ø å). Show the orchestrator two or three pairs on one board before you commit to
   one; pick the best yourself if no answer comes within 30 minutes. Fetch the font files from their official source
   (for example the google/fonts repository), subset them to Latin with Danish letters as woff2, put the license file
   next to them, add `@font-face` with `font-display: swap` and a preload of the display face, and point the tokens
   at them. Turn the logo's letters into paths so the logo never depends on a font. Point the four canvas texts at
   the same faces, and make sure the canvas draws them only after the face has loaded (no system-font flash in the
   battle numbers). Add a test in `tests/integrity/` that fails when a `--ui-font-*` token names a face the build does
   not ship. Check the byte cost (the boot path must not get slower: preload only what the first screen needs).
2. **One palette (T-U3, T-U2).** Move the Collection, Customize, the War Council and the capsule stage onto the
   game's slate surfaces. Violet stays only where it means something: the Epic rarity and the Cosmic age. Give Epic a
   purple of our own instead of Tailwind's purple-500, checked for contrast and against the other rarity colours.
3. **The splash (T-U4, owner item 3).** The logo lockup (emblem and lettering as paths) and a small scene of the
   game's own art (troops marching or a base being built) with a lively progress element, on the slate. It must still
   paint at once: static HTML, CSS and small images, no script before first paint, inside the current first-paint
   time (measure it before and after under `quiet.sh`). Reduce motion shows it still.
4. **Look at everything with the tells in mind.** Before/after Playwright boards of every screen you touched at
   844 x 390 and 1280 x 720, plus the first launch and the evolve banner in a battle. Judge them against the twelve
   rules and `docs/ui-principles-short.md`, and improve what still looks like a template before you report done.

## Checks

`npm run typecheck`, `npm run lint`, the unit tests of what you touched plus `tests/integrity`, and the e2e specs
`boot`, `ux` and `onboarding` (only while no one else holds `quiet` or `e2e`; take the `e2e` lock as COMMON.md says).
Commit at least every 45 minutes; message the orchestrator with the hash at each task and at least hourly. Your
final answer: short, with the commits, the boards' paths and the byte and first-paint numbers.
