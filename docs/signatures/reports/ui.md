# Track SIG-UI report: chips, card detail, the Info preview and the captions of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/ui-1.md` (and `jobs-2.md`, "SIG-AI, SIG-GATES and SIG-UI"). Worktree `S/wt-sig-ui` (branch
`sig-ui`), ports 8200-8202, lock tag SIGU, scratch and evidence `S/sig-ui/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (keep current)

- **Task 1, the dev switch `?dev=1&sig=1`:** done (8b29dfd), then made dev-build only (see below, the commit after
  8b29dfd on `sig-ui`).
- **Task 2, the keyword chip:** in progress (chip, rule popover, card tip, Collection line and filter written; tests
  written; the tray's tip waits for the orchestrator's approval of the `src/ui/hud/Tray.tsx` diff).
- **Task 3, the card detail lines:** in progress (the signature block; screenshots next).
- **Task 4, the Info preview:** designed (below), not built.
- **Task 5, the captions:** not started.

## Task 1: the dev switch

`?dev=1&sig=<drop>` boots the game (every screen and battle) on `contentFor({ signatures: <drop> })` with the meta
rules bound to that content (`createMeta`). With a dev page hash (`?dev=1&sig=1#sandbox`) the dev page opens instead.

- **Dev builds only** (the orchestrator, 2026-12-15): the Vite dev server and `tools/art/serveTree.mjs` honour it; a
  production build ignores the flag and never bundles a drop's content. `signatureDropFromUrl` returns 0 when
  `import.meta.env.DEV` is false, and `buildServices` loads `src/app/sigPreview.ts` (the only code that calls
  `contentFor`) through a dynamic import behind `import.meta.env.DEV`, so Rolldown drops it and the drop data.
  - A first try kept the preview loaders in `services.ts` behind the same flag: the code went, but the content chunk
    stayed at 1,285,713 bytes, because the namespace object of `await import('@/content')` (`m.contentFor`) kept every
    export of the content module alive. Moving the preview into its own module with static named imports fixed it.
- **The player's progress is safe.** A preview never touches the live save: its save slots, replays, event log,
  capsule-show record and open-match record live under `ageborn.sig<drop>/` keys (`sigSwitch.ts` `previewStorage`), and
  its save starts once as a copy of the player's slots (`seedPreviewSave`), so the owner sees their own collection while
  a Legion from a capsule or a reload mid-Ladder can never reach the live save.
- Files: `src/app/sigSwitch.ts`, `src/app/sigPreview.ts`, `src/app/services.ts`, `src/app/boot.ts`,
  `src/app/main.tsx`, `src/app/abandon.ts`; test `src/app/test/sigSwitch.test.ts`.

**Proof (production build, `npx vite build --outDir S/sig-ui/dist`, 2026-12-15):**

| Build | Content chunk (boot path) | gzip -9 | `grep -l "sig1-" dist/assets/*.js` |
|---|---|---|---|
| main-ipy06f before the switch (the orchestrator's build) | 774 KB | 168 KB (the orchestrator's gzip) | none |
| 5cf7a92 (the first switch) | 1,285,713 bytes | 281 KB (the orchestrator's gzip) | `content-*.js` |
| the switch behind `import.meta.env.DEV` (`sigPreview.ts`) | **774,436 bytes** | **163,531 bytes** | **none** |

Smoke in Chromium on the dev server (8b29dfd): `?dev=1&game=1` live hash 7261ed9b, 0 units with a signature;
`?dev=1&sig=1` hash bf98ade1, 62 units with a signature, the Legion present, meta bound to the drop's content, the
preview keys `ageborn.sig1/ageborn.save.A` and `ageborn.sig1/ageborn.eventlog` written next to the live ones.

## Task 2 and 3: the chips and the card detail (in progress)

- `src/ui/components/keyword.ts` (pure): a card's family and the formations its role joins in this content; the string
  keys and the role table mirror `src/content/raw/signatures/keys.ts` (a test proves it), so the UI imports nothing from
  the drops' overlay modules and they never reach the boot bundle.
- `src/ui/components/KeywordChip.tsx` and `keywordChip.css`: the glyph (from `src/core/keywordGlyphs.ts`) on an indigo
  disc, the family name and a small "i"; a tap opens the one-line rule in a popover with an arrow (ui-plan 3.6), closed
  by a tap anywhere, Escape or a scroll; the "Forms: Shield Wall" chip; still labels for tips. Indigo is the
  signatures' own colour (no class, rarity, team or action colour).
- Card detail: the header's subtitle has no room at 844 px for two more chips (it would clip), so the chips lead the
  details column, right under the header's class chip, followed by the one-line card text (`descKey`) and the
  "Strong:" and "Weak:" lines, above the matrix's Strong vs / Weak vs rows.
- Card Album: each troop's keyword under its tile; a Keyword section in the Filters sheet; the card tip shows the chips.

## Decisions inside the rules

- The tray's long-press tip lives in `src/ui/hud/Tray.tsx`, outside this track's paths: the chip goes in once the
  orchestrator approves the exact diff (a request is sent with the hash of the chip commit).
