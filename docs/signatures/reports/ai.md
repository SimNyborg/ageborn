# Track SIG-AI report: the bots play and answer drop 1's signatures and formations (queue items 51 and 52)

Worktree `S/wt-sig-ai`, branch `sig-ai` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/ai-1.md`. Lock tag `SIGAI`;
scratch `S/sig-ai/`.

## Status (kept current; newest first)

- 2026-12-21 ~16:40 UTC: **job 2 done** (the held long-range ball, a live fix; section "Job 2" below). The proxy
  `longrange_ball` is in the live B12 set (49642c0, 92156fa, bc9aa3b: GATES' files, approved), and from tier V the bot
  answers a held long-range ball (f759642): against it tier VII now loses 34% in Short War and 44% in Standard War
  (73% and 74% before; gate 45%); every other row of the full live B12 smoke is unchanged. The live regression is
  re-recorded with the four moved matches named (5b5f868).
- 2026-12-21 ~12:48 UTC: **preview with SIG-CONTENT's job 4** (`sig-content` da3b5a5 on this tree: job 3 plus the
  matrix 62bae6a with riders counted with their carrier; scratch copy `S/sig-ai/snap-j4`, log `S/sig-ai/verify_j4.log`;
  run through `S/bin/heavy.sh SIGAI`, as the coordinator now asks for deterministic match batches). Every check passes
  with no AI change, the same as job 3 except where a rider card plays: drop-1 fuzz 200: 25,475 commands, 0 rejected,
  0 over the cap; tier ordering 100-0 and 94-6; `value.legion` 56.5% with draws half; GATES' smoke rows `raider_rush`
  5.0% / 0.0%, `mono_momentum` 0.0% / 0.0%, `mono_legion` 2.5% / 2.5%; the live regression keeps every hash.
- 2026-12-21 ~11:45 UTC: **preview with SIG-CONTENT's job 3** (`sig-content` 11a92e3 on this tree: the lead's shove
  in reach 1a9a78a and the matrix 9686669, summons counted; scratch copy `S/sig-ai/snap-j3`, log
  `S/sig-ai/verify_j3.log`). Every check passes with no AI change: the live regression keeps every hash; drop-1 fuzz
  200: 25,659 commands, 0 rejected, 0 over the cap; the clone test green; tier ordering X beats I 100-0, VII beats III
  94-6 (n = 100); `value.legion` 56.5% with draws half (50 wins, 13 draws, n = 100); GATES' smoke rows `raider_rush`
  5.0% / 0.0%, `mono_momentum` 0.0% / 0.0%, `mono_legion` 2.5% / 2.5% (Short / Standard War, n = 40), 0 crashes; the
  mono-Legion in its own one-age window 52.5% with the signature AI, 57.5% without. Win rates here count draws half,
  as GATES' tools do (`tools/lib/stats.ts`); the earlier `value.legion` lines give wins and draws apart.
- 2026-12-21 ~10:50 UTC: **the full re-run on the merged tree** (`main-ipy06f` ec1f521: the regenerated matrix
  2e10a86, `@/content/drops`, SIM M4 and G9's cheaper formation pass; `sig-ai` fast-forwarded to it, the two test
  imports came with 1c7be73). Every check passes with no AI change: the live regression keeps every hash; live fuzz
  60: 0 rejected; drop-1 fuzz 200: 25,343 commands, 0 rejected, 0 over the cap; the clone test green; tier ordering X
  beats I 99-1, VII beats III 88-12 (n = 100); `value.legion` 52%, 14 draws (n = 100); GATES' smoke rows all pass;
  235 unit tests, `tsc` and `eslint src/ai` green. Numbers are the preview's to the match, as SIM's G9 change
  promised (identical results). Next: the same re-run once the matrix is regenerated after the lead's shove change.
- 2026-12-21 ~10:20 UTC: resumed after the machine's reboot (paused since 2026-12-15 21:35, nothing lost). Added the
  Generals' style check run before the pause (below). Waiting for `main-ipy06f` with SIG-CONTENT's job 2 (the
  regenerated matrix 2e10a86 and `@/content/drops`, 1c7be73, which also moves the `contentFor` import of this track's
  two test files); the full re-run on it is scripted (`S/sig-ai/mk_final.sh`, `S/sig-ai/verify_final.sh`).
- 2026-12-15 ~21:00 UTC: **preview with SIG-CONTENT's regenerated matrix** (`sig-content` 2e10a86 on this tree: a
  no-ref merge-tree in `S/sig-ai/snap-cx`). Every drop-1 check passes with no AI change: fuzz 30: 0 rejected, 0 over
  the cap; the clone test green; tier ordering X beats I 99-1, VII beats III 88-12 (n = 100); `value.legion` 52%, 14
  draws (n = 100); GATES' smoke rows all pass, `raider_rush` now 0.0% (table below). Next: the full re-run once
  `main-ipy06f` has the matrix.
- 2026-12-15 ~20:45 UTC: **re-verified on the real tree** (`main-ipy06f` 98481c4: SIM M2 and M3, GATES' tools, this
  track's 00cd9dc; drop-1 matrix still the pre-M3 d8ba62e). The live regression keeps every hash; live fuzz 60: 0
  rejected; drop-1 fuzz 200: 24,396 commands, 0 rejected, 0 over the cap; the clone test green; drop-1 tier ordering
  (n = 100 each) X beats I 100-0, VII beats III 92-8; `value.legion` 53% (n = 100, band 50-62%); GATES' smoke rows
  pass (table below). Next: the same drop-1 checks once SIG-CONTENT's regenerated matrix is in `main-ipy06f`.
- 2026-12-15 ~19:50 UTC: **raids measured against SIM M2** (8d80583, WIP backup; the session sat idle from about 12:00
  to 19:44). In scratch previews of M2 (the lead's `sig` sim) and M2+M3 (a no-ref `git merge-tree` of `sig` and
  `sig-simb`), against a scripted raider rush: the design's raid guard made the bot worse and is left out; raiders as
  base threats now feed the turrets, not urgency; Plunder's gold is kept back (no more `noGold` rejections). The live
  regression holds on both previews. Next: re-run the checks on the final rules, then GATES' smoke rows once M2, M3,
  the regenerated matrix and the proxies are in `main-ipy06f`.
- 2026-12-15 ~10:25 UTC: **tasks 3-6 built** (65502a5, merged with `main-ipy06f` as 02ec128). Drop-1 fuzz 30: 0
  rejected, 0 over the action cap; the observation-only clone test; tier ordering on drop-1 Short War with the rules
  on and off (A/B on the same seeds, n = 100): VII beats III 89% on, 90% off; X beats I 24-0 (quick test). Next: the
  raider matches after SIM M2 (`S/sig-ai/raid_smoke.ts` is ready), the Legion after M3, GATES' smoke rows once their
  proxies and the regenerated drop-1 matrix are in `main-ipy06f`.
- 2026-12-15 ~09:45 UTC: **tasks 1-2 done** (a1ce1fb): the signature book and the threats, plus the first answering
  rule (formation breakers ×1.25, tiers V+) and the tier columns. The live regression keeps every hash. Next: tasks
  3-6 (raid guard, the Legion's answers, Cover first, pairs, form-up hold, chargers, War Cry timing, mistake, styles).
- 2026-12-15 ~09:21 UTC: the live regression recorded at c05a3fd (d470990), before any signature rule.

## Job 2: the held long-range ball (a live fix, 2026-12-21)

GATES found (ec1f521, `S/sig-gates/diag/live-heldballs/`) that G5's Legion screen wins 78% against tier VII in Short
War on the live content, where it has no Legion: a ball of Long range and Ranged troops behind a thin front, held at
the flag (800) with the Support aura. The B12 exploit set never covered it. The lead wanted it fixed in the AI,
outside the drops.

### Task 1: the proxy in the live B12 set

`longrange_ball` (`tools/proxies.ts`, 49642c0) is `legion_screen` without its testudo slot: the age's Long range Rare
in the seventh troop slot, the Ranged Common and the Support aura weighted up, held at 800 like `flag_ball`, its
research, saving for its picks. It joins `EXPLOIT_PROXIES` with a gate of ≤ 45% like `flag_ball` (`tools/exploits.ts`,
92156fa) and the proxy test counts it (`tools/test/proxies.test.ts`, bc9aa3b). These are GATES' files, edited with the
orchestrator's approval in small commits that name them; GATES reviews them at the merge. Against the AI before the
fix (live, n = 100, seeds 1+): 73% in Short War, 74% in Standard War.

### Why the ball wins

- **By tier** (the AI before the fix, Short War): III 75%, IV 65%, V 38% (59% in Standard), VI 58% (72%), VII 73%
  (74%), VIII 80%, X 92.5% (n = 100 for V-VII, 40 for the rest). The better the bot, the worse it does.
- **Traced** (`S/sig-ai/job2/timeline.ts`, `slices.ts`): tier VII read the ball like any held line (its value ×1.5
  plus the enemy turrets in the push gate's D), so it banked, researched and baited while the ball massed; its armies
  were even at 5:00 (931 against 908, n = 20), then it lost the pop-cap fights (lost 1,680 to the ball's 1,247 by the
  Siege), and at the Siege it had half the ball's army (649 against 1,226) and its base crumbled. Tier V, which reads
  no held line, went at the ball whenever its army passed a small gate and kept it below 550 all match.
- **By age** (one-age windows, n = 40): the ball is worst in Medieval (74%) and Gunpowder (62.5%), where the Yeoman
  Archer and the Coehorn Crew outrange the bot's shooters by 200 lu; the Long range arcs land on standing troops and
  miss walking ones (A2.7).
- **Not the cause** (each switched off alone at tier VII, n = 100): the held-line reading, bait, waves, counter depth,
  the power ROI bar, research timing and composition memory all left the ball at 67-82%.

### Task 2: the answer (`src/ai/balls.ts`, f759642)

From tier V (`TierParams.answersBall`), against an enemy army that fields Long range troops worth 150 or more (read
from the cards: a Ranged troop whose first attack is an arc with a minimum range, `ShotFacts.minRange`):

1. **Early waves** against a held long-range ball: its D is its own plain value (it holds at its flag, outside its
   turrets' reach), and a wave goes once the bot's army is worth 0.6 of it.
2. **Training, not banking**, against a set one (held 20 s, 300+ on the line) while the bot's army is worth less: no
   bank, no bank-up wave, no Treasury goal from the failed gate.
3. **No War Council item** while a set one masses.
4. **No bait** into a held one: every bait charged the whole army at it.
5. **Healers and splash**: Support cards +6,000 and splash cards +3,000 in the train scores against a held one (the
   bot fielded 1% Support against the ball's 20%).

Each rule was removed alone and measured (live, n = 100, seeds 1+, Short / Standard War, from 34% / 44% with all;
the ablation ran on the version just before two neutral rules were dropped, 32% / 43%): early waves 66% / 70%,
healers and splash 41% / 57%, no bait 42% / 54%, no War Council item 38% / 50%, training not banking 31% / 45%. Built
and measured without effect, so left out: meeting a released long-range ball head-on, and moving the flag onto
shooters that shell the bot's line from outside its turret cover (both 33% / 43% and 32% / 43% when removed). Tried
and worse: keeping pace with every set ball (the flag ball rose from 43% to 54%), no over-commit into a set ball
(the eager train in that mistake was keeping the army growing), stopping a pop-capped wave at a set ball, a bigger
Support bonus (9,000: 48% / 52% in Standard).

### Task 3: measured (live, through `heavy.sh`)

**The full live B12 smoke** (`sim-cli exploits`, every proxy, Short and Standard War, n = 100, the A18.12, A2.9.12 and
lane rows; 7,840 matches each, seeds 1+) with the AI before (bc9aa3b) and after (f759642): only the two
`longrange_ball` rows moved, **73.0% → 34.0% (Short) and 74.0% → 44.0% (Standard), both now under the 45% gate**.
Every other row has the same number before and after, so no other exploit row, turtle row or bait row moves. The
rows that fail both times fail on the live content already (GATES' G7 notes): the five turtles at 0% (band 35-45%),
the bait gain +0.0 points, `no_power` 42% in Standard (20-40%), `no_research` 51% in Short (≤ 30%) and
`few_then_evolve` 11% against tier IV (≤ 10%). Logs: `S/sig-ai/job2/b12-old.out`, `b12-new.out`.

**Other seeds** (101+, n = 100): 41% in Short War and 48% in Standard War, so the Standard row sits near its gate (a
true rate of about 46%); stronger variants did not move it robustly (Support 9,000; waves at 0.5; splash 6,000:
46-50% averaged over both seed sets).

**Untouched by construction**: the Balanced brains of the tier-ordering tests play the baseline plan, which has no
Long range card, so the rules never fire there (the live `tierOrder.*` results are unchanged; see the checks below).
The flag ball (no Long range troops) is unchanged: 43% and 21%.

### Task 4: the live regression

The rules change live play on purpose, so `signatures.live.test.ts` is re-recorded (5b5f868). Four of its 18 matches
moved; in each, one side held with Long range troops and a tier V+ bot on the other side read its ball (held, never
set; `DecisionTrace.ball` now reports the reading):

| Match | Who read whose ball | Before → after |
|---|---|---|
| `short boomsworth VI vs twins VII` | Twins VII read Boomsworth's (a Long range card in every age) 28 times from 4:08 | Twins win, 9,180 → 8,868 ticks |
| fuzz 1 (Short, Warden VIII vs Moss IX) | Warden read Moss's (Yeoman Archer) 20 times from 5:48 | Moss wins, 9,042 → 9,085 ticks |
| fuzz 3 (Standard, Tempest X vs Boomsworth VI) | Tempest read Boomsworth's 20 times from 3:48; Boomsworth read Tempest's (Trench Mortar) 9 times from 9:53 | Boomsworth won; now Tempest (tier X) wins |
| fuzz 5 (Standard, Tempest VI vs Echo VI) | Tempest read Echo's (Yeoman Archer, Arc Lobber) 31 times from 4:46 | Echo won; now Tempest wins |

The other 14 keep their c05a3fd results; the old rows stay in comments next to the new ones.

### Checks (2026-12-21, 5b5f868, through `heavy.sh`)

- **The whole test suite** (`vitest run`): 402 files, 9,199 tests passed, 2 skipped; the live tier-ordering files
  (`tierOrder.*`), GATES' tool tests and `balls.test.ts` (7 tests, one per rule) among them. `tsc` on both projects
  and `eslint src/ai` clean.
- **Drop 1 keeps its behaviour** (drop-1 matrix 2e10a86): fuzz 30 and the clone test green; fuzz 200: 25,158
  commands, 0 rejected, 0 over the cap; tier ordering X vs I 99-1, VII vs III 88-12 (n = 100, the same as before:
  the baseline plans have no Long range card); `value.legion` 59% with draws half (52 wins, 14 draws, as before);
  GATES' rows of the SIG-AI brief pass (Short / Standard, n = 100): `raider_rush` 1.0% / 0.0%, `mono_momentum` 0.0%
  / 0.0%, `mono_legion` 3.0% / 7.0%.
- **G5's held balls on drop content** (GATES' failing rows; for information): the Legion screen falls from 77% / 78%
  to 65% / 68% with this answer (it fields Long range troops), still over its 45% gate; the cover ball (Cover and
  shooters, no Long range card) stays at 82% / 78%.

## The rule above all: live content plays exactly as today

(For the signature rules. Job 2 above is a live rule outside the drops and changed four of the regression matches on
purpose; the table was re-recorded for it, 5b5f868.)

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
| 3 | Answering: breakers ×1.25 vs formations; raids into armies that cannot stop them; unblocked raiders feed the turrets; Plunder's gold kept back; turret vs Legion +50%; closed legionary ×1.2 in powers (the raid guard measured worse and left out) | done, measured on M2+M3 | 65502a5, 8d80583, d1048f8, 00cd9dc |
| 4 | Building: Cover first, pairs, hold to form up, release chargers, push gate with a leading legionary | done | 65502a5 |
| 5 | Tiers: the columns; the arrow-turret mistake; VII+ War Cry timing | done | 65502a5 |
| 6 | Generals: signature styles | done | 65502a5 |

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
  built fort between the raider and the gate), `gateThreat` (the f_pressure sum: threats within 480 lu, at threat
  value), `raidThreat` (every unblocked raider beyond 480 lu in the bot's half; read for turrets and mounts only).
- **`counters.ts`**: the counter sample weighs seen enemies at their threat value and flags those in a link formation
  (`formed`; the testudo is answered by its own rules); `counterScore(..., breakFormations)` puts a breaker's cell ×1.25
  against formed samples (capped at 1).
- **`view.ts`**: `SeenUnit.charging`, `.formation`, `.testudo`; `plunderReserve` (the gold enemy plunderers near the
  gate can take before the next decision is kept back from spending, so a train never fails on `noGold`).
- **`tiers.ts`**: `sigCoverFirst` (III+), `sigFormations` and `sigLegion` (V+), `sigWarCry` (VII+).
- **`signatures.ts`** (the brain's rules, tasks 3-6): `raidOpen`;
  `legionShields`, `turretAnswersShell`, `turretDefence` (the push gate's 300 per turret, 150 for a turret the shields
  of the bot's leading legionary stop); `partnerRoles`, `atFlag`, `unformedAtFlag`, `heldChargers`; `isShooter`,
  `coverOut`; `WarCryWatch` (fed by `BotMemory` on drop-1 content); `SigStyle`, `scoutedFamilies`, `sigStyleBonus`.
- **`brain.ts`**: the train scores take the style (like a group bias), the bonuses (raids +3,000, pair partners
  +5,000) and the Cover-first order; the turret and mount scores read `raidThreat` with the pressure sum (urgency does
  not); the push gate's turret defence; the form-up and War Cry wait (at most 8 s) before a Charge from Hold; the
  Legion turret bonus in `bestTurretCard` and the arrow-turret mistake.
- **`scoring.ts`**: `PowerContext.shellBp` (×1.2 at V+) on a closing or closed legionary's power value.
- **`mistakes.ts`**: `arrowTurretVsLegion`, last in the pick order. **`personalities.ts`**: `Personality.sigStyle`.

## Raids against SIM M2 (scratch previews, 2026-12-15)

A scripted raider rush (`S/sig-ai/snap-m23/scratch/raid_ab.ts`: the tray's raider whenever affordable, Charge, no
turrets) against the Balanced brain at tier VII on its baseline plan, drop-1 Short War, mirrored seeds 9100+.
"Off" clears the book's signature facts and strips the observation's signature fields (the pre-signature AI).

| Configuration | Sim | n | Raid side wins | Bot base lost (avg) | Bot commands rejected |
|---|---|---|---|---|---|
| Signature AI off | M2 | 40 | 15% | 38.7% | 1 |
| As first built: guard (cheapest melee, kept at all times) + raider urgency | M2 | 40 | 27.5% | 57.5% | 1 |
| Guard only | M2 | 40 | 30% | 52.9% | 1 |
| Raider urgency only | M2 | 40 | 20% | 46.7% | 2 |
| Neither | M2 | 40 | 12.5% | 36% | 1 |
| Guard on a breach (best melee by the matrix) + raiders for turrets + Plunder reserve | M2+M3 | 80 | 17.5% | 45.6% | 0 |
| The same without the guard (the shipped rules) | M2+M3 | 80 | 15% | 35.3% | 0 |
| Signature AI off | M2+M3 | 80 | 10% | 34.9% | 7 (Plunder `noGold`) |
| The shipped rules, regenerated matrix (2026-12-21) | ec1f521 | 80 | 0% | 41.6% | 0 |
| Signature AI off, regenerated matrix (2026-12-21) | ec1f521 | 80 | 0% | 38.4% | 32 (Plunder `noGold`) |
| The shipped rules, shove in reach and job 3's matrix (preview) | + 11a92e3 | 80 | 0% | 37.4% | 0 |
| Signature AI off, the same (preview) | + 11a92e3 | 80 | 0% | 34.8% | 30 (Plunder `noGold`) |

Every other drop-1 rule toggled alone (form-up hold, pairs and Cover first, raiders for turrets, the Plunder reserve)
moved nothing beyond noise (16.3-18.8%, n = 80 each). A guard trained into a raid replaces the counter pick the matrix
makes (a Tuskback or a Spear Hunter) with a lone blocker; raiders near the front are already in the counter sample.
Raids into armies that cannot stop them (+3,000, III+), tier VII against tier VII with a raider in one tray and an
all-ranged plan on the other: the raider side wins 78.8% with the bonus, 71.3% without (n = 80).

On the regenerated matrix (ec1f521, 2026-12-21) the bot's counter picks against a raid are shooters, and the raider
rush wins no match with the signature AI on or off (the base lost 41.6% against 38.4%, inside the noise of n = 80);
off, the bot loses 32 commands to Plunder's `noGold`, on, none. Raids into all-ranged armies: the raider side wins
92.5% with the bonus and 92.5% without (n = 80; the bonus adds 9% raider trains, 924 against 845), so this setup sits
at its ceiling and shows the bonus neither helping nor hurting. The rule stays; it costs nothing on live content.
With the shove in reach and job 3's matrix (preview, 11a92e3): 95% with the bonus, 93.8% without (929 against 866
raider trains).

**The Legion, first look (M2+M3 preview, n = 40, w1.bronze, a scripted mono-Legion proxy vs tier VII):** the Legion
side wins 67.5% with the signature AI, 62.5% without; a shell closed in every match. That window is not a gate row
(GATES' `mono_legion` plays Short and Standard War, where the proxy's other ages field Infantry Commons, and passes;
table below), but it is the Legion's own age: the AI's counter scoring still reads the pre-M3 drop-1 matrix (the Legion
as plain infantry), so this waits for CONTENT's regeneration after M3 and the lead's Legion levers (item 45 5.7)
before any AI tuning.

**GATES' proxies, first preview** (2026-12-15 20:08, a scratch tree: this AI, the M2+M3 sim, `sig-gates` 6331997's
tools; `sim-cli exploits --signatures 1 --proxies raider_rush,mono_momentum,mono_legion --formats short --matches 40`,
vs the tier VII Balanced bot at L7, the pre-regeneration drop-1 matrix): `raider_rush` 10.0% [4.0, 23.1], `mono_momentum`
0.0% [0.0, 8.8], `mono_legion` 0.0% [0.0, 8.8]; all pass their gates (≤ 25%, ≤ 35%, ≤ 35%). No crash.

**GATES' smoke rows on the real tree** (`main-ipy06f` 98481c4, 2026-12-15 20:43, the same command with
`--formats short,standard`, n = 40 per row, vs the tier VII Balanced bot at L7, the pre-regeneration drop-1 matrix
d8ba62e; report `reports/sigai/g5-smoke/exploits.md` in the worktree, not committed):

| Proxy | Gate (proxy wins) | Short War | Standard War | Short, new matrix | Standard, new matrix |
|---|---|---|---|---|---|
| `raider_rush` (only raiders, Charge) | ≤ 25% | 10.0% [4.0, 23.1] | 2.5% [0.4, 12.9] | 0.0% [0.0, 8.8] | 0.0% [0.0, 8.8] |
| `mono_momentum` (chargers only) | ≤ 35% | 0.0% [0.0, 8.8] | 2.5% [0.4, 12.9] | 0.0% [0.0, 8.8] | 0.0% [0.0, 8.8] |
| `mono_legion` (every Bronze train a Legion) | ≤ 35% | 0.0% [0.0, 8.8] | 7.5% [2.6, 19.9] | 5.0% [1.4, 16.5] | 12.5% [5.5, 26.1] |

Matches that crashed: 0 of 240 in each run. "New matrix": `sig-content` 2e10a86's `counters.sig1.json` (the duels
on M1-M3: raiders now score low against the shooters they run past, so the bot's counter picks against a raid are
shooters), first in the preview of 2026-12-15 20:58 and again, to the same numbers, on the merged tree `main-ipy06f`
ec1f521 on 2026-12-21 (`reports/sigai/g5-final/exploits.md` in the scratch copy `S/sig-ai/snap-final`). In both, the
scripted mono-Legion in the Bronze one-age window wins 62.5% with the signature AI and 57.5% without (n = 40 each; it
was 67.5% and 62.5% on the old matrix).

## The Generals' styles in play (scratch, 2026-12-15 21:35)

Each General with its War Plan at tier VII against the Balanced brain at tier VII on the baseline plan, drop-1 Short
War, L7, 10 matches each with mirrored seats (`S/sig-ai/styles.ts`); the share of the General's spawns (summons not
counted) in each signature family, on the old drop-1 matrix (d8ba62e) and the regenerated one (2e10a86):

| General | Style (A18.17.11) | Old matrix | New matrix |
|---|---|---|---|
| Kettle | raids and charges | raiders 51.6%, chargers 10.1% (won 10 of 10) | raiders 35.5%, chargers 8.3% (won 7) |
| Moss | walls and shooters | Cover 68.0% (won 5) | Cover 64.8% (won 8) |
| Ledger | Hardened heavies | Hardened 2.1% (won 5) | Hardened 4.1% (won 1) |
| Boomsworth | artillery | siege range 1.1% (won 6) | siege range 1.5% (won 4) |
| Rook | Shatter and braced answers | Shatter 42.1%, braced 17.0% (won 5) | Shatter 43.9%, braced 17.3% (won 6) |
| Tempest | War Cries and supports | War Cry 2.1% (won 4) | War Cry 2.3% (won 4) |

Kettle, Moss and Rook show their styles plainly, and Kettle still raids on the new matrix, which reads raiders as
weak against the shooters they run past (a third of his spawns are raiders). Ledger's, Boomsworth's and Tempest's
families are one card per age in their plans, in two of the three drop-1 ages (Woolly Rhino and War Elephant; Scorpion
and Mangonel Cart; Aulos Piper and Herald), so their spawn shares stay small whatever the style adds to those cards'
scores. No command was rejected. Small samples (10 matches each), for the lead's eye, not a gate. The merged tree
`main-ipy06f` ec1f521 (2026-12-21) reproduced the new-matrix column to the spawn.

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

- 2026-12-21 10:32-10:49 UTC, on the merged tree (`main-ipy06f` ec1f521: the regenerated drop-1 matrix 2e10a86,
  `@/content/drops`, SIM M4 and G9's formation pass), the quiet batch in a scratch copy of it (`S/sig-ai/mk_final.sh
  final`, `S/sig-ai/verify_final.sh`; log `S/sig-ai/verify_final.log`) and the heavy checks in the worktree
  (`S/sig-ai/heavy_final.sh` through `S/bin/heavy.sh SIGAI`):
  - live: `signatures.live.test.ts` keeps every recorded hash (12 fixed matches, fuzz cases 0-5); `fuzz.test.ts` 60
    matches, 11,739 bot commands, 0 rejected;
  - drop-1: fuzz 200 matches, 25,343 bot commands, 0 rejected, 0 over the action cap; fuzz 30 (3,279 commands) and
    the observation-only clone test green; tier ordering (Short War, Balanced brain, mirrored seeds) X vs I 24-0 and
    VII vs III 23-1 (n = 24), 99-1-0 and 88-12-0 (n = 100; bars 84% and 66.3%);
  - `value.legion`: the Legion side wins 52 of 100, 14 draws (59% with draws as half), 127 Legion trains, 0 rejected
    (band 50-62%);
  - GATES' smoke rows: `raider_rush` 0.0% / 0.0%, `mono_momentum` 0.0% / 0.0%, `mono_legion` 5.0% / 12.5% (Short /
    Standard War, n = 40 each), 0 crashes of 240;
  - scratch A/B rows: the Legion, the raider rush, raids into armies, the Generals' styles (sections above);
  - unit tests 235 of 235 (the same 15 files as below), `tsc` on `tsconfig.json` and `tsconfig.node.json` and
    `eslint src/ai` clean.
- 2026-12-15 20:41-20:47 UTC, on the real tree (`main-ipy06f` 98481c4, SIM M2 and M3 in, drop-1 matrix d8ba62e),
  through `S/bin/quiet.sh SIGAI` (`S/sig-ai/verify_real.sh`, `verify_real2.sh`) and `S/bin/heavy.sh SIGAI`:
  - live: `signatures.live.test.ts` keeps every recorded hash (12 fixed matches, fuzz cases 0-5); `fuzz.test.ts` 60
    matches, 11,739 bot commands, 0 rejected;
  - drop-1: fuzz 200 matches, 24,396 bot commands, 0 rejected, 0 over the action cap (`AI_MATCHES=200`); the
    observation-only clone test green; tier ordering on Short War, Balanced brain, mirrored seeds: X vs I 24-0 and
    VII vs III 21-3 (n = 24), X vs I 100-0-0 and VII vs III 92-8-0 (n = 100; bars 84% and 66.3%);
  - `value.legion` (item 45: tier VII with the Legion in its Bronze plan, in place of the baseline plan's Support,
    against tier VII without; Bronze one-age window, L7, mirrored seeds 9700+, `S/sig-ai/value_legion.ts`): the Legion
    side wins 53 of 100, 7 draws (56.5% with draws as half), 128 Legion trains, 0 rejected; band 50-62% (smoke ≥ 47%);
  - GATES' smoke rows: the table above, 0 crashes of 240;
  - unit tests 235 of 235 (the five `signatures.*` unit files with brain, scoring, tiers, a18, release, controller,
    forts, parts, powers and lastBase; the live `tierOrder.*` match files were not re-run, since the live regression
    shows live matches unchanged), `tsc` on `tsconfig.json` and `tsconfig.node.json` and `eslint src/ai` clean.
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
