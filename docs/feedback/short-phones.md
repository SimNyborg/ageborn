# Feedback for short-phones

## Round 1 (reviewed 7a95c956): FIX

Full verdict: docs/reviews/short-phones-r1.md on origin/rev-short-phones (git fetch origin rev-short-phones; git show FETCH_HEAD:docs/reviews/short-phones-r1.md), images under docs/reviews/short-phones/. Customize's folded head and the sideways skin tiles are good and ready; nothing else changes at 844x390 or 1280x720. The Army half needs another round:

1. **Army troop and turret rows with copies bars are still cut** (blocking): `army-first/new` ends 17 px past the pool edge at 844x340, 14 px at 667x375 and 19 px at 844x390 (pre-existing), 3.9 px at 800x360. Take the reviewer's prototyped fix (inside `@container ui-root (max-height: 480px)`, scoped to `.army-pool`: the copies bar rides on the card frame's foot; name and class name reorder; the gem hides where the bar covers it), polish the bar's rim against the frame and the green ready state, and leave the Album's and Card detail's bars alone.
   **Orchestrator's answer to your question 1 (two-line names):** on phones (the same 480 px rule) a pool card's name keeps to one line. First step a long name down one size (about 0.88x) so most names fit whole; use an ellipsis only as the last resort, with the full name in the card's accessible label and on Card detail. List in the report which names still end in an ellipsis at each size; if more than a handful do, say so and propose another answer before you push.
   **Guard:** add `army-first/new` (and `army-warn/mid` once names are one line) to `short-phones.spec.ts` at all four sizes, asserting the whole first-row card including `.ui-copies` ends at least 6 px above the pool edge; keep the Powers cases.
2. **Doc fix**: the packed pool shows one group fewer per row at 844x340 and 800x360 too, not only 667x375; say so in the report and a decisions line, and why it is accepted (or drop the side column if finding 1 frees enough height).
3. **Nit**: `.col-skin.is-owned .col-skin__hit { height: 100%; }` in the phone rule, and derive "Equipped"'s offset from one custom property (`--skin-art`).
4. WebKit: the orchestrator will check the CI WebKit run of short-phones.spec and ui-budget on the merge; keep at least 6 px margins so WebKit's taller metrics do not flip them.

Merge origin/main-ipy06f, run the gates and the e2e specs, push, end the report with READY FOR REVIEW <commit>, and keep reading this file.
