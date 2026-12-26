# Worst-case Full War bench, live and drop content (DESIGN A18.17.14 G9), signatures drop 2

Generated 2026-12-26T16:16:55.906Z in 41.4 s by `tools/bench`.

**Checks:** 3 pass, 0 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| runs | 3 |
| rounds | 3 |
| seed | 1 |
| isolate | true |
| contentHash | 30643b66 |
| liveContentHash | d20a3fe7 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | -1.0% (0.90 against 0.91 µs; unit-ticks 716292 against 718767) |  |
| PASS | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 645 ms |  |
| PASS | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 633 ms |  |
| info | Worst-case Full War, raw: the drop over the live content | reported, not gated | -1.3% (645 against 653 ms) | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| info | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +4.4% (625 against 601 ms) | reported beside the gated medians: interference only ever adds time |
| info | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 21000 ticks, 759 units, 718767 unit-ticks; drop content: 21000 ticks, 758 units, 716292 unit-ticks; drop content with the Legion: 20800 ticks, 747 units, 710452 unit-ticks |  |

## Replays



| Battle | Content | Ticks | Units spawned | Unit-ticks | Median | Fastest | Per unit-tick | Runs (ms, by round) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live content | d20a3fe7 | 21000 | 759 | 718767 | 653 ms | 601 ms | 0.91 µs | 603, 601, 660, 620, 620, 762, 653, 672, 852 |
| drop content | 30643b66 | 21000 | 758 | 716292 | 645 ms | 625 ms | 0.90 µs | 793, 625, 755, 629, 645, 787, 628, 637, 846 |
| drop content with the Legion | 30643b66 | 20800 | 747 | 710452 | 633 ms | 587 ms | 0.89 µs | 613, 602, 755, 633, 750, 767, 602, 587, 759 |
