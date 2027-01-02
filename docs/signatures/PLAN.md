# Signatures drop 1: the parallel build plan (queue items 51 and 52)

Owner approval 2026-12-08 of `docs/design-history/item51-signatures.md`: the direction, the raider safeguard with its
hold-back order, and drop 1 (Stone, Bronze and Medieval with the Legion). **The spec is `docs/DESIGN.md` A18.17**
(rules, numbers, roster, gates); B15.3 lists the contracts. This plan splits drop 1 (about 38-46 agent-days) into
tracks that can run in parallel without touching each other's files. The lead (Track SIG-LEAD) keeps it current.

S = `/tmp/claude-0/s/448263306536/scratchpad`. Main tree and integration branch as in `docs/art-round/COMMON.md`.

## 1. What is already in place (2026-12-15)

| What | Where | Commit |
|---|---|---|
| The design, single source of truth | `docs/DESIGN.md` A18.17 (and A2.6, A2.7, A16.17, A18.2, A18.12, B3, B15.3) | 8ee0b2c |
| The drop-1 contracts (types only, no behaviour change) | `src/contracts/{content,sim,events,observation}.ts` | 8ee0b2c |
| A no-op mapping of the new events (so the exhaustive switch compiles) | `src/render/eventMapper.ts` | 8ee0b2c |
| This plan and one brief per track | `docs/signatures/` | 2a2a8ac |
| SIM M1: the formation pass, Momentum, Cover (the coverage rule), Hardened, Shatter, Shove, with their events | `src/sim/**` (see `reports/lead.md`) | c14c9f0 to 3c34b18 |
| CONTENT C1-C5: the switch `contentFor({ signatures })`, the schema, the drop-1 rows and strings, `counters.sig1.json` | `src/content/**` | 2091820 (merge) |
| VIEW tasks 1-4: the tells, effects, glyphs, overlay and staging (live content draws nothing new) | `src/render/**`, `src/visuals/**` | 6cb45fd (merge) |
| ART W1 and the Legion's model and sheets | `art/blender/units/**`, `public/art/units/**` | 1323434, 0ccc52b (merges) |
| The keyword glyph data, readable by UI | `src/core/keywordGlyphs.ts` | 9493f21 (merge) |
| GATES task 1: `--signatures <n>` in the tools | `tools/**` | a16d896 (merge) |
| AI tasks 1-2: the signature book and the threat estimates | `src/ai/**` | b95ae70 (merge) |
| SIM M2: Raider and Plunder, War Cry statuses, the siege range and Aimed Shot checks, the Wedge (and the Phalanx and Pack hit tests), the Firing Line and the Square (built, off in drop 1) | `src/sim/**` (see `reports/lead.md`) | 8d8aca3 to a3adc1b, docs ec2a87c; merged a806138 |
| SIM M3: the Legion's testudo and squads of four (SIM-B) | `src/sim/**` (see `reports/simb.md`) | 90c1b7b; merged eda76a2 |
| UI tasks 1-5: the dev switch, the chips, the Strong/Weak lines, the card detail, the captions | `src/ui/**`, `src/i18n/ui.en.json` | merged 272a452 |
| VIEW job 2: pose loops, icon puppets, the dev page, real battles | `src/render/**`, `src/visuals/**` | merged b2dea3f |
| AI tasks 3-6: the Legion's answers, Cover first, pairs and holds, War Cry timing, Plunder's gold kept back (no raid guard) | `src/ai/**` | merged f90e55b |
| GATES tasks 2-6: the G5 proxies, the G2 scenarios, the static gates, the gate table; G9's time per unit-tick | `tools/**`, `reports/gates.md` | merged fab2ad0, 782f152 |
| G9: a cheaper formation pass and one object shape for units and attack states (identical results) | `src/sim/**` | 310a7fa |
| SIM M4: golden 18 on the drop-1 fixture (every kind and formation, with a test that counts them) | `src/sim/test/`, `tests/fixtures/signatures1.ts` | 625892b |

## 2. Rules for every track

