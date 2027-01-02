## R8 PARITY (7f458d2e): SHIP

Candidate `origin/main-ipy06f` at 7f458d2e against R7, live on `origin/main` at af76cfbe. No rule, number or bot
decision differs for a player. Match for match, the candidate plays every setup I ran exactly as R7: same opponent, same
commands, same final state.

## What I ran

| Check | R7 af76cfbe | R8 7f458d2e |
|---|---|---|
| Live content hash | `ae96420f` | `ae96420f` |
| `SIM_VERSION` | 10.1.0 | 10.1.0 |
| Save schema (`src/save`) | | no change |
| **240 matches through the app's own setup code** (`pickOpponentAt` + `matchSetupFor`, so each seed, format, opponent General and tier, War Plan, card levels, power and fort rules and Daily modifiers are exactly what the game builds): 48 each of Ladder, War Path (levels spread over all 96), Daily (Recruit, Veteran, Warlord), Skirmish and Conquest. 34 formats, all 11 Generals, tiers 0-10, 55 with Daily modifiers. The player's seat is an AI at tiers 0-10 | | **240 of 240 identical**: the same setup (seed, format, opponent, modifiers), the same command stream (count and FNV hash of every stamped command) and the same final state hash, winner and end tick. No errors |
| **102 matches on the plain live content** (all 34 non-tutorial formats, mixed Generals, tiers and scripted proxies; the harness of the R7 review) | | **102 of 102 identical** (winner, end tick, final state hash) |
| Goldens | | `src/sim/test/golden/` unchanged; `golden.test.ts` 27 of 27 pass on R8 |
| **R7 replays played in R8:** three matches recorded with `sim-cli match --replay` on R7 (Standard seeds 3 and 17, echo V vs rook VII; Last Base Standing seed 5, warden IX vs the rush script) | | `sim-cli replay-verify` on R8: **3 of 3 identical** (hashes and result). Content hash and `SIM_VERSION` match, so Profile's Last matches keeps R7 replays playable |

## What changed below the UI, and why none of it reaches a live match

The diff in `src/sim`, `src/content`, `src/ai`, `src/core`, `src/meta` and `src/contracts` outside the tests is this:

- **Signature drops 2 and 3** (`raw/signatures/drop2.ts`, `drop3.ts`) and the counter files `counters.sig2.json`,
  `counters.sig0.json` (new), `counters.m15.sig2.json` and `counters.shogun.sig2.json`. Live plays drop 0 with no
  overlays (`LIVE_SIGNATURE_DROP = 0`), and the live `counters.json` is unchanged.
- **`src/sim/systems/overrun.ts`:** one early return for `sig2b.overrun`, which only drop-2 content has.
- **The level step:** `levelStep.ts` numbers, plus `matchmaking.ts` and `rewards.ts`. Every new path sits behind
  `DEPTH_B_LIVE`, which is still `false`. The identical Ladder opponents above confirm it.
- **The Mint** (`mint.ts`, `raw/mint`): behind `LIVE_MINT = false`. **The leaderboard** (`meta/board.ts`): not switched
  on.
- `sim/debug.ts` is a dev helper; `contracts/hud.ts` is a HUD type.

Three switches turn on in R8: `ANNOUNCER_LIVE`, `MATCH_STORY_RELEASED` and `FRAME_V2_LIVE`. All three are presentation
(the announcer's voice, the match story, the battle frame). None is read by the sim, the AI or matchmaking, so they fall
under "timing of hints, voices and looks". All other switches keep their R7 values.

## Findings

None in this dimension.

Not checked: an R7 replay opened in a browser on R8. The compatibility test the app runs (`replayCompatible`: content
hash and `SIM_VERSION`) passes by construction, and the headless verify above plays the recordings to the same result.
