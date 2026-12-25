# Lead a troop: the P0 go/no-go (queue item 28, 6.17)

Generated 2026-12-24T23:27:09.799Z in 1223.4 s by `tools/lead`.

**Checks:** 18 pass, 2 fail, 0 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| matches | 400 |
| formats | ["short","standard"] |
| tier | 7 |
| level | 7 |
| seed | 1 |
| rows | ["value","spam","kite","charger","saver","valuelead","mirror"] |
| bots | src/ai |
| tuning | {"ringMs":15000,"refillBp":5000,"startMinMs":3000,"strikeBp":15000,"strikeReloadMs":6000,"backBp":7000} |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | lead.value: lead_balanced vs balanced head to head, short (score − 50) | +2 to +8 pts | +2.3 pts (52.3% [47.4, 57.1]) |  |
| PASS | lead_spam − lead_balanced, short (paired) | ≤ +3 pts | +1.0 pts [-1.5, 3.5] |  |
| PASS | lead_spam vs tier VII, short | ≤ 55% | 3.8% [2.3, 6.1] |  |
| PASS | lead_kite − lead_balanced, short (paired) | ≤ +2 pts | +0.3 pts [-2.1, 2.6] |  |
| PASS | lead_charger − lead_balanced, short (paired) | ≤ +2 pts | -0.5 pts [-2.7, 1.7] |  |
| PASS | lead_saver − lead_balanced, short (paired) | ≤ +2 pts | +0.3 pts [-2.1, 2.6] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, short | ≤ +2 pts | +0.0 pts (0.0% vs 0.0%) |  |
| PASS | lead_saver median length − lead_balanced's, short | within ±20 s | +2 s (6:52 vs 6:50) |  |
| FAIL | lead.value: lead_balanced vs balanced head to head, standard (score − 50) | +2 to +8 pts | -1.0 pts (49.0% [44.1, 53.9]) |  |
| PASS | lead_spam − lead_balanced, standard (paired) | ≤ +3 pts | -0.5 pts [-1.9, 0.9] |  |
| PASS | lead_spam vs tier VII, standard | ≤ 55% | 0.8% [0.3, 2.2] |  |
| PASS | lead_kite − lead_balanced, standard (paired) | ≤ +2 pts | +0.0 pts [-1.6, 1.6] |  |
| PASS | lead_charger − lead_balanced, standard (paired) | ≤ +2 pts | -0.3 pts [-1.5, 1.0] |  |
| PASS | lead_saver − lead_balanced, standard (paired) | ≤ +2 pts | +1.5 pts [-0.5, 3.5] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, standard | ≤ +2 pts | +0.3 pts (0.5% vs 0.3%) |  |
| PASS | lead_saver median length − lead_balanced's, standard | within ±20 s | -1 s (10:08 vs 10:09) |  |
| PASS | tier VII leading vs tier VII not leading, short | 50-60% | 51.0% [46.1, 55.9] |  |
| PASS | tier VII leading vs tier VII not leading, standard | 50-60% | 52.8% [47.9, 57.6] |  |
| PASS | first-mover (side 0) in the tier VII mirror with leading, short | 47-53% | 49.0% [44.1, 53.9] |  |
| FAIL | first-mover (side 0) in the tier VII mirror with leading, standard | 47-53% | 56.0% [51.1, 60.8] |  |

## Notes

- Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row's non-leading seat.
- Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.

## Proxy rows vs tier VII (both sides may lead)

