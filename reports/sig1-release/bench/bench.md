# Worst-case Full War bench, live and drop content (DESIGN A18.17.14 G9), signatures drop 1

Generated 2026-12-24T10:01:53.959Z in 41.7 s by `tools/bench`.

**Checks:** 3 pass, 0 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| runs | 3 |
| rounds | 3 |
| seed | 1 |
| isolate | true |
| contentHash | 01fd449e |
| liveContentHash | 7261ed9b |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | +3.7% (1.03 against 1.00 µs; unit-ticks 705195 against 619755) |  |
| PASS | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 728 ms |  |
| PASS | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 789 ms |  |
| info | Worst-case Full War, raw: the drop over the live content | reported, not gated | +18.0% (728 against 617 ms) | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| info | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +11.0% (709 against 561 ms) | reported beside the gated medians: interference only ever adds time |
| info | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 20380 ticks, 810 units, 619755 unit-ticks; drop content: 20760 ticks, 746 units, 705195 unit-ticks; drop content with the Legion: 21000 ticks, 763 units, 720456 unit-ticks |  |

## Replays



| Battle | Content | Ticks | Units spawned | Unit-ticks | Median | Fastest | Per unit-tick | Runs (ms, by round) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live content | 7261ed9b | 20380 | 810 | 619755 | 617 ms | 561 ms | 1.00 µs | 575, 628, 622, 561, 617, 593, 568, 679, 650 |
| drop content | 01fd449e | 20760 | 746 | 705195 | 728 ms | 709 ms | 1.03 µs | 721, 728, 878, 727, 709, 834, 733, 715, 905 |
| drop content with the Legion | 01fd449e | 21000 | 763 | 720456 | 789 ms | 745 ms | 1.10 µs | 759, 795, 876, 745, 785, 832, 745, 789, 825 |
