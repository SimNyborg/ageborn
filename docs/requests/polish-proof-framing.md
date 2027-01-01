# Request (POLISH job 12): the scene proofs frame under the live HUD

**Status:** done (BATTLE-FRAME, 2027-01-01); `--frame 2` adds the new framing.

**From:** Track POLISH. **To:** the owner of `tools/art/scene/real.mjs` (item 56's proof set), for the round after R3.

`real.mjs` frames each scene through the capture page with the battle HUD's insets, so a proof shows what a player sees.
Two of its numbers no longer match the live game (measured on eded276 with POLISH's `j12/measure.mjs`):

| | real.mjs | the live battle |
|---|---|---|
| phone 844 x 390 | `insets: '69,88'` (ground 0.744) | top 69, tray 94: `69,94`, ground 284 px (0.728), scale 0.8958 px/lu |
| desktop 1280 x 720 | `insets: null` (top bar 86.4 px) | top 96, tray 128: `96,128`; scale and ground unchanged |

Since POLISH job 12 the HUD also reports the war bar's drawn bottom, which the backdrop's far and mid strips fit under
(`HudInsets.bar`; the capture page takes it as a third number). Proposed:

```js
p844: { ..., ground: 0.728, insets: '69,94,75', ... },
desk: { ..., insets: '96,128,102', ... },
```

Why a request and not a change: a proof's before and after run each tree's own `real.mjs`, so changing it while a round
is open would shift every before against its after. Change it between rounds, or in the freeze and the worker trees
together. Until then, a phone proof shows the far strip about 2% larger and the ground 4.5 px lower than the game does,
and a desktop proof fits the strips 15 px higher than the game.
