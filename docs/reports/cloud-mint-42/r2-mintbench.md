# Worst-case Full War with Mints (queue item 42, B3), with the Mint

Generated 2026-12-25T06:34:47.983Z in 44.0 s by `tools/mintbench`.

**Checks:** 1 pass, 0 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| runs | 5 |
| rounds | 3 |
| seed | 1 |
| mint | true |
| contentHash | 6cc40e6b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Worst-case Full War with Mints | ≤ 850 ms (B3) | 786 ms (fastest 630 ms) |  |
| info | The same battle without Fort cards, live content | reported, not gated | 826 ms (fastest 629 ms) |  |
| info | Battle sizes | reported, not gated | live: 20600 ticks, 792 units, 0 Mints, 0 payouts; mint: 20380 ticks, 828 units, 16 Mints, 147 payouts |  |

## Replays

| Battle | Content | Ticks | Units spawned | Mints placed | Payouts | Median | Fastest | Runs (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live | 7261ed9b | 20600 | 792 | 0 | 0 | 826 ms | 629 ms | 841, 887, 798, 711, 687, 941, 914, 922, 629, 661, 757, 826, 660, 826, 1068 |
| mint | 6cc40e6b | 20380 | 828 | 16 | 147 | 786 ms | 630 ms | 712, 821, 786, 919, 1049, 951, 883, 1025, 738, 778, 649, 820, 679, 630, 673 |
