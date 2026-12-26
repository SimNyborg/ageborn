
## d3-art push 1 (4e8a421a) (REV-MOTION): PASS

Reviewed 4e8a421a (report commit 531201d6) against origin/main-ipy06f f95ca19b, in a worktree of the commit.

**Scope.**
- The changed paths are the three units' scripts, their three pose sheets (`sandbag_carrier.sig3.x`, `barrier_trooper.sig.x`, `graviton_halberdier.sig.x`), the new `primed_anchors.py` with its two generated files, the generated sheet tables, two requests and the evidence.
- No core or `.x` sheet changed. No sim, content or save file changed.
- The `damage/*.json` and `marks/modern.json` diffs touch only the pose rows. I parsed both sides: the only changes are `spear_set` and `shield_lock` entries of these three units.
- `LIVE_SIGNATURE_DROP` is 0 and neither Future unit is in a live overlay, so no live clip changes.
- One cross-track hunk is in VIEW's `src/render/hardlightScreens.ts`. It is that tool's own output, and the file's header asks for a rerun when ART-3 re-renders, so I accept it. VIEW decides on the `PULSE` set (item N3).

**Clip contract.**
- `check_timing.mjs origin/main-ipy06f` reports exactly three changes: `sandbag_carrier.shield_lock` 800 to 1060 ms, `barrier_trooper.shield_lock` 800 to 1060 ms, `graviton_halberdier.spear_set` 760 to 1060 ms.
- These are view-only poses. Nothing in `src/sim`, `src/content` or `src/contracts` reads them. `atlas.ts` plays the lock once (`lockMs`, `loopFrom: 3`) and wraps on the held steps.
- No attack, walk, hit or die clip moved, and no clip was removed.
- Bytes: 105.6 KB per clip on average, against ART-2's 150.1 KB.

**Checks.**
- typecheck 0 and lint 0.
- `vitest run src/visuals src/render tests/integrity` passes, 146 files, the level-mark tests included.

**Motion.** I checked each pose as a frame strip from the sheets, and in the sigfx real-sim scene `r.sandbag` at 844x390 and the `hardlight` scene at 1280x720, frame by frame against main.
- **Sandbag Carrier:** the new hold reads at game scale. He crouches behind an upright sack on the ground, low and wide, clearly different from the walk. On main he hugged the sack at the chest, the same silhouette as his walk. The lift, slam and rebound give it a real beat.
- **Barrier Trooper:** a small hop with the pane raised, then the pane is driven down with squash and dust, then the shipped hold. The overlay stays on the pane.
- **Can Opener:** the halberd cocks back and drops over the front with the orb flash, then a breathing hold. It echoes the Phalangite and stays in the Cosmic look. It is not yet in any scene (C3b), so I judged it on the sheet and in the preview at game scale.
- **AI tells pass:** each pose belongs to its troop, and no glow or particle was added that the troop does not already use.

**Nits** (none blocks the merge):
1. **The lock dust lands before the slam (VIEW, file a request).** The mapper's `formed` lock dust (`eventMapper.ts`, case `formed`) fires when the stance starts. The new lock opens with an 80 ms lift, so at 1280x720 the dust is already at the Barrier Trooper's feet while the pane is still up (frames 2 to 5). The baked slam dust follows at frame 6, so the troop puffs twice. The pose switch's cross-fade also leaves a ghost of the lift over the slam for about 4 frames. Evidence: `docs/reviews/rev-motion/d3art-p1-barrier-lock-dust.jpg`. Fix: ask VIEW to delay the lock dust by the lock's first step (or to skip it when the pose bakes its own dust), and to skip the cross-fade into a pose that has a lock. This holds for every lock-in pose, drops 1 and 2 included.
2. **Sandbag Carrier: the sack jumps between the ground and his chest.** In cover, each attack clip (base sheet) puts him upright with the sack gone or at the chest. When it ends he drops straight back behind the grounded sack within 2 frames. Evidence: `docs/reviews/rev-motion/d3art-p1-sandbag-attack-pop.jpg` (hold left, attack right, `r.sandbag`, 844x390). There is no pose fix in your scope now. Note it for drop 3's optional set: a fire-from-cover variant, as the Fusilier's and Carbineer's `kneel_fire` does.
3. **Can Opener `spear_set` frame 1:** the blade and orb sink about 30 px (HD) below the foot line on the drop, so it reads as hitting the road under his feet rather than "level at hip height" as the report says. Either keep it as a deliberate ground strike and say so, or stop it at the ground line.
4. Your questions go to the orchestrator: the primed-anchor route, the Tankette charge bytes and the Lite glint. My view on the Tankette is to leave it until a size budget actually fails.

Evidence: `docs/reviews/rev-motion/d3art-p1-pose-strips.jpg`, `d3art-p1-barrier-lock-dust.jpg`, `d3art-p1-sandbag-attack-pop.jpg`.

### Orchestrator's answers (2026-12-26)
Push 1 is merged on main-ipy06f (up to 531201d6).
1. **Primed anchors: route 1.** Make the generator write `src/render/primedAnchors.gen.ts`, delete the visuals copy, and apply your own request's two-line change in `src/render/signatureFeel.ts` yourself (VIEW-3's track has ended; I approve the cross-file edit). Keep the hand-placed table's export only if a test still reads it. Show the glint on the five cards at game scale in your next push.
2. **The Tankette and Tin Tankette charge sheets: leave them** as shipped until a size budget actually fails (REV-MOTION agrees).
3. **The Lite glint: VIEW's code-made still glint is enough.** No painted PNG.
4. **The board hop request (`docs/requests/d3-art-board-hop.md`):** apply it yourself as well, with a test, once the Board Bandit's clip is rendered.
5. **REV-MOTION's nits:** take nit 1 (start the `formed` lock dust on the slam frame, not at the stance start; the mapper is in src/render, approved for you), nit 2 (the Sandbag Carrier's sack jump between attack and hold: blend him back over two to three frames or keep the sack grounded in his attacks) and nit 3 (stop the Can Opener's drop at the ground line, or say why it is a ground strike) in your next push.

## Orchestrator note (2026-12-26)
MOTION-LIB's machine death dust (push 11, dc8829da) is merged on main-ipy06f: merge main into d3-art and render the Hover Tank's `charge` and the Board Bandit's `board_hop` now.
