SHIP (R8 CODE, main-ipy06f 7f458d2e)

## R8 CODE AND DEPLOY review

Reviewer: R7-CODE. Live: `main` at af76cfbe (R7). Candidate: `main-ipy06f` at 7f458d2e. Both were built from clean
worktrees with the same lockfile.

Nothing blocks R8. Players get exactly the three switches that were turned on: the announcer, the match story, and
frame v2 on phones and small windows. Every other switch is still off, and a player's battle fetches no new file
besides the six announcer lines. Sim, save and content versions are unchanged. I found one "fix soon": the match story
recorder is now live, and it runs in the battle's tick loop with no guard around it.

### Checks

1. **Gates on 7f458d2e.** `npm run typecheck` (both configs): pass. `npm run lint`: pass. `npm run build`: pass. I did
   not repeat the full suite, as asked (12,392 on your side).
2. **Versions.** `SIM_VERSION` is 10.1.0 and `SAVE_VERSION` is 18 on both commits. The live content hash is `ae96420f`
   on both (computed with tsx from `@/content` in each worktree).
3. **Switches.** Compared the release constants in `src/` between R7 and R8.
   - Turned on since R7: `ANNOUNCER_LIVE`, `MATCH_STORY_RELEASED`, and `FRAME_V2_LIVE` (in both `render/frameSwitch.ts`
     and `ui/hud/frameSwitch.ts`). `FRAME_V2_DESKTOP_LIVE` is false in both.
   - Still off, the same as in R7:
     - content and age overlays: `LIVE_SIGNATURE_DROP` 0 with `LIVE_OVERLAYS` [], `LIVE_MINT`, `SHOGUN_LIVE`,
       `MERGE15_LIVE`, `LIVE_UPGRADE_PATHS`, `DEPTH_B_LIVE`;
     - the rest: `STAKES_RELEASED`, `LEVEL_MARKS_LIVE`, ranks (`content.ranks.enabled` false), founder (`phase: 'off'`),
       and the leaderboard (no `VITE_BOARD_URL` in the Pages workflow, which is unchanged).
   - Unchanged and on, as before: `CONQUEST_FOLD_LIVE`, `WORLD_HD_LIVE`.
   - `STANCE_FROM_MATCH` is 1 (my PR #24, which flips it, is not in this candidate).
4. **Nothing new runs or loads behind the off switches.** Production builds of both commits, served under
   `/ageborn/`. One fresh profile played match 1 to its Result (autopilot), then a `?quick=short` battle to its
   Result. That ran at 844x390 on both builds and at 1280x720 on R8. Every request was recorded and compared with
   hashes normalised:
   - the only new URLs in R8 are `audio/eleven/announce_{three,two,one,fight,victory,defeat}.*.ogg`. Desktop fetched
     the same set as the phone;
   - nothing new was fetched behind the off switches: no `councilMarksSync`/`councilMarksArt` chunk (they load only
     for content with turret paths, `render/councilMarks.ts:20`), no Mint fort art, and no `*.sig3.*` unit sheet;
   - no page errors and no console errors in any of the three runs.
5. **Sizes.**
   - Initial JS+CSS: 1,722.1 KB, up from 1,697.9 KB in R7 (limit 3,072 KB).
   - Gzip total: 293.4 MB, up from 291.0 MB (the 16 MB budget warning is old).
   - `dist/`: 353 MB, up from 349 MB, 3,998 files. With the preview at about 315 MB that stays under the workflow's
     950 MB budget and the 1 GB Pages limit.
6. **Audio files and cache names.**
   - Every one of the 182 audio paths in `voice.gen.ts` and `eleven.gen.ts` exists in `public/`. The announcer and
     voice files carry content hashes in their names (for example `announce_victory.<hash>.ogg`), so a cache can
     never serve a stale take.
   - The removed `tutorial.hint.turretShredsMelee.e2d6847c/e54d8051` files are no longer referenced anywhere.
   - When they are fetched: a battle's lines while its VS is up. A failed fetch or decode is caught
     (`loadAnnouncerLine(...).catch`), so a missing file only means silence.
7. **Licences and Credits.** The new announcer voice is credited: `ui.settings.creditsAnnouncer` ("Announcer voice
   made with ElevenLabs.") is shown in Settings › Credits (`SettingsScreen.tsx:508`). I found no new third-party code
   or fonts.
8. **No secrets or personal data.** The text diff af76cfbe..7f458d2e (binaries excluded) was grepped for token shapes
   (GitHub, OpenAI, AWS, Slack), private keys, `api_key=` and `password=`, and for the owner's address: no hits.
9. **Workflows and the Vite config.** No change under `.github/`, nor to `vite.config.ts`, `package.json` or the
   lockfile since R7. A push of `main` builds that commit at `/ageborn/`, and the preview stays at
   `/ageborn/preview/`, as reviewed for R7.
10. **Your merges.**
    - `src/tutorial/hints.ts` (b043fa35): push 5's side was taken (the outranger excludes supports by group and role,
      and otherwise falls back to "Hold, then push together" against single-target turrets, and only where the
      stance shows). It is consistent, typechecks and lints.
    - `src/content/mint.ts` (d7ac52cb): `buildTables`/`counterFileFor`/`isMerged` from `./drops` plus
      `LIVE_SIGNATURE_DROP`, which matches the current `drops.ts`. It sits behind `LIVE_MINT`, which is off.
    - The three test files: the full suite passed on your side.
    - `docs/decisions.md`: no conflict markers left anywhere in `src`, `tests`, `tools` or `docs`.

### Findings

1. **fix soon (does not block): a throw in the match story recorder would freeze the battle and lose its reward.**
   - Where: `src/app/battle.ts` calls `story?.update(events, s)` in the session's tick listener and
     `story?.finish(r.outcome)` in its end listener. `src/app/metaUi.ts:441` calls `story.finish(...)` while it builds
     the Result. None of these has a guard.
   - What happens: `BattleSessionImpl.advance` runs the tick listeners with no guard (`session.ts:868`), and the frame
     loop asks for the next frame only after `advance` returns (`session.ts:850-851`). So one exception stops the
     battle for good: no Result, no reward.
   - How I saw it: a throwaway test that makes `MatchStoryRecorder.prototype.update` throw after 200 calls.
     `fastForward` then throws "boom" at tick 201 and again at 202 with the status still `running`, and the end is
     never reached.
   - Why it does not block: the recorder is pure, reads only state and events, and is covered by the property test
     over many seeds, and the same unguarded pattern already held the director, trickle, heavy-gap and cause
     trackers in R7. But it is new code, live for every player, and your brief says such a failure must never stop a
     battle or a reward.
   - Fix (about 10 lines):
     - wrap both calls in `battle.ts` in `try { ... } catch (e) { story = null; log.record('storyError', ...) }`, so
       the ledger simply goes missing;
     - in `metaUi.ts:441`, build `story` in a `try` and leave it out of the Result on failure;
     - optionally, guard each listener inside `session.ts:868`, so no optional tracker can ever stop a battle.
2. **nit: files that ship but nothing fetches.**
   - What: `dist/` now carries the eight Mint forts' art (`art/forts/*/{gold_sluice,penny_forge,...}*`, 48 files) and
     the drop-3 `*.sig3.x.*` unit sheets (the old `*.sig.x.*` sheets were renamed).
   - Why it is only a nit: no player page fetches them (check 4), but they add about 4 MB to every deploy.
   - Fix: none needed now. Keep an eye on the 950 MB budget once more behind-the-switch art lands.
3. **Note, not a defect: the match-story ledger shows only in the meta flow's Result.** The app's own Result
   (`?quick=`, the training match) has none. That is consistent with "the Result's war ledger", and `matchStory.spec`
   covers the meta flow.

Image: `r8-code/quick-hud-phone.webp`, the R8 battle HUD at 844x390 with frame v2.

### Addendum (after CI): two WebKit e2e failures that R8 carries

The `e2e` run on PR #24's head 23f08427 reached its end (1,444 passed, 3 failed, all WebKit). That tree is
`main-ipy06f` 86d38206 plus `STANCE_FROM_MATCH = 2`. The failing tests force a profile past onboarding, so the flip
plays no part, and 7f458d2e has the same HUD and tests. Expect the same three on `main-ipy06f`'s own e2e run.

4. **fix soon (decide before shipping): the army counter covers a power button at 568x320 in WebKit.**
   - What: `hud.spec.ts:463`, "the new framing at 568 x 320", reports `hud-power: the army counter covers it` once
     both powers are charged.
   - Who sees it: frame v2 is live on phones, so this is what Safari shows on the smallest iPhone landscape size
     (iPhone SE 1st gen). Chromium passes at the same size, so the margin is a font or layout difference of a few
     pixels.
   - Fix: give the army badge the same clearance from `.hud-power` at the smallest frame-v2 size (or hide it below
     that width, as the tray's names are hidden). Then rerun `hud.spec.ts` in WebKit.
   - If the owner keeps R8, it ships with this on a rare device.
5. **fix soon (test only): `overlap.spec.ts:207`'s notch sizes call `ctx.newCDPSession` in WebKit** (line 213,
   added in b043fa35), which only Chromium has. This fails "the battle HUD, live/frame2, 844x390n".
   - Fix: apply the safe-area override only when `browserName === 'chromium'`, or skip those sizes elsewhere.
   - It does not change what players get, but it leaves CI red.
