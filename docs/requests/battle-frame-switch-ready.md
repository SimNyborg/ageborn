# Request (BATTLE-FRAME): an owner-preview link for the new battle framing

**From:** BATTLE-FRAME (item 38). **To:** SWITCH-READY. **Status:** open.

Please list the new framing among the owner-preview links: `https://simnyborg.github.io/ageborn/?dev=1&frame=2`, once this
branch is merged and deployed. Start any battle; `&frame=1` or no `frame` shows today's framing. The link works in the
production build (the e2e suite drives it there).

The flip is two lines, because lint keeps `src/ui` from importing `src/render`: `FRAME_V2_LIVE` in
`src/render/frameSwitch.ts` and in `src/ui/hud/frameSwitch.ts`. `src/render/test/framing.test.ts` fails if only one is flipped.
