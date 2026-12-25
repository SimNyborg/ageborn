# Worst-case Full War bench, live and drop content (DESIGN A18.17.14 G9), signatures drop 1

Generated 2026-12-25T08:23:39.714Z in 37.0 s by `tools/bench`.

**Checks:** 3 pass, 0 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| runs | 3 |
| rounds | 3 |
| seed | 1 |
| isolate | true |
| contentHash | d20a3fe7 |
| liveContentHash | 7261ed9b |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | +5.9% (0.89 against 0.84 µs; unit-ticks 721635 against 619755) |  |
| PASS | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 641 ms |  |
| PASS | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 684 ms |  |
| info | Worst-case Full War, raw: the drop over the live content | reported, not gated | +23.4% (641 against 520 ms) | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| info | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +8.2% (529 against 420 ms) | reported beside the gated medians: interference only ever adds time |
| info | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 20380 ticks, 810 units, 619755 unit-ticks; drop content: 20920 ticks, 735 units, 721635 unit-ticks; drop content with the Legion: 20700 ticks, 761 units, 704765 unit-ticks |  |

## Replays



| Battle | Content | Ticks | Units spawned | Unit-ticks | Median | Fastest | Per unit-tick | Runs (ms, by round) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live content | 7261ed9b | 20380 | 810 | 619755 | 520 ms | 420 ms | 0.84 µs | 669, 621, 446, 524, 626, 520, 420, 490, 455 |
| drop content | d20a3fe7 | 20920 | 735 | 721635 | 641 ms | 529 ms | 0.89 µs | 596, 696, 785, 596, 671, 884, 529, 569, 641 |
| drop content with the Legion | d20a3fe7 | 20700 | 761 | 704765 | 684 ms | 518 ms | 0.97 µs | 658, 775, 684, 644, 737, 714, 518, 602, 879 |
