# Request from AI-3 to D3-LEAD: the split wave against divers costs wins, so its diver trigger is off

Context: REVIEW-D3S's A3 round 4 (FIX, item 1) found that drop 3's dive answers make the bot weaker against divers on
C3a's Modern content. AI-3 measured each dive rule alone against GATES-3's `mono_dive` proxy (report
`docs/signatures/reports/d3-ai.md`, "Round 4 FIX" and "Round 5 FIX"). Two rules carried the cost:

1. **The anti-air ×1.25 (III+)** was my bug, now fixed in AI-3's own files: the cell was capped at 1, so the best
   answer gained nothing (the Bazooka Trooper's cell against the Dive Bomber is already 1) while the weaker one gained
   the whole factor (the Rifleman 0.79 → 0.99). The bot swapped Bazookas for Riflemen (7.3 against 9.1 a match at
   VII), and the Riflemen stood under the dive (dive damage +40% at V and VII). Uncapped, it costs nothing measurable.
   Nothing for the lead to rule here.
2. **The split wave (V+)** is the design's own rule: "split a banked wave in two (at least 3 s apart) while an enemy
   diver ... that reads `primed` ... is on the lane" (A18.17.18, the AI's tier table). This is what the request is
   about.

## The numbers

**As the design writes it** (any ready diver on the lane), dive damage the bot takes per match, the split alone
against all drop-3 rules off, w1.modern, signatures 3, paired seeds (round 4):

| Bot, plan, seeds | V | VII | IX |
|---|---|---|---|
| Warden, baseline plan, 7100+ (n 32) | +6% | +34% | −7% |
| Warden, its War Plan, 9100+ (n 24) | +5% | +22% | +11% |
| Boomsworth, its War Plan, 9100+ (n 24) | +33% | +16% | +7% |
| Warden, baseline plan, 8100+ (n 32) | +7% | −3% | −6% |

**Narrowed** (round 4: only while the diver can reach the own front, its `searchLu` from the own front-most ground
troop), dive damage was flat (+0.5% on average over 15 cells), but the proxy won more often. REVIEW-D3S's round 5
(`mono_dive` against the bot, the proxy on alternating sides, paired seeds):

- All drop-3 rules on against off: the proxy's wins 2.64% → 3.23% over 2,880 paired matches; 25 matches turn the
  proxy's way and 8 the bot's (sign test p = 0.005).
- The split alone: 2.64% → 3.09%, 18 against 5 (p = 0.01); dive damage +0.5%, base damage +1.2%.
- Every rule but the split: 2.78% → 2.86%, 6 against 4 (p = 0.75); dive damage −2.1%, base damage −3.4%.
- The orchestrator's verifier on fresh seeds (13100+, 2,400 paired matches an arm): pooled with the reviewer's seeds,
  on against off 43 against 16 (p = 0.0006), the split's own cost 22 against 7 (p = 0.008); with the diver trigger
  off, 12 against 7 (p = 0.36). The narrowed split fired in 912 of 2,400 matches.

The likely cause is in A18.17.18 itself: "split waves merge again at the front". A dive marks only standing troops,
and the troops at the front stand whether the wave came as one ball or two. Holding half the wave back for 3 s does
not keep anyone out of the dive. It only makes the push weaker for a while, and a weaker push stands longer.

## What AI-3 ships (A3 round 5)

The split's diver trigger is **off**: `splitWanted` fires only on a Moon Whale on the lane or a Clock Titan whose
cycle reads ready. Those two cannot be measured before C3b. AI-3's own A/B after the change is in the report
("Round 5 FIX").

## What the lead should decide

- **Confirm that the diver trigger leaves the tier table** (the split keeps the Clock Titan and the Moon Whale), or
  name what the split should do against divers instead. Narrowed or not, it costs wins, so AI-3 brings it back only
  with a measured gain.
- **The SK3 lever `split_wave`** (A18.17.18's Gates, +3 to +12 expected) will most likely read below +3 on Modern for
  the same reason. That lever is GATES-3's scripted SplitWaveDriver (script against script), so the bot's diver
  trigger has no part in it and it still fires on Modern. What the trigger change does mean is that the bot's own
  split cannot fire on Modern now, nor anywhere until C3b adds the sweeper and time-stop cards. It is worth knowing
  before the SK run, because its row decides whether the decision claims go back to the lead.

Owner of any change: AI-3 (`src/ai/sig3.ts` `splitWanted` and its test in `signatures3.rules.test.ts`).

## Closed (2027-01-01)

The lead confirmed it (the orchestrator, item 4 of the brief of 2027-01-01): the diver trigger leaves the tier table,
and the split keeps half the gold. Nothing left to do.