1. **The release switch (A18.17.13).** Until drop 1 ships, the live game, its content hash, stored replays, the counter
   matrix and goldens 01-17 behave exactly as today. Every drop-1 row and table lives in the content overlay
   (`src/content/raw/signatures/`), and every new behaviour (sim, AI, view, UI) acts only when the content carries
   the new fields. Live content never does. Prove it on every commit: `src/sim/test/golden.test.ts` green, and the
   live `content.hash` unchanged (CONTENT's test).
2. **`SIM_VERSION` stays 10.0.0** until the switch-on commit, which sets 11.0.0 (the lead's).
3. **The sim, AI, content, meta and core stay pure and deterministic** (CLAUDE.md, DESIGN B2, B3): integer maths, the
   seeded RNG only, no `Date`, no floats in stat maths, the B3 order (A18.17.13). Layering is enforced by lint and
   the import-graph test.
4. **Content is data; strings go through i18n; art goes through the ArtProvider and the manifests.** No hard-coded
   card ids in rules: read the content's fields (`cover`, `raider`, `formation`, `signature`, ...).
5. **Git (COMMON.md 2).** Work only in your worktree, commit only on your branch, never push, never rebase, never
   touch another branch. `git merge main-ipy06f` before each milestone commit. End every commit message with the two
   attribution lines. Never change `package.json` or the lockfile without a request.
6. **Durability (COMMON.md 0).** Commit at least every 45 minutes (small, green; "WIP backup" commits are fine for
   work that cannot change the game). Keep your report `docs/signatures/reports/<track>.md` current and commit it
   (it sits under a `reports/` ignore rule: `git add -f`). Message the orchestrator (`SendMessage` to `main`) with the
   commit hash at every milestone and at least hourly.
7. **The machine (COMMON.md 3).** Heavy jobs go through `S/bin/heavy.sh <TAG> <command...>`: tsc, vitest, eslint,
   production builds, and (since 2026-12-21) deterministic match batches, balance runs and duels, whose results do not
   depend on the load (only their wall time does). `S/bin/quiet.sh <TAG> <min> "<what>"` is for timing only: G9's
   bench, frame time, memory, first paint, in short batches. Screenshot batches through `S/bin/capture.sh`; Blender
   through `S/bin/blender_run.sh`. While `quiet` or `e2e` is held by someone else, start no Blender run, capture batch
   or page load. After a full test run, `S/bin/clean_vitest_tmp.sh`. Never delete `/tmp/code-sign`, `/tmp/claude-0` or
   `/tmp/tsx-0`.
8. **Tests before each milestone commit:** the tests of what you touched, `npx tsc -p tsconfig.json --noEmit`,
   `npx tsc -p tsconfig.node.json --noEmit`, and `npx eslint` on your paths (typecheck and lint may show errors in
   other tracks' unfinished files: filter to yours). UI and view changes: Playwright screenshots at 844 × 390 and
   1280 × 720.

## 3. The tracks

| Track | Agent | Worktree, branch, ports | Owns (exact) | Brief |
|---|---|---|---|---|
| **SIM** | SIG-LEAD (the lead) | `S/wt-sig`, `sig`, 8185-8187 | `src/sim/**`; `src/contracts/**`; `tests/fixtures/signatures1.ts` (new); `src/sim/test/golden/18-*.json`; `docs/DESIGN.md`; `docs/signatures/**` (plan, briefs, `reports/lead.md`) | `sim-1.md` |
| **CONTENT** | SIG-CONTENT | `S/wt-sig-content`, `sig-content`, 8188-8190 | `src/content/raw/signatures/**` (new; delegated by the lead from WP0's `raw/`); in `src/content/`: `schema.ts`, `compile.ts`, `index.ts`, `types.ts`, `util.ts`, `release.ts`, `rosterShape.ts`, `album.ts`, `cardArena.ts`, `generals.ts`, `test/signatures*.test.ts` (new), `generated/counters.sig1.json` (new); `tools/counters.ts`; `src/i18n/content.en.json` | `content-1.md` |
| **AI** | SIG-AI | `S/wt-sig-ai`, `sig-ai`, 8191-8193 | `src/ai/**` (the signature rules and `src/ai/test/signatures*.test.ts`) | `ai-1.md` |
| **GATES** | SIG-GATES | `S/wt-sig-gates`, `sig-gates`, 8194-8196 | `tools/**` except `tools/counters.ts` (new code under `tools/signatures/` and in `tools/lib/`); `tests/integrity/**` additions; `tests/e2e/signatures*.spec.ts` (new) | `gates-1.md` |
| **FX and VIEW** | SIG-VIEW | `S/wt-sig-view`, `sig-view`, 8197-8199 | `src/visuals/effects/signatureRecipes.ts` (new) and its registration; effect and icon ids in `src/visuals/manifest.ts`; `src/render/eventMapper.ts` (the signature cases); `src/render/feel.config.json` and `feelConfig.ts`; `src/render/{battleView,depth,healthbars,aim}.ts`; `src/render/signatureFeel.ts` (new); `src/render/test/signatures*.test.ts` (new); `src/i18n/hud.en.json` (state labels, if any) | `view-1.md` |
| **UI and TEACH** | SIG-UI | `S/wt-sig-ui`, `sig-ui`, 8200-8202 | `src/ui/screens/cardDetail/**`, `src/ui/screens/collection/**`, `src/ui/components/**` (the chip), `src/render/showcase/**` (the Info preview staging), `src/i18n/ui.en.json`; `src/tutorial/hints.ts`, `src/i18n/tutorial.en.json`; in `src/app/`: the caption wiring and the dev switch flag only; the pre-approved contract line `ShowcaseMove` + `'signature'` | `ui-1.md` |
| **ART** | an art track (the orchestrator picks it) | its own worktree and ports | the W1 and W2 pose clips (`art/blender/units/<card>.py` of the 12 cards in `art-1.md`, their installed sheets, their `src/visuals/manifest.units.ts` entries) and, after W2, `art/blender/units/legion.py` with its sheets, portrait and manifest entry | `art-1.md` |
| **AUDIO** | Track AUDIO (items 53/54) | its own | the drop's sound ids in `src/audio/sounds.ts` and their assets | `audio-1.md` |

The lead may later split the SIM track: the testudo and the four-member squads (about 3-4 days) can go to a second
agent once the coverage code has landed (milestone M2 below); `sim-1.md` section 4 is written so it can be handed over.

## 4. Order and dependencies

```
P0  (done)  DESIGN A18.17 + contracts + this plan
             │
P1  ┌────────┼──────────────┬─────────────┬──────────────┬──────────────┬───────────┬──────────┐
    SIM      CONTENT        GATES         AI             VIEW           UI          ART        AUDIO
    M1 core  C1 switch ───▶ (uses C1)     (uses C1)      (uses events)  (uses C1)   (clips)    (ids)
    M2 kinds C2 schema
    M3 legion C3 rows ────▶ counters.sig1 (needs M1-M2)
    M4 golden C4 strings ─▶ UI lines, chips
             │
P2  integration: golden 18 (SIM), counters.sig1 regenerated (CONTENT), smoke gates (GATES), AI on drop-1 content,
    tells on the real sim (VIEW), showcase beats (UI), dev switch `?sig=1` for the owner preview (UI)
P3  tuning to G1-G8 (lead + GATES, short batches), G9-G10, the owner's video check
P4  switch-on (the lead): LIVE_SIGNATURE_DROP 1, SIM_VERSION 11.0.0, goldens re-recorded, counters.json, art live
```

Hard dependencies (a track waits only on these):

| Needs | From | When it lands |
|---|---|---|
| The drop-1 contracts | lead | done (8ee0b2c) |
| `contentFor({ signatures: 1 })` and the empty overlay | CONTENT C1 | first, within about half a day |
| The schema accepting the new fields | CONTENT C2 | with or right after C1 |
| The drop-1 rows (60 cards, the Legion, the War Hound) | CONTENT C3 | about day 2 |
| The strings (`sig.desc`, `strong`, `weak`, `kw.*`, `formation.*`) | CONTENT C4 | with C3 |
| Sim events for Momentum, Cover, Hardened, Shatter, Shove and the formation pass | SIM M1 | about day 2-3 |
| Raider, War Cry, siege range, Aimed Shot checks | SIM M2 | about day 4-5 |
| The testudo and squads of 4 | SIM M3 | about day 6-8 |
| Golden 18 | SIM M4 | after M3 |
| A drop-1 counter matrix | CONTENT, after SIM M2 (again after M3) | regenerated per SIM milestone |
| Sound ids | AUDIO | any time; VIEW maps ids that exist, then the rest as they land |
| Clips | ART | any time; VIEW uses code fallbacks until then |

Soft rules: SIM events come before the FX that shows them (VIEW builds against a fake event stream first);
CONTENT's switch comes before anything that compiles drop-1 content; numbers are final only after the last counter
regeneration (G1).

## 5. Shared files: who may change them, and when

| File | Who | When |
|---|---|---|
| `src/contracts/**` | the lead only | any change by request (`docs/requests/sig-contracts-<topic>.md` or a message); pre-approved: UI adds `'signature'` to `ShowcaseMove` together with its uses |
| `docs/DESIGN.md` | the lead only | tracks send corrections in their report or a message |
| `docs/decisions.md` | every track, append only | its own dated entries under a heading "Signatures drop 1 (<TRACK>)" |
| `src/render/eventMapper.ts` | VIEW | from VIEW's first commit (it replaces the lead's no-op case) |
| `src/visuals/manifest.ts` | VIEW for effect and icon ids; ART only through `manifest.units.ts` | any time, additive |
| `src/i18n/content.en.json` | CONTENT | any time; others send keys to CONTENT |
| `src/i18n/ui.en.json`, `tutorial.en.json` | UI | any time |
| `src/content/index.ts`, `compile.ts`, `schema.ts`, `util.ts` | CONTENT | any time; the live `content` object and its hash must not change |
| `src/content/raw/<age>.ts`, `economy.ts`, `warPath.ts` (live rows) | nobody | until the switch-on commit (the lead) |
| `tools/counters.ts` | CONTENT | any time |
| `tools/lib/**`, `tools/sim-cli.ts` | GATES | any time |
| `src/render/showcase/**` | UI | any time |
| `src/app/**` | UI | only the caption wiring and the dev switch flag (`?sig=1`), as small commits |
| `src/sim/**` | the lead (SIM) | any change requested by others goes through the lead |
| `src/ai/**` | AI | any time; live behaviour unchanged (section 2 rule 1) |
| `package.json`, the lockfile, CI workflows | nobody | request through the orchestrator |

## 6. The interfaces between tracks

- **Content switch (CONTENT C1).** `import { contentFor } from '@/content'`; `contentFor({ signatures: 0 })` is the
  live `content` (same object); `contentFor({ signatures: 1 })` is the drop-1 content, compiled once and frozen. The
  constant `LIVE_SIGNATURE_DROP` (`src/content/raw/signatures/index.ts`) is 0 until the switch.
- **Tools switch (GATES).** `--signatures <n>` on `sim-cli` (`balance`, `exploits`, `strength`, the duels) and on
  `tools/counters.ts` (CONTENT); workers read the env `AGEBORN_SIGNATURES`. A report always names its drop.
- **The app's dev switch (UI).** `?dev=1&sig=1` makes the app use `contentFor({ signatures: 1 })` (dev only; never in
  a production URL), so VIEW, UI and the owner can watch drop 1 in the sandbox and real battles.
- **Fields everyone reads** (contracts, A18.17): `AbilityDef` kinds `cover`, `hardened`, `raider`, `testudo`;
  `firstHitBonus.runUpLu`; `periodicShieldAura.statuses`; `AttackDef.shove`, `shatter`, `aim`, `coverPass`;
  `UnitDef.formation`, `UnitDef.signature` (`family`, `strongKey`, `weakKey`, `counters`); `economy.formation.links`.
- **Events** (the sim emits; VIEW, AI stats and GATES read): `attackStarted.charge` and `.shove`, `charged`, `formed`,
  `unformed`, `glanced`, `raidPast`, `plundered`, `testudo`; plus the built `hit`, `knockback`, `statusApplied`,
  `abilityUsed` (War Cry fires as `abilityUsed { ability: 'periodicShieldAura' }`).
- **Observation** (AI): `units[].charging`, `.formation`, `.testudo`.
- **String keys** (CONTENT writes, UI reads): `card.<id>.sig.desc`, `card.<id>.strong`, `card.<id>.weak`,
  `kw.<family>.name`, `kw.<family>.rule`, `formation.<kind>.name`, `formation.<kind>.rule`, `card.legion.name`,
  `card.legion.desc`; captions `hint.sig.<family>` (UI, `tutorial.en.json`).
- **Effect and icon ids** (VIEW registers; A18.17.10): `fx.momentum_trail`, `fx.charge_hit`, `fx.cover_glance`,
  `fx.cover_arc`, `fx.hardened_clink`, `fx.shatter`, `fx.aim_line`, `fx.shove_dust`, `fx.war_cry_ring`,
  `fx.raider_trail`, `fx.plunder_coins`, `fx.formation_band`, `fx.shield_glance`, `fx.tortoise_lock`; icons
  `icon.formation.<kind>`, `icon.state.charging`, `icon.state.aiming`, `icon.raid`, `icon.kw.<family>` (the keyword
  glyphs, used by UI).
- **Sound ids** (AUDIO registers): `charge_rise`, `shield_glance`, `armour_clink`, `shield_shatter`, `aim_draw`,
  `warcry_horn`, `warcry_tune`, `warcry_fanfare`, `raid_dash`, `plunder_coins`, `shield_lock`, `pike_set`,
  `legion_lock`, `legion_glance`, `legion_break`, `gladius_thrust`.
- **Clip names** (ART renders, VIEW plays with fallbacks): `charge`, `shield_lock`, `spear_set`, `pike_set`, `aim`;
  the Legion's `lock_<role>`, `walk_<role>`, `hold_<role>`, `break_<role>`, `glance` (roles `front`, `side`, `roof`).

## 7. Milestones

| # | Milestone | Owner | Ends with |
|---|---|---|---|
| M0 | Design, contracts, plan | lead | done |
| C1 | The switch (`contentFor`), an empty overlay, the live hash test | CONTENT | done (2091820) |
| M1 | SIM core: the formation pass, Momentum, Cover (with the coverage rule), Hardened, Shatter, Shove | lead | done (c14c9f0 to 3c34b18) |
| C3 | The drop-1 rows and strings | CONTENT | done (2091820) |
| M2 | Raider and Plunder, War Cry, siege range and Aimed Shot checks, the formation bonuses (Phalanx, Wedge, Pack), the Firing Line and Square built | lead (SIM-A) | done (8d8aca3 to a3adc1b, 2026-12-15); CONTENT regenerates `counters.sig1.json` |
| M3 | The testudo and squads of 4 | SIM-B | done (90c1b7b, merged eda76a2, 2026-12-15); CONTENT regenerates `counters.sig1.json` (job 2) |
| M4 | Golden `18-signatures-1.json` on `tests/fixtures/signatures1.ts` | lead | done (625892b, 2026-12-15): it plays every drop-1 kind and formation, and a test counts them |
| G-smoke | Smoke gates on drop-1 content (G1-G6, G8) | GATES with the lead | `docs/signatures/reports/gates.md` |
| T | Tuning to the gates | lead + a tuning agent | every row green or reported to the owner; the lead's T on the drop's regenerated matrix done (2026-12-22, `sig1-4896cdb9`), GATES' table on the final tree next |
| F1 | The fix round after REVIEW 9, REVIEW 9b and GATES' smoke table (section 10) | lead + six tracks | the release-size table, a REVIEW re-check, the video, the owner |
| R | The owner's video check, then the switch-on (section 9) | lead | `SIM_VERSION` 11.0.0, live |

The switch-on checklist is R4 in section 9.

## 8. Effort (agent-days, from A18.17.15)

| Track | Drop 1 |
|---|---|
| SIM (contracts 1.5, kinds, formations, testudo, goldens 14-16) | about 16 |
| CONTENT (rows, strings, switch, schema) | 2-3 |
| AI | 3 |
| GATES (tools and gates) | 3 |
| Tuning (lead + tuning agent) | 5-7 |
| FX and VIEW | 6-7 |
| UI and TEACH | 3 |
| ART clips (inside the waves) and the Legion's model | 1 + 3-4 |
| AUDIO | 1.5 |
| **Total** | **about 38-46** |

## 9. Milestone R: the owner's video check, then the switch-on

Four steps; each starts when the one before it is done. The lead owns R and the switch-on commit; the orchestrator
merges and deploys.

**R1. Green first.**
- GATES' table on the final tree at release size (A18.17.14: G1 at 2,000 mirrored matches and ±3, G5 with Full War,
  G9's bench, G10's captures), with G1's baseline probes. Every red row is either fixed (a T follow-up on the drop's
  own matrix, then the table again) or reported to the owner with the lead's reading and a lever; the owner decides on
  the reported rows before R3.
- The open findings closed or reported: the Crossbowman (G1), the Mammoth Matriarch, Bronze Colossus, Siege Belfry and
  Kennel Master (G3), the Destrier Knight's charge (the Greatsword probe), the camps' levies (G7), and the bot's
  shield-ball read of the Legion's testudo (`legion_screen`, G5).
- Every track merged into `main-ipy06f`: VIEW's tells, UI's chips, lines, card detail and captions, AUDIO's sounds,
  ART's W1 and W2 pose clips. The Legion ships only with its model, clips and sounds; otherwise it stays held back
  (`released: false`) and the switch goes on without it.

**R2. REVIEW job 9: drop 1 in play** (`?dev=1&sig=1`, 844 × 390 and 1280 × 720): the art and tells at game scale next
to their neighbours, the UI (chips, Strong and Weak lines, the card detail, captions, glyphs), the strings against the
copy guide and the tuned numbers, the AI-tells pass (`docs/research/ai-tells.md` Part 8), the bots' use of the
mechanics, a new player's first matches and the first War Path levels. Exit: no S1 or S2 open.

