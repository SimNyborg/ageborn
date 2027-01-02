# Request (PATHS-ART): the rank-up sound cue

From PATHS-ART (item 12 P3) to the owners of `src/render/eventMapper.ts` (signature-polish) and `src/audio/**`.
Behind `LIVE_UPGRADE_PATHS` (off): the `turretRanked` event exists only on content with paths.

- `src/render/eventMapper.ts` about line 1439 ("no event cue yet"): play `turret_rank` on `turretRanked` for ranks I
  and II and `turret_branch` at rank III (the event's branch picks the Heavy Shot or Tar Shot take), falling back to
  `turret_upgrade` until those ids exist. The visual is drawn from state by `CouncilMarksSync` (critic's conflict 4);
  the cue only adds sound, at the event's tick.
- `src/audio/**`: register the takes once rendered from `docs/art-round/paths-sounds.md`.
