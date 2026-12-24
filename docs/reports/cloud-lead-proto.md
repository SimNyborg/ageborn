# Cloud builder LEAD-PROTO: queue item 28 prototype ("Lead a troop")

Branch `lead-proto`, from `main-ipy06f` at `ac61a6f7`. Design: `docs/design-history/item28-unit-control.md` (sections 6 and 7, the P0 go/no-go in 6.17). Owner answers of 2026-12-24: option A ("Lead"), every ground troop, only Strike adds damage, unlocked from the start (not in the first tutorial battle; one short hint in the next battle).

Status: in progress. This file is updated with each push.

## Phase 1: sim (done)

- Contracts: commands `lead`, `leadMove`, `leadStrike`, `leadEnd`; `MatchConfig.lead?: LeadTuning` and `ReplayDoc.lead?`; events `leadStarted`, `leadEnded`, `leadMoved`, `strikeArmed`, `struck` and `attackStarted.strike`; `Observation.me.lead` and `foe.lead` (present only in matches that allow leading); `FrontCandidate.led`.
- Sim: `src/sim/lead.ts` and `src/sim/leadRules.ts`, with small hooks in movement, combat, damage, impacts, projectiles, formations, testudo, powers, forts, observe, hash and replay.
- The switch: with `MatchConfig.lead` absent every lead command is rejected (`leadLocked`), no lead state exists and the hash is untouched. Proven by the golden and replay suites (unchanged) and by a test that a match with the tuning but no lead command hashes exactly like one without. `SIM_VERSION` stays 10.0.0.
- Tests: `src/sim/test/lead.test.ts` (17 tests).

## Phase 2: AI (done)

- `src/ai/lead.ts`: a lead driver beside the brain, per 6.8. It reads the same delayed observation, waits the snapshot delay plus a seeded reaction before each command, holds every direction at least 300 ms plus a seeded 0-150 ms, and draws on its own budget (`leadActionsPer10s`), so macro never starves. While it leads, the macro decision interval is x1.25.
- Tier rows as in 6.8 (react 400/300/220/150/100 ms, step 500/400/300/300/250 ms, 2/4/6/8/10 actions per 10 s). Plays: a first try at tiers 0-II; Strike and Save at III-IV; Lead the push and Dodge from V; Strike is timed from V.
- The driver has its own seeded RNG stream (`botSeed(seed, streams, 'lead')`), so turning it on does not shift the brain's draws.
- It runs only when the observation carries `me.lead`, which exists only when `MatchConfig.lead` is set. With the switch off the bots send nothing new (tested: same hash as before).
- Tests: `src/ai/test/lead.test.ts` (6 tests): no lead command with the switch off; the tier table; tiers 2, 4, 7 and 10 lead with legal commands, inside the budget and the 300 ms holds.



1. **Tuning travels in the match config, not in compiled content.** `LEAD_TUNING` lives in `src/content/lead.ts` (content is data), and the app and tools copy it into `MatchConfig.lead`. Adding `economy.lead` to the compiled content would change the live content hash, so every replay players have saved would read "Recorded on an older build" even with the switch off. The replay records the tuning, so a lead match replays exactly.
2. **No `leadFocus` in the prototype.** It is item 1 on the design's own cut list (8.3), and the go/no-go does not measure it.
3. **No `SIM_VERSION` bump.** The brief keeps it fixed. With the switch off nothing changes; the design's minor bump belongs to the real build (P1).
4. **No save version change.** The replay schema now also accepts the four lead commands and the optional `lead` field. That is additive validation, so the current save version stays.
5. **The ring is kept in bp-ticks** (ticks × 10,000), so the half-speed refill is exact integer maths with no remainder field.
6. **A strike on a wedge's charge** strikes the primary only; the wedge's second hit does not get the strike.
7. **Bot plays cut from the prototype:** Spoil an aim and Snipe (VII+) need `aimingAt` and `leadFocus`, which the prototype does not have; "answering a leader" and the generals' styles wait for P1. The go/no-go does not measure them.