**R3. The owner's video** (`video-1.md`): about 2 minutes 15 seconds of real battles at phone size, each signature
mechanic once, recorded after R1 and R2 on the tree REVIEW passed; the orchestrator cuts it and writes the Danish
words. Exit: the owner says go, or the owner's changes go back to R1 or R2.

**R4. The switch-on commit** (the lead's, one commit on `sig`, merged to `main` by the orchestrator; the Pages deploy
ships it). Rewritten as exact steps by DROP1-RECHECK's R4-PREP (2027-01-01, `docs/reports/cloud-drop1-recheck.md`,
"R4-PREP"): everything else the switch-on needs is already on the tree behind the switch, so the commit changes two
constants, the version, the generated files and the pins in step 5. The rehearsal of these steps on drop1-recheck
(round 2) left only step 5's pins failing. The War Path's drop-against-live table on SIM 10.1.0 is in the report (14 of
15 levels within ±10; Stone L4 easier); R4 needs no new War Path run unless content moved since.

1. **Start from green, and record the smoke table's first half.** A checkout of the tree REVIEW passed, with
   `main-ipy06f` merged: `npm ci`, `npm run typecheck`, `npm run lint`, `npx vitest run`, all green with
   `LIVE_SIGNATURE_DROP` 0. Every counter matrix must be fresh before the switch:
   `for a in "" "--signatures 0" "--signatures 2" "--merge15 --signatures 2" "--shogun --signatures 2"; do npx tsx
   tools/counters.ts $a --check; done` prints no stale file (a stale one is a content change of its own: regenerate it in
   a commit before R4, never in it). Until the switch no command writes `counters.sig0.json`: if live content or the sim
   changed, copy `counters.json` over it and prefix its `inputHash` with `sig0-`. Then the smoke table's first half: `npx tsx tools/sim-cli.ts balance --signatures 1
   --cards torch_runner,woolly_rhino --card-format w1.stone --no-mirror --no-scenarios --matches 60 --out /tmp/pre
   --no-gate`.
2. **The constants** (`src/content/raw/signatures/index.ts`):
   - `export const LIVE_SIGNATURE_DROP = 1;`
   - `export const LIVE_OVERLAYS: readonly SignatureOverlay[] = [drop1];` with `import { drop1 } from './drop1';` next to
     the file's other imports. Without this line every test file fails at import ("Unknown signature drop 1").
3. **The version** (`src/sim/replay.ts`): `export const SIM_VERSION = '11.0.0';`. Stored replays then read "Recorded on
   an older build" (D8: the hash and the version differ); nothing else reads the version.
4. **The generated files.** The counter input hash carries `SIM_VERSION`, so every matrix goes stale at 11.0.0 by its
   hash alone:
   `for a in "" "--signatures 0" "--signatures 2" "--merge15 --signatures 2" "--shogun --signatures 2"; do npx tsx
   tools/counters.ts $a & done; wait` (about 15 minutes on 4 cores), then the `--check` loop of step 1 prints no stale
   file.
   - `counters.json` becomes drop 1's matrix; `counters.sig0.json` stays drop 0's own (`contentFor({ signatures: 0 })`
     and the tools' "before the drop" read it; `counterFileFor` throws for a drop below the live one without a file).
     Both are mandatory.
   - `counters.sig1.json` stays as it is: no build reads it while drop 1 is live (`counterFileFor` reads only drops above
     the live one), and its two tests run only while drop 1 is above live. Do not remove it after the switch-on (this
     step said so until DROP2-SWITCH-PREP): once drop 2 is live, drop 1 is below the live drop and `counterFileFor`
     throws without its file (PLAN-2 section 9, step 4).
   - Goldens 01-19 need no re-record: their files keep the version they were recorded on (01-18 read 10.0.0 today) and
     the golden test compares the play, not the version string. `npx vitest run src/sim/test/golden.test.ts` confirms.
5. **The pins that move** (each takes the value the failing test prints). The rule for the day is better than the list: a
   failing test may move only if it pins the live hash or something recorded on live content; any other failure stops
   the commit. Packages merged after the rehearsal can add pins of this kind. The list so far: the live content hash
   `ae96420f` → drop 1's (`b8bd265c` on today's tree, with DROP1-MODERN-LANE's Bazooka Trooper) in `src/content/test/signatures.test.ts` ("keeps the live content
   hash" and "compiles the live content from the live tables": `LIVE_HASH`; "is off": the constant, now expected at 1),
   `merge15.test.ts` ("leaves the live, drop 1 and drop 2 content hashes"), `shogun.test.ts`, `upgradePaths.test.ts`
   (the default overlay's hash); and the live match recordings that play the live content: `src/tutorial/test/ui3Inert.test.ts`
   (2) and `src/render/test/signatures3.hash.test.ts` (live and liveReachOff). The recorded drop-0 matches
   (`src/ai/test/signatures.live.test.ts`, `signatures3.identity.test.ts`) do not move: they play drop 0 by name on its
   own matrix.
   - Also, from review round 2 on the merged tree: `src/meta/test/levelStepOff.test.ts` (2) and `levelStepOn.test.ts` (1),
     the fingerprints of the opponents picked on live content (only the level list, which gains `legion`, and the Bronze
     troops of Kettle and Rook differ; the MMR fingerprint does not move); and `src/app/test/boardRules.test.ts`, the
     leaderboard runs recorded on live content: add the new pin its message asks for, and do **not** raise
     `BOARD_RULES_VERSION` (the content hash and `SIM_VERSION` are both in the board's version id).
   - DROP2-SWITCH-PREP (2027-01-02) took these steps again on 511548c7e: they still work, and `upgradePaths.test.ts`
     now prints `060c4023`. One more test failed there and is fixed on the tree (`signaturePolish.test.ts` read the live
     content as drop 0). Its full Chromium e2e run (drops 1 and 2 on) found e2e failures that drop 1 alone very likely
     shares (inferred, not run on drop 1): the Card detail's signature chips on drop-1 cards (the Bonker, the Pikeman,
     the Mammoth) fail `ui-budget.spec.ts` (the chip's 28 px pill) and `simple-army.spec.ts` (the control cap), and
     `album-place.spec.ts` found no whole row at its fixed scroll. All three are fixed on the tree (PLAN-2 section 9,
     step 6). Step 7's three specs do not cover them; CI would have.
6. **Nothing to read by judgement.** Match 1's drop-1 beat times are in `MATCH1_TIMING_DROP1` (accepted 2027-01-01); the
   paths and lead prototypes' tests read drop 0 by name until their owners read drop 1; `modesReplay.test.ts` gives its
   Standard War 20 minutes.
7. **Checks before the commit:** `npm run typecheck`, `npm run lint`, `npx vitest run` (green after step 5),
   `npx playwright test tests/e2e/onboarding.spec.ts tests/e2e/boot.spec.ts tests/e2e/determinism.spec.ts --project
   chromium --trace off` (matches 1 and 2 on drop 1, the boot, the replay determinism; the whole e2e suite is 688
   Chromium tests and runs in CI), `npm run build`.
8. **The smoke table's second half:** the command of step 1 without `--signatures 1`, into `/tmp/post`. The two
   `balance.json` files hold the same results; they differ only in `createdAt`, `durationMs`, `avgMatchMs`, `title`,
   `params.cardFormat` (written for drop runs only) and `params.signatures` (the content hash is the same; only the version string moved).
8b. **The lane rows on switch day** (DROP1-MODERN-LANE, 2027-01-02): each age's mono Anti-heavy against mono Heavy at
   equal level and with the Heavy one card level up (bar 70% each), and mono Heavy against tier VII (at most 35%), on
   the switched live content. The tool is `docs/signatures/reports/drop1-modern-lane/laneRows.ts` (`LANE_DROP` unset
   reads the live drop): `npx tsx docs/signatures/reports/drop1-modern-lane/laneRows.ts w1.<age> 60001 500 /tmp/lane-<age>.json`
   for the eight ages. On drop 1 before the switch (b8bd265c) every row passes; Modern's level-up row reads 85.4% and
   83.8% on blocks 80001 and 90001 (the report, "DROP1-MODERN-LANE"). Also read mono Anti-heavy (the
   Bazooka Trooper alone) against tier VII in `w1.modern`, at most 35%: damage 69 was not read there.
9. **In the browser** (`npm run play`, http://localhost:4173/ageborn/, 844 × 390 and 1280 × 720): a fresh save plays
   match 1 and match 2 (the Bonker staggers), the Stone, Bronze and Medieval cards show their chips and Strong and Weak
   lines in the card detail, Stone L2 shows the War Path tip, the Legion is in no tray, Collection or capsule, the drop's
   sounds play, and a replay saved before the deploy reads "Recorded on an older build".
10. **The docs:** DESIGN A18.17's status line ("built and live"), A18.17.13 in the past tense, PLAN section 7's R row,
    `docs/PROGRESS.md`, `docs/decisions.md`, the release notes `docs/signatures/release-1.md` (what changed for players,
    A15.20's risk note; Kettle and Rook swap one Bronze troop each and field no Legion, so do not promise it there). Saves need nothing (A18.17.13). A Ladder match open at the deploy counts as a Retreat on the
    next boot (`abandon.ts`), as with any deploy; the preview's storage (`ageborn.sig1/`) stays and nothing reads it.
- Rollback: one revert commit (`LIVE_SIGNATURE_DROP` 0, `LIVE_OVERLAYS` [], `SIM_VERSION` 10.1.0, the regenerated
  matrices back). Saves are untouched either way; replays recorded on the drop then read as "older build".

## 10. Fix round F1 (2026-12-23): what stands between drop 1 and its switch-on

Three readings say drop 1 is not ready: REVIEW job 9 (`docs/art-round/reports/review-drop1.md` on branch
`review-drop1`: 2 S1, 8 S2), REVIEW job 9b (`docs/art-round/reports/review-drop1b.md` on branch `review-drop1b`: 2 S1,
10 S2, the Legion) and GATES' smoke table on e00c89b (`docs/signatures/reports/gates.md` on branch `sig-gates`,
a8fb503). F1 fixes what blocks the switch-on and the S2s that are cheap now; R (section 9) then resumes at R1.

### 10.1 The lead's decisions

1. **The Legion stays held back** (`released: false`) at the switch-on, as both reviews advise. It ships later, in its
   own job, when three things hold: its four sounds exist (`gladius_thrust`, `legion_lock`, `legion_glance`,
   `legion_break`); its testudo adds at least +2 in G6 (levers: `bp` 7,000 → 7,500, pace 50% → 60%); and it does one
   thing a Hoplite cannot (today their counter profiles correlate 0.987). Its art is ready. No F1 track works on it,
   except that its sound ids are made with the others (10.3, AUDIO).
2. **`legion_screen` does not block the switch-on** while no player can field the Legion. Its Short excess (+11: drop
   50% against live 39%) has the same source as the held balls below: the testudo adds nothing in G6, and on ec1f521 the
   screen read the same with the testudo off. So it is fixed with the held balls; the bot's shield-ball read also
   counts the testudo as a shield troop (small, F1-AI); it is read again before the Legion's release.
3. **The Destrier Knight's charge is about 8 points too strong** (the Greatsword Knight probe, -8.2 [-11.0, -5.4] at
   release size). Lever: the Destrier's run-up 120 → 160 lu (A18.17.3's own lever), then its ×2 → ×1.75 if that is not
   enough; target: the probe within ±3 of its live row at release size. The Tuskback and the War Chariot keep 120: no
   probe shows them too strong, and the three chargers stop sharing one set of numbers (review 9, S2 7). F1-TUNE.
4. **The held balls are a drop-only gain** (G7: `flag_ball` 47% against 29% live, `shield_ball` 48% against 29%,
   `longrange_ball` 54.5% against 41%). First an ablation on the drop's content: links off, Cover off, the bots'
   drop-1 rules off, the changed cards one by one (`sim-cli ablation`, Short and Standard, 100 matches an entry). Then
   the cause's owner fixes it: if the bots' held-ball answers (SIG-AI's jobs 2 and 3) miss a ball on drop content, F1-AI
   widens the read; if the formations make held balls stronger (A18.17.15's risk), F1-TUNE turns the Shield Wall's
   levers (its 100 lu reach, its 3,500 bp stop). Target: each held ball within +5 of its live row and under its B12
   ceiling.
5. **The formations that add nothing** (G6). The formation grace (F1-SIM) comes first: the Phalanx lives a median
   0.3 s in play, which also hides its value. Then:
   - **the Wedge** (0.0 in every age): `links.wedge.behindBp` 5,000 → 10,000 and `extraKnockbackLu` 20 → 30, and the
     bots release chargers together after a Hold (F1-AI). If forced rows still read under +2 at release size, the
     owner decides whether drop 1 ships without the Wedge (`links.wedge` absent: no glyph, no rule);
   - **the testudo**: the Legion's job (decision 1);
   - **the Shield Wall, the Phalanx and the Pack** (inside the noise at smoke size): G6 at release size after the grace;
     a formation still under +2 gets a lever in F1-TUNE, or goes to the owner.
6. **Sound is an S1.** No silent switch-on: the 16 drop-1 ids and a test that every sound id content and the view name
   exists (F1-AUDIO).
7. **The player-facing keyword "Shove" becomes "Stagger"** (review 9b): drop 1's shove pushes nothing. The code id
   `shove`, the flavour names "Bonk" and "Shield Bash" and DESIGN's family rule stay; drop 2's Steam Tractor staggers too
   (A18.17.17).
8. **Look-alike cards** (review 9, S2 7): F1 gives each charger, shield and shover its own card text with one age-true
   detail, and the Destrier its own numbers (decision 3). New mechanical twists per age and the Stone infantry's
   silhouettes are a follow-up after the switch-on (design and ART), reported to the owner, not blockers.
9. **Reported to the owner, not fixed in F1:** G3 (49 of 61) and G4 (31 pairs) where the live content has the same
   property (the Mammoth Matriarch, the Bronze Colossus and the Siege Belfry have no second answer today either); the
   Crossbowman (-5.6 against +0.1 live: the Longbowman's Snag in the baseline). G2 (143 of 164) is fixed: the failing
   named counters are renamed on the final matrix (F1-CONTENT).

### 10.2 Order, and what gates the switch-on

```
F1a (parallel, now)   AUDIO   SIM   AI   UI   VIEW   CONTENT(strings)
                                │     └──────────┐ (VIEW's "spoiled" fizzle waits for SIM's flag)
