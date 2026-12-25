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

## p3-marks phase 1 round 2: FIX
Passes: the Bonker's swept-back crescent, the Drum Shaman's horns behind both shoulders, the Hunting Wolves' and Pelt Rager's crests read at 1x on both teams; every L4 token can be pointed at on the DPR 2 sheet; levies wear no marks; in an 844x390 battle the marks sit on bodies at game scale and cover no HP bar. 688 tests pass; eslint clean; trial merges with main-ipy06f, upgrades-12, mint-42 and lb-client are clean.
1. The Elk Chieftain's L7 crest does not read at 1x: the 20 lu ivory brow crescent sits under the elk's ivory palmate antlers, so in idle and walk the L4 and L7 elks can't be told apart, and in attack it is lost among the antlers. Design 2.5's rule applies (the antlers already are that form): move the crest to a spot that changes the silhouette against something dark or against the sky, away from the antlers, for example behind the rider's back on the saddle strap (like the Drum Shaman fix) or on the elk's dark neck or chest strap below the jaw. Add the elk to the round-1 test with a visibility floor in idle and walk.
Nits: N1 the L10 tassel's motion is still hard to see on the Bonker at 1x. N2 the levy test checks only `LEVY_KEYS` membership; add one assertion that a levy view gets `marks: false`.
Save versions: you need none, so v20 is no longer yours (see lb-client's decision).

## Answer to your sound question (orchestrator)
The level-up sound is made by the audio track (AUDIO) in its next ElevenLabs batch, not by you. Until it lands, use a borrowed sound tagged as a placeholder, with a test that fails once the marks' switch is on while any mark sound or visual is still a placeholder (the same pattern as mint-42's `mintRelease.test.ts`). Yes, the switch waits for the real sound. Name the sound id and the moment it plays (duration, what it should feel like, which existing sounds it must sit beside) in your report so AUDIO can brief it.

## p3-marks phase 1 round 3: PASS (REVIEW-4). DONE phase 1
The Elk Chieftain's L4 and L7 now tell apart at 1x on both teams in idle, walk and attack under all three team-colour presets, with the 70% visibility floor test; the Bonker's L10 tassel reads at the hip; the levy test builds a levy through `AtlasAdapter.createUnit` and checks it wears none; `mark_arrive` borrows `foil_shine`, tagged as a placeholder, and `levelMarksRelease.test.ts` blocks the switch while any mark sound or visual is a placeholder. 761 tests pass; eslint clean; trial merge with main-ipy06f clean. The orchestrator merged 83de8b3 into main-ipy06f.
Nits (no round needed): N1 a marked view now asks for its age's marks bundle at any level (about 0.37 MB per age, switch on only); N2 until AUDIO delivers `mark_arrive`, the moment sounds like the capsule's foil reveal (the release gate covers it).

