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


## p3-marks Future and Cosmic rounds: FIX (REVIEW, orchestrator's local review round 6, 2026-12-26)

Fix the two items below (both confirmed by a second reviewer), push, mark READY FOR REVIEW: <sha> in your report.

## p3-marks round 3 (Future and Cosmic): FIX

Reviewed commit: 7d164198 (merge of origin/p3-marks a9c78cc9 into 50048107; new since the last PASS: 87a66503 the Future round, 5d5680b7 the Cosmic round, plus the Carbineer medal nudge). The merge was clean. package-lock.json is identical to wt-orch-check, so node_modules was linked.

### Checks run
- `tsc --noEmit -p tsconfig.json`: exit 0. `-p tsconfig.node.json`: exit 0.
- eslint on the touched sources (store.ts, sounds.ts, cardDetail/levelMarks.ts, levelMarks.test.ts, levelMarksAges.test.ts): 0 errors (marks.en.json is outside the lint config).
- vitest: levelMarks, levelMarksAges, levelMarksRelease, i18n, screens/strings: 5 files, 125 of 125 pass. visuals manifest, provider, damage, matchMemory: 4 files, 911 of 911 pass.
- Diff scope: no change under src/sim, src/ai, src/meta, src/core, src/content, public/art/units or public/art/damage. The 41 unit scripts only gain `_mark_spots` (inside the no-skin branch), and carbineer.py moves its medal. Kit pages are 256x164 (Future) and 256x172 (Cosmic), within the earlier ages' range.
- Dev server on 5305 with `?dev=1&marks=1`:
  - The contact sheets at 0.915 px/lu, at 1x and DPR 2, for Future, Cosmic and Modern (idle). Also the L1 against L4 columns at DPR 2 for 14 humanoids per age.
  - Close looks at zoom 2 to 4 (idle, walk, attack) of every machine and second-form troop.
  - Frame series in walk and attack for the Walker Mech, Crab Mech, Particle Cannon, Drone Carrier, Star Legionnaire, Crystal Guard, Asteroid Golem, Star Fighter, Hover Tank, Mothership, Star Leviathan, Nova Thrower and Graviton Halberdier. The Void Skimmer and Star Mortar in idle.
  - Real battles in the capture page (real sim, real atlas views, unit HP bars on) at 844x390 DPR 2, framed at 0.915 px/lu. All 20 Future troops and all 20 Cosmic troops ran in four waves of five on both teams at L1/L4/L7/L10, captured at +0.7 s and +2 s. Neighbour battles: Modern against Future at 844x390 DPR 2, and Future against Cosmic at 1280x720 DPR 1 and at 844x390 DPR 1.
  - One Star Legionnaire L10 and one Pulse Trooper L10 tracked frame by frame through walk and attack.
- No layout code changed, so the 47 px notch check does not apply.

### What passes
- Rules: sim, content, gates, unit sheets and damage bundles are unchanged. Everything stays behind `LEVEL_MARKS_LIVE = false`. `MARKS_AGES` and `MARKED_AGES` both list all eight ages, and a test holds them together. The manifest picks up `marks.future` and `marks.cosmic` through `MARKS_AGES`. The release list has both kits as non-placeholder. The strings are in i18n. The Before paying test now expects Cosmic's line.
- Future's own material: the mint is the hardlight the age already uses (the drop-3 hardlight walls). It is drawn flat, with no glow or additive light, and always in a navy frame, so it never merges with the troops' own lights.
  - The L7 fin changes the silhouette at 1x on every humanoid, on both teams and next to Modern's scrim.
  - The vane reads as a finial on the Walker Mech, Repair Drone, Particle Cannon, Drone Carrier and Photon Knight.
  - The L4 stripe reads at DPR 2 as a dark plate with mint bars, apart from the troops' own arm stripes.
  - The L10 ribbons hang from the back and never cross a face.
- Cosmic's own material: the lilac is the age's crystal, cut into facets and set in void and gold. The cut edge keeps it readable on star-white plates and void suits, and against the moon backdrop.
  - The L7 shards read at 1x as a pale crown, also on the purple hoods (Starwarden, Warp Stalker).
  - The spire reads on the Crystal Guard, Golem, Hover Tank and Star Fighter.
  - The L4 stud reads at DPR 2 as a dark-set diamond on every humanoid I checked.
  - The chimes read as a small hanging cluster.
  - The big machines' marks read at game scale (Mothership, Leviathan, Swarm Matron). The scale-trap fix the report describes works on the Hover Tank, Mothership, Star Leviathan and Golem.
