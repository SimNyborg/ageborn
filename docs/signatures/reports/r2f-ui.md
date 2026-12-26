# Track SIG-UI report: R2F, drop 1's fix round (track r2f-ui)

Brief: `docs/signatures/PLAN.md` section 10.9 (R2F), rows UI S2-4 and UI S3-6 with the play review's cross-reference
(`docs/reviews/d1r2-ui.md` S2-4 and S3-6). Branch `r2f-ui` in `S/wt-sig-ui`, from orch-check `99a66cd9`; scratch
`S/sig-ui/r2f/` (S = `/tmp/claude-0/s/448263306536/scratchpad`), lock tag SIGU, port 8200. Evidence that must last is
in `docs/signatures/reports/r2f-ui/` (the earlier `S/sig-ui/` shots are gone from the scratch disk).

**Base.** The coordinator named 682abcab (f2-lead), or origin/main-ipy06f once pushed. origin/main-ipy06f was still
028d4abd, and the note said main now carries UI-3's caption timing; orch-check `99a66cd9` is 682abcab plus the d3-ui
merge (5a3e4bea) and d3-ui's two `src/app` requests, so `hints.ts` and `TutorialBubble.tsx` here are the ones the note
says to build on.

## State

| Item | State | Commits |
|---|---|---|
| UI S2-4: the tray tip and every card tip build their rows with `detailCounterClasses` | done | 9a4fd4ae |
| UI S3-6 + cross-reference: a caption counts an event only in view; a carried caption waits for its family on screen | done in `hints.ts`; the battle's probe is a request | 9a4fd4ae |
| Screenshots 844 x 390, 844 x 390 with a 47 px notch, 1280 x 720 | done (below) | this report |

Nothing changes on screen for live content: live cards have no signature, so `detailCounterClasses` returns
`counterClasses` unchanged (tested for every Stone card in the tray and every tile), and live content has no
first-seen captions.

## UI S2-4: one set of class rows on every card screen

`src/ui/screens/model/cards.ts`, `src/ui/hud/Tray.tsx`.

