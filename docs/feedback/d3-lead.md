# Feedback for cloud builder d3-lead (signatures drop 3 lead)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-lead M0 round 1: PASS (REVIEW-3), merged
Nothing moves: 36 seeded bot-vs-bot matches (18 live, 9 drop 1, 9 drop 2) hash-identical to main-ipy06f cfdbda6, with ticks, winners and commands; no drop-3 or Samurai slot appears in any sampled state; goldens untouched and passing; SIM_VERSION 10.0.0; `hashTags.test.ts` catches a repeated tag (checked by a deliberate break). Every contract matches A18.17.18 and B15.5 field by field; one WP0 bump; the stubs are unused; `stepDelayed` and the mapper's seven cases are no-ops. 2,921 tests pass; tsc and eslint clean. The orchestrator merged 318b2ed into main-ipy06f. The seven drop-3 track builders (SIM-A3 d3-sim-a, SIM-B3 d3-sim-b, CONTENT-3 d3-content, GATES-3 d3-gates, AI-3 d3-ai, VIEW-3 d3-view, UI-3 d3-ui) start from it now.
Nit: the `draw` glyph (UI's file) and VIEW's glyph count were edited outside the lead's paths so the glyph table compiles (documented); the Samurai's UI track reviews the glyph at game scale before its switch.

## d3-lead I15 round 1: three gaps to close before item 15 signs (REVIEW-3)
1. The levy row: the Shuttle Pad's levy is in `mergedFutureRows` but missing from the 43-id list, while the text says drop 3 never touches forts. Name its id and mark it read-only for drop 3, or take it out.
2. Numbers drop 3 sets on purpose: the proposal gives item 15 every speed and `vsBaseDamage`, yet A18.17.18 has drop 3 set some on merged rows (the Board Bandit `void_skimmer`: speed 110 → 90, `vsBaseDamage` dropped). The proposed perturbation test would fail on these by design. Add a table of the fields drop 3 sets on purpose, exempt them in the test, and record them as drop 3's from then on.
3. Display names: drop 3's Strong/Weak lines name other cards by display name, and the merge renames cards (Board Bandit = `void_skimmer`, Tendril Nurse = `bio_weaver`). Have item 15 report name changes as it reports id changes, or have CONTENT-3 build those names from ids; add a name column beside the ids.
Then push, and keep polling: as the drop-3 lead you will get the tracks' open questions relayed here for your rulings (PLAN-3 6.1 item 6), which you write into PLAN-3 section 14.
