# Track SIG-UI report: chips, card detail, the Info preview and the captions of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/ui-1.md` (and `jobs-2.md`, "SIG-AI, SIG-GATES and SIG-UI"). Worktree `S/wt-sig-ui` (branch
`sig-ui`), ports 8200-8202, lock tag SIGU, scratch and evidence `S/sig-ui/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (keep current)

- **Task 1, the dev switch `?dev=1&sig=1`:** done (8b29dfd), dev-build only since 4e0485c (with the orchestrator for
  its build check).
- **Task 2, the keyword chip:** done (b11e964; neutral slate since 444f43f, the tray tip's wrap 19b4160): the card
  detail, the Card Album (each troop's keyword and a Keyword filter), the card tip, and the tray's long-press tip
  (`Tray.tsx`, the orchestrator's approval of 2026-12-15).
- **Task 3, the card detail lines:** done (b11e964, the signature block).
- **Task 4, the Info preview:** done (0fbb076: the `signature` move, every family's beat, Reduce motion).
- **Task 5, the captions:** done (064c11c: five first-seen captions, wired in the battle).
- **Merged:** main-ipy06f b6f4d52 (429eb71; `docs/decisions.md` joined by keeping both appended sections).
- **Screenshots:** see Evidence (one batch through `S/bin/capture.sh SIGU`).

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

## Task 2: the keyword chips

- `src/ui/components/keyword.ts` (pure): a card's family and the formations its role joins in this content (only
  those the content switches on: drop 1 has the Shield Wall, the Phalanx, the Wedge and the Pack); the string keys and
  the role table mirror `src/content/raw/signatures/keys.ts` (a test proves it), so the UI imports nothing from the
  drops' overlay modules and they never reach the boot bundle. A card without a `signature` or a formation role (every
  live card) has no chips.
- `src/ui/components/KeywordChip.tsx`, `keywordChip.css`: the family's glyph (`src/core/keywordGlyphs.ts`, SIG-VIEW's)
  on a charcoal disc with the class badge's ink rim and highlight and a bone ring, the family's name and a small "i",
  on the frame's neutral slate (a keyword has no colour meaning; rule 23 rules out the indigo of the first cut); the
  "Forms: Shield Wall · Phalanx" chip with a two-shield mark. Each is a button (28 px, a 48 px target) that opens its one-line
  rule in a popover with an arrow (ui-plan 3.6), closed by a tap anywhere, Escape or a scroll; pressed on pointerdown;
  Reduce motion fades the popover instead of popping it. In tips that take no input they are plain labels.
- **Card detail:** the chips lead the details column (see task 3).
- **Card Album:** each troop's keyword (badge and name) under its class word; a Keyword section in the Filters sheet
  (the families of the content in card order, with "All keywords"); the filter count includes it; the card tip (hover,
  long-press) shows the chips beside the class chip. Live content: no keyword line and no Keyword section.
- **The tray's long-press tip** (`src/ui/hud/Tray.tsx`, approved diff, `docs/requests/sig-ui-tray-keyword-chip.md`):
  the chips as still labels under the class line, wrapping inside the 232 px tip.
- Tests: `src/ui/components/test/keywordChip.test.tsx`, `src/ui/screens/cardDetail/test/signatures.test.tsx` (the album
  part), `src/ui/hud/test/trayKeywords.test.tsx` (the live tip has no `hud-info-kw`; the drop-1 tip shows the chips).

## Task 3: the card detail

At 844 px the header's subtitle (class, age and rarity beside the title and the wallet) has no room for two more chips
without clipping, so the signature block leads the details column, directly under the header's class chip:

1. the keyword chip and the "Forms: ..." chip;
2. the one-line card text (`descKey`, which drop-1 content points at `card.<id>.sig.desc`), in the body text colour;
3. "Strong:" (green, ▲ bar) and "Weak:" (red, ▼ bar) with the card's `strong` and `weak` lines;

then the matrix's Strong vs / Weak vs rows as before. The lower description is left out for such a card (the text shows
once). Live cards keep today's column exactly.

## Task 4: the Info preview's signature beat

`ShowcaseMove` gains `signature` (the pre-approved contract line, in the same commit as its uses). A troop with a beat
plays it right after the idle (walk, idle, **signature**, attacks, specials, hit, KO); a tap on the caption reaches it
too. `src/render/showcase/signature.ts` scripts the beats from the card's own fields (no card ids):

| Family | The beat (A18.17.9) |
|---|---|
| Momentum | the hero comes again from the left, builds its run-up at its march pace, charges (`charged`: the burst, the trail, the pip, the charge pose or lean; half again as fast), the charge swing (`attackStarted.charge`), double blow and a knockback that slides the dummy back; a second charger beside it forms the **Wedge** while they charge |
| Cover | the dummy steps off; a friendly dummy stands behind the shield; three straight shots of the age's marksman glance off the shield (`glanced` with the hit in one batch: no body spark), the cover arc over the dummy behind it; then the **Shield Wall** with a second shield |
| Hardened | three small hits clink off (the clink and its tink, no flinch), then it answers with a blow |
| Shatter | the age's shield troop marches in with its shield up; one blow shatters it (shards in its material) |
| Shove | three swings at its real rhythm; the third (`attackStarted.shove`) shoves: dust, and the dummy slides back |
| Aimed Shot | the long aim (the sight line, the reticle, the aim tone), then the shot |
| Raider | a shooter stands where the dummy stood and the dummy waits further on; the raider runs past the shooter (`raidPast`: the duck-and-weave and the trail) and the melee dummy stops it |
| War Cry | two allies take their places; the cry (`abilityUsed`) with its boons in one batch: the ring, the horn, tune or fanfare, and the allies flash |
| Testudo | shots come in; the Legion locks (the ripple from the front), closed (`formed` testudo: the shell's glyph and band); the shots glance off the shell (some stick); the dummy walks up and the shell opens at contact; the legionaries strike |
| A formation role alone | the Phalanx (a shield before a Spear Hunter, or a spear behind a Bonker), the Pack (three beasts): `formed`, the set poses, the band and the glyph, held, then `unformed` |

- **Everything is VIEW's and ART's own.** The beats emit the battle's event shapes and run through the battle's event
  mapper; for content with signatures the stage hosts the battle's `SignatureOverlay` over the mapper's signature state
  (the trail, the sight line, the reticle, the poses, the pips, the bands and glyphs, the raider's weave, the shell's
  roles and gather), with the clips' fallbacks. A knockback (`unitKnock`) slides the unit on the stage.
- **The caption** names each part: the keyword ("Momentum") with its badge, then the formation ("Forms: Wedge"); the
  stage counts the parts in `ShowcaseState.index`/`of`, the UI labels them from the content with the same rule, and a
  test checks both agree for every drop-1 card.
- **The framing** eases out over 450 ms to the span a beat needs (a run-up, a knockback, the raider's dummy further on)
  and back after it; Reduce motion re-frames without a zoom.
- **Reduce motion shows the pose and the chip only:** the charge pip and lean, the shield stance, the aim's line and
  reticle without the shot, the formation's band and glyph with its partners faded in place, the closed shell; no run,
  shot, knockback or zoom.
- Live content: no plan gets a signature, the stage builds no overlay or layer, and every move plays as before.
- Tests: `src/render/showcase/test/signature.test.ts` (no live card has the move; each family's events; Reduce motion;
  the parts agree with the UI's; the stage plays each beat to its end and leaves nothing behind).

## Task 5: the captions

`SignatureCaptions` (`src/tutorial/hints.ts`) fires one line the first time a player meets a family on the lane, either
side: `hint.sig.momentum` ("Charge! Its next hit deals double. Spears stop it."), `hint.sig.cover` ("Shields stop
straight shots. Arcs and melee get through."), `hint.sig.raider` ("Raiders run past shooters. Block them with melee."),
`hint.sig.aimedShot` ("Aimed shot! Shove or stun the shooter to spoil it.") and `hint.sig.testudo` ("Tortoise! Arrows
glance off; melee breaks it."). Triggers: `charged` on; `glanced` (cover, Shield Wall) or `formed` Shield Wall;
`raidPast`; an `attackStarted` of a card with an aimed attack; `testudo` closing or closed (or a testudo glance).

- The A8 limits: one at a time, 5 s on screen, after any scripted beat or adaptive hint (a caption gives way); one met
  while another prompt shows waits up to 15 s. Each shows once per profile: its count persists in
  `SaveDoc.tutorial.hintsShown` under `sig.<family>`, merged with the director's at the end of the battle.
- Wiring (`src/app/battle.ts`, `controller.ts`, `ui/BattleScreen.tsx`): the battle's prompt bubble shows it in every
  match (the adaptive hints run only in matches 2-5); a tap on the bubble dismisses it; the event log records it.
- Only drop-1 content can fire one: live content emits none of these events and has no aimed attack.
- Tests: `src/tutorial/test/sigCaptions.test.ts`.

## Checks (each through `S/bin/heavy.sh SIGU`)

- **Before the merge** (064c11c): vitest on 22 files, 235 passed and 1 skipped (the new tests, the app's boot,
  controller and battle screen, the showcase, the hints and the director, the integrity tests for strings, layers,
  hard-coded strings and motion); tsc clean on both configs.
- **After the merge** (429eb71 and the chip fixes): eslint clean on the 30 source files this track changed; vitest on
  41 files, 575 passed and 1 skipped (the 22 again, the album, army, interactions and release screens, real meta, the
  i18n and copy-review tests, the tutorial scripts, the modes and replays, the narration, the services, the HUD model,
  the diorama and VIEW's signature staging); tsc clean on both configs.
- **Live content unchanged** (tests): no chip, Forms chip, keyword line, Keyword filter or tray-tip row; the card
  detail renders the live column exactly as before; no showcase plan gets a signature move and the stage builds no
  overlay; no caption fires.

## Evidence

Screenshots (844 × 390 and 1280 × 720, DPR 1) in `S/sig-ui/shots/` (see the final summary for the boards).

## Decisions inside the rules

See `docs/decisions.md`, "Signatures drop 1 (SIG-UI)".
