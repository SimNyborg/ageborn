# Request (AI-3 → the drop-3 lead and CONTENT-3): the Board Bandit's `overrun_rush` at smoke size

**From:** AI-3 (PLAN-3 milestone A3), 2026-12-25.
**To:** the drop-3 lead; CONTENT-3 for C3b (the Board Bandit's Future row).
**Status:** a smoke read on a fixture, for the lead to weigh before C3b. Nothing in this request changes code.

## What I read

`overrun_rush` (DESIGN A18.17.18 G5: an overrunner rush wins ≤ 25% against tier VII), at smoke size, on AI-3's fake
drop-3 content (`src/ai/test/sig3Helpers.ts`), before CONTENT-3's overlay exists. The proxy is GATES' mono pattern on
Charge (the `tunnel_rush` strategy, whose ages hold no tunneler, so it trains its tray at random) with a War Plan whose
tray holds only the rushing cards; Echo at tier VII (and X) on the baseline plan; card level 7; seeds 9000 to 9009,
sides alternating. The Future fixture moves the Board Bandit (`void_skimmer`, a Cosmic card today) into the Future at
item 15's merge factor (× 33,200 / 44,800 on HP and damage) without its `vsBaseDamage`, with A18.17.18's
`overrun { maxSize 'small', trampleBp 5,000, everyMs 2,000 }` and speed 90.

| Row | Format | n | Proxy wins |
|---|---|---|---|
| Modern: the Bulldozer with Infantry (Trench Raider, Sandbag Carrier) | `w1.modern` | 10 | 20% |
| Modern: the Bulldozer only | `w1.modern` | 10 | 20% |
| Future fixture: the Board Bandit | `w1.future` | 10 | **100%** (also 6 of 6 against tier X) |
| Control: the Board Bandit without Overrun | `w1.future` | 10 | 60% |
| Control: a White Knight rush | `w1.future` | 10 | 0% |

The bots' rules made no difference I could see: with every signature rule of the AI off (GATES' `sigOff` seat), the
Board Bandit row also reads 10 of 10. In those matches the bot trains White Knights (small, so they are ridden over), because
the counter matrix scores them well against the Bandit in duels, which cannot see base damage. I also tried, in a
scratch copy, a train bonus for stoppers (a troop larger than small, or braced) while an unblocked overrunner is in the
bot's half, up to +30,000: in a test scene the bot then scores the Walker Mech first, but in the matches it still
trained mostly White Knights and the result stayed 10 of 10 (my reading, not measured: it seldom holds the 100-150 gold
a stopper costs while 50-gold Bandits keep coming). I did not keep that bonus; the brief's
rule (the base-threat read) is what is built.

## Why it matters

Even without Overrun, the fixture's Bandit wins 60%: its merged row (HP 496, damage 69, speed 90, slash) is a cheap,
fast Infantry with no blunt penalty, and a White Knight rush of the same price wins 0%. Overrun takes it to 100%. My
fixture is my reading of the merge factor and A18.17.18's row, not C3b's numbers, so the real row may differ.

## What I ask

1. The lead: read `overrun_rush` on the Future again once C3b's Board Bandit lands (GATES' proxy, or my fixture
   method above), before tuning the AI. A18.17.18's levers are the Bandit's HP, speed and `trampleBp`, and the
   Bulldozer's `maxSize`.
2. If the row still rushes after the content levers, tell me whether you want the stopper bonus above as an AI rule
   (III+, behind the switch). On this fixture it would not have been enough on its own.

## Closed (2027-01-01)

The lead ruled: no stopper bonus as an AI rule; the content change did it. On C3b's Future, GATES-3's `overrun_rush`
reads 10.4% against Echo VII and 2.1% against Kettle (48 matches each, the proxy on alternating sides; the bar is
25%). AI-3 also removed its overrun base-threat read, which moved no outcome (report, "The Future on the real sim").
