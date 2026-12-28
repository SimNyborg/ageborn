Den første kamp viser nu kun det, du skal bruge: kort, Evolve, pause, fart og (som i dag) stillingen. Emote-knap, kameraknapper, Council og guld-knappen er væk i kamp 1; de kommer gradvist i kamp 2 og 3.
Guldet er kun et tal, ikke en knap. "Scouted"-chippen er væk: du trykker på modstanderens HP-felt for at se deres kort. I live-kampe er fartknappen og mute-knappen flyttet ind i menuen og emote-hjulet, og en lille "1.5x" ved uret viser den aftalte fart.
Pausekortet er det samme overalt: Fortsæt, Indstillinger og én vej ud (Forlad kamp i træningskampene, Retreat ellers). Restart og Quit er væk.

# Item 61 P1: first battle, HUD and Pause (findings 2, 5, 12; HUD words; HUD targets)

## Review round 1: answers

| Item | What I did |
|---|---|
| FIX 1 Leave confirmation clipped | The confirmation is now the Pause card's sibling, not its child (the card clips and animates), so where no portal host lifts it out (the app's own battle screen) it fills the pause layer with its scrim; while it asks, that layer rises over the battle HUD (`z-index` 60 via `:has(> .ui-modal)`), so the HUD's own pause and speed buttons cannot be tapped past it. The meta Pause portals as before. `onboarding.spec.ts` now checks that the sentence is inside the viewport, that nothing covers it at three points, and that neither the card's Resume nor the HUD's pause button shows through. Shots checked at 844x390 and 1280x720. |
| FIX 2 bubble over Settings | `BattleScreen` does not render `TutorialBubble` while `covered`. Settings over the onboarding Pause shows no bubble, ring or hand (shot checked); closing it brings the bubble back. |
| FIX 3 foe name and bars shorter | The foe panel grows by the badge's width (26 px, `.hud-foe.has-seen`) into the room the Scouted chip left; the name row runs over the badge's column and only the bars stop short of it, so the bars are as long as on the base and the name is longer. "Captain Kettle" and "Thunderbolt7" fit untruncated at 667x375 (and 844x390, 844x340); the top band does not overflow at any of them. `simple-hud.spec.ts` checks that the name is not cut. |
| FIX 4 foe block over Follow the fight | The foe block keeps the band's 44 px (0-44); on phones the camera buttons' 44 px hit boxes now start at the band's foot (y 44, 8 px lower), with their faces 2 px lower than before (the contents moved back up). Probes 1-9 px below the follow button's top all land on it at 844x390, 844x340 and 667x375; `simple-hud.spec.ts` checks that and the foe block's 44 px. |
| Nit 5 | The six dead `app.*` keys are deleted from `tutorial.en.json` (`app.paused`, `pauseScout`, `resume`, `retreat`, `quit`, `restart`; `replay.restart` is in use and stays). Dead `.ab-pause*` rules in `src/app/ui/app.css` (not mine): lines 238-310 (`.ab-pause`, `.ab-pause-card`, its `h2`, `.ab-pause-hint` and their phone overrides) and the `.ab-pause`/`.ab-pause-card` entries in the reduce-motion lists at 781-782 and 791. |
| Nit 6 | The constant's comment and this report say that `STANCE_FROM_MATCH = 2` needs the seven test updates (listed in the comment) and the `tutorial.m2.stance` voice line. The `m2.stance` beat now frames the whole stance control (target `stance`) instead of the already-chosen Charge. I did not point it at Hold alone: the scripts carry an MVP fix (2026-10-01) "never the middle Hold button", and the line names both choices. The stall guard still points at Charge. |
| Nit 9 | simple-hud's match 1 cap is `3 + stance + power`, with the power counted only when it is on screen: 6 before the power. |
| Question 2 | Counted as answered: 11 in match 2, 13 offline from match 3. |
| Gates (round 2) | Merged `main-ipy06f` at 39e9374e, then at 7aea4fe1 before the push (no overlap with P1's files; typecheck, lint, the unit tests and simple-hud, onboarding and boot green again). typecheck and lint clean; whole vitest suite 11,948 passed, 2 failed (the narration line, waiting on `voice-i61`); e2e onboarding, simple-hud, hud, live, overlap, boot, flows, darkMode, ui-budget, modes and gallery: 472 passed, 1 skipped, none failed (the Army overlap is green after the merge). |

Branch `item61-p1`, from `main-ipy06f` at 3a0c5bf, merged with `main-ipy06f` at 12db34f (P5) before building and at
4acc4b5 (P2, P3b, P6) before the push; the e2e run after that merge: 460 passed, the one known Army failure, 1 skipped.

## What I built

- **HUD stages** (`HUD_STAGES`, `hudStage(n)` in `src/tutorial/scripts.ts`; the HUD's `stage` prop from `BattleScreen`;
  no prop means the full HUD, so replays and the gallery are unchanged): match 1 has no emote button, no minimap base and
  follow buttons (the strip stays, their places are held), no Council (already so: no research in match 1), no
  "Enemy cards seen" and no unseen foe power ring. Match 2 adds the camera buttons (and its Council, as before). Match 3
  on adds the emote button, the foe block's "Enemy cards seen" and the unseen foe rings.
- **Stance (owner decision)** behind `STANCE_FROM_MATCH` (`src/tutorial/scripts.ts`), shipped at **1** = today. At 2:
  match 1's stance slot stays empty and its two stance beats go; match 2 teaches it at 0:30 (`m2.stance`, then
  `m2.charge` if the player stalls). Both values are unit-tested (`stage.test.tsx`).
