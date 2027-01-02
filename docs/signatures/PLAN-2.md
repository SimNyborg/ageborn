# Signatures drop 2: the parallel build plan (Gunpowder and Industrial)

Drop 2 of queue items 51 and 52 (owner approval 2026-12-08: "a signature for every troop, counters you can see,
formations"; drops 2 and 3 were planned then). **The spec is `docs/DESIGN.md` A18.17** (the families, formations,
coverage rule, counter web, UI, effects, AI, switch and gates of drop 1 hold for drop 2), with A18.17.16 (drop 2's
kinds) and A18.17.17 (drop 2's rules, roster changes and contracts, written by the lead in M0). The card-by-card
roster is `docs/design-history/item51-signatures.md` sections 7.4 (Gunpowder) and 7.5 (Industrial), as amended in
A18.17.17. Drop 1's plan, `docs/signatures/PLAN.md`, is the pattern; this plan changes what drop 2 needs.

Drop 1 is finishing its milestone R (the owner's video check, then the switch-on, PLAN section 9). Drop 2 builds
**in parallel with it**, behind its own switch, and waits for drop 1's switch-on only where noted (section 4).

## 1. What drop 2 is

- **Ages:** Gunpowder and Industrial, all 40 cards, and three drop-1 Legendaries' showpieces: the Mammoth Matriarch's
  Overrun, the Hydra's Rampage, the Lindworm's Burn. No new card.
- **Seven new kinds** (A18.17.16; rules and numbers in A18.17.17; starting numbers, tuned by G1):

| Kind | What it does | Where (data) | Cards |
|---|---|---|---|
| **Burn** | a hit sets the target burning for 3 s: 15% of the hit per second, credited to the source; a burning troop gets half healing | `StatusKind` `burn` in `onHit`; `economy.burn` | Lindworm (and item 12's Fire Arrows later) |
| **Focus** | each consecutive hit on one target +30%, up to ×2.5; a new target, a stun, a knockback or 2 s without a hit resets it | `AttackDef.focus` | Steam Driller |
| **Backstep** | when enemy melee comes within 30 lu and the troop is between shots, it hops back 60 lu over 0.3 s, every 5 s at most | `AbilityDef` `backstep` | Voltigeurs (squad 3) |
| **Tunnel** | digs in for 1 s, travels underground (untargetable by troops, turrets and forts; powers at 50%), surfaces 40 lu before the enemy gate with a 1.5 s telegraph, then works as siege; only on Charge, never twice | `AbilityDef` `tunnel` | Sapper |
| **Overrun** | small and medium unbraced enemies do not block it; each it passes takes 50% of its attack once per 2 s and loses its windup | `AbilityDef` `overrun` | Mammoth Matriarch |
| **Rampage** | each kill: +10% damage and one more bite target, at most 2 | `AbilityDef` `rampage` | Hydra |
| **Spotting** | Long range and siege range may fire up to 100 lu beyond their range at a marked enemy | `economy.spotting` | Flare Spotter's flares (and every Sunder mark) for the Trench Mortar, Coehorn Crew, Bronze Cannon |

- **Formations switched on:** the Firing Line and the Square (built in drop 1's sim, off until a drop sets their
  `economy.formation.links` entries and `line` members): the Fusilier (line and square) and the Carbineer (line).
  Drop-2 memberships of the existing formations: `cover` Iron Mantlet; `shove` Steam Tractor; `charger` Cuirassier,
  Steam Golem; `reach` Steam Driller (the Phalanx's drill behind an Iron Mantlet).
- **Drop-1 families on drop-2 cards** (no new sim code): Momentum (Cuirassier, Steam Golem), Hardened (Dragoon 9,
  Armoured Car 12), Aimed Shot (Wall Gunner), Raider (Powder Monkey, Dispatch Rider), War Cry (the Grand Marshal's
  "Forward!"), Shatter (Riveter), Cover (Iron Mantlet), Shove (Steam Tractor), Siege range (Bronze Cannon). Drop 1's
  lessons apply (A18.17.17): drop 2's shove staggers only and pays in damage; raiders keep the hold-back order.

## 2. Rules for every track

1. **The release switch (A18.17.13).** Drop 2 lives in `src/content/raw/signatures/drop2.ts`, an overlay on top of
   drop 1's; tools, tests and dev pages reach it with `contentFor({ signatures: 2 })`, `--signatures 2` and
   `?dev=1&sig=2`. The live game and drop 1 never see it.
2. **Additive and inert.** Every new sim rule acts only when content carries its field; new state is hashed only when
   present (the X0 pattern, A18.17.13). Goldens 01-18 stay byte-identical and `SIM_VERSION` stays as it is
   (10.0.0 now, 11.0.0 once drop 1 is live) until drop 2's switch-on. Live play and drop-1 play stay identical: the AI's
   regression tests and drop 1's tests must not change.
3. **Pure and deterministic** (CLAUDE.md, DESIGN B2, B3): integer maths, the seeded RNG only, no `Date`, no floats in
   stat maths, the B3 order (A18.17.17 places each kind). Layering is enforced by lint and the import-graph test.
   Content is data, strings go through i18n, art through the ArtProvider and the manifests.
4. **Your own machine and branch.** Each track runs in its own session on its own machine. Branch from
   `main-ipy06f` at the M0 commit (1a4c635) or later (check that `src/contracts/content.ts` has `AttackDef.focus`; if
   not, stop and report). Commit at least every 45 minutes and push to your branch: the container can be reclaimed. Never push
   to `main` or `main-ipy06f`; the orchestrator merges. The machine is yours, so no lock scripts are needed.
   `npm install` first. Never change `package.json` or the lockfile.
5. **Your report:** `docs/signatures/reports/d2-<track>.md` (the `reports/` folder is git-ignored: `git add -f`).
   Keep a status line, what you built with commit hashes, open questions for the lead, and notes for the other tracks.
6. **Tests before each push:** `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit`,
   `npx eslint <your paths>`, vitest on what you touched, `src/sim/test/golden.test.ts` and
   `src/content/test/signatures.test.ts` (the live hash). UI and view changes: Playwright screenshots at 844 × 390 and
   1280 × 720 (Chromium and Playwright are installed; `require('playwright')` works).
7. **Owned files only** (section 5). A change to a file you do not own goes in your report as a request with the exact
   diff; the lead or the owning track applies it.

## 3. Milestones

| # | Milestone | Who | Needs | Ends with |
|---|---|---|---|---|
| M0 | DESIGN A18.17.17, the drop-2 contracts (types only), this plan | lead | | done: 01c9cb9 (this plan), 1a4c635 (A18.17.17, B15.4, the contracts) |
| K1 | Burn, Focus, Rampage, Spotting | SIM-A2 | M0 | each kind with its tests; goldens 01-18 unchanged |
| K2 | Backstep, Tunnel, Overrun | SIM-B2 | M0 | the same |
| C2 | The drop-2 overlay, schema and strings; `contentFor({ signatures: 2 })` | CONTENT-2 | M0 | `signatures.drop2.test.ts` |
| V2 | The tells, effects and the Firing Line and Square poses; drop-2 scenes on the sigfx page | VIEW-2 | M0 (scripted events), then K1, K2, C2 | screenshots at both sizes, Lite and Reduce motion |
| U2 | Chips, glyphs, card detail beats, captions, the Collection filter | UI-2 | M0, C2 | screenshots |
| A2 | The bots' drop-2 rules | AI-2 | M0 (fake observations), then K1, K2, C2 | live and drop-1 play unchanged |
| G2 | The tools and gates for drop 2: proxies, scenarios, the smoke table | GATES-2 | M0, then C2, K1, K2 | `docs/signatures/reports/d2-gates.md` |
| W2 | Pose clips (the art pipeline, a machine with Blender) | ART-2 | M0 | sheets and manifest entries |
| S2 | Sound ids and assets | AUDIO-2 | M0 | registered sounds |
| | **Drop 1's switch-on (PLAN section 9, R4)** | lead | | `SIM_VERSION` 11.0.0, drop 1 live |
| M19 | Golden 19 on a drop-2 fixture copy (every drop-2 kind and the Firing Line and Square) | lead | K1, K2, R4 | golden 19 and its coverage test |
| X2 | `generated/counters.sig2.json` on drop 1's final numbers | CONTENT-2 | C2, K1, K2, R4 | the drop-2 matrix |
| T2 | Tuning on drop 2's own matrix (G1-G8, the baseline probes) | lead + GATES-2 | X2 | every row green or reported |
| R2 | REVIEW, the owner's video, the switch-on (`LIVE_SIGNATURE_DROP` 2; `SIM_VERSION` 11.1.0 if no golden moves, else 12.0.0) | lead | T2 | drop 2 live |

## 4. What builds now, and what waits for drop 1's switch-on

**Now** (in parallel with drop 1's R): everything additive and behind drop 2's switch.
- The contracts (M0: types only, no behaviour).
- The seven sim kinds with their unit tests (K1, K2), inert on content without their fields.
- The drop-2 overlay, schema and strings (C2), and `contentFor({ signatures: 2 })`. Until X2 it compiles with drop 1's
  matrix file (`counterFileFor`), which is fine for building and smoke runs, not for tuning.
- The tells and effects (V2), on scripted event streams first and on the real sim once K1 and K2 land; the UI (U2);
  the bots' rules (A2) with fake observations, then on the real sim; the tools, proxies and scenarios (G2) with smoke
  runs; the pose clips (W2) and sounds (S2).

**After drop 1's switch-on**, because each needs drop 1's final numbers or its version:
- Golden 19 (M19): recorded once on `SIM_VERSION` 11.0.0, so it is not re-recorded for drop 1's version string.
- The drop-2 matrix (X2) and everything tuned on it (T2): drop 2's overlay sits on drop 1's numbers, which can
  still move in drop 1's R.
- `LIVE_SIGNATURE_DROP` 2, `SIM_VERSION`, the live hash and the AI's live regression (R2).
- Any change to a drop-1 number goes through drop 1's lead, never through drop 2's overlay.

## 5. The tracks

| Track | Owns (exact) | Brief |
|---|---|---|
| **lead** | `src/contracts/**`; `docs/DESIGN.md`; `docs/signatures/**` (plans, briefs, `reports/lead.md`); `src/sim/test/golden/19-*.json` and `tests/fixtures/signatures2.ts` (M19) | this plan |
| **SIM-A2** | in `src/sim/`: new modules for its kinds (for example `systems/burn.ts`, `systems/focus.ts`, `systems/rampage.ts`, `systems/spotting.ts`) and small, local edits to the shared files they hook into; `src/sim/test/signatures2a*.test.ts` | 6.1 |
| **SIM-B2** | in `src/sim/`: new modules for its kinds (for example `systems/backstep.ts`, `systems/tunnel.ts`, `systems/overrun.ts`) and small, local edits to the shared files; `src/sim/test/signatures2b*.test.ts` | 6.2 |
| **CONTENT-2** | `src/content/raw/signatures/drop2.ts` (new) and its line in `signatures/index.ts`; in `src/content/`: `schema.ts`, `drops.ts`, `test/signatures.drop2*.test.ts`; `src/i18n/content.en.json` (drop-2 keys); later `generated/counters.sig2.json` | 6.3 |
| **VIEW-2** | `src/visuals/effects/signatureRecipes.ts` (drop-2 recipes); effect and icon ids in `src/visuals/manifest.ts`; `src/render/eventMapper.ts` (the drop-2 cases); `src/render/signatureFeel.ts`, `feel.config.json`; `src/dev/sigfx/**` (drop-2 scenes); `src/render/test/signatures2*.test.ts` | 6.4 |
| **UI-2** | `src/core/keywordGlyphs.ts` (drop-2 glyphs); `src/ui/screens/cardDetail/**`, `collection/**`, `src/ui/components/**` (the chip); `src/render/showcase/**`; `src/i18n/ui.en.json`; `src/tutorial/hints.ts`, `src/i18n/tutorial.en.json` | 6.5 |
| **AI-2** | `src/ai/**` (the drop-2 rules) and `src/ai/test/signatures2*.test.ts` | 6.6 |
| **GATES-2** | `tools/**` except `tools/counters.ts`; `tests/integrity/**` additions | 6.7 |
| **ART-2** | the drop-2 pose clips: `art/blender/units/<card>.py` of the cards in 6.8, their sheets, their `src/visuals/manifest.units.ts` entries | 6.8 |
| **AUDIO-2** | the drop-2 sound ids in `src/audio/sounds.ts` and their assets | 6.9 |

SIM-A2 and SIM-B2 both touch `src/sim/`: keep shared-file edits small and local (one hook call per kind in the step
or system it belongs to), put the logic in new modules, and note every shared-file hunk in your report. The
orchestrator merges SIM-A2 first; SIM-B2 then merges `main-ipy06f` and resolves.

## 6. Briefs

Every brief assumes only the repo. Read first, in this order: `CLAUDE.md`; this plan (sections 1-5); `docs/DESIGN.md`
A18.17.1-A18.17.5, A18.17.13, A18.17.16 and A18.17.17 (DESIGN is long: read the sections you need with offsets);
`docs/design-history/item51-signatures.md` sections 4.2, 5 and 7.4-7.5; the drop-2 contracts in `src/contracts/`
(search for "drop 2"); drop 1's reports in `docs/signatures/reports/` for the patterns your track's drop-1 twin used.

### 6.1 SIM-A2: Burn, Focus, Rampage, Spotting

Build four kinds in `src/sim/`, each inert on content without its field. Learn the patterns from drop 1 first: how
Shove, Hardened and the War Cry statuses were added (`docs/signatures/reports/lead.md`, "SIM M1" and "SIM M2";
`src/sim/sigRules.ts`, `systems/combat.ts`, `systems/impacts.ts`, `damage.ts`, `hash.ts`).

1. **Burn.** `StatusKind` `burn` from an attack's `onHit`: the burning amount per second is the triggering hit's
   damage × `magnitudeBp` / 10,000; reapplying keeps the larger amount and the later expiry (A2.7). The ticks land on
   the existing heal and regen pulse grid as damage credited to the source (kills and bounty as for its hits), with a
   `hit` event carrying `burn: true`. While burning, heals and regen on the troop are scaled by `economy.burn.healBp`
   (5,000); shields absorb the ticks; Hardened shaves each tick down to its floor. Tests: duration and stacking, credit
   and bounty, the halved heals, shields, Hardened, death mid-burn, hashing only while burning.
2. **Focus.** `AttackDef.focus { stepBp, maxBp, resetMs }`: the n-th consecutive hit of that attack on the same target
   deals × (1 + stepBp × (n − 1) / 10,000), at most × maxBp / 10,000; a new target, a stun, any knockback or stagger,
   or `resetMs` without a hit resets it. The bonus rides the first-hit path (`bonusBp`, outside the +35% damage cap,
   A2.7) and Brace does not cancel it. `attackStarted.focus` carries the step count. Tests: the ramp, the cap, each
   reset, Brace, hashing only on focus attacks.
3. **Rampage.** `AbilityDef` `rampage { perKillBp, maxStacks, targetsPerStack }`: a kill count per troop (`kills`,
   hashed only when the troop has the ability; item 12's Veterans will share it); each stack adds `perKillBp` damage
   (inside the +35% cap) and `targetsPerStack` targets to its cleave, at most `maxStacks`. Event `rampage { id, stacks }`.
   Tests: kills counted for its own blows only, the cap, the cleave count, no effect without the ability.
4. **Spotting.** `economy.spotting { extraLu, marks }`: a troop whose first attack has a `minRange` (Long range and
   siege range) may target and fire at an enemy carrying one of the `marks` statuses up to `extraLu` beyond its range;
   such a shot's `projectileFired` carries `spotted: true`. Without the economy field nothing changes. Tests: a marked
   enemy at range + 50 is shot, an unmarked one is not, the mark's expiry ends it, the minimum range still holds.
5. **The Firing Line and the Square on drop-2 content.** They were built in drop 1 (A18.17.5, unit tests in
   `src/sim/test/`); drop 2 turns them on. Write a test on a fixture copy with `line` members (Fusilier, Carbineer
   numbers) that a line forms and kneels, and a Square forms against a charge, and fix what breaks.

Done: K1 merged-ready on your branch; goldens 01-18 unchanged; a "how to use" note per kind in your report.

### 6.2 SIM-B2: Backstep, Tunnel, Overrun

Build three kinds in `src/sim/`, each inert on content without its field. Learn the patterns from drop 1 (as 6.1)
and the leap and raider code (`systems/movement*`, `systems/targeting*`, the Raider's blocking filter, the leap
machinery behind `pounce`).

1. **Backstep.** `AbilityDef` `backstep { triggerLu, hopLu, hopMs, everyMs }`: when an enemy melee troop (first attack
   shorter than `economy.formation.meleeRangeLu`) comes within `triggerLu` edge to edge and the troop has no pending
   windup, it hops back `hopLu` over `hopMs` on the leap machinery (untargetable by melee during the hop, like a leap),
   never past its own gate, at most once per `everyMs`; each squad member on its own. Event
   `backstep { id, fromX, toX }`. Tests: the trigger, the cooldown, the windup rule, the gate, squads, hashing.
2. **Tunnel.** `AbilityDef` `tunnel { digMs, surfaceLu, telegraphMs, powerBp }`: a troop that spawns while its side's
   stance is Charge digs in for `digMs` (hittable, cannot act), travels underground at its speed (untargetable by
   troops, turrets and forts; not blocked; traps ignore it; powers hit it at `powerBp`), surfaces `surfaceLu` in front
   of the enemy gate with a `telegraphMs` telegraph (hittable, cannot act), then works as its siege rules say (its
   death blast stays). It never burrows twice; spawned on another stance it walks. State: the phase and its end tick,
   hashed only when present. `Observation.units[].burrowed` is true while digging, under and surfacing. Event
   `tunnel { id, phase }`. Tests: every phase and its timing, each targeting filter, powers at 50%, traps, the
   surfacing point, the stance rule, no second burrow.
3. **Overrun.** `AbilityDef` `overrun { maxSize, trampleBp, everyMs }`: enemies up to `maxSize` without Brace do not
   block the troop (an exception beside the Raider's blocking filter); it keeps walking while it fights; each enemy it
   passes takes `trampleBp` of its attack damage once per `everyMs` and loses its windup. Larger or braced enemies,
   forts and the base stop it. A trampled list per troop (id and next tick), hashed only when present. Event
   `trampled { id, by }`. Tests: who blocks and who does not, the damage and its cadence, the windup, forts and the
   base, hashing.

Done: K2 merged-ready; goldens 01-18 unchanged; a "how to use" note per kind in your report.

### 6.3 CONTENT-2: the drop-2 overlay, schema and strings

1. `src/content/raw/signatures/drop2.ts`, a `SignatureOverlay` with `drop: 2` (see `drop1.ts`, its helpers `sig`,
   `text`, `momentum`, `raider`, `warCry`, and the hold-back order): a patch for every Gunpowder and Industrial card
   with its signature (family, Strong and Weak keys, named counters) and rule changes from item51 7.4-7.5 as amended in
   A18.17.17; the three Legendary showpieces (the Mammoth Matriarch's Overrun, the Hydra's Rampage, the Lindworm's
   Burn); `economy.formation.links` with the Firing Line and the Square on and the drop-2 memberships; `economy.burn`
   and `economy.spotting`; plan swaps where a General's War Plan needs one. Register it in `signatures/index.ts` so
   `contentFor({ signatures: 2 })` applies drops 1 and 2.
2. The schema (`schema.ts`) accepts the new fields; `drops.ts` serves drop 2.
3. Strings in `src/i18n/content.en.json`: `card.<id>.sig.desc`, `strong`, `weak` for every changed card;
   `kw.<family>.name` and `rule` for the seven new families; the Firing Line and Square texts if missing. Follow
   `docs/copy-guide.md`: one mechanic per line, the data's numbers (a test checks them, as drop 1's does).
4. `src/content/test/signatures.drop2.test.ts`: the roster (every drop-2 card has a signature, no family twice in an
   age), each patch names only what it changes, the strings quote the data, live content and drop-1 content are
   unchanged by drop 2's module.
5. Later (X2, after drop 1's switch-on): `npx tsx tools/counters.ts --signatures 2` writes
   `generated/counters.sig2.json`.

### 6.4 VIEW-2: the tells and effects

For each drop-2 kind, one readable tell at 844 × 390 with up to 80 units (A18.17.10's rules: one tell per mechanic,
at most one state icon per unit, glow only as a signal; A11 and A12):
- Burn: flames on the target (`fx.burn`), the burning icon;
- Focus: the drill or beam glows hotter step by step (`fx.focus_heat`, from `attackStarted.focus`);
- Backstep: a hop back with dust, the `hop_back` clip when ART has it;
- Tunnel: a dirt mound and a dust trail along the lane (`fx.tunnel_mound`, `fx.tunnel_trail`), a crack ring at the
  gate for the whole telegraph (`fx.surface_crack`), the burrowed icon on the minimap, `burrow` and `surface` clips
  with fallbacks;
- Overrun: small troops tumble aside (view offsets) with dust (`fx.trample`);
- Rampage: a little growth, a kill pip per stack and a glow;
- Spotting: a flare or reticle over a marked target and a dotted arc from the gun for a `spotted` shot;
- the Firing Line's kneel (`kneel_fire`) and the Square's levelled bayonets (`square`), with the existing glyphs.

Map the new events in `src/render/eventMapper.ts`; add drop-2 scenes to the sigfx dev page (`?dev=1#sigfx`, scripted
streams first, real-sim scenes once K1 and K2 are merged). Check Graphics Lite and Reduce motion. Screenshots at both
sizes in your report.

### 6.5 UI-2: chips, card detail, captions

- The keyword glyphs for the seven families (`src/core/keywordGlyphs.ts`), shown by the chip.
- The card detail's Info preview beats for drop-2 cards (the `signature` showcase move), the Strong and Weak lines
  (data-driven already: check them on drop-2 cards), the Collection's family filter.
- First-seen captions (`hint.sig.<family>`, `src/tutorial/hints.ts`) for what a player must learn from play: a Sapper
  surfacing at your gate (shown on the telegraph, so the player can still answer it), Focus, Burn, Overrun, the
  Firing Line and the Square.
- Screenshots at both sizes on `?dev=1&sig=2`; the copy guide for every string.

### 6.6 AI-2: the bots' drop-2 rules

From A18.17.16, item51 4.2 and A18.17.17: defend when an enemy tunnel trail is seen (keep or send one melee troop to
the gate, use a gate turret), and use Tunnel against turtles and forts; Burn's `vsHeal` hint; summons against a
scouted Focus card only when counter scoring prefers them; keep a marker alive for Spotting; hold to form a Firing
Line as drop 1's bots hold to form walls, and do not charge into a Square. Overrun, Rampage and Backstep answers come
from the matrix. Every rule reads the book's drop-2 facts, so live play and drop-1 play stay identical
(`src/ai/test/signatures.live.test.ts` and drop 1's AI tests unchanged). Build with fake observations; then on the
real sim once K1, K2 and C2 are merged.

### 6.7 GATES-2: tools and gates for drop 2

- `--signatures 2` in every tool (check `tools/lib/signatures.ts`).
- New proxies: `tunnel_rush` (Sappers on Charge, ≤ 25%), a held line ball (Fusilier or Carbineer lines with the
  Square at the flag, read against the turtle band and `formation_ball`), a Focus wall (Steam Drillers behind Iron
  Mantlets).
- G2 scenarios for the new families: Focus against chaff and summons, Backstep against fast melee and leapers, Tunnel
  against gate defenders and gate turrets, Overrun against braced and large troops, Spotting with and without its
  marker, the Square against a charge, the Firing Line against artillery and lobs, Burn against heals.
- G6 rows for the Firing Line and the Square (links on and off, paired seeds; their breakers).
- The drop-2 table (smoke size) with G1's baseline probes for drop 2's changed baseline cards (A18.17.14's G1
  reading: unchanged cards that replace them). Report in `docs/signatures/reports/d2-gates.md`.
- Tuning waits for X2; your smoke rows before it are for finding broken things, not numbers.

### 6.8 ART-2: pose clips

On a machine with the art pipeline (`docs/art-round/COMMON.md`; Blender), as drop 1's `docs/signatures/art-1.md`:
Gunpowder (W2) the Fusilier's `kneel_fire` and `square`, the Cuirassier's `charge`, the Wall Gunner's `aim`
(optional), the Voltigeurs' `hop_back` (optional); Industrial (W3) the Carbineer's `kneel_fire`, the Steam Golem's
`charge`, the Iron Mantlet's `shield_lock`, the Sapper's `burrow` and `surface`; the Mammoth Matriarch's `stomp_walk`
(optional). Judge each beside its neighbours at game scale before reporting done.

### 6.9 AUDIO-2: sounds

Sound ids for the drop-2 tells, registered in `src/audio/sounds.ts`: Burn's crackle, Focus's rising drill, the
Backstep hop, the Sapper's dig, underground rumble and surfacing crack, the Overrun trample, the Hydra's Rampage roar,
the Spotting flare, the Square forming, the Grand Marshal's "Forward!" call. Short, distinct, tested in a busy battle
for fatigue.

## 7. The lead's rulings before X2 (2026-12-24)

The open questions in the drop-2 reports (`docs/signatures/reports/d2-*.md`) are answered below. X2 itself waits for
drop 1's switch-on (R4); M19 (golden 19) is the lead's, also after R4.

**CONTENT-2** (its "decisions within the plan" are all confirmed):
- Confirmed:
  - The Steam Driller's range 50, so its Phalanx works.
  - The Flare Spotter's `spotting` family.
  - The Highlander's Frenzy at the Minotaur's numbers.
  - The Grand Marshal's War Cry (every 10 s, 200 lu, 8 allies, +20% pace and +15% damage for 4 s).
  - The Bronze Cannon's siege numbers.
  - Raiders name melee stoppers only.
  - The Trench Mortar's single counter (a G3 question on X2).
  - The Carbineer squares up too.
  - The showpieces keep drop 1's lines.
- **Stale live texts:**
  - The texts are wrong today: the Drummer Boy 15% (data 25%), the Bagpiper 130 lu and 20% (140, 35%), the Mesmerist
    15 s (12 s), the Clockwork Tinker 8 s (7 s).
  - CONTENT fixes them as live string fixes, with a test that reads each number from the data, as drop 1's
    `signatures.drop1.test.ts` does.
- **`plainLevy` strips `focus`.** Done here: f1-tune2, `src/content/compile.ts`. No levy template carries it, so no hash
  moves.
- **The Ranks comment** is back on `formation?`, above the drop-2 fields (`src/contracts/content.ts`, cosmetic).
- **G2 pre-read:** noted. Read again on X2's matrix. Names change only on that matrix.

**GATES-2:**
- **Probes for Gunpowder and Industrial:** the lead picks them by hand in `G1_PROBES[2]` once C2's changed list is final
  on X2. The rule is the first unchanged card of the slot's group in the age; with none, the closest group's card,
  reported as such.
- **`short.medieval` stays** drop 2's G5 Short format (Short War from Stone has no drop-2 age), with Standard beside it.
- **A negative Square value** is tuning first (T2: its `vsChargeBp`, `fireRateBp`, `speedBp`). It becomes a rule
  question for K2 only if no number gets it to +2.
- **No tunnel raid report.** The tunnel scenario covers G2, and the Sapper (Industrial) is not on a new player's early
  path.
- **From AI-2's notes:** `stripSignatures` also drops `units[].burrowed`, and `sigOffContent` sets the book's
  `spotting` to null, so "AI off" is fully off on drop 2. GATES-2 does both before T2.

**SIM-A2** (all twelve readings confirmed as built):
- Focus resets on the attacker. The base is no Focus target. The step count stops at the cap.
- Burn: the larger burn wins its credit; the ticks are exact on the 0.5 s grid and skip the pipeline but for shields
  and Mail/Hardened; Burn comes only from attacks.
- Rampage applies to every multi-target area, and only the troop's own kills count.
- Spotting reads timed statuses only.
- `healBp` is clamped.
- DESIGN's Burn row now says step 6, the status pass, where the regen pulse really is.
- Item 12's Fire Arrows (research) will need its own path into `applyBurn` when it is built.

**SIM-B2:**
- Confirmed:
  - Backstep only from melee ahead.
  - Leapers trigger it, which G2's "Backstep against fast melee and leapers" wants.
  - Last Stand reaches a tunneler at 50% as a power.
  - The trample cadence; G1 watches it.
  - A Square braces against Overrun.
- **Foe auras still reach a tunneler underground:** kept (small). DESIGN's Tunnel row says so.

**VIEW-2:**
- **The 11 drop-2 effect ids** are now in DESIGN A18.17.10. Keep `designIds.ts`'s hunk.
- **Real-sim scenes:**
  - K1, K2 and C2 are in `main-ipy06f` since round 7, so VIEW-2's follow-up adds `r.burn`, `r.tunnel` and the rest to
    `real.ts`.
  - It then re-runs `signatures2.test.ts` and the sigfx captures at `?dev=1&sig=2`.
  - It checks the Backstep's x over `hopMs` and that Focus counts from 1.
- **Burn numbers** merge per troop for 1.1 s, as built.

**AI-2:**
- **The Square's end:** built only if G2's Square scenario still shows chargers dying in Squares with rule 8 (T2).
- **Powers on a tunneler:** left at full value. It is rare.
- **The Generals' styles:** after T2, if the War Plans give Boomsworth Spotting guns.
- `foeOnMyHalf` stays.
- **The three failing rows,** measured again on the merged F1 tree (drop 1, tier VII, 400 matches a row):

  | Row | Drop 1 | Live | Ruling |
  |---|---|---|---|
  | `line_ball`, Short | 50.5% [45.6, 55.4] | 17.8% [14.3, 21.8] | **a drop-1 matter over the 45% ceiling.** It goes to the owner with the held balls (`docs/signatures/reports/f1-sim.md`, "The held balls: facts for the owner's decision"); its ablation is in that report |
  | `cover_ball`, Short from Medieval | 67.5% [62.8, 71.9] | 71.5% [66.9, 75.7] on the live rules | **a live exploit drop 1 does not cause** (G5's +2 reading passes). SIG-AI's shield-ball answer does not reach the Medieval start: a live AI job, not a drop blocker |
  | `raider_rush`, Short from Medieval | AI-2: 35.0% (n = 40) | | drop 2's content moves it (52.5% on drop 2, the same with AI-2's rules off): **T2's** |

## 8. Fix round F2 (2026-12-25): what drop 2's release-size run 1 says, and the fixes

GATES' first release-size table for drop 2 (`main-ipy06f` 8e45d24, drop 2 against drop 1; the summary is
`docs/signatures/reports/gates.md`, "Drop 2's release-size table, run 1", and the whole table is
`reports/d2rel1/reports/sig2-release/gates.md`) passes G9, SIG and LEG and fails the rest:
- **G1:** 6 of 16 rows pass.
- **G1P:** 1 of 3 probes passes, and three changed baseline cards have no probe.
- **G5:** 12 rows fail. **G6:** 13 rows fail. **G7:** 7 rows fail. **G8:** 2 rows fail.
- **G2-G4:** read drop 1's matrix, so they are not drop 2's yet. Three kinds went unjudged: Spotting, Overrun's
  answers and Focus against a summoner.

F2 is T2's first round. It is planned like F1 (PLAN.md section 10): the lead takes the sim, the AI and the numbers;
F2-CONTENT takes the content text and the renames; F2-GATES fixes its tools and runs the re-check. Drop 2's switch-on
(R2) still waits for drop 1's (R4).

### 8.1 The lead's decisions

1. **X2 now, on drop 1's F1e numbers.** This replaces section 4 for the matrix only.
   - `generated/counters.sig2.json` is generated from `main-ipy06f` 4b84628 or later (drop 1's F1e tree). The lead
     regenerates it with every tuning commit: since F1e, every lever is read on its own regenerated matrix (a stale
     matrix misread the Hunting Wolves by 34 points).
   - If drop 1's release run 3 moves a drop-1 number, the matrix is regenerated once more and the rows that move are
     re-read.
   - Golden 19 (M19) still waits for R4.
2. **Run 1 is re-read before any lever is judged.** Drop 2 inherits F1e's two-pass de-phase and its seeded coins,
   which moved drop 1's rows by several points. Round 1 re-reads every G1, G1P and G6 row on the F1e tree with X2's
   matrix. The levers in item 4 are first candidates, not results.
3. **G1's probes, by hand (`G1_PROBES[2]`).** The tool's three picks stay. Where a group has no unchanged card, the
   same-group card is played as today's card (`today: true`, the pattern drop 1 used for the Hoplite, probed by the
   Shield Bearer):

   | Changed baseline card | Probe |
   |---|---|
   | Fusilier | Blunderbuss |
   | Riveter | Coal Miners |
   | Carbineer | Bomb Bowler |
   | Corsair | Highlander (today) |
   | Cuirassier | Dragoon (today) |
   | Steam Golem | Steam Tractor (today) |

4. **Card levers** (first candidates; each is read on its own regenerated matrix, the paired row at 1,000 matches here,
   then at release size on a cloud round):

   | Card | Run 1 (drop 2 − drop 1) | First lever | Next lever |
   |---|---|---|---|
   | Steam Driller | +19.7 | Focus +30% → +20% a hit, cap ×2.5 → ×2.0 | damage −10% |
   | Voltigeurs | +10.5; Backstep against fast melee 50.5% (64.0% with Backstep off) | Backstep every 5 s → 8 s | hop 60 → 45 lu |
   | Dragoon | +9.5; the Gunpowder Heavy rows (item 7) | Hardened 9 → 6 | HP −5% |
   | Lindworm | +8.8 | Burn 15% → 9% a second | 3 s → 2 s |
   | Steam Tractor | −9.2; Harpoon Gunner against it 86.0% (band 65-85) | damage 65 → 75 | HP 1,200 → 1,300 |
   | Highlander | −8.0 (Frenzy replaced its 25% resist to shots) | Frenzy damage +30% → +45% | HP 360 → 390 |
   | Iron Mantlet | +5.2; `shield_ball` (item 7) | Cover 2,500 → 2,000 bp | its reach 60 → 50 lu |
   | Bronze Cannon | +3.9 [1.0, 6.8] (live −14.9) | none before round 1's re-read | interval 5.0 → 5.3 s |
   | Riveter | Coal Miners probe +8.5 (too weak: Shatter replaced its ×1.5 first hit) | damage 42 → 46 | a ×1.25 first hit |
   | Carbineer | Bomb Bowler probe −9.2 (too strong), while the Fusilier's probe passes | none before a re-read beside `revert.carbineer` | damage −8% |

   Every changed number reaches F2-CONTENT for the card text (the strings test reads them from the data).
5. **The raiders are tuned, not held back.**
   - The Powder Monkey reads −29.4 and the Dispatch Rider −24.0.
   - The hold-back order (A18.17.12, owner-approved) takes the raid off the early ages' raiders first. Holding back
     raiders 4 and 5 while 1-3 keep their raids would break that order: that is the owner's call.
   - The pull goes both ways: as deck cards both raiders are far too weak, yet `raider_rush` wins 44.3% in
     `short.medieval` (ceiling 25%). Raising HP alone would feed the rush.
   - Levers: HP (drop 1's raiders took it) for the fight, and `vsBaseDamage` (today ×2) against the rush.
   - Target: both G1 rows within bounds and `raider_rush` ≤ 25% in `short.medieval`. Drop 1's own rush row is measured
     beside it, so the share drop 2 adds is known.
   - If no pair of numbers holds both, the owner gets the facts and two options: hold back raiders 4 and 5 out of order,
     or keep the raids and accept the rows.
6. **The Square, numbers first** (section 7's ruling).
   - What goes wrong: run 1's Square adds −0.2 and −0.1 in G6, and loses its G2 scenarios with or without the Square
     (8.7% against 9.7%). Its +50% only counts while the charger is still running in. After the charge lands, the
     halved fire rate costs the line more than that bonus ever gained.
   - First numbers: `fireRateBp` 5,000 → 10,000, `vsChargeBp` 5,000 → 10,000 and `triggerLu` 160 → 200.
   - Target: G6 +2 to +8 for the Fusilier and the Carbineer, the G2 Square scenarios ≥ 60%, and `line_ball` under its
     ceiling (item 8). A stronger Square also makes the line ball stronger.
   - If no numbers reach that, the lead adds a K2 rule: a charge's multiplier does not apply to a Square member (today
     the Square braces against the charge's knockback, not its blow). It acts only where `links.square` exists, which
     is drop 2. DESIGN's Square row follows.
7. **The held balls and Heavy rows: ablation first, as drop 1's decision 4.**
   - **`shield_ball`, Standard** (+12.7 over drop 1): an ablation at 200 matches an entry, with these entries:
     - links off;
     - the Iron Mantlet's Cover off;
     - each changed Gunpowder and Industrial card reverted, one at a time;
     - the bots' drop-2 rules off.

     The cause's owner then fixes it: the Iron Mantlet's numbers, or the bots' shield-ball answer, which is the lead's
     AI work in this round.
   - **The Gunpowder Heavy rows:** mono Anti-heavy against mono Heavy reads 50.0% (live 86.3%), and mono Heavy against
     tier VII 51.3% (ceiling 35%). Each Gunpowder heavy (Dragoon, Cuirassier, Grand Marshal) is reverted in turn in the
     lane rows at 400 matches. The Dragoon's Hardened lever is expected to cover both.
   - **Cuirassier against Corsair:** 34.9%; G8 asks ≥ 65%, and the Cuirassier is one of the Corsair's named counters.
     The duel is run on drop 1 content, with `revert.corsair` (its pull 20 → 40 lu) and with `revert.cuirassier`. The
     lever follows the cause: the Corsair's pull goes to 30 lu, or the hook stops pulling a charging troop.
   - **Gunpowder camp Bell** (−6.0, band ±5): re-read after the Heavy fix.
   - **Live debt, reported with drop 1's, no job:**
     - Drop 1's three counter duels at 85.8-86.7%.
     - `siege_turtle` at 0% in every format: every turtle loses every game to tier VII on live content too.
8. **`line_ball` is judged as a held-ball ceiling.**
   - A18.17.17 put the line ball "in the turtle band and ≤ `formation_ball`". Reading the band's floor (35%) as a pass
     mark is wrong for an exploit proxy: a proxy cannot fail by being weak.
   - The reading from now on is the held balls' (PLAN.md 10.1, decision 4): ≤ 45% and within +5 points of
     `formation_ball` in the same format. The +5 is the same noise allowance the held balls have; both rows play 400
     matches.
   - On run 1 this fails only `short.medieval` (14.8% against 6.5% + 5). DESIGN A18.17.17 is corrected to say so.
9. **Spotting never fires, by geometry.**
   - A mark comes from a troop within 200 lu (the Flare Spotter) or 20 lu (Sunder) of the enemy it marks. The guns
     stand within about 100 lu of that troop. So a marked enemy is almost never beyond the guns' 440 lu, and the 100 lu
     of extra reach never matters (0 Spotting shots in both scenarios).
   - First the lead counts Spotting shots in real games: G1 rows with the Flare Spotter beside the Trench Mortar, the
     Coehorn Crew and the Bronze Cannon.
   - If there is under one per match, the flare reaches the enemy's back rows: the Flare Spotter's range goes
     200 → 400 lu and its damage 17 → 12, with its mark unchanged. It then becomes a changed card with a G1 row and a
     new text (F2-CONTENT).
   - F2-GATES' Spotting scenario gets a set-up where the guns stand behind the marker, so the row can fire at all.
10. **The formations (G6).**
    - **Firing Line:** the Fusilier's +1.9 [−0.3, 4.1] is inside the noise of +2. Re-read in round 1; if still under,
      `links.firingLine.damageBp` 2,000 → 2,500.
    - **Wedge:** the bots field one charger card per age, so the swap-out rows cannot show a Wedge. G6 takes forced rows
      (chargers in threes), as drop 1 did. Under +2 at release size, drop 1's Wedge decision applies: the owner decides.
    - **Phalanx:** a forced row of Steam Drillers alone has nothing to link behind. The forced row fields Iron Mantlets
      in front.
    - **Shield Wall:** the Iron Mantlet's −1.7 is re-read after its Cover lever.
    - **Breakers:** a breaker cannot cut a formation worth 0, so the breaker rows are re-read once their formations
      have value.
11. **The unjudged G2 rows get rules** (F2-GATES).
    - **Overrun's answers:** no tramples is the right outcome against braced and large troops. The row passes when
      Overrun takes ≤ 2 points from the answer (on against off; run 1: 33.8 against 33.8, and 20.8 against 15.7). The
      Matriarch's plain strength is G2's matrix row. She has no Stone answer on live content either: live debt, reported.
    - **Focus against a summoner:** a summon that dies to one hit resets Focus, which is the counter working. The row
      passes when Focus adds ≤ 2 points against the summons (run 1: 29.5 against 29.5). What is left of the Tinker's
      score is the Driller's own strength (item 4).
12. **G2 family scenarios that fail with the family on and off alike** (the Firing Line against lobs: 0.0% and 29.2%)
    are not the family's fault: the named counter loses either way. They are renamed on X2's final matrix
    (F2-CONTENT), and F2-GATES checks that the scenario's sides cost the same.
13. **G3 and G4 are read on X2's final matrix** with drop 1's rule (PLAN.md 10.1, decision 9): what live content
    shares goes on the owner's list; what drop 2 causes is renamed or retuned.
14. **The stale live texts** (section 7: Drummer Boy, Bagpiper, Mesmerist, Clockwork Tinker) are fixed now as live
    string fixes, by F2-CONTENT.

### 8.2 Order, machines and exit

```
F2a (parallel, now)  F2-GATES: the tool fixes (8.3)      F2-CONTENT: the stale live texts
                     F2-LEAD: X2 on the F1e tree; the diagnostics (items 5-9); first candidates at 1,000 matches
F2b                  cloud round 1, release size, on the lead's candidate commit (every G1, G1P and G6 row; G5
                     short, full and short.medieval; G7 lane and Standard exploits; the duels; the kinds)
F2c                  the lead's round 2 on round 1's reading, then cloud round 2 (the rows that moved); round 3 only if needed
F2d                  F2-CONTENT: renames, Weak lines and every changed number's text on the final X2 matrix; G2-G4 re-read
F2e                  F2-GATES: drop 2's release-size run 2, the re-check (five shards); then the owner's list
R2                   after drop 1's R4: M19, REVIEW, the owner's video, the switch-on (section 3)
```

**Machines.**
- **This machine:**
  - F2-LEAD's sim and AI code, and the candidate rows at 1,000 matches (through `S/bin/heavy.sh`, as in F1e).
  - F2-CONTENT's strings and tests (light).
  - F2-GATES' tool work and the small checks of it.
- **Three cloud machines for the lead's confirmation rounds.** Each round is a commit of the lead's plus a go file
  F2-GATES writes from the lead's batch list, in run 1's shard format. About an hour a round; two or three rounds. Two
  machines also work, with longer rounds.
- **Five cloud shards for F2e**, as run 1.

**Exit for F2** (then R2 as section 3):
- **G1:** every row within ±3 of 0 or of its drop-1 row at release size, with its 95% CI within ±6. The six probes
  within ±3 of their drop-1 rows.
- **G2:** passing on X2's final matrix after the renames, with items 11 and 12's rules.
- **G5:** per items 5, 8 and 7 (`siege_turtle`).
- **G6:** per items 6 and 10.
- **G7 and G8:** per item 7.
- **G9:** within +15%.
- Every red row is fixed or goes to the owner with the lead's reading.

### 8.3 Briefs

Every brief assumes only the repo. Read first: `CLAUDE.md`; this section and section 2; GATES' run-1 table (above);
DESIGN A18.17.16 and A18.17.17 (with offsets); PLAN.md section 10 for the drop-1 patterns.
- **Branches:** each track works on `f2-<track>` from `main-ipy06f` at or after this plan's commit. It commits at
  least every 45 minutes.
- **Reports:** each track keeps `docs/signatures/reports/f2-<track>.md` (`git add -f`).
- **What must not change:** live play, drop-1 play and goldens 01-18. Golden 19 is not recorded in F2.
- **Before each commit:** both `tsc` projects, `eslint` on your paths, vitest on what you touched, plus
  `src/sim/test/golden.test.ts` and `src/content/test/signatures.test.ts`.

#### F2-LEAD (the lead): sim, AI and the numbers

1. X2 on the F1e tree (`npx tsx tools/counters.ts --signatures 2`), committed with the first candidates; regenerated
   with every tuning commit after.
2. The diagnostics, each at its smallest size that decides:
   - the raider pair with drop 1's rush row (item 5);
   - the Square's numbers on G6's forced rows and the G2 Square scenarios (item 6);
   - the `shield_ball` ablation and the Heavy reverts (item 7);
   - the Cuirassier and Corsair duel (item 7);
   - the Spotting count (item 9).
3. The card levers (item 4) as candidates at 1,000 matches. Each cloud round then commits the best values and sends
   the batch list to F2-GATES for the go file.
4. The rules, only if numbers fail:
   - the Square's charge rule (item 6), in `src/sim/`, inert without `links.square`;
   - the bots' shield-ball answer, or the raiders' play (item 7), in `src/ai/`, reading the book's drop-2 facts so live
     and drop-1 play stay identical.
5. DESIGN A18.17.17 and section 8 kept current; `docs/decisions.md` entries; the owner's list in plain words.

#### F2-CONTENT: the content text and the renames

1. **Now:** the stale live texts (item 14) as live string fixes, with a test that reads each number from the data, as
   `signatures.drop1.test.ts` does.
2. **With each of the lead's tuning commits:** every changed number in `card.<id>.sig.desc`, `strong` and `weak`,
   following `docs/copy-guide.md`. This includes the Flare Spotter's new text if item 9 changes it.
3. **On X2's final matrix:**
   - the G2 renames (items 11 and 12), each with its reason in the Weak line;
   - the G3 and G4 readings (item 13): live-shared rows for the owner's list, drop-caused rows renamed or sent to the
     lead for numbers.
4. Report the six drop-2 G2 family scenarios as they read after the renames.

#### F2-GATES: the tools, then the re-check

Before cloud round 1:
1. `G1_PROBES[2]` as item 3.
2. The judging rules: `line_ball` (item 8), Overrun's answers and Focus against a summoner (item 11). Each with a test.
3. G6:
   - forced rows for the Wedge (chargers in threes) and the Phalanx (Steam Drillers behind Iron Mantlets);
   - a note on each swap-out row when the formation never formed in it.
4. The Spotting scenario with the guns behind the marker (item 9); a Spotting-shot count per match in `balance`'s card
   results.
5. G7 and G8:
   - the lane rows at 400 matches;
   - the duels with their drop-1 value beside them;
   - cost-matched sides in the G2 family scenarios (item 12).
6. Each round's go file from the lead's batch list.

Then drop 2's release-size run 2 (F2e, five shards) on the merged F2 tree, and the table in `reports/gates.md`.

### 8.4 F2-LEAD's readings (2026-12-25, local rows at 400 matches)

These amend 8.1 where they differ.
- **Run 1's G1 rows were mostly the stale matrix.** Run 1 read drop 2 on drop 1's matrix, so the bots' counter picks
  did not know drop 2's cards. On X2 the same cards move by up to 20 points (the Powder Monkey −39.2 → −24.3 at
  today's HP; the Voltigeurs +4.2 → +11.4 at a slower Backstep). The levers are read on X2 only, against fresh drop-1
  rows on the F1e tree.

  | Card | Drop 1 now | Run 1 |
  |---|---|---|
  | Powder Monkey | −6.9 | −9.8 |
  | Dispatch Rider | +0.4 | +3.6 |
  | Voltigeurs | +0.4 | −6.2 |
  | Dragoon | −3.9 | −3.9 |
  | Steam Driller | −3.9 | −3.9 |
  | Iron Mantlet | +4.6 | +3.7 |
  | Bronze Cannon | −17.4 | −14.9 |

  The probes' drop-1 rows: Blunderbuss −2.5, Coal Miners −4.0, Bomb Bowler −2.5.
- **The Corsair keeps today's hook** (item 7). Cuirassier against Corsair reads 69.2% on drop 1 and 36.1% on drop 2.
  With the Corsair reverted it reads 70.6%; with the Cuirassier reverted, 34.9%. A pull of 25 lu still reads 63.3%.
  So the pull stays 20 lu and the Corsair's rules do not change: it needs no probe, and it shows today's text under
  its Hook chip.
- **The Square already braces against the blow.** `damage.ts` takes a charge hit on a Square member at ×1, so item 6's
  rule exists. The Square's G2 scenarios moved only from 9% to 17% with the strongest numbers tried, because they
  played 2 Cuirassiers (300 gold) against 3 Fusiliers (225 gold) in melee. They also read none of the content's own
  Square numbers (the `line.<card>` variant wrote the starting values over them; F2-GATES fixed both). Cloud round 1
  takes fire rate 10,000, vs charge 10,000 and trigger 200 lu. If G6 stays under +2, drop 1's Wedge decision applies:
  the owner decides.
- **Spotting: a mark now draws a spotter's fire** (6c6e8cf). Spotting still adds +0.0 in the lane. The fights are
  compact, so a marked enemy is almost never beyond a gun's own range: 0.10 spotted shots a match with the rule, 0.19
  with a 400 lu flare aimed at the back rows. The Flare Spotter keeps its numbers. The G2 row is judged on the
  marker's value (≥ +2), and Spotting's own share is reported. Both +0.0 rows (Industrial's share, and Medieval's
  Sunder) go to the owner, with a design pass on the family after F2.
- **The raiders and the rush** (item 5).
  - HP lands the raiders' G1 rows: the Powder Monkey at HP 340 reads −6.0 against drop 1's −6.9.
  - The rush is what binds. `raider_rush` in `short.medieval` reads 36.0% at today's HP (drop 1: 16.0%), 78.0% at the
    candidate HPs, and still 46.0% with the base damage cut to ×1.3.
  - The cause is the bots: they answered a raid with turrets only. The tunnel's gate guard now also fires for an
    unblocked raider (e5b19be, drop-2 content only). With it, the candidate tree reads 29.0% [23.2, 35.6].
- **The `shield_ball` ablation** (Standard, 100 an entry): drop 2 on the F1e tree reads 25.0%, against 49.0% on the
  live rules. Run 1's +12.7 over drop 1 is gone on X2, so no lever. Cloud round 1 re-reads it.
- **The Carbineer's probe is the Carbineer itself, played as today's card.** Both unchanged Industrial ranged cards
  (the Bomb Bowler and the Trench Mortar) are its named counters, lobs that punish its lines and Squares. The Bomb
  Bowler row (+10.3 against drop 1's −2.5) stays as info.

### 8.5 Cloud round 1's reading and round 2 (2026-12-25)

Cloud round 1 measured db310fb (f2-gates cd239d0, table `reports/f2r1/reports/sig2-release/gates.md`). Against run 1:
G1 9 of 16 (was 6), G1P 3 of 5, G5 47 of 52 (40), G8 22 of 22 (20), G2 240 of 267 on drop 2's own matrix.

**What round 1 settled:**
- The Steam Driller, Dragoon, Lindworm and Steam Tractor rows; the Carbineer's self probe; Cuirassier against Corsair
  (70.6%).
- `raider_rush` in `short.medieval` at 23.3% [19.4, 27.6].

**Round 2** (f2-lead 5b68f969, matrix sig2-08564c53; local rows at 1,000 matches on each round's own matrix):
- **Drop 2's chargers charge at +25% pace.** The Gunpowder lane row (mono Anti-heavy against mono Heavy, 22.1%; drop 1
  84.8%) is Grenadiers against Cuirassiers, script against script. Reverting the Cuirassier gives 83%. By charge pace:
  +0% gives 83%, +25% gives 80%, and a run-up of 160 lu gives 22%. With +25%:
  - the lane reads 75.5%;
  - the Cuirassier probe reads −2.3;
  - the Steam Golem probe moves from −6.4 to −2.6.
- **Other numbers:**

  | Card | Change | Local row | Drop 1 |
  |---|---|---|---|
  | Highlander | HP 330 | +1.0 | +1.0 |
  | Grand Marshal | War Cry every 8 s | −3.6 | −1.0 |
  | Voltigeurs | damage 18 | −1.8 | −1.3 |
  | Iron Mantlet | Cover 1,500 | about +7 | +3.0 |

  The Iron Mantlet reads about +7 at every Cover from 1,500 to 1,800, so its Cover is no longer the lever; the cloud
  re-reads it. The Coal Miners probe reads −1.0 with the Riveter unchanged.
- **The shield ball is not the drop's.** At 400 matches the Corsair's pull moves nothing (45.9% at 25 lu, 43.0% at 40,
  43.0% at 20). The ablation at 200 an entry:
  - drop 2 reads 47.5% and the live rules 49.0%;
  - no single drop-2 change moves it beyond ±4.5.

  Drop 1 lowered the ball in Standard (24.9%), and drop 2's late ages bring it back to the live game's level, under
  the 45% ceiling at 400 (43.0%). It is reported, not tuned.
- **The Bronze Cannon** reads −10 to −12 against drop 1's −15.5 whatever its interval: a weak card made less weak, on
  the owner's list.
- **Noise, reported:** the Full War casts-per-stay median reads 1.0, but its mean is 2.04 against live's 2.10 (a median
  flip). No research reads 30.9% against a 30% ceiling, with live at 29.5%.

**The raiders: the owner's call** (8.1 item 5).
- On a fixed matrix their rows move smoothly with HP. Powder Monkey: 340 → −13.7, 370 → −9.7, 400 → −0.7. Dispatch
  Rider: 410 → −4.8, 440 → +5.9.
- Each regeneration moves the raiders' own counter rows, so the rows flip between about −15 and +4 at nearby HPs.
- The HP that lands both rows (370 / 420) lifts `raider_rush` in `short.medieval` to 38.8%. Base damage at ×1.5 or
  ×1.25 (today ×2) still reads 33.8% and 36.8%.
- So no pair of numbers holds both. Round 2 keeps round 1's HPs (340 / 385), where the rush passes. Cloud round 2
  measures the hold-back beside it (both raiders on today's rules: their G1 rows and the rush), so the owner chooses on
  release-size numbers:
  - **(a)** keep the raids and accept rows a few points off;
  - **(b)** hold back raiders 4 and 5, out of the approved order (A18.17.12 takes the early ages first).

  The lead recommends (b) for drop 2. The raid works in late, shooter-heavy ages as a rush the bots cannot answer.

### 8.6 Cloud round 2's reading (2026-12-25)

Cloud round 2 measured 3665de6 (f2-lead 6efc1d5c on main-ipy06f; table `reports/f2r2/reports/sig2-release/gates.md`
on f2-gates d9980c5).
- **G1:** 11 of 16 (round 1: 9). The Voltigeurs, the Highlander and the Bronze Cannon now pass.
- **Still out** (drop 2 − drop 1):

  | Card | Gap |
  |---|---|
  | Powder Monkey | +5.7 |
  | Dispatch Rider | +5.6 |
  | Iron Mantlet | +4.3 |
  | Grand Marshal | −3.8 |
  | Armoured Car | +3.1 |

- **G1P:** 4 of 5. Only the Steam Golem probe (today's Steam Tractor) fails, at −4.8.
- **The Gunpowder lane:** 75.0% with the chargers at +25% pace.
- **G8:** 22 of 22.
- **The shield ball:** 43.3%, under the ceiling; it is the live game's level (8.5).

**The raiders, both options measured** (8.5):
- **(a) Keep the raids:** card rows +5.7 and +5.6; `raider_rush` 24.5% [20.5, 28.9].
- **(b) Hold back raiders 4 and 5,** on the hold-back's own regenerated matrix (sig2-acbf0930), locally: card rows +1.0 and −2.2 (1,000 matches); the rush, still spamming today's two cards, 15.0% [11.8, 18.8] (400).
- The cloud's hold-back column (72.5%, +7, +14) played (a)'s matrix. There the bots read the two cards as raiders that only melee stops, and the raid guard, which keys on the raid ability, never fired.
- The lead recommends (b). The owner decides, because it holds back the two latest raiders before the early ones.

**The Industrial camp's Final Bell row** reads −13.0 (drop 1 −4.7) and first failed in round 1. These all read −10.5 to
−12.8:
- Spotting off;
- the hold-back;
- the Square at its design numbers;
- drop 1's matrix in place of X2.

The row plays Industrial's baseline deck, which holds no raider and no gun that spots. GATES bisects it per baseline
card, with links off and with the de-phase off.

**Item 8's Sapper fixes are in:**
- the Weak line and the tunnel caption (f2-content af7b44c9);
- the tunnel scenario's guard at the gate and the age's own base, the stack reported, and G3 reading the scenario (f2-gates 4af66c7).

Both named counters now pass (G2 243/267, G3 36/40). Three Sappers still get about half their raid past one guard of
Commons, so `tunnel_stack` is built for drop 2's release run 2.

**Round 3 waits for the owner's raider answer,** because holding the raiders back regenerates the matrix:
- the Iron Mantlet's HP (its Cover no longer moves it);
- the Grand Marshal and the Armoured Car (both just over);
- the Steam Golem's run-up;
- the camp lever from GATES' bisection.

**The Industrial camp row, found** (GATES' bisection at the gate's 1,000 seeds, f2-gates 632cbaa):
- The Steam Golem's Momentum is most of the gap: reverting it moves the row from −13.0 to −7.6. The Riveter's Shatter
  adds the rest: reverting both reads −3.4, a pass.
- The Carbineer, the links and the de-phase play no part.
- The lead's earlier 400-match reads were set against a 1,000-match reference; on the same 400 seeds drop 1 itself
  reads −13.3.

Read on the camp row and the Steam Golem probe:

| Golem's charge pace | Camp row | Probe (drop row; drop 1 +1.7) |
|---|---|---|
| +25% (as in round 2) | −13.0 | −3.1 |
| +10% | −11.4 | −2.1 |
| a 160 lu run-up | −9.5 | — |
| +0% | −6.5 | +1.9 |

So round 3 takes the Steam Golem at +0% charge pace: a run-up-gated ×2 charge hit with knockback, no faster run. That
lands its probe. It leaves the camp row 1.5 points over ±5, and the rest of that gap is the Riveter's Shatter, which
no number may touch (the levy). That remainder goes to the owner. SIG-CONTENT words the Momentum keyword so it does
not promise every charger a faster run.

### 8.7 Round 3 (2026-12-25)

**The owner's answer** (`docs/owner-queue.md`, main-ipy06f 6e08463a): option (b). Drop 2's two late raiders, the Powder
Monkey and the Dispatch Rider, are held back. Each keeps today's card under its Raider chip, and its raid waits for a
later round. Drop 1's balance list is fixed in the first round after drop 1's switch-on.

**Round 3's numbers** (`drop2.ts`; content `8fd22de2`, X2 regenerated as `sig2-902857be`):

| Card | Round 2 | Round 3 | Why |
|---|---|---|---|
| Powder Monkey, Dispatch Rider | raid, HP 340 and 385 | held back (`HELD_BACK`) | the owner's answer |
| Steam Golem | Momentum at +25% pace | Momentum at today's pace | the camp row and its probe (8.6) |
| Iron Mantlet | HP 420 (today's) | HP 380 | its row read +4.3 |
| Grand Marshal | War Cry every 8 s | every 7 s | its row read −3.8 |
| Armoured Car | Hardened 12 | Hardened 11 | its row read +3.1 |

- The levers are sized from round 2's gaps and are not read locally: cloud round 3 measures them, all at once on the
  hold-back's matrix.
- Item 15's merged matrix `counters.m15.sig2.json` moves with drop 2's content, so it is regenerated in the same
  commit.
- The drop-2 hash pins in `merge15.test.ts` and `signatures.drop3.test.ts` move from `05253a87` to `8fd22de2`. Those
  files are re-pinned by the orchestrator at the merge.
- **SIG-CONTENT's texts** (f2-content):
  - delete the two held-back raiders' `card.<id>.sig.desc` strings;
  - word the Momentum keyword so that it no longer promises a faster run;
  - the Grand Marshal's 7 s, and `kw.warCry.rule` if a range in it no longer holds;
  - the Armoured Car's 11;
  - the drop-2 test's pins: the changed-card list without the two raiders, and the Golem's charge pace.
- **Cloud round 3** (GATES' go file `tools/gates/f2-round-3.json`) reads the same table as round 2.
  - If every changed card lands, the matrix is final. SIG-CONTENT then renames the named counters on it (job 3, with the two held-back raiders' counters), and GATES runs drop 2's release run 2 (F2e).
  - The Industrial camp row's 1.5-point remainder (the Riveter's Shatter) goes on the owner list as reported, unless round 3 closes it.

### 8.8 Round 3's reading and release run 2 (2026-12-26)

Cloud round 3 measured a89f0b8 (GATES' summary `docs/signatures/reports/f2r3-gates.md`; the table
`reports/f2r3/reports/sig2-release/gates.md` on f2-gates 488579e5). It played 206,800 matches, and none crashed.
- **The hold-back worked:** `raider_rush` reads 14.0% in `short.medieval`.
- **Three of five levers landed:** the War Cry every 7 s, the Armoured Car at Hardened 11, and the Steam Golem at
  today's pace (its probe reads 0.0).
- **The Iron Mantlet overshot:** HP 380 reads 10.3 under drop 1's row.
- **The Carbineer's self probe** reads −3.1, 0.1 outside ±3.

**The Iron Mantlet at HP 410.** Each HP was read on its own regenerated X2. The drop row is at release size
(2,000 matches); drop 1's row is +3.0 [1.0, 5.1].

| HP | Drop row | Against drop 1 | Where |
|---|---|---|---|
| 380 | −7.3 [−9.4, −5.2] | −10.3 [−13.2, −7.5] | cloud round 3 |
| 400 | −4.0 [−6.1, −2.0] | −7.1 [−9.9, −4.2] | local |
| 410 | +0.5 [−1.6, 2.6] | −2.5 [−5.4, 0.3] | local, both readings pass |
| 420 | +4.2 [2.1, 6.3] | about +1.2 (drop row only) | local; round 2's cloud read +7.3 on the raiders' matrix |

- **The slope is the card's own.** Regenerating X2 moves only the Mantlet's own row and column (all 252 pairs that
  changed between 380 and 400), and they move smoothly. On the hold-back's matrix the row climbs 11.5 points from 380
  to 420, about 0.3 points per HP. Round 3's 14.6 also held round 2's raider matrix.
- **410 passes both readings:** against 0 (+0.5) and against drop 1 (−2.5). By these four points, an HP from about
  402 to 425 passes one reading or the other, and 410 passes both. The seeds are fixed, so release run 2 re-plays this
  row exactly.
- **What else the HP moves.** The Mantlet plays only where a plan fields it. The bots fight with the baseline, whose
  Industrial Infantry Common is the Riveter. So the HP can move these rows: its own G1 row, G6's Shield Wall and the
  Phalanx's forced row, the G5 and G7 proxies that field a Cover troop, and the matrix (G2-G4). Read locally at 410,
  release size:

  | Row | HP 410 | Round 3 (380) |
  |---|---|---|
  | G6 Shield Wall, the Mantlet's card row | −2.5 [−5.0, 0.1] | +1.4 [−1.1, 3.9] |
  | G6 Phalanx, forced row (Steam Drillers behind 2 Mantlets) | +0.9 [−0.1, 1.8] | +0.9 [0.1, 1.8] |
  | G5 `line_ball` and `formation_ball`, Full | 13.0% and 6.5%, the same wins | 13.0% and 6.5% |
  | G7 `shield_ball`, Standard (≤ 45%) | 42.3% [37.5, 47.1] | 38.3% (round 2, at 420: 43.3%) |
  | G2 and G3 (static, X2 at 410) | 240 of 267 and 35 of 40, the same rows | 240 of 267 and 35 of 40 |
  | G4 | the same 5 pairs; Coal Miners–Mantlet r = 0.984, Riveter–Mantlet 0.940 | 0.980 and 0.927 |

  Of these rows, none that passed in round 3 fails at 410. `shield_ball` rises with the HP but stays under its ceiling.
  The other proxies that field the Mantlet (`cover_ball`, `focus_wall` and `siege_turtle` in Standard and Full) were
  not read locally; release run 2 reads them.

**The Carbineer's self probe does not move with the Mantlet.**
- At HP 400 and at 410 it reads −3.05 [−5.03, −1.07]. Its cards, damage per gold and power use are bit for bit
  round 3's.
- Neither side of the probe fields an Iron Mantlet. A matrix row steers a bot only while its card is on the field.
- So release run 2 re-reads the same −3.05 on these seeds.

The lead's reading: the probe measures the Carbineer's formation.
- Its only drop-2 change is the `line` role, which brings the Firing Line and the Square.
- Since round 3's Golem charges at today's pace, its Firing Line lands in G6: +3.0 [0.7, 5.3], from −0.1. In the same
  round the probe moved from −0.3 to −3.05.
- G6 asks the formation to add at least +2, and the probe allows at most 3 over today's card. The two bands meet at
  about 3 points.

**Decision: reported, not tuned.**
- A Carbineer number would move the Industrial baseline, and with it every Industrial G1 row, the probes and the camp
  row, one step before the release run.
- The probe goes on the owner's list with this reading: 0.05 outside the bound, its interval inside ±6.

**The other rows round 3 left outside their bands.** None is tuned; each follows 8.1-8.7's rules.
- **G6's six formations under +2: report (the owner's list).**
  - The rows: the Wedge forced in threes (Cuirassier +0.8, Steam Golem +0.1), the Phalanx (+0.9), the Square
    (Fusilier +0.6, Carbineer +1.6) and the Shield Wall (+1.4; −2.5 at HP 410).
  - 8.1 items 6 and 10 and 8.4: a formation under +2 at release size falls under drop 1's Wedge decision, so the owner
    decides whether drop 2 ships it.
  - The Shield Wall has read between −2.5 and +1.4 in four tables and this read, through three Cover numbers and three
    HPs. No Cover number or HP tried has brought it to +2.
- **The Industrial camp's Bell: report (the owner's list).**
  - It reads −7.4 [−11.0, −3.8], 2.4 over ±5; drop 1 reads −4.7 on the same row.
  - 8.6 and 8.7: the Golem's share is taken, and the remainder is the Riveter's Shatter. The levy copies the Riveter,
    and a drop's tuning leaves the age's Infantry numbers alone.
  - The Mantlet is not in that deck, so its HP does not move the row.
- **`line_ball` in Full: report.**
  - It reads 13.0% [10.1, 16.7] against `formation_ball`'s 6.5% + 5. That is 1.5 over the +5 noise allowance of two
    400-match rows (8.1 item 8), with its interval reaching under the bound. It is 32 points under the 45% ceiling.
  - It rose from 9.3% in round 2, when the Golem's charge slowed. Its levers are the Square's and the Firing Line's
    numbers, and G6 wants those stronger, not weaker.
  - At HP 410 both rows win exactly as in round 3: the Mantlet does not move them.
- **The Bomb Bowler as the Industrial Square's breaker: report, with the Square.**
  - It reads value 17.5 against the neutral's −0.2. The neutral row says the Square is worth nothing in its own
    scenario, and a breaker cannot cut a formation worth 0 (8.1 item 10: breaker rows are read once the formation has
    value).
  - Each breaker stands beside a Steam Golem at full run-up, which makes the Square form. Beside a ranged breaker the
    Golem arrives alone, and the Square's value is its brace against the charge (a charge hits a Square member at
    ×1). Beside the neutral Riveter, melee decides.
  - So the other failing Square breakers read the same, and all of them failed in round 2 too: the Spark Scientist
    34.4, the Harpoon Gunner 17.4, the Trench Mortar 13.6 and the Gunpowder Grenadier 12.7. The Bomb Bowler joined
    them when the Golem's charge slowed.
  - Its G2 rows as the Carbineer's counter are SIG-CONTENT's job 3.

Also reported, as 8.5 and 8.7 ruled:
- **Reported, not tuned:** `shield_ball` Standard (the live game's level; 42.3% at HP 410), the Full War
  casts-per-stay median, and the no-research row.
- **Live or drop-1 debt:** `siege_turtle` at 0%, `line_ball` Short (drop 1's row) and the three A2.14 duels.

**X2 at HP 410 (sig2-745cfbe2) is drop 2's final matrix.** Every changed card lands or is reported.
- SIG-CONTENT's job 3 (8.7) renames the named counters on it: G2's three held-back-raider rows, the Riveter's G3 row
  and G4's Corsair–Powder Monkey pair.
- The bots read `signature.counters` in two places: the answers to Cover troops (`coverAnswers`) and the answers to a
  held line ball's stagger and Cover front (`lineAnswers`). So renaming a Cover or stagger card's counters moves play.
- Drop 2's Cover and stagger cards are the Iron Mantlet and the Steam Tractor, and their counters pass G2. No failing
  row's subject is such a card, so job 3 should change strings and the content hash but not play.
- 8.2's order stands: job 3 (F2d) lands first when it can, and release run 2's go file is then rewritten on the merge.
  If release run 2 runs first, G2-G4 are re-read after job 3, statically, with no batch.

**Release run 2 (F2e).**
- The go file is `tools/gates/release-run-d2-2.json`, a child of the commit it measures. The five-machine shard table
  is in `tools/gates/README.md`, "Drop 2 release run 2 (F2e): five machines".
- It plays all 58 release batches: round 3's 52, plus the Short B12 rows with their references, `sigrows` and the
  bench.
- The owner's list after it: the six G6 formations, the camp's Bell, `line_ball` in Full, the Square's breakers, the
  Carbineer's probe, `shield_ball` Standard, and the live and drop-1 debt above.

### 8.9 Release run 2's reading: F2 closes on its numbers (2026-12-26)

Release run 2 (F2e) measured 42707f3: round 3's tree with the Iron Mantlet at HP 410 (content `30643b66`, X2
`sig2-745cfbe2`). GATES' summary is `docs/signatures/reports/d2rel2-gates.md`; the table is
`reports/d2rel2/reports/sig2-release/gates.md` (f2e-gates 7d855884). It played all 58 batches, 263,480 matches, and
none crashed.

**What it settles.**
- **G1 passes, 14 of 14**, for the first time in drop 2. The Iron Mantlet reads +0.5 [−1.6, 2.6] (−2.5 against
  drop 1), as 8.8's local read said. The other 13 rows are round 3's, bit for bit.
- **G9 passes:** −1.0% per unit-tick, and Full War takes 645 ms (633 ms with the Legion) against 850 ms.
- **G8 (22 of 22), SIG and LEG pass.** WP: drop 2 moves no Stone, Bronze or Medieval War Path level (0.0 on all 30
  rows). RAID: raids deal over 30% of the loser's base damage in at most 3.0% of matches.
- **Every row 8.8 predicted at HP 410 read as predicted:** the Shield Wall −2.5, `shield_ball` Standard 42.3%, the G4
  Mantlet pairs 0.984 and 0.940, G2 240 and G3 35. The Carbineer's probe re-read −3.05.

**The decision: F2 closes on its numbers. Nothing is tuned, and no cloud round follows.**
- 8.2's exit: G1 passes. G1P's one red row and the red rows of G5, G6 and G7 are reported or debt by 8.1-8.8's rules,
  each with the lead's reading below. G9 passes. No row needs a number, and 8.8 gives F2e no one-number close.
- **G2's exit is "passing on X2's final matrix after the renames", so job 3 (F2d) is F2's last step.** It runs after
  F2e, as 8.8 allows. A card's `signature` is presentation (`stripPresentation` in `src/content/util.ts`): it is in
  neither X2's inputs nor the replays, so job 3 moves neither the matrix nor the sim. The bots read named counters
  only for Cover and stagger cards (`coverAnswers`, `lineAnswers`), and no failing row's subject is one (8.8). So
  G2-G4 are re-read statically, with no batch. **F2 closes with that re-read.**

**Every row outside its band.** No row is tuned now. Each row is one of three kinds:
- **job 3:** SIG-CONTENT renames it in F2d;
- **report:** it goes on the owner's list;
- **debt:** a live or drop-1 property, or a fix already planned for after a switch-on.

| Gate | Rows (F2e) | Ruling | Why |
|---|---|---|---|
| G1P | The Carbineer's self probe, today − drop −3.05 [−5.0, −1.1] (±3) | report | 8.8, now confirmed: bit for bit round 3's. It is 0.05 over, and its interval is inside ±6. It measures the Carbineer's own formations (the `line` role is its only change, and its Firing Line lands in G6 at +3.0). A Carbineer number would move the Industrial baseline under every Industrial row, the probes and the camp |
| G2 | 21 named counters failing since round 2 (counter–card): Blunderbuss–Corsair; Grenadier–Fusilier; Fusilier and Bagpiper–Cuirassier; Blunderbuss and Grenadier–Voltigeurs; Wall Gunner–Dragoon; Fusilier, Mesmerist and Highlander–Hussar; Wall Gunner, Grenadier and Voltigeurs–Grand Marshal; Carbineer–Riveter; Bomb Bowler–Carbineer; Harpoon Gunner and Steam Driller–Land Dreadnought; Bomb Bowler–Coal Miners; Riveter–Armoured Car; Spark Scientist–Alpine Climber; Alpine Climber–Spark Scientist | job 3 | Items 11 and 12: renamed on X2's final matrix, each with its reason in the Weak line |
| G2 | The held-back raiders' four counters: Corsair and Highlander against the Powder Monkey (42.3, 40.4), Riveter and Coal Miners against the Dispatch Rider (52.0, 37.4) | job 3 | 8.7: both raiders play today's cards, and no raid scenario judges them |
| G2 | The Matriarch's two counters: Spear Hunter 29.5, Boulder Hurler 41.5 | debt | Item 11: Overrun takes 0.0 and −0.9 points from them. This is her plain strength, which is live too (drop 1's list) |
| G2 | Spotting: the Warhammer Sergeant's Sunder mark adds +0.0 (≥ +2) | report, then debt | 8.4: both +0.0 Spotting rows go to the owner, and the family gets a design pass after F2. The Flare Spotter's own marker row passes at +2.9 |
| G2 | The six family scenarios: the Firing Line against a lob (Fusilier 2.0%, Carbineer 29.2%); the Square against a charger (25.6%, 26.9%) and against a leaper (25.0%, 31.5%) | job 3, then report | Item 12: the lob loses with the line on or off (3.0%, 29.2%). The Square adds 1.5 to 8 points, but the line still loses. Their named counters are renamed, and the rows are reported as they read afterwards (F2-CONTENT item 4) |
| G3 | Powder Monkey, Hussar, Riveter, Dispatch Rider | report (job 3 confirms) | Item 13: all four fail on drop 1's matrix too (run 1, `d2rel1`). They are cheap cards answered only by dearer ones, drop 1's live G3 pattern |
| G3 | Land Dreadnought: only the Trench Mortar answers it (78.2%, 75 gold) | report, then debt | Caused by the drop. On drop 1's matrix the Harpoon Gunner (64.0) and the Clockwork Tinker (55.1) answer it too. On X2 the Tinker reads 54.3, 0.7 under 55, and the Harpoon Gunner 49.3. Neither is a changed card, and the cheap answer remains. A number now would regenerate X2 under every Industrial row. The Harpoon Gunner's 15-point fall is traced in the first balance window after the switch-on |
| G4 | Coal Miners–Iron Mantlet 0.984, Coehorn Crew–Rocket Cart 0.977, Steam Golem–Steam Tractor 0.974, Iron Mantlet–Riveter 0.940 | report (job 3 confirms) | Item 13: all four are over 0.92 on drop 1's matrix too (0.935, 0.982, 0.967, 0.927 in run 1). They are look-alike pairs, for after the switch-on with design and ART |
| G4 | Corsair–Powder Monkey 0.943 | report | Both play today's rules in drop 2 (8.4, 8.7). No number may move a held-back raider or the Corsair's today's hook |
| G5 | `siege_turtle` 0% in all four formats | debt | 8.1 item 7: every turtle loses every game to tier VII on live content too |
| G5 | `line_ball` Short 26.3% against 20.5% + 5 | debt | This is drop 1's row, because Short War has no drop-2 age. It is on drop 1's list (PLAN 10.8) |
| G5 | `line_ball` Full 13.0% [10.1, 16.7] against 6.5% + 5 | report | 8.8: 1.5 over the noise allowance, with its interval reaching under it, and 32 under the 45% ceiling. Its levers are the Square's and the Firing Line's numbers, which G6 wants stronger, not weaker |
| G6 | Members under +2: the Wedge forced in threes (Cuirassier +0.8, Steam Golem +0.1); the Phalanx (+0.9); the Square (Fusilier +0.6, Carbineer +1.6); the Shield Wall (Iron Mantlet −2.5 [−5.0, 0.1]) | report: the owner decides (drop 1's Wedge decision) | Items 6 and 10, and 8.8. The lead recommends shipping all six, as drop 1 shipped its formations: a readable layer that rewards a player who forms them, and costs nothing unused. The Mantlet's `cover` role also makes it the front of the Drillers' Phalanx, and removing that role would move its G1 row |
| G6 | The Square's breakers: Trench Mortar 13.6, Bomb Bowler 17.5, Spark Scientist 34.4, Harpoon Gunner 17.4 (Industrial); Grenadier 12.7 (Gunpowder) | report, with the Square | Item 10 and 8.8: the Square is worth −0.2 and 0.0 in its neutral rows, so there is nothing to cut |
| G6 | The Phalanx's breakers: Alpine Climber 2.8, Steam Tractor 1.9 (neutral 1.8) | report, with the Phalanx | Item 10: a formation worth 1.8 cannot lose 5 points, so it passes only at ≤ 0. Under +2, its breaker rows follow the formation |
| G6 | The Industrial Wedge's braced breaker: Harpoon Gunner 6.0, cut 1.0 (neutral 6.9) | debt | Drop 1's Wedge finding (PLAN 10.8): the Wedge's second hit ignores Brace (`impacts.ts`). Its fix is planned for the first window after drop 1's switch-on, and it covers drop 2's Wedge too |
| G6 | The Firing Line's charger and leapers: Steam Golem 1.0 (cut 2.2 of 3.2), Alpine Climber 6.6 (it adds 3.4), Hussar 4.1 (cut 3.2 of 7.3) | report | The Firing Line has value (its members pass at +3.0 and +3.5). But every line card also gets the Square, which forms against any charging or leaping troop within 160 lu and takes priority (A18.17.5). So a charger or a leaper meets a braced Square, not a Firing Line. The chargers still win the fight (G2's Square scenarios read 25-31%). A18.17.5's Firing Line counter column ("chargers in the open, divers") is corrected to say so in the switch-on's docs pass. No number |
| G7 | `shield_ball` Standard 42.3% [37.5, 47.1], +17.4 over drop 1's 24.9% | report | 8.5: drop 2's late ages bring the ball back to the live game's level (ablation: drop 2 47.5%, live rules 49.0%; no single drop-2 change moved it beyond ±4.5). It is under its 45% ceiling and rises with the Mantlet's HP (38.3% at 380, 42.3% at 410, 43.3% at 420). Its lever after the switch-on is the bots' shield-ball answer, not the Mantlet |
| G7 | The Industrial camp's Bell Δ −7.4 [−11.0, −3.8] (±5; drop 1 −4.7) | report | 8.6-8.8: the Golem's share is taken. The rest is the Riveter's Shatter, which the levy copies, and a drop leaves an age's Infantry numbers alone |
| G7 | Full War casts per side per age stay: median 1.0 (mean 2.11; drop 1 2.0, mean 2.10) | report | 8.5: a median on a small count. The means match |
| G7 | No research against research, Standard: 30.9% [26.5, 35.6] (≤ 30%; drop 1 29.5%) | report | 8.5: noise, 0.9 over with an interval of ±4.5 |
| G7 | The three A2.14 duels at 85.8-87.0% (65-85) | debt | 8.1 item 7: the same on drop 1, and on drop 1's list |
| G10 | Pending | R2 | SIG-VIEW's captures and the owner's video |

**For the owner** (plain words, through the orchestrator; this replaces 8.8's list):
1. Every drop-2 card that changed now plays within 3 points of today's card, or of even.
2. The Carbineer's only change is its new line formations, and it comes out 3 points stronger than today's Carbineer,
   right at the limit. Weakening it would shift every Industrial card, so it stays.
3. **Your decision: the formations.** The bots seldom form them, so in bot games these add under 2 points: the Square,
   the two new chargers' Wedge, the Steam Driller's place behind the Iron Mantlet (the Phalanx) and the Iron Mantlet's
   Shield Wall. The Mantlet's wall even costs it about 2.5 points in bot games. The Firing Line adds about 3. A player
   who forms them on purpose gets more. The lead recommends shipping all of them, as drop 1 did. You can also switch
   any of them off.
4. Shooters behind shield troops win 42% against the hard bot in Standard War. That is about today's level and under
   the 45% limit, but above drop 1's 25%.
5. In Industrial, the last-stand camp's Final Bell swings 2.4 points more than allowed. The camp's soldiers copy the
   Riveter's new armour-cracking blow, and a drop never changes an age's basic soldier, so it stays.
6. A held ball of line infantry (Fusiliers and Carbineers) in Full War wins 13% against the hard bot. That is
   1.5 points more than allowed next to a normal formation ball, but far under the limit.
7. About 25 of the "strong against" names on the cards do not hold up, and they are being renamed, as in drop 1. A few
   cards have only expensive answers or play like another card, mostly as in today's game. The Land Dreadnought has
   only one good answer left, a cheap one (the Trench Mortar).
8. Spotting (the flares and marks that let guns shoot further) almost never matters in real fights. It gets a design
   look after this round.
9. Older things stay for later:
   - turtling at home loses every game against the hard bot;
   - the Mammoth has no answer that beats her;
   - three counter duels are a point or two too one-sided;
   - a braced spear line stops a charging wedge less well than it should, which drop 1's first balance pass fixes.

**Next steps for drop 2, in order.**

| # | Step | Owner | Needs | Rough size | Ends with |
|---|---|---|---|---|---|
| 1 | **Job 3 (F2d)** on `sig2-745cfbe2`. Rename the 25 failing named counters (the 27 less the Matriarch's two), each with its reason in the Weak line, following `docs/copy-guide.md`. Read G3 and G4 by item 13: the sorting above is the lead's, and job 3 sends any row it reads differently back to the lead. Report the six family scenarios and the Sunder row as they read. Change no Cover or stagger card's `counters` (the Iron Mantlet, the Steam Tractor, drop 1's Cover and Shove cards), so the bots play as F2e measured | SIG-CONTENT | this reading | about half a day, this machine (drop 1's 22 renames took one session) | the strings and their tests. The drop-2 hash moves and X2's inputs id stays `sig2-745cfbe2`; the orchestrator re-pins `merge15.test.ts` and `signatures.drop3.test.ts` at the merge |
| 2 | **The static G2-G4 re-read**: `gates --signatures 2 ... --no-gate` on job 3's merged tree over F2e's `reports/d2rel2` outputs. Plus a play check: the drop-2 AI tests, and the first 50 seeds of the Mantlet's G1 row and the Carbineer's probe replayed bit for bit against 30643b66. If anything differs, play moved, and the rows it touches re-run on one shard | GATES | 1 | about an hour, local, no batch | G2 passing except the Matriarch's two and any pair job 3 could not rename (reported). **F2 closes** |
| 3 | **The owner's list** above, in Danish, with one question: ship the six formations? | orchestrator, then the owner | 2 | one message | the owner's answer, before the video (PLAN 9's R1 rule) |
| 4a | **G10's captures**: every drop-2 tell at 844 × 390 and 1280 × 720, Lite and Reduce motion | SIG-VIEW | now | a few hours | G10's captures |
| 4b | **The War Path check** (R4's rule, PLAN 10.9): the Gunpowder (W4) and Industrial (W5) levels at Normal, drop 2 against drop 1, with the stand-in and the starter deck, by 10.9's ±10 rule and its bot-level lever | GATES, then the lead | now (a level variant for W4 and W5) | about 20,000 matches: one shard, or a local night | each level within ±10, or set through its bot level, or reported |
| 4c | **REVIEW: drop 2 in real play** (`?dev=1&sig=2`, 844 × 390 and 1280 × 720). Three reviews, as drop 1's R2: art (the tells at game scale next to their neighbours), UI (chips, the Strong and Weak lines after job 3, the card detail, captions, glyphs, the held-back raiders' today texts under their Raider chips) and play (the bots' use of Backstep, Tunnel, Focus, Burn, Overrun, Rampage, the Firing Line and the Square; the first Gunpowder and Industrial War Path levels). Each runs the copy guide and the AI-tells pass (`ai-tells.md` Part 8) | REVIEW | 1 merged | about half a day each, in parallel; then a short fix round (R2F's pattern) if any S2 | no S1 or S2 open |
| 5 | **Drop 1's R4** (its switch-on). Drop 2's M19 and switch-on wait for it (sections 3 and 4) | drop 1's lead, the orchestrator | drop 1's R3 | as PLAN 9 | `LIVE_SIGNATURE_DROP` 1, `SIM_VERSION` 11.0.0 |
| 6 | **M19: golden 19** on a drop-2 fixture copy (`tests/fixtures/signatures2.ts`): every drop-2 kind, the Firing Line and the Square | lead | 5 | 2-3 hours | golden 19 and its coverage test |
| 7 | **The owner's video** (`docs/signatures/video-2.md`, written on `video-1.md`'s pattern). About 2 minutes 15 seconds of real battles at phone size, each drop-2 mechanic once: Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting, the Firing Line, the Square, and the drop-1 families on drop-2 cards. Recorded on the tree REVIEW passed, after the owner's list is answered | the lead (script); the orchestrator (recording, cut, Danish words) | 3, 4a-4c | script 1-2 hours; recording and cut about half a day | the owner says go, or the changes go back to steps 1-4 |
| 8 | **The switch-on (R2)**, one commit by the lead, merged and deployed by the orchestrator. `LIVE_SIGNATURE_DROP` 2; `SIM_VERSION` 11.1.0 if goldens 01-18 keep their hashes, else 12.0.0; goldens re-recorded for the version string; the live hash pins. `counters.json` regenerated on drop 2, with `counters.sig2.json` and its lazy import gone and item 15's merged matrix (`counters.m15.sig2.json`) regenerated in the same commit. The AI's live regression re-recorded, `docs/signatures/release-2.md` with the owner's list, and the docs. Checks as PLAN 9's R4 (both `tsc`, `eslint`, the whole vitest suite, e2e, a build, and a smoke table on the switched content matching F2e's). Rollback: one revert. The exact steps: section 9 (DROP2-SWITCH-PREP) | lead, orchestrator | 6, 7 | about half a day plus CI | drop 2 live |

**Drop 1's numbers under drop 2.** Drop 2 sits on drop 1's numbers. A drop-1 number or rule that changes before drop
2's switch-on regenerates X2 and re-reads the rows it moves (8.1 item 1), and that takes a cloud round. Drop 1's first
balance window would do exactly that: the Destrier Knight, the Kennel Master, the War Elephant, and the Wedge's second
hit against a braced front. So the lead's order is drop 2's switch-on first, then one balance window for both drops:
drop 1's list and the levers of drop 2's reported rows, all on one regenerated matrix. If the orchestrator schedules
drop 1's window first, steps 6-8 wait for that cloud round.

### 8.10 Job 3, the static re-read and the lead's ruling: F2 closes (2026-12-26)

SIG-CONTENT ran job 3 (F2d) on X2's final matrix (sig2-745cfbe2), then GATES' static re-read over F2e's own batch
outputs, with no batch played. The report is `docs/signatures/reports/d2-job3-reread.md`, and the table is
`reports/d2-job3/reports/sig2-release/gates.md`. Both are on branch `d2-job3`.

**The renames.** 25 named counters lost on X2: 8.9's 21, and the held-back raiders' four.
- Drop 1's rule (F1 item 8) decided each one. A same-age card that wins on X2 (≥ 60) takes the name, by theme and then
  cost. G2's scenario stands in only where the matrix has no winner. A name with no card to take its place is dropped.
- No card names a card that names it back, and no Legendary answers a Common.
- **22 are renamed or dropped.**
  - The Corsair, the Armored Car and the Land Dreadnought keep the names that win (two, two and one).
  - The two line cards drop their lob.
  - The Grand Marshal names the Coehorn Crew and the Rocket Cart. Both win G2's front scenario (70.9% and 77.5%); no
    Gunpowder card beats him in a duel (they score 0.0 and 20.2 there).
  - The held-back raiders name the heavies that beat them in X2: the Cuirassier and the Dragoon, the Steam Golem and the
    Steam Tractor.
- **The Hussar's three stay**, pending the lead's ruling on reading 1 below.
- Every renamed card's Weak line names its counters with a reason. Nine Strong lines that named a card that beats them
  are rewritten, and each names only cards it beats on X2 (a test checks it).
- No Cover or stagger card's `counters` changed.

**The re-read.**
- **G2:** 255 of 260 named counters pass, 1 not judged (F2e: 240 of 267). The five that fail are the Matriarch's two
  (debt, 8.9) and the Hussar's three (reading 1).
- **G3 and G4:** F2e's rows exactly. Both read the matrix only.
- **The six family scenarios and the Sunder row:** as F2e read them (2.0-31.5%, and +0.0). `kinds.ts` picks their
  answers by field, not by named counter. They stay on the owner's list as 8.9 sorted them.

**Play did not move.**
- X2's inputs id stays `sig2-745cfbe2`, and drop 2's content hash stays `30643b66`.
- 8.9 expected the hash to move, but `hashedSlice` strips `signature`, so no pin moves (`merge15.test.ts` and
  `signatures.drop3.test.ts` pass unchanged).
- Goldens 01-18 pass, and so do the signature, AI and UI tests.
- The first 50 seeds of three rows replay identically on the renamed and unrenamed trees: the Iron Mantlet's G1 row,
  the Grand Marshal's, and the Carbineer's self probe.

**Two rows read differently from 8.9's sorting.** Neither needs a batch. By 8.9 step 1 both go back to the lead, and
the rulings are the lead's.
1. **G3, the Hussar.**
   - It is live-shared, as 8.9 says, but it is not a cheap card answered by dearer ones. No Gunpowder card scores 55
     against it, on X2 or on drop 1's current matrix, and it beats 16 of the age's 19 other cards.
   - The only G2 scenario it loses is to the Rocket Cart, which it beats in the duel (83.7) and names as its own counter.
   - SIG-CONTENT's suggestion: keep its three named counters as the tuning target, as drop 1 kept the Matriarch's, and
     put it on the owner's list as live debt.
2. **G4, the Iron Mantlet and the Riveter.**
   - The pair reads 0.940 on X2 and 0.918 on drop 1's current matrix (sig1-b0c59377). Run 1's 0.927 was read on the
     stale sig1-f8f8393c. So by item 13, drop 2 causes it, by 0.022, and item 13 says such a row is renamed or retuned.
   - No rename moves G4, and a number would regenerate X2.
   - SIG-CONTENT's suggestion: report it with the other look-alike pairs (two 50 g melee infantry Commons), for after
     the switch-on with design and ART.

A smaller choice, also the lead's: the Land Dreadnought now names only the Trench Mortar, the one card that scores 60.
8.9 traces the Harpoon Gunner's 15-point fall in the first balance window, so the lead could keep the Harpoon Gunner as
the tuning target instead, as the Hussar's names are kept. G2 would then fail one more row, reported with it.

**Whether F2 is closed: yes, by the lead's ruling below.** Job 3 left it open until the lead confirmed the Iron
Mantlet–Riveter pair and the Hussar's G3 reading as reported:
- Both are the lead's to rule. 8.2's exit needs the lead's reading on every red row, and reporting a row the drop
  causes is a deviation from item 13 that only the lead makes, as 8.9 did for the Land Dreadnought.
- Everything else meets 8.9's exit. G1 and G9 pass. G2 passes on X2's final matrix after the renames, except the
  Matriarch's two (debt) and the Hussar's three. Every other red row is reported or debt by 8.9's table.
- If the lead confirms both, F2 closes with no batch. If the lead wants a number for the Mantlet–Riveter pair instead,
  SIG-CONTENT suggests making it an item for the first balance window, on a regenerated matrix (8.1 item 1), rather
  than a round now. That route is the lead's to choose too.
- **The lead's ruling (2026-12-26): both readings stand as reported, and F2 is closed.** No batch, and no number now.
  The checks behind it are static reads of `counters.json`, `counters.sig1.json` and `counters.sig2.json`, and one
  duel probe on X2's own harness (summons and riders counted, `tools/counterDuel.ts`).
  1. **G4, the Iron Mantlet and the Riveter: reported, with the look-alike pairs.**
     - The pair sits on the 0.92 line in today's game too: 0.937 on the live matrix, 0.918 on drop 1's, 0.940 on X2.
     - Read like for like (without the Land Dreadnought and the Clockwork Tinker, whose live duels leave out the crew
       and the summons, and without the Sapper, whose Tunnel reads 50 against everyone on X2), it is 0.918, 0.907 and
       0.933. Drop 2 adds about 0.015 to today's reading.
     - What sets the two apart is outside G4: the Mantlet covers the troops behind it and fronts the Shield Wall and
       the Drillers' Phalanx, and the Riveter's Shatter breaks that wall (60.8, named in both cards' lines). That is a
       readable pick inside the age (item 58).
     - A number that pulls their profiles apart has to change whom one of them beats. That moves the Mantlet's G1 row
       (+0.5, landed at HP 410) and X2 under every Industrial row: a cloud round for 0.02 of correlation.
     - It goes with the four other pairs to design and ART after the switch-on (PLAN.md 10.1, decision 8).
  2. **G3, the Hussar: live debt, and its three names stay as the tuning target.**
     - The age has no answer to it on the live matrix either: the Corsair's 53.9 is the best, and the Hussar beats 15
       of its 19 age-mates at 60 (16 on X2). That is worse than drop 1's "cheap card, dearer answers" pattern, and
       drop 2 does not cause it: the Fusilier's Square lifts its name from 18.2 to 25.9.
     - Its names are a leaper's designed answers (a Square, a daze as it lands, a fury), and no card can take their
       place: none scores 60, and the Rocket Cart names it.
     - It goes on the owner's list beside the Matriarch. The Hussar's own numbers come first in the first balance
       window: one Gunpowder answer at 55 or more (G3), and its names toward 60. The Fusilier's name is read in G2's
       Square-against-a-leaper scenario (25.0% now), since the Fusilier's own line says a lone line loses to it.
     - First lever to try: its sabre's swing (job 3's probe: 60.5 against the Cuirassier, 25.0 at a 1.5 s swing). The
       Mesmerist's Strong line waits with it.
  3. **The Land Dreadnought names only the Trench Mortar. The Harpoon Gunner is its tuning target, not its name.**
     - A card names what wins whenever a winner exists, and the Trench Mortar wins (78.2, a cheap answer). The Hussar
       keeps losing names only because nothing wins against it.
     - The lead's duel probe found the cause of the fall: the crew bails out as two Carbineers, and in drop 2 they
       form a Firing Line. With the Carbineer's `line` role off, the Harpoon Gunner reads 64.0 and the Clockwork
       Tinker 55.1 against the Dreadnought, drop 1's values exactly (49.3 and 54.3 with it).
     - The lever, for the first balance window: the crew bails out without a formation role (its own crew unit, or no
       role for a unit spawned at a death). That leaves the Carbineer card alone (its probe is at −3.05). G3 then
       passes for the Dreadnought, and the Harpoon Gunner's name comes back.
     - Not now: it changes every match in which a Dreadnought falls and regenerates X2, so it needs a cloud round. If
       a drop-2 cloud round runs before the switch-on for any other reason, it goes in that round.
  4. **The lines.**
     - **The Wall Gunner.** Its card text (triple damage to armored and mech) and its Strong line (supports) are both
       true; the gap is its balance. The age's Anti-heavy loses to all three Gunpowder heavies: the Cuirassier 18.4,
       the Dragoon 31.9, the Grand Marshal 31.0 (35.3, 28.8 and 35.0 in today's game). Most of the Cuirassier row's
       fall is the Cuirassier's Momentum, not the Wall Gunner's 1.4 s aim. The review's duel probe on X2's harness
       (`counterDuelFor`, one card at a time put back to its drop-1 version) reads 18.4 with both drop-2 cards, 19.9
       with the aim taken off, 24.3 with today's Cuirassier and 33.8 (drop 1's) with both put back. So the aim costs
       1.5 against the drop-2 Cuirassier and 9.5 only against today's; against the Grand Marshal it costs 4.0, and
       against the Dragoon it helps (29.6 without it). It goes to the first balance window, which reads the lever on
       both cards and does not point it at the aim alone: the Wall Gunner should beat one of the three in its G2 front
       scenario with its G1 row inside ±3, and its Strong line then names that heavy.
     - **One wording fix now** (`card.wall_gunner.strong`). The line said "Supports behind the front ...: its long gun
       reaches them", but it shoots armored first and then the nearest, so it does not pick supports out from behind a
       front. It now reads "Supports such as the Drummer Boy, the Bagpiper and the Mesmerist: its long gun outranges
       them." (range 220 against 150, 150 and 170; the same three names).
     - **The Voltigeurs keep the Powder Monkey while its raid is held back** (83.5 on X2; fast melee is Backstep's
       answer). The round that ships its raid swaps it for the Hussar alone (63.3) in the same commit, and rewrites
       both raiders' Strong lines.
     - **For the switch-on's copy pass:** the two held-back raiders' Strong lines ("runs past them" holds only with
       the raid; held back, they fight what they meet), and the Mesmerist's "a Cuirassier wedge" (26.4; it beats the
       Blunderbuss, the Grenadier and the Highlander).
  5. **F2 is closed** on 8.2's exit, as 8.9 and this section read it. Item 7 below goes out with both bracketed
     sentences, the second one reworded, and one sentence on the Dreadnought's fix. The owner gets it in the Danish
     text below, which carries every drop-2 red row of 8.9's table. The one row it leaves out, `line_ball` Short
     26.3%, is drop 1's (Short War has no drop-2 age) and is already on drop 1's list (PLAN 10.8, owner item 6).

**For the owner's list** (8.9's list, item 7 replaced; plain words, through the orchestrator). With the lead's ruling
both bracketed sentences went in; the second is reworded (the pair is already close in today's game), and one sentence
on the Dreadnought's fix is added.
7. About 25 of the "strong against" names on the cards did not hold up, and 22 of them are now changed: each card names
   cards that beat it in the game's own fights (the Grand Marshal's two from behind a front line). The Hussar keeps
   its three, because no Gunpowder card beats the Hussar, in today's game too. It goes on the later list with the
   Mammoth. A few cards have only expensive answers or play like another card, mostly as in today's game. The Land
   Dreadnought has only one good answer left, a cheap one (the Trench Mortar): its crew now bails out as a firing line,
   and the first balance pass brings back its second answer, the Harpoon Gunner. The Iron Mantlet and the Riveter, the
   two cheap Industrial foot soldiers, play a little more alike than in today's game, where they are already close.

**The owner's list as the owner reads it** (the lead's final Danish text, 2026-12-26, after review; the orchestrator
sends it as written). It is 8.9's list with item 7 above, in the owner's reading order:
- what drop 2 is: 38 of the 40 troops get their signature, and the Powder Monkey and the Dispatch Rider play today's
  cards, as the owner chose (8.7), with their raid in a later round;
- items 1, 2, 4, 5 and 6, then item 7 as four lines (the renames, the Hussar, the Land Dreadnought, the expensive
  answers and look-alike pairs with the Iron Mantlet and the Riveter), then items 8 and 9;
- one added line for G7's two small report rows (no research 30.9%, and the casts per age, whose mean matches drop 1);
- item 3's question last, with G2's family scenarios beside it (the line still loses to chargers and leapers, in a
  Square or not; the two lobs it used to name lose to it, with the Firing Line on or off: 2.0% and 3.0%, 29.2%
  and 29.2%), and the lead's recommendation.

> Den store balancetest af drop 2 er færdig, og ingen tal skal rettes nu.
>
> 38 af de 40 tropper i Gunpowder- og Industrial-alderen får hver sin særlige evne. Powder Monkey og Dispatch Rider
> spiller som i dag, som du valgte. Deres raid kommer i en senere runde. Mammoth Matriarch, Hydra og Lindworm får også
> hver et nyt trick. Der kommer to nye formationer: Firing Line, hvor skytter side om side rammer hårdere, og Square,
> hvor linjen slutter sig sammen mod ryttere, der stormer, og tropper, der springer.
>
> Det viste testen:
>
> 1. Alle kort, vi har ændret, spiller nu lige eller højst 3 point fra dagens udgave.
> 2. Carbineer er lige på grænsen. Dens eneste ændring er de nye formationer, og den bliver 3 point stærkere end i
>    dag. Gør vi den svagere, flytter det alle kort i Industrial. Derfor bliver den, som den er.
> 3. Skytter bag skjoldtropper vinder 42 % mod den svære bot i Standard War. Det er omtrent som i dag og under
>    grænsen på 45 %, men over de 25 % i drop 1.
> 4. I Industrial svinger lejrens Final Bell 2,4 point mere end tilladt. Lejrens soldater kopierer Riveters nye
>    slag, der knækker rustning, og et drop ændrer aldrig en alders almindelige soldat. Derfor bliver det.
> 5. En klump af linjeinfanteri (Fusiliers og Carbineers) vinder 13 % mod den svære bot i Full War. Det er 1,5 point
>    over det tilladte, men langt under loftet.
> 6. Omkring 25 af kortenes navne på, hvem der slår dem, holdt ikke. 22 af dem er nu skiftet, så hvert kort nævner
>    kort, der faktisk slår det i spillets egne kampe.
> 7. Hussar beholder sine tre navne, selv om de ikke slår den endnu. Intet kort i dens alder slår den klart, heller
>    ikke i dagens spil. Den kommer først i den første balancerunde, efter drop 2 er slået til, sammen med Mammoth
>    Matriarch.
> 8. Land Dreadnought har kun ét godt svar tilbage, det billige Trench Mortar. Harpoon Gunner slår den ikke længere,
>    fordi besætningen, der hopper ud, når den falder, nu danner en Firing Line. Samme balancerunde retter det, så
>    Harpoon Gunner igen slår den.
> 9. Nogle få billige kort kan kun slås af dyrere kort, og nogle kortpar spiller meget ens, mest som i dagens spil.
>    Iron Mantlet og Riveter, de to billige fodsoldater i Industrial, spiller lidt mere ens end i dag, hvor de
>    allerede ligner hinanden. Det tager design og grafik sig af senere.
> 10. Spotting (blus og mærker, der lader kanoner skyde længere) betyder næsten aldrig noget i rigtige kampe. Det
>     får et designkig efter denne runde.
> 11. To små tal om botterne ligger lige uden for grænsen, men inden for tilfældighederne. En bot, der aldrig forsker,
>     vinder 31 % mod en, der gør (grænsen er 30 %). Botternes brug af kræfter i Full War ser lidt lavere ud på ét
>     mål, men gennemsnittet er som i drop 1. Ingen af dem kræver en ændring.
> 12. Ældre ting venter til senere: at gemme sig hjemme taber altid mod den svære bot, Mammoth Matriarch har intet
>     kort, der slår hende, tre faste dueller er et point eller to for ensidige, og en spydlinje stopper en
>     stormende kile dårligere, end den skal. Det sidste retter drop 1's første balancerunde.
>
> Mit ene spørgsmål: Skal formationerne med? Botterne danner dem sjældent. Mod botter giver Firing Line omkring 3
> point, mens Square, Wedge (for Cuirassier og Steam Golem), Phalanx (Steam Driller bag Iron Mantlet) og Shield Wall
> giver under 2. Iron Mantlets Shield Wall koster endda omkring 2,5 point. Linjen taber stadig til ryttere, der
> stormer, og tropper, der springer, også i formation. Granater, som skulle slå linjen, gør det ikke, heller ikke uden
> formation. En spiller, der danner dem med vilje, får mere ud af dem. Jeg anbefaler at tage dem alle med, som i
> drop 1. Du kan også slå enkelte fra. Svar "alle med", eller skriv hvilke der skal fra. Jeg skal bruge dit svar, før
> vi optager videoen til dig.

**Next steps:** 8.9's steps 1 and 2 are done, and so is F2. Step 3 (the owner's list) goes out now, as the Danish text
above, with the one question (ship the formations). Steps 4a-4c do not wait for it: REVIEW's UI pass reads the new
Strong and Weak lines, the Wall Gunner's reworded one included, and the copy-pass lines in the ruling's item 4. The
first balance window after the switch-on takes, beside drop 1's list: the Hussar (first, with the Matriarch), the
Dreadnought's crew, and the Wall Gunner against the heavies.

## 9. The switch-on (R2) as steps

Written by DROP2-SWITCH-PREP (2027-01-02, `docs/reports/cloud-drop2-switch-prep.md`) from a rehearsal on a scratch
tree: drop 1's steps (PLAN section 9 R4) taken as written on 511548c7e, then these steps on top. This section is section
3's R2 and 8.9's step 8 spelled out; where it and row 8 differ, this section is the newer reading. Everything the
switch-on needs is on the tree behind the switch, so the commit changes two constants, the version, the generated files
and the pins in step 5. On the rehearsal every other failure was a test that read the live content as an older drop or a
tool fault; those are fixed on the tree and hold with the switch off and on.

**Before.** Drop 1 is live (PLAN 9 R4 merged and deployed), REVIEW's step 4c has no S1 or S2 open, the owner has
answered 8.9's list (the formations) and seen the video. The two raiders stay held back, as the owner ruled: Powder
Monkey and Dispatch Rider (`HELD_BACK` in `src/content/raw/signatures/drop2.ts`, `released` stays as it is). Drop 2 adds
no new cards (`newUnits: []`).

1. **Start from green, and record the smoke table's first half.** A checkout of the tree REVIEW passed, with
   `main-ipy06f` merged: `npm ci`, `npm run typecheck`, `npm run lint`, `npx vitest run`, all green with
   `LIVE_SIGNATURE_DROP` 1. Every matrix fresh: `for a in "" "--signatures 0" "--signatures 2" "--merge15 --signatures
   2" "--shogun --signatures 2"; do npx tsx tools/counters.ts $a --check; done` prints no stale file (a stale one is a
   commit of its own before R2). Until the switch no command writes `counters.sig1.json`: if live content or the sim
   changed since drop 1's switch-on, copy `counters.json` over it and prefix its `inputHash` with `sig1-`. Then the
   smoke table's first half: `npx tsx tools/sim-cli.ts balance --signatures 2 --cards voltigeurs,highlander
   --card-format w1.gunpowder --no-mirror --no-scenarios --matches 60 --out /tmp/pre --no-gate`.
2. **The constants** (`src/content/raw/signatures/index.ts`):
   - `export const LIVE_SIGNATURE_DROP = 2;`
   - `export const LIVE_OVERLAYS: readonly SignatureOverlay[] = [drop1, drop2];` with `import { drop2 } from './drop2';`
     next to drop 1's import. Both overlays, in that order: without `drop2` every test file fails at import.
3. **The version** (`src/sim/replay.ts`): `export const SIM_VERSION = '11.1.0';`. On the rehearsal goldens 01-19 kept
   their play (`src/sim/test/golden.test.ts` green at 11.1.0), so the minor step applies; if a golden moves on the day,
   the version is `12.0.0` and the golden is re-recorded in the same commit. Stored replays read "Recorded on an older
   build".
4. **The generated files.** The counter input hash carries `SIM_VERSION`, so every matrix goes stale by its hash alone:
   `for a in "" "--signatures 0" "--signatures 1" "--merge15 --signatures 2" "--shogun --signatures 2"; do npx tsx
   tools/counters.ts $a & done; wait` (about 18 minutes on 4 cores on the rehearsal), then the same loop with `--check`
   prints no stale file.
   - `counters.json` becomes drop 2's matrix. `counters.sig0.json` and `counters.sig1.json` become drop 0's and drop 1's
     own at 11.1.0; both are mandatory now (`counterFileFor` throws for a drop below the live one without its file, and
     the tools measure drop 2 against drop 1, `referenceContent`).
   - `counters.m15.sig2.json` and `counters.shogun.sig2.json` are regenerated (their hash carries the version too).
   - `counters.sig2.json` stays, with its import and its `2:` entry in `SIGNATURE_COUNTERS` (`src/content/drops.ts`). No
     build reads it while drop 2 is live, but once drop 3 is live drop 2 is below it and needs its own file again
     (as `counters.sig1.json` does in this step). Row 8's removal would only have to be undone then.
5. **The pins that move** (each takes the value the failing test prints). The rule is drop 1's: a failing test may move
   only if it pins the live hash or something recorded on live content; any other failure stops the commit. The list on
   the rehearsal (26 vitest failures before the fixes of step 6; these 14 remain, all of this kind):
   - the live content hash, drop 1's → drop 2's (`effad0e1` on 511548c7e) in `src/content/test/signatures.test.ts`
     ("keeps the live content hash" and "compiles the live content from the live tables": `LIVE_HASH`; "is off": the
     constant, now expected at 2), `merge15.test.ts`, `shogun.test.ts`;
   - `upgradePaths.test.ts`, the default overlay's hash (`a0f43f93` on 511548c7e);
   - the live match recordings: `src/tutorial/test/ui3Inert.test.ts` (2) and `src/render/test/signatures3.hash.test.ts`
     (live and liveReachOff);
   - `src/meta/test/levelStepOff.test.ts` (2) and `levelStepOn.test.ts` (1), the opponents picked on live content;
   - `src/app/test/boardRules.test.ts`: add the new pin its message asks for (`effad0e1.11.1.0.b2`), and do not raise
     `BOARD_RULES_VERSION`.
   The recorded drop-0 matches (`src/ai/test/signatures.live.test.ts`, the AI's live regression, and
   `signatures3.identity.test.ts`) do not move: they play drop 0 by name on its own matrix, so row 8's "AI's live
   regression re-recorded" is not needed.
6. **Already done on the tree (DROP2-SWITCH-PREP), nothing to do on the day.** The tests that read the live content as
   an older drop now name it, and the tools handle a merged drop above the live one: `signaturePolish.test.ts` (2),
   `drop2Fix.test.ts`, `src/sim/test/a17.test.ts` (the Sapper), `targeting.test.ts` (the reviewer's trace),
   `signatures.drop2.schema.test.ts`, `signatures.drop2.test.ts` (the matrix prefix), `tools/test/proxies.test.ts` (the
   shield ball has no Shield Wall front in Gunpowder once the Highlander has Frenzy), `mint.switch.test.ts`,
   `signatures.switch.test.ts` (drop 3 is always merged), and `matrixFreshness` in `tools/signatures/report.ts`, which
   threw for a merged drop. In e2e: the budget's target check allows the keyword chip's 28 px pill (it carries a 48 px
   target), the Card detail's control cap counts the rule chips apart (at most 2), and the album's place test brings a
   row into view instead of trusting 1,400 px.
7. **Checks before the commit:** `npm run typecheck`, `npm run lint`, `npx vitest run` (green after step 5),
   `npm run build`, and the whole Chromium e2e suite (`npx playwright test --project chromium --trace off`, about 40
   minutes; 808 tests, 17 skipped, on the rehearsal all green after step 6).
8. **The smoke table's second half:** step 1's command without `--signatures 2`, into `/tmp/post`. The two
   `balance.json` files hold the same results and differ only in `createdAt`, `durationMs`, `avgMatchMs`, `title`,
   `params.cardFormat` and `params.signatures`.
9. **The rows to read on the switched live content** (bars as drop 1's 8b): for each age, mono Anti-heavy against mono
   Heavy at equal level and with the Heavy side a card level up (at least 70% each) and mono Heavy against tier VII (at
   most 35%): `npx tsx docs/signatures/reports/drop1-modern-lane/laneRows.ts w1.<age> 60001 500 /tmp/lane-<age>.json`
   (`LANE_DROP` unset reads the live drop) for the eight ages; Gunpowder and Industrial are the ones drop 2 changes, and
   their pre-switch reading is in the report. The report's one worry, Gunpowder with the Heavy side a level up (69.6% at 250 seeds), reads 70.3% and 72.3% on two blocks of 500 (60001, 70001): it passes, with little to spare. Also mono Anti-heavy (the Bazooka Trooper) against tier VII in
   `w1.modern`, at most 35%. A row that fails stops the switch-on until the lead reads it.
10. **In the browser** (`npm run play`, 844 × 390 and 1280 × 720): a fresh save plays matches 1 to 3; a maxed save
    (`?tester=1`, Everything unlocked) plays a Standard War through Gunpowder and Industrial and War Path Gunpowder L2
    and L8; the card details and the album show Gunpowder's and Industrial's chips and Strong and Weak lines; Powder
    Monkey and Dispatch Rider keep today's stats and text under their Raider chip; the drop's sounds play.
11. **The docs:** DESIGN A18.17's status line for drop 2, PLAN-2 section 3's R2 row, `docs/PROGRESS.md`,
    `docs/decisions.md`, the release notes `docs/signatures/release-2.md` with the owner's list (8.9) and A15.20's risk
    note. Saves need nothing. The preview's storage (`ageborn.sig2/`) stays and nothing reads it.
- Rollback: one revert commit (`LIVE_SIGNATURE_DROP` 1, `LIVE_OVERLAYS` [drop1], `SIM_VERSION` 11.0.0, the regenerated
  matrices back).
