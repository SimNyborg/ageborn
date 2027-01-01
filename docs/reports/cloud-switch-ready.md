# SWITCH-READY: owner-preview paths and one-line flips (items 9, 35, 61, 58)

Branch `switch-ready`, from `origin/main-ipy06f` (f3e0b07c), merged with it again on 2027-01-01. The session was
stopped by the weekly usage limit on 2026-12-28 and resumed on 2027-01-01.

## What is done

1. **Stance from match 1 or 2 (item 61): a one-line flip.** Pushed on its own first (8730da7 plus the merge).
   - Tests that pinned match 1's stance now read `STANCE_FROM_MATCH` or test both values explicitly:
     `src/tutorial/test/scripts.test.ts` (two cases rewritten, two `it.each([1, 2])` added), `director.test.ts` (the
     match 1 walk for both values; the stall guard for `m1.charge` and `m2.charge`; a new case for match 2's stance
     beat at 0:30 ringing the whole control for 6 s), `src/ui/hud/test/stage.test.tsx`, `src/app/test/onboarding.test.ts`.
   - `src/app/test/matchSetup.test.ts` also failed at 2 (three cases; not in the comment's list of seven). Fixed the same
     way: test-only, nobody else owns it this wave.
   - The voice: match 2's stance beat now uses `textKey: 'tutorial.m1.stance'` (the same English words), so the
     narrator plays match 1's files and `narration.test.ts` passes at 2 with no render. This is one line in the beat
     data in `src/tutorial/scripts.ts` (inert at value 1, like `m2.charge`, which already reused `tutorial.m1.charge`);
     `STANCE_FROM_MATCH` is untouched. The ring already pointed at the stance control (`target: 'stance'` →
     `hud-stance` in `TutorialBubble.tsx`); a test now holds it.
   - Measured: constant flipped locally to 2, `vitest src/tutorial src/ui/hud src/app src/audio` 1,049 passed; back at
     1, the same plus `tests/integrity` 1,263 passed. The flip was never committed. The two e2e specs that depend on it
     (`onboarding.spec.ts`, `simple-hud.spec.ts`) already read `STAGES.stanceFromMatch`.
2. **Founder welcome close button (item 35).** `z-index: 2` on `.fd-card__close`; the phone `test.fail` removed.
   `tests/e2e/founder.spec.ts`: 14 of 14 passed at 844x390 and 1280x720 on the production build.
3. **Ranks preview (item 9).** `?dev=1&ranks=1&game=1`:
   - `src/app/ranksSwitch.ts` (flag, `ageborn.ranks/` prefix, seed-once) and `src/app/ranksPreview.ts` (the loaders:
     `ranksPreview(content)`, `createMeta` on that copy, the seeded save). Both load only behind the literal
     `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__` in `services.ts`, which also keeps the event log apart.
   - The save is seeded once from the plain preview's save (a `.seeded` marker, like `seedFromLive`); "Copy my live
     save again" clears it with every preview key, so the next open seeds afresh.
   - Measured in the preview build, in a browser: a Ranked match against a found player with ranks on, won from 5
     counting wins: "Promoted: Leader of Two Hands", +60 Dust, the save written under `ageborn.ranks/`, no page errors.
     Shots: `docs/reports/switch-ready/ranked-win-844.jpg` and `ranked-win-1280.jpg`.
   - The live build: `diff -r` of `dist/` against the branch point is byte identical except the entry chunk's source
     map; no `ranks*` chunk and no `ageborn.ranks/` string. A first version imported the switch statically and did leak
     into the entry chunk; fixed. `tools/preview/verifyOwnerPreview.mjs`: ALL CHECKS PASSED.
4. **Owner links.** New rows in the Features group: "Play Ranked with ranks" (`?dev=1&ranks=1&game=1`), "The match
   story" (`?dev=1&story=1&stakes=1&game=1`) and "Level marks" (`?dev=1&marks=1&game=1`), with their lines in
   `preview.en.json`; `ownerPreview.test.ts` checks each link turns its switch on.
5. **Ranks clash test:** the "Lieutenant" filter is gone (`expect(clash).toEqual([])`, passes).
6. **`devClearLane`** empties `ctx.s.delayed` (sig3-sim-a-devclearlane), with a new test in `signatures3.m0.test.ts`
   that fails without the line. The m0 test fix (sig3-sim-a-m0-test) was already done on main-ipy06f (the dive
   assertions are gone), so nothing was needed.

Goldens, SIM_VERSION, the save version and the live content hash are unchanged (no sim rule touched; `debug.ts` is dev
only).

## Decisions where the brief left a choice

- Voice reuse through the `textKey` rather than a manifest alias: no generated file or narration code changes, and it
  matches the stall guard's existing reuse.
- The ranks preview runs on the live content only; with sig, merge, shogun, mint or paths it stays off with a warning,
  because its save is seeded from the plain preview's and the other previews keep their saves apart.
- The ranks flag is read from the page in `services.ts` (`o.ranks ?? pageRanks()`), so `boot.ts` needs no change.

## Not done / for the orchestrator

- `docs/requests/switch-ready-ranks-records.md`: the open-match record (`abandon.ts`) and replays (`main.tsx`) still
  share the plain preview's keys, so a Ranked match left by a reload in the ranks preview counts as a Retreat on the
  plain preview's save. Preview only. The same request asks for a ranks row in `verifyOwnerPreview.mjs`.
- `docs/requests/i61-p1-voice-lines.md`'s `tutorial.m2.stance` part is no longer needed.
- Observed on the Result at 844x390 (not this package's file, R7 owns it): while the rewards count up, the Amber and
  Dust chips at the top right sit over the Rewards panel's corner (see `ranked-win-844.jpg`).
- The "match story" link's Result card comes from MATCH-STORY-CARD; until that merges the link records but shows no card.

## Gates before the READY push

typecheck and lint clean; full vitest 12,129 passed, 2 failed in a run that the merge of main-ipy06f landed in the middle
of (`strings.test.ts` and `hud/test/samples.test.ts`, both on files the merge brought); both pass on the merged tree
(10 of 10). `npm run build` passes after the merge, with no ranks chunk in `dist/`.

READY FOR REVIEW ee0231f
