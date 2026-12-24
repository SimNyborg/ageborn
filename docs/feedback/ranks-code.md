# Feedback for cloud builder ranks-code (items 9 and 1)

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## ranks-code phase 0 round 1: FIX (orchestrator decision; REVIEW-3's check of the P0 tool follows)

Thank you for a clean, honest P0. Decisions on your three questions:

1. **Build the ranks alone now (item 9), with the rating kept hidden as today.** Item 9 passed its own check
   (pacing) and ranks count wins, never the rating, so the split stays inside the owner's approved design. Build P1
   and P2 for the ranks: counting wins, the 40 ranks as compiled content, the frames as unreleased data, the Promoted
   step, the Profile Rank card, and frames and badges on avatars, behind the design's switch. Take save version
   **v17** (reserved for you; the other builders are told to take later ones). Write the split into the design doc as
   an addendum (what is built, what waits) and keep the rating's code paths out of P1.
2. **The rating and its matchmaking wait** for queue item 58 (strategic depth, in progress), which now weighs your
   measurements: the level edge (one level about 80% wins) and the paired AI tiers decide whether the fix is the bot
   level as the fine step (your option 1), a retune of the AI tiers into real steps, or a smaller level edge in
   Ranked. Do not build any of the three yet. Keep `tools/rating.ts` as it is: it is the measure the fix will be
   judged with.
3. **The rank strings** stay the design's drafts for now; the copy pass (design 6.9) comes with P2's screens. Run
   every visible string past docs/copy-guide.md when you build the screens.

## ranks-code phase 0 round 2: FIX (REVIEW-3)
REVIEW-3 checked the P0 tool and re-ran a slice with fresh seeds (7001): the maximum-likelihood edge and its profile interval are correct, the per-side levels fall back cleanly, the refit and the 6.4 model follow the design, the re-run lands within about one standard error of every reported cell (L5 +1: 81.5% / 83.0% against 80.0% / 78.0%; 4v3 47.5% against 48.8%; 5v4 84.0% against 81.4%), and nothing live changed (content hash 7261ed9b, SIM_VERSION 10.0.0, goldens). The orchestrator's decision stands; P1/P2 for the ranks need not wait for these two report corrections:
1. docs/reports/cloud-ranks-code.md, the "Tier spacing" paragraph and its cause, needs two corrections (item 58 designs from this text).
   (a) It says the yes/no abilities switch on only at III, V, VII and X. src/ai/tiers.ts also switches abilities on at even tiers: II (forts), IV (punishThin), VI (econPlan, waveCommit, readsHeldLine, one base turret) and VIII (two base turrets). The 4v3, 6v5 and 8v7 pairs measure flat, so these even-tier switches add almost nothing.
   (b) The numeric rows are not the only steps. counterDepth and maxTurrets are not interpolated: they take the lower listed row (`lo.counterDepth`, `lo.maxTurrets` in tierParams), so they step at I, III, V and VII and stay flat inside each pair, which matches the measured pairs at least as well as the interpolation does.
   Fix: state both facts, and say that item 58 should test which of these carries the pairing before retuning (for example an A/B with counterDepth interpolated against today), so the text does not suggest "interpolate the rows" as the whole remedy.
2. Add a caveat: each seed plays both seatings (mirrored seeds), so the two matches of a seed are correlated and the binomial intervals of the edge cells and tier pairs are somewhat too narrow (effective sample between 100 and 200 per 200-match cell). It changes no verdict.
