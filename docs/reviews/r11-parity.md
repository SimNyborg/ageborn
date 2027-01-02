## R11 PARITY (434ab070): SHIP

Candidate `origin/main-ipy06f` at 434ab070 against R10 (bdd2fad4). Same harness as R8-R10: real app setups, the FNV
hash of every stamped command, final state hash, winner and end tick, on both builds.

**Verdict: SHIP.** No number, rule, bot or save moves. Battles, War Path levels and replays play exactly as in R10. The
tutorial's stance move is the only change that reaches a battle's config, and it is as described.

| Check | Result |
|---|---|
| 240 app setups (Ladder, War Path, Daily with modifiers, Skirmish over all formats, Generals and tiers 0-10, Conquest) | **240 of 240 identical** |
| Every War Path level on Normal and Hard (192) | **192 of 192 identical** |
| 102 plain live matches (all formats, mixed tiers, scripted proxies) | **102 of 102 identical** |
| Replays | An R10 recording (Short, seed 9) and the R7 recording from the R8 review verify identical on R11 with `replay-verify`. Content hash `ae96420f` and `SIM_VERSION` 10.1.0 are unchanged, so stored replays stay playable |
| `src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content/raw`, `src/save` | no change |
| Switches | only `FRAME_V2_DESKTOP_LIVE` false → true and `STANCE_FROM_MATCH` 1 → 2 |

**Battle 1 and battle 2's set-ups, compared field by field** (`tutorialMatch1` on a fresh save, `tutorialMatch2` on a
save with one match played; content left out):
- Battle 1: `training.stanceEnabled` goes from `[true, true]` to `[false, true]`, so the player's stance is off and
  Grogg's stays on. The script loses `m1.stance` and `m1.charge`. Nothing else differs: seed, format, trays, brain and
  timers are the same.
- Battle 2: the config is identical. The script gains `m2.stance` (at 0:30, 6 s) and `m2.charge` (the stall guard: calm
  base only, lets go after 8 s, at most once).

**The desktop camera.** `FRAME_V2_DESKTOP_LIVE` is read only under `src/render` and `src/ui`. Nothing in `src/sim`,
`src/ai`, `src/meta`, `src/core`, `src/content` or `src/tutorial` imports render or ui code. The tutorial's `viewLu`
(`foeHeavyInView`) is a constant in `scripts.ts`, not the screen's width. A Daily run's inputs are the commands, and the
identical command streams above include 48 Daily matches. The view width reaches neither the sim, the bots, nor a
recorded input.

**A save between battle 1 and battle 2 when R11 lands.** The save schema is unchanged (v18), so it loads as is. Battle 2
is set up from `matchesPlayed = 1` exactly as for a new R11 player: stance on, with the two new stance beats. The one
thing such a player notices is the stance hint once more in battle 2 (a 6 s line they already met in battle 1 on R10),
plus the stall guard at most once. That is harmless, and nothing is lost or blocked. If the owner wants it gone, skip
`m2.stance` when the save shows the stance was used, but I would not hold the release for it.

Other changes in the diff are presentation only: the Result's tips and story ledger, the layout CSS, and the battle
screen's listeners split one per detector. That split is also the fix for my R10 nit.
