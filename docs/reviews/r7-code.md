## R7 CODE (7e9d507a): SHIP

Reviewer: R7-CODE (code and deploy). Live today: R6 = `main` at cf00f0c9. Candidate: `main-ipy06f` at 7e9d507a.

### Summary

Nothing in the code and deploy dimension blocks R7. All gates are green on head. The A2.7 reach retarget does what the
request asks, stays integer and deterministic, and is the only live sim change: with `battle.reachRetarget` forced off
and the same counter table, head and R6 play bit-identical matches. The research id index gives the same picks as the
old scan. The new first-battle Pause works end to end: Resume, Settings over the battle and back, and Leave battle with
its confirmation. The switches that stay off really gate their code. An R6 save loads and plays on. The deploy workflow
and the Vite base are unchanged since R6. I found two nits and no major or minor issues.

One thing the owner should know (not a bug): the A2.7 commit also regenerated the AI's counter table
(`src/content/generated/counters.json`, input hash 53203c9e → 339bf5f5), because the table is measured with the sim.
So bots pick their counters a little differently in live battles too. That is a direct consequence of A2.7, not a
separate change (see check 6).

### Checks run (head 7e9d507a unless noted)

1. `npm ci`: OK on both worktrees (base cf00f0c9, head 7e9d507a).
2. `npm run typecheck` (both tsc configs): pass.
3. `npm run lint`: pass.
4. `npx vitest run`, the whole suite: 631 files passed, 1 skipped; 12,118 tests passed, 3 skipped (464 s). This
   includes the integrity tests: layering and import graph, determinism, hard rules ("Age of War", no money code),
   hard-coded strings, placeholder and release tests, `ui.en.json` complete with no unused keys.
5. `npm run build`: pass on both. `dist` is 348 MB (base) and 349 MB (head), 3,892 files. `npm run size`: initial
   1,697.9 KB against a 3,072 KB limit (the 16 MB total-download warning is the same as before).
6. Sim equivalence (tools/sim-cli `match`, headless, AI vs AI):
   - head with `AGEBORN_PATCH={"battle":{"reachRetarget":0}}` against base with head's `counters.json` copied in: the
     same state hash on 4 of 4 matches (short and full, seeds 7 and 11, Echo T8 vs Rook T3). So nothing but A2.7 and the
     regenerated counters moves a live battle: the AI's First Cut changes (Samurai Age only), the research index and
     the sfx id swap (`swing_energy`, `swing_servo`, which exist in the sound bank) change no match.
   - head as shipped, the same match twice: the same hash (4102520251). `npm run content:counters:check`: up to date.
7. Research id index (`src/core/research.ts`): the live `content.research.picks` array and its items are frozen
   (`Object.isFrozen` true), the 28 ids are unique, and `group` is null or a string. A throwaway test compared the new
   `startablePicks` with the R6 version on 20,000 random owned sets (including unknown ids and every `ranksOpen`):
   identical every time. A WeakMap keyed on a frozen array cannot go stale; two contents that share one array share
   correct data.
8. A2.7 read against `docs/requests/wp2-sticky-target-out-of-reach.md`: the rule fires only with a still-valid target
   beyond reach, no swing pending (`impactTick === 0`), and a different in-reach pick from `freshPick`. The base,
   long-range fort, bomber, siege-only and self-defence branches come first and are untouched. Pure integer distances,
   no RNG draw, no new state field. A pick that `targetInRange` would still call out of reach (a spotted foe) re-picks
   the same id, so there is no ping-pong. Goldens 01-18 keep their hashes; golden 19 covers the rule.
9. Playwright, head production build at `/ageborn/` (Chromium, 844x390 at scale 2 and 1280x720):
   - a fresh profile, Battle → match 1: no emote button, no minimap buttons, no Council; the stance (Back, Hold,
     Charge), speed and pause buttons are there (STANCE_FROM_MATCH 1).
   - Pause: "Leave battle", "Settings", "Resume". Settings opens over the paused battle; Back, Escape, and the For
     parents, Capsule odds and Credits dialogs inside it all come back to Settings and then the Pause. A setting changed
     there is saved (Narrator off reached the save). "Reset progress" from there lands cleanly on the title, and its
     Battle starts a new match 1. "Leave battle" asks first, then returns to the title. No page errors.
   - an R6 save (match 1 won, a quick battle played, a capsule show cut off by a reload) loaded into R7: the show
     plays again, Home opens with the same tabs as in R6, and there are no errors.
   - with `?dev=1&marks=1&announcer=1&story=1`, a quick battle played to its Result: no page errors.
   - no `announce_*` file is fetched on a player's page (the announcer is off).
