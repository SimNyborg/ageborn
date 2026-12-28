## Item 61 P1 round 2 (8cda9635): PASS

Reviewer: REV-I61-p1 (cloud). Branch `item61-p1` at 8cda9635 (fixes 6425bc8e, report 96bba0d0, merged with
`main-ipy06f` at 7aea4fe1). Production build served with `vite preview`; the base for comparison is the round 1 base
build (4acc4b59), since the merge brought no HUD change. Checked at 844x390 (scale 2, touch), 667x375 (scale 2, touch)
and 1280x720.

### Summary

All four FIX items from round 1 are fixed as specified, with tests that check them, and nits 5, 6 and 9 were taken.
Typecheck, lint and the whole e2e set are green. The one red unit test file is the narrator line that lives on
`voice-i61`; merged onto 8cda9635 it passes. Merge `item61-p1` and `voice-i61` together.

### The four FIX items

| # | Round 1 | Round 2 check | Result |
|---|---|---|---|
| 1 | Training "Leave battle" confirmation clipped and unreadable | The `Modal` is now the card's sibling; in the app's own battle the pause layer rises over the HUD while it asks. At 844, 667 and 1280 the dialog sits centred (horizontal offset 0 px) with its scrim; 0 of 3 probes on "It won't count. You'll play it again next time." are covered; the card's Resume and the HUD are not reachable under the scrim. The meta Pause (War Path) still looks right. Confirm then returns to the title. | fixed |
| 1b | The e2e must catch it | `onboarding.spec.ts` "Leave battle in match 1" now checks the sentence is on screen and uncovered and that the scrim covers Resume and the HUD. I put the `Modal` back inside the card and rebuilt: the test fails (`covered: 3`, `hudShows: true`). | bites |
| 2 | Tutorial bubble, ring and hand over Settings | `BattleScreen` drops `TutorialBubble` while `covered`. Settings from the onboarding Pause in match 1: bubble, ring and hand all count 0 at all three sizes; after Esc the Pause and the bubble come back. | fixed |
| 3 | Foe name and bars shorter from match 3 | `.hud-foe.has-seen` grows by the badge's 26 px into the chip's old room; the bars stop short of the badge. HP and XP bars: 118 / 118 px at 844, 102 / 102 at 667, 200 / 200 at 1280, identical to the base. "Captain Kettle" shows in full at 667 and 844 (no overflow), and a 12-character name ("Wolfgang_123") fits untruncated. | fixed |
| 4 | Foe block covered the top of "Follow the fight" | On phones the camera buttons' hit boxes start under the band (y 44, was 36) and their faces moved only 2 px. Probing the follow button's top 1, 3, 5, 7 and 9 px returns `hud-mm-front` at 844 and 667 (the base returned the foe panel for 1-5); the foe block keeps a 44 px target. Visually the minimap row is unchanged. `simple-hud.spec.ts` now probes this. | fixed |

### Nits

- **5 (taken):** the six dead `app.*` keys are gone from `tutorial.en.json` (`replay.restart` is in use and stays). The
  dead `.ab-pause*` rules in `src/app/ui/app.css` are not P1's file; they are listed in the report for the
  orchestrator.
- **6 (taken):** `STANCE_FROM_MATCH`'s comment now lists the seven tests and the voice line that value 2 needs. The
  `m2.stance` ring frames the whole stance control instead of the already chosen Charge; the stall guard still
  points at Charge.
- **9 (taken):** `simple-hud.spec.ts` caps match 1 at `3 + stance + power`, so it is 6 while the Age Power is absent.

### Gates

| Gate | Result |
|---|---|
| `npm run typecheck` | green |
| `npm run lint` | green |
| `npx vitest run src/ui src/app tests/integrity src/tutorial` | 2114 passed, 2 skipped, 2 failed: `src/app/test/narration.test.ts`, the stale `tutorial.m2.treasury` line (expected) |
| Same test on `origin/voice-i61` (736da106) merged onto 8cda9635 | 30 of 30 pass. The merge conflicts only in `docs/decisions.md` (two appended entries); the voice branch changes the two audio files and `src/audio/voice.gen.ts` |
| e2e (hud, live, onboarding, flows, tester, controls, ui-budget, overlap, darkMode, boot, simple-hud, determinism, modes, gallery; chromium, 1 worker) | 487 passed, 1 skipped, 0 failed (the Army overlap is fixed on main) |

### For the merge

Merge `voice-i61` with `item61-p1` (resolve `docs/decisions.md` by keeping both entries), or main's narration test
goes red. The owner's stance question stays open: the build ships `STANCE_FROM_MATCH = 1`.

### Images for the owner

- `docs/reviews/item61-p1/r2-settings-and-leave_phone.png`: Settings over the training Pause with no bubble (left),
  the Leave battle confirmation centred and readable (right).
- `docs/reviews/item61-p1/r2-foe-block-before-after_667.png`: the top band at 667 px, before (left) and after:
  "Captain Kettle" in full, the bars as long as before, the eye and count beside them.
- From round 1: `match1-before-after_phone.png`, `ranked-hud-before-after_phone.png`.
