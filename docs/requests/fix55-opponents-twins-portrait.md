# FIX55-OPPONENTS → HUD: the Twins' foe portrait shows who is in charge

**From:** FIX55-OPPONENTS (item 55 P5, design-4; `docs/design-history/item55-audit-2.md` section 5.5, audit D2-04).
**To:** the HUD owner (`src/ui/hud/EmoteWheel.tsx`).
**Status:** built behind the framing switch, off (BATTLE-FRAME, 2027-01-01). A description; the HUD owner builds it and checks it with screenshots.

## What is built already

Ada & Ivo play a weight set per age and swap it at every evolve (branch `fix55-opponents`, push 3): Ada in Stone,
Medieval, Industrial and the Future builds and holds; Ivo in Bronze, Gunpowder, Modern and Cosmic pushes. The sets
are data (`generals.list.twins.ageWeights` in compiled content, `src/content/generals.ts`), read by the AI in
`readGeneral` (`src/ai/personalities.ts`) and swapped by `UtilityController` (`src/ai/controller.ts`). What is missing
is the face: today the HUD shows one Twins head whoever is in charge.

For the record, the measured effect of the swap:

- **Gate rows** (`docs/reports/fix55-opponents/warpath.ts`, 80 seeds a level, the Twins' plan from push 3; player win %; the strong swap was Ada 35/85/60/55/75/50/80, Ivo 85/25/40/60/30/50/10 in the order aggr, turret, economy, greed, patience, legendary, hold, and the built one is Ada 45/75/55/60/70/50/65, Ivo 75/35/45/60/45/50/25):

  | Level (window) | live | push 3 plan | + strong swap | + mild swap (built) |
  |---|---|---|---|---|
  | Gunpowder L5 (Bronze-Gunpowder) | 36.2 | 35.0 | 35.0 | 38.8 |
  | Gunpowder L8 (Medieval-Gunpowder) | 46.2 | 34.4 | 27.5 | 35.0 |
  | Industrial L10, boss (Bronze-Industrial) | 40.0 | 43.1 | 43.8 | 40.6 |
  | Modern L1 (Modern) | 58.1 | 61.9 | 60.0 | 60.0 |
  | Modern L7 (Industrial-Modern) | 57.5 | 43.8 | 61.9 | 42.5 |
  | Future L2 (Modern-Future) | 55.0 | 45.6 | 37.5 | 49.4 |
  | Future L7 (Modern-Future) | 54.4 | 56.2 | 53.1 | 57.5 |
  | Cosmic L3 (Future-Cosmic) | 42.5 | 45.6 | 66.9 | 36.9 |
  | Cosmic L8 (Future-Cosmic) | 58.1 | 55.6 | 76.2 | 54.4 |
  | All nine | 49.8 | 46.8 | 51.3 | 46.1 |

  A level's 95% interval is about ±11 points at 80 seeds. Modern L7 and Gunpowder L8 are the two to watch.
- **What the player learns:** strike in an Ada age before her turrets are up; hold through an Ivo age. The VS line and
  epithet that say so are P4's (ui-14).

## The foe portrait shows who is in charge (view only)

The HUD draws the opponent's head in `foeSpeaker` (`src/ui/hud/EmoteWheel.tsx`, the emote and quote bubble's speaker):
`generalLook(general, …)` for the AI General. For `general === 'twins'`, use the look of the twin in charge of the
foe's current age: Ada's in Stone, Medieval, Industrial and Future, Ivo's in Bronze, Gunpowder, Modern and Cosmic.
`TwinsPortrait` in `src/ui/components/Avatar.tsx` already draws the two looks (`generalLook('twins', 1)` and
`generalLook('twins_b', 2)`); check which one is Ada before wiring it. The age is the foe's age index (the observation's
`foe.ageIndex`; add it to the HUD model if it does not carry it yet), read against `ageIds(config)` in
`src/ui/hud/model.ts`; read the same per-age table the content carries (`generals.list.twins.ageWeights`
keys), or a small `ADA_AGES` list next to the look, so the face and the behaviour cannot drift apart. Swap the head
with the HUD's usual easing (a short cross-fade at the evolve), never a hard cut; check it on phone landscape (844x390)
and desktop (1280x720).
