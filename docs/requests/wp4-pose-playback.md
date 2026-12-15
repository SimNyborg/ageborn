# WP4 request: play the signature pose clips as held loops, with a lock before the loop (from SIG-ART, 2026-12-08)

**For:** whoever owns `src/visuals/adapters/atlas.ts` in drop 1 (SIG-VIEW plays the clips, `docs/signatures/PLAN.md`
section 6). Nothing here changes live play: only drop-1 events ask for these clips.

**What the art provides.** Every items 51/52 pose clip (`pipeline.POSE_CLIPS`: `charge`, `shield_lock`, `spear_set`,
`pike_set`, `aim`, ...) is in the unit's extras sheet (`<slug>.x.json`) and, with SIG-ART's registration change, in
the unit's manifest entry (`def.clips[name]`, with its `durationMs` and `loop`). Three shapes:

| Shape | Clips | Meta |
|---|---|---|
| Held loop | W2-W4 `shield_lock`, `pike_set`, `spear_set`, `aim`, `square` | `loop: true`, no `loopFrom` |
| Lock, then a held loop | W1 `shield_lock` (Hide Shield, Shield Bearer, Hoplite), W1 `spear_set` (Spear Hunter, Phalangite) | `loop: true`, `loopFrom: 3`: steps 0-2 are a 260 ms lock (an anticipation dip, the slam with a 0.9 / 1.1 squash, a settle) played once; steps 3-6 the held loop |
| Gait loop | every `charge` | `loop: true`, `gait`, `gaitSpeedLuPerS`, `cycleMs` (play it frame-locked at the charge's real speed, as the walk) |

**What the atlas view does today** (2026-12-08, `atlas.ts`):

1. `play(clip)` forces `loop: false` for any clip outside `LOOP_CLIPS` (`idle`, `walk`, `victory`, `stun`), so a pose
   plays once and the view drops back to its base clip after one cycle.
2. A looping track wraps to step 0 (`frameAt` → `clipU`: `t mod duration`), so a `loopFrom` clip would replay its slam
   every 1.06 s.
3. `loadExtras` loads the extras sheet only for the attack variants and aimed variants the manifest lists; every
   drop-1 pose unit also has `attack_b`, so its extras sheet loads anyway and `mergeExtras` brings the poses in. Until
   it has merged, `play(pose)` finds no frames and keeps the current clip.

**Asked:**

1. Let a pose clip loop: honour `o.loop` (or the entry's `loop`) for the clips the manifest marks as poses.
2. Honour `loopFrom`: in `track()`, read `meta.loopFrom` and keep `introMs` = the authored steps before it (scaled to
   the track's duration); when the track loops, map `t` to `t < introMs ? t : introMs + ((t - introMs) mod
   (durationMs - introMs))` before `frameAt`. A clip without `loopFrom` is unchanged.
3. Optional: a gait pose (`charge`) frame-locked like the walk (`gaitSpeedLuPerS`), so the hooves stay planted at the
   charge pace (×1.5 the walk).

**Status (2026-12-15, main-ipy06f 1323434).** `src/render/signatureFeel.ts` asks the unit view for its poses
(`setPoses`, `hasPose`, duck-typed), but `atlas.ts` has neither method yet: SIG-VIEW's `atlas.ts` change (a held
stance in place of the idle, a moving pose in place of the walk, looped, the charge retimed at its own
`gaitSpeedLuPerS`) is not merged, so the atlas view plays no pose today. That change covers points 1 and 3. Point 2
stays open in it: it loops the whole clip, so a W1 `shield_lock` or `spear_set` would replay its 260 ms lock every
cycle. The four lines above (in `track()` and `frameAt`) close it. Every pose clip is now registered in its manifest
entry (`def.clips`, `pose: true` in the summary), the Legion's included.

**Checks the art keeps:** `src/visuals/test/poseClipsManifest.test.ts` (every installed pose clip is in its manifest
entry with the sheet's timing; a `loopFrom` sits inside a looping clip).

**The Legion's glance (2026-12-15).** The sheet also holds `glance_<role>` (front, side, roof: a 2 lu shudder of the
scutum alone, 60 + 70 ms, no body flinch). The orchestrator passed it to SIG-VIEW, which decides from its boards
whether the view plays it under the glance effect; nothing else depends on it.