- **Gold** is a readout ("{n} gold"), not a button; `goldIntent` is gone; the match 1 padlock slot is gone.
- **Enemy cards seen:** the Scouted chip is gone; the foe's bars are the button (eye + count, aria "Enemy cards seen (n)",
  44 px tall on phones), opening the same drop-down with their cards and research. The foe fort ring stays by the block.
- **Live:** no speed button; the menu is Ask for speed (current speed, or "2x?"), Settings, Retreat; a gold speed tag by
  the clock when not 1x; the mute is only in the emote wheel.
- **Emote wheel:** faces in one row, at most 4 lines (equipped quotes first, at most half while a live match's quick
  chat can fill the rest, so "Nice" stays a tap away), Mute; all 44 px tall; at most 11. The wheel now opens during the
  emote cooldown (the faces and lines wait, dimmed), because Mute lives only there and must be reachable right after
  you sent something.
- **Gold** takes its own taps (a tap on the number no longer falls through to the lane).
- **Clock:** the next-phase line only in its last 30 s, and not while the Siege call shows.
- **Council:** class tabs 44 px wide; the discount reads "Research costs 15% less while behind"; it clipped in the
  phone's 118 px head, so on phones the tag says "−15%" and the sentence takes the hint line (as the plan allows).
- **Pause:** one `PauseCard` in `PauseScreen` and `BattleScreen`: title, battle time, "Enemy cards seen" from match 3,
  Resume (primary), Settings, and one leave: Leave battle (training, "It won't count. You'll play it again next
  time.", `controller.quit()`) or Retreat ("Counts as a loss. No rewards."). The leaderboard `running` variant is
  kept. Settings from the app's own pause opens over the battle through `AppRoot`.
- **Strings:** as the plan lists (`hud.goldText`, `hud.foeSeen`, `hud.speedTag`, `ui.pause.leaveTraining`,
  `ui.pause.leaveTrainingBody`, `tutorial.m2.stance`, the changed `ui.pause.scouted`, `ui.pause.scoutedNone`,
  `hud.council.discount`, `tutorial.m2.treasury`), plus `hud.council.discountTag` "−{pct}%" for the phone tag.
  Deleted from `hud.en.json`: `scouted`, `scoutedShort`, `lockedSlot`, `live.mute`, `live.tempoLabel`, `goldLabel`.

## Targets

Counted with `tests/e2e/controls.ts` (chrome: buttons and other hit targets; a control under the card or sheet is not
counted). Baseline from `docs/design-history/item61/baseline.jsonl`; mine from my captures of the build at the commit
below (phone 844x390; desktop 1280x720 gives the same numbers unless noted).

| Target | Plan | Baseline | Mine |
|---|---|---|---|
| Match 1 at `STANCE_FROM_MATCH = 1` (shipped) | 6, 7 with the power | 10 | **6** (Pause, Speed, Evolve, 3 stance); 7 once the power comes |
| Match 1 at `STANCE_FROM_MATCH = 2` | 3, 4 with the power | 10 | **3** (Pause, Speed, Evolve); 4 with the power |
| Match 2 | 10 | 13 | **11**: the plan's 10 plus the clock, which stays a button (a tap opens the schedule; the plan keeps it) |
| Ranked live | 14 → 12 | 14 | **12** |
| Offline match 3 on (Quick Battle) | baseline −2 | 14 | **13** (−1: the gold went; the foe block replaces the Scouted chip one for one, the same counting that gives ranked 12) |
| Emote wheel | ≤11 options, none under 44 px | 16 options, 16 under 44 px | **11** (6 faces, 4 lines, Mute), 0 under 44 px; also checked at 800x360 and 667x375 |
| Live menu | 3 | 3 (Mute, Settings, Retreat) | **3** (Ask for speed, Settings, Retreat) |
| Every Pause card | 3 | 3 (training) to 4 (Skirmish) | **3** in every state (Resume, Settings, one leave) |
| Council class tabs | ≥44 px wide | 40 px | **44 px**, no target under 44 |

## Decisions

See `docs/decisions.md`, "Item 61 P1". In short:

1. `STANCE_FROM_MATCH` (owner decision) ships at 1. At 2, `m2.stance` fires at 0:30 by time: the director has no
   "after the first age-up or at a time" trigger and is not P1's file.
2. The foe power ring in matches 1-2 shows once their power is cast (its card known), so there is never a "?".
3. The foe fort ring sits beside the foe block, not inside the button: it has its own press (its tip).
4. The emote wheel caps its lines at `11 - 1 - faces` (at least 2), so a full wheel of 8 faces keeps 2 lines.
5. The training leave reuses `services.quitSkirmish` (its only caller now); rename requested.
6. The clock stays a button (the plan keeps "a tap on the clock opens the schedule"), so match 2 counts 11, not 10.
7. The foe block counts as a control (as the plan's ranked target counts it), so an offline match 3 on drops by 1
   (the gold), not 2.

## Requests

- `docs/requests/i61-p1-quitskirmish-rename.md`: rename `services.quitSkirmish` to `leaveTraining`.
- `docs/requests/i61-p1-voice-lines.md`: render `tutorial.m2.treasury` again (its text changed);
  `src/app/test/narration.test.ts` fails on exactly that line until then (two cases). At `STANCE_FROM_MATCH = 2` also
  `tutorial.m2.stance`.
- `ui-budget.spec.ts` rows: none needed (it passes as it is; its only Pause row, `pause-late`, still holds).
- Unused `ui.en.json` keys (left for the orchestrator, listed in `strings.test.ts`'s retired set as P3a/P4/P5 did):
  `ui.pause.quitSkirmish`, `ui.pause.quitBody`. The dead `app.*` keys in my own `tutorial.en.json` are deleted.
- `src/app/ui/app.css` (not mine): the `.ab-pause*` rules listed under nit 5 are dead and can go.

## DESIGN edits to make

I made none (DESIGN is not mine). These lines now say what the game no longer does:

- A2.6 / line 914 ("Scouted list ... opens from a chip in the top bar and in the pause menu"): it opens from the foe's
  bar block ("Enemy cards seen") from match 3, and in Pause from match 3.
- A9 #6 table row 6 ("Pause | Resume, Scouted list, Settings, Retreat ..., Quit Skirmish"): Resume, Settings, one
  leave (Leave battle in the training matches, Retreat elsewhere); "Enemy cards seen" from match 3; no Quit Skirmish.
- A9.2 lines 2051-2052 (the "Scouted (n)" chip and "Tapping the Scouted chip"): the foe block is the button; and in a
  live match "pause and speed (the menu and the tempo proposal)" becomes the menu, whose first row asks for a speed.
- A16.14.7 ("the Scouted chip carries a small fort glyph with its recharge ring"): the ring sits on the foe block's
  corner, beside the button.
- U8 / 2.6 (progressive HUD): add the camera buttons (match 2), the emote button, "Enemy cards seen" and unseen foe
  rings (match 3); gold is a readout. ui-plan 4.7 has the table (updated here).

## Measurements

- **Frame time** (Quick Battle at 844x390, 240 animation frames after 6 s, 3 runs each, twice, alternating builds):
  before (main-ipy06f at 3a0c5bf) mean 20.4 ms, p50 16.7, p95 33.4; after mean 20.6 ms, p50 16.7, p95 33.4. Same
  within noise. The HUD adds no per-frame work: the stage is a constant per match, `nextPhaseShown` is one compare in
  the clock's existing render, and the speed tag renders only when the speed changes.
- **Touch** (ranked match, `hasTouch`, 20 s and a fast-forward): no tip opened unasked; the foe block's drop-down
  opened on tap.
- **Council discount at 844:** the sentence clipped by 34 px in the phone head (118 px), so phones show "−15%" in the
  tag and the sentence on the hint line; desktop shows the sentence in the tag (shots checked at both).
- **Tests:** typecheck and lint clean. Whole vitest suite: 11,907 passed, 2 failed (both in
  `src/app/test/narration.test.ts`, the stale voice line above). e2e against my preview: hud, overlap, ui-budget,
  darkMode, boot, live, onboarding, flows, modes, gallery and the new simple-hud: all pass except
  `overlap.spec.ts` "army 1280x720" (the Army age stepper's "Bronze Age" cut by 2 px). That one fails the same way on a
  clean build of `main-ipy06f` at 12db34f (checked), so it came with P4, not P1.

## Committed shots

Under `docs/design-history/item61/p1/` (844x390, 128-colour PNG):
`match1_phone.png`, `match1-stance-from-2_phone.png` (a temporary build at 2, not committed), `match1-pause-leave_phone.png`,
`match2_phone.png`, `match3-enemy-cards-seen_phone.png`, `match3-pause_phone.png`, `live-emote-wheel_phone.png`,
`live-menu_phone.png`, `live-speed-tag_phone.png`. I looked at every P1 state at 844x390 and 1280x720 (match 1 start,
mid, Pause, Settings over Pause and back, Leave battle; match 2; match 3 HUD, foe drop-down, wheel, Council, Pause,
Retreat confirm; ranked HUD, wheel, menu, the speeds, waiting, 1.5x tag, Council).

## Not done

- The voice line `tutorial.m2.treasury` is rendered by another builder on `voice-i61` (orchestrator, round 1); until
  that merges the narration test is red on this branch.
- Nit 7 (Esc and browser back in the app's own battle) is a follow-up, as the orchestrator decided.
- The app's own Pause (the `?quick=` dev route and the onboarding battles) shows no "Enemy cards seen", as before; the
  meta Pause screen, which real matches use, shows it from match 3.
- `services.quitSkirmish` keeps its old name (request filed).

## Questions

1. **Owner:** the stance in match 1 (today) or from match 2? `STANCE_FROM_MATCH` in `src/tutorial/scripts.ts` stays
   at 1. At 2, match 1 has 3 controls (see `match1-stance-from-2_phone.png`); it then needs the seven test updates
   named in the constant's comment and one narrator line.

READY FOR REVIEW COMMIT_SHA
