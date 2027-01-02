# PATHS-ART: prompt brief for the turret path sounds (prepared, not run)

Prepared by PATHS-ART on 2027-01-01 for item 12 P3 (`docs/design-history/item12-upgrade-paths.md` A.8: "the
`turret_branch` stinger ... maps to the existing `turret_upgrade`-style sounds ... otherwise silent"). **Nothing here
has been run.** The orchestrator renders it in the "Ageborn audio" flow with the settings and rules of
`docs/art-round/audio3-prompts.md` (Sound Effects v3, prompt influence 0.7, loop off, 4 takes, `estimate_only` first,
never a repeated call); installing the takes (`src/audio/**`, the audio map and the `turretRanked` cue in
`src/render/eventMapper.ts`) is a follow-up for their owners (`docs/requests/paths-art-sound-cue.md`).

## What the sounds sit on

The art plays the rank-up from state (`src/visuals/councilMarks.ts`): the turret squashes for 100 ms, a band of the
age's metal (or lashing, in the Stone Age) drops onto its foot and the turret springs back over 200 ms, the new pip
pops and dust kicks out. At rank III the branch's part pops up beside the foot: a stack of heavy shot (Heavy Shot) or a
tar vessel (Tar Shot). The sound lands on the drop at 100 ms. Both play a few times a match at most, so they may be a
little richer than a hit, but they sit under the hits (level -25 LUFS, loudest 200 ms), in the 300 Hz-5 kHz band.

## The nodes

| # | id | length | prompt |
|---|---|---|---|
| 1 | `turret_rank` | 0.7 s | A heavy iron hoop hammered down onto a wooden post: one dull clank with a short metallic ring and a puff of grit, close and dry, no reverb. |
| 2 | `turret_rank` (variant) | 0.7 s | A thick rope lashing cinched tight around a log, then a wooden knock as it seats; close, dry, short creak and thud. |
| 3 | `turret_branch` (Heavy Shot) | 1.0 s | Three big iron cannonballs dropped into a wooden rack one after another, heavy rolling clunks settling, close and dry, no music. |
| 4 | `turret_branch` (Tar Shot) | 1.0 s | A clay pot of hot tar set down on stone with a thick liquid slosh and a soft hiss of smoke, close and dry, no music. |

Node 2 is the Stone Age's take of the rank sound (lashing, not metal); the curator keeps one take of each and the
audio map chooses by the turret's age (Stone: 2, every other age: 1). If one sound for every age is preferred, node 1
alone covers it.
