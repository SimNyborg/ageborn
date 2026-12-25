# Request to WP0 (lint): no JSX at module scope

From: MEM follow-up (memfix2), 2026-12-25. Details: `docs/decisions.md`, "MEM follow-up: what CI's WebKit number is
made of, and three screens the game kept alive".

Preact writes the DOM it renders into the vnode object itself (its DOM node and parent). A vnode built once at module
level, such as a constant or a map of icons, is rendered from then on as a copy, but the original keeps the DOM of the
first render, and through its parent links that screen's whole tree, for the rest of the session. Customize's slot
glyphs (`SLOT_GLYPH` in `src/ui/screens/customize/icons.tsx`) kept the first Customize panel alive this way. A heap
snapshot after Customize found 210 of 1,000 sampled paths to the detached screens going through it. The glyphs are
functions now.

Ask: a lint rule that flags JSX outside any function in `src/ui`, `src/capsule` and `src/app/ui` (and wherever else
Preact renders): `JSXElement` and `JSXFragment` nodes with no function ancestor, as a `no-restricted-syntax` selector
or a small local rule. Until it exists, `src/ui/screens/test/moduleJsx.test.ts` scans those folders with the TypeScript
parser. That test can go once the rule is in.