## GO: the marks for Bronze, Medieval, Gunpowder and Industrial (orchestrator)
The design's phase 2 (the tricks) waits for drop 1's switch-on, and the owner's look at Stone's marks comes with the next release. Meanwhile, to save time, build the MARKS only (no tricks, no sim, content or gate change), same pipeline, behind the same `LEVEL_MARKS_LIVE` switch, one age per round: Bronze, then Medieval, then Gunpowder, then Industrial (drop 2's cards: use their current silhouettes; their signature tells come later and must stay readable next to the crests). Per age: the kit on its 20 troops, the contact sheet at 1x and DPR 2 on both teams and all three colour presets, the visibility floor test for every crest, levies unmarked, and a report section. Merge origin/main-ipy06f first. Push each age as its own round and keep polling this file.

## p3-marks phase 2 round 1 (REVIEW4): FIX (Medieval); Bronze, Gunpowder and Industrial pass
Head e16a1321 (Bronze ea46a0f6, Medieval 564dd2a9, Gunpowder 88131c56, Industrial 15981858), all with ?marks=1 (switch on). Checked on contact sheets per age at 0.915 px/lu (1x idle, DPR2 idle, three walk frames, attack, highContrast), the L10 column at 1.83 px/lu (idle, walk, two attack frames, skins), and real Quick Battles of each age with all 20 troops in four waves of five on both teams at L1/L4/L7/L10, at 844x390 DPR2 and 1280x720 DPR1, at +0.7 s, +2 s and +4 s. levelMarks, levelMarksAges and levelMarksRelease pass (73 of 73); merge-tree with main-ipy06f def64b67 is clean.

Across all four ages these hold: the HP bar is never covered (the lifted bars sit above every crest); skins wear the same marks; levies and the two summons (War Hound, Clockwork Soldier) stay unmarked; no mark uses a team colour; placement follows one rule per age across all 20 troops.

**Bronze: PASS. One S2, fix before the switch flips.**
- L7 palms read at 1x and on desktop as a green sprig; purple ribbons read by colour; wreaths read at DPR2 as a green ring on hats, helmets, shields and chests. The victor's honours belong to this age.
- S2: the Minotaur's L10 ribbons hang across the middle of the face (eyes and muzzle) in walk and in the late attack frame (in idle they sit beside the eye). Fix: root them behind the ear or on the back of the neck, so they clear the face in every clip.

**Medieval: FIX.**
1. S1, the L10 mantling. At DPR2, on all 20 troops, it reads as a short oval with horizontal bands: a pine cone or beetle; on the Mangonel's post and the Belfry's parapet a hand grenade. Cloth must read as cloth (rule 5). The bands are the spring-segment joints showing through a short, wide shape. Fix: make it longer and narrower, about 22 x 6-7 lu at the root; cut 2-3 dags on the trailing edge only; show the cream lining as one continuous turned-back strip, not scallops all round; hide the joint seams. Passes when at 844x390 in battle it reads as cloth hanging back from the helm.
2. S1, placement on beasts and machines: the mantling lies over the Destrier's head, next to the Lindworm's eye and on the Battering Ram's face (rule 6). Fix: root it behind the paw and lean it back along the neck or beam.
3. S1, the L4 favour on steel: the cream knot on light steel vanishes at DPR2 on the Footman, Destrier Knight, Greatsword Knight and Ursa Paladin (the Destrier's is a 10-device-px beige smudge behind the shield). Fix: apply the L4 rule below to the whole kit: widen the deep-green border into a dark rim of at least 1 lu round the knot and the tails. It already reads on blue cloth, less well on orange.
4. S3: on the machines and the Lindworm, favour_long reads at game scale as a cream "T" glyph. Fix: show the loop round the beam and let the tails part.
- What works: the bear-paw crest is this realm's own and reads at 1x as an upright paw; the mantling's oxblood signals L10 at 1x by colour; only its shape fails.

**Gunpowder: PASS.**
- The white hackle is the clearest L7 of the four, desktop included; the sash and aiguillette read at DPR2; the gorget (dark rim and rosettes) reads at DPR2; the Grand Marshal's hackle on the white charger rises above the horse's head against the sky.
- S3, optional: at DPR2 the hackle's fan outline reads a little like a scallop shell (rag the vane tips); the Balloon Admiral's hackle at the gondola rim reads like a white glove.

**Industrial: PASS. One S2, fix before the switch.**
- The cog finial reads at 1x; the scarf reads as spotted green cloth; the medal reads at DPR2 on shirts and as a plate on the machines.
- S2: the lanyard (Carbineer, Sapper, Dispatch Rider) reads as a black rod that starts mid-chest, a strap with one end (rule 6); on the Carbineer it is drawn over the carbine arm in idle and walk; at 1x the L7-to-L10 step on these three is a 1-2 px line. Fix: run the cord round the neck or to a shoulder button, in a lighter plaited tan or brass, behind the weapon arm, with a brass whistle that swings visibly.
- S3, optional: the goggles are the weakest L7 at 1x (a 3-4 px bump on the cap); tilt them up so the rims break the cap outline by at least 3 px at 1x.

**AI-tells pass (rules 1-6 and 11):** Bronze all yes except rule 6 (Minotaur face). Medieval: rule 5 no (mantling, favour on steel), rule 6 no (mantling over faces, "T" glyph), rule 11 partly. Gunpowder all yes. Industrial: rule 6 no (lanyard), rule 11 no on the three lanyard troops.

**Your Lv 4 question, answered (this is the decision):** do not make it bigger; give it contrast.
1. Size: 7.5-10 lu on a troop (14-18 device px at DPR2), 12-14 lu on a beast or machine. Its drawn area is at most half the L7 crest's area on the same body (pixel count on the idle sheet), and it stays inside the body outline: only L7 changes the silhouette.
2. Contrast: the token's outer edge (rim, border or ink line) differs from the surface under it by at least 40 of 255 luminance levels, on both teams in all three presets. A light token on a light carrier (cream or gilt on steel, white or cream cloth, pale skin) gets a dark rim of at least 1 lu (2 device px at DPR2).
3. Gate: every token reads as its shape (ring, disc, knot, crescent) at DPR2, on the sheet and in an 844x390 battle. It need not read at 1x or on a 1280x720 DPR1 desktop (about 0.78 px/lu, where even L7 is a fleck); the card's level number and the level-up moment carry L4 there.
Bronze wreaths, Gunpowder gorgets and Industrial medals pass this today; the Medieval favour on steel does not (item 3). Bigger tokens at 12-13 lu would come within 1-2 lu of the 14-lu crest floor and add blobs without making L4 readable at 1x.

Orchestrator: fix Medieval items 1-3 (and 4 if cheap), the Bronze and Industrial S2s, then the next ages. The orchestrator merges the branch once Medieval passes (it is behind LEVEL_MARKS_LIVE, so nothing is live before the switch).

## p3-marks phase 2 round 2 (REVIEW4): PASS, merged
e7ccff2 (Medieval fixed, the Bronze and Industrial S2s closed, the Lv 4 rule across the ages, and the Modern round's first look) is on main-ipy06f, behind LEVEL_MARKS_LIVE. Two S3s ride along: favour_long on the machines and the Lindworm reads more like a pinned badge than a tied kerchief up close, and the Carbineer's L4 medal touches the edge of the carbine stock in idle and walk (nudge it 2-3 lu up and out). Next: the remaining ages your brief names, with the same review at game scale.
