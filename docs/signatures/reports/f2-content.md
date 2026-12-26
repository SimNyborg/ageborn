# F2-CONTENT report: drop 2's content text and renames (fix round F2)

Brief: `docs/signatures/PLAN-2.md` section 8.3, "F2-CONTENT" (with 8.1 items 4, 9 and 11-14, and section 7). Branch
`f2-content` from `f2-lead` 7d3aff8 (`main-ipy06f` e05d1e4 plus the plan) in `S/wt-sig-content`; not pushed.

## Status (newest first)

- 2026-12-26: **job 3 (F2d) is done** on X2's final matrix (sig2-745cfbe2), with GATES' static re-read, on branch
  `d2-job3`. 22 of the 25 failing named counters are renamed or dropped, with their Weak lines and nine Strong lines.
  The Hussar keeps its three (no Gunpowder card beats it). G2 reads 255 of 260. The report is
  `docs/signatures/reports/d2-job3-reread.md`, and PLAN-2 8.10 records it.

- 2026-12-25: **round 3's texts** (`f2-lead` 87e4ea3b, drop 2's hash 8fd22de2, merged): section "Job 2, round 3".
  Only the two drop-2 hash pins (`merge15.test.ts`, `signatures.drop3.test.ts`) fail, as expected: the orchestrator
  re-pins them at the merge.

- 2026-12-25: **the Sapper's lines** (item 8's fixes, `docs/design-history/item8-burrowing.md` section 3.4): section
  "The Sapper's answer and its moment". Job 3 still waits for the final matrix.

- 2026-12-25: round 2's texts are merged (`f2-lead` 6efc1d5c), with the lead's War Cry decision. **Next: job 3**, the
  G2 renames, once the lead says the matrix is final after cloud round 2.

- 2026-12-25: **job 2, round 2's numbers** (`f2-lead` 5b68f969, matrix `sig2-08564c53`, merged): section "Job 2,
  round 2". One shared string needed a decision (the War Cry's range), taken as below and flagged to the lead.

- 2026-12-25: **job 2, round 1's numbers** (the lead's `f2-lead` 72c7088, matrix `sig2-1ae4952b`, merged): the texts
  and the pinned tests follow the data. Section "Job 2".

