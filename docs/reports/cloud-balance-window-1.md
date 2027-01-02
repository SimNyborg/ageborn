# Cloud report: BALANCE-WINDOW-1 (the numbers pass after drops 1 and 2, prepared now)

Builder DEPTH-B-RECHECK, branch `depth-b-recheck` started again from `origin/main-ipy06f` bdd2fad4. Brief:
`docs/briefs/balance-window-1.md`. **Nothing goes live:** the result is `tools/patches/balance-window-1.json`, four
numbers on drop 2's content, with the content edits written out below for the day after drop 2's switch-on.

**Done:** part A; the four named outliers (change 4's list), tuned and confirmed on two fresh seed sets; the lane
check, the held balls and spam. **Not done (the brief's fallback order):** the read of every Stone-Modern card for
other cards outside ±6, drop 1's list (Destrier Knight, Kennel Master, War Elephant, the Wedge's second hit), drop 2's
list (Hussar, Mammoth Matriarch, Land Dreadnought's crew, Harpoon Gunner, Wall Gunner), G2-G4, the War Path bands and
match length. See "What is left".

## Part A: a window without a rule? No.

`ctrbank_leg2_push` (the two-rule reference with both of each age's Legendaries, which Charges and releases its bank
for 20 s after an enemy Legendary it saw alive is gone) against `ctrbank_leg2` without the push, live, Short, 800
matches a set, paired per seed:

| Set | Seeds | Push wins | Paired vs 50 [95%] |
|---|---|---|---|
| 1 | 101100-101499 | 55.3% | +5.2 [+1.6, +8.9] |
| 2 | 102100-102499 | 52.0% | +2.0 [−1.4, +5.4] |

Not +3 on both sets, so it is dropped: the match story and a caption should not teach "push when their Legendary
falls" as a rule of thumb. (The count in MUSTER-P0 showed the killer already moving forward then; pushing harder on
top of it adds little.)

## Part B: the outliers, one number each (drop 2's content, one-age windows)

Per-card rows from `balance --signatures 2 --mode full --no-mirror --cards <card> --card-format <window>`: the card in
its slot against the baseline card it replaces, 2,000 matches a row. Tuning steps at 800 matches (seed 1); the chosen
numbers confirmed at 2,000 matches on two fresh sets (seeds 10001 and 20001).

| Card (window) | Number | Before | After | Row before (seed 1) | Row after, set 1 | Row after, set 2 | Why this number |
|---|---|---|---|---|---|---|---|
| Ursa Paladin (`w1.medieval`) | HP | 2,150 | **1,250** | **+27.3** [25.6, 29.1] | +0.8 [−1.3, 3.0] | −1.4 [−3.6, 0.8] | its strength is staying power; the Time Stop every 15 s is its one thing and stays |
| Hunting Wolves (`w1.stone`) | HP | 100 | **110** | **−9.2** [−11.3, −7.1] | −1.6 [−3.7, 0.5] | −1.0 [−3.1, 1.1] | the smallest HP step that lands inside ±3 |
| Torch Runner (`w1.stone`) | cost | 50 | **47** | −3.7 [−5.9, −1.5] | +2.2 [0.1, 4.4] | +1.2 [−1.0, 3.3] | HP sits on a kill threshold (150: −3.3; 155: +5.6; 165: +13.5), the price moves it smoothly |
| Elk Chieftain (`w1.stone`) | HP | 850 | **920** | −3.3 [−5.5, −1.2] | −1.1 [−3.3, 1.1] | +0.9 [−1.3, 3.1] | on drop 2, G1's 850 now reads −3.3; 920 sits between its live 900 and the drop's 850 |

Every row after: the point estimate within ±3 and the interval within ±6, on both sets. The tuning steps that were
not kept: Ursa HP 1,700 (+16.6), 1,400 (+8.3), 1,150 (−3.1); Wolves HP 130 (+11.6); Torch HP 155 and 165, cost 45
(+12.7).

**Ursa Paladin's cut is large (−42% HP).** That is what +27 points costs at one number. It keeps its role (the
siege Heavy that freezes the fight every 15 s) and still wins a fair share of fights, but it no longer wins the Medieval
Age by being in the plan. If the owner prefers a smaller HP cut, the same row would need a second number (its damage,
70 per 2 s, or its price, 350); I kept to one.

**Torch Runner and Hunting Wolves are knife-edge cards:** a few HP cross a hits-to-kill threshold and move the row by
nine or more points (Wolves 100 → 110 → 130: −9.2 → +2.1 → +11.6). They should be watched in the next balance run.

## Unchanged: lanes, held balls, spam (drop 2, Short, seeds 30001+)

`exploits --signatures 2 --mode full --proxies cheap_spam,longrange_ball,shield_ball,line_ball,cover_ball --lane-matches
400 --lane-level-up`, without and with the patch (12,400 matches each): **every row identical**, because none of the
four cards is in those scripts' plans (the lane scripts are mono Heavy and Anti-heavy Commons and Rares; the balls'
plans hold none of them). Notable rows, unchanged by the patch:

- Held balls against tier VII: long range 26.8%, shield 23.0%, line 24.0%, cover 22.5% (all ≤ 45%).
- Spam against tier VII: 4.8% (≤ 20%).
- **Gunpowder's level-up lane row fails on drop 2 before the patch: 68.6% [63.9, 73.0]** against the bar of 70 (71.3%
  on live). It is not this patch's doing; it belongs to the Gunpowder part of drop 1's or drop 2's list.
- The line ball against the formation ball fails its control check on drop 2 before and after (a drop 2 item, not this
  patch's).

## The edits for the day after drop 2's switch-on

The patch, `tools/patches/balance-window-1.json`, is for the tools (`--signatures 2 --patch ...`). In the content files,
where each number lives today:

- `src/content/raw/medieval.ts`, `ursa_paladin`: `hp: 2150` → `hp: 1250`.
- `src/content/raw/stone.ts`, `hunting_wolves`: `hp: 100` → `hp: 110`.
- `src/content/raw/stone.ts`, `torch_runner`: `cost: 50` → `cost: 47` (its HP is drop 1's raider patch, 150, unchanged).
- `src/content/raw/signatures/drop1.ts`, `elk_chieftain`: `hp: 850` → `hp: 920` (and the comment: "850 → 920, BALANCE-
  WINDOW-1, drop 2: −3.3 at 850").

On the day, with the drops switched on, the raw files are the live numbers, so these four edits are the whole change;
the content hash moves once, and every card row, lane row and golden that plays these cards moves with it.

## Release note (plain words)

- **Ursa Paladin** has much less health. It still freezes the fight around it, but it no longer wins the Medieval Age
  on its own.
- **Hunting Wolves** are a little sturdier.
- **Torch Runner** costs 47 gold instead of 50.
- **Elk Chieftain** has a little more health.

## What is left

In the brief's order, not run in this package: the read of every Stone-Modern card on drop 2 (to find any other card
outside ±6, about 40 cards × 2,000 matches); drop 1's list; drop 2's list; G2-G4; the War Path bands
(`tools/signatures/warPathMap.ts`); match length; and the Strong and Weak lines of the four cards (all four have empty
`strongVs` / `weakVs` in their content rows, so none can become false here, but the card texts were not reread).

## Checks

Typecheck and eslint on the changed tools (`tools/proxies.ts`, `tools/balance1/pair.ts`); no `src/**` change.

READY FOR REVIEW 6597eb61e6308946b9e29f41764ff403790e71e3
