# Request (Track POLISH, queue item 55 T-U3): the last violet-indigo surfaces onto the slate

**From:** Track POLISH (WP9 UI theme). **To:** the owners of the files below (WP9 UI screens, WP11 app shell).
**Date:** 2026-12-15.

POLISH moved the Collection, Customize, the War Council and the capsule stage onto the game's slate surfaces and
gave Epic its own amethyst (`--ui-epic: #b066d9`). Violet should now appear only where it means something: the
Epic rarity, the Cosmic age, Aether/dust (the currency's own colour), the Aeon capsule tier and the Friend mode. The
surfaces below are violet-indigo without such a meaning; they are the "second palette" tell of
`docs/research/ai-tells.md` Part 8 and `docs/design-history/item55-ai-tells-audit.md` T-U3. They are outside POLISH's
paths, so this asks their owners to move them.

## The mapping POLISH used (keep it the same everywhere)

| Violet | Slate |
|---|---|
| `rgba(58, 53, 111, a)` (#3a356f) | `rgba(49, 58, 75, a)` |
| `rgba(43, 39, 84, a)` (#2b2754) | `rgba(37, 44, 57, a)` (#252c39, `--ui-surface-2`) |
| `rgba(31, 27, 62, a)` (#1f1b3e) | `rgba(26, 31, 41, a)` |
| `rgba(27, 19, 48, a)` | `rgba(10, 13, 18, a)` |
| `rgba(20, 16, 44, a)` | `rgba(14, 17, 23, a)` |
| `rgba(10, 8, 26, a)`, `rgba(8, 5, 20, a)` | `rgba(6, 8, 12, a)` (the `--ui-scrim` ink) |
| `#3a356f` | `#313a4b` |
| `#2b2440`, `#2a1f3f` (screen bodies) | `var(--ui-bg)` (#0f1218) or `#1a1f29` |
| `#221e44`, `#120f26`, `#0d0b1c` | `#1a1f29`, `#0f1218`, `#0b0e13` |
| `#4b4870` | `#434c5d` |
| `#e4e0f5`, `#d9d4ff` (lavender text) | `#e6e1d6`, `#dcd6ca` (warm light text) |
| `#b7b2d8` / `#6f69a0` (the Draw result) | `#c3c9d4` / `#5f6a7e` |

## Where (rendered literals; `var(--ui-*, #violet)` fallbacks never render and can stay)

- `src/ui/screens/trophyRoad/trophyRoad.css`: 10 `.ui-screen--trophyRoad .ui-screen__body` (#2b2440), 85
  `.road-node__card` (58,53,111 / 31,27,62), 232 `.road-rw--scene .road-rw__art` (#3a3150).
- `src/ui/screens/vs/vs.css`: 8 `.vs` (#0d0b1c), 221 `.vs__level`, 384 `.vs__strip` (#221e44, #120f26). The strip
  under the VS card is the most visible one: every Ranked match shows it.
- `src/ui/screens/profile/profile.css`: 85-86 `.prof-stat`, 164 `.prof-match`, 187 `.prof-match--draw
  .prof-match__result`, 269 `.prof-chipbtn` (#3a356f).
- `src/ui/screens/conquest/conquest.css`: 6 `.ui-screen--conquest .ui-screen__body` (#2a1f3f, #16122e), 94 `.cq-gen`,
  244 `.cq-star`.
- `src/ui/screens/home/home.css` (imported by Home, Progress and War Path; Progress shows `.home-road` as its
  "Next reward" row): 9 `.home`, 70-71 vignette, 99 `.home-profile`, 176 `.home-col .ui-panel`, 278, 308, 356
  `.home-road`, 419, 501, 510, 563, 646-667, 709, 760, 765, 796, 808.
- `src/ui/screens/capsules/capsules.css`: 66-82 and 187, the drum and tile shadows `rgba(8, 5, 20, a)` (the Aeon
  drum's own violet glow at 82 stays).
- `src/app/screens/replay/replay.css`: 136 `.ab-replay-bar`, 195 `.ab-rbtn--close` (#4a3f7c, #362f63), 243
  `.ab-replay-end`.
- `src/app/ui/app.css`: 135 `.ab-chip--soft` (#3a356f), 279 `.ab-pause-hint` (#d9d4ff), 492 `.ab-reward` (#2a2352),
  746-754 `.ab-rotate` and `.ab-rotate-phone`; and the tester dialog's emblem and badge at 1207-1229 (#7a5cf0, a
  Tailwind-like violet-500) if testers see it in the first minute.

## Keep (violet that means something)

`src/ui/components/collect.css` `.ui-collect--dust` (Aether), `src/ui/screens/home/lobby.css` the Friend mode
(`.hub-plate__glyph.is-friend`, `.hub-switch__tag[data-mode='friend']`, `.room__codeBox`), the Aeon drum glow, Cosmic
age art in `src/visuals/**`, and every Epic rarity use (now `#b066d9` / text `#d08ce0`).

## Check

Before/after screenshots at 844 x 390 and 1280 x 720 of Trophy Road, a Ranked VS, Profile, Conquest and a replay's
end card. Contrast of text on the new surfaces stays at or above 4.5:1 (the slate surfaces are darker than the violet
ones, so it only rises).