F1b (after SIM)       TUNE (lead): Destrier, Wedge, held balls (with AI's ablation), G6; the matrix regenerated
                        └──▶ CONTENT(counters): G2 renames and the Weak lines on the final matrix
F1c (all merged)      the release-size gate run (own machine)  ‖  a REVIEW re-check (fresh session)
F1d                   fixes from F1c, if any; the video (video-1.md, seeds re-scanned)  ──▶  the owner
R4                    the switch-on (section 9)
```

The switch-on waits for all of these:
- **Sound:** the 16 ids registered, mapped and heard in play; the registry test green.
- **The release-size table** (`tools/gates/`, on its own machine): G1 at 2,000 mirrored matches (±3 of 0 or of the
  card's live row) with the probes (±3 of their live rows); G2 passing after the renames; G5 and G7 with the held balls
  inside decision 4's target; G6 per decision 5; G8; G9 (≤ +15% per unit-tick, ≤ 850 ms) measured on an idle
  machine; plus the War Path's Bronze and Medieval levels 1-3 (live against drop, review 9b) and a full-mode camp
  run (the Stone camp's Bell). Every red row is fixed or reported to the owner with the lead's reading.
- **A REVIEW re-check:** a fresh session plays the S1 and S2 lists of both reviews again (sounds, the stagger and
  Hardened at phone size in High, Lite and Reduce motion, match 1, captions, the Info preview, copy, the Cover zone, the
  glyph contrast, the bots' batch from `tools/review-drop1/bots/`). Exit: no S1; every S2 fixed or accepted by the
  owner.
- **The video** (`video-1.md`), recorded on the tree the re-check passed, seeds re-scanned there; while the Legion is
  held back its shot 10 (the testudo) becomes Shatter on a Shield Wall.
- **The owner's go.**

### 10.3 Briefs

Every brief assumes only the repo. Each track works on its own branch from `main-ipy06f` (at or after the F1 plan's
commit), named `f1-<track>`, commits at least every 45 minutes and pushes it (a container can be reclaimed), and keeps
a report `docs/signatures/reports/f1-<track>.md` (`git add -f`: the folder is git-ignored). Rules: section 2 of this
plan: on a machine of its own no lock scripts are needed (`npm install` first; Chromium and Playwright are installed,
`require('playwright')` works); on this machine, heavy jobs go through `S/bin/heavy.sh` as rule 7 says. The live game must not change, except where a brief says a change is a live
fix (then the AI's live regression is re-recorded on purpose and `docs/decisions.md` says why). Goldens 01-17 stay
byte-identical; golden 18 may be re-recorded only where a brief says so. Before each push: `npx tsc -p tsconfig.json
--noEmit`, `npx tsc -p tsconfig.node.json --noEmit`, `npx eslint` on your paths, vitest on what you touched plus
`src/sim/test/golden.test.ts` and `src/content/test/signatures.test.ts`; screen changes with Playwright at 844 × 390
and 1280 × 720.

Read first, every track: `CLAUDE.md`; this section (10) and section 2; the two review reports (`git fetch origin
review-drop1 review-drop1b`, then `git show origin/review-drop1:docs/art-round/reports/review-drop1.md` and
`git show origin/review-drop1b:docs/art-round/reports/review-drop1b.md`); GATES' table (`git fetch origin sig-gates`,
`git show origin/sig-gates:docs/signatures/reports/gates.md`); `docs/DESIGN.md` A18.17 (read the parts you need with
offsets); `docs/copy-guide.md` for any string.

#### F1-AUDIO: the drop's sounds and the registry test

1. Make the 16 cue ids that drop-1 content and the view already name: `charge_rise`, `shield_glance`, `armour_clink`,
   `shield_shatter`, `aim_draw`, `warcry_horn` (Stone), `warcry_tune` (Bronze), `warcry_fanfare` (Medieval),
   `raid_dash`, `plunder_coins`, `shield_lock`, `pike_set`, `legion_lock`, `legion_glance`, `legion_break`,
   `gladius_thrust`; with 2-3 variants for the frequent ones (glances, plunder). Also a loss cue for the enemy's
   Plunder (gold leaving you must not sound like gold arriving) and a short stagger thud. Generate within the
   ElevenLabs budget the orchestrator cleared, in the game's audio style (`src/audio/`, A13); register them in
   `src/audio/sounds.ts` and the asset list the registry builds from.
2. Map them in the view's sound fields (`src/render/feel.config.json`, the `sig.*` rules and
   `signature.warCrySounds`), replacing SIG-VIEW's stand-ins, four of which mean something else today (the escalation
   bell, the Hold button, the power lock, your own coin gain; review 9b item 1). Mix: impacts stay loudest (A13); a
   War Cry at most once per 4 s per side, the enemy's 3 dB lower; the enemy's Plunder plays the loss cue.
3. A test that fails on a missing id: every `sfx` in `contentFor({ signatures: 1 })` (units, attacks, abilities,
   turrets, powers, forts) and every sound the feel rules name exists in the registry; for the live content too.
4. Done: no stand-in left for these beats, the test green, a short listening note per cue in your report.

#### F1-SIM: the formation grace, the run-up under Hold, the spoiled stagger

1. **The formation grace.** A formation whose link condition fails keeps its members, bonus and glyph for `graceMs`
   (new contract field `economy.formation.links.graceMs`, 500 in drop 1's data; absent = 0, so no other content
   changes) and ends with `unformed` only if it does not qualify again within the grace; a member that dies, is
   stunned or leaps leaves at once. A formation that re-qualifies inside the grace emits no new `formed`. Grace timers
   are hashed only when present. Tests: the Phalanx and the Shield Wall survive a spacing blip of 300 ms and end after
   500 ms; deaths and stuns end membership at once; no `formed` repeats; the bonuses during the grace.
2. **No run-up under Hold or Fall back.** Momentum's run-up fills only while the troop's side is on Charge
   (`runUpStep` in `src/sim/systems/movement.ts`), so a charger walking to its own Hold flag no longer charges into
   nothing (review 9: 2.6 fizzled charges per side per match). Tests: Hold, then Charge, gives one charge that lands;
   under Hold the charging state never starts.
3. **The spoiled stagger.** The `knockback` event of a shove that cancels a pending windup carries `spoiled: true`
   (new contract field), so the view can show the spoil (F1-VIEW).
4. The contract fields (1 and 3) are pre-approved for this track: add them to `src/contracts/` with comments in the
   style of A18.17's fields. Golden 18 may be re-recorded (item 2 changes the fixture's charges); goldens 01-17 must
   not move. Add the three rules to DESIGN A18.17.3 and A18.17.5 as a request in your report (the lead applies it).

#### F1-VIEW: the stagger, Hardened, the Cover zone, the glyphs

1. **The stagger is a pose on its victim:** a 150-200 ms reel back, head snapped, and when the event says `spoiled`
   (F1-SIM) the victim's weapon trail breaks off with a small fizzle. Not particles, so it survives Lite and Reduce
   motion. Drop the `knockback ?? 20` fallback in `eventMapper.ts` (drop 1's shoves push 0).
2. **Hardened reads:** a hit that Hardened reduces gets a dull grey spark (not the warm impact) as big as a normal
   impact burst, and the target's hide or plates flash grey for about 120 ms; a big hit still lands as a normal impact.
3. **The Cover zone:** while a friendly shooter stands in a Cover troop's zone, draw the zone on the ground behind it
   (60 lu, 100 lu in a Shield Wall), faint and team-coloured, visible at DPR 1; the Shield Wall glyph at least 20 px at
   DPR 1.
4. **Glyph contrast:** the white glyph on the enemy's disc reaches 3:1 on every team preset, `blueYellow` included (a
   1 px ink outline on the white shape, or the disc in a darkened team colour).
5. **Formations do not blink:** keep a formation's glyph and band 0.5 s after `unformed` and drop them only if no
   `formed` for it follows (with F1-SIM's grace this hides the rest of the churn).
6. **A War Cry is not its crier's attack note:** on the tick a crier cries, skip its attack sound.
7. Check every drop-1 tell in High, Lite and Reduce motion at 844 × 390 on `?dev=1#sigfx` (real scenes) and in one
   real `?dev=1&sig=1` match; screenshots in your report.

#### F1-CONTENT: words that teach the right thing

Now:
1. `kw.shove.name` "Stagger"; every player-facing "shove" that means drop 1's stagger becomes "stagger"; the Weak lines
   "(too big to push far)" on the Bonker and the Hoplite become "(they shrug off a spoiled swing)".
2. The Legion's text: "arrows, javelins, stones and crossbow bolts"; its Weak line "the Scorpion's siege bolts".
3. The Kennel Master: drop "hunt in packs", or "with a second Kennel Master they hunt as a Pack".
4. The Crossbowman "about 1.8 s"; `kw.warCry.rule` "every 9-12 s"; one word for the charge's hit ("first hit"); the copy
   guide's spelling of armour or armored everywhere; the Elk's "horn rallies the troops around it".
5. One age-true detail in each look-alike card's `sig.desc`: the Tuskback, War Chariot and Destrier Knight; the Hide
   Shield and Shield Bearer; the Bonker and Hoplite (review 9, item 4).
6. The Weak lines with reasons: the Siege Belfry and the Wooden Horse as two-step answers a player can use (review 9b
   item 4); the Shield Bearer's Bronze Colossus last or dropped from the line (it stays in `counters` for G2).
7. Keep `signatures.drop1.test.ts`'s string pins in step.

After F1-TUNE regenerates the matrix:
8. G2's failing named counters renamed to a same-age card that scores ≥ 60 (A18.17.14's readings), and their Weak lines
   with them.

