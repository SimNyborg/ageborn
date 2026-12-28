## Item 61 P1 round 1 (ed12839f): FIX

Reviewer: REV-I61-p1 (cloud). Branch `item61-p1` at ed12839f against its merge-base with `main-ipy06f` (4acc4b59).
Both sides built once and served with `vite preview` (head 8471, base 8481); captures with the item 61 scripts
(`gallery.mjs` pause rows, `flow2.mjs`) plus my own Playwright runs at 844x390 (scale 2, touch), 667x375 and 1280x720.

### Summary

The package does what the plan asks on the HUD itself, and the counts are good: match 1 drops from 10 controls to 6,
ranked from 14 to 12, the emote wheel from 16 options (all under 44 px) to 11 (none under 44 px), every Pause holds
3 actions, and the live speed button, the gold tap, the Scouted chip, Restart and Quit Skirmish are gone. Nothing
in `src/sim`, `src/ai`, `src/content`, `src/core`, `src/meta`, `src/save` or `src/contracts` changed; the determinism
spec passes. Strings go through i18n and read well. The staging tests bite (mutations below).

It is not ready to merge, for three reasons a player sees: the "Leave battle" confirmation in the two training
matches (the very first matches a new player plays) is clipped and its sentence cannot be read; the tutorial bubble
and hand draw on top of the new Settings over that same Pause; and from match 3 on the foe's name and HP bar got
shorter because the eye badge was put inside the block instead of using the room the Scouted chip left (at 667 px
"Captain Kettle" becomes "Captain ..."). A fourth, smaller one: the foe block's hit area now covers the top 8 px of the
"Follow the fight" button on phones, so a tap there opens the wrong thing.

### Gates

