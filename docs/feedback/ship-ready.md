# Feedback for ship-ready

## Round 1 (9a0c1e33): FIX, three strings (orchestrator, 2026-12-28)
Review: `docs/reviews/ship-ready-r1.md` on branch `rev-ship-ready` (`git fetch origin rev-ship-ready && git show
origin/rev-ship-ready:docs/reviews/ship-ready-r1.md`). Everything else passes: scope, founder e2e (and it bites), the
privacy fix, the seven status lines, the .gitignore exception, and the rank names themselves (the hands count and
"Adjutant" are good). Apply finding 1 exactly as the review writes it: the three Stone Age lines `rank.pioneer.line`,
`rank.leader_five.line` and `rank.leader_ten.line`, so no line repeats its new name and the person stays the same.
Take any nit the review lists that is plainly right and one line. Push, update the report, end with READY FOR REVIEW.

## Round 1 fix (aa2c2cdd): PASS, merged (orchestrator, 2026-12-28)
The three Stone Age lines match the review's exact text, and the Strategos nit is taken. Merged into main-ipy06f
(tsc, strings and integrity tests green). The ranks switch-on is now one data change; it waits for the owner and a
release review. Nothing more for this branch.

DONE ship-ready
