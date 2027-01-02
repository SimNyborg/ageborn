# Request: Modern's level-up lane row on signature content (from DROP2-LANES, 2027-01-02)

**To:** the sim's owner (SIG-SIM / the A9a de-phase), with the lead. **Not a drop 2 number**, and not a live problem.

## What

In `w1.modern`, mono Anti-heavy (Bazooka Troopers) against mono Heavy (Tankettes) one card level up (Heavy at L8, Anti-heavy
at L7), each seed on both sides, interval over seeds (`docs/signatures/reports/drop2-review-play/tools/laneRows.ts`,
blocks 60001 and 70001, 500 seeds each):

| Content | Equal level | Heavy one level up | Mono Heavy vs tier VII |
|---|---|---|---|
| live (drop 0, ae96420f) | 100.0 / 100.0 | **100.0 / 100.0** | 2.6 / 3.2 |
| drop 1 (d4973043) | 94.3 / 94.5 | **62.3 [58.1, 66.5] / 65.8 [61.7, 69.9]** | 2.5 / 3.2 |
| drop 2 (a6c6e5b2) | 94.3 / 94.5 | **62.3 / 65.8** (identical to drop 1) | 2.5 / 3.2 |

The bar is 70%. Drop 1 makes it; drop 2 changes nothing in Modern.

## Cause (measured, not guessed)

No Modern card differs between live and drop 1 (Tankette, Bazooka Trooper, Trench Raider, Rifleman, Radio Operator, the
two turrets and both powers are identical field for field except the derived `weakVs`). Swapping content parts on
60 seeds × 2 sides (the level-up row):

- drop 1 with the live counter matrix, units, `int`, `order`, `economy` or `generals` alone: 59.2% each;
- the live content with drop 1's `economy` alone (only `formation.links` differs): **59.2%**;
- the live content with drop 1's units alone: 59.2%; with drop 1's five Modern units alone: 100%.

Both halves do one thing: they turn `rules.sigActive` on (`src/sim/rules.ts` 1582: `econ.links !== null` or any unit
with a `sig`, a shove or a shatter). For these five cards `sigActive` changes only one path, the drop content's
two-pass de-phase of attack starts (`src/sim/systems/combat.ts` 41, `settleDephase`); formations and the testudo do not
touch them. So the row moves because the Tankettes' and Bazookas' first swings are timed differently on any signature
content, not because of a hit-count breakpoint in a card's numbers (at L8 a Tankette needs 4 hits on an L7 Bazooka
Trooper either way: 133.65 against 471.9 HP).

## What to decide

1. Whether the de-phase's second pass is meant to move a mono lane row this much (it is a fairness rule: no wait
   depends on the processing order). A trace of the first 10 s of seed 60001 on live and drop 1 would show the swing
   order that decides it.
2. If the second pass stays, the smallest content lever is a Modern card number (for example the Bazooka Trooper's HP
   or damage), but that is a live card: it belongs to the first live balance round after drop 1 switches on, not to
   drop 2. Not measured here.

Evidence: `docs/signatures/reports/drop2-review-play/lanes/` (modern-d0/d1/d2, the `links.off` and `live` variant reads).
