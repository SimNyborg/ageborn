# Lead a troop: the P0 go/no-go (queue item 28, 6.17)

Generated 2026-12-24T22:22:18.844Z in 388.5 s by `tools/lead`.

**Checks:** 15 pass, 5 fail, 0 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | smoke |
| matches | 100 |
| formats | ["short","standard"] |
| tier | 7 |
| level | 7 |
| seed | 1 |
| rows | ["value","spam","kite","charger","saver","attention","valuelead","mirror"] |
| bots | src/ai |
| tuning | {"ringMs":15000,"refillBp":5000,"startMinMs":3000,"strikeBp":15000,"strikeReloadMs":6000,"backBp":7000} |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | lead.value: lead_balanced vs balanced head to head, short (score − 50) | +2 to +8 pts | +8.0 pts (58.0% [48.2, 67.2]) |  |
| FAIL | lead_spam − lead_balanced, short (paired) | ≤ +3 pts | +6.0 pts [0.6, 11.4] |  |
| PASS | lead_spam vs tier VII, short | ≤ 55% | 8.0% [4.1, 15.0] |  |
| PASS | lead_kite − lead_balanced, short (paired) | ≤ +2 pts | +1.0 pts [-3.4, 5.4] |  |
| FAIL | lead_charger − lead_balanced, short (paired) | ≤ +2 pts | +4.0 pts [-1.5, 9.5] |  |
| PASS | lead_saver − lead_balanced, short (paired) | ≤ +2 pts | +0.0 pts [-3.9, 3.9] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, short | ≤ +2 pts | +0.0 pts (0.0% vs 0.0%) |  |
| PASS | lead_saver median length − lead_balanced's, short | within ±20 s | +6 s (6:53 vs 6:48) |  |
| PASS | lead.value: lead_balanced vs balanced head to head, standard (score − 50) | +2 to +8 pts | +5.0 pts (55.0% [45.2, 64.4]) |  |
| PASS | lead_spam − lead_balanced, standard (paired) | ≤ +3 pts | +0.0 pts [-2.8, 2.8] |  |
| PASS | lead_spam vs tier VII, standard | ≤ 55% | 1.0% [0.2, 5.4] |  |
| PASS | lead_kite − lead_balanced, standard (paired) | ≤ +2 pts | +0.0 pts [-2.8, 2.8] |  |
| PASS | lead_charger − lead_balanced, standard (paired) | ≤ +2 pts | +2.0 pts [-1.9, 5.9] |  |
| PASS | lead_saver − lead_balanced, standard (paired) | ≤ +2 pts | -1.0 pts [-3.0, 1.0] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, standard | ≤ +2 pts | +0.0 pts (0.0% vs 0.0%) |  |
| PASS | lead_saver median length − lead_balanced's, standard | within ±20 s | +6 s (10:14 vs 10:08) |  |
| FAIL | tier VII leading vs tier VII not leading, short | 50-60% | 48.0% [38.5, 57.7] |  |
| FAIL | tier VII leading vs tier VII not leading, standard | 50-60% | 48.0% [38.5, 57.7] |  |
| PASS | first-mover (side 0) in the tier VII mirror with leading, short | 47-53% | 52.0% [42.3, 61.5] |  |
| FAIL | first-mover (side 0) in the tier VII mirror with leading, standard | 47-53% | 55.0% [45.2, 64.4] |  |

## Notes

- Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row's non-leading seat.
- Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.

## Proxy rows vs tier VII (both sides may lead)

