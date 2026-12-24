# Worst-case Full War bench, live and drop content (DESIGN A18.17.14 G9), signatures drop 2

Generated 2026-12-24T23:31:43.979Z in 42.1 s by `tools/bench`.

**Checks:** 3 pass, 0 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| runs | 3 |
| rounds | 3 |
| seed | 1 |
| isolate | true |
| contentHash | 36bf1238 |
| liveContentHash | 8222bb3c |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | +7.2% (1.05 against 0.98 µs; unit-ticks 719646 against 720546) |  |
| PASS | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 756 ms |  |
| PASS | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 658 ms |  |
| info | Worst-case Full War, raw: the drop over the live content | reported, not gated | +7.0% (756 against 706 ms) | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| info | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | -2.0% (623 against 636 ms) | reported beside the gated medians: interference only ever adds time |
| info | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 20940 ticks, 734 units, 720546 unit-ticks; drop content: 21000 ticks, 731 units, 719646 unit-ticks; drop content with the Legion: 21000 ticks, 753 units, 708597 unit-ticks |  |

## Replays



| Battle | Content | Ticks | Units spawned | Unit-ticks | Median | Fastest | Per unit-tick | Runs (ms, by round) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live content | 8222bb3c | 20940 | 734 | 720546 | 706 ms | 636 ms | 0.98 µs | 665, 641, 787, 706, 728, 945, 665, 636, 954 |
| drop content | 36bf1238 | 21000 | 731 | 719646 | 756 ms | 623 ms | 1.05 µs | 636, 623, 779, 816, 756, 799, 709, 651, 809 |
| drop content with the Legion | 36bf1238 | 21000 | 753 | 708597 | 658 ms | 614 ms | 0.93 µs | 639, 614, 869, 658, 628, 786, 690, 621, 886 |