| Gate | Result |
|---|---|
| `npm run typecheck` | green |
| `npm run lint` | green |
| `npx vitest run src/ui src/app tests/integrity src/tutorial` | 2109 passed, **2 failed**: `src/app/test/narration.test.ts`, the stale voice line `tutorial.m2.treasury` (the text changed as the plan asks; the render is not P1's file; request `i61-p1-voice-lines.md`). The orchestrator must render the line before this merges, or main goes red. |
| e2e (hud, live, onboarding, flows, tester, controls, ui-budget, overlap, darkMode, boot, simple-hud, determinism, modes, gallery; chromium, 1 worker) | 486 passed, 1 skipped, 1 failed: `overlap.spec.ts` "army 1280x720" (the Army age stepper, P4's screen, reported by the builder as failing on main-ipy06f too) |
| Mutations | `HUD_STAGES.emotesFromMatch` 3 → 1: 4 stage tests fail. `nextPhaseShown` without the 30 s rule: the model test fails. `pauseLeave` never "training": the interactions test fails. |

### Targets

Measured with `tests/e2e/controls.ts` on the head build (phone 844x390; desk 1280x720 gave the same numbers).

| Target | Plan | Baseline | Measured |
|---|---|---|---|
| Match 1, stance from match 1 (shipped) | 6 (7 with the power) | 10 | **6**: Pause, Speed, Evolve, 3 stance |
| Match 1, stance from match 2 | 3 (4 with the power) | 10 | **3** (dev build with the constant at 2) |
| Match 2 | 10 | 13 | **11**: the plan's 10 plus the clock (see finding 8: justified) |
| Ranked live | 12 | 14 | **12** |
| Offline match 3 on (Quick Battle) | baseline − 2 | 14 | **13** (see finding 8: justified) |
| Emote wheel | ≤ 11, none under 44 px | 16, all under 44 px | **11**, none under 44 px |
| Live menu | 3 | 3 | **3** (Ask for speed, Settings, Retreat) |
| Every Pause | 3 | 2 to 4 | **3** (training, early, Skirmish, ranked, War Path) |
| Council class tabs | ≥ 44 px wide | 40 px | 44 px |

### Findings

**FIX**

1. **The training "Leave battle" confirmation is clipped and unreadable.** Where: the app's own battle
   (`src/app/ui/BattleScreen.tsx`, matches 1 and 2 of every new player, and `?quick=`), `PauseCard`'s `Modal`. The
   modal renders inside the paused card's box: no scrim, the title cut at the card's top, the card's own Leave and
   Resume buttons showing through, and the sentence "It won't count. You'll play it again next time." hidden under the
   modal's footer (`elementFromPoint` on the text returns `ui-modal__foot` at 844x390 and 1280x720). In the meta Pause
   (`PauseScreen`, War Path) the same modal looks right, so the difference is the host: the meta screen host gives the
   modal its layer, the battle screen's `<section class="ui-screen pause">` does not. Image:
   `docs/reviews/item61-p1/FIX-onboarding-settings-and-leave_phone.png` (right half). Fix: render the confirmation
   where it gets its own full-screen layer in both hosts (move the `Modal` out of `.pause__panel` and, in
   `BattleScreen`, mount it at the battle root or through the same portal/overlay host the meta screens use), so it
   shows centred with its scrim and its body text. Add an e2e assertion in `onboarding.spec.ts` that the
   confirmation's body text is visible and not covered (the current test taps `quit-yes` and passes over the bug).

2. **The tutorial bubble, ring and hand draw over Settings.** Where: Settings opened from the onboarding Pause
   (`AppRoot`'s `OnboardingBattle`). In match 1 "Tap to send a Bonker" and its pointing hand sit on top of the Settings
   screen, the ring framing the Narrator switch. A first-time player is told to tap a switch. Fix: in `BattleScreen`
   do not render `TutorialBubble` while `p.covered` is true (the prop already exists and is passed by
   `OnboardingBattle`). Image: same file, left half.

3. **From match 3 on, the foe's name and HP bar are shorter.** Where: `TopBar.tsx` / `hud.css` `.hud-foe-seen`
   (`padding-right: 26px`, the count absolutely placed at the block's lower right). The block kept its old width, so
   the eye badge eats the right end of the HP and XP bars, and long names truncate: at 844 "Captain Ket...", at 667
   "Captain ..." where the base showed "Captain Kettle" in full. The removed Scouted chip and the shorter clock left
   about 200 px free in the band, unused. This is every offline match from match 3 on (War Path, Daily, Quick Battle)
   and it is the one block a player reads to see who they fight and how they are doing. Fix: let the foe block grow
   into the room the chip left (at least by the badge's width) so the name and both bars are at least as long as on
   the base at 844x390 and 667x375; check that "Captain Kettle" and a 12-character player name fit untruncated at 667.
   Image: `docs/reviews/item61-p1/foe-name-cut-before-after_667.png`.

4. **The foe block's hit area covers the top of "Follow the fight".** Where: `.hud-foe-seen` (`margin: -4px 0`,
   `min-height: 44px`) at phone sizes. The block spans y 0 to 44, the follow button starts at y 36: probing the follow
   button's centre at 1, 3, 5 and 7 px from its top hits `hud-foe-seen` (844x390 and 667x375). On the base those
   pixels were the inert foe panel; now a tap there opens "Enemy cards seen" instead of following the fight. Fix:
   put the minimap buttons above the foe block (z-index) so the shared band goes to the follow button, or end the foe
   block's hit area above the minimap row; keep both at least 44 px where they do not meet.

**Nits and notes**

5. Leftover keys in P1's own file: `app.paused`, `app.pauseScout`, `app.resume`, `app.retreat`, `app.quit` and
   `app.restart` in `src/i18n/tutorial.en.json` have no use left (the report lists only `app.restart`). Delete them.
   The `.ab-pause*` rules in `src/app/ui/app.css` (lines 238-310, 781-782) are dead too; that file is not P1's, so
   list them in the report or a request.
6. `STANCE_FROM_MATCH = 2` is not "flip only this constant": with it, 7 existing tests fail (`stage.test.tsx` "ships
   today's behaviour" and "value 1", `scripts.test.ts` two cases, `director.test.ts` two cases, `onboarding.test.ts`
   one) besides the voice line. `retime.test.ts` stays green. Say this in the constant's comment and the report so the
   owner's "yes" is known to need a small follow-up. What the value 2 does in the game is good: match 1 shows only
   Pause, Speed and Evolve and still teaches cards, gold, Evolve and the power; match 2's line "Charge attacks. Hold
   guards your base." appears at about 0:39 of play and reads clearly. One wording point: the hand taps Charge, which
   is already selected; pointing at Hold ("Hold guards your base") would show the new choice instead.
7. Pre-existing, not P1's: Esc on the onboarding Pause does nothing (the meta Pause resumes on Esc), and the app's own
   battle has no browser-back binding (`bindHistory` is only in `MetaHost`). Worth a follow-up item.
8. **The builder's question 2 (the clock in match 2).** Counting it, 11, is right. The clock is a real button (it
   opens the phase schedule), the plan's ranked target of 12 counts it, and once the "Overdrive in" line shows only
   in the last 30 s the schedule is the one place to see what is coming. Making it not a button in match 2 would add a
   staged rule for a control a player rarely taps and that never competes with the cards. The plan's 10 is an
   omission. Likewise the offline match 3 target: the plan's own ranked row counts the foe block as a control, so the
   chip's removal is one for one and 13 (baseline − 1) is the consistent number.
9. `simple-hud.spec.ts` caps match 1 at `3 + stance + 1`, which lets 7 pass before the power arrives; the target is 6
   before the power. Tighten it (assert the power is absent at that moment, or cap at 6 when it is).
10. With `STANCE_FROM_MATCH` at 1 nothing about the stances changed: same three buttons, same beats (`MATCH1` is built
    from the same list; `scriptForMatch(1)` returns it), same `stagedTraining`.

### What was checked and is fine

Match 1 (6 controls, the minimap strip kept as status with the buttons' places held, no padlock well), match 2
(camera buttons and Council arrive, no emote button), match 3 on (emote button, the foe drop-down with cards and
research, the Pause card's "Enemy cards seen"), the live menu (Ask for speed shows the current speed; picking 1.5x
with an accepting opponent shows the gold "1.5x" tag by the clock, not a button), the wheel (faces 44 px, 4 lines,
Mute; mute works; fits at 667x375), the Council discount ("−20%" tag on phones with the sentence on the hint line;
the sentence on desktop), the clock line hidden outside the last 30 s, gold as a readout that still swallows its
taps, Settings over the onboarding Pause opening and closing with Esc back to the Pause, Leave battle returning to the
title and match 1 starting again (`controller.quit()` clears the open match and records nothing, so the confirmation's
sentence is true), browser back in a live match opening the menu without a pause. Two full matches by touch at
844x390 (match 1 from a fresh save, a ranked match from a returning save) ran to the result with no page errors, no
control off screen, none under 44 px and no overlap except finding 4.

### Images for the owner

- `docs/reviews/item61-p1/match1-before-after_phone.png`: match 1 before (left) and after.
- `docs/reviews/item61-p1/ranked-hud-before-after_phone.png`: the ranked HUD before and after (no speed button, no
  Scouted chip, the foe block is the button).
- `docs/reviews/item61-p1/FIX-onboarding-settings-and-leave_phone.png`: findings 1 and 2.
- Also: `emote-wheel-before-after_phone.png`, `foe-name-cut-before-after_667.png` (finding 3).