- Tracking: the marks follow the Walker Mech through its attack despite its known attack-frame mismatch. The Void Skimmer's and Star Mortar's idle look right.
- The standard matches the earlier rounds: one placement rule per age, levies and summons unmarked, no team colour in any mark.
- AI-tells pass (rules 1-6, 11): yes on the vocabulary, the copy and the material for both ages. The only failure is rule 6 (attached where it would be), on the two crests below.

### FIX items
1. **S2. The Crab Mech's vane floats in the air above its shell, in every clip, at L7 and L10, on both teams.**
   - Where: `art/blender/units/crab_mech.py` line 205, `rig.mark_spot("crest", "hull", (8.0, -2.0, 70.0), 20.5, 7, "vane")`.
   - What I saw: the vane's navy knob sits about 5 lu above the shell top, so the mint capsule hangs with clear air under it. This holds in idle, every walk frame and every attack frame. At 844x390 DPR 2 in battle it reads as a floating mint pill.
   - Evidence: `p3-marks/ev-crab-vane-battle-dpr2.png` (battle, 3x), `ev-crab-vane-idle-zoom4.png` and `ev-crab-vane-walk-attack.png`.
   - Cause: this is the same trap the report found in Cosmic. The crab is built under `rig.joint("body", "root", ..., scale=S)` with `S = 1.15`, so a crest given in char space is scaled again.
   - Fix: give the crest position in unscaled space, so the mast's root sits on the shell top. The shell top is about HULL_Z + 11 in model space, so z is about 57 before scale. Mark it "body-scaled by S" as the Cosmic scripts do. Then rerun the marks anchors pass and look at idle, walk and attack at zoom 4.
2. **S2. The Star Legionnaire's spire comes off the helmet in attack (L7 and L10, both teams).**
   - Where: `art/blender/units/star_legionnaire.py` line 377, `rig.mark_spot("crest", "head", (2.0, -2.0, 76.8), 18.0, 7, "spire")`.
   - What I saw: in walk the spire is close to the fin, but in the attack frames it stands 3 to 7 lu in front of and above the fin's point. At 844x390 DPR 2, and also at 1x, it reads as a lilac crystal hovering in front of the helmet. Attack is where a front-line troop spends most of a battle.
   - Evidence: `ev-legionnaire-spire-frames.png` (one tracked unit in battle, 3x: walk frame 5, then attack frames 13 to 19), `ev-legionnaire-spire-attack-dpr2.png`, `battle-cosmic-w1-right-2x.png` and `battle-future-cosmic-phone1x-2x.png`.
   - Cause: the root is not on the helmet. The violet fin's tip is at about (-6, 77) and its leading edge at (-2, 74) (lines 234-235), so x = +2 at z = 76.8 is several lu in front of the fin, in the air. In idle the 3/4 view hides this; once the head pitches forward in attack, the offset shows.
   - Fix: seat the root on the fin, for example at the tip (about -6, -2, 76) or on the leading edge (about -2, -2, 74). Then rerun the anchors pass and check attack, attack_b, attack_c and hit at zoom 3.
   - Consider a test that checks the crest root against the body. Neither defect is caught by the visibility floor, which counts frames where the mark is seen, not frames where it touches the body.

### Nits
- The Void Skimmer's chimes (`void_skimmer.py`, `mark_spot_at("motion", "head", -8.0, 43.3, ...)`) hang over the front of the near shoulder pad and chest, not from the back of the helmet as its docstring and the report say. The Asteroid Golem's chimes also hang in front of its near arm. Both read as small pale clusters at game scale, so this is optional. Also, the Void Skimmer's docstring says the stud is on the back plate, but the code puts it on the belt.
- The Star Legionnaire's spire tip reaches the bottom edge of the lifted HP bar in some attack frames. It does not cover the bar.
- In `MARK_ASSETS` (sounds.ts), future and cosmic sit before industrial. Age order would read better.

