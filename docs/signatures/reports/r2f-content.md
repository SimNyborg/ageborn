# R2F-CONTENT report: drop 1's fix round R2F, the content side

Brief: `docs/signatures/PLAN.md` section 10.9 (`f2-lead` 682abcab), from the R2 reviews (`docs/reviews/d1r2-ui.md`
S2-1, S2-2, S2-3, S2-5, S3-2, S3-3; `d1r2-art.md`'s cross-reference on the Raider caption). Branch `r2f-content` from
682abcab in `S/wt-sig-content`; not pushed. Item 55's copy pass (P4) owns the existing string files, so only the keys
the brief names change, and every card name is read from the content.

## What changed

| Finding | Key | Before | After |
|---|---|---|---|
| UI S2-1 | `hint.sig.shove` | ... spoils its swing. Big troops shrug it off. | ... spoils its swing. Heavies outlast it. |
| UI S2-2 | `hint.sig.cover` | Cover: shields stop straight shots at the troops behind them. Arcs and melee get through. | Cover: troops behind a shield take less from straight shots. Arcs and melee get through. |
| UI S2-2 | `card.shield_bearer.sig.desc` | ... javelins and sling stones glance off. ... | ... javelins and sling stones land softer. ... |
| UI S2-2 | `card.footman.sig.desc` | ... arrows and crossbow bolts stick in the wood. ... | ... arrows and crossbow bolts lose their bite in the wood. ... |
| UI S2-3 | `card.discus_thrower.strong` | Rhodian Slingers and Hoplite lines: each discus skips to a second enemy. | Rhodian Slingers and supports at the back: each discus skips to a second enemy. |
| art cross-ref | `hint.sig.raider` | Raider: runs past shooters to your base. Block it with melee. | Raider: runs past shooters to the base. Melee troops block it. |
| UI S3-3 | `card.scorpion.sig.desc` | ... skewers up to 3 in a row. ... | ... skewers up to three in a row. ... |
| UI S3-2 | nine drop-1 card texts | "for 2 s", "every 9 s" | a no-break space before the unit ("2 s" with U+00A0, as `paths.en.json` writes it) |
| UI S2-5 | `warPath.teach.runUp` (new) | Stone L2's tip "The enemy rushes: Hold, then Charge." | drop 1's tip "The enemy rushes: Hold at the flag, then Charge. The run-up builds only on Charge." |

- **The Stagger caption** says what the sim does: every target is staggered (drop 1 pushes nobody), and Heavies win by
  outlasting the spoiled swing, which is the Weak lines' wording.
- **Cover** is a 25% cut (`bp` 2,500), so the caption and the two shield texts say the hit is softer. The Hide
  Shield's "thud into the hide" stays: a thud is not a stop. REVIEW round 6 (S3-2): the seven drop-1 Weak lines that
  named a Cover card with "blocks" now say the shot lands softer too ("Footman (its arrows land softer)").
- **The Discus Thrower** scores 70.2 against the Rhodian Slingers and 100 against the three Bronze supports, 18.5
  against the Hoplite (`counters.sig1.json`, sig1-b0c59377), so its Strong line names those, not the Hoplite.
  **Corrected (REVIEW round 6, S3-1):** no "Weak vs Infantry" row comes back. Drop 1's measured Weak vs cards (the
  Yeoman Archer, Cretan Archer and Atlatl Thrower) are all Ranged, so the class table gives the card no Weak class
  row before any line is read, and the old line hid nothing. The card detail and the Album tip show "Strong vs
  Support" only (`detailCounterClasses`; `src/ui/screens/cardDetail/test/signatures.test.tsx` pins it). An Infantry
  row would be a counter-data change that moves the content, so it goes on the post-switch list.
- **The Raider caption** fires for either side's raider (`raidPast`), so it names no side's base. The Plunder caption
  (`hint.sig.raiderPlunder`) fires only for an enemy raider and keeps "your base".
- **The no-break spaces** go in the nine card texts drop 1 owns (`card.<id>.sig.desc` of the Aulos Piper, Beast
  Caller, Belly Bowman, Bolas Thrower, Crossbowman, Elk Chieftain, Kennel Master, Longbowman and Ursa Paladin). Five
  live texts that drop 1 shows unchanged also carry "N s" (the Alchemist, Cave Bear, Herald, Rockfall Shaman and
  Warhammer Sergeant): they are item 55's keys, not named in the brief, so they wait; a `t()` rule for
  `/(\d) (s|%)\b/` (the review's other fix) would cover every string at once (SIG-UI).
- **The War Path teaching node** is built as a meta patch:
  - `MetaPatch.warPathLevels` (`src/content/raw/signatures/index.ts`): per level id, `teaches` and `botLevel`, applied
    in `applySignatures` like the plan swaps; an unknown level id or a bot level that is no card level (an integer of
    at least 1) throws.
  - `drop1.ts` sets `wp.stone.l02` to `teaches: 'runUp'`; the level sheet already renders `warPath.teach.<id>`.
  - The same field carries the War Path line's bot levels, which SIG-LEAD sets after GATES' reads. For GATES: the WP
    rows take a level's tier and bot level from the content they play, so a drop's `botLevel` patch would also move
    the live row unless its live jobs read the level from the live content (the F1 note in `f1-wp.md`).
  - The meta patch moves drop 1's content hash and, through it, drop 2's: the orchestrator re-pins both in
    `merge15.test.ts` and `signatures.drop3.test.ts` (the brief). No unit, economy or battle number changes.

## Tests

- `src/content/test/signatures.warPath.test.ts` (new): Stone L2 teaches `runUp` with drop 1 and `stance` live; the
  tip's words; a drop moves only the fields it patches, level by level; every level's tip has a string, live and in
  drops 1-3; a bot-level patch applies without touching the inputs; an unknown level and a bad bot level throw.
- `signatures.drop1.test.ts`: a new test for the R2F wording (the Stagger, Cover and Raider captions, the two shield
  texts, the Discus Thrower's Strong line, no "N s" without a no-break space in drop 1's own card texts); the numbers
  test's `secs` writes the no-break space; the Scorpion's count is a word; the War Cry check across drops reads past
  the no-break space (drop 2's and the live lines keep a plain one).

## Checks

- 2026-12-25 23:20-23:30 UTC through `S/bin/heavy.sh SIGC`: both `tsc` projects 0; `eslint` 0 on the overlay, `drop1.ts`
  and the two tests; vitest 50 files (`src/content`, `src/tutorial`, the copy and string integrity tests, golden, the
  card detail and War Path screens, the keyword chip and tray): 1,195 passed, 1 skipped, 1 failed. The one failure was
  CONTENT-3's `signatures.drop3.test.ts` timer test, which reads "N s" with a plain space on drop 1's criers; its
  check now reads past the no-break space (a one-block edit in that file). The hash pins in `merge15.test.ts` and
  `signatures.drop3.test.ts` pass: the War Path patch does not move the content hash.
- The re-run after that edit (23:46-23:49 UTC): `eslint` 0 on the drop-3 test; vitest on the drop-3, drop-1, War Path
  and merge15 tests: 4 files, 95 passed.

## Commits

| Commit | What |
|---|---|
| f315c395 | The R2F strings, the War Path level patch and Stone L2's tip, the tests, the decisions entry, this report |
| (next) | The checks' re-run in this report |
