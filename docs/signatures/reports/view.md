# Track SIG-VIEW report: the tells, effects and view hooks of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/view-1.md`. Worktree `S/wt-sig-view` (branch `sig-view`), ports 8197-8199, lock tag SIGV,
scratch and evidence `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (keep current)

- **Task 1, the effects:** first pass written and unit-tested (`src/visuals/effects/signatureRecipes.ts`, registered
  in `recipes.ts`; test `src/render/test/signaturesFx.test.ts`). Not yet judged on screen (the quiet lock was held by
  RUNTIME when the first pass landed).
- **Task 2, the mapper and feel:** next.
- **Tasks 3-5:** not started.
- **Waiting on:** the orchestrator's approval of two small shared-file diffs (below); SIM M1 for real events; AUDIO's
  sound ids (stand-ins until then); CONTENT C1 for `contentFor({ signatures: 1 })`.

## Design of the view side

- **One-shot tells** go through the feel config (`sig.*` rules) and the event mapper, like every A12 event.
- **Persistent tells** (the charge trail and icon, the aim line and icon, formation bands and glyphs, the testudo's
  shell, the raider's weave) are state: the mapper keeps a small per-match tracker (`render/signatureFeel.ts`) fed by
  the drop-1 events, and the battle view draws from it every frame.
- **Gating (the release switch, A18.17.13):** every new tell acts only on drop-1 events (`charged`, `formed`,
  `unformed`, `glanced`, `raidPast`, `plundered`, `testudo`) or on content fields only the drop-1 overlay carries
  (`attackStarted.charge` / `.shove`, `AttackDef.aim` / `.shatter`, the `hardened` ability, `signature.family`,
  `periodicShieldAura.statuses`). Live content maps exactly as before (unit-tested).
- **Glyphs and icons** are visuals parts (white on a team disc like `icon.role.*`), drawn on the lane through two
  loop effects (`fx.formation_glyph`, `fx.state_icon`) the battle view places at a constant screen size; the same
  shapes are the manifest's `icon.formation.<glyph>`, `icon.state.*` and `icon.raid` for the gallery and the UI.

## Effects (task 1)

| Id | Look | Lite | Reduce motion |
|---|---|---|---|
| `fx.momentum_trail` | dust kicked from the feet that stays on the ground, speed lines off the back, a clod now and then | speed lines only | none (pose and icon tell it) |
| `fx.charge_hit` | impact star, burst lines, two rings, dust and pebbles along the blow | star, lines, ring, half the dust | slower, no pebbles |
| `fx.cover_glance` | lit shield face, a tick, the shot flipping back up toward the shooter; sparks (bronze, steel) or chips | no sparks or chips | slower flip, no spin |
| `fx.cover_arc` | a faint team dome sweeping from the shield top back over the covered troops | core line only | no sweep |
| `fx.hardened_clink` | a small grey tink and ring, a few slow sparks or a hide tuft (replaces the contact spark of small hits) | tink and ring | slower |
| `fx.shatter` | crack star, shield shards along the blow; with `pop` a bubble bursting into pale shards | half the shards | little spin |
| `fx.aim_line` | the target's reticle closing in over the aim (the line itself is the view's) | same | no turn |
| `fx.shove_dust` | dust skating along the push, two furrows growing along the slide | furrows, half the dust | no clods |
| `fx.war_cry_ring` | a shout at the head, a ground ring out to the radius, motes by variant (shield pips, chevrons, sparks) | rings and shout | slower |
| `fx.raider_trail` | speed streaks and dust kicks for the duck-and-weave | streaks | none |
| `fx.plunder_coins` | coins leaping out of the base with a glint | same | same |
| `fx.formation_band` | a faint team band the view stretches under the members | same | fade-in |
| `fx.shield_glance` | the Legion's glance (bronze, larger); `stick` keeps the arrow in the shield | as cover | as cover |
| `fx.tortoise_lock` | a clack along the shield tops and the slam's dust, rippled by `delayMs` | clack and ring | slower |
| `fx.formation_glyph`, `fx.state_icon` | white glyph on a team disc, popping in; `out: 1` exits | same | fade |

## Requests and coordination

1. **`src/visuals/library.ts` (2 lines, additive):** import `SIGNATURE_ICON_PUPPETS` and add it to `ALL`, so the
   manifest's `icon.*` entries resolve (`manifest.test.ts`: every procedural entry points at a puppet).
2. **`src/visuals/adapters/atlas.ts` (pose loops):** the pose clips ART installs (`charge`, `shield_lock`,
   `spear_set`, `pike_set`, `aim`) are 2-8 frame loops in the extras sheets, but `play()` forces every clip outside
   idle, walk, victory and stun to play once. Exact diff to follow; until then the view uses the brief's fallbacks.
3. **Sounds:** none of PLAN section 6's sound ids exists yet; the feel rules use existing stand-ins and switch to the
   real ids as AUDIO lands them (the integrity test requires every feel sound to resolve).

## Evidence

(Boards in `S/sig-view/` once the captures run.)

## Commits

(Listed as they land.)
