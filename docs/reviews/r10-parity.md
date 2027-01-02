SHIP (bdd2fad47afca4656ec524f985e77aff0379191d)

# R10 review 1: parity and code

Candidate `origin/main-ipy06f` at bdd2fad4 against live R9 (`origin/main` at 57e3e64c). Same harness as the R8 and R9
parity reviews: real app setups (`pickOpponentAt` + `matchSetupFor`), final state hash and the FNV hash of every stamped
command, on both builds.

**Verdict: SHIP.** Every match with both seats at tier VII or below plays as in R9, command for command. The exception
is the four War Path levels the tier shift touches, on both difficulties, which is intended. At tiers VIII-X most matches
differ, as the turret rule says they should. Nothing in the `src` diff blocks. One nit.

## Matches

| Set | Both seats ≤ VII | A seat at VIII-X |
|---|---|---|
| 240 app setups (48 each of Ladder, War Path, Daily with modifiers, Skirmish over all 34 formats and Generals, Conquest; the player's seat an AI at tiers 0-10) | 144: **142 identical**; 2 differ, both shifted War Path levels (Bronze L7, Gunpowder L1) | 96: 69 differ, 27 identical |
| Every War Path level on Normal and Hard (192; the player's seat at tier V) | 170: **162 identical**; 8 differ, exactly the four shifted levels × 2 difficulties | 22: 16 differ, 6 identical |
| 102 plain live matches (all formats, mixed Generals and scripted proxies) | 62: **62 identical** | 40: 35 differ |

That makes **376 matches at tiers ≤ VII. All are identical except the shifted levels.** Live content hash `ae96420f`
on both.

**War Path levels that play differently, and why:**
- **The tier shift (as intended):**
  - Bronze L3: Moss I → 0 (Normal), II → I (Hard)
  - Bronze L7: Moss I → 0, II → I
  - Gunpowder L1: **Moss II → Pip I** (Normal), Moss III → Pip II (Hard)
  - Gunpowder L3: Kettle III → II, IV → III
- **The turret rule (the level's General at VIII or more):**
  - Normal: Cosmic L5, L8, L9, L10.
  - Hard: Modern L10; Future L5, L8, L9, s2; Cosmic L2, L3, L4, L5, L9, s1, s2.
- **At VIII or more but identical**, because the bot never reached a second turret's spare gold: Future L10 (Normal
  and Hard), Cosmic s2 (Normal), Cosmic L7, L8 and L10 (Hard).

No other level moves.

## Code

- **`BOARD_RULES_VERSION` 2 → 3.** A run names `<contentHash>.<SIM_VERSION>.b<rules>`, and the server checks it at
  start. So a run stored on R9 (`…b2`) is **refused**, not replayed. That is right: its veteran and warlord opponents
  now build one turret, so a b2 run could not replay to its result. While the leaderboard is closed (no `VITE_BOARD_URL`
  in any workflow), no player has such a run.
- **Guarded tick listeners (`session.ts`).** Each listener runs in a `try`. A throwing one is reported once with
  `console.error` and keeps being called. The sim has already stepped before the listeners run, and `finish()` runs
  after them whatever they do. So **a swallowed error cannot stop or corrupt a match**; before, one throw left the
  game loop. See the nit below.
- **Held-line detector (`heldLine.ts`).** Per tick it walks that tick's events, and every 20 ticks it walks the units
  once for the foe's front. It allocates nothing per tick and never touches the sim. The cost is negligible next to a
  sim step.
- **The turret rule** is one line in `tiers.ts` (`baseTurrets` 1 from the craft tier; the `t >= 800 ? 2` branch is
  gone). The AI pins were re-recorded for the matches with a seat at VIII or more.
- **Switches:** every switch has the same value as in R9.
- **Saves:** `src/save` is unchanged (v18 both ways).

## Nit

1. **One throw silences a whole listener.** The battle's listener (`battle.ts:218`) is one function that runs the
   director, the captions, the lead hints, the heavy-gap and held-line detectors in turn. If an early call throws, the
   later ones are skipped on every tick for the rest of the match, and only the first `console.error` says so. A broken
   tutorial beat would then also take the held-line tip with it, silently. Fix (later): record the fault in the dev
   event log as `GuardedStory` does (`log.record('listenerFault', …)`), or guard the detectors separately from the
   director.
