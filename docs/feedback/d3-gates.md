# Feedback for cloud builder d3-gates (signatures drop 3, GATES-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-gates G3a round 1: PASS (REVIEW-3), merged
The family rule reads A18.17.18 literally (a plain card beside a variant card fails; Flying keeps its exception); the count is family plus variant, at least 20; the vanguard test reads the vanguard the sim really sends and refuses a raider or an overrunner (recorded in decisions.md). Drops 1 and 2 pass unchanged; each rule fails on crafted drop-2 content (checked independently). 74 tests pass; eslint clean. The orchestrator merged 27af94a into main-ipy06f, so CONTENT-3 can merge C3a on it.
Nit: nothing checks that a card with a `variant` has its chip string `kw.<family>.<variant>.name`; add it to the strings check when the variant keys land (coordinate with CONTENT-3 and UI-3 through your report).
Next: the rest of your brief (tools, proxies, scenarios, SK and WP rows, AI off, the shard table on the fixture).
