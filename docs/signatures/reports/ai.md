# Track SIG-AI report: the bots play and answer drop 1's signatures and formations (queue items 51 and 52)

Worktree `S/wt-sig-ai`, branch `sig-ai` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/ai-1.md`. Lock tag `SIGAI`;
scratch `S/sig-ai/`.

## Status (kept current; newest first)

- 2026-12-15 ~10:25 UTC: **tasks 3-6 built** (65502a5, merged with `main-ipy06f` as 02ec128). Drop-1 fuzz 30: 0
  rejected, 0 over the action cap; the observation-only clone test; tier ordering on drop-1 Short War with the rules
  on and off (A/B on the same seeds, n = 100): VII beats III 89% on, 90% off; X beats I 24-0 (quick test). Next: the
  raider matches after SIM M2 (`S/sig-ai/raid_smoke.ts` is ready), the Legion after M3, GATES' smoke rows once their
  proxies and the regenerated drop-1 matrix are in `main-ipy06f`.
- 2026-12-15 ~09:45 UTC: **tasks 1-2 done** (a1ce1fb): the signature book and the threats, plus the first answering
  rule (formation breakers ×1.25, tiers V+) and the tier columns. The live regression keeps every hash. Next: tasks
  3-6 (raid guard, the Legion's answers, Cover first, pairs, form-up hold, chargers, War Cry timing, mistake, styles).
- 2026-12-15 ~09:21 UTC: the live regression recorded at c05a3fd (d470990), before any signature rule.

## The rule above all: live content plays exactly as today

Every rule keys on content fields that live content does not carry (`cover`, `raider`, `hardened`, `testudo`,
`firstHitBonus.runUpLu`, `AttackDef.shove|shatter|aim|coverPass`, siege range, `UnitDef.formation`,
`economy.formation.links`) or on observation fields the sim reports only for them (`units[].charging`, `.formation`,
`.testudo`). No card id appears in a rule. The proof:

- `src/ai/test/signatures.live.test.ts`: 12 fixed bot-vs-bot matches (every personality with its War Plan, the
  Balanced brain on the baseline plan, tiers 0-X, card levels 1 and 7, Short War and its one- and two-age windows,
  Standard War) and the first 6 fuzz cases (random plans, levels, formats, modifiers) on `contentFor({ signatures: 0 })`.
  Each must end with the final state hash, command stream hash, tick count and winner recorded at c05a3fd.
- Determinism: no new rule draws from the bot's RNG; a new mistake kind sits last in the pick order, so a situation
  without it keeps the same options in the same order.

## Tasks

| # | Task | State | Commit |
|---|---|---|---|
| 0 | Live regression recorded first | done | d470990 |
| 1 | Book (`book.ts`): signature facts per card, shot facts and the coverage rule, melee/braced/diver/breaker flags | done | a1ce1fb |
| 2 | Threats (`estimate.ts`): raiders as base threats, charging ×2, closed testudo ×1.5 vs ranged-only answers | done | a1ce1fb |
| 3 | Answering: breakers ×1.25 vs formations; raid guard and raids into all-ranged armies; turret vs Legion +50%; closed legionary ×1.2 in powers | built (raider match tests after SIM M2, Legion after M3) | see below |
| 4 | Building: Cover first, pairs, hold to form up, release chargers, push gate with a leading legionary | built | see below |
| 5 | Tiers: the columns; the arrow-turret mistake; VII+ War Cry timing | built | see below |
| 6 | Generals: signature styles | built | see below |

## What was built (for the other tracks)

- **`book.ts`**: `UnitCard.sig` (`SigCard`: `raider`, `plunder`, `cover {behind, bp, shield}`, `hardened`, `shatter`,
  `momentum {runUp, multBp}`, `shove`, `aimed`, `siegeRange` (first attack ≥ 500 lu with a minimum range ≥ 150),
  `coverPass`, `testudo {bp, shield}`, `role`), null on every card without a drop field; `UnitCard.shot` (`ShotFacts`:
  range, damage type, area kind, splash, arc, coverPass, shatter) and `TurretCard.shot`; `stopsShot(shield, shot)` (the
  coverage rule of A18.17.4, the roof's arcs and small splash included); `UnitCard.melee` (stops a raider: first attack
  under `formation.meleeRangeLu`, not a follower, air or fort), `braced`, `siegeOnly`, `diver`, `formationBreaker`
  (splash, arc, Shatter, Shove or a dive), `warCryTicks`; `CardBook.sigActive` and `links`.
- **`estimate.ts`** (threats): `threatBp` / `threatValue` (a charging troop ×2; a closing or closed testudo ×1.5 while
  every own ground troop within 300 lu of it has a shot its shields stop), `raiderUnblocked` (no own melee troop or
  built fort between the raider and the gate), `gateThreat` (the f_pressure sum: threats within 480 lu plus every
  unblocked raider in the bot's half).
- **`counters.ts`**: the counter sample weighs seen enemies at their threat value and flags those in a link formation
  (`formed`; the testudo is answered by its own rules); `counterScore(..., breakFormations)` puts a breaker's cell ×1.25
  against formed samples (capped at 1).
- **`view.ts`**: `SeenUnit.charging`, `.formation`, `.testudo`.
- **`tiers.ts`**: `sigCoverFirst` (III+), `sigFormations` and `sigLegion` (V+), `sigWarCry` (VII+).
- **`signatures.ts`** (the brain's rules, tasks 3-6): `raidersScouted`, `isGuardCard`, `raidGuardMissing`, `raidOpen`;
  `legionShields`, `turretAnswersShell`, `turretDefence` (the push gate's 300 per turret, 150 for a turret the shields
  of the bot's leading legionary stop); `partnerRoles`, `atFlag`, `unformedAtFlag`, `heldChargers`; `isShooter`,
  `coverOut`; `WarCryWatch` (fed by `BotMemory` on drop-1 content); `SigStyle`, `scoutedFamilies`, `sigStyleBonus`.
- **`brain.ts`**: the train scores take the style (like a group bias), the bonuses (raid guard +6,000, raids +3,000,
  pair partners +5,000) and the Cover-first order; the push gate's turret defence; the form-up and War Cry wait (at
  most 8 s) before a Charge from Hold; the Legion turret bonus in `bestTurretCard` and the arrow-turret mistake.
- **`scoring.ts`**: `PowerContext.shellBp` (×1.2 at V+) on a closing or closed legionary's power value.
- **`mistakes.ts`**: `arrowTurretVsLegion`, last in the pick order. **`personalities.ts`**: `Personality.sigStyle`.

## Choices inside the brief (to fold into DESIGN at the lead's next pass)

- "A charging troop's next hit counts double": the AI values units by card value, not by hit, so a charging troop
  counts ×2 in the threat estimates that answer it (the pressure sum and the counter sample). The army totals
  (f_push, Hold, the push gate) keep card values, so the drop's balance levers stay where they were.
- "A closed testudo is worth more against your ranged-only answers": ×1.5 when every own ground troop within 300 lu
  of the shell fires shots its shields stop (and at least one does); with a melee troop, a laser or a siege bolt among
  them, ×1.
- "Raiders count as base threats": an unblocked raider counts in the pressure sum wherever it stands in the bot's half;
  a blocked one only within the usual 480 lu.
- Siege range is read as data (a first attack of at least 500 lu with a minimum range of at least 150 lu): no live
  card has one.

## Checks run

- 2026-12-15 10:08-10:24 UTC (quiet, snapshot of 65502a5's tree `S/sig-ai/snap-t36`): `signatures.live.test.ts` (18
  matches) and `fuzz.test.ts` (60 live matches) green; `signatures.matches.test.ts`: drop-1 fuzz 30 matches, 3,360 bot
  commands, 0 rejected, 0 over the action cap; the clone test (2 matches) green; drop-1 tier X vs I 24-0-0, VII vs III
  18-6-0 (quick bars 77.8% and 57.3%). A/B (`S/sig-ai/ab_tiers.ts`, drop-1 Short War, Balanced brain, baseline plan,
  mirrored seeds 7000-7049): VII vs III 89-11 with the signature AI, 90-10 without it (the book's facts cleared and the
  observation's signature fields stripped), so the rules cost the upper tier nothing there.
- Unit tests (heavy): the five `signatures.*` unit files (157 with brain, scoring, tiers, a18, release) and
  controller, forts, parts, powers, lastBase (80; one emote test timed out at load 18 and passes alone); `tsc` on
  `tsconfig.json` and `tsconfig.node.json` and `eslint src/ai` clean.
- 2026-12-15 09:42 UTC, through `S/bin/quiet.sh SIGAI` on a snapshot of the tasks 1-2 tree (`S/sig-ai/snap-t12`):
  `signatures.live.test.ts` (18 matches) and `fuzz.test.ts` (60 live matches, 0 rejected) green.
- `signatures.book.test.ts` (13) and `signatures.threats.test.ts` (11) green; `tsc -p tsconfig.json` and `eslint src/ai`
  clean (through `S/bin/heavy.sh SIGAI`).
