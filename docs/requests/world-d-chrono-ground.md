# Request from Track WORLD-D (job 3): the Chrono Rift ground's painted fallback and its lane sparkles

REVIEW job 7's nit, on the orchestrator's job 3 list, asked for the "Cosmic lane's hex-and-zigzag deck strip and its
crystal tufts" to be replaced with something from the basalt moon's own fiction. That strip is not part of the Cosmic
scenes. It is the ground of the Chrono Rift arena (arena 8, 3,400 trophies). The capture page puts the Cosmic age on
it (`DIORAMA_GROUND`), and so do the showcase dioramas. In a real match it is the ground of arena 8 for every age.

WORLD-D job 3 re-rendered the pre-rendered ground, `public/art/ground/chrono_rift.webp`, built by
`art/blender/world/scenes/grounds.py` (`decor_chrono_rift`, `basalt_chips`). The glowing zigzag rifts and the lilac
crystal clusters are gone. In their place are dark fissures, stubs of the scene's basalt columns, two toppled columns
and shallow craters, and the verges carry basalt chips instead of grass tufts. The seven other grounds re-render byte
for byte. The diff and the proof are in WORLD-D's scratch, `diffs/j3_grounds.{diff,proof.txt}`.

Two code paths in `src/visuals/backdrops/ground.ts`, which is not WORLD-D's (WP4 visuals code), still draw the old look:

1. **`paintGround`, case `chrono_rift`**, the painted fallback drawn until the webp loads or when it fails. It draws a
   pale lilac zigzag stroke every 150 lu and a lilac triangle beside each.
   - Proposed: two or three dark fissure strokes (`#2A2636` at about 0.9 alpha, 3-4 px wide, a few jittered segments,
     not a regular zigzag) and no triangles.
   - Simpler: no detail at all, like `frostfang`'s plain fill. The fallback is seen only briefly.
2. **`groundAmbient`, case `chrono_rift`**, which emits `fx.p.xp`, the four-point sparkle, tinted `#C9B8F0` across the
   lane (rate 5, alpha 0.8). On the basalt moon this reads as decorative glitter, finding T-R5.
   - Proposed: remove it.
   - Or, if the arena should keep some ambient life: slow, pale grey dust motes at low alpha (about 0.35) that drift
     and do not twinkle. The Cosmic scene's own ambient is the cryo-geysers' vapour.

No test pins either detail as far as WORLD-D can see. `manifest.test.ts` and `provider.test.ts` name the arena, not its
paint. Neither change touches the sim, the timing or the layout.

## Resolution (2026-12-22)

The orchestrator approved the request and granted WORLD-D this one change to `src/visuals/backdrops/ground.ts`:

1. **`paintGround`, case `chrono_rift`.** The fallback is now the shared fill only: the lane floor, the lip and the
   front soil's gradient, with no strokes and no triangles. The request called frostfang's case a plain fill, but
   frostfang draws ice strokes, so this fallback is plainer than frostfang's.
2. **`groundAmbient`, case `chrono_rift`.** The arena now has no ambient. The lilac sparkles are gone, with nothing in
   their place, because the scenes carry their own ambient life.

No test pins either change: `manifest.test.ts` and `provider.test.ts` name the arena only. After the change:
- 68 test files pass (`tests/integrity`, `src/visuals/test`, the Customize screen test and `src/i18n`);
- typecheck is green;
- lint is green.

The evidence is in WORLD-D's scratch:
- `boards/j3c/ground_sparkles_phone.png`, the Cosmic classic's lane at three stages: live, job 3 and now;
- `cap_gt/`, the capture after the change.
