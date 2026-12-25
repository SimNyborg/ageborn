# Cloud builder LEAD-PROTO: queue item 28 prototype ("Lead a troop")

Branch `lead-proto`, from `main-ipy06f` at `ac61a6f7`. Design: `docs/design-history/item28-unit-control.md` (sections 6 and 7, the P0 go/no-go in 6.17). Owner answers of 2026-12-24: option A ("Lead"), every ground troop, only Strike adds damage, unlocked from the start (not in the first tutorial battle; one short hint in the next battle).

Status: prototype done (phases 1-4), and every REVIEW-3 FIX item (phases 1-3) is answered (see "Review fixes" below). After the fixes the P0 go/no-go is still **no-go at today's tuning**: `lead.value` in Standard and one triangle duel fail, and the Standard mirror's first-mover share is borderline; item 6, the owner's hands, is still open. Work stops at the prototype, as the brief says.

## Phase 1: sim (done)

- Contracts: commands `lead`, `leadMove`, `leadStrike`, `leadEnd`; `MatchConfig.lead?: LeadTuning` and `ReplayDoc.lead?`; events `leadStarted`, `leadEnded`, `leadMoved`, `strikeArmed`, `struck` and `attackStarted.strike`; `Observation.me.lead` and `foe.lead` (present only in matches that allow leading); `FrontCandidate.led`.
- Sim: `src/sim/lead.ts` and `src/sim/leadRules.ts`, with small hooks in movement, combat, damage, impacts, projectiles, formations, testudo, powers, forts, observe, hash and replay.
- The switch: with `MatchConfig.lead` absent a `lead` command is rejected with `leadLocked` (`leadMove`, `leadStrike` and `leadEnd` with `notLeading`), no lead state exists and the hash is untouched. Proven by the golden and replay suites (unchanged) and by a test that a match with the tuning but no lead command hashes exactly like one without. `SIM_VERSION` stays 10.0.0.
- Tests: `src/sim/test/lead.test.ts` (29 tests) and a fast-check lead invariant in `src/sim/test/invariants.test.ts`.

## Phase 2: AI (done)

- `src/ai/lead.ts`: a lead driver beside the brain, per 6.8. It reads the same delayed observation, waits the snapshot delay plus its reaction (`reactTicks` plus a seeded 0 to half of it) before each command, holds every direction at least 300 ms plus a seeded 0-100 ms, and draws on its own budget (`leadActionsPer10s`), so macro never starves. While it leads, the macro decision interval is x1.25.
- Tier rows as in 6.8 (react 400/300/220/150/100 ms, step 500/400/300/300/250 ms, 2/4/6/8/10 actions per 10 s). Plays: a first try at tiers 0-II; Strike and Save at III-IV; Lead the push and Dodge from V; Strike is timed from V.
- The driver has its own seeded RNG stream (`botSeed(seed, streams, 'lead')`), so turning it on does not shift the brain's draws.
- It runs only when the observation carries `me.lead`, which exists only when `MatchConfig.lead` is set. With the switch off the bots send nothing new (tested: same hash as before).
- Tests: `src/ai/test/lead.test.ts` (14 tests): no lead command with the switch off; the tier table; tiers 2, 4, 7 and 10 lead with legal commands, inside the budget and the 300 ms holds; scripted plays on synthetic observations (Save, Strike, Push, Dodge, tiers 0-II, the reaction floor); the view's power front skips the led troop.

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

## Phase 4: measurements and the P0 go/no-go (done)

**Tools.** `--lead` on `sim-cli` (`balance`, `exploits`, `strength`, `lbs`, `match`): every match allows leading for both sides and the bots' lead driver wakes; the reports say "(leading on)". The scripted proxies gained lead habits (`tools/leadHabits.ts`): `lead_balanced` (saves a hurt troop worth 150+, else strikes a troop in contact with an enemy worth 100+), `lead_spam`, `lead_kite`, `lead_charger`, `lead_saver`, and `lead_balanced_1s` / `_3s` for the attention gap. The go/no-go itself is one command, `npx tsx tools/sim-cli.ts lead [--mode smoke|full]` (`tools/lead.ts`). A `match --lead --p0 proxy:lead_spam --p1 bot:echo:7 --replay out.json` replay verifies identical (320 lead commands in it). Tests: `tools/test/lead.test.ts` (7). A lead proxy in a match without leading hashes exactly like its plain script.

