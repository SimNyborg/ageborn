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
