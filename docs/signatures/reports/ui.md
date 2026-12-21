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
- **Task 4, the Info preview:** done (0fbb076: the `signature` move, every family's beat, Reduce motion; the framing
  and the Legion's dummy fixed from the screenshots in ded0c2c).
- **Task 5, the captions:** done (064c11c: five first-seen captions, wired in the battle).
- **Merged:** main-ipy06f b6f4d52 (429eb71), then 98481c4 (a fast-forward: the orchestrator had merged up to 674ec20).
- **Screenshots:** done and judged (four batches, see Evidence).
- **The orchestrator's three approvals (c235c08, on 98481c4):** the tray tip's keywords inline on its class line
  (`KeywordInline` in `Tray.tsx`), the HUD guard (`hud.css`: a tray tip never leaves the screen) and the balanced
  prompt bubble (`app.css`, `docs/requests/sig-ui-bubble-balance.md`). Nothing is open.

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

Two batches through `S/bin/capture.sh SIGU` on the dev server with `?dev=1&sig=1` (Chromium, DPR 1; a batch pauses its
next page load while another track holds quiet or e2e). Batch 1 (11:59-12:24) covered the tray tips, the captions, the
album, the card details and the first beats; batch 2 (12:24-12:30) took the tray tips at every supported size with
their boxes, the card tip and every beat again after the framing fix. No page error or console error in either.
Shots in `S/sig-ui/shots/`, frame boards in `S/sig-ui/boards/`.

| What | Files (`S/sig-ui/`) | Judged against `docs/ui-principles-short.md` |
|---|---|---|
| Card detail, 6 cards | `shots/detail_<card>_{phone,desktop}.png` (tuskback, hide_shield, belly_bowman, torch_runner, spear_hunter, war_elephant); `boards/details_phone.png` | The chips, the card text and "Strong:"/"Weak:" fit the details column at 844 × 390 above the class rows; the text is 12-13 px with the column's contrast; a card's facts sit on the card (rule 6). |
| The rule popover | `shots/detail_{tuskback,hide_shield}_{rule,formsrule}_{phone,desktop}.png`; `boards/detail_rules_phone.png` | Anchored under its chip with an arrow, the open chip lit, one tap away (rules 8 and 12). |
| Card Album and the Keyword filter | `shots/album_{phone,desktop}.png`, `album_filters_*`, `album_filters_raider_*`, `album_raider_*`; `boards/album_phone.png`, `boards/album_filters_desktop.png` | Each troop's keyword is an 11 px bold tag under its class; the filter is one more section of the Filters sheet with "All keywords" and counts in "Filters · 1". Raider shows Torch Runner, Thracian Raider and Brigand. |
| Card tip (hover) | `shots/album_tip_desktop.png`; `boards/album_tip2_desktop.png` | "Infantry" and "Cover" share a line, "Forms: Shield Wall · Phalanx" below (after ded0c2c). |
| Tray long-press tip | `shots/tray_tip_{hide_shield,tuskback,torch_runner}_{phone,short,small,desktop}.png` (phone 844 × 390, short 844 × 340, small 800 × 360) | Fits at 844 × 390 (the 232 px wrap: "Forms: Shield Wall · Phalanx" on one line). Box tops: Hide Shield 30 / 2 / **-20** / 323 px (844 × 390, 800 × 360, 844 × 340, 1280 × 720); Tuskback and Torch Runner 60 / 32 / 10 / 353. **Open:** at 844 × 340 a two-row card's tip leaves the screen by 20 px (rule 5); the fix needs the orchestrator's OK (Tray.tsx, or a HUD guard). |
| Captions | `shots/caption_cover_{phone,desktop}.png` (fired by the sim in a real battle), `shots/caption_{momentum,raider,aimedShot,testudo}_staged_{phone,desktop}.png`, `shots/caption_raider_reduce_{phone,desktop}.png`; `boards/captions_phone.png` | The battle's prompt bubble, one at a time; under Reduce motion it appears without the pop or the bob (the bubble's own rule). The Aimed Shot (Bronze on) and the testudo (the Legion is unreleased) cannot meet a Stone battle, and Momentum did not come up in the 110 s run, so they are staged in the same bubble; their triggers are the unit tests'. At 844 × 390 the brief's lines end on a lone word ("melee breaks / it."): `docs/requests/sig-ui-bubble-balance.md`. |
| Info preview beats | `shots/beat_<card>_{phone,desktop}/NN.png`; `boards/beat2_<card>_{phone,desktop}.png`, `boards/beat2_formations_phone.png`, `boards/desktop_beats_pick.png` | Every family: Momentum with the Wedge (tuskback), Cover and the Shield Wall (hide_shield), Hardened (woolly_rhino), Shatter (boulder_hurler), Shove and the Phalanx (bonker), Aimed Shot (belly_bowman), Raider (torch_runner), War Cry (elk_chieftain), the testudo (legion, opened through the router: unreleased), the Phalanx and the Pack alone (spear_hunter, hunting_wolves). |
| Reduce motion | `shots/beat_<card>_{phone,desktop}_reduce/`; `boards/reduce_phone_all.png`, `boards/beat2_*_reduce.png` | The pose and the chip only: the charge pips and pose in place, the partner fading in, the raid pip, the shell closing in place; no run, shot, knockback or zoom (rule 22). |

