# Lead a troop: the P0 go/no-go (queue item 28, 6.17)

Generated 2026-12-24T22:43:17.651Z in 1221.8 s by `tools/lead`.

**Checks:** 17 pass, 3 fail, 0 skipped, 0 info.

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
| PASS | lead_spam − lead_balanced, short (paired) | ≤ +3 pts | +1.5 pts [-0.9, 3.9] |  |
| PASS | lead_spam vs tier VII, short | ≤ 55% | 4.0% [2.5, 6.4] |  |
| PASS | lead_kite − lead_balanced, short (paired) | ≤ +2 pts | +0.3 pts [-2.0, 2.5] |  |
| PASS | lead_charger − lead_balanced, short (paired) | ≤ +2 pts | +0.8 pts [-1.6, 3.1] |  |
| PASS | lead_saver − lead_balanced, short (paired) | ≤ +2 pts | +0.8 pts [-1.6, 3.1] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, short | ≤ +2 pts | -0.3 pts (0.0% vs 0.3%) |  |
| PASS | lead_saver median length − lead_balanced's, short | within ±20 s | +2 s (6:52 vs 6:50) |  |
| FAIL | lead.value: lead_balanced vs balanced head to head, standard (score − 50) | +2 to +8 pts | -1.0 pts (49.0% [44.1, 53.9]) |  |
| PASS | lead_spam − lead_balanced, standard (paired) | ≤ +3 pts | -0.3 pts [-2.0, 1.5] |  |
| PASS | lead_spam vs tier VII, standard | ≤ 55% | 1.5% [0.7, 3.2] |  |
| PASS | lead_kite − lead_balanced, standard (paired) | ≤ +2 pts | -0.4 pts [-2.1, 1.3] |  |
| PASS | lead_charger − lead_balanced, standard (paired) | ≤ +2 pts | -0.5 pts [-2.2, 1.2] |  |
| PASS | lead_saver − lead_balanced, standard (paired) | ≤ +2 pts | +0.3 pts [-1.5, 2.0] |  |
| PASS | lead_saver Final Bell share − lead_balanced's, standard | ≤ +2 pts | +0.0 pts (0.0% vs 0.0%) |  |
| PASS | lead_saver median length − lead_balanced's, standard | within ±20 s | +3 s (10:13 vs 10:10) |  |
| FAIL | tier VII leading vs tier VII not leading, short | 50-60% | 49.0% [44.1, 53.9] |  |
| FAIL | tier VII leading vs tier VII not leading, standard | 50-60% | 48.0% [43.1, 52.9] |  |
| PASS | first-mover (side 0) in the tier VII mirror with leading, short | 47-53% | 50.8% [45.9, 55.6] |  |
| PASS | first-mover (side 0) in the tier VII mirror with leading, standard | 47-53% | 50.1% [45.2, 55.0] |  |

## Notes

- Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row's non-leading seat.
- Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.

## Proxy rows vs tier VII (both sides may lead)

| Proxy | Format | Matches | Win % | vs balanced | vs lead_balanced | Bell % | Median | Leads / match (both formats) | Strikes / match (both formats) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| balanced | short | 400 | 1.8 [0.9, 3.6] | 0.0 [0.0, 0.0] | -0.8 [-2.8, 1.3] | 0.0% | 6:49 | 0.0 | 0.0 |
| lead_balanced | short | 400 | 2.5 [1.4, 4.5] | 0.8 [-1.3, 2.8] | 0.0 [0.0, 0.0] | 0.3% | 6:50 | 28.4 | 17.3 |
| lead_spam | short | 400 | 4.0 [2.5, 6.4] | 2.3 [0.0, 4.5] | 1.5 [-0.9, 3.9] | 0.0% | 6:50 | 46.6 | 20.8 |
| lead_kite | short | 400 | 2.8 [1.5, 4.9] | 1.0 [-1.1, 3.1] | 0.3 [-2.0, 2.5] | 0.0% | 6:52 | 10.8 | 3.2 |
| lead_charger | short | 400 | 3.3 [1.9, 5.5] | 1.5 [-0.6, 3.6] | 0.8 [-1.6, 3.1] | 0.3% | 6:50 | 21.6 | 0.0 |
| lead_saver | short | 400 | 3.3 [1.9, 5.5] | 1.5 [-0.7, 3.7] | 0.8 [-1.6, 3.1] | 0.0% | 6:52 | 39.8 | 0.0 |
| balanced (no leading) | short | 400 | 2.0 [1.0, 3.9] | - | - | 0.0% | 6:53 | - | - |
| balanced | standard | 400 | 1.3 [0.5, 2.9] | 0.0 [0.0, 0.0] | -0.5 [-2.2, 1.2] | 0.0% | 10:10 | 0.0 | 0.0 |
| lead_balanced | standard | 400 | 1.8 [0.9, 3.6] | 0.5 [-1.2, 2.2] | 0.0 [0.0, 0.0] | 0.0% | 10:10 | 28.4 | 17.3 |
| lead_spam | standard | 400 | 1.5 [0.7, 3.2] | 0.3 [-1.4, 1.9] | -0.3 [-2.0, 1.5] | 0.3% | 10:08 | 46.6 | 20.8 |
| lead_kite | standard | 400 | 1.4 [0.6, 3.1] | 0.1 [-1.4, 1.7] | -0.4 [-2.1, 1.3] | 0.3% | 10:09 | 10.8 | 3.2 |
| lead_charger | standard | 400 | 1.3 [0.5, 2.9] | 0.0 [-1.6, 1.6] | -0.5 [-2.2, 1.2] | 0.0% | 10:06 | 21.6 | 0.0 |
| lead_saver | standard | 400 | 2.0 [1.0, 3.9] | 0.8 [-1.0, 2.5] | 0.3 [-1.5, 2.0] | 0.0% | 10:13 | 39.8 | 0.0 |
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
| lead_spam | standard | 400 | 53.0% [48.1, 57.8] | 4.0 [-3.0, 11.0] |
| lead_kite | standard | 400 | 52.5% [47.6, 57.3] | 3.5 [-3.4, 10.4] |
| lead_charger | standard | 400 | 62.5% [57.7, 67.1] | 13.5 [6.6, 20.4] |
| lead_saver | standard | 400 | 52.5% [47.6, 57.3] | 3.5 [-3.6, 10.6] |

## value.lead: tier VII leading vs not

| Format | Matches | Leading side score |
| --- | --- | --- |
| short | 400 | 49.0% [44.1, 53.9] |
| standard | 400 | 48.0% [43.1, 52.9] |

## Tier VII mirror, leading on and off (same seeds)

| Format | Leading | Matches | First-mover | Final Bell | Median |
| --- | --- | --- | --- | --- | --- |
| short | on | 400 | 50.8% [45.9, 55.6] | 2.3% | 7:27 |
| short | off | 400 | 47.5% [42.7, 52.4] | 3.5% | 7:33 |
| standard | on | 400 | 50.1% [45.2, 55.0] | 8.3% | 10:56 |
| standard | off | 400 | 48.6% [43.8, 53.5] | 6.5% | 11:01 |
