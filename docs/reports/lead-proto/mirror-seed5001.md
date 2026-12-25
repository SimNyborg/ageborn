# Lead a troop: the P0 go/no-go (queue item 28, 6.17)

Generated 2026-12-24T23:40:04.647Z in 212.2 s by `tools/lead`.

**Checks:** 1 pass, 1 fail, 0 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| matches | 400 |
| formats | ["short","standard"] |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| rows | ["mirror"] |
| bots | src/ai |
| tuning | {"ringMs":15000,"refillBp":5000,"startMinMs":3000,"strikeBp":15000,"strikeReloadMs":6000,"backBp":7000} |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| FAIL | first-mover (side 0) in the tier VII mirror with leading, short | 47-53% | 55.0% [50.1, 59.8] |  |
| PASS | first-mover (side 0) in the tier VII mirror with leading, standard | 47-53% | 51.8% [46.9, 56.6] |  |

## Notes

- Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row's non-leading seat.
- Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.

## Tier VII mirror, leading on and off (same seeds)

| Format | Leading | Matches | First-mover | Final Bell | Median |
| --- | --- | --- | --- | --- | --- |
| short | on | 400 | 55.0% [50.1, 59.8] | 2.8% | 7:23 |
| short | off | 400 | 50.5% [45.6, 55.4] | 2.3% | 7:31 |
| standard | on | 400 | 51.8% [46.9, 56.6] | 7.5% | 10:57 |
| standard | off | 400 | 51.3% [46.4, 56.1] | 6.0% | 11:08 |