#### F1-UI: the Info preview, the captions, match 1

1. **The Info preview on phones:** at 844 × 390 the card tile and the Lv and Copies block leave the stage (or shrink to
   a corner badge while a keyword beat plays), and the stage draws above the tile at every size (the Torch Runner
   covers the cost badge at 1280 × 720 today).
2. **Captions** (`src/tutorial/hints.ts`, `src/i18n/tutorial.en.json`): one template, "Keyword: what it does. What
   stops it."; Momentum's becomes "Momentum: a running start makes its first hit deal double. Braced spears stop it.";
   the aim caption says "stagger or stun"; new captions for Hardened and the Stagger; the raider caption also fires on
   the first enemy Plunder against the player ("Raiders steal gold when they hit your base. Block them with melee.").
3. **Match 1 is not crowded:** no drop-1 caption in the scripted training match; a caption counts the screen busy while
   a tutorial prompt is due or was shown in the last 10 s, and one still waiting at a match's end carries to the next;
   two teaching texts never show at once (queue the second).
4. **Strong and Weak against the class line:** when a card named in the Weak line belongs to a class the class line
   calls a strength (or the other way round), that class leaves the class line (the card detail's model,
   `src/ui/screens/model/cards.ts`, with `CardDetailScreen.tsx`; the class table in `src/core/cardClass.ts` stays).
5. Nits if time allows: the "Drag the flag" hint hides after the first drag or 10 s; the Album's keyword chips sorted by
   name, one "Siege".

#### F1-AI: six bot issues and the held balls

1. **The over-commit flicker** (`brain.ts`, the mistake branch near line 996): set `stanceTick` and `notePair` there
   too, so the 8 s dwell starts. A live fix: re-record the live regression and say so in `docs/decisions.md`.
2. **The hunting Hold flag** (`flagSpot`, near line 1098): a margin on the switch between "defend" and "army centre",
   and no opposite move within about 4 s. A live fix, as 1.
3. **Kettle's raider spam** (the raider style bonus, `personalities.ts` near line 133): only while `raidOpen` holds, and
   at most about one raider in three trains per wave.
4. **"Cover before shooters"** (`brain.ts` near line 661): any burst of 2+ trains while no Cover troop of the bot's is
   out, not only the banked wave.
5. **An answer to Cover:** after an enemy Cover troop shows, the bot's share of the Cover card's named counters, splash,
   arcs and Shatter rises as it does for chargers (review 9: 29% before and after today, chargers 5-10% → 25-41%).
6. **Chargers released together:** after a Hold, a bot releases its chargers in one wave, so Wedges can form.
7. **The held balls:** run the ablation of decision 4 (`npx tsx tools/sim-cli.ts ablation --signatures 1 ...`, see
   `tools/gates/README.md`), and if the held-ball answers of jobs 2 and 3 (`src/ai/balls.ts`) miss balls on drop
   content, widen the read (Cover and testudo troops count as the ball's shields); report the ablation either way, so
   F1-TUNE can take the data side.
8. Re-run review 9's bot batch (`tools/review-drop1/bots/`, on `origin/review-drop1`) before and after; the numbers in
   your report. Rules 3-7 read the book's drop-1 facts, so live play changes only through 1 and 2.

#### F1-TUNE (the lead, after F1-SIM merges)

The Destrier (decision 3), the Wedge (decision 5), the held balls' data side (decision 4), G6 after the grace, each
candidate measured with its own matrix cells recomputed (the T method, section 7's T row), then one matrix
regeneration and the changed rows at smoke size; DESIGN and `docs/decisions.md` follow. Then F1-CONTENT's step 8.

### 10.4 F1-TUNE and F1-TUNE 2: the lead's readings (2026-12-23)

F1-TUNE (`f1-sim`, merged in `orch-check` b1349a3; the report is `docs/signatures/reports/f1-sim.md`):
- **The Destrier Knight:** run-up 160 lu, damage 54 → 52, ×2 kept.
  - Its Greatsword probe reads +0.6 [-2.2, 3.4] against the live row.
  - ×1.75 moved nothing: under the Charge-only rule few charge hits land.
- **The Wedge:** the whole hit on the troop behind (10,000 bp), and +10 lu extra knockback, not the plan's +30. At 20 lu
  or more, the knock pushed artillery out past its minimum range, so it shelled the wedge.

F1-TUNE 2 (`f1-tune2`, from b1349a3):
1. **The judging rule for G1 and its probes** (DESIGN A18.17.14, after "G1's reading"):
   - A reading passes when its estimate lies within the bound (±3 at release size, ±6 at smoke) and its 95% CI lies
     within twice the bound (±6, ±12).
   - The rule applies to both of G1's readings (against 0 and against the card's live row) and to every probe.
   - The first wording, "the 95% CI within the bound", passed only within ±0.8 of 0, or ±0.2 of a live row, at 2,000
     matches. No setting could be shown to pass.
   - GATES' checks (`g1Check` in `tools/balance.ts`, G1P in `tools/signatures/report.ts`) follow the rule before the
     release-size run.
2. **The Mammoth Matriarch's two G2 rows are a live property.** No Stone card scores 60 against her, on the live
   content as on drop 1's: the Spear Hunter reads 29.2 live and 27.7 drop, the Boulder Hurler 47.4 and 44.9. Drop 1
   does not change her. The rows are reported to the owner with decision 9's G3 and G4 rows. Her fix is a live balance
   change, in its own job after the switch-on.
3. **The slows as named counters** are settled by SIG-CONTENT's renames on `sig1-2308c11b` (`docs/signatures/reports/f1-content.md`,
   item 8):
   - Each charger names counters that win the fight: braced Anti-heavies and chaff.
   - "Slows end the charge" stays in the card texts and the keyword rule.
   - DESIGN A18.17.7's "Weak vs" column now follows the data.

4. **The Hoplite: HP 186 → 190** (damage 19, the stagger and its texts unchanged). On the merged tree its probe read
   +3.05 at damage 19 and −4.9 at 20; at HP 190 it reads +1.8 [−1.1, 4.7]. The matrix is `sig1-8c84e76a`.
5. **The held balls: no lever** (pending the coordinator's call on decision 4's target).
   - On the merged tree the Hoplite carries a third to a half of the flag ball's Short gain (ablation, 200 an entry).
     Every other single revert raises the ball, and no Hoplite setting reaches +5.
   - Target for `flag_ball` and `shield_ball`: under their B12 ceiling in every format, with the drop gain reported to
     the owner. They read 39.5% / 13.0% and 43.3% / 37.5%, against live 19.8% / 8.8% and 31.3% / 39.0%.
   - The bot's answer to a held ball on drop content is an AI job after the switch-on.

### 10.5 The release-size run (F1c)

**When.** f1-tune2 final, merged with SIG-GATES' `f1-gates` (the G1 judging rule in the tools, the shield ball read
as the bot reads it, the War Path rows) into `main-ipy06f`, then the coordinator's go file. The tree then carries the
final numbers (G1 and the probes), names (G2) and held-ball lever (G5, G7).

**What.**
- Every batch of `tools/gates/run.sh` at `GATES_SIZE=release`: 65 batches on f1-gates badb1d9. The War Path rows are
  now in `sigrows` (WP, reported).
- The Legion's rows are left out through `GATES_EXCEPT` while it is held back: its G1 row, G6's testudo, and G5's
  `mono_legion`, `legion_screen` and `legion_push`. They are read in its own job (decisions 1 and 2).
- The static gates (G2-G4, SIG, LEG) come from the drop's matrix.

| Gate | Release size | Passes when |
|---|---|---|
| G1 | 2,000 matches a changed card, and 2,000 on its live row (22 cards) | estimate within ±3 of 0 or of its live row, 95% CI within ±6 (10.4, 1) |
| G1P | the 5 probes, 2,000 and 2,000 | drop − live: estimate within ±3, CI within ±6 |
| G2-G4 | static | G2: ≥ 60 or its scenario. G3 and G4 are read; their live-property rows are reported (decision 9, 10.4 item 2) |
| G5 | 400 matches a proxy and format, in Short, Standard and Full; the cover ball on the live rules | its ceiling; `cover_ball` within +2 of its live-rules row |
| G6 | 1,000 pairs a member card, on and off; forced rows; the breakers | +2 to +8 on the estimate. The Wedge's row goes to the owner (decision 5) |
| G7 | the mirror, 1,000 a format in three formats; the B12 rows, 400 a proxy and format; the lane rows (80); the camps (1,000); each with its live baseline | as live; each held ball within +5 of its live row and under its B12 ceiling (decision 4) |
| G8, RAID, WP | `sigrows` at full size; the War Path's Bronze and Medieval levels 1-3, 200 seeds a level and content, paired | DESIGN A18.17.12, A18.17.14; WP read and reported (review 9b) |
| G9 | the bench, alone on its machine | at most +15% per unit-tick, within 850 ms |