## p3-marks round 4 (f66f34d4) (REVIEW, orchestrator's local review, 2026-12-26): FIX

Reviewed: origin/p3-marks 7cbc0818 (the fix f66f34d4 plus the report line), against origin/main-ipy06f f6709550. Main has moved on to f95ca19b since then, with docs only. package-lock.json matches main, so node_modules was linked. Evidence is under `rev7/marks/` in the orchestrator's scratchpad.

Both round 3 items are fixed. The verdict is FIX for one reason only: the branch no longer merges with main. One bundle line conflicts, and main has re-rendered 18 of the Future and Cosmic troops since the branch last merged, so the two new bundles are stale on main's sheets (item 1).

### Checks run
- Tests: levelMarks, levelMarksAges, levelMarksRelease and councilMarks pass, 4 files and 118 of 118. They also pass on a trial merge with main, which shows that no test notices stale bundles.
- JSON: all 24 files in `public/art/marks/` parse.
- Scope: f66f34d4 changes `crab_mech.py`, `star_legionnaire.py` and `void_skimmer.py` (one spot each), three bundle lines (crab_mech, star_legionnaire, void_skimmer), the order of `MARK_ASSETS` and the report. Against the merge base bebb6b7e, nothing changes under src/sim, src/content, src/ai, src/meta, src/core, public/art/units or public/art/damage, so the sim and content hashes cannot move.
- Seating, measured: for every clip frame I mapped the crest root from the bundle onto the troop's HD sheet frame and measured its distance to the body's opaque pixels. The script is `rev7/marks/tools/seat.py` (one troop) and `seat2.py` (every troop of an age).
- Seating, seen: the dev marks page at zoom 4 (L7 and L10, both teams) in idle, walk, hit and attack. The attack run covers variants A and B on screen, and the measure covers A, B and C. Then a real battle on the capture page (real sim and atlas views, HP bars on) with four Crab Mechs against four Star Legionnaires at L1, L4, L7 and L10. I captured it at 844x390 DPR 2, 844x390 DPR 1 and 1280x720 DPR 1, from +0.3 s to +6 s, through the clash and the trading of blows.

### What passes
- **Crab Mech's vane (round 3 item 1): fixed.** The root was 4.1 to 4.8 lu above the shell in every frame. It is now on the shell top in all 64 bundle frames: idle, walk, attack A/B/C, hit and die. On screen, the navy knob sits on the top face of the shell and the mast stands up from it in every frame, on both teams. When the claw sweeps over the shell in attack B, the vane hides behind the claw, as the visibility data says it should, and comes back seated. In battle it reads as a hardlight finial planted on the shell, like the Walker Mech's and the Drone Carrier's. Evidence: `ev-crab-idle-L1-L7-L10-zoom4.png`, `ev-crab-walk-zoom4.png`, `ev-crab-hit-zoom4.png`, `ev-crab-attack-a-zoom4.png`, `ev-crab-attack-zoom4.png` (variant B), `ev-battle-844x390-dpr2-3x.png`.
- **Star Legionnaire's spire (round 3 item 2): fixed.** The root now sits inside the violet fin in every frame of every clip, about 6 lu below the point. The spire's gold collar overlaps the point, so the crystal rises out of the helmet's tip. It stays there when the head pitches in attack and recoils in hit, on both teams. At game scale it reads as a crystal finial on the mitre, the same crystal as the shards on the other troops, and it extends the silhouette rather than fighting it. Evidence: `ev-legionnaire-idle-L1-L7-L10-zoom4.png`, `ev-legionnaire-idle-zoom4.png`, `ev-legionnaire-walk-zoom4.png`, `ev-legionnaire-attack-zoom4.png`, `ev-legionnaire-hit-zoom4.png`, `ev-battle-844x390-dpr1-3x.png`, `ev-battle-1280x720-3x.png`.
- Round 3 nits: the Void Skimmer's chimes now hang from the back of the helmet band (`t-skimmer-l10.png`). The `team=True` on that spot is the probe's surface flag, not a team colour. `MARK_ASSETS` is in age order. The builder's answer on the stud docstring is fine.
- AI-tells pass (rules 1-6 and 11), Future and Cosmic as a set, on the branch's own sheets: yes on all of them. Rule 6 (attached where it would be) now holds for the vane and the spire. Each kit keeps one placement rule, levies and summons wear no marks, and no mark uses a team colour. After a merge without a rerun, rule 6 fails again in hit and die (item 1).

