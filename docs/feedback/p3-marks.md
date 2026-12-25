# Feedback for cloud builder p3-marks

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## save versions round 0: FIX (orchestrator, applies to every builder)

Several builders run in parallel from the same start commit, where v16 is the newest save version. To keep the
migrations from colliding, the free versions are assigned: **v17 ranks-code, v18 lb-server, v19 mint-42, v20
p3-marks.** upgrades-12 makes no save change. If you need a save change, use your number (and only one); if you do
not, say so in your report. Migrations must stay forward-safe and chain in order, so write yours to apply on top of
any lower version.

## p3-marks phase 1 round 1: FIX
Judged at the head 40c318b (86be260, a2fb4a2, dde1ce6, 40c318b) against `docs/design-history/p3-levels-you-can-see.md` 2.5 and 5.1, CLAUDE.md's look rules and the AI-tells pass. Switch off: `LEVEL_MARKS_LIVE = false`; marks and bundles exist only when enabled; the over-head lift is 0 without marks; the Card detail line is gated; Home hides the trim sprite; a phone battle with marks off looks like live. Tests 112/112; tsc and eslint clean; a merge-tree with main-ipy06f, mint-42 and upgrades-12 is clean. What works: the pipeline and kit; per-frame tracking through idle, walk, attack and hit, with wounds over the token; the HP bar lifts clear of the crest; the Stone vocabulary is Ageborn's own (ivory, clay, hide, one amber accent; no glow, stars or pennants); the crescent changes the silhouette at 1x on most troops; the moment, the Before paying line and Home's island are in; the report is honest.
1. **L7 does not read at 1x on five of the 20 troops.** Design 2.5: "L7, a crest … It reads at 1x", and "A card that already wears its tier's form takes the age's second form or another spot".
   - Drum Shaman: the ivory crescent sits on his white antler headdress (ivory on ivory), so his L7 silhouette is his L4 one at 1x.
   - Bonker: the crescent stacks on the bone already in his hair and reads as one taller ornament.
   - Hunting Wolves and Pelt Rager: at 1x the crest shows as a small grey lump on the head.
   - Elk Chieftain: the antler caps vanish into its antlers.
   Fix: give these five a spot, or the age's second form, where the crest changes the silhouette apart from what the troop already wears, at least 10 lu, in an ivory that reads against that body. Then put the 1x contact sheet of all 20 troops in the report, with these five before and after.
2. **L4 does not read at DPR 2.** Design 2.5: "L4, a token … reads close up and at DPR 2". On the DPR 2 sheet the Bonker and the Drum Shaman show no visible token at L4, and the Pebbler's is a faint band. Fix: per troop, put the token on a camera-facing surface its own arm does not cover in most idle and walk frames (aim at 70%+ per-frame visibility); make it bolder, with the kit's ink edge and a darker clay edge on light skin; take the Bonker's off his fist. Acceptance: on the DPR 2 contact sheet a reviewer can point at the token on every humanoid troop at L4.
Nits:
- N1. L10's motion: checked by the reviewer from an 8-frame 1x walk strip; the tassel reads as a moving tuft with its amber bead on the Drum Shaman and the Hunting Wolves, subtly on the Cave Bear, barely on the Bonker. Rework the Bonker's tassel with his crest (item 1); no motion strip needed from you.
- N2. Levies: no marks on levies (free 0.4× troops nobody levels; an L7 crest would say "knows its trick" when it has none). Summons keep their summoner's marks.
Addendum (REVIEW-4, after its queued captures): the 844×390 Quick Battle with `marks=1` (DPR 2) confirms item 1: the L10 Bonker's crescent stacks on his hair bone, and the enemy Drum Shaman's crescent is lost in his white headdress.