**How I read the rows.** The tier VII bot beats the Balanced script 97-99% of the time, so a difference against tier VII reads against a floor. `lead.value` therefore plays the Balanced script with its habit head to head against the same script without it (an even baseline, paired seeds, both sides). The exploit rows are judged as the design says (against tier VII, minus `lead_balanced`), and I add the head-to-head reading of each beside it. The smoke run (100 matches a row) had intervals of ±10 points, too wide to judge, so I also ran the full size (400 a row). The verdict below uses the full run. Both reports are in `docs/reports/lead-proto/` (`gonogo-smoke.md`, `gonogo-full.md`, `duels-bench.md`).

**The go/no-go (6.17), full size, re-run after the review fixes** (the first run's numbers are in brackets where they changed):

| # | Item | Result | Verdict |
|---|---|---|---|
| 1 | `lead.value` +2 to +8 (Short, Standard) | Short **+2.3** (52.3% [47.4, 57.1]); Standard **−1.0** (49.0% [44.1, 53.9]) (unchanged) | **Fail** (Standard): leading sensibly adds almost nothing |
| 2 | `lead_spam` ≤ `lead_balanced` +3 and ≤ 55% vs VII; `lead_kite`, `lead_charger` ≤ +2 | spam +1.0 / −0.5 (+1.5 / −0.3), 3.8% / 0.8% vs VII; kite +0.3 / 0.0; charger −0.5 / −0.3 | Pass (but see the charger below) |
| 3 | `lead_saver` ≤ +2, Bell ≤ +2, medians ±20 s | +0.3 / +1.5; Bell 0.0 / +0.3; medians +2 s / −1 s | Pass |
| 4 | Triangle duels with the loser led | 23 of 24 hold (unchanged); **gunpowder Heavy vs Infantry 69.1 → 53.3** (Cuirassier vs Corsair) | **Fail** |
| 5 | First-mover 47-53%; B3 ≤ 850 ms | First-mover 49.0% Short, **56.0% Standard** [51.1, 60.8] (50.8 / 50.1); a second run on new seeds: 55.0% Short, 51.8% Standard. Pooled over both: Short 52.0% [48.5, 55.4], Standard 53.9% [50.5, 57.4] (off: 49.0% / 50.0%). B3 557 ms (465 ms without leading) | **Borderline** (first-mover); B3 pass |
| 6 | The owner's hands | Not done: needs the owner | Open |

Reported beside the gates:

- `value.lead` (tier VII leading vs not): **51.0% Short, 52.8% Standard** against the 50-60% target (first run 49.0% / 48.0%). The review's driver fixes (the seeded reaction, the led troop skipped by the view's power front, the back pace from the observation) made the bots' leading slightly useful; both intervals still include 50%.
- Head to head against the Balanced script without leading: `lead_charger` **62.5%** in Standard ([57.7, 67.1]; +13.5 points over `lead_balanced`, interval [6.6, 20.4]), `lead_spam` 57.3% in Short. The charger walks a troop with a first-hit bonus back 140 lu and in again; backing off re-arms the bonus (it re-arms after a short time out of a fight). This is the only clear exploit the runs found, and the tier VII frame hides it behind the floor. I have not tested a fix.
- The mirror's Final Bell share with leading on: 2.8% / 9.3% against 3.5% / 6.5% off (new seeds: 2.8% / 7.5% against 2.3% / 6.0%); medians 8-11 s shorter.
- The first-mover share moves between 49% and 56% from run to run with leading on (three samples of 400), more than with it off (47.5-51.3%). I found nothing one-sided in the lead code (both sides tick in the same order, and movement plans each side against the other's pre-move positions); a larger run (2,000 a format) would tell noise from a lean. Reports: `gonogo-full.md`, `mirror-seed5001.md`.
- Attention gap (smoke only): the sensible habit looking once a second scores within a point of the 300 ms one; every 3 s it loses 5-13 points head to head. Reported, no gate yet.
- B3 on this machine under tsx is noisy (the same replay ran 465-677 ms across runs). Leading adds about 10-25% per tick (557 vs 465 ms in the re-run). All runs are inside 850 ms, but the margin is thin in the worst run.

**Why the duel fails.** A led troop ignores the ally caps (6.5), so a led Corsair walks past the three-wide front and fights as a fourth man; with 15 Corsairs against 5 Cuirassiers that extra fighter, plus Strikes that spoil the Cuirassier's slow swing, nearly evens the duel. This is the design's own last "too strong" lever ("a led troop respects the three-wide front").

**What the numbers say.** At today's tuning leading is weak where it should help (sensible play adds 0-2 points, the bots gain 1-3) and has one real exploit (re-arming the first hit). The fixes are cheap and sit in the design's levers, so this reads as "tune, then measure again", not "stop":

1. The first-hit bonus does not re-arm while a troop is led (or the time out of a fight counts only while not led). This removes the charger exploit.
2. A led troop respects the three-wide front. This removes the duel failure.
3. Then the "too weak" levers in order (6.18): Strike ×1.5 → ×1.75, reload 6 → 5 s, ring 15 → 18 s.
4. Re-run `npx tsx tools/sim-cli.ts lead --mode full` (about 20 minutes on this machine) and the duels.

I did not apply these: the brief stops at the prototype, and the owner's hands test (item 6) should come first, since it can change what needs tuning.

## Review fixes (REVIEW-3, `docs/feedback/lead-proto.md`)

Phase 1, round 1:

1. **Splash strike.** A led splash or line shooter's strike was lost: the splash branch of `collectProjectileImpact` cleared the target before the strike fields were copied. It now carries `strikeBp` and the shove to the primary (`src/sim/systems/projectiles.ts`). Test on real content: a led Atlatl Thrower's struck shot hits its primary ×1.5 (5,250 vs 3,500), staggers it (a knockback), emits exactly one `struck`, and the splash victim takes the plain hit.
2. **Missing tests**, all in `src/sim/test/lead.test.ts`: (a) a led front-rank troop walked 600 lu ahead is not the melee front, and a ranked shooter keeps its place behind the unled front; (b) the Field-pad front reads the same with the led troop second frontmost as with it gone; (c) a led wall member leaves its Shield Wall at once and bridges no link; (d) a strike swing cancelled by a stun, a knockback or a pad press loses the strike and the reload stays spent; (e) strike, switch troops, Strike is still reloading; (f) the strike waits while the target is a fort (armed stays on, no strike swing); (g) a stunned led troop walking forward does not move; (h) a strike on a real Momentum charge swing hits ×2 (the larger), not ×3; (i) Momentum builds from a led troop's forward moves and empties when it backs. (j) A fast-check invariant (`invariants.test.ts`, 15 random matches with random lead commands at any id): at most one led troop per side, the ring within [0, max], never a led flier, fort or levy.
   - (i) found a bug: a led troop on Hold or Fall back never built a run-up (the stance check came first). A led troop now ignores the stance there, and backing empties the run-up at once (`src/sim/signatures.ts`).
3. **Comments:** only `lead` returns `leadLocked`; the others return `notLeading` (`src/sim/lead.ts`, `MatchConfig.lead` in `src/contracts/sim.ts`).
4. **Ahead of the HUD step:** the power band preview skips the led troop (`PreviewUnit.led`, as the sim's `powerFront`), and a led troop backing up backpedals facing the enemy instead of playing the long-retreat turn (`UnitPose.led`, read by the atlas view). Tests in `powerPreview.test.ts` and `atlasMotion.test.ts`.

Phase 2, round 1:

1. **The view's front:** `src/ai/view.ts` marks the led troop in the list behind `powerFront` and `powerFront2`. Test: a synthetic observation with the led troop frontmost gives the same front as the sim's rule, and a different one from the unmarked list.
2. **Seeded reaction:** a command now waits `reactTicks` plus a seeded 0 to half of it from the lead stream (never less). The report's hold jitter is corrected above: 0-100 ms, not 0-150.
3. **Scripted play tests** feeding synthetic observations to `LeadDriver.step` (a small world applies the commands): Save walks back until clear, stands and rejoins; Strike leads, strikes and rejoins after the swing, for a foe worth 150+ and for a charging foe; Push walks the Heavy to the contact, stands and strikes; Dodge walks out by the near edge and rejoins after the impact; tiers 0-II start none of these and only the first try; no command goes out sooner than `reactTicks` (or later than 1.5×) after the look that called for it.
4. **`ObservedLead.backBp`**, filled from the match's tuning in `src/sim/observe.ts`, replaces the hard-coded 7,000 in the dodge estimate; the driver uses `TICK_MS` from `@/core`.
5. **Save distance:** the code keeps 120 lu centre to centre (about 70 lu between bodies); the comment now says so. The dropped condition, "a healer within 200 lu or turret cover", is listed in the cuts below.

Phase 3, rounds 1 and 2:

1. **The power-aim band** skips the led troop (answered above, phase 1 item 4).
2. **The retreat turn** is skipped while led (answered above, phase 1 item 4).
3. **The first-lead bar hint covered the led troop.** The bar and foe hints now wait 700 ms after `leadStarted` (`LEAD_HINT_AFTER_TAKE_TICKS`, same once-per-player count), so the plume's drop and the ring's ripple play first; by then the camera has settled on the troop and the caption bubble sits above the plume. Captures at 844 x 390 in the real Battle flow: `phone-take-no-hint.jpg` (350 ms after the take, no bubble) and `phone-bar-hint-after-take.jpg` (1,050 ms, the bubble clear of the plume). Test in `src/app/test/leadSwitch.test.ts`.

The real-match driver test now allows up to 15% of the bots' lead commands to lose a race (was 10%): the longer seeded reaction adds a little to the gap between look and press, and Save leads troops close to death (`leadNoUnit`).

## Decisions where the design left a choice

1. **Tuning travels in the match config, not in compiled content.** `LEAD_TUNING` lives in `src/content/lead.ts` (content is data), and the app and tools copy it into `MatchConfig.lead`. Adding `economy.lead` to the compiled content would change the live content hash, so every replay players have saved would read "Recorded on an older build" even with the switch off. The replay records the tuning, so a lead match replays exactly.
2. **No `leadFocus` in the prototype.** It is item 1 on the design's own cut list (8.3), and the go/no-go does not measure it.
3. **No `SIM_VERSION` bump.** The brief keeps it fixed. With the switch off nothing changes; the design's minor bump belongs to the real build (P1).
4. **No save version change.** The replay schema now also accepts the four lead commands and the optional `lead` field. That is additive validation, so the current save version stays.
5. **The ring is kept in bp-ticks** (ticks × 10,000), so the half-speed refill is exact integer maths with no remainder field.
6. **A strike on a wedge's charge** strikes the primary only; the wedge's second hit does not get the strike.
7. **Bot plays cut from the prototype:** Spoil an aim and Snipe (VII+) need `aimingAt` and `leadFocus`, which the prototype does not have; "answering a leader" and the generals' styles wait for P1; Save's "a healer within 200 lu or turret cover" condition is dropped (an own troop within 150 lu behind is enough). The go/no-go does not measure them.
8. **The plume is a third larger than the design's 18 / 24 px** (24 / 32 px): at game scale next to the troops the design's size read as a speck in the screenshots.
9. **The plume and marks are code-drawn in `render`** (as the Hold flag is), not yet through the visual manifest. The P1 build moves them to `fx.lead_plume` and friends (6.14).
10. **No new sounds:** the strike uses the existing `clash_crash`, the HUD the existing UI clicks. The five lead sounds of 6.14 belong to the audio track.
11. **`lead.value` is read head to head** (the habit against the same script without it), not against tier VII, which beats both scripts 97-99% of the time. The tier VII readings are in the report beside it.
12. **`lead_saver` saves every hurt troop, not only those worth 150+.** The Balanced script's army is almost all cheaper than 150, so the design's bar left the habit idle (0 leads in the first run). Saving everything is the stronger exploit, so a pass covers the design's version.
13. **The duels' "best script" is the worse of two for the winner:** the sensible habit and the spam habit (its best troop forward, Strike on every reload), each with no delay. Duels play at L7, equal gold, on the real sim with leading allowed.
14. **B3 times the signatures bench's stress Full War** (gold shower, both sides at the pop cap) as a replay, with both sides leading all the time (`lead_spam`), against the same battle without leading. Bot thinking is not part of B3.

## What is not done

- **Item 6, the owner's hands test.** See "How to try it" in phase 3.
- The other rows of 6.17 that are not part of the P0 go/no-go: `lead_dodger`, `lead_turtle`, `lead_flag_ball`, `lead_raider`, `strength --lead`, the per-card rows, and the unchanged A2.14 / A18 rows with leading on. The tools can run them (`--lead`), but I did not, to stay inside the prototype.
- Tuning (the levers above).
- Art and sound through the manifest (6.14), the remaining HUD details (hover outline, pointerdown preview ring, off-screen badge, minimap ring, the 2 s follow return, a Tap to walk setting), Danish strings, `leadFocus`, and the bots' answering and Snipe plays. These belong to P1.
- `SIM_VERSION` stays 10.0.0 and the save version is unchanged: the replay schema only accepts more (four commands and an optional `lead` field). `ObservedLead.backBp` and `UnitPose.led` are new optional or lead-only fields; nothing is saved.

## Questions for the owner

1. After you have tried it on a phone and a desktop: is it fun, and is it fiddly? That answer decides whether item 28 goes on (6.17, item 6).
2. If it goes on: may the next build apply the two exploit fixes and the "too weak" levers, then measure again before P1?
