# Request (BATTLE-FRAME): an owner-preview link for the new battle framing

**From:** BATTLE-FRAME (item 38). **To:** SWITCH-READY. **Status:** closed 2027-01-02: the owner said yes, both switches are on, no preview link is needed.

The phone part is live (push 3), so the preview is about desktops alone. Please list
`https://simnyborg.github.io/ageborn/?dev=1&frame=2` among the owner-preview links, once this branch is merged and
deployed. Start any battle; `&frame=1` shows the framing before item 38 on every screen, and no `frame` what players get. The link works in the
production build (the e2e suite drives it there).

The desktop flip is two lines, because lint keeps `src/ui` from importing `src/render`: `FRAME_V2_DESKTOP_LIVE` in
`src/render/frameSwitch.ts` and in `src/ui/hud/frameSwitch.ts`. `src/render/test/framing.test.ts` fails if only one is flipped.
