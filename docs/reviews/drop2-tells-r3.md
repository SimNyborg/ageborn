FIX 2093e1fe (head 67077963)

# Review: DROP2-TELLS round 3

`sigfx` real-sim scenes on the branch (`tools/art/serveTree.mjs`, no edits): `r.mantlet` at 844x390 and 1280x720,
default, Lite and Reduce motion; `r.driller` at 844x390. Chromium with SwiftShader, DPR 2. Behind the drop 2 switch.

## Blind look

When the wall forms, a newcomer sees a pale grey-white panel with a cog and a row of small dark squares appear on the
front Mantlet's shield. It stands taller than the shield, and the squares look like buttons. In motion it reads as a
sign or a control panel bolted on, not as a second steel plate: it is the brightest thing in the squad, much paler
than the dark team-blue shield under it. When the wall breaks, the panel goes with a short clank at the seam. That
part reads well, because the panel is so visible. It stays on the shield through the fight. It stands beside the
enemy's head and HP bar when they close in, but never over a face or body
(`drop2-tells-r3/shieldwall-plate-844-game-scale.webp`, `drop2-tells-r3/shieldwall-plate-zoom-844.webp`).

## Finding

1. **Small fix, colour only: draw the plate in the Mantlet's own steel and ink.** Measured at 844x390: the plate's face
   renders about rgb(194,197,199), while the real shield beside it is about rgb(63,93,142) and its lit upper rim about
   rgb(121,141,170). Fix in `src/visuals/effects/signatureRecipes.ts`:
   - Tint the face sprite `fx.sig.p.mantletPlate` like its body, `mixRgb(team, 0x2a2e34, 0.35)`, so it lands near the
     shield's own value.
   - Keep the outline in the sheet's ink, not a light edge.
   - Let no highlight on it go brighter than the shield's lit rim (about rgb(121,141,170)).
   - Draw the row of small squares as the shield's own dark vent slits in that same ink, so they stop reading as
     buttons.

   No new idea is needed. With that, the plate reads as a second steel plate locked over the first, and the form and
   break keep working. If after the tint it still does not read as steel at game scale, the ruling applies: the wall
   keeps only its glyph and the glance sparks.

## Checks

- **Focus pip (round 2):** pass. It sits 8 lu or more under both HP bars at every step from 2 to 5 against the
  Riveter, and it stays readable over the target (`drop2-tells-r3/focus-pip-under-bars-844.webp`). The Tractor comes in
  only at the scene's end, so I did not see a full run against the tall target.
- **Live parity:** pass. The round 2 and 3 changes in `battleView.ts` run only for a `fx.focus_heat` action with
  `contact.tip`; every other fx action takes the old path.
- **Merge** with `origin/main-ipy06f` 86d38206 (which holds battle-frame): clean (`git merge-tree`, no conflict).
- **Gates:** `npm run typecheck` 0; `vitest run src/render tests/integrity`: 88 files, 1,462 passed, 1 skipped.
