PASS 304c3dd2 (head 35898761; push 3 56a48179 on main-ipy06f 86d38206)

# R6-LEFTOVERS review, round 4 (pushes 3 and 4)

Production build of 35898761 (`vite preview`, `/ageborn/`), Chromium. Nothing here blocks the next version. Two minor
points about the new turret hint follow. No sim rule, content hash or save version changed (`git diff --stat
86d38206..35898761` on `src/sim`, `src/content`, `src/save` is empty).

## Checks

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run build` | pass |
| vitest `src/tutorial src/app/test src/audio src/ui/screens/collection tests/integrity` | 109 files passed, 1 skipped (1,121 tests) |
| e2e Chromium `escape-council`, `album-place`, `album` | 10 of 10 passed |
| 1. Escape, match 2 in real time (844x390, 1280x720) | Council open: Escape closes it and the battle keeps running; the next Escape pauses; the next resumes. Same at both sizes |
| 1. Escape in a Ranked battle (1280x720) | three Escapes, the battle keeps running and no Pause card shows |
| 2. Album, 844x390, scrolled, card opened, Back | the same card at the same height (Δy 0) and the Cards tab selected: plain; with the Missing filter (filter and the 416 tiles kept); with the phone turned to 390x844 and back while in the detail. A new visit (Home, then Progress > Feats > Cards again) starts at the top with no filter |
| 3. Turret hint, match 2 in real time, a spender, 200 s at 844x390 and 1280x720 | never shown (before this push it fired at about 2:05 in Stone) |
| 4. The 32 lines | all 32 keys in the manifest, every `.ogg` and `.m4a` on disk with the listed byte size; 3.02 s to 3.77 s; `altGain` -0.38 to -1.83 dB, no outlier. Played lines are fetched when they play (the narrator log shows the hint's `start` 0.1 s after its prompt, with no prefetch of the set) |
| 5. Stagger caption | the rule sits in `SignatureCaptions`, which carries nothing without signature content; live has none, so live is unchanged |

I did not drive these in a browser: the mount popover, emote wheel, card info in the HUD, fort aiming and the Hold flag
drag. The report covers them with unit tests and code reading, and the deferred check (`setTimeout(0)`, then
`defaultPrevented`) makes them all win regardless of listener order. Also not driven: an upgrade inside the detail
(upgrades are off in live), and Army or a capsule as the way into the album.

## The turret hint for a new player (question 3)

A new player owns the Commons and each age's Anti-heavy Rare, and capsules 1-5 add Drum Shaman, Standard Bearer,
Friar, Onager, Log Roller, Field Surgeon, one random Epic and the Mammoth Matriarch. Against their age's turrets
(shortest reach: Stone 220, Bronze 230, Medieval 130, Gunpowder 220), the only starter troops that can ever qualify are
the Longbowman (230) and Crossbowman (220) against the Pitch Cauldron (130), and the Fusilier (240) against the Grapeshot
Gun (220). The Pebbler (200) and Javelineer (210) never do. So in matches 2-5 the hint shows only if the AI happens to
build one of those two short turrets in Medieval or Gunpowder; in Stone and Bronze it cannot show at all. When it does
show, the starter plan puts the Longbowman and Fusilier in slot 2, so the named card and the arrow are right, unless
the player has placed a support in front of it (finding 1).

The most useful true advice for a new player whose melee dies under a turret is not a card but a way to attack: a turret
picks off a trickle one at a time, and the game already teaches Hold ("Hold: gather at the line, then push."). A line
such as "Their turret shreds melee. Hold, then push together." pointing at Hold is true in every age and for every tray
(copy guide decides the words). It could be the fallback when no outranging card is in the tray.

## Findings

1. **Minor. Supports count as ranged troops, so the hint can say "Send Friar".** What: the filter is `tags.includes
   ('ranged')` plus reach. Friar, Herald and Alchemist are supports (11-16 damage a hit, reach 150-170), yet they
   outrange the Pitch Cauldron (130) and have lines ("Send Friar.", "Send Herald.", "Send Alchemist."). A player with a
   Friar before the Longbowman in the tray would be told to send a healer at a turret. Where: `src/tutorial/hints.ts`
   (`turretShredsMelee`, the `trayRoleSlot` predicate) and `tools/audio/voice/list-lines.ts`
   (`turretOutrangerNames`). Fix: require `group !== 'support'` in both (or `group === 'ranged' || group === 'siege'`),
   prefer the longest reach over the first slot, drop the three support lines, and add a test with a Friar in slot 1
   and a Longbowman in slot 2 against a Pitch Cauldron.

2. **Minor. The hint is now almost never seen by the players it is for.** See the section above. Not a bug: the advice
   is true when it shows. But the hint is meant for matches 2-5, and there it can appear only against two short
   turrets. Fix: either accept it (and say so in the design notes), or add the Hold fallback above when no outranging
   troop is in the tray.

3. **Nit. Six of the 32 lines name cards that are not in the live game** (Night Light, Dish Crawler, Tank Popper, Sky
   Hermit, Lens Ranger, Sunball Thrower: drop cards). They cost bytes on disk only, since lines load when they play. Fine
   if the drops are meant to use them; otherwise filter `turretOutrangerNames` to the live content.

4. **Pronunciation to listen for** (a British Kokoro voice): Atlatl Thrower (AT-lat-ul), Coehorn Crew (COE-horn), Ghillie
   Sniper (GILL-ee, hard G), Cretan Archer (CREE-tan), Fusilier (fyoo-zi-LEER) and Mangonel (MANG-guh-nel). Dreadnought,
   Yeoman and Carbineer are usually fine. Add a `respell` for any that come out wrong when the owner listens.