### FIX
1. **S2. Merge main and re-measure the Future and Cosmic marks on main's sheets.**
   - Where: `public/art/marks/future.json`, `public/art/marks/cosmic.json` and `public/art/marks/industrial.json`.
   - Problem, part 1: `git merge-tree` with origin/main-ipy06f conflicts in `industrial.json`, on the Carbineer's line. The branch re-measured it for the medal nudge. Main re-measured it in motion-lib's merge (a95d0ccb, merged as d8778582), after re-rendering the Carbineer. Neither side alone is right.
   - Problem, part 2: motion-lib batch 1 re-rendered 18 Future and Cosmic troops after bebb6b7e, the branch's last merge. Their idle, hit and die changed: Android Pair, Barrier Trooper, Crab Mech, Hover Bike, Needle Gunner, Photon Knight, Pulse Trooper, Rail Gunner, Walker Mech, Asteroid Golem, Crystal Guard, Graviton Halberdier, Hover Tank, Ion Ranger, Moonlings, Nova Thrower, Star Legionnaire and Void Skimmer. The branch's bundles were measured on the old frames. The frame counts still match, so nothing fails, but on main's sheets the crests leave the body:
     - In hit: Ion Ranger 7.1 lu, Void Skimmer 5.5, Asteroid Golem 4.3, Android Pair 2.9, Nova Thrower 2.7, Needle Gunner 2.3, Pulse Trooper 2.3, Moonlings 2.2. On the branch's own sheets every one of these is 0.
     - In die: 25 to 71 lu off the body on most of the 18. Examples: Crystal Guard 71, Android Pair 47, Halberdier 46, Golem 41, Star Legionnaire 35.
     - The hit poses also play as the short hit inserts over a walk, so the floating crest shows often in battle.
   - Evidence: `ev-merged-ion-ranger-hit-float.png` (trial merge: the L7 shards hang about 8 lu above the head in main's new hit, both teams) and `ev-merged-legionnaire-die-float.png` (trial merge: the spire stays in the air while the body falls). The numbers come from `seat2.py` run on main's unit sheets with the branch's bundles.
   - Fix: merge origin/main-ipy06f (f95ca19b or newer). Do not pick a side in `industrial.json`: rerun the Carbineer's marks pass on main's Carbineer with the nudged medal spot. Rerun the anchors pass for all 40 Future and Cosmic troops on main's sheets, then look again at the Crab Mech's vane and the Star Legionnaire's spire at zoom 4 in idle, hit and die. Acceptance: the trial merge is clean, the marks tests pass, and every crest root is within 1.5 lu of the body in idle, walk, attack, hit and die (`seat2.py` measures this).

### Nits
- N1. Pre-existing, on the branch's own sheets: the Graviton Halberdier's shards (on the halberd head) leave the blade by 1 to 3.4 lu in attack_c frames 0-2 and attack frames 6-7. The Asteroid Golem's spire is 2.5 lu off in attack frame 8. These are fast frames, so it is optional. Check them after the rerun.
- N2. Add a cheap staleness test: write each unit sheet's JSON hash into its marks bundle entry when you measure it, and fail when the sheet changes but the marks are not re-measured. This would have caught item 1. It is cheaper than the touch test you considered.
- N3. For the orchestrator: motion-lib has a GO for batches 2 and 3. Once p3-marks is on main, motion-lib's pipeline re-measures Future and Cosmic marks along with its re-renders, as it already does for the other six ages. Merging p3-marks before those batches re-render more troops avoids a second round of stale bundles.
- N4. The Star Legionnaire's spire tip still reaches the lower edge of the lifted HP bar in some attack frames, and it does not cover the bar. You left this as it was, which is fine.

### Orchestrator (2026-12-26)
Do item 1 now: merge origin/main-ipy06f, rerun the Carbineer on main's sheet with the nudged medal, and rerun the anchors pass for all 40 Future and Cosmic troops on main's sheets. MOTION-LIB is re-rendering more troops in batches 2 and 3 now, so speed matters: push as soon as the re-measure is clean. Take N2 (the sheet-hash staleness test); it protects every later re-render. N1 is optional.

## p3-marks landing (round 5 + merge) (REVIEW, orchestrator's local review, 2026-12-27): PASS

PASS. p3-land 0bdb9c3a can land on main-ipy06f now.

Merge and scope:
- `git merge-tree --write-tree 6f5bd1ed 0bdb9c3a` is clean (tree d21afd62). The merged tree equals p3-land in public/, art/, src/visuals, src/render and tests/integrity.
- Against main, nothing changes under src/sim, src/content, src/ai, src/meta, src/core, public/art/units or public/art/damage. All eight damage bundles are byte-identical to main.
- Against the merge base 498b2ff4, the 42 unit scripts only gain _mark_spots, plus the Carbineer's medal move and the Holo Decoy's clear.

Seating:
- Measured with seat4.py (seat2 extended to every age and every bundle clip including pose clips, all three spots, hidden frames skipped, and the runtime's sequence-based frame index): 3,837 clip-spot rows.
- Future: 0.0 lu everywhere. Cosmic: 0.42 lu at most (Asteroid Golem's spire). Industrial: 0.0. The Carbineer's medal is 0.0 in all 15 clips. Sticky Bomber detonate and Void Skimmer board_hop are 0.
- The re-rendered Medieval, Gunpowder and Industrial march and motion-b45 troops are not stale: every entry's sheet hash matches, and the older-age data is byte-for-byte main's.

Staleness guard:
- Mutating star_legionnaire.json and carbineer.x.json made levelMarksStale.test.ts fail and name both units. After restoring it passes 9 of 9.
- It misses pose sheets (N1).

Gates:
- typecheck and lint exit 0.
- vitest on tests/integrity, src/visuals, src/render and cardDetail, plus the content pin tests: 162 files, 5,753 passed, 1 skipped.
- The marks tests: 129 of 129.
- The pins hold: 7261ed9b, d20a3fe7, 30643b66 and 49d39cb0.

Seen:
- Dev marks page at zoom 4, L7 and L10, both teams: Cosmic die and hit, Carbineer, Pikeman, Fusilier, Sticky Bomber detonate, Void Skimmer board_hop, Barrier Trooper shield_lock. Zoom 1.5 contact sheets of Cosmic hit and Future die.
- Two real battles at 844x390 DPR 2: Future against Cosmic, and Medieval against Gunpowder, with L7 and L10 on re-rendered troops. Marks stay seated. One placement rule per kit, and no team colour on any mark.

Follow-up:
- Eleven older-age troops (Scorpion, Bulldozer, Siege Belfry, Minotaur, Lindworm, Boulder Hurler, Herbalist, Grand Marshal, Behemoth Tank, Tankette) have marks off the body by 1.5 to 15 lu.
- Their data and sheets are identical on main, with the same numbers. I count them as an S2 follow-up before LEVEL_MARKS_LIVE turns on, not a landing blocker: holding the landing cannot fix them, and it lets motion-lib's next re-renders leave Future and Cosmic stale again.
- If check 1 is applied strictly, they are the only FIX items.

Files and cleanup:
- Verdict file: /tmp/claude-0/s/448263306536/scratchpad/rev7/p3-marks-land.md.
- Evidence and tools: /tmp/claude-0/s/448263306536/scratchpad/rev7/land5-tools/ (seat4.py, overlay.py, ovpick.py, battle2.mjs, seat4-all.jsonl, seat4-main-older.jsonl, z4/, s/, ov/, bt/).
- The review worktree is removed, the dev server was stopped by PID, and nothing was pushed.

### Nits and follow-ups
- FOLLOW-UP (S2, pre-existing on main, fix before LEVEL_MARKS_LIVE turns on; not a landing blocker). Eleven older-age troops have mark roots more than 1.5 lu off the body outside fast frames. Their bundles, scripts and sheets are byte-identical on main 6f5bd1ed, and seat4 run on main's own files gives the same numbers for all 2,895 older-age rows. The troops: Scorpion L10 ribbons (scorpion.py:281, bow_f (37,-6,64): 10-15 lu in every clip, hanging in the air ahead of the bow arm) and its L7 palm (scorpion.py:280: 4-6 lu in attack frames 1-4, 2-3.9 in die); Bulldozer L7 foliage (bulldozer.py:231: 7-9.7 lu in every clip, in the air left of the flag pole); Siege Belfry crest and mantling (siege_belfry.py:245-246: 2-5 lu in idle, walk and attack, 7.1 hit, 8.8-8.9 die); Minotaur L10 ribbons (minotaur.py:229: up to 6.2 in die, 5.3-5.8 in attack); Lindworm L7 crest (lindworm.py:477: 2.1-2.8 in idle and walk, up to 5.0 in attack); Boulder Hurler tassel (boulder_hurler.py:149: 2.5-4.1); Herbalist tassel and crescent (herbalist.py:174-175: 2.1-3.0 and 1.2-1.8); Grand Marshal hackle (grand_marshal.py:351: 1.6-2.7, 3.4 in die); Behemoth Tank foliage (behemoth_tank.py:370: 2.0-3.4); Tankette foliage (tankette.py:339: 1.4-1.9). Evidence: rev7/land5-tools/ov/pre-existing-{a,b,c}.png, s/bulldozer-idle-z2.png, s/scorpion-idle-z3-t300.png, seat4-all.jsonl and seat4-main-older.jsonl. Fix: move each root onto the part it should be tied to, rerun anchors_only.py --units <slugs> --marks, and require seat4 to read 1.5 lu or less. If check 1 is read strictly, the verdict becomes FIX with exactly these items and nothing else.
- N1. The staleness guard does not hash the pose sheets (<slug>.sig*.x.json). 33 marked units carry marks on pose-sheet clips. When I mutated void_skimmer.sig.x.json, levelMarksStale.test.ts stayed green, while it named star_legionnaire (core sheet) and carbineer (extras) correctly. Fix: add a glob of {slug}.sig*.x.json to SHEET_FILES/sheet_hash in art/blender/ageborn_art/levelmarks.py and to sheetHash in tests/integrity/levelMarksStale.test.ts, then restamp. The pose clips measure fresh today, so the restamp is safe. Do this in the first follow-up.
- N2. For the orchestrator, reported by the merger and not verified here: main still has five stale damage entries (antimatter_rifler, chrono_titan, jetpack_trooper, particle_cannon, repair_drone), and Holo Decoy's sheet predates the Photon Knight walk it builds from. Neither changes with this landing, since its damage bundles are byte-identical to main.
- N3. The review tools seat2.py and seat3.py map bundle rows to sheet frames by animation order. The runtime uses the unique-frame index (uf = meta.clips[clip].sequence[step], atlas.ts show()). On the five clips whose sequence is out of order, this reports false floats of 4.3 to 8.7 lu where the true value is 0: shield_lock on the Iron Mantlet, Barrier Trooper and Sandbag Carrier ([4,5,6,0,1,2,3]), and the Yeoman Archer's attack and attack_b ([0,1,2,3,9,4,5,6,7,8]). Use rev7/land5-tools/seat4.py from now on. It also skips frames the runtime hides (vis 36 or less) and reads pose sheets.
- N4. The Star Mortar still fails its anchor self-check in hit (pre-existing). Its marks entry is stamped and measures 0 lu.
- N5. Optional: the Amazon Rider's crest is at 1.5 lu in attack_c and hit, which is borderline.
- N6. Not run: the e2e suite and the production build. The landing changes only marks data, the two kits and four small runtime and copy files, and all of them are typechecked and tested.

### Orchestrator (2026-12-27)
PASS, landed on main-ipy06f as 724387e8 (the landing merged main four times, and the orchestrator re-measured the 18 troops motion-b45 pushes 4-6 re-rendered at the final merge; damage bundles byte-identical to main). Follow-ups for your next push, in this order: N1 (hash the pose sheets <slug>.sig*.x.json in the stamp and in levelMarksStale.test.ts, then restamp); the eleven older-age troops whose marks sit off the body (Scorpion, Bulldozer, Siege Belfry, Minotaur, Lindworm, Boulder Hurler, Herbalist, Grand Marshal, Behemoth Tank, Tankette and the rest the reviewer lists) before LEVEL_MARKS_LIVE turns on; use rev7's seat4.py approach (runtime frame index, hidden frames skipped, pose sheets) for your own measures. Merge main-ipy06f first.