**The three approved changes (c235c08), before and after on main-ipy06f 98481c4** (batch 4, 20:14-20:18: before on
98481c4 as merged, after on c235c08; so POLISH's new fonts are on both sides). Shots in `S/sig-ui/shots4/`
(`*_before.png`, `*_after.png`), boards `S/sig-ui/boards/b4_*.png`. Tip boxes are top / height in px:

| Tip | 844 × 390 | 844 × 340 | 800 × 360 | 1280 × 720 |
|---|---|---|---|---|
| Hide Shield, drop 1, before (two chip rows) | | **-4 / 247** (title cut) | | |
| Hide Shield, after (inline) | 80 / 213 | 30 / 213 | 52 / 213 | 373 / 213 |
| Tuskback, after | 82 / 211 | 32 / 211 | 54 / 211 | 375 / 211 |
| Torch Runner, after | 82 / 211 | 32 / 211 | 54 / 211 | 375 / 211 |
| Tuskback, live, before = after | 108 / 185 | 58 / 185 | | |
| Sky Fortress, live (216 characters), before = after | | 35 / 208 | | |
| Star Leviathan, live (209), before = after | | 26 / 217 | | |
| Elk Chieftain, live (Stone's longest, 184), before = after | | 26 / 217 | | |

- **Inline keywords** (`tray_tip_*_after.png`, `boards/b4_tray_hide.png`): "INFANTRY [Cover]" with "Forms: Shield
  Wall · Phalanx" under it; every drop-1 tip is on screen at the four sizes. (Tuskback's 844 × 390 and 844 × 340
  images were overwritten by the live Tuskback run of the same names; their boxes above are from the log, and the
  same layout is in `shots3/tray_tip_tuskback_{phone,short}_after.png`, before POLISH's fonts.)
- **The HUD guard** changes no live tip at the supported sizes: the two longest live descriptions (Sky Fortress and
  Star Leviathan, staged in a Stone loadout since a battle starts in Stone; a tip looks the same in any age) and
  Stone's longest fit at 844 × 340 before and after. To show it engaging, 844 × 300 (below the supported sizes):
  before, the three tips start 5-14 px above the screen; after, each starts 6 px under the top, 197 px tall, and
  scrolls by 11-20 px, a wheel reaching the end (`tray_tip_*_tiny_{before,after,scrolled_after}.png`,
  `boards/b4_guard_tiny.png`).
- **The balanced bubble** (`caption_{testudo,raider}_staged_{phone,desktop}_{before,after}.png`,
  `boards/b4_captions.png`, `boards/b4_raider.png`): "Tortoise! Arrows glance off; melee breaks / it." becomes
  "Tortoise! Arrows glance / off; melee breaks it." at 1280 × 720 (at 844 × 390 POLISH's font fits it on one line),
  and "Raiders run past shooters. Block them with / melee." becomes "Raiders run past shooters. / Block them with
  melee." at both sizes.
- Checks: before the merge (the same changes), 8 test files, 153 passed and 1 skipped; eslint and tsc clean.

**Found and fixed from the screenshots (ded0c2c):**

- The Momentum and Raider beats framed their whole run (up to 3.2 × the usual span), so the troops shrank to a third
  of their size on a phone. Each beat now widens the stage by at most about 1.3 ×: the run-up starts behind the card
  (the charger bursts out of it), the raider's scene is compact, and a knockback adds only its own reach.
- The Legion's beat had no dummy: at the capture's low frame rate the vanished dummy's fade outlasted the beat that
  brings the next one. A dummy fading out no longer blocks its replacement.
- In the card tip the chips now share the class chip's row.
- Earlier (444f43f, from rule 23): the chips were indigo; now neutral slate with a charcoal glyph disc.

## Decisions inside the rules

See `docs/decisions.md`, "Signatures drop 1 (SIG-UI)".