**Five cloud machines** (the owner's approval of 2026-12-23). These are SIG-GATES' shards, with their exact regexes
in `tools/gates/README.md`:

| Shard | Batches | Minutes at 4 workers |
|---|---|---|
| 1 | G1 Stone and Bronze, B12 Short | about 85 |
| 2 | `duels`, G1 Medieval, the probes | about 70 |
| 3 | G6, `sigrows` | about 90 |
| 4 | G5 with its live rules; G7's mirrors, A18 and power rows, lane and camps | about 80 |
| 5 | B12 Standard and G7's live baselines, then the bench alone | about 80, then 15-20 |

- Each machine runs its shard at `GATES_SIZE=tiny` first, then `GATES_SIZE=release GATES_WORKERS=4`.
- The tiny check of the whole kit passed on badb1d9: 36 batches, 15-130 s each under load 25-30.
- The rates:
  - SIG-GATES uses about 800 one-age matches a minute in Stone and Bronze and 450 in Medieval, at 3 workers and light
    load, and 1.3 times that at 4 workers on a dedicated machine.
  - My release-size Medieval rows here ran at 450-650 a minute when the machine was light.
- About 268,000 matches in all. **About 2 hours of wall time on five machines** with setup and the merge; one
  dedicated machine would need about 7 hours.

**This shared 4-core machine**, only as a fallback:
- Today's release-size rows ran 1 to 4.5 times slower here than on a dedicated machine, by load, at 3 workers through
  `heavy.sh` and `quiet.sh`.
- Every quiet window (30-40 minutes) pauses `heavy.sh`.
- **Expect 14-20 hours of wall time, up to 30 at today's peak loads.** The bench needs an idle night.

**After the run.**
- The lead reads the table. Each red row is fixed in an F1d job, or reported to the owner with the lead's reading.
- The Wedge's G6 row is the owner's call (decision 5).
- Then the REVIEW re-check, the video and the owner's go (10.2).

### 10.6 Release run 1: the lead's reading (2026-12-24)

The table is SIG-GATES' (f1-gates 98746d9; `main-ipy06f` 8b1e041, five machines, 65 batches): G9, G8, SIG and LEG
pass. Every red row is read below: an F1d job, or the owner's, with the reason.

**F1d jobs (before the switch-on):**
1. **A side bias in mirror matches (SIM, the lead).**
   - G7's first-mover row: side 0 scores 46.1% in Full War and 44.9% in Standard on drop content, against 52.5% and
     50.5% live (band 47-53).
   - A 5-6 point swing in a mirror on the same seeds means some drop-1 rule treats the sides differently.
   - The player is side 0, so it is a fairness bug until shown otherwise.
   - First, find the rule with mirrors played on variants (links off, Cover off, AI rules off, one kind at a time).
     Then fix it with a test that plays a symmetric setup from both sides.
   - It may move other rows, so it comes first.
   - **Done (the lead, 2026-12-24): no side bias; the row is paired.**
     - The sim is symmetric: a symmetric setup played from both sides stays a mirror image in five kits (every drop-1
       kind), apart from two fair id-hash tie-breaks (the de-phase and the ranks' jitter).
     - Each seed played twice with the bots' random streams swapped: side 0 48.5% ± 2.0 (Standard, release run 1's
       seeds), 50.2% ± 3.0 (fresh seeds), 47.1% ± 4.4 (Full, 240 seeds).
     - The release run's 44.9% was luck in the bots' streams on those seeds.
     - The first-mover row now plays each seed twice with the streams swapped (`BotProfile.seedSide`; 1,000 seeds,
       2,000 matches at release size).
     - `reports/f1-sim.md`, "F1d item 1".
2. **The held balls (SIG-AI job 5, started).** `line_ball` Short 50.5% against 17.8% live; `flag_ball` +18.0 and +9.2;
   `shield_ball` +8.7. Decision 4 holds. The owner gets the facts (`reports/f1-sim.md`).
3. **G1 and G1P (TUNE, the lead, after 1):**

   | Card | Drop | Live | Drop − live | Lever (one at a time, release size, the matrix after each) |
   |---|---|---|---|---|
   | Kennel Master | +5.0 [3.0, 7.0] | -2.1 | +7.0 | its HP 225, or the hounds; CONTENT named it against 12 cards because it beats 18 of 19 |
   | Hunting Wolves | -16.9 | -11.0 | -5.9 | weaker than live; HP or damage up |
   | Brigand | +3.9 | -0.6 | +4.5 | HP 213 down |
   | Flailman | +4.7 | -9.6 | +14.3 | fails both readings by 1.7; damage 28 → 27 |
   | Pelt Rager (probe for the Bonker) | | | +7.0 [4.1, 9.8] | the Bonker 7 weaker than today: damage 17 → 18 |
   | Squire Pair (probe for the Footman) | | | -3.6 [-6.4, -0.8] | the Footman 3.6 stronger: damage 27 → 26 |
   | Yeoman Archer (probe for the Longbowman) | | | +4.5 [1.5, 7.5] | read first: the Yeoman's arcs pass the drop's Cover and the Longbowman's straight shots do not, so this may be Cover working as designed rather than the Longbowman's numbers |

   - **Done (the lead, 2026-12-24; `reports/f1-sim.md`, "F1d item 3").**
     - Changes: Hunting Wolves back to today's HP 100 and damage 12; Flailman 27; Brigand HP 205; Kennel Master HP
       210. Matrix `sig1-f8f8393c`.
     - The three baseline probes (the Bonker +7.0, the Footman -3.6, the Longbowman +4.5) go to the owner. Each lever
       moved its whole slot: the Bonker 18 sent the Hide Shield to -7.8, the Footman 26 crosses a War Hound breakpoint,
       and the Longbowman's Snag costs its own deck about 4 points (a design look after the switch-on).
4. **The War Path's early levels against Mama Moss (SIG-AI or CONTENT, with the owner told).**
   - Bronze level 3 is 24.4% against 48.4% live (-24.0 [-30.4, -17.6]); Medieval level 3 is -19.4; Medieval level 2
     (Ledger) is -11.9.
   - Moss plays walls and shooters, which drop 1's Cover and Shield Wall make much harder for a new player.
   - The levels' difficulty on drop content, or Moss's low-tier style, needs a job, and the new player's win rate
     there must come back within a few points. This one matters for onboarding.

**For the owner, with the lead's reading (no F1d job):**
- **G2: the Mammoth Matriarch's two counters** (27.7%, 44.9%). A live property; her own job after the switch-on (10.4,
  item 2).
- **G3 (49 of 61) and G4 (30 pairs).** Mostly live properties: the cheap Infantry Commons answered only by dearer cards,
  and look-alike pairs (decision 9). A follow-up after the switch-on, with design and ART.
- **G5's `siege_turtle` at 0%** in every format (its band is 35-45%). The turtle is too weak, not too strong, as the
  live turtles are. Nothing to fix for players.
- **G5's `cover_ball` Short:** +2.8 over its live-rules row (slack +2, CIs ±5). Its Standard (49.3%) and Full (52.3%)
  rows are over 45% on the live rules too, which makes them a live exploit. The live shield-ball answer's Medieval and
  long-format gaps are SIG-AI's: in job 5, or after it.
- **G6: the formations add +2 or more only for the Pikeman's Phalanx (+3.6) in bot play.**
  - The Shield Wall, the Phalanx, the Pack and the Wedge are about 0 because the bots rarely hold them long.
  - When formed on purpose they are worth much more (the Wedge +14.9 in the lane scenarios).
  - The lead's reading: drop 1 ships formations as a readable layer (glyphs, poses, a small edge) that rewards a
    player who forms them, not as a pillar of the bots' play. Raising their bonuses would feed the held balls.
  - The Wedge stays (decision 5): it costs nothing when unused.
  - The breakers that cannot cut a formation worth about 0 (7 of 22) follow from that.
- **G7's three A2.14 counter duels** at 85.8-86.7% (band 65-85): the braced Anti-heavies beat the drop's Heavies by 1-2
  points more than the band allows. Minor. Re-read after item 3's Heavy-adjacent changes.
- **G7's Full War median** 13:42 against 15:00 ± 45 s (live 14:17). Drop 1's battles end about 35 s sooner. Read again
  after items 1 and 3.
- **G7's casts per side per age:** the median is 1.0 on drop against 2.0 live, but the means are 2.08 and 2.45 against
  2.14 and 2.64. That is a median on a small count tipping over a boundary, not a change in power use. Reported as
  such.

**Then:** release run 2 on the five machines, for the batches F1d moves: G1, G1P, the G7 mirrors and duels, G5 and G7's
held balls, WP. The REVIEW re-check, the video, the owner's go.

### 10.7 Release run 2: the lead's reading and the F1e plan (2026-12-24)

The table is SIG-GATES' (f1-gates fb03717; measured commit 8c9145f: F1d's paired mirrors, the starter vanguard, item 3's
four cards, SIG-AI job 5, Moss's style). G8, G9, SIG and LEG pass; the live rows did not move. Every red row is read
below: an F1e job, live debt left as it is, or the owner's.

**Found while reading it: the AI reads the counter matrix, so a card lever is read with the matrix regenerated.**
- The bots' card book (`src/ai/book.ts`) reads the drop's compile-time counter matrix to pick counters.
- F1d item 3 read its levers as patches on the old matrix (sig1-8c84e76a), then regenerated the matrix at the commit
  (sig1-f8f8393c). Same code, same content, 1,000 matches:

  | Row | Old matrix | New matrix | Run 2 |
  |---|---|---|---|
  | Hunting Wolves | -11.2 | +23.8 | +23.4 |
  | Brigand | +1.1 | -9.4 | -9.3 |

- SIG-AI job 5 is not the cause: with job 5's AI reverted, the rows read +23.8 and -9.4.
- From here on, every lever read regenerates the matrix first (3.5 minutes). DESIGN A18.17.14's G1 note gets that rule.

**F1e jobs (drop-caused, fixable):**
1. **Hunting Wolves and Brigand (TUNE, the lead).**
   - The wolves swing from -16.9 at HP 97 and damage 11 to +23.4 at today's 100 and 12. Each read used its own matrix.
     The matrix's wolf entries jump there (against the Woolly Rhino by 16.6 points), and the bots' counter picks jump
     with them.
   - Candidates in between: HP 100 with damage 11, then HP 98 with damage 12. The Brigand: HP 209, then 213. Each is
     read on its own regenerated matrix at 1,000 matches.
   - Release run 3 confirms the chosen values. The named counters must stay ≥ 60 in the matrix (G2).
