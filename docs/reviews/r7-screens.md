## R7 SCREENS (7e9d507a): SHIP

Reviewer: cloud reviewer R7-SCREENS, 2026-12-28. Base: R6 = `origin/main` at cf00f0c9. Head: `origin/main-ipy06f` at
7e9d507a (production builds of both, `vite preview` at `/ageborn/`).

## Summary

Item 61 P1 does what it set out to do. The first battle now opens with the base bars, pause, speed, gold (a readout),
Evolve, one card and the stance group, where R6 also showed the emote button, both camera buttons, the scouted ring, a
padlock slot. In a normal battle the HUD drops from 19 to 18 controls, the
Scouted chip and the gold button are gone, and the foe's bars are the "Enemy cards seen" button. Pause is one card with
three actions everywhere (Resume primary, Settings, one way out), and its confirm sits over the card with a working
Cancel and a close button. Nothing is cut off, no tap target in the changed HUD is under 44 px, every way back still
exists, and the Result is unchanged in layout. Dark mode draws the same screens. The portrait rotate prompt and the
loading screen are unchanged.

I found one regression a player can see: the foe's age-up banner now covers the Follow-the-fight camera button for
2.6 s at every foe age-up on phones (finding 1). It does not block taps (the banner ignores pointer events), so it is
minor, not a blocker. Everything else is nits. On the stance question I recommend moving the stance buttons to battle 2
(finding 2), but R7 can ship either way.

## Checks run

| Check | Result |
|---|---|
| `npm ci`, `npm run build` (base and head) | both green |
| `npm run typecheck` (both tsc configs), head | clean |
| `vitest run src/ui src/tutorial src/app/test/narration.test.ts`, head | 107 files, 1,466 tests passed (the `tutorial.m2.treasury` narration case is green now) |
| e2e on head (`playwright.local.config.ts`, chromium, 1 worker, `E2E_BASE_URL` at the head preview): announcer, boot, capsule-card-back, controls, darkMode, flows, founder, homeLive, hud, live, modes, onboarding, overlap, simple-hud, simple-result, tester | 180 tests, all passed |
| Playwright captures, base vs head: battle 1 from a fresh save (`?dev=1&game=1`, and `?dev=1&autopilot=1` for the scripted run), a Quick Battle HUD at match 30 (emote wheel, Council, Enemy cards seen / Scouted, Pause, confirm, Cancel, Result), Home and the five tabs, Card detail; at 844x390, 667x375, 1280x720, 800x360, dark 844x390 and 390x844 portrait | read one by one; findings below |
| Hit targets measured in the DOM (every HUD button, every Pause and confirm button) | none under 44 px in head except the tray cards at 667x375 (34x46), which are the same in R6 |
| Level marks (`?dev=1&marks=1`): Card detail's "Before paying" line at 667x375, 844x390, 1280x720, including the longest mark ("Lv 10: an officer's sash with gold tassels") forced into the line; a Quick Battle with every card at L10, marks on vs off | the line fits on one row at all three sizes (the button grows, no clipping); over-head health bars sit where they did without marks, no overlap seen |
| AI-tells pass (ai-tells.md Part 8) on every added string in `src/i18n` and on the changed HUD, Pause and Result visuals | no em or en dashes, no banned words, no "not just X" shapes; two nits on one-term-per-concept (finding 4) |
| ui-budget (rerun on its own) | 344 passed (18.5 min) |

## Control counts (DOM, head vs R6, 844x390)

| Screen | R6 | R7 |
|---|---|---|
| Battle 1, first seconds (HUD chrome) | pause, speed, emote, base camera, follow camera, gold, Evolve, card, 3 stance (+ a padlock slot) | pause, speed, Evolve, card, 3 stance |
| Quick Battle at match 30 (HUD buttons incl. cards) | 19 | 18 |
| Pause, battle 1 | Resume, Quit | Leave battle, Settings, Resume |
| Pause, normal battle | Resume, Retreat, Restart, Quit | Retreat, Settings, Resume |
| Emote wheel | 6 faces, 4 lines, Mute; 16 options under 44 px (P1 baseline) | same options, every option at least 44 px |

The numbers match the P1 report and `simple-hud.spec.ts` (6 in battle 1 before the Age Power).

## Findings

### 1. Minor: the foe's age-up banner covers the Follow-the-fight button on phones

- **What:** when the foe reaches a new age, the "Bronze Age" (etc.) banner that hangs under the foe panel now sits
  on top of the minimap's Follow-the-fight button (the crossed swords). At 844x390 the banner spans x 584-664 and the
  button x 595-639, both from y 44; at 667x375 the banner spans x 409-489 and the button x 458-502. At 1280x720 they
  do not touch. In R6 the banner ended at x 558 (844x390), clear of the button.
- **Where:** `src/ui/hud/hud.css` `.hud-banner` / `.hud-banner-foe { right: 0 }`, inside `.hud-foe.has-seen`, which
  P1 widened by 26 px (`width: calc(var(--hud-foe-w) + 26px)`), so its right edge, and the right-aligned banner with
  it, moved over the button.
- **Why it matters:** for 2.6 s at every foe age-up (four to seven times a match) the button's face is hidden and the
  banner reads as a label stuck to the wrong control. Pause freezes the frame, so the overlap also shows under the
  Pause card and around the emote wheel. Taps still reach the button (`pointer-events: none`), so this is cosmetic.
