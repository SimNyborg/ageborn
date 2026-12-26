
## motion-b45 push 1 (e293ab23) (REV-MOTION): FIX

Batch 4a, Medieval: Friar, Herald, Alchemist, Yeoman Archer, Warhammer Sergeant, Kennel Master, Ursa Paladin (and
Panda), Battering Ram, Mangonel Cart, Siege Belfry, Lindworm (and Bone Wyrm, hit only).

What I checked:

- Scope. Only the 11 Medieval troops' sheets and scripts, `deaths_v3.py`, six new die tables, the fall-table branch in
  `check_contract_v2`, the Medieval marks and damage files, the generated tables, the scenarios file and docs. No sim,
  content or src code beyond the generated tables. Footman, Pikeman and Greatsword Knight are untouched. Merges
  cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f. No clip removed. Every walk is byte-identical in meta. Every attack keeps
  durationMs, impactAt, its sequence and its anchors, with one exception (F1). The Friar's attacks (and the five
  aimed variants) were retimed onto `attack.sling.small`; durationMs 680, impactAt 0.4265 and the impact step are
  unchanged, so this is allowed. `ready` was added to the Warhammer Sergeant and the Kennel Master.
- check_timing passes (888 sheets, 962 clips on the v2 tables). typecheck 0, lint 0. vitest `src/visuals
  tests/integrity`: 91 files, 4384 pass, 1 skipped (the level-mark tests included).
- Motion. Die and hit strips at 1:1 and x2 for all 11, and scripted battles at 844x390 (the builder's
  `b45_medieval_phone` plus my own death scenario) and 1280x720. Every death has a clear read and ends on the ground:
  the Herald reels round and drops on his side, the Friar sits hard and rocks back, the Alchemist is blown up off her
  feet and lands on her seat, the Yeoman sags over his bow, the Warhammer Sergeant goes over stiff with the hammer
  falling flat beside him, the Kennel Master heaps straight down. The bear drops onto its knees and chest with real
  weight. The three engines each break their own way (the Ram tips back, the Mangonel drops flat, the Belfry pitches
  forward onto its nose and the bridge crashes open). No two Medieval troops share a death. Hits on the heavy table
  land a step late and read as mass. At game scale the Warhammer Sergeant's fall and corpse read well in a crowd. No AI
  tells: each death is told with the troop's own prop.

### Fixes

1. **Siege Belfry, `attack_alt` (and `_up45`, `_up70`): the anchors and the frames changed.** `_alt_pose` builds on
   `_idle(0)`, and the new idle key 0 tilts the tower the other way (body r +0.6 to -0.7, the hull squash and the
   archers' z flipped). So all 12 attack_alt frames re-rendered, the muzzle anchors moved by about (+2.6, -3.0) lu,
   and the release moved from (16.8, 100.2) to (19.5, 98.0) with aimDeg 12.9 to 10.9 (`unitSheets.gen.ts`). The
   whole tower now leans back a little while the archers shoot. The contract says attacks keep their anchors, and the
   report says "anchors_only 11 of 11", which this contradicts. Evidence:
   `docs/reviews/rev-motion/b45-p1-belfry-alt-shift.jpg` (main above, push 1 below). Fix: give `_alt_pose` its own
   base pose that equals the old `_idle(0)` (keep the old key-0 values in a `_alt_rest()`), re-render, and confirm
   the attack_alt frames and the release are byte-identical to main. Keep `reuse={0: ("idle", 0)}` only if idle key 0
   still matches that rest pose; otherwise render frame 0 from the rest pose too.

### Nits

- The report does not mention the Friar's attack retiming. Please list it under the Friar in the next report.
- Ursa Paladin death: the rider lies along the bear's back but his banner stays bolt upright above him in the last
  four frames. It reads a bit like a pole planted in a corpse. A small lean of the pole with the body (say 30 to 40
  degrees) would sell the slump. Not blocking.
- The landing dust under the bear and the Battering Ram is still the row of equal round discs noted on motion-lib push
  11. It reads generic next to the hand-shaped prop work. Shared tool, so not this batch's to fix.
- The engines' deaths were hidden behind the Ursa Paladins in my game-scale runs, so I judged them from the strips.

Evidence: `b45-p1-belfry-alt-shift.jpg`, `b45-p1-die-strips-a.jpg` (Friar, Herald, Alchemist, Yeoman Archer, Warhammer
Sergeant; die then hit), `b45-p1-die-strips-b.jpg` (Kennel Master, Ursa Paladin, Battering Ram, Mangonel Cart, Siege
Belfry), `b45-p1-deaths-844.jpg` (deaths in a crowd at 844x390).

### Orchestrator (2026-12-26)
Fix F1 (the Siege Belfry attack_alt must be byte-identical to main) and take the nits with it, then carry on with Gunpowder. I merge push 1 together with the fix once REV-MOTION passes it.
