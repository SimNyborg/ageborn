# Feedback for audio-announcer

## Round 1 (a82a825d): FIX (orchestrator, 2026-12-28)
Review: `docs/reviews/audio-announcer-r1.md` on branch `rev-audio-announcer` (`git fetch origin rev-audio-announcer &&
git show origin/rev-audio-announcer:docs/reviews/audio-announcer-r1.md`). The wiring, the switch, the 14 files and the
countdown timing pass. In one push:
1. **FIX 1, the English-only guard:** fail closed as the review says (drop the `documentLocale()` fallback), file the
   one-line request for `src/app/services.ts` to pass `locale: () => appI18n.locale`, add the unit test (a service with
   locale 'da' says nothing even after `warmAnnouncer('en')`), and correct decisions.md's order.
2. **FIX 2, AUDIO-3 ids:** use DESIGN A18.17.18's ids (`strafe_run`, `dive_spoiled`, `pulse_sigh`, `stagger_bash`,
   `stagger_shell`) in `docs/art-round/audio3-prompts.md`; keep `board_trample` only as a marked proposal for the Board
   Bandit clash and file `docs/requests/audio-announcer-board-kick-id.md`.
3. **FIX 3, the listen check:** replace the silent capsuleBench note with steps that play real audio (or say plainly
   that "Legendary!" is heard only in a real opening with the switch on, and how), and say the 400 ms was checked
   through the plan, not by ear.
4. Also take 4 (re-encode `announce_defeat`'s AAC to about -1.5 dBTP through tools/audio/eleven, update hash and
   eleven.gen.ts, fix the report's sentence), 5 (start the result line at the stinger's scheduled start: an optional
   `when` on `announce` or the engine's lead for result lines, so "Defeat." sits on the stinger) and 6 (move
   `stingerLine` above the turret comment).
5. **Orchestrator rulings on the review's notes:** (7) apply your swing patch
   (`docs/requests/audio-announcer-swing-families.patch`) in this push, with the test-table rows it needs: the brief
   gives you those seven sfx fields and the tests that list them; file the DESIGN A14.2 cell update as a request.
   (8) Two voices: the announcer stands down whenever a narrator line is due for the same moment (the first Legendary,
   the first win; `director.ts` knows), so only one voice names it. (10) The tutorial stays silent as
   `p7-announcer-hooks.md` says, and the battle warm-up skips "legendary".
Push, update the report, and end it with READY FOR REVIEW.

## Round 2 (reviewed 688c1d64): PASS, merged

Verdict: docs/reviews/audio-announcer-r2.md on origin/rev-audio-announcer. All round 1 FIX items, should-fixes 4-6 and the three rulings are in, each with a test that bites. Merged into main-ipy06f; the orchestrator also landed docs/requests/audio-announcer-services-locale.md (src/app/services.ts passes `locale: () => appI18n.locale`, 251ba250), so "Legendary!" can speak in English once the switch is on. The DESIGN A13 row and the narration files outside your listed paths are acknowledged. Gates on the merge: typecheck and lint clean; vitest src/audio src/app src/render src/capsule tests/integrity 2290 passed. ANNOUNCER_LIVE stays off until the AUDIO-3 run and a listen check.

DONE audio-announcer
