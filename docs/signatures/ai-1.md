# Track SIG-AI, job 1: the AI plays and answers drop 1's signatures and formations (queue items 51 and 52)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). The
bots must use the new mechanics and answer them with the same commands and the same public information as a player
(DESIGN A7.1), and they must play **exactly as today** on live content until drop 1 ships.

Read first: `docs/signatures/PLAN.md`, `docs/DESIGN.md` A18.17 (above all A18.17.3, A18.17.5, A18.17.6, A18.17.11)
and A7 (A7.1-A7.4), `docs/design-history/item51-signatures.md` sections 4.2 (each family's "AI" line), 5.5 and 10.5,
`item45-testudo.md` 4.1 ("How the AI plays it" and "answers it"), `CLAUDE.md`, `docs/art-round/COMMON.md` sections
0, 2 and 3. Then `src/ai/{book,brain,scoring,counters,estimate,personalities,tiers,mistakes,view,harness}.ts`.

- **Worktree:** `S/wt-sig-ai` (branch `sig-ai`). **Ports:** 8191-8193. **Scratch:** `S/sig-ai/`. **Lock tag:** `SIGAI`.
- **Report:** `docs/signatures/reports/ai.md` (`git add -f`).
- **You own:** `src/ai/**` (the signature rules and `src/ai/test/signatures*.test.ts`). The General plans are
  content (CONTENT writes their drop-1 patches); you own the brains and personalities.

## The rule above all

Every new rule keys on content fields that live content does not have (`cover`, `raider`, `hardened`, `testudo`,
`firstHitBonus.runUpLu`, `AttackDef.shove|shatter`, `UnitDef.formation`, `economy.formation.links`) or on
observation fields the sim emits only for them (`units[].charging`, `.formation`, `.testudo`). Never hard-code card
ids. Prove it: a regression test that plays a fixed set of bot-vs-bot matches on live content and compares their
final hashes before and after your change (record them first), plus the existing AI tests.

## Tasks, in order

1. **Book** (`book.ts`): per-card flags read from the content: raider, cover (and its `stops`), hardened, shatter,
   momentum, shove, aimed (`aim`), siege range, testudo, and the formation role.
2. **Threats** (`estimate.ts`): raiders count as base threats (they ignore your shooters); a charging troop's next hit
   counts double; a closed testudo is worth more against your ranged-only answers.
3. **Answering:** counter scoring as today, plus ×1.25 for splash, arcs, Shatter, shoves and divers against an
   observed formation; one melee troop kept between the gate and the fight while enemy raiders are scouted; against a
   scouted Legion, a turret its shields do not stop (by the coverage rule against the turret's attack) gets +50% in
   `bestTurretCard` (tier V+, tier VII remembers it), a closed legionary counts ×1.2 in a power's value (tier V+).
4. **Building** (`brain.ts`): in a banked wave, train the Cover troop before the shooters and formation cards in
   pairs; hold to form up before a push (the push gate exists); release chargers from Hold when the lane ahead is
   clear for 120 lu; in the push gate an enemy turret the shields stop counts 50% while your own front is a
   legionary (tier V+).
5. **Tiers** (`tiers.ts`): 0-II never plan formations (they still form by chance); III-IV train Cover before shooters;
   V+ build and break formations; VII+ time pushes to their own War Cry. A tier-scaled mistake: "builds an arrow
   turret against a scouted Legion".
6. **Generals** (`personalities.ts`): the styles of A18.17.11 (Kettle raids and charges; Moss walls and shooters;
   Ledger Hardened heavies; Boomsworth artillery; Rook Shatter and braced answers; Tempest War Cries and supports).

The sim lands its kinds in milestones (PLAN section 7): build 1-2 first; test raider rules after SIM M2, formations
after M1-M2, the Legion after M3. Use `contentFor({ signatures: 1 })` (CONTENT C1) in your tests, and the drop-1
counter matrix once CONTENT has generated it.

## Checks

- Unit tests per rule on drop-1 content: never an illegal command (fuzz 200 matches), the action cap, only
  `Observation` read; the live-content regression hashes unchanged.
- With GATES, on drop-1 content (smoke, through `S/bin/quiet.sh SIGAI <min> ...`): tier ordering (X beats I ≥ 90%, VII
  beats III ≥ 75%), `value.legion` 50-62%, and the bot answers `raider_rush`, `mono_momentum` and `mono_legion`.

Commit at least every 45 minutes; message the orchestrator at each task group and hourly. Your final answer: short,
with the commits.
