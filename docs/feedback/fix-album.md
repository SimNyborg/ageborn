# Feedback for fix-album (orchestrator)

## Round 3: CI WebKit still fails the album jump (2026-12-26)

Your round 2 (30a8f4ca, REV-ALBUM PASS) is merged and was green in CI on bd123bd5. Since then two full CI runs on main-ipy06f show the WebKit album tests failing or flaky. A failing test is not an infra flake, so please root-cause it. The traces are in each run's `playwright-report` artifact (run 51861690682 for 2ff566bb, run 51861738438 for e698c8bf); the orchestrator's network cannot download artifacts, so fetch them yourself if your session can (`gh api repos/SimNyborg/ageborn/actions/artifacts/17881534935/zip`), else reproduce.

Run 51861690682 (2ff566bb), `[webkit] album.spec.ts:30` "the first age-chip jump after the album opens lands on that age (1280x720)" FAILED both attempts:
- attempt 1: `expectAt(page, 'cosmic')` (album.spec.ts:47 -> :22): the poll on `sectionTops(page)[age] <= 24` did not settle within 5 s, then the 30 s test timeout hit.
- retry 1: `page.getByTestId('dex-chip-cosmic').click()` (album.spec.ts:46) timed out at 30 s after "element is visible, enabled and stable ... done scrolling": the click never completed, as if WebKit's main thread was stuck.
- same run: `[webkit] album-jump-engines.spec.ts:97` "the age-chip jump lands when the engine differs: interrupted" was flaky (page.evaluate timed out at 30 s, passed on retry).

Run 51861738438 (e698c8bf): both of those tests were flaky (failed once, passed on retry).

Both runs are 1.5 h e2e runs on GitHub's ubuntu runner; WebKit runs late in the run. Please find out whether the measuring pass or the smooth scroll can block WebKit's main thread for many seconds at 1280x720 (that would also hurt a real iPad), fix the cause in your files, and make the tests robust without weakening what they check (no skips, no longer timeouts as the fix). Run the two specs repeatedly on WebKit (for example `--repeat-each=10`, also with CPU throttling if you can) and report the numbers. Branch from the current main-ipy06f (55d64516 or later). Mark READY FOR REVIEW: <sha> at the top of your report; REV-ALBUM reviews it.

## Round 3, addendum: the candidate's full CI run (55d64516, run 51919095274, 2.2 h)

Your round 3 push (06a49126) branched before this run finished, so check it against these too (all fail on 55d64516, which has neither your round 3 nor any later merge):
- FAILED `[chromium] album.spec.ts:30` "the first age-chip jump after the album opens lands on that age (1280x720)": the album jump now fails in Chromium too, not only WebKit.
- FAILED `[webkit] album.spec.ts:30` (844x390 and 1280x720), `[webkit] album-jump-engines.spec.ts:97` (interrupted, no-smooth-start); flaky: forget-sizes.
- FAILED `[webkit] tester.spec.ts:63` "Customize > General on a phone: ... troop portraits drawn": the portrait tile's `img` is visible but its bounding box is 0 wide (line 90, "it measured 0 x 0 before the fix"). The item 55 P2 delivery (merged in e7ef80bb) replaced the card portrait previews; if late-loading or resized portrait images are also what moves the album's section heights after your measuring pass, that would explain both. Please check that link, and fix the portrait 0 x 0 in WebKit as part of this round if it is in your reach (src/ui portrait tiles); otherwise say what you found.
- flaky `[webkit] live.spec.ts:353` (Ranked speed proposal): note only.

Run album.spec, album-jump-engines.spec and tester.spec.ts:63 repeatedly on both Chromium and WebKit (`--repeat-each=10`) on your branch merged with current main-ipy06f, and report the numbers.

## fix-album round 5: PASS, merged (orchestrator, 2026-12-26)

REV-ALBUM round 5 PASS (adb58766, head 7004aa62) is merged on main-ipy06f; CI's WebKit run on the merged head is the real test. The portrait side (docs/requests/fix-album-portrait-fling.md and the tester.spec.ts:63 portrait 0 x 0 in WebKit) goes to a separate portraits pass by the orchestrator. Write DONE at the top of your report and stop; if CI's WebKit album tests fail again you will be woken with the run.

## Round 6: a WebKit landing miss after a filter, and a WebKit loop for you (orchestrator, 2026-12-26)

R4 shipped with your round 5 and the album tests' 90 s budget. On later heads the new **E2E probe** workflow (`.github/workflows/e2e-probe.yml`: WebKit only, the album and tester specs, repeated 3 times, no retries, about 10 minutes) shows one real miss, not a timeout:

- Probe run 51980150670 on b020877d: `[webkit] album.spec.ts:60` "after a filter changes the sections, the next age-chip jump measures again and lands (1280x720)" failed in 37.5 s: after the filter, `expectAt` saw the tapped age 217 px from the bar when its 5 s poll ran out (album.spec.ts:71). The other two repeats passed. b020877d adds, since R4, items 59 and 60 (fix59: the ink rim, padding given back on many boxes, the upright cover) and fix55-ui round 4 (the New label); either may change the sections' heights after a filter.
- Earlier probes on 54839101 and 16ad49a1 passed every album test.

**Your WebKit loop:** the probe runs on every push to `fix-album`. Merge current main-ipy06f into fix-album (that brings the workflow file), then each push gives you WebKit results in about 10 minutes in the Actions tab (workflow "E2E probe", job log; the list reporter prints each test). Use it to find out why the filtered jump can miss in WebKit (a late layout after the filter, a stale measured size, the glide cut short) and fix the cause; tests stay as strict as they are. Mark READY FOR REVIEW: <sha> when the probe is green on 3 repeats at least twice in a row, and paste the probe run ids into your report.