2. **Full War first-mover (SIM, the lead).**
   - Paired Full War mirrors on 300 seeds:

     | Variant | Side 0 | Mirror pairs |
     |---|---|---|
     | As shipped | 46.8% ± 3.9 (run 2: 46.5% [44.4, 48.7] on 1,000 seeds) | 155 of 300 |
     | De-phase off | 50.2% ± 1.3 | 285 of 300 |
     | De-phase and ranks' jitter off | 49.3% ± 0.8 | 294 of 300 |

   - So the bias comes from the A9a de-phase. The paired side effect is about -3.5, against +1.5 live.
   - For two units that start their first swings on one tick, the de-phase is order-symmetric: the faster swing lands
     first, equal swings go by the first unit's coin. The bias therefore comes from bigger fights. There the second unit
     processed adjusts its wait to its own target only, and drop 1 makes many more fresh engagements (knockbacks,
     charges).
   - Fix, on drop content only until the switch-on: the de-phase in two passes, so no unit's wait depends on processing
     order.
     - Pass 1: every fresh first swing takes its own coin.
     - Pass 2: each pair of units that target each other and start on the same tick is kept 3 ticks apart by a rule of
       the pair. The later impact waits; on a tie, the higher hash of id and tick.
   - Tests: a both-orders duel test, and the twin-mirror test.
   - Acceptance: paired Full and Standard mirrors at 48.5-51.5% on 300 seeds each, and goldens 01-17 unchanged.
   - It does not move Full War's length: 13:36 with the de-phase on, 13:21 with it off, on the same seeds.
3. **Full War length, 13:13 (target 15:00 ± 45 s; live 14:23) (TUNE, the lead).**
   - The ages keep live's pace (age stays 1:53 / 2:13 / 2:19 / 2:20 / 2:21 against live's 1:56 / 2:19 / 2:19 / 2:20 /
     2:20). More Full Wars simply end early: 75% of sides reach the 4th age, against 80% live. That is more knockouts in
     Bronze and Medieval, drop 1's ages.
   - Raids are not it: under 1.5% of Short Wars have raids worth over 30% of the loser's base damage.
   - Release run 1 read 13:42, before item 3, the vanguard and job 5.
   - Order:
     - First, re-read after jobs 1-2.
     - If it is still under 14:15, an ablation on paired Full mirrors: formations off, Cover off, the chargers and the
       shovers reverted, Shatter reverted.
     - Then a lever on the kind it names, or the owner's call: the drop's early ages are more decisive.
4. **The line ball, Short War, 23.5% against live 17.8% (+5.7; slack +5).**
   - **The stagger every 4th swing: no.**
     - It was worth -3.2 on the old tree.
     - It weakens every shover: the Bonker's probe (+6.6) would get worse and the Hoplite's (+1.8) would near its edge.
     - The row is 0.7 over its slack, inside its own CI ([19.6, 27.9]).
     - SIG-AI's job 5 already took it from 50.5%.
   - Re-read in run 3. If it is still over +5, SIG-AI may make one bounded change to its line-ball read: sooner, or a
     larger share of shooters. The G1 rows and the paired mirrors must stay put.
5. **The cover ball's Final Bell share, Standard War, 3% against 0% on live rules (slack +2).**
   - One point over, at 400 matches (±1.7). No lever; re-read in run 3.

**F1e results (the lead, 2026-12-24):**
- **Job 2: the first-mover bias came from the de-phase coin, not the processing order.**
  - The two passes alone left the paired mirrors at Full 46.0% and Standard 47.8% (300 seeds each).
  - A match's first clash comes at nearly the same tick between the same ids, so the coin (a hash of id and tick)
    was nearly the same in every match. At tick 250, the first Bonkers' usual clash, side 0's unit waited in every
    seed.
  - With the match seed in the drop's coins: Full 53.2% ± 3.8 and Standard 48.0% ± 3.8 (300 seeds each). Pooled,
    50.6% ± 2.7.
  - The two passes stay (order-free). Golden 18 is re-recorded; goldens 01-17 keep their hashes.
- **Job 1: four rounds, each on its own regenerated matrix (final matrix `sig1-b0c59377`):**

  | Card | Change | Readings | Final |
  |---|---|---|---|
  | Hunting Wolves | HP 100, damage 12 → 11, bite 1,000 → 1,050 ms | +4.2 at damage 11 | -9.8 (live -11.0) |
  | Brigand | HP 205 → 209, swing 1,000 → 1,050 ms | +5.3 at 209, +9.9 at 211 | -1.3 |

  - HP 97 would let the Woolly Rhino kill a wolf in one hit fewer. HP 208 would let the Destrier kill the Brigand in
    four hits instead of five.
  - Static gates:
    - G2: 159 of 162. The new one is the Pelt Rager's named counter, the Atlatl Thrower, at 56.6% in its front
      scenario (40 seeds; matrix 28.5%, unchanged). The de-phase change moved it: SIG-CONTENT renames it or accepts it.
    - G3: 48 of 61. The wolves pass again; the Shield Bearer fails.
    - G4: 30 pairs.
- **Full War length on the final tree: 13:44** (600 paired games). Run 2 read 13:13 on 2,000 games; the one-pass
  de-phase read 13:36 on the same seeds. Still under 14:15, so the cause ablation runs as release run 3's extra
  batches.

**Live debt, left as it is (no F1e job):**
- **G5's `siege_turtle` at 0%.**
  - Every turtle is 0% against tier VII on live content too: the 4-turret turtle and the tech turtle.
  - It is not the held-back Legion. The proxy is the siege-range Epic, a Cover troop and two turrets, holding at home;
    it has no Legion or testudo.
- **G2, G3 and G4**:
  - G2: the Mammoth Matriarch's two counters.
  - G3: cheap Infantry Commons answered only by dearer cards. The Hunting Wolves join them at today's numbers.
  - G4: look-alike pairs.
  - All after the switch-on, with design and ART.
- **G7's A2.14 counter duels**, 85.8-86.7% against a band of 65-85.
  - The Pikeman against the Destrier is 85.6% on live content too.
  - The Woolly Rhino (79.9 → 86.7) and the War Elephant (82.7 → 86.3) lost their cleave for Hardened, so massed
    Anti-heavies beat them a little more.
  - HP does not fix the Rhino: 85.4 from HP 600 to 640, a breakpoint plateau. HP 760 would put the Elephant at 85.0.
  - One or two points over a soft band: reported.
- **G7's casts per side per age**: the median is 1.0 against the means of 2.06 (Full) and 2.41 (Short), live 2.15 and
  2.65. A median on a small count, as in run 1.
- **G6**: members 2 of 13, breakers 16 of 22. Formations ship as a readable layer (10.6).
- **G1P's three starter-card probes** (the Bonker +6.6, the Footman -3.5, the Longbowman +4.1): the owner's (10.6 item
  3).

**Not the lead's:** WP goes to SIG-CONTENT: Kettle's Bronze level 2 at -11.9 and Ledger's Medieval level 2 at -11.1.
Their levers must also be read on a regenerated matrix where they touch card numbers.

**For the owner (plain words):**
1. Three starter cards come out a little different from today: the Bonker a bit weaker, the Footman a bit stronger, the
   Longbowman a bit weaker. Evening them out would unbalance the cards that share their place in the deck, so they stay.
   The Longbowman's new slowing arrows seem to help the enemy a little; it gets a design look after the launch.
2. The bots rarely hold formations, so formations add little in bot games. A player who forms them on purpose gets a
   real edge, and they ship as that.
3. Older issues from today's game stay for a later pass:
   - turtling at home loses every game against the hard bot;
   - a few cheap cards only have expensive answers;
   - some card pairs play alike;
   - the Mammoth has no cheap answer;
   - two counter duels are a point or two too one-sided.
4. Only if F1e cannot bring it back: Full Wars end about a minute sooner than planned, because drop 1's early ages are
   more decisive.

**Then:** release run 3 for the batches F1e moves:
- G1: every Stone and Medieval row, because a regenerated matrix moves the bots' counter picks for every card.
- The G7 mirrors and their live rows.
- G5 and G7's held balls and exploits.
- WP.

### 10.8 Release run 3: the lead's reading (2026-12-25)

Release run 3 measured 4b84628 (F1e merged). The table is `reports/rel3/reports/sig1-release/gates.md`, on f2-gates
79afd5a. Every G1 live row is identical to run 2's, so the live game has not moved.

**What F1e fixed.**
- The Hunting Wolves read −9.4 against their live row's −11.0, and the Brigand −2.4.
- The Full War first-mover reads 49.8%.
- Kettle's Bronze level 2 reads +2.5 (run 2: −11.9).

**The Full War length: no lever.**
- The 2,000-match mirror reads a median of 14:13. The band is 15:00 ± 45 s, so it starts at 14:15; live is 14:23.
- The ablation (400 paired matches each, against 13:14 without a variant):
  - links off: −0:19;
  - Cover off: +0:05;
  - Tuskback reverted: −0:27;
  - Destrier Knight reverted: +0:05;
  - Bonker reverted: +1:28;
  - Hoplite reverted: −0:22.
- Lengths are bimodal (49.5% between 12:00 and 17:00), so shifts under about 30 s are noise. The 400-match row reads a minute below the 2,000-match mirror on the same tree.
- Only today's Bonker moves the length beyond the spread, and that would undo the Bonker's signature (its stagger) to
  win 2 s on a band edge. The drop ends Full Wars about 10 s sooner than live: reported, not tuned.

**G1: five cards drift past ±3, and the lead leaves them.**
- The five, none of which F1e touched:
  - Kennel Master: +6.0 [3.9, 8.1] (run 2: +1.7).
  - Boulder Hurler: +4.0.
  - Torch Runner: −3.9.
  - Crossbowman: −3.6.
  - Thracian Raider: −3.3.
- Between runs 2 and 3 they moved by 1.5-5.4 points, through the fair coin and the regenerated matrix alone. Every
  lever needs its own matrix, and each regeneration moves the bots' counter picks for other cards by a similar amount
  (F1e's lesson, and F2's flip-flopping rows on drop 2). So chasing four rows that miss ±3 by 0.3-1.0 would move
  others.
- They go to the owner as "within 4 points of even". Kennel Master (+6.0) is the one clear case: a candidate for the
  first balance window after the switch-on, its summon timer as the lever.

**G1P.**
- The Squire Pair, Yeoman Archer and Greatsword Knight pass.
- The Pelt Rager's +7.7 (for the Bonker) and today's Shield Bearer at +4.4 (for the Hoplite) say the starter shovers
  are a little stronger than today's. That is item 1 of the owner list in 10.7: evening them out unbalances the cards
  that share their slot.

**G6's Wedge breakers stop cutting in Stone and Bronze.**
- The cuts (run 2 in brackets):
  - Spear Hunter's brace: −1.4 (+9.2).
  - Phalangite's brace: −0.9 (+9.3).
  - Bolas Thrower's slow: 4.0 (14.9).
- The Wedge's own value is unchanged (5.3-5.7).
- The likely reason is F1e's fair coin. Before it, the lower id always won the first clash, and the breakers took
  their value from that.
- On the fair coin, a braced front still cancels the charge's multiplier and knockback (`damage.ts`). But the Wedge's
  second hit on the troop behind ignores Brace by rule (`impacts.ts`), so the Wedge keeps its value against a braced
  line.
- Lever, for the first window after the switch-on, with golden 18 re-recorded once: the Wedge's second hit does not
  pass a braced front, as A18.17.5's counter column (braced troops) means.
