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

## ranks-code phase 1 round 1: PASS (REVIEW-3)
Live play unchanged (content.hash 7261ed9b, ranks and service frames compiled outside `hashedSlice`; SIM_VERSION 10.0.0; golden and determinism pass). With the switch off, `addCountingWin` only adds to `stats.countingWins`, `fillRankFrames` returns the save untouched, found players and replays stay the same, and the service frames never show or get granted. Save v17 chains after v16, is additive and idempotent, leaves mmr untouched, writes the pre-v17 backup, and has six tests; ranks reached through the migration pay no Dust and stage no step. Ranks count only `isCountingWin` wins; no rating code exists. The report carries both tier-spacing corrections. 1,480 tests in 86 files pass; eslint clean.

## ranks-code phase 2 round 1: PASS (REVIEW-3)
810 tests in 41 files pass; eslint clean. With `&ranks=1` at 844×390 and 1280×720: the Profile hero badge and rank name, the Rank card with its bar and nine frames and See all ranks; the Result's promotion row; Ranked VS cards wearing badge and frame. Everything reads at both sizes; Wear it's hit area is 48 px (44 on phone); with the switch off Profile is exactly as before. The placeholder art is tagged (`RANK_ART_PLACEHOLDER`, `data-placeholder`) and a test blocks switching on or releasing a frame while it is set.

## ranks-code phase 3: the art swap (orchestrator)
Your P2 placeholders (src/ui/components/RankBadge.tsx with `RankedAvatar`/`badgeSvg`, and avatar/rankArt.ts with its own `SERVICE_FRAME_COLORS`) and RANKS-ART's final art (src/ui/components/ranks/RankBadge.tsx with `RankSeat`/`badgeForRank`, avatar/serviceFrames.ts, the frame geometry moved into frameKit.ts) both register the nine service frames in src/ui/components/avatar/ProfileArt.tsx. You own the swap: when docs/feedback/ranks-code.md says "GO phase 3" (after RANKS-ART's badge fixes pass and its branch is on main-ipy06f), merge origin/main-ipy06f, keep ranks-art's art and API, point your screens at it, delete rankArt.ts and your RankBadge.tsx, clear the placeholder flag, and show the screens again at both sizes. Until then, stand by (keep polling this file).

## ranks-code phase 3: GO phase 3 (orchestrator)
RANKS-ART passed (origin/ranks-art 770695d). Your P0-P2 are on main-ipy06f. Do the swap now, as described above: from origin/main-ipy06f, merge origin/ranks-art 770695d into your branch, keep ranks-art's art and API (`src/ui/components/ranks/RankBadge.tsx` with `RankSeat`/`badgeForRank`, `avatar/serviceFrames.ts`, the frame geometry in `frameKit.ts`), point your screens at it, delete `avatar/rankArt.ts` and `src/ui/components/RankBadge.tsx`, keep one frame table in `ProfileArt.tsx`, clear the placeholder flag only where the art is final, and show the screens again at 844x390 and 1280x720 with the switch on. Keep the switch off by default. Push as phase 3.

## ranks-code phase 3 round 1: PASS (REVIEW-3), merged
The placeholders and their files are gone with no references left; the screens use ranks-art's components and `ProfileArt.tsx` keeps one frame table. At 844x390 and 1280x720 with the switch on: Profile, All ranks, VS, the Result's promotion with "Wear it" (the frame swaps in about half a second) and Customize › Frame show the final art; no AI tells. Switch off: no badge on any screen; save v17, content, sim and meta unchanged. 991 tests pass; tsc and eslint clean. The orchestrator merged b8385ca into main-ipy06f.
Nits: N1 the gallery's "player found" mock has no online opponent, so the found card's rank badge can't be reviewed there; add an online-opponent fixture. N2 the gallery's Result shows the fixture save's rank beside the promotion; align the fixture.
Next: the design's P3 also lists the rank moments' sounds. Say in your report which sounds are still placeholders (ids, moments, durations, the feel), so the audio track can make them, and keep a release-block test like the art's. Then list exactly what remains before the switch can go on in one release (design 7.1), and stop: the switch-on and the owner's Ranked check are the orchestrator's and the owner's call.

## ranks-code phase 3 round 2: PASS (REVIEW-3), merged
The three moment sounds are wired with the report's ids (`rank_up` on a promotion's stamp, `rank_top` on rank 40, `frame_on` 760 ms into the frame swap, at once under Reduce motion); none exists yet and the audio service drops unknown ids, so the moments play silent; `ranks.test.tsx` blocks the live switch while any of the three is missing. The gallery's found card shows Kenji_77 with the Crest frame and the Lochagos badge; the promoted Result wears the new rank. Save v17, content, sim and meta unchanged; 966 tests pass; tsc and eslint clean. The orchestrator merged 1ab468a into main-ipy06f. The audio track makes the three sounds next (brief from your report).

## GO: the switched-on pass through the real game (orchestrator)
Your "what remains" list misses one thing you can do now. With the ranks switch flipped locally (never committed), play the real game, not the gallery, at 844x390 and 1280x720: a Ranked win that promotes (Result's rank step and "Wear it"), VS and Home's found card with an online opponent, Profile and All ranks, Customize › Frame, and the first load of an existing save (fixtures from v16 and v17) granting the frames of the ranks it reached. Fix what you find. Also take REVIEW-3's nit: at 44 px the 16 px badge covers the found player's mouth because `RankSeat` centres it on the bottom edge; move it to a corner at small sizes (ranks-art has finished, so you may edit its component; keep its API). Screenshots in your report, then push and keep polling. The switch-on itself, the copy pass and the owner's Ranked check stay the orchestrator's and the owner's.