- 2026-12-25: **job 1, the stale live texts, is done.** Job 2 (each tuning commit's numbers) waits for the lead's
  hashes; job 3 (the G2 renames) for X2's final matrix.

## Job 1: the stale live texts (live string fixes)

Every number read from the live data (`src/content/raw/gunpowder.ts`, `industrial.ts`), not from the plan's list:

| Card | Data | Key | Before | After |
|---|---|---|---|---|
| Drummer Boy | aura `attackSpeedBuff` 2,500 bp, radius 160 | `card.drummer_boy.desc` | ... attack 15% faster ... | ... attack 25% faster ... |
| Bagpiper | aura `slow` 3,500 bp on foes, radius 140 | `card.bagpiper.desc` | ... within 130 move 20% slower ... | ... within 140 move 35% slower ... |
| Mesmerist | `timeStop` every 12,000 ms, 1,000 ms (500 for Legendaries) | `card.mesmerist.desc` | Caster: every 15 s ... | Caster: every 12 s ... |
| Clockwork Tinker | `summon` every 7,000 ms, at most 3 | `card.clockwork_tinker.desc` | ... every 8 s (up to 3 at a time) ... | ... every 7 s (up to 3 at a time) ... |

- The rest of each text was already true (the Mesmerist's 1 s and "Legendaries half as long", the Tinker's three).
  Distances keep the live texts' form ("within 140", as "within 380" and "within 400" elsewhere).
- No drop overrides these texts (drop 2 gives the four only a `signature`), so live, drop 1 and drop 2 all show them.
- **A scan of every live text** that states an aura, a timer or a summon against its data
  (`S/sig-content/f1wp/livenums.mts`): these four were the only stale numbers.
- **The test:** `src/content/test/liveTexts.test.ts` reads each number from the live content (the aura's percent and
  reach, the watch's period and daze, the summon's period and count).
- `docs/decisions.md`: the entry says these are live string fixes (no rule, number or content hash changes).
- **Checks** (`S/bin/heavy.sh SIGC`): both `tsc` projects 0, `eslint` 0, vitest 11 files (the new test, the strings,
  signatures, drop 1, drop 2 and cards tests, golden, copy lint, strings, copy review, hard-coded strings): 634 passed,
  1 skipped.

## Job 2: the texts of round 1's numbers (`f2-lead` 72c7088)

Every number below read from the data on 72c7088 (`drop2.ts`):

| Key | Before | After | Data |
|---|---|---|---|
| `card.corsair.sig.desc` | ... drags the first enemy of each fight 40 into your line ... | **deleted**: the Corsair keeps today's hook (20 lu) and text; its Strong and Weak lines stay | patch: signature only |
| `card.dragoon.sig.desc` | every hit it takes is 9 weaker | every hit it takes is 3 weaker | Hardened 3 (HP 740 is in no text) |
| `card.lindworm.sig.desc` | 15% of the hit each second for 3 s | 4% of the hit each second for 3 s | Burn 400 bp, 3,000 ms |
| `card.steam_driller.sig.desc` | 30% more per hit, up to ×2.5 | 20% more per hit, up to ×2 | Focus 2,000 bp a step, cap 20,000 (damage 32 is in no text) |
| `formation.square.rule` | braced and 50% harder against the attacker, but they fire and move at half speed | braced and 100% harder against the attacker, but they move at half speed | `vsChargeBp` 10,000, `fireRateBp` 10,000 (no fire penalty), `speedBp` 5,000; the trigger (200) is in no text |
| `kw.spotting.rule` | Its marks let mortars and cannon shell the target from further away. | Mortars and cannon fire at what it marks first, even from a little beyond their range. | 6c6e8cf: a mark draws a spotter's fire; `extraLu` 100 |
| `card.flare_spotter.sig.desc` | ... and mortars and cannon reach them from 100 further away. | ... and mortars and cannon fire at them first, even from 100 further away. | as above; the mark's 20% unchanged |
| `card.flare_spotter.strong` | Letting the Trench Mortar shell a marked target beyond its range. | Turning the Trench Mortar onto a marked target first, even beyond its range. | |

- No text change needed: the Powder Monkey (HP 340), the Voltigeurs (HP 50; Backstep unchanged, its text already
  says 60 and 5 s), the Dispatch Rider (HP 385), the Steam Tractor (damage 78: its text names no number), the Iron
  Mantlet (Cover 2,050 bp: its text names no percentage), and the unchanged cards.
- Each changed number stays a one-word edit: the strings test builds every number from the data (`pct`, `secs`, the
  Square's `pct(vsChargeBp)`), so the next round's numbers fail the test until the word changes.
- **The pinned tests** (`signatures.drop2.test.ts`): the patch-scope test allows `hp` (F2's G1 tuning; each `hp` must
  differ from today's); the Square's, Burn's, Focus's, the Dragoon's Hardened, the Iron Mantlet's Cover and the Steam
  Tractor's damage (65 → 78) pins follow the data; the Corsair keeps today's abilities and text and leaves the
  changed-text list; the numbers test checks that the Square's rule names no slower fire and that Spotting's rule and
  the Flare Spotter's text say the guns fire at a mark first.
- The two roster tests the lead asked about ("keeps every drop-1 card", "keeps a levy plain") pass on 72c7088.
- **Checks** (`S/bin/heavy.sh SIGC`): both `tsc` projects 0, `eslint` 0, vitest 36 files (`src/content`, the copy and
  string integrity tests, golden, the card detail, keyword chip, tray and caption tests, GATES' drop-2 and static
  tests): 1,031 passed, 1 skipped.

## Job 2, round 2 (`f2-lead` 5b68f969)

| Key | Before | After | Data |
|---|---|---|---|
| `card.grand_marshal.sig.desc` | Every 10 s he orders the advance ... and he calls a cannonball onto the nearest enemy within 400 just as often. | Every 8 s he orders the advance ... and every 10 s he calls a cannonball onto the nearest enemy within 400. | War Cry 8,000 ms; the call-in keeps today's 10,000 ms, so "just as often" became false |
| `kw.warCry.rule` (shared by drops 1 and 2) | Every 9-12 s it calls out ... | Every 8-12 s it calls out ... | drop 1's criers 9, 10 and 12 s; drop 2 adds the Marshal at 8 s |

- **The War Cry's range is a shared string.** "9-12 s" is wrong for drop 2's Marshal; "8-12 s" is true for every
  crier of both drops (drop 1's three lie inside it), so it names no number that is wrong for one drop. The drop-1 test
  now builds the range from the criers of both drops that show the rule. **The lead's decision: keep "Every 8-12 s"**
  (true for every crier in both drops; a per-drop key is not worth a mechanism).
- **Momentum's +25% pace** (drop 2's Cuirassier and Steam Golem): no text names the pace (the cards say "faster",
  `kw.momentum.rule` "it moves faster"), so nothing changes; a new test pins that the shared rule names no percentage.
- No text change: the Voltigeurs' damage 18, the Highlander's HP 330, the Iron Mantlet's Cover 1,500 bp (no text names
  them).
- **Pins:** the two chargers' `chargeSpeedBp` 2,500, the Marshal's War Cry 8,000 ms, the Iron Mantlet's 1,500 bp; the
  Marshal's call-in period read from its own `callStrike`.
- **Checks:** both `tsc` projects 0, `eslint` 0 (the drop-1 and drop-2 tests), vitest 36 files, 1,031 passed, 1 skipped.

## Job 2, round 3 (`f2-lead` 87e4ea3b)

| Key | Before | After | Data |
|---|---|---|---|
| `card.powder_monkey.sig.desc`, `card.dispatch_rider.sig.desc` | their raider texts | **deleted**: the owner held both raiders back (option b); each shows today's text under its Raider chip, and its Strong and Weak lines stay | `HELD_BACK` holds both |
| `card.steam_golem.sig.desc` | After a clear run it charges: faster, and its piston punch ... | After a clear run it charges: its piston punch deals double and knocks back. ... | `chargeSpeedBp` 0 (today's pace) |
| `kw.momentum.rule` (shared by drops 1-3) | ... it charges: it moves faster and its first hit deals double. ... | ... it charges: its first hit deals double. ... | drop 1's chargers +50%, the Cuirassier +25%, the Golem 0: the pace is left to each card's line |
| `card.grand_marshal.sig.desc` | Every 8 s he orders the advance ... | Every 7 s he orders the advance ... | War Cry 7,000 ms (the call-in keeps 10 s) |
| `card.armoured_car.sig.desc` | every hit it takes is 12 weaker | every hit it takes is 11 weaker | Hardened 11 |

- The Iron Mantlet's HP 380 is in no text (its card detail shows the HP from the data).
- `kw.warCry.rule` already names no number on this tree (drop 3's rewording), so the Marshal's 7 s needs only his line.
- **Tests** (`signatures.drop2.test.ts`): the Golem pinned at pace 0 and the Cuirassier at 2,500; the two raiders keep
  today's rows and text with their raider family, and leave the changed-text list; the Marshal's 7,000 ms and the
  Armored Car's 11; and a new rule: across drops 1-3, a Momentum card's own line says "faster" exactly when it charges
  faster, and the shared rule names no pace. In CONTENT-3's `signatures.drop3.test.ts` one minimal edit: its exact pin
  of `kw.momentum.rule` takes the new wording.
- **Checks:** both `tsc` projects 0, `eslint` 0 (the drop-2 and drop-3 tests), vitest 41 files: 1,137 passed, 1
  skipped, 2 failed (the two drop-2 hash pins, 05253a87 → 8fd22de2, the orchestrator's).

## The Sapper's answer and its moment (item 8 section 3.4)

Measured in item 8: a Riveter wall held 80 lu out lets the Sapper come up behind it, and "kept at your gate" reads as
"near the gate". No rule or number changes.

| Key | Before | After |
|---|---|---|
| `card.sapper.weak` | Melee troops kept at your gate, such as the Riveter or the Coal Miners, and gate turrets. | A melee troop standing at your gate as it comes up, such as the Riveter or the Coal Miners. Train one when the ground cracks. |
| `hint.sig.tunnel` (`tutorial.en.json`; UI-2's file, edited as the copy owner) | Tunnel: a Sapper is coming up at your gate. Meet it there with melee or a gate turret. | Tunnel: an enemy is coming up at your gate. Train a melee troop now to block it. |

- The copy pass on item 8's proposal: the Weak line drops its "Weak:" (the card shows the label), keeps the two named
  counters, and follows the Powder Monkey's form (who stops it, then what to do); "as it comes up" avoids a second
  "when". The gate turrets leave the line: item 8 makes the timed melee troop the answer to teach, and the line stays
  one thing. The caption is item 8's text as proposed: it fits the copy guide's signature-hint form
  ("<Keyword>: <what it does>. <its answer>.") and names no card, so every tunneler (the Samurai Wall Miners later)
  can show it.
- **The test** (`signatures.drop2.test.ts`): the Weak line says "standing at your gate as it comes up" and "when the
  ground cracks", never "kept at"; the caption starts with the keyword's name, says "at your gate" and "Train a melee
  troop now", and contains no card's name. No test pinned the old wording.
- **Checks:** both `tsc` projects 0, `eslint` 0, vitest 36 files (`src/content`, `src/tutorial`, the copy and string
  integrity tests, golden, the card detail): 1,028 passed, 1 skipped.

## Commits

| Commit | What |
|---|---|
| a41cd51 | Job 1: the four live texts, the test, the decisions entry, this report |
| db28c7a | Merge `f2-lead` 72c7088 (round 1's numbers, matrix `sig2-1ae4952b`) |
| 5aa304b | Job 2: round 1's texts and pinned tests |
| (fast-forward) | `f2-lead` 5b68f969 (round 2, matrix `sig2-08564c53`; it already held 5aa304b) |
| 34fee991 | Job 2: round 2's texts and pinned tests (merged by the lead as `f2-lead` 6efc1d5c) |
| 6baa315b | The lead's War Cry decision in this report |
| af7b44c9 | The Sapper's Weak line and the Tunnel caption (item 8 section 3.4) |
| (fast-forward) | `f2-lead` 87e4ea3b (round 3; it already held af7b44c9) |
| (next) | Job 2: round 3's texts and pinned tests |
