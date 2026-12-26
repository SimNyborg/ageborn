# Request from AI-3 to D3-LEAD: the split wave against divers costs, and narrowed it gains nothing

Context: REVIEW-D3S's A3 round 4 (FIX, item 1) found that drop 3's dive answers make the bot weaker against divers on
C3a's Modern content. AI-3 measured each dive rule alone against GATES-3's `mono_dive` proxy (report
`docs/signatures/reports/d3-ai.md`, "Round 4 FIX"). Two rules carried the cost:

1. **The anti-air ×1.25 (III+)** was my bug, now fixed in AI-3's own files: the cell was capped at 1, so the best
   answer gained nothing (the Bazooka Trooper's cell against the Dive Bomber is already 1) while the weaker one gained
   the whole factor (the Rifleman 0.79 → 0.99). The bot swapped Bazookas for Riflemen (7.3 against 9.1 a match at
   VII), and the Riflemen stood under the dive (dive damage +40% at V and VII). Uncapped, it is −4% on average over 15
   cells. Nothing for the lead to rule here.
2. **The split wave (V+)** is the design's own rule: "split a banked wave in two (at least 3 s apart) while an enemy
   diver ... that reads `primed` ... is on the lane" (A18.17.18, the AI's tier table). This is what the request is
   about.

## The numbers (dive damage the bot takes per match, the split alone against all drop-3 rules off)

As the design writes it (any ready diver on the lane), w1.modern, signatures 3, paired seeds:

| Bot, plan, seeds | V | VII | IX |
|---|---|---|---|
| Warden, baseline plan, 7100+ (n 32) | +6% | +34% | −7% |
| Warden, its War Plan, 9100+ (n 24) | +5% | +22% | +11% |
| Boomsworth, its War Plan, 9100+ (n 24) | +33% | +16% | +7% |
| Warden, baseline plan, 8100+ (n 32) | +7% | −3% | −6% |

The likely cause is in A18.17.18 itself: "split waves merge again at the front". A dive marks only standing troops,
and the troops at the front stand whether the wave came as one ball or two. Holding half the wave back for 3 s does
not keep anyone out of the dive. It only makes the push weaker for a while, and a weaker push stands longer.

## What AI-3 ships meanwhile (inside the design)

The split now fires on a diver only while the diver can reach the own front (its `searchLu` from the own front-most
ground troop, the own gate when none is out). The Clock Titan and Moon Whale triggers are unchanged; they cannot be
measured before C3b. Narrowed, the split alone is +0.5% on average over 15 cells (between −5% and +7%), so it costs
about nothing. It gains nothing measurable either, mostly because it seldom fires.

## What the lead should decide

- **Keep the narrowed split, or drop the diver trigger** from the tier table (the split keeps the Clock Titan and the
  Moon Whale)? AI-3's recommendation: drop it. A rule with no measured gain is a rule players can't read, and the
  bait answers primed cycles already.
- **The SK3 lever `split_wave`** (A18.17.18's Gates, +3 to +12 expected) will most likely read below +3 on Modern for
  the same reason. It is worth knowing before the SK run, because its row decides whether the decision claims go back
  to the lead.

Owner of the change if the lead drops the trigger: AI-3 (`src/ai/sig3.ts` `splitWanted`, one line, and its test).
