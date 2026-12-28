# Request: three HUD touches for drop 2's Tunnel and Square tells (DROP2-FIX to the HUD owner)

**From:** DROP2-FIX (`drop2-fix`), answering `docs/signatures/reports/drop2-review-art.md` S2-3 (b, c) and S3-2.
**To:** the HUD owner (`src/ui/hud/**`), through the orchestrator. **Status:** proposed, not applied. Nothing here
is needed for the drop-2 fix round to stand: the render side of both findings is done on `drop2-fix`.

## 1. Fade the fort-mount button while a Tunnel warning runs at your gate (S2-3 b)

The crack ring is now drawn 48 lu in front of your base (towards the lane), 60-80 lu across, with a beating dust rim,
a timer ring that closes over the 1.5 s warning and clods that rise above the ground line, so it no longer sits under
the base. In the after frames (844 x 390 and 1280 x 720) the fort button (`FortButton.tsx`, `.hud-fort-*`) no longer covers the
ring or the Sapper, but it is the brightest thing next to them and pulls the eye during the 1.5 s that matter.

Proposal: while a Tunnel warning for the player's gate is live, give the fort button `opacity: 0.4` with a 120 ms
ease and restore it with a 200 ms ease when the Sapper is up. The signal already exists: the sim's `tunnel` event with `phase: 'surfacing'` on an enemy unit, which the mapper
turns into `sig.tunnel.surface.threat` (`eventMapper.ts`, `sigTunnel`) and the caption director already teaches from. Taps stay live while faded.

## 2. A small arrow on the minimap edge at your gate during the warning (S2-3 c)

The camera is often elsewhere when the warning starts. Proposal: in `Minimap.tsx`, a 10 px chevron in the enemy's
team colour at the player's end, pulsing once per 500 ms for the 1.5 s warning, gone when the Sapper surfaces. Reduce
motion: no pulse, shown steady.

## 3. Fade the Hold flag's drag pill while a formation shows under it (S3-2)

The player's Hold flag and its white "< >" pill (`HoldFlag.tsx`, `.hud-flag-grip`) draw over the Fusiliers' legs
when they form a Square at the flag, which is how a Square is usually made, so the formation glyph is hidden.

Proposal: the render overlay can answer "is a formation glyph drawn within N lu of x on this side" from the formation state the
mapper already tracks for the glyphs. The app passes that to the HUD as one boolean on `HudCtx`, polled at the
HUD's normal rate, and the pill fades to 50% (120 ms ease) while it is true. Dragging always shows the pill at full
opacity. If the HUD owner prefers, a fixed rule works too: fade the pill whenever Hold is set and a line card of the
player's is within 40 lu of the flag.

Until one of these lands, record shot 2 of `video-2.md` with the Hold point 40-60 lu behind the line, as the review
suggests.
