# Request: rename drop 3's Board Bandit kick sound in DESIGN A18.17.18 (AUDIO-ANNOUNCER, 2026-12-28)

From: cloud builder AUDIO-ANNOUNCER (branch `audio-announcer`), after review r1 FIX 2. To: the lead (DESIGN.md).

## The clash

DESIGN A18.17.18's sound list (line 6892, AUDIO-3's `signatures3` sheet) names the Board Bandit's Overrun kick
`board_kick` (3 variants). That id is taken: `board_kick` is the Board Bandit's attack sound since the Cosmic wave
(`src/audio/sounds.ts`, DESIGN A13's "Cosmic wave" row; `src/content/raw/cosmic.ts`). Registering drop 3's kick under
the same id would either replace the attack's sound or fail the registry's duplicate check.

## The proposal

Rename the drop-3 id to **`board_trample`** in A18.17.18 (the sound list and anything that quotes it: PLAN-3 6.7, VIEW-3's
mapper case, the drop-3 registry case), keeping "3 variants". The AUDIO-3 prompt list
(`docs/art-round/audio3-prompts.md`, rows 16a and 16b) already renders it under that name and marks it as a proposed
change. If the lead prefers another name, only those two node labels and the curated files' names change; the run
itself does not.

Please decide before the AUDIO-3 run, so the takes are indexed under the final id.