- **How I saw it:** `docs/reviews/r7-screens/07-hud-quickbattle-r7.webp` and the crop
  `08-foe-age-banner-over-follow-r7.webp`; R6 for comparison in `06-hud-quickbattle-r6.webp`. Boxes measured with
  `getBoundingClientRect` at the moment of the banner.
- **Fix:** anchor the foe banner to the panel's left edge when the panel holds Enemy cards seen:
  `.hud-foe.has-seen .hud-banner-foe { right: auto; left: 0; }`. At 844x390 that puts it at about x 510-590, 5 px
  clear of the button; check 844x390, 800x360, 667x375 and 844x340 with a probe that the banner's box and
  `hud-mm-front`'s box do not intersect, and add that probe to `simple-hud.spec.ts` (fast-forward a Quick Battle until
  `.hud-banner-foe` exists).

### 2. Recommendation (owner decision): show the stance buttons from battle 2

The question was whether a brand-new player's first battle is overloaded with Back, Hold and Charge on screen
(`STANCE_FROM_MATCH = 1`, as shipped). My view: yes, and they should arrive in battle 2.

- In battle 1 as shipped, the stance group is the largest block on screen from the first second: three 46x56 buttons
  plus the "Army n/60" label, next to a single card (`02-battle1-start-r7.webp`). The tutorial's first ask is "Tap to
  send a Bonker"; the eye has to find one card while three bigger, equally styled buttons sit to its right.
- Nothing in battle 1 needs them until the Gunpowder hint at about 1:24 (`m1.stance`, 6 s, never waits for a tap). By
  then the player has learned cards, gold, the turret, Spear Hunters, Evolve and the Age Power
  (`03-battle1-gunpowder-stance-r7.webp`).
- The stall guard `m1.charge` exists because players tapped Hold and parked their army for good (MVP fix
  2026-10-01). That is direct evidence the control costs new players something in match 1. With the stance in match 2
  the sim starts every side on Charge and match 1 cannot stall that way at all.
- At 2, battle 1 counts 3 controls (4 with the power) against 6 (7), which is what item 61's plan asked for.
- The cost is small and already mapped: the seven test updates named in the constant's comment, and rendering the
  `tutorial.m2.stance` voice line (`docs/requests/i61-p1-voice-lines.md`). If the voice line cannot be rendered in
  time, ship R7 at 1 (it is today's behaviour, and the HUD is still simpler than R6) and flip it in R8.

### 3. Nit: in the training Leave-battle confirm, the leave button is the primary (yellow) button

- **What:** "Leave battle" in the battle 1 and 2 confirm is styled as the yellow primary, with "Cancel" as the grey
  secondary; Retreat's confirm uses red for the leave. The title also reads "Leave battle" with no question mark while
  the other reads "Retreat?".
- **Where:** `src/ui/screens/pause/PauseCard.tsx` (confirm block).
- **Why:** a new player who taps Leave by accident sees the bright button as the one to press. Leaving a training
  battle costs nothing lasting, so this is a nit, but the house pattern elsewhere is that the safe choice is not the
  loudest. `05-battle1-leave-confirm-r7.webp`.
- **Fix:** give the training leave the secondary or the danger style used by Retreat, keep focus on Cancel (it already
  has `autofocus`), and title it "Leave battle?".

### 4. Nit: two names for the enemy's card list

- **What:** the foe block's button and Pause say "Enemy cards seen (n)"; the drop-down it opens is titled "Cards the AI
  has played" (`11-enemy-cards-seen-r7.webp`).
- **Why:** the copy guide asks for one term per concept (ai-tells COPY, rule 9). Two phrasings for one list read as
  two features.
- **Fix:** title the drop-down "Enemy cards seen" (or name both "Cards they've played"); one string, used in all three
  places.

### 5. Nit (not new in R7): the research-complete toast covers the middle of the lane on phones

The "Research complete" card sits in the centre of the lane at 844x390 and 667x375, over the front where units fight
(`07-hud-quickbattle-r7.webp`). Same in R6, so it does not block R7, but item 61's "the HUD leaves the lane readable"
goal is not met while it shows. Move it under the top band at the left, like the age banner, or shrink it to a
one-line chip on phones.

## Notes for the record

- Pause from battle 1 (`04-battle1-pause-r7.webp`) has one obvious action (Resume, focused) and one way out; R6 had
  Resume and Quit only, so Settings is new there and welcome. In normal battles Restart and Quit are gone; Retreat is
  the single exit and its confirm states the cost ("Counts as a loss. No rewards."). `09-pause-r6.webp` vs
  `10-pause-r7.webp`.
- The level-marks line (`12-marks-carddetail-r7.webp`) is clear: the confirm tap says what the new level brings
  ("Lv 4: white clay war paint") instead of "Lv 3 → 4". It fits at every size I tried. I could not provoke stun stars
  in the time I had, so the stars-plus-marks stack is unverified by me.
- The 667x375 tray cards are 34x46 in both R6 and R7, under the 44 px width rule. Not R7's doing, but worth a ticket.
- The ui-budget spec's run was split: my first run hit the session's 30-minute background limit after 414 tests (all
  passed), so ui-budget ran again on its own.