- Until then the Wedge ships as it is. The formations are already on the owner list ("they matter when a player forms
  them on purpose").

**Unchanged from run 2, and reported:**
- `line_ball` Short reads 26.3% against 17.8% live (+8.5): a held ball, on the owner's list with the others.
- `siege_turtle` reads 0% in every format, as on live content.
- `cover_ball` reads under its live row in every format.
- The three A2.14 duels read 85.8-87.0%.
- Short War casts per stay: median 1.0.
- G2 160/162, G3 48/61, G4 30 pairs.
- G8 and G9 pass (+5.9% per unit-tick).

**For the owner** (plain words, through the orchestrator):
1. Full Wars end about 10 seconds sooner than today. Nothing else about their length changes.
2. A few cards came out up to 4 points stronger or weaker than today, and one (the Kennel Master) 6 points stronger.
   They get a look in the first balance pass after the switch-on.
3. The starter shovers (Bonker, Hoplite) stay a little stronger than today's.
4. Two War Path levels got harder for a new player: Ledger's Medieval level 2 by about 12 points, and Moss's Bronze
   level 3 by about 8. Kettle's level is fixed.
   - The lead's reading, from SIG-CONTENT's traces (`docs/signatures/reports/f1-wp.md`): Ledger's level comes mostly
     from the Kennel Master's hounds (+6.5), the card in item 2, so its fix in the first pass should ease that level
     too. Easing the bot's tier failed both ways there.
   - Moss's level was −24 before SIG-AI's gate on Moss's own style. What is left (−8) was accepted in F1e; its cause is
     not traced.
5. Braced spears no longer break a charging wedge as well as they did. A fix (the wedge's second hit stops at a braced
   front) is planned for the first pass after the switch-on.
6. Held balls of shooters behind a line of footmen win a little more often in Short War than today.

### 10.9 R2's three reviews and drop 1's fix round R2F (2026-12-25)

The reviews: `docs/reviews/d1r2-art.md`, `d1r2-ui.md` and `d1r2-play.md`. None has an S1. R2's exit is "no S1 or S2
open", so R2F closes or reports the seven S2s. The S3s are fixed now only where they are cheap, are in the owner's video, or teach a new player.

**What R2F does not touch.** No unit, economy or battle number changes. So:
- the drop-1 matrix's inputs, golden 18 and run 3's G1 table all stand;
- no release-size rerun is needed.

The new War Path data is a meta patch. It moves the drop-1 content hash and, through it, the drop-2 hash. The
orchestrator re-pins both in `merge15.test.ts` and `signatures.drop3.test.ts`.

**The War Path line** (R4's "a level that moves more than 10 points"). It is judged on two decks:
- GATES' stand-in (`newPlayerPlan`);
- the deck a new player really owns (`starterLoadout`).

Each of levels 1-5 in Stone, Bronze and Medieval is measured. The rules:
- **Harder by more than 10 on either deck:** retuned through the level's own numbers, or reported with a reading and
  a lever.
- **Easier by more than 10:** reported.
- **The lever** is the bot's card level for that one level (A5.1: 5% per level). It is a drop-1 meta patch, so it
  moves no G1 row.
  - A whole tier is too coarse: one tier lower took Bronze L3 30 points past live (`f1-wp.md`).
  - A level ships at bot level −1 when both decks land within ±10 of live.
  - If one deck would end more than 10 points easier, the level takes the setting with the smaller worst gap,
    preferring the easier one for a new player, and the rest is reported.

| Finding | Owner | What |
|---|---|---|
| PLAY S2-1: Bronze L5 (Ledger), 10-16 harder; the War Elephant | GATES reads, then the lead | Bot level 2 → 1 for that level. If that fails, report it with War Elephant Hardened 6 → 5 as the card lever. Its G1 row has room (drop −1.1, live −1.6), but the change needs the drop-1 matrix regenerated and G1 run again, so it waits for the first round after the switch-on unless the owner asks for it now. |
| PLAY S2-2: Bronze L3 (Moss) −17.2, Medieval L1 (Kettle) −10.5 on the starter deck | GATES reads, then the lead | Medieval L1: trace `revert.destrier_knight` first. Then both levels try bot level −1, by the same rule. The Hoplite is not the lever: in the mirror it is already a little stronger than today's (G1P +4.4). |
| PLAY S3-3: Medieval L2 (Ledger) −12.5 on the stand-in | GATES reads, then the lead | Same lever and rule. The lead's 10.8 reading is corrected: the cause is spread over cards (the Footman's Cover, the formations), not the Kennel Master. |
| PLAY S3-4: Stone L4 (Kettle) +11 to +17 easier | lead | Reported (the wolves' F1e nerf). |
| UI S2-1: the Stagger caption | SIG-CONTENT | "Heavies outlast it" (the sim staggers every target) |
| UI S2-2: Cover taught as a stop | SIG-CONTENT | The caption, the Shield Bearer and the Footman say the hit is softer, not stopped (25%). REVIEW round 6 (S3-2): so do the seven drop-1 Weak lines that name a Cover card ("Footman (its arrows land softer)") |
| UI S2-3: the Discus Thrower's Strong line | SIG-CONTENT | Name the Rhodian Slingers and the supports, not the Hoplite. Corrected in REVIEW round 6 (S3-1): no "Weak vs Infantry" row comes back, because drop 1's measured Weak vs cards are all Ranged and give no Weak class row; the detail shows "Strong vs Support" only |
| UI S2-5: the War Path teaching node | SIG-CONTENT | Built, not cut: a drop-1 tip on Stone L2 through a new `MetaPatch.warPathLevels` (per level: `teaches`, `botLevel`), teaching "Hold at the flag, then Charge: the run-up builds only on Charge". The same field carries the bot levels. |
| UI S2-4: the tray tip contradicts the card detail | SIG-UI | `CardInfo` in `Tray.tsx` and the Album tip build their rows with `detailCounterClasses` |
| ART S2-1: the video's seed table drifted | at R3 | Re-scan on the tree that ships; shot 3 staged with the player's Hold (`video-1.md`) |

**The S3s:**
- **Fixed in R2F:**
  - The Raider caption says "your base" even when the player's own raider runs (art cross-reference). SIG-CONTENT words it for either side.
  - UI S3-2, a no-break space between a number and its unit, and UI S3-3, the Scorpion's "three": SIG-CONTENT, in the drop-1 strings.
  - UI S3-6 and the play cross-reference: a caption counts an event only while its unit is in view, and a carried caption waits until its family is on screen. SIG-UI.
- **Already fixed:** UI S3-1. `kw.warCry.rule` holds no number since F2.
- **Closed:**
  - PLAY S3-5. Pip fields no Anti-heavy by design: he is the onboarding General (A8, `generals.ts`), and the counter web's lesson holds against every other General.
  - UI S3-7. The Thracian Raider's ×1.86 at the base reads as double, and a number change would move G1.
- **In the release notes:** UI S3-4. The Mammoth answers are not stated as fact.
- **Recommended before R3, not an R2 condition:** VIEW and ART's art S3-6 (the War Cry ring on the ground layer), S3-1 (a thicker charge trail) and S3-2 (the Destrier's `charge_hit` pose). The owner's video lands on all three.
- **After the switch-on:**
  - PLAY S3-1 (a ladder row against the tier IV bots).
  - PLAY S3-2 (Kettle's raids in Short War; changing them now would move his War Path levels, Medieval L1 among them).
  - PLAY S3-6 (the loss tips).
  - UI S3-5, S3-8 and S3-9.
  - The Discus Thrower's Weak vs Infantry row, if the lead wants one (REVIEW round 6, S3-1): a counter-data change that moves the content.
  - ART S3-3, S3-4, S3-5, S3-7 and S3-8.

**Order:**
1. SIG-CONTENT, SIG-UI and GATES start at once.
   - GATES' level variant sets a level's bot level on compiled content, so its reads do not wait for CONTENT's field.
2. The lead sets the bot levels in `drop1.ts` once GATES' reads and CONTENT's field are in.
3. GATES runs the War Path table on the merged tree: levels 1-5 in three regions, both decks, drop against live,
   about 24,000 matches. It runs on one cloud shard, or locally if the cloud is busy. The table also serves as R4's War Path check.
4. REVIEW spot-checks the S2 fixes at 844 × 390 and 1280 × 720, and reads the table. Any reported level goes to the owner before R3.

**For the owner, corrected** (replaces 10.8 item 4):
- **Starter-deck figures.** The early War Path is measured with the deck a new player really owns. In R2's reading:
  - Moss's Bronze level 3 was about 17 points harder.
  - Ledger's Bronze level 5 was about 10-16 points harder.
  - Kettle's Medieval level 1 was about 10 points harder.
  - Ledger's Medieval level 2 was about 7 points harder (12 on the stand-in), spread over several cards.

  R2F retunes these through each level's opponent card level. The final figures come from GATES' table.
- **Kettle's first Stone level** got about 11-17 points easier (the wolves' fix).

**GATES' reads and the lead's bot levels** (f2-gates a995d92, `docs/signatures/reports/r2f-gates.md`; drop 1 against live, 200 seeds × 2 sides, drop − live, CIs about ±5-6):

| Level | Stand-in as is | Starter as is | Stand-in at −1 | Starter at −1 | Set |
|---|---|---|---|---|---|
| Bronze L3 (Moss) | −7.8 | −14.1 | +4.2 | +2.9 | bot level 2 → 1 |
| Bronze L5 (Ledger) | −15.6 | −11.9 | −3.5 | −0.8 | bot level 2 → 1 |
| Medieval L1 (Kettle) | −2.4 | −7.2 [−13.2, −1.3] | +19.5 | +18.0 | kept at 3 |
| Medieval L2 (Ledger) | −12.5 | −6.1 | +4.4 | +2.4 | bot level 3 → 2 |

- **Medieval L1:** today's setting has the smaller worst gap, and both decks are within ±10. `revert.destrier_knight`
  closes it fully (+0.4 and −0.6), so the Destrier Knight goes on the first post-switch balance list.
- **The content hash:** the War Path is not part of it, so drop 1's (d20a3fe7) and drop 2's (8fd22de2) do not move, and
  no pin moves. GATES' final table names the commit instead.
- **For the owner:** with these, every early level R2 found harder is within about 4 points of today on both decks.
  Kettle's Medieval level 1 stays about 2-7 points harder, from the Destrier Knight, and is fixed with the post-switch
  list. Kettle's first Stone level stays about 11-17 points easier.

**The final War Path table** (f2-gates c11c87e, `r2f-gates.md`; f2-lead 429c3acf with the content's own bot levels,
Stone, Bronze and Medieval L1-L5, both decks, 200 seeds × 2 sides a row, 24,000 matches, none crashed):
- **14 of 15 levels are within ±10 of live on both decks.** The three retuned levels read as GATES' lever reads did.
  The largest harder gap is Medieval L1 on the starter deck, −7.2.
- **Stone L4 (Kettle) is the one level out:** +11.4 / +12.9, easier on both decks (PLAY S3-4, the wolves' F1e
  change). It is reported, not retuned: easier is the safe direction for a new player, and the level stays harder
  than Stone L1-L3.
- **R2's War Path condition is met:** no early level is more than 10 points harder for a new player. What is left
  for R2's exit is REVIEW's spot-check of the five UI S2s.
