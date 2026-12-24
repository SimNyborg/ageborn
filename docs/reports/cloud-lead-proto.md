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

## Phase 3: HUD, input and view (done)

**How to try it (owner).** Add `?dev=1&lead=1` to the game's address, for example `https://simnyborg.github.io/ageborn/?dev=1&lead=1` once this branch is merged, or the branch's own Pages build. Then play any battle (not the very first training match). Without the flag nothing changes.

- **The switch** (`src/app/leadSwitch.ts`): `?dev=1&lead=1` works in the production build too, because the owner tries it from GitHub Pages; the signatures preview (`?sig=1`) is dev-server only, this one is not. With it on, `createBattle` adds `MatchConfig.lead` to every match except the tutorial format (the first training match), so both sides may lead and the bots lead too. The sandbox (`#sandbox`) honours `&lead=1` as well.
- **Teaching** (6.15): one short hint in the first battle that allows leading, "Tap one of your troops to lead it.", at a calm moment (8 s in, 5 s after any other teaching text, with a troop on the lane), for 5 s. Then "Hold the arrows to walk. Strike for a heavy blow that spoils their swing." the first time the player leads, and "A plume marks the troop they lead." the first time the opponent leads. Each shows once per player (counted in `tutorial.hintsShown`, logged as `hintShown`).
- **Taking the lead:** a tap on one of your troops (its drawn body grown by 12 px, else the nearest within 32 px in the unit band; mounts keep priority), or C / ↑ for the frontmost. A tap on the led troop rejoins; a tap on another switches.
- **The tray swap** (`src/ui/hud/Lead.tsx`, `lead.css`): no new permanent button. While leading, Council and Evolve become ◀ ▶ (48 × 48 on a phone, 62 × 60 on desktop; one pointer slides between them), and the stance buttons and the Fort button become Rejoin (the ring with seconds, amber under 3 s) and a big round Strike (84 px on a phone with a Fort card, 76 without, 104 on desktop; its reload ring and seconds; a coil on the press; a steady glow while armed). The old controls fade out under the new ones in 180 ms and keep their boxes, so nothing else moves (`scrollWidth = clientWidth` checked at 844 x 390 and 1280 x 720). While not leading, a small plume pip sits on the stance group's top edge (cream when a lead can start, a filling ring while the ring refills).
- **Keys:** C leads the frontmost troop or rejoins; ↑ leads or strikes; A strikes; ↓ rejoins; ← → walk while leading (held; key repeat ignored; leaving the window stops) and pan the camera otherwise.
- **The world** (`src/render/leadMark.ts`): a cream plume on a short stem over the led troop with a band in its team colour, dark outline and one highlight; it drops in with an overshoot, sways, and trails with follow-through when the troop starts or stops; a cream ring at the feet (a circle for yours, the enemy's diamond for theirs) with a ripple on the take; a steady glow at the weapon while Strike is armed; on the blow a cream burst of 7 shards (4 with Lite, a plain flash with Reduce motion), the heavy-hit hold on both (45 / 70 ms), a 2.5 px kick, and the victim's stagger reel. The strike swing plays the heaviest attack variant (the shove swing's). On a death the plume tumbles down and fades; at the end it folds with a small spin.
- **Camera:** follows the led troop with a quarter of the view ahead of it.
- **Deny reasons** by the lead controls: "Lead in 2 s", "That one can't be led", "No troop on the lane", "Strike in 4 s", "Lead a troop first".
- **Screenshots** (`docs/reports/lead-proto/`): `phone-not-leading.jpg` (the pip), `phone-leading.jpg` and `desktop-leading.jpg` (the pad, Rejoin, Strike, the plume and ring), `phone-walking-back.jpg` (backing, the plume trailing), `phone-first-hint.jpg` (the hint in the real Battle flow).
- **Tests:** `src/app/test/leadSwitch.test.ts`, `src/render/test/leadPick.test.ts`, `src/ui/hud/test/lead.test.ts` (12 tests). Checked by hand in Playwright: a tap leads the troop under the finger, the pad's slide from ◀ to ▶ turns the troop, release stops it, Rejoin ends the lead; the real Battle flow with `?dev=1&lead=1` shows the hint and the pip.

## Decisions where the design left a choice

1. **Tuning travels in the match config, not in compiled content.** `LEAD_TUNING` lives in `src/content/lead.ts` (content is data), and the app and tools copy it into `MatchConfig.lead`. Adding `economy.lead` to the compiled content would change the live content hash, so every replay players have saved would read "Recorded on an older build" even with the switch off. The replay records the tuning, so a lead match replays exactly.
2. **No `leadFocus` in the prototype.** It is item 1 on the design's own cut list (8.3), and the go/no-go does not measure it.
3. **No `SIM_VERSION` bump.** The brief keeps it fixed. With the switch off nothing changes; the design's minor bump belongs to the real build (P1).
4. **No save version change.** The replay schema now also accepts the four lead commands and the optional `lead` field. That is additive validation, so the current save version stays.
5. **The ring is kept in bp-ticks** (ticks × 10,000), so the half-speed refill is exact integer maths with no remainder field.
6. **A strike on a wedge's charge** strikes the primary only; the wedge's second hit does not get the strike.
7. **Bot plays cut from the prototype:** Spoil an aim and Snipe (VII+) need `aimingAt` and `leadFocus`, which the prototype does not have; "answering a leader" and the generals' styles wait for P1. The go/no-go does not measure them.
8. **The plume is a third larger than the design's 18 / 24 px** (24 / 32 px): at game scale next to the troops the design's size read as a speck in the screenshots.
9. **The plume and marks are code-drawn in `render`** (as the Hold flag is), not yet through the visual manifest. The P1 build moves them to `fx.lead_plume` and friends (6.14).
10. **No new sounds:** the strike uses the existing `clash_crash`, the HUD the existing UI clicks. The five lead sounds of 6.14 belong to the audio track.
