# WP4 request: a dark-warm exemption in the A11 colour rule, so troops can have deep warm skin (from FACES, 2026-12-24)

**Status: done (2026-12-24).** The orchestrator approved it as written; FACES made the change (the one test is
`sheet.dark_warm` / `sheet._rule_pct`, which `look2d.rule_pct` and `look._clamp_sat` use) and added the sentence to DESIGN
A11. Proof in `docs/art-round/reports/faces.md` section 9.

**For:** whoever owns `art/blender/ageborn_art/look.py` (`SAT_MAX`, `_clamp_sat`) and `art/blender/ageborn_art/sheet.py`
(`_rule_pct`), and the orchestrator for the colour rule's sentence in DESIGN A11. Nothing shipped changes until a card
uses the new complexions; no troop is re-rendered with this request.

**Why.** The head kit's deepest complexion was `deep` #7E6151 (HSV saturation 0.36, value 0.49), held under the 38%
cap that look.py applies to every non-team colour in the team hue bands. Deep skin needs more saturation than that: at
38% and a low value it renders ashen grey-brown. The orchestrator asked for deeper, warmer complexions, so
`art/blender/ageborn_art/heads.py` now has three under `deep`:

| Tone | Hex | Saturation | Value |
|---|---|---:|---:|
| umber | #6B4736 | 0.50 | 0.42 |
| mahogany | #57362A | 0.52 | 0.34 |
| ebony | #45291E | 0.57 | 0.27 |

(The avatar creator's old deepest was #4E2C1C, saturation 0.64, value 0.31.) With today's rule they cannot ship:

1. `look._clamp_sat` clamps them to 38%, which brings back the ashen look;
2. even clamped, their outline, shadow and crease pixels (darker copies of the skin with the same or more saturation)
   push the colour rule over its 10% on the three troops measured, against 3.3-8.6% for the existing tones:

| Colour rule, % of the silhouette (limit 10) | Friar | Pelt Rager | Bulldog Sergeant |
|---|---:|---:|---:|
| `deep` (today) | 5.7 | 7.8 | 6.0 |
| umber / mahogany / ebony, clamped (today) | 13.1 / 11.0 / 13.2 | 15.3 / 14.1 / 16.3 | 12.0 / 12.1 / 13.3 |
| the same, unclamped | 26.1 / 26.4 / 26.6 | 27.9 / 27.9 / 28.1 | 30.4 / 30.7 / 30.6 |
| the same, unclamped, with the exemption below | 1.4 / 1.4 / 1.6 | 0.5 / 1.2 / 0.9 | 1.3 / 2.1 / 2.3 |

**Asked.** One exemption, the same in both places, for dark warm browns: a colour whose HSV value is under 0.50, hue is
5-40 degrees and saturation is at most 0.75 is outside the colour rule.

- `sheet._rule_pct`: `bad &= ~((mx < 0.50) & (hue >= 5) & (hue <= 40) & (sat <= 0.75))`;
- `look._clamp_sat`: return the colour unchanged when it is in that range.

No team colour falls inside it: the team orange #F28A1E is saturation 0.88 at value 0.95, its shadow band and the
team-dark variant keep saturation 0.88, and the team layer is not counted anyway; the blue is outside those hues. What
it lets through is dark skin, leather, wood and hair, none of which reads as a team colour. It only loosens the rule:
the existing tones drop to 0.3-1.2% on the same troops (their dark outline pixels stop counting), so nothing that
passes today fails.

DESIGN A11's colour rule sentence would gain: "dark warm browns (value under 0.5, hue 5-40 degrees, saturation up to
0.75: deep skin, leather, wood, hair) are outside it."

**Evidence.** `S/faces/boards/tones.png` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`): the full complexion ramp on
the Friar, the Pelt Rager and the Bulldog Sergeant at card size, the three deep warm tones once as today's look pass
renders them and once with the exemption, each with its colour rule both ways; the measurements in
`S/faces/tones/*/ramp.json`, the renders by `S/faces/tools/tone_ramp.py`.