10. e2e subset on head (`playwright test --project=chromium`: boot, hud, flows, modes, live, announcer,
    capsule-card-back, simple-hud, onboarding): 70 passed, 1 skipped.
11. i18n (all `*.en.json`, base against head): 61 keys removed, 15 added, 24 changed. None of the removed keys is
    used anywhere in non-test code, including the dynamic `ui.mode.daily.${difficulty}` lookup, whose keys remain. Every
    added key is used except one (finding 1). The new tutorial line `tutorial.m2.treasury` reads "Open the Council:
    Economy research earns more gold".
12. Switches that stay off: `SHOGUN_LIVE`, `MERGE15_LIVE`, `LEVEL_MARKS_LIVE`, `ANNOUNCER_LIVE`,
    `MATCH_STORY_RELEASED`, `STAKES_RELEASED` and `DEPTH_B_LIVE` are all false. With the announcer off, `warmAnnouncer`
    only records the language and returns, `announce`/`play('announce_*')` return before any fetch, and the countdown
    asks `announcerOn` first. The match-story recorder is built only under its switch or `?dev=1&story=1`. The AI's
    `first-cut-*` rules act only on the Samurai Age's `draw` ability. The level-marks code is untouched in this diff.
13. "Age of War": appears only in the test that bans it (`src/content/test/strings.test.ts`), nowhere in `src` code or
    `dist`.
14. Deploy: no change under `.github/workflows` and none to `vite.config.ts` since R6. A push of `main` builds that
    commit (`npm ci && npm run build`, base `/ageborn/`, `__AGEBORN_OWNER_PREVIEW__` false). The owner preview is still
    built separately from `PREVIEW_REF: main-ipy06f` with `--mode preview` into `/ageborn/preview/` and joins only under
    the 950 MB budget, with a live-only fallback deploy. The head `dist/index.html` loads its assets from
    `/ageborn/assets/` and has no `noindex` (that is the preview's alone).

### Findings

1. **nit: one shipped string is not used by the game.** `paths.hint.fallBack` ("Outnumbered? Fall back and fight under
   your turrets.") in `src/i18n/paths.en.json:142` was added by 056c173 (ECON-MEASURE change 7). Only
   `tools/test/change7.test.ts:46` reads it; no game code shows it. It ships in the bundle unused. Found by the base/head
   key diff (check 11). Fix: leave it until the turret-paths hint ships behind its switch, or move it to the tools
   until then. It is harmless to players.
2. **nit (already in R6): Escape neither pauses nor resumes the onboarding battle on desktop.** In the training match
   (both R6 and R7, 1280x720), Escape does nothing; P pauses. The meta flow's Pause comment says "Escape resumes".
   R7 does not make this worse. Seen with a Playwright probe on both builds. Fix (later): let the app's own
   `BattleScreen` treat Escape like the meta flow's Pause (resume when paused, pause when running), or keep P only and
   fix the comment.

No major or minor findings.

### Screenshots (head, production build)

- `r7-code/m1-pause-phone.webp`: match 1 paused at 844x390. Leave battle on the left, Settings and Resume on the
  right; stance shown; no emote button or minimap buttons.
- `r7-code/m1-pause-desktop.webp`: the same at 1280x720.
- `r7-code/m1-leave-confirm-phone.webp`: the Leave battle confirmation ("It won't count. You'll play it again next
  time."), drawn over the whole pause layer, not cut by the card.
- `r7-code/m1-settings-over-pause-phone.webp`: Settings over the paused first battle.
- `r7-code/m1-reset-from-pause-title-phone.webp`: the title after Reset progress from that Settings.
