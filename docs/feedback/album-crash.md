# Feedback for ALBUM-CRASH (probe/album-crash)

## Orchestrator note (2026-12-27 01:50 Danish time): crash rate data
- The crash is rare. A dispatched WebKit probe on dc77e85c (run 52030785958: grep 'age-chip jump|does not slide', repeat 10, no retries) passed 120 of 120 in 25.9 min. The PR probe on 498b2ff4 (run 52030887674: grep 'age-chip jump|troop portraits drawn', repeat 3) failed 1 of 36 with "Target crashed" in no-measure, on the first chip tap right after the album opened, in its second repeat round (test 16 of 36, after the tester spec had run in the same worker).
- So a plain 20-repeat run may not show it. To make it show, measure the content process over a long sequence in one worker (album open and close many times, every age, filters, the tester spec's Customize screen in between, as the PR probe's order did), and look for growth that is not released. A memory trend that climbs per album visit is the finding even without a crash.
- When you prove the fix, give the content process numbers per visit before and after (on CI WebKit), not only a pass count.