- `cardTile` (the Album's tip, and the tip of every tile built from it: War Plan, Result, Profile, Pause) spreads
  `detailCounterClasses(content, def, t)` instead of `counterClasses(content, def)`.
- The tray's `CardInfo` calls the same function instead of the core `counterClasses(...)` it built itself (the same
  numbers: the model's `counterClasses` is that call).
- `counterClasses`, `detailCounterClasses` and `namedTroops` take `Pick<Content, 'units'>`, so the HUD, which holds the
  match's content, can call them.

The review's case: the Tuskback's measured rows say Strong vs Infantry, Support; its Weak line names the Hunting Wolves
(Infantry), so the card detail drops Infantry. The tray tip and the Album tip now drop it too.

Tests: `src/ui/hud/test/trayKeywords.test.tsx` (the tip's rows equal `detailCounterClasses` for every Stone card on
drop-1 content, the Tuskback without Infantry; live rows equal the measured rows, strong and weak);
`src/ui/screens/cardDetail/test/signatures.test.tsx` (every tile of a mid-game save, drop 1 and live).

## UI S3-6: captions see the camera

`src/tutorial/hints.ts`: `CaptionGate.inView?: (id) => boolean`.

- **An event counts only while a troop it is about is in view.** The troops per event: `glanced` the shield or the troop
  it covered; `formed` any member; `raidPast` the raider or the shooter it passed; `trampled` the trampler or its
  victim; `hit` the target (Hardened); `charged`, `hardlight`, `testudo`, `statusApplied`, `attackStarted`,
  `plundered`, `primed` the troop itself. Off screen, the event is skipped, so the next one in view counts (and says
  what it met).
- **A caption starts only while a troop of its family is in view.** A carried caption (from an earlier match) waits for
  that with no limit, as it waited for "on the field" before; a fresh one waits within its 15 s and is dropped after, as
  before. The family test (`ofFamily`) is the one `onField` used, plus Hardened's and the aimed shot's traits. A
  family that no card of the match's content holds (a line only another card fires) starts as before.
- **The urgent warnings skip both** (Sapper, Fuse, Dive, strafing run, Sunder pulse): they warn about your gate and
  lane wherever the camera is, and UI-3's bubble already keeps clear of their subject.
- Without `inView` (headless runs, tests, a battle before its view exists) nothing changes.

The battle has to pass the probe: `docs/requests/r2f-ui-caption-view.md` (`src/app/battle.ts` `setViewProbe`,
`src/app/ui/BattleScreen.tsx` asks `view.unitScreenRect(id)` and the battle's width). Until it is applied the gate has
no `inView` and captions behave as on main.

Tests (`src/tutorial/test/sigCaptions.test.ts`, "first-seen captions and the camera"): an off-screen charge does not
count and the next one in view shows; the shield, a wall member and the raider each count; a glance whose target alone
is in view counts but waits for a shield on screen; a fresh caption waits for its family within its wait; a carried
caption waits for its family on screen; the Sapper warning fires off screen; without a view nothing changes.

## How it was checked

**Code checks.** All of these ran with the `src/app` patch applied:
- `tsc` (both configs) and `eslint` on the eight touched files: clean.
- The full vitest suite: 550 of 553 files passed.
  - 3 tests in `src/sim` hit the 5 s limit at load 11 (two in `paths.test.ts`, one in `signatures3a.war.test.ts`). No file in that area was touched. Rerun alone, both files pass (39 of 39).

Without the patch, `tsc -p tsconfig.json` is clean on the committed tree. The request's diff matches the applied change and passes `git apply --check` on `r2f-ui`.

**Screenshots.** Dev server, `?dev=1&sig=1`, at three sizes: 844 x 390, 844 x 390 with a 47 px safe area (left and right, 21 px at the bottom), and 1280 x 720. No page or console errors. Kept here as WebP:
- **Tray tip** (`tip_tuskback_{phone,notch,desktop}.webp`): long-press on the Tuskback in a quick battle shows "Strong vs Support, Weak vs Anti-heavy". On main it said Strong vs Infantry, Support.
  - With the notch, the tip moves in with the tray and stays whole.
  - The tips of the Bonker, the Pebbler and the Spear Hunter were captured too (in `S/sig-ui/r2f/shots/`). For every Stone card, the unit test checks that the tray's rows equal the card detail's.
- **Album tip and card detail** (`album_tip_tuskback_phone.webp`, `detail_tuskback_phone.webp`): both say Strong vs Support, Weak vs Anti-heavy.
- **Hide Shield** (`album_tip_hide_shield_desktop.webp`, `detail_hide_shield_desktop.webp`): both say Weak vs Heavy.

**Captions with the camera.** Patch applied, at 844 x 390, in a quick battle with the autopilot, stepped 4 ticks at a time with two frames between steps. The script watched the bubble and logged each event that can start a caption, with whether the view drew its troops. There were two runs:
- **Follow** (`cam_follow_274_phone.webp`): the camera followed the front as usual. Stagger showed at tick 274, with the fight in view.
- **Away**: the camera was kept on your base (Auto camera off) until tick 1500, then sent to the front.
  - Stagger waited until the fight reached the edge of the base view and showed at tick 559 (`cam_away_559_phone.webp`).
  - Raider counted only once the camera was at the front, at tick 1723 (`cam_away_before_front_phone.webp`, `cam_away_1723_phone.webp`).
- **Momentum**: the one charge both runs saw happened off screen. It did not count, so the caption stays for a charge the player can see.

Not shot: a warning off screen (the Sapper's, covered by the unit test). The notch's effect on the bubble is UI-3's work, unchanged here.

## Open

- `docs/requests/r2f-ui-caption-view.md`: until the coordinator applies it, the camera rule is in `hints.ts` but the battle does not use it.
- The scratch folder `S/sig-ui/` (the drop-1 and drop-2 shots listed in `ui.md`, `f1-ui.md` and `d2-ui.md`) is gone from the disk. This round's evidence is in `docs/signatures/reports/r2f-ui/`, and the full set is in `S/sig-ui/r2f/shots/` while the disk lasts.
