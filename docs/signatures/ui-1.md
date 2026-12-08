# Track SIG-UI, job 1: chips, card detail, the Info preview and the captions of drop 1 (queue items 51 and 52)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). Every
troop gets one signature a player learns: a keyword chip next to its class, a "Strong:" and a "Weak:" line, and a
live Info preview that shows the mechanic happening. First-seen captions teach the six most common. The owner
requires a clear, intuitive interface with satisfying motion (CLAUDE.md); every change is reviewed with Playwright at
844 × 390 and 1280 × 720.

Read first: `docs/signatures/PLAN.md`, `docs/DESIGN.md` A18.17 (A18.17.1, A18.17.5, A18.17.6, A18.17.9) and A18.9.1,
`docs/ui-principles-short.md`, `docs/ui-plan.md` (the card detail, the showcase, U8 captions, U11 and U14),
`docs/design-history/item51-signatures.md` 10.7 and `item45-testudo.md` 4.1 (HUD and feedback), `CLAUDE.md`,
`docs/art-round/COMMON.md` sections 0, 2 and 3. Then `src/ui/screens/cardDetail/**` (`CardShowcase.tsx`),
`src/ui/screens/collection/**`, `src/ui/components/**`, `src/render/showcase/{stage,script}.ts`,
`src/tutorial/hints.ts` and the app's dev flags.

- **Worktree:** `S/wt-sig-ui` (branch `sig-ui`). **Ports:** 8200-8202. **Scratch:** `S/sig-ui/`. **Lock tag:** `SIGU`.
  Screenshot batches through `S/bin/capture.sh SIGU ...`.
- **Report:** `docs/signatures/reports/ui.md` (`git add -f`).
- **You own:** `src/ui/screens/cardDetail/**`, `src/ui/screens/collection/**`, `src/ui/components/**` (the chip),
  `src/render/showcase/**` (the Info preview staging), `src/i18n/ui.en.json`, `src/tutorial/hints.ts`,
  `src/i18n/tutorial.en.json`; in `src/app/` only the caption wiring and the dev switch flag. Pre-approved contract
  line: add `'signature'` to `ShowcaseMove` in `src/contracts/art.ts`, in the same commit as its uses.

## The rule above all

Nothing changes on screen for live content: chips, lines, filters, beats and captions appear only for cards whose
content carries a `signature` (or a `formation` role), which only `contentFor({ signatures: 1 })` has until the
switch. Content strings come from CONTENT (`card.<id>.strong`, `card.<id>.weak`, `kw.<family>.*`,
`formation.<kind>.*`); your own UI strings go in `ui.en.json`.

## Tasks, in order

1. **The dev switch** (first; small): `?dev=1&sig=1` makes the app run on `contentFor({ signatures: 1 })` for every
   screen and battle (dev only, never in a production URL). Message the orchestrator: VIEW and the owner preview use it.
2. **The keyword chip:** the family name and its glyph (`icon.kw.<family>`, VIEW draws them; a text-only chip until
   then) next to the class chip on the card detail, the tray's long-press tip and the Collection; a "Forms: Shield
   Wall" chip on cards with a formation role; tap opens the family's one-line rule (`kw.<family>.rule`). A Collection
   filter by keyword.
3. **Card detail:** the "Strong:" and "Weak:" lines above the existing Strong vs / Weak vs chips from the matrix; the
   card text from its `descKey`. Check the lines fit at 844 × 390.
4. **The Info preview** (item 25, `src/render/showcase/**`, scripted staging, no sim): a `signature` beat per family
   (A18.17.9): a run-up and a charge against a dummy; arrows glancing off a shield with a dummy behind it; small hits
   clinking off armour; a shield shattering; an aim line and the shot; a shove; a raider running past a shooter dummy;
   a War Cry ring over dummies; two of the card locking into their formation pose; the Legion closing under arrows and
   opening at contact. Reduce motion shows the pose and the chip only. Use VIEW's effects and ART's clips with their
   fallbacks.
5. **Captions** (A8 limits: one at a time, 5 s): first-seen captions for Momentum, Cover and the Shield Wall, Raider
   ("Raiders run past shooters. Block them with melee."), Aimed Shot and the testudo ("Tortoise! Arrows glance off;
   melee breaks it."), keys `hint.sig.<family>`, fired from the sim's events on drop-1 content only.

## Checks

- Unit tests for the chip, the lines and the caption triggers (none on live content).
- Playwright at 844 × 390 and 1280 × 720 of the card detail, the Collection filter, each family's preview beat and each
  caption, Reduce motion included; judge them against `docs/ui-principles-short.md` before you report done.

Commit at least every 45 minutes; message the orchestrator at each task and hourly. Your final answer: short, with the
commits and the screenshots' paths.
