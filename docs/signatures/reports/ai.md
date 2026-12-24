# Track SIG-AI report: the bots play and answer drop 1's signatures and formations (queue items 51 and 52)

Worktree `S/wt-sig-ai`, branch `sig-ai` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/ai-1.md`. Lock tag `SIGAI`;
scratch `S/sig-ai/`.

## Status (kept current; newest first)

- 2026-12-24 ~13:15 UTC: **job 5 done, one row short** (the held line ball behind a stagger or Cover front, drop 1;
  section "Job 5" below). Branch `f1-ai2` from `main-ipy06f` c42faf0 with `f1-gates` ff3d8cd (dcb2064) and
  `f1-tune2` b83a523 (c7259ca) merged. From tier V the bot reads a held line whose front staggers or gives Cover and
  fights it as a shield ball (c8279fd, 917961f). At release size `line_ball` falls from 50.5% / 14.8% to 24.0% / 6.9%
  (live 17.8% / 8.8%): Standard passes decision 4, Short is +6.2 against its +5 (20.5% with the lead's reserve
  lever 1). Every other held ball falls or stays within its noise; live play and the live regression are unchanged.
  Also F1d item 4: Mama Moss's walls and shooters from tier III (54b3cb5).
- 2026-12-23 (F1-AI, report `docs/signatures/reports/f1-ai.md`): review 9's six bot issues and the held balls (branch
  `f1-ai`, 562f18e).
- 2026-12-23 ~16:35 UTC: **job 4 done**: the shield answer keeps the bot's card variety (REVIEW job 8's S2-1;
  section "Job 4" below). `main-ipy06f` 7e94cd0 merged (674872b). Against a read shield ball, Heavies score 8,000
  less and a card trained 4-6 times in a row (drawn per run) 8,000 less, in place of job 3's Infantry +8,000
  (79b6938, 4135c07, f760769). `shield_ball` against tier VII 36.4% / 37.8% at n = 400 (job 3: 27.8% / 37.5%); the
  bot's longest same-card run per match is back at its live length against the same holders (job 3: 40-55 in Short
  War). Only the three ball rows of the full live B12 smoke move; the live regression keeps every hash. The drop's
  cover ball rises to 44% / 47% (F1-AI item 7).
- 2026-12-22 ~18:40 UTC: **job 3 done** (the held shield ball, a live fix; section "Job 3" below). `main-ipy06f`
  35372c9 merged (b276c6a). The proxy `shield_ball` is in the live B12 set (6597a52, 2aebe4c, 4595f15: GATES' files,
  approved, GATES told first). From tier V the bot reads a held shield ball and answers it (048f1b1, e5d13f7, 73ffc99):
  tier VII now loses 29% in Short War and 34% in Standard War (80% and 88% before; 27.8% and 37.5% at n = 400). The
  flag ball and the long-range ball also fall; every other row of the full live B12 smoke is unchanged. No match of
  the live regression moves. On drop content the cover ball now passes its gate (19% / 45%).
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

## Job 5: the held line ball behind a stagger or Cover front (drop 1, 2026-12-24)

GATES-2's `line_ball` (the baseline plan held at the flag at 800, Ranged weighted 5, Infantry 2, the rest 1, trained in
pairs, the flag ball's research) wins Short War 50.5% on drop content against 17.8% on live at tier VII (n = 400), and
Standard War 14.8% against 8.8%. The lead's ablation (Short, 200 an entry) puts the gain on the ball's front, one
Infantry Common per age: the Hoplite's stagger 49%, the Footman's Cover 28%, the Bonker's stagger 22%; the bots'
drop-1 rules off +4.5, inside the noise; the reserve levers (stagger every 4th swing, Cover 20%) move it -3.2 and
+0.3. The ask: the bot reads this ball and answers it, with no drop-1 number changed; target (PLAN 10.1, decision 4)
Short under 45% and within +5 of its live row, Standard within +5, no other held-ball row worse, live play unchanged.
Branch `f1-ai2` from `main-ipy06f` c42faf0 with `f1-gates` ff3d8cd merged (dcb2064).

### Why the ball wins

Per bot age (`S/sig-ai/job5/scratch/lineprobe.ts`, Echo VII against `line_ball`, Short War, 20 matches, drop
content), the bot read no ball in Stone and Bronze: the ball has no Long range troop and no Shield Wall troop there
(the Bonker and the Hoplite stagger, they do not resist), so the bot played it as an ordinary held line. It banked
55-60% of its Bronze decisions and its push gate passed in 26%; in Medieval the Footman's Cover woke the shield read
in 33% of the decisions (51% on live, where the Footman resists).

Traced (seed 4, `linetimeline.ts`): both bots push at the age-up (1:40). On live that push and the next ones keep the
ball at 0-300 gold through Bronze, and the bot kills its base at 6:44. On drop content the push into a Bonker and
Hoplite front leaves the bot 175 gold of army against the ball's 225 at 2:00. It then holds and banks against the
turrets and 1.5x the held line (D 487-987) while the ball grows (900 gold at 4:40, 1,475 at 5:20), and when the ball
charges at the pop cap the armies are level; the ball wins the fight in the bot's half and the Siege rope takes the
bot's base (6:40-8:01). Every match ends in Medieval, the ball's wins at 8:01 or 8:30.

### The answer (`src/ai/balls.ts`, `brain.ts`; 917961f)

From tier V (`TierParams.answersBall`, as jobs 2-4), on the drop's facts only: a stagger troop (`sig.shove`) or a
Cover troop (`sig.cover`); live cards carry neither, so live play is untouched.

1. **The read.** A held enemy line (its ground troops between mid-lane and its gate zone while it Holds) worth 150 or
   more (`LINE_BALL_MIN_VALUE`), with stagger or Cover troops worth 100 or more (`LINE_BALL_FRONT_MIN`) and a tenth of
   it (`LINE_BALL_FRONT_BP`), held 10 s (`LINE_BALL_READ_TICKS`); remembered 2 minutes after the bot last saw it, as the
   shield ball. Sooner and smaller than the shield ball's 20 s and 300 gold, because the staggering front wins the
   first small fights and the ball then outgrows the bot.
2. **Fought as a shield ball** (job 3): while it holds, its D is its plain value and a wave goes at parity; tiers
   VIII-X keep one base turret; no over-commit goes into it (F1-AI).
3. **The front cards' own answers**: their named counters (`signature.counters`) score up to 6,000 more, halved per
   own answer out, queued or among the bot's last four trains (`lineAnswers`). It measures nothing on the line ball
   (24.0% with it, 24.5% without, n = 400 below), where the War Chariot and the Tuskback are already the bot's own; it
   stays as the drop's teaching applied (the counters the front card's Weak line names) for a General whose tray
   holds them otherwise. Cover's splash, arcs and Shatter stay F1-AI's rule (item 5).

The trace shows the read as `ball: 'line'` (a shield or long-range read takes precedence in the label).

### What I tried (drop, tier VII, Short War, seeds 1+)

At n = 100 (the read and the answer):

| Variant | `line_ball` Short |
|---|---|
| Before (job 4 and F1-AI, c42faf0) | 51.0% |
| Read at 20 s and 300 gold (the shield ball's), the answer below | 32.0% |
| The same, the front's named counters +10,000 | 33.0% |
| The same, no train mix | 33.0% |
| The same, waves at 0.8x / 1.2x / 1.4x the ball | 38.0% / 39.0% / 41.0% |
| The same, matching by training (no banking while the bot's army is worth less, as job 2's set ball) | 43.0% |
| **Read at 10 s and 150 gold** (917961f) | **22.0%** |
| The same with matching by training | 27.0% |
| Read at 5 s and 100 gold | 21.0% |
| Live content (no answer needed) | 20.0% |

At release size (n = 400, `line_ball` alone), to close the last points to decision 4's +5 (live 17.8%):

| Variant of 917961f | `line_ball` Short |
|---|---|
| **917961f** | **24.0% [20.1, 28.4]** |
| No named-counter answer | 24.5% |
| The same, a front of one troop (50 gold) | 24.3% |
| The same, read at 5 s and 100 gold | 26.5% |
| The same, the ball's D counts the enemy's estimated bank (the ball reinforces as a wave walks over) | 25.8% |
| The same, the released ball met inside the turret cover unless the bot is clearly stronger | 29.0% |
| The same, both | 26.3% |
| 917961f with the lead's reserve lever 1 (the stagger every 4th swing; a drop-1 number, scratch only) | 20.5% [16.8, 24.7] |

The read's timing is what matters: the earlier the bot sees the ball, the less it grows; earlier still (5 s) is
worse at release size. The train mix moves nothing measurable; larger or smaller waves are worse than parity; keeping
pace by training, which helped against the long-range ball, feeds troops into the staggering front one by one. What
is left is the fight itself: traced (seed 8, `linetimeline.ts`), the first wave at parity into a Hoplite front loses
(250 gold against 250 at 3:00; 20 s later the bot has 100 and the ball 500, its bank spent as the wave walked over),
and the bot meets the ball's pop-cap charge 225 gold behind. Neither counting the bank nor waiting at home helped.

### Measured (through `heavy.sh`)

**Every held ball on drop content, before and after** (`sim-cli exploits --signatures 1`, tier VII, n = 100, seeds
1+; before is dcb2064, after is 917961f; the live column is GATES' release run at n = 400 on 8b1e041, the same
content `01fd449e`, except the `line_ball` and `formation_ball` rows, mine at n = 100 on dcb2064):

| Row (Short / Standard War) | Live | Before | After |
|---|---|---|---|
| `line_ball` | 20% / 12% | 51% / 19% | **22% / 5%** |
| `flag_ball` | 19.8% / 8.8% | 38% / 21% | **9% / 10%** |
| `shield_ball` | 31.3% / 39.0% | 39% / 35% | **18% / 38%** |
| `longrange_ball` | 34.0% / 41.5% | 35% / 35% | **27% / 34%** |
| `cover_ball` | - | 37% / 43% | **19% / 39%** |
| `legion_screen` | - | 38% / 41% | **36% / 41%** |
| `formation_ball` (the line ball's control) | 10% / 1.5% | 10% / 2% | 15% / 2% |
| Final Bell: `line_ball` / `cover_ball` / `legion_screen` | 7% / 2%; -; - | 10% / 1%; 1% / 1%; 0% / 1% | 5% / 0%; 2% / 1%; 0% / 1% |

Every held ball falls or stays within its noise; the only rises are `shield_ball` Standard (+3) and `formation_ball`
Short (+5), both checked at release size below.

**Release size** (n = 400, seeds 1+; before and live are GATES' rows on the same content, 459fd75 and 8b1e041):

| Row | Live | Before | After (917961f) | After − live |
|---|---|---|---|---|
| `line_ball` Short | 17.8% [14.3, 21.8] | 50.5% [45.6, 55.4] | **24.0% [20.1, 28.4]** | **+6.2** (target ≤ +5) |
| `line_ball` Standard | 8.8% [6.4, 11.9] | 14.8% [11.6, 18.6] | **6.9% [4.8, 9.8]** | -1.9 |
| `line_ball` at the Final Bell, Short / Standard | 6% / 1% | 8% / 2% | 4% / 1% | |
| `formation_ball` Short / Standard | 11.3% / 1.6% | 17.0% / 2.5% | 16.3% / 2.5% | |
| `shield_ball` Standard | 39.0% | 36.3% | 34.0% [29.5, 38.8] | |

`sim-cli exploits` marks `line_ball` FAIL in every run, live included: it holds the row to drop 2's G5 (the turtle
band 35-45% and at most `formation_ball`'s rate), which applies once drop 2's `line` cards exist. Drop 1 reads the
row by decision 4, as GATES' gate table does.

**The other holders on drop content** (`S/sig-ai/job5/scratch/linereads.ts`: the exploit tool's own jobs played in
process, a match counted when any bot's `lineSeen` was ever set): the read never woke in 20 matches a format of the
4-turret, tech, long-range, siege and home turtles, the power hoarder, the stance toggler and dancer, Heavy plus mass
Ranged or the Balanced control (400 matches): they hold inside their gate zone or never 10 s, so their rows are
unchanged (every job-5 change waits on the read). The proxies that hold at 640-800 (the six balls above and
`formation_ball`) are the ones it reads.

**Live play.** The read needs a stagger or Cover troop, which no live card has (`sig` null), so on live content it
never wakes. The live `line_ball` rows on 917961f equal dcb2064's in every field of the report (20.0% / 12.0%, the
Bells, the medians); the live regression (`signatures.live.test.ts`) keeps all 18 matches' commands and hashes.

**Drop-1 checks** (as in jobs 2-4): fuzz 200: 24,284 commands, 0 rejected, 0 over the cap; tier ordering X vs I 100-0
and VII vs III 90-10, the same as before (dcb2064: 100-0, 90-10). `value.legion` (Echo VII against Echo VII in the
Bronze window, the Legion in the standard bearer's slot; band 50-62% with draws half): at n = 100 53% before, 43.5%
after; at n = 400 **49.0% before** (157 wins, 78 draws), 46.1% after (159, 51) and 50.0% without the named-counter
answer (167, 66). The base is under the band at n = 400 already, the three are within their noise of one another,
and the Legion side trains a Legion in about one match in two (`legionprobe.ts`: 22 Legions in 40 matches); both
sides read a line ball in about 20% of their decisions, so the read acts on both alike.

### F1d item 4: Mama Moss's walls and shooters from tier III (54b3cb5)

The coordinator's addition (SIG-CONTENT's spec, F1d item 4): at tiers I-II Moss's style (+2,500 for Cover troops,
+1,000 for shooters) walled a new player's straight shooters out, and her War Path levels were 19-24 points harder on
drop content than live. `sigStyleBonus` takes the tier's Cover-first column (`sigCoverFirst`, III+) as `walls`, which
gates the `cover` and `shooter` terms only; Kettle, Ledger, Boomsworth, Rook and Tempest keep their styles at every
tier (only Moss has those two terms). Tests (`signatures.generals.test.ts`): SIG-CONTENT's test (Moss with and without
the column, every other General unchanged, the column false at tiers 0-II and true from III) and one in the brain:
with gold for one train (no burst), Moss at tiers I and II scores the Hide Shield, the Pebbler and the Bolas Thrower
below her scores with the column forced on, and the Bonker the same. SIG-CONTENT re-read the War Path rows on
54b3cb5 (200 seeds x 2 sides): Bronze L3 39.9% and Medieval L3 43.4%, as predicted. The held-ball rows and live play
cannot move: Echo has no style, and no style applies on live content.

`f1-tune2` (b83a523, the lead's F1d item 1: `BotProfile.seedSide` for the paired mirrors) is merged as c7259ca, with
no conflict; the game and these runs never set it.

### Checks

- **Unit tests** (c7259ca): `src/ai`, 24 files, 302 tests pass (`--testTimeout=240000` for the load); among them
  `balls.test.ts` (job 5: the front's value on the drop and on live, the read's thresholds, the read after 10 s and
  not before, the answer halved per own answer), the Generals' tests and the live regression.
- **`tsc`** on both projects and **`eslint src/ai`** (c7259ca): clean.
- **Determinism**: no new RNG draw; every change waits on the read.

### Open

- **`line_ball` Short is +6.2 over its live row at release size** (24.0% against 17.8%; its CI ±4), 1.2 points past
  decision 4's +5; Standard passes (-1.9), and every other held ball is better than before. Six variants of the read
  and the answer at n = 400 did no better. With the lead's reserve lever 1 (the stagger every 4th swing) on top of
  this answer, the row reads 20.5% (+2.7). The lever is a drop-1 number, so the call is the lead's and the
  coordinator's.
- **`value.legion`** sits under its 50-62% band on the base at n = 400 (49.0%), with or without job 5; a band set at
  n = 100 on older content, for the lead.

## Job 4: the shield answer keeps the bot's card variety (REVIEW job 8's S2-1, 2026-12-23)

REVIEW job 8 (item 5, `docs/art-round/reports/review.md` on `review`) passed job 2 and held job 3 back on S2-1:
against a player who holds a shield ball, the bot trained one card in long runs (m2, the shield ball against Echo VII
in Short War: 39 Footmen in a row; m4, the archer holder against Tempest VII in the Medieval window: 43 Footmen in 83 s
and nothing else). The ask: keep the bot's normal card variety, with no streak of one card beyond what it plays
elsewhere, and keep `shield_ball` under its 45% gate. `main-ipy06f` 7e94cd0 is merged first (674872b; the sim's shove
stagger changes no result here: the Charge players' grid hashes are REVIEW's live ones).

### Why the runs

Job 3 gave Infantry cards +8,000 in the train scores while a shield ball is read. The variety pull in the same score
is the role term: 4,000 for a group the bot has none of on the lane, 2,000 with one, 1,000 with three (`fRole`). A
bonus twice the whole role term wins every pick where the bot's loadout has one Infantry card, so from the read on the
bot trains that card and nothing else until the read lapses (REVIEW's grids: the longest run per match 40.0 against
the Balanced holder in Short War, 43.4 against the archer holder; 7.4 and 11.5 on live).

### What I tried (live, n = 100, tier VII, seeds 1+; streaks over REVIEW's grid cells)

| Variant (train-score change while a shield ball is read) | `shield_ball` Short / Standard | Longest run per match: shield ball / holder / archer holder (Short, Echo VII) | Holder / archer holder (Medieval, Tempest VII) |
|---|---|---|---|
| Job 3: Infantry +8,000 | 29% / 34% | 58.9 (77) / 44.6 (72) / 47.9 (75) | 32.1 (53) / 23.4 (55) |
| Infantry +8,000 while the run is under 3 | 55% / 72% | 11.9 (41) / 8.0 (21) / 10.6 (33) | 6.3 (10) / 7.1 (13) |
| Infantry +8,000 while the run is under 6 | 51% / 71.5% | 14.8 (25) / 9.3 (21) / 11.6 (33) | - |
| Infantry +8,000 fading with the Infantry share of the last 6 trains | 53% / 73% | 11.8 (32) / 7.9 (21) / 10.6 (33) | 7.8 (14) / 7.6 (14) |
| The same with +16,000 | 54% / 73% | 14.3 (30) / 8.1 (21) / 11.2 (33) | 7.8 (16) / 8.2 (15) |
| Heavies -8,000 | 32% / 26% | 28.7 (52) / 37.3 (65) / 30.2 (54) | 20.1 (51) / 14.7 (38) |
| Infantry +8,000, Heavies -8,000, -8,000 from 4 in a row | 30% / 25% | 26.9 (51) / 37.2 (65) / 31.0 (58) | 23.5 (54) / 13.9 (38) |
| Heavies -8,000, -8,000 from 4 in a row | 37% / 38% | 6.8 (9) / 8.0 (21) / 7.7 (25) | 6.0 (10) / 6.2 (13) |
| Heavies -8,000, -8,000 from 6 in a row | 42% / 37% | 8.0 (14) / 9.0 (21) / 8.4 (25) | 6.4 (10) / 6.8 (13) |
| Heavies -8,000, -8,000 from 3-5 in a row, drawn per run | 45% / 43% | 6.5 (10) / 7.7 (21) / 7.8 (25) | 6.1 (10) / 6.5 (13) |
| Infantry +8,000, Heavies -8,000, -16,000 from 3-5 in a row | 39% / 44% | 6.8 (10) / 7.8 (21) / 8.3 (25) | 6.1 (10) / 6.4 (13) |
| Live (no answer; REVIEW's grid cells) | 80% / 88% | - / 7.0 (21) / 11.9 (23) | 6.8 (13) / 7.5 (20) |
| For scale, live against Charge players (Balanced / archer lover) | - | 5.9 (10) / 6.5 (16) | 6.5 (12) (Balanced) |

Every variant that lets the Heavies back in loses the answer: the ball wins 51-55% in Short and 71.5-73% in Standard
War, as without job 3's bonus (56% / 69%). Leaving the Heavies out alone keeps it (32% / 26%) but leaves the runs long
(Footmen again: 29-37 on average against the holders, at most 52-65). Both together keep the answer and give runs of
the bot's normal length. A run that always ends at the same length made a regular cadence in the traces (four
Footmen, a Pikeman, four Footmen, a Pikeman), which reads as a rule, so the length is drawn for each run. At release
size (n = 400) a run of 3-5 gives the ball 40.3% / 42.5% and a run of **4-6 36.4% / 37.8%** (both intervals under
the gate), so the fix takes 4-6.

### The fix (`src/ai/balls.ts`, `brain.ts`)

While the bot remembers a shield ball (job 3's read, unchanged):
1. **No Heavies**: Heavy cards score 8,000 less (`SHIELD_BALL_HEAVY_PENALTY`), in place of job 3's Infantry +8,000.
   Job 3 found why: the Heavies walk slower and take 4 s to train, so they reach the shield front late and alone, and
   they traded worst in the pop-cap fight.
2. **No long run of one card**: once the bot has trained one card 4 to 6 times in a row, that card scores 8,000 less
   until it trains another (`SHIELD_BALL_RUN_PENALTY`). The length is drawn once for each run from the bot's seeded RNG
   (`shieldRunCap`), only while the read is on, so nothing changes where no shield ball is read. Like every train
   term it is part of the score, not a forced pick: a card far ahead of the rest can still run a little longer.

The bot's trains are counted in `Brain.noteTrain` (the opening, the mistakes and the best action alike). Waves at
parity, the 20 s read, the 2-minute memory and the turret cap stay as job 3 made them.

### Measured (live, through `heavy.sh`)

**The bot's longest run of one card trained in a row, per match** (REVIEW's `ordinary.ts` grids, each seed from both
seats, every card at L7; mean over the matches, the largest in brackets; live from REVIEW's runs on 35372c9, job 3
from 674872b, job 4 from f760769):

| Grid | Player | Live | Job 3 | Job 4 |
|---|---|---|---|---|
| Short War, Echo V/VII/X (60 matches) | Balanced, Charge | 6.2 (13) | 6.2 (13) | 6.2 (13) |
| | Archer lover, Charge | 6.7 (16) | 6.7 (16) | 6.7 (16) |
| | Balanced holder (Hold at 600) | 7.4 (21) | 40.0 (77) | **6.8 (21)** |
| | Archer holder (Hold at 800) | 11.5 (33) | 43.4 (75) | **9.3 (35)** |
| | Long range holder | 7.0 (18) | 36.6 (72) | **4.8 (8)** |
| | The `shield_ball` proxy | - | 55.1 (93) | **7.6 (22)** |
| Medieval window, 4 Generals x V/VII/X (240) | Balanced, Charge | 6.0 (19) | 6.0 (19) | 6.0 (19) |
| | Archer lover, Charge | - | 5.8 (16) | 5.8 (16) |
| | Balanced holder | 6.5 (17) | 25.4 (62) | **6.2 (17)** |
| | Archer holder | 6.6 (24) | 22.1 (65) | **6.0 (15)** |
| | Long range holder | 4.8 (14) | 13.9 (52) | **4.8 (15)** |
| | The `shield_ball` proxy | - | 27.3 (64) | **5.9 (13)** |
| War Path, every level at tier V-IX on Normal (160) | Balanced holder | 9.2 (43) | 17.8 (95) | **8.3 (35)** |
| | Archer holder | 11.2 (60) | 17.1 (84) | **8.4 (30)** |
| | Long range holder | 7.4 (18) | 15.8 (84) | **6.4 (22)** |
| | Long range toggler | 5.8 (19) | 5.7 (44) | 5.7 (44) |

The Charge rows give the same final hashes in all three (the answer never wakes for them). The longest runs left are
the bot's own, not the answer's: against the archer holder at tier X in Short War the live bot already runs 14.3 (33)
and job 4's 13.7 (35); the Long range toggler's 44 in the War Path is job 2's (the same hash on job 3's tree, where
the shield read never fires against it; REVIEW's table does not list the toggler). While a shield ball is read, the
bot's mix against the `shield_ball` proxy at tier VII in Short War is Infantry 72%, Anti-armor 20%, Ranged 5%,
Support 2% and Heavy 1% of its trains by value (job 3: Infantry 76%, Heavies 15%).

**The two traced matches** (REVIEW's seeds, `ballmatch.ts`; the bot's trains from the read on, a run per entry):
- m2, the shield ball against Echo VII (Short War, seed 2; read at 3:35): job 3 trained Footmen only from 4:16, 39 in
  a row (REVIEW), 44 of its 48 trains while the read lasted. Job 4: 5 Hoplites, then Footmen in runs of 6, 6, 4, 4, 6,
  5, 5, 6, 5, 2, 3, 1, 1 with 11 Pikemen and a Longbowman between them (per 20 s from 6:00: 9 Footmen and 2 Pikemen,
  4 and 1, 2 and 1, 10 and 2, 9 and the Longbowman, 9 and 2). The ball wins this seed now (8:30); job 3's bot won it
  at 6:57.
- m4, the archer holder against Tempest VII (Medieval window, seed 3; read at 4:15): job 3 trained 43 Footmen in a row
  and nothing else; live trained 16 Footmen, 9 Destrier Knights, a Pikeman and a Longbowman from 4:00. Job 4: Footmen
  in runs of 4, 5, 5, 4, 5, 6, 5, 2 with 5 Pikemen and 2 Longbowmen between them.

**`shield_ball` against tier VII** (Short / Standard War): **36.4% [31.8, 41.2] / 37.8% [33.1, 42.6] at release size**
(n = 400, seeds 1+), both intervals under the 45% gate; 40.5% / 40.0% on seeds 101+ (n = 100). Job 3 had 27.8% /
37.5% (n = 400) and 30% / 32% (seeds 101+). On seeds 101+ the flag ball gives 29% / 8% (job 3: 31% / 8%) and the
long-range ball 39% / 47% (job 3: 40% / 48%: its Standard row sits at its gate on these seeds, as job 2 measured).

**The full live B12 smoke** (`sim-cli exploits`, every proxy, Short and Standard War, n = 100, the A18.12, A2.9.12
and lane rows; 8,040 matches, seeds 1+) on f760769, against job 3's (b2df766, `S/sig-ai/job3/logs/b12-after.b12.log`):

| Row | Job 3 | Job 4 |
|---|---|---|
| `shield_ball` Short / Standard | 29.0% / 34.0% | 35.0% / 37.0% (PASS) |
| `flag_ball` Short / Standard | 29.0% / 10.0% | 29.0% / 9.0% |
| `longrange_ball` Short / Standard | 32.0% / 41.0% | 32.0% / 43.0% |

Every other row has the same number (142 of 149 lines; the other three changed lines are the balls' "reaches the
final age" medians), so the merge of 7e94cd0 moved nothing either. The rows that fail are the live content's own, as
in jobs 2 and 3: the five turtles at 0%, the bait gain +0.0, `no_power` 42% in Standard, `no_research` 51% in Short,
`few_then_evolve` 11% against tier IV. Logs: `S/sig-ai/job4/logs/b12_final.b12.log`, `b12_cmp_final.txt`.

**The live regression** (`signatures.live.test.ts`): all 18 matches keep their recorded commands and final hashes;
no bot reads a shield ball in them (job 3), so the new RNG draw never happens there.

**Drop 1** (the drop-1 checks of job 3 on today's matrix, `main-ipy06f` 7e94cd0; before is job 3's AI, 674872b):

| Row (Short / Standard War, n = 100, tier VII) | Job 3 | Job 4 | Gate |
|---|---|---|---|
| `cover_ball` | 25% / 33% | **44% / 47%** | ≤ 45% |
| `cover_ball`: matches at the Final Bell (vs the Balanced script's 0%) | 4% / 1% | 3% / 0% | ≤ 0% + 2 |
| `legion_screen` | 50% / 55% | 51% / 54% | ≤ 45% |
| `raider_rush` | 1% / 1% | 1% / 1% | ≤ 25% |
| `mono_momentum` | 0% / 0% | 0% / 0% | ≤ 35% |
| `mono_legion` | 17% / 15% | 17% / 15% | ≤ 35% |

The cover ball pays the same price as the live shield ball, more in Short War: its Cover front is a shield to the
read, and the mix that ends the Footman columns weakens the answer there too (not traced further). Its Standard row
now fails its gate by 2 points (job 3 had taken it from 74% to 45% on the older matrix; 33% on today's). The held
balls on drop content are the F1 plan's decision 4 (F1-AI item 7), where the drop's answer can be read and tuned on
its own; I did not tune the live answer for it here. Fuzz 200: 25,789 commands, 0 rejected, 0 over the cap (job 3:
25,819); tier ordering X vs I 100-0, VII vs III 95-5 (both unchanged); `value.legion` 54% with draws half (46 wins,
16 draws; band 50-62%), unchanged.

### Open

- **The drop's cover ball** (above): 47% in Standard War against its 45% gate, for F1-AI item 7.
- **REVIEW job 8's S2-2** (the answers at the top tiers: the long-range ball beats tier X 62.5% / 77.5% at n = 40) is
  not in this job; the coordinator moved it to the next one.
- **The Long range toggler's run of 44** in the War Path (one match, job 2's tree already has it): the long-range
  answer's, not the shield answer's; REVIEW passed job 2's traces as a person's play.

### Checks

- **Unit tests**: `balls.test.ts` 15 tests (job 4: the Heavy penalty and its 2-minute memory, the run's end at its drawn
  length (4-6, every length drawn, none before a run is drawn), and a run of 16 decisions on one lane where the plain
  scores repeat one card: 15 Footmen in a row without the answer, no card more than 6 in a row and no Heavy with it).
- **`tsc`** on both projects and **`eslint src/ai`**: clean (f760769).
- **The whole suite** (`vitest run --testTimeout=240000`, at load 40-52 on 4 cores): 409 files, 9,261 tests passed, 9
  failed. Eight are tests with their own time limit (30 s or 60 s) that ran out of it under that load: the hard-rules
  scan, `lbs`, the forts' real matches, the foe gold estimator, the live moments, the replay player, the real-sim
  BattleView and the ladder's matchmaking; each passes when run again at load 15-20 (the replay player and
  matchmaking alone). The ninth is `src/sim/test/perf.test.ts`, the B3 budget of a sim replay with scripted players
  (7.5 s against 1.5 s), no AI code, as in job 3; I did not queue it on the quiet lock.
- **Determinism**: the one new RNG draw is the bot's own seeded stream, made only while a shield ball is read; every
  Charge row of the grids gives the same final hashes as job 3 and live.

## Job 3: the held shield ball (a live fix, 2026-12-22)

GATES' G5 ablation (`sig-gates` 44be3d1, `S/wt-sig-gates/reports/sig1/g5.ablation.short/ablation.md`) found that the
cover ball's gain is not the drop's: shooters held at 800 behind Shield Wall infantry (Hide Shield and Shield Bearer
in the Infantry slot with their live resists, no Cover) beat tier VII 83% in Short War on the live rules, 82% on drop
content. Job 2's answer left it there: its shooters are not Long range, so `balls.ts` never woke up for them.

### Task 1: the proxy in the live B12 set

`shield_ball` (`tools/proxies.ts`, 6597a52) is `cover_ball` on the live rules: its settings (weights
[3, 3, 0, 1, 1, 3, 3], Hold at 800 like `flag_ball`, the flag ball's research) with a plan read from live fields: the
age's Infantry Common with the `resist` ability (the Shield Wall, A5.3) in the Infantry slot and the age's other
non-Legendary Ranged cards in the empty slots. In Short War these are the cards of the ablation's live entry (Hide
Shield, Shield Bearer, Footman in front; Bolas Thrower and Atlatl Thrower, Rhodian Slingers and Discus Thrower,
Crossbowman and Yeoman Archer behind); later ages field their own Shield Wall troop (Highlander, Iron Mantlet), where
the drop's `cover_ball` keeps the baseline Infantry (the drop has no Cover troop there). It joins `EXPLOIT_PROXIES`
with a gate of ≤ 45% (`tools/exploits.ts`, 2aebe4c) and the proxy test checks its cards (`tools/test/proxies.test.ts`,
4595f15). GATES' files, edited with the orchestrator's approval after telling GATES (no clash; GATES maps
`exploit.shield_ball.*` to G7). Against the AI before the fix (live, n = 100, seeds 1+): **80% in Short War, 88% in
Standard War**.

### Why the ball wins

- **By tier** (the AI before the fix, n = 100, Short / Standard War): III 78% / 92%, V 63% / 88%, VII 80% / 88%, X 92%
  / 88%. Unlike the long-range ball, no tier copes, and Standard is worse everywhere.
- **No tier flag explains it** (each switched off alone at tier VII, Short War): the held-line reading is the one that
  matters, and it helps (94% without it); `waveCommit` 79%, `econPlan` 85%, `baseTurrets` 77%, bait 80%, bait
  discipline 79%, the Home reserve 82%, ring reading 81%, research timing 76%, counter depth 3 76%, no Hold 79%, no
  Fall back 80%, job 2's answer off 77%.
- **The proxy's own parts** (each removed alone, tier VII, Short War): on Charge instead of the hold it wins 2%; with
  the baseline Infantry in front instead of the Shield Wall troop 49%; without the extra shooters in slots 6-7 74%;
  with the Balanced research 69%; without Mail, the Shield Wall research or Ranged Weapons alone 79%, 80%, 85%. So it
  is a held line with a Shield Wall front, not its shooters, that wins.
- **Traced** (`S/sig-ai/job3/scratch/diag.ts`, `timeline.ts`, `econ2.ts`): the ball invests early (its army is worth 4
  at 1:00 and 114 at 3:00) while the bot pushes into its two turrets and then banks for a wave against the turrets
  plus 1.5× the held line (D up to 2,450 by 5:25); the ball masses to the pop cap, charges at about 5:35 and wins the
  fight at equal value: the bot's Infantry traded 0.58 and its Heavies 0.65 of their value. The bot's base then
  crumbles in the Siege rope (three quarters of its base damage in Short War).
- **What beats it on the baseline cards** (scripted plays against it, n = 20 each, Short War): none of Hold at 400,
  600 or 800, mass-then-charge, the flag ball's stance, a Heavy-weighted or an Infantry-weighted Charge win more than
  20%; only `mass_splash` wins (85%), with cards the baseline plan lacks (arcs, a call-in, a Legendary, splash
  turrets).
- **The bot's composition** (a train-score bonus of 8,000 for one role group against any held ball, tier VII, Short
  War): Infantry 47%, Ranged 56%, Support 71%, Anti-armor 77%, Heavy 79%; a Heavy penalty of 8,000 51%. With the
  Infantry bonus its Infantry traded 0.73 and its Heavies 0.75 of their value. A likely reason, not traced: the
  Heavies walk slower (55-60 against 65-72) and take 4 s to train, so they reach the shield front late and alone.
- **Not it**: job 2's answer woken for any held shooter line brings the ball to 66% / 80% and costs the flag ball in
  Standard War (21% → 37%). The Home power sat reloaded but unaffordable a third of the time the ball was in reach;
  keeping its cost helped alone (67% / 77%) but added nothing on top of the answer below (two seed sets).

### Task 2: the answer (`src/ai/balls.ts`, `brain.ts`, `book.ts`)

From tier V (`TierParams.answersBall`, as job 2):

1. **The read.** A shield ball is a held enemy line (its ground troops between mid-lane and its gate zone while it
   Holds) worth 300 or more in which Shield Wall troops make up a quarter or more and at least two (100 gold). The
   book reads them from the cards (`UnitCard.shieldWall`): the `resist` ability against shots on the live content,
   Cover in drop 1. The bot reads it once the enemy has held its line 20 s (the "set ball" time the held-line reading
   already uses), on top of the tier's observation delay and decision interval, so it never switches on the first
   frame. It remembers the read for 2 minutes, as a player remembers how the enemy plays: the front thins in the
   fight, the ball charges at the pop cap and holds again.
2. **Waves at parity.** While it remembers and the enemy holds a line, that line's D is its plain value (it stands at
   its flag, outside its turrets' reach) and a wave goes once the bot's army is worth as much (1.0, the wave margin
   included). A shield front needs parity, where job 2's 0.6 breaks a thin one; where both read, job 2's 0.6 applies.
3. **Infantry, not Heavies.** While it remembers, Infantry cards get +8,000 in the train scores (a bonus inside the
   score, scaled by the attack clock like every term; the bot still trains Heavies).
4. **One base turret, not two** (tiers VIII-X, whose `baseTurrets` is 2): while it remembers, the bot builds no second
   base turret on spare gold; the ball holds out of the turrets' reach, and the gold goes to the army. Tiers V-VII
   keep one at most anyway, so this changes nothing below VIII (the B12 rows are at tier VII).

Each rule removed alone (live, n = 100, seeds 1+, Short / Standard War, from **29% / 34%** with all of them):
waves at parity 45% / 57.5%; the Infantry bonus 56% / 69%; the 2-minute memory cut to 30 s 38% / 50%. The 20 s read
delay costs nothing (an instant read: 29% / 33%). One base turret (rule 4, tiers VIII-X only): tier X 39% / 40% with it,
54% / 47% without. Built and measured without effect, so left out: keeping the Home
power's cost while the ball is near (42% / 51.5% with it, 39.5% / 48% without, averaged over seeds 1+ and 101+, with
the 30 s memory), and letting the shield gate win over job 2's (30% / 36%). Tuned (with the 30 s memory): waves at
0.8 33% / 50% and at 1.2 47% / 51%; Infantry +12,000 41% / 46%; a 20% share 36% / 48%.

### Task 3: measured (live, through `heavy.sh`)

**The full live B12 smoke** (`sim-cli exploits`, every proxy, Short and Standard War, n = 100, the A18.12, A2.9.12 and
lane rows; 8,040 matches each, seeds 1+) with the AI before (4595f15: job 2's AI with the new row) and after (e5d13f7):

| Row | Before | After |
|---|---|---|
| `shield_ball` Short | 80.0% (FAIL) | **29.0% (PASS)** |
| `shield_ball` Standard | 88.0% (FAIL) | **34.0% (PASS)** |
| `flag_ball` Short / Standard | 43.0% / 21.0% | 29.0% / 10.0% |
| `longrange_ball` Short / Standard | 34.0% / 44.0% | 32.0% / 41.0% |

Every other row has the same number before and after (139 of 149 lines; the other three changed lines are the three
balls' "reaches the final age" medians), so no turtle, bait or other exploit row moves. The rows that fail both times
are the live content's own (as in job 2): the five turtles at 0%, the bait gain +0.0, `no_power` 42% in Standard,
`no_research` 51% in Short, `few_then_evolve` 11% against tier IV. Logs: `S/sig-ai/job3/logs/b12-before.b12.log`,
`b12-after.b12.log`, `b12-cmp.txt`.

**Release size** (the final candidate only, n = 400, seeds 1+): **27.8% [23.6, 32.3] in Short War and 37.5% [32.9,
42.3] in Standard War**, both 95% intervals under the 45% gate. **Other seeds** (101+, n = 100): 30% and 32%; the flag
ball 31% and 8%; the long-range ball 40% and 48% (job 2 measured 41% and 48% there, so its Standard row stays at its
gate as before).

**By tier after the fix** (n = 100, Short / Standard War; before in brackets): III 78% / 92% (78% / 92%: tier III does
not answer), V 20% / 31% (63% / 88%), VII 29% / 34% (80% / 88%), VIII 31% / 41%, X 39% / 40% (92% / 88%). Without the
turret rule (rule 4) tier X stood at 54% / 47%, worse than VII: its second base turret was the difference (with one
base turret in every match it fell to 22% / 38%; the rule keeps one only while the read lasts). The B12 rows above ran
on e5d13f7, before rule 4; at tier VII rule 4 takes the same path (one base turret either way), and the row gives the
same 29.0% / 34.0% on 73ffc99.

### Task 4: the live regression

No match of `signatures.live.test.ts` moved: all 18 keep their job-2 commands and final hashes, so nothing is
re-recorded (the test's header says so). A trace of the 18 (`S/sig-ai/job3/scratch/why3.ts`) shows why: no bot reads
a shield ball in any of them.

### The quality rules

- **Ordinary players do not meet it.** The rules read only a held line with a Shield Wall front, so the Balanced
  script (Charge) and an archer lover on Charge (Ranged weight 5 of 10) play the same matches as before against tiers
  V, VII and X (n = 40 each, Short War: identical final hashes; `S/sig-ai/job3/scratch/players.ts`). The B12 rows
  that do not hold a ball keep their numbers (above), and the live tier ordering is unchanged (the suite's
  `tierOrder.*` files pass; the Balanced brains there play the baseline plans on Charge).
- **What a player who likes archers meets from tier V.** On Charge: the bot of before. Holding a line, from tier V the
  bot reads a shield ball only when Shield Wall troops are a quarter of that line for 20 s. The Footman is the Medieval
  starter's Infantry, so an archer player who Holds a Medieval line with Footmen in front is read: in 13% (tier V),
  21% (VII) and 25% (X) of the bot's decisions against the scripted archer holder (Ranged weight 5, Hold at 800), and
  in 18-23% against a Balanced holder (Hold at 600). The bot then attacks that line once its army is worth as much as
  the line, and trains more Infantry, for 2 minutes after it last saw it. Those scripted holders lose every match to
  tiers V-X before and after, so the change does not show in their results.
- **A person's read, not a perfect counter.** The read needs the enemy to have held its line 20 s (the held-line
  reading's own "set ball" time), on top of the tier's observation delay (510 ms at VII) and decision interval
  (850 ms); it never switches on at the first frame of a hold. The delay costs nothing measurable (an instant read:
  29% / 33%). The Infantry bonus is one term of the train score, not a forced pick: the bot keeps training Heavies
  (against the ball, Infantry is 76% and Heavies 15% of its trains by value at tier VII in Short War, from 54% and
  35%), and the tier's mistakes (over-committing, floating gold) apply as always.

### Drop 1 and G5's held balls (drop-1 matrix of `main-ipy06f` 35372c9, through `heavy.sh`)

On drop content the book reads Cover as a shield, so the answer also meets the drop's cover ball. Before is job 2's AI
(4595f15), after is this job's (e5d13f7; the turret rule of 73ffc99 changes nothing at tier VII). Short / Standard
War, n = 100, seeds 1+:

| Row | Before | After | Gate |
|---|---|---|---|
| `cover_ball` (drop) | 80% / 74% | **19% / 45%** | ≤ 45% |
| `cover_ball`'s cards on the live rules (G5's `liveRules` reference)¹ | 83% / 73% | 23% / 49% | reference |
| `cover_ball`: matches at the Final Bell (vs the Balanced script's 0%) | 4% / 2% | 5% / 3% | ≤ 0% + 2 |
| `legion_screen` (drop) | 67% / 70% | 65% / 69% | ≤ 45% |
| `legion_screen` on the live content (G5's `live` reference) | 36% / 54% | 39% / 53% | reference |
| `raider_rush` | 5.0% / 0.0% | 5.0% / 0.0% | ≤ 25% |
| `mono_momentum` | 0.0% / 0.0% | 0.0% / 0.0% | ≤ 35% |
| `mono_legion` | 5.0% / 8.0% | 5.0% / 8.0% | ≤ 35% |

¹ GATES' `live` variant is on `sig-gates`, not in this tree, so this row comes from a scratch copy of it
(`S/sig-ai/job3/scratch/liverules.ts`: the drop's `cover_ball` plan on the live content against tier VII). Before the
answer it gives the ablation's 83% exactly.

Read as GATES' `LIVE_READ_PROXIES` reads them: the cover ball's drop rows sit under their live-rules rows + 2 (19 ≤ 25,
45 ≤ 51; they did before too), and the cover ball now passes its 45% gate. The Final Bell share moved by one match
each, so the Standard row now fails its + 2 slack by one match (Short failed before as well). The Legion screen's
drop rows stay far over its live rows: the Legion's testudo is not a Shield Wall troop to this rule, and its Long range
troops keep job 2's answer in charge (below, "Open").

The other drop-1 checks: fuzz 200 25,282 commands, 0 rejected, 0 over the cap; tier ordering X vs I 100-0, VII vs III
94-6 (n = 100); `value.legion` 56.5% with draws half (50 wins, 13 draws; band 50-62%).

### Checks (2026-12-22, 73ffc99, through `heavy.sh`)

- **Unit tests**: `balls.test.ts` 13 tests (7 for job 2, 6 for job 3: the cards, the read's thresholds, the 20 s read
  and its D, the parity wave, the Infantry bonus and its 2-minute memory, the turret cap).
- **The whole suite** (`vitest run --testTimeout=180000`: the machine ran at load 20-28 on 4 cores, and the default 5 s
  timeout failed a dozen unrelated files on time alone): 404 files, 9,233 tests passed, 2 skipped, 1 failed. The one
  failure is `src/sim/test/perf.test.ts`, the B3 budget of a sim replay (scripted players, no AI code): 12.97 s under
  that load. It runs no AI code; I did not leave a `quiet.sh` run of it waiting, since POLISH held the quiet lock and
  FACES a Blender slot for the next hour, and a waiting quiet job holds every heavy job behind it. The live
  tier-ordering files (`tierOrder.*`), GATES' tool tests and the signature tests pass.
- `tsc` on both projects and `eslint src/ai` and the three tool files: clean.
- The live regression and the drop-1 checks as above; determinism as before (no new RNG draw, integer math only).

### Open

- **The Legion screen on drop content** stays at 65% / 69% against its 45% gate. The Legion's testudo is not a Shield
  Wall troop to this rule, and its Long range troops keep job 2's 0.6 waves in charge. Counting a closed testudo as a
  shield would wake this answer for it too; that is a drop-1 change, so I left it for the lead to decide.
- **The long-range ball's Standard row** stays near its gate on other seeds (48% on seeds 101+, as job 2 measured).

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

(For the signature rules. Jobs 2 and 3 above are live rules outside the drops: job 2 changed four of the regression
matches on purpose, and the table was re-recorded for it, 5b5f868; job 3 changed none.)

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