| Proxy | Format | Matches | Win % | vs balanced | vs lead_balanced | Bell % | Median | Leads / match (both formats) | Strikes / match (both formats) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| balanced | short | 400 | 1.8 [0.9, 3.6] | 0.0 [0.0, 0.0] | -1.0 [-3.1, 1.1] | 0.0% | 6:50 | 0.0 | 0.0 |
| lead_balanced | short | 400 | 2.8 [1.5, 4.9] | 1.0 [-1.1, 3.1] | 0.0 [0.0, 0.0] | 0.0% | 6:50 | 27.9 | 17.1 |
| lead_spam | short | 400 | 3.8 [2.3, 6.1] | 2.0 [-0.3, 4.3] | 1.0 [-1.5, 3.5] | 0.0% | 6:48 | 46.5 | 20.7 |
| lead_kite | short | 400 | 3.0 [1.7, 5.2] | 1.3 [-0.8, 3.3] | 0.3 [-2.1, 2.6] | 0.3% | 6:50 | 10.8 | 3.2 |
| lead_charger | short | 400 | 2.3 [1.2, 4.2] | 0.5 [-1.5, 2.5] | -0.5 [-2.7, 1.7] | 0.0% | 6:49 | 21.3 | 0.0 |
| lead_saver | short | 400 | 3.0 [1.7, 5.2] | 1.3 [-0.8, 3.3] | 0.3 [-2.1, 2.6] | 0.0% | 6:52 | 39.7 | 0.0 |
| balanced (no leading) | short | 400 | 2.0 [1.0, 3.9] | - | - | 0.0% | 6:53 | - | - |
| balanced | standard | 400 | 1.8 [0.9, 3.6] | 0.0 [0.0, 0.0] | 0.5 [-1.2, 2.2] | 0.0% | 10:10 | 0.0 | 0.0 |
| lead_balanced | standard | 400 | 1.3 [0.5, 2.9] | -0.5 [-2.2, 1.2] | 0.0 [0.0, 0.0] | 0.3% | 10:09 | 27.9 | 17.1 |
| lead_spam | standard | 400 | 0.8 [0.3, 2.2] | -1.0 [-2.5, 0.5] | -0.5 [-1.9, 0.9] | 0.3% | 10:06 | 46.5 | 20.7 |
| lead_kite | standard | 400 | 1.3 [0.5, 2.9] | -0.5 [-2.2, 1.2] | 0.0 [-1.6, 1.6] | 0.3% | 10:09 | 10.8 | 3.2 |
| lead_charger | standard | 400 | 1.0 [0.4, 2.5] | -0.8 [-2.4, 0.9] | -0.3 [-1.5, 1.0] | 0.0% | 10:06 | 21.3 | 0.0 |
| lead_saver | standard | 400 | 2.8 [1.5, 4.9] | 1.0 [-1.1, 3.1] | 1.5 [-0.5, 3.5] | 0.5% | 10:08 | 39.7 | 0.0 |
| balanced (no leading) | standard | 400 | 2.5 [1.4, 4.5] | - | - | 0.3% | 10:15 | - | - |

## Head to head against the Balanced script without leading (lead.value reads lead_balanced)

| Proxy | Format | Matches | Score | vs lead_balanced (paired) |
| --- | --- | --- | --- | --- |
| lead_balanced | short | 400 | 52.3% [47.4, 57.1] | - |
| lead_spam | short | 400 | 57.3% [52.4, 62.0] | 5.0 [-1.6, 11.6] |
| lead_kite | short | 400 | 54.5% [49.6, 59.3] | 2.3 [-4.6, 9.1] |
| lead_charger | short | 400 | 51.8% [46.9, 56.6] | -0.5 [-7.4, 6.4] |
| lead_saver | short | 400 | 51.5% [46.6, 56.4] | -0.8 [-7.6, 6.1] |
| lead_balanced | standard | 400 | 49.0% [44.1, 53.9] | - |
| lead_spam | standard | 400 | 53.5% [48.6, 58.3] | 4.5 [-2.5, 11.5] |
| lead_kite | standard | 400 | 52.3% [47.4, 57.1] | 3.3 [-3.7, 10.2] |
| lead_charger | standard | 400 | 62.5% [57.7, 67.1] | 13.5 [6.6, 20.4] |
| lead_saver | standard | 400 | 52.5% [47.6, 57.3] | 3.5 [-3.6, 10.6] |

## value.lead: tier VII leading vs not

| Format | Matches | Leading side score |
| --- | --- | --- |
| short | 400 | 51.0% [46.1, 55.9] |
| standard | 400 | 52.8% [47.9, 57.6] |

## Tier VII mirror, leading on and off (same seeds)

| Format | Leading | Matches | First-mover | Final Bell | Median |
| --- | --- | --- | --- | --- | --- |
| short | on | 400 | 49.0% [44.1, 53.9] | 2.8% | 7:25 |
| short | off | 400 | 47.5% [42.7, 52.4] | 3.5% | 7:33 |
| standard | on | 400 | 56.0% [51.1, 60.8] | 9.3% | 10:51 |
| standard | off | 400 | 48.6% [43.8, 53.5] | 6.5% | 11:01 |
