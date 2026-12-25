# Feedback for cloud builder d3-gates (signatures drop 3, GATES-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-gates G3a round 1: PASS (REVIEW-3), merged
The family rule reads A18.17.18 literally (a plain card beside a variant card fails; Flying keeps its exception); the count is family plus variant, at least 20; the vanguard test reads the vanguard the sim really sends and refuses a raider or an overrunner (recorded in decisions.md). Drops 1 and 2 pass unchanged; each rule fails on crafted drop-2 content (checked independently). 74 tests pass; eslint clean. The orchestrator merged 27af94a into main-ipy06f, so CONTENT-3 can merge C3a on it.
Nit: nothing checks that a card with a `variant` has its chip string `kw.<family>.<variant>.name`; add it to the strings check when the variant keys land (coordinate with CONTENT-3 and UI-3 through your report).
Next: the rest of your brief (tools, proxies, scenarios, SK and WP rows, AI off, the shard table on the fixture).

## d3-gates G3 round 1 (REVIEW-D3S): FIX
Checked at 046a418 (the fixture, the kinds and off variants, the event counts, AI off), against PLAN-3 6.10.
What holds:
- No `src` file is touched. The trial merge on origin/main-ipy06f (9c12174, 9f9bc0c) is clean.
- `tools/test/signatures3.test.ts`, `signatures2.test.ts` and the integrity signatures and layers tests pass (85 tests). `tsc` is clean on both configs and eslint is clean.
- Merged with K3a and K3b, the test file still passes.
- The kinds are read from content fields. The off variants drop exactly their field, and the hash rule is `<base>~<id>`. `stripDrop3` matches A18.17.18's four fields. Bots read no events, so "the primed event from AI stats" needs nothing.
1. **The AI-off test does not test the book.** "A bot with AI off decides the same…" feeds two bots built on the same off content, differing only in fields `stripDrop3` removes. That proves `stripDrop3` again, not 6.10's "decisions on drop-3 content with AI off equal those on content without drop 3's AI facts".
   - Build bot B on `sigOffContent(<fx with every drop-3 kind off>)`. That is `drop3Variant` for all seven kinds, plus `primed` and `variant` removed.
   - Keep bot A on `sigOffContent(fx)` plus `drop3OffBook`. Run both as twins on one sim, both fed the stripped observation, and assert equal commands.
   - This test does not depend on names. Today `drop3OffBook` clears only `sig3*` names. A18.17.18 and 6.5 name the facts `fuse`, `dive`, `hardlight`, `empSwitch`, `healTags`, `deathBlast`, `overrunSize` and `primed`. If AI-3 uses those names outside `units[id].sig`, the strip silently clears nothing and the current test still passes.
   - Agree the names with AI-3: they list the facts in their report (6.5).
2. **The cited request does not exist.** drop3Kinds.ts and drop3AiOff.ts point to `docs/requests/sig3-gates-hooks.md`: one line in `variants.ts`' `contentVariant` and two in `jobs.ts`. The commit has no such file. Add it with the exact diff (PLAN-3 2 rule 7).
3. **The tally credits other sources' statuses to the cycle.** Every `statusApplied stun` in an EMP tick counts as an EMP stun, and every `mark` in a pulse tick as a pulse mark. That includes Daze, Concussion Shells, a stun field, and Spotting or Painter marks. So a broken kind can still count above 0, the case lesson 19 exists for. The module doc's "one caster per side keeps these exact" is not true.
   - The sim emits a cycle's statuses right after its `abilityUsed`: per enemy, `hardlight`, then `statusApplied`, then `testudo` on a shell drop.
   - Fix: credit only that run of events, ended by the first event outside {statusApplied, hardlight, testudo}.
   - Splash staggers have the same issue. A Deckhand's or Momentum knock on a unit the shell hit as a secondary is counted. With the drop-3 splash shovers at knockback 0, require `fromX === toX` and state what is left.
4. **Pinned live and drop-2 hashes.** `LIVE_HASH` and `DROP2_HASH` were recorded on 6159b8b. They pass now only because F2's round-2 numbers do not reach a 3,000-tick Full War. Any later live or drop-2 number change fails this test on someone else's merge. SIM-B3's identical pin already fails on main for that reason. GATES-3 touches no `src`, and the goldens prove the sim. Remove the block.
5. **The end-to-end count proves the age, not the rules.** A 1,200-tick Full War never leaves Stone, so the zeros hold even with K3a and K3b merged (checked).
   - Read a match that reaches the drop-3 ages: start both sides in Modern, or use a dev-spawned lane with `learn()`.
   - Once K3a and K3b are on main, assert every kind counts above 0.
   - For reference, in my combined tree 80-unit dev-spawned battles on your fixture fire fuse, dive (both shapes), EMP, the switch, marks, primed and splash staggers.
Nits:
- `tools/test/drop3Fixture.ts` and `signatures3.test.ts` are new files under F2-GATES's `tools/**`, not `tools/signatures/`. They are harmless as new files. Say so in the report, which still shows only G3a: add this push's parts.
- The tally learns cards only from `unitSpawned`. Units dev-spawned outside a step stay unknown (pulses then count 0). Document `learn()` for scripted lanes in the scenario code.