| Proxy | Format | Matches | Win % | vs balanced | vs lead_balanced | Bell % | Median | Leads / match (both formats) | Strikes / match (both formats) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| balanced | short | 100 | 3.0 [1.0, 8.5] | 0.0 [0.0, 0.0] | 1.0 [-3.4, 5.4] | 0.0% | 6:49 | 0.0 | 0.0 |
| lead_balanced | short | 100 | 2.0 [0.6, 7.0] | -1.0 [-5.4, 3.4] | 0.0 [0.0, 0.0] | 0.0% | 6:48 | 28.1 | 17.3 |
| lead_spam | short | 100 | 8.0 [4.1, 15.0] | 5.0 [-0.8, 10.8] | 6.0 [0.6, 11.4] | 0.0% | 6:51 | 46.7 | 20.6 |
| lead_kite | short | 100 | 3.0 [1.0, 8.5] | 0.0 [-4.8, 4.8] | 1.0 [-3.4, 5.4] | 0.0% | 6:52 | 10.9 | 3.0 |
| lead_charger | short | 100 | 6.0 [2.8, 12.5] | 3.0 [-2.2, 8.2] | 4.0 [-1.5, 9.5] | 0.0% | 6:54 | 21.7 | 0.0 |
| lead_saver | short | 100 | 2.0 [0.6, 7.0] | -1.0 [-5.4, 3.4] | 0.0 [-3.9, 3.9] | 0.0% | 6:53 | 40.2 | 0.0 |
| lead_balanced_1s | short | 100 | 1.0 [0.2, 5.4] | -2.0 [-5.9, 1.9] | -1.0 [-4.4, 2.4] | 0.0% | 6:49 | 25.2 | 10.6 |
| lead_balanced_3s | short | 100 | 3.0 [1.0, 8.5] | 0.0 [-4.8, 4.8] | 1.0 [-3.4, 5.4] | 0.0% | 6:49 | 20.4 | 3.6 |
| balanced (no leading) | short | 100 | 2.0 [0.6, 7.0] | - | - | 0.0% | 6:55 | - | - |
| balanced | standard | 100 | 2.0 [0.6, 7.0] | 0.0 [0.0, 0.0] | 1.0 [-2.4, 4.4] | 0.0% | 10:07 | 0.0 | 0.0 |
| lead_balanced | standard | 100 | 1.0 [0.2, 5.4] | -1.0 [-4.4, 2.4] | 0.0 [0.0, 0.0] | 0.0% | 10:08 | 28.1 | 17.3 |
| lead_spam | standard | 100 | 1.0 [0.2, 5.4] | -1.0 [-4.4, 2.4] | 0.0 [-2.8, 2.8] | 0.0% | 10:07 | 46.7 | 20.6 |
| lead_kite | standard | 100 | 1.0 [0.2, 5.4] | -1.0 [-4.4, 2.4] | 0.0 [-2.8, 2.8] | 0.0% | 10:04 | 10.9 | 3.0 |
| lead_charger | standard | 100 | 3.0 [1.0, 8.5] | 1.0 [-3.4, 5.4] | 2.0 [-1.9, 5.9] | 0.0% | 10:06 | 21.7 | 0.0 |
| lead_saver | standard | 100 | 0.0 [0.0, 3.7] | -2.0 [-4.8, 0.8] | -1.0 [-3.0, 1.0] | 0.0% | 10:14 | 40.2 | 0.0 |
| lead_balanced_1s | standard | 100 | 4.0 [1.6, 9.8] | 2.0 [-1.9, 5.9] | 3.0 [-1.4, 7.4] | 0.0% | 10:10 | 25.2 | 10.6 |
| lead_balanced_3s | standard | 100 | 1.0 [0.2, 5.4] | -1.0 [-4.4, 2.4] | 0.0 [-2.8, 2.8] | 0.0% | 10:09 | 20.4 | 3.6 |
| balanced (no leading) | standard | 100 | 3.0 [1.0, 8.5] | - | - | 0.0% | 10:13 | - | - |

## Head to head against the Balanced script without leading (lead.value reads lead_balanced)

| Proxy | Format | Matches | Score | vs lead_balanced (paired) |
| --- | --- | --- | --- | --- |
| lead_balanced | short | 100 | 58.0% [48.2, 67.2] | - |
| lead_spam | short | 100 | 50.0% [40.4, 59.6] | -8.0 [-21.3, 5.3] |
| lead_kite | short | 100 | 50.0% [40.4, 59.6] | -8.0 [-20.7, 4.7] |
| lead_charger | short | 100 | 45.0% [35.6, 54.8] | -13.0 [-26.3, 0.3] |
| lead_saver | short | 100 | 59.0% [49.2, 68.1] | 1.0 [-13.1, 15.1] |
| lead_balanced_1s | short | 100 | 57.0% [47.2, 66.3] | -1.0 [-15.1, 13.1] |
| lead_balanced_3s | short | 100 | 45.0% [35.6, 54.8] | -13.0 [-28.2, 2.2] |
| lead_balanced | standard | 100 | 55.0% [45.2, 64.4] | - |
| lead_spam | standard | 100 | 49.0% [39.4, 58.7] | -6.0 [-20.4, 8.4] |
| lead_kite | standard | 100 | 53.0% [43.3, 62.5] | -2.0 [-15.9, 11.9] |
| lead_charger | standard | 100 | 66.0% [56.3, 74.5] | 11.0 [-3.2, 25.2] |
| lead_saver | standard | 100 | 51.0% [41.3, 60.6] | -4.0 [-17.9, 9.9] |
| lead_balanced_1s | standard | 100 | 56.0% [46.2, 65.3] | 1.0 [-14.6, 16.6] |
| lead_balanced_3s | standard | 100 | 50.0% [40.4, 59.6] | -5.0 [-19.3, 9.3] |

## value.lead: tier VII leading vs not

| Format | Matches | Leading side score |
| --- | --- | --- |
| short | 100 | 48.0% [38.5, 57.7] |
| standard | 100 | 48.0% [38.5, 57.7] |

## Tier VII mirror, leading on and off (same seeds)

| Format | Leading | Matches | First-mover | Final Bell | Median |
| --- | --- | --- | --- | --- | --- |
| short | on | 100 | 52.0% [42.3, 61.5] | 1.0% | 7:22 |
| short | off | 100 | 51.0% [41.3, 60.6] | 4.0% | 7:34 |
| standard | on | 100 | 55.0% [45.2, 64.4] | 6.0% | 10:43 |
| standard | off | 100 | 44.0% [34.7, 53.8] | 6.0% | 11:01 |
