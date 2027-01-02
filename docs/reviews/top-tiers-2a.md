PASS (top-tiers-2a b7ff9b3e1cb3acd67195741f22421ad41faad35c; code 9e84920b)

# TOP-TIERS 2a: one base turret on spare gold at every tier

Reviewer REV-DEPTH-B, 2027-01-02. The change does what it says, leaves tiers 0-VII alone and closes the deep VIII-v-VII
holes on fresh seeds. One reading for the owner or the lead on the Future boss. I did not look at it on screen (item 4).

## How I checked

Worktrees at the candidate `b7ff9b3e` and at the main it merged, `9910ba62` (so only 2a differs: `tiers.ts`, a
comment in `balls.ts`, the board version and the tests). The code change is one line: `baseTurrets` is 1 from the
craft tier on, where it was 2 from tier VIII.

## 1. Tiers 0-VII untouched

`tools/simPerf/identity.ts` with tiers 0, II, IV, VI and VII only, my seeds (`95,000 + 11 i`). Six builds (drops 0-3,
the merge, the Samurai build) × 5 formats × 5, Generals rotating: **150 of 150 identical** against the base (end hash,
commands, ticks and winner). For 30 of them every tick's hash was compared too.

## 2. The gain is real

`strength --tiers 7,8 --pairs 300 --seed 93001` (seeds the builder did not use), before → after, VIII's win rate
against VII:

| Format | Before | After |
|---|---|---|
| `w1.medieval` | 34.3% [29.2, 39.9] | **46.3%** [40.8, 52.0] |
| `w2.future` | 34.3% [29.2, 39.9] | **51.0%** [45.4, 56.6] |
| Standard | 48.2% [42.6, 53.8] | 51.8% [46.2, 57.4] |

The two deep holes close (+12 and +17 points). As the report says, VIII still does not beat VII by much, which is 2b's
work. The cover ball against tier X in Short (`exploits --seed 97001`, 400 matches): the proxy wins **66.3% → 57.0%**
(the report read 71.3% → 56.9%). X gets harder to beat with the ball. Side note: the tool labels that row "vs tier
VII" even with `--tier 10`, though the numbers move with the tier, so only the label is wrong.

## 3. The recorded matches

Every re-recorded row has a tier VIII-X bot in it: the five fixed cases of `signatures.live.test.ts` (Rook VIII v
Tempest VIII, Warden X v Echo V, Tempest IX v Ledger VI, Twins VIII v Pip II, Rook IX v Warden X), the fuzz cases 1
(VIII v IX), 3 (X v VI) and 4 (I v VIII), and the three identity rows (Twins VIII, Moss VIII, Echo IX). The fuzz cases
left alone have none (IV v IV, 0 v II, VI v VI). The unchanged rows still pass, so nothing else moved
(`signatures.live`, `signatures3.identity` and `boardRules` tests: 25 of 25).

## 4. As a player

**Not watched on screen.** To keep within the weekly limit I read what the player sees instead: the General's
turrets and army at 2:00, 3:00 and 5:00. Setup: the level's General on its plan against the Echo tier V bot on the
new-player plan, 20 seeds, before → after.

| Level | Turrets at 5:00 | Troops at 5:00 | Army gold at 5:00 | General wins |
|---|---|---|---|---|
| Cosmic L8 (Twins VIII, `w2.future`) | 1.4 → 1.1 | 5.6 → **7.1** | 427 → **553** | 6 → 9 of 20 |
| Future boss (Tempest VIII, `w4.gunpowder`) | 1.5 → 1.1 | 2.4 → 2.8 | 204 → 205 | 16 → 12 of 20 |

- **Cosmic L8:** the base always keeps its first turret (it comes at the same time as before), and the army is a
  quarter larger by 5:00. That reads as the harder opponent it is, not as an undefended base.
- **The Future boss:** the gold of the second turret hardly shows up in the army here (same gold on the lane at
  5:00). So the player mainly sees one turret fewer on a region boss. It plays about the same or a little easier: 12
  of 20 here, with ±20 points of noise, and in the report the two-rule stand-in's +5.0 and the tier V stand-in's flat
  result. It is not a defect of 2a, but the lead should know that the boss loses a visible defence without gaining a
  visible army. The boss's own extra turret (not played by these tools) still stands in the game.

## 5. The board's rules version

`BOARD_RULES_VERSION` goes from 2 to 3, with the reason in `meta/board.ts`. The pin test names `…b3`, keeps the b2
pins, and adds b3's six runs with the same setup digest. It passes. The report explains that the two runs against a
tier VIII-X opponent moved, and that no deployed server needs a change.

## Nit

1. The `exploits` cover-ball row's label says "vs tier VII" when run with `--tier 10` (above). It is a tool label,
   not 2a's.
