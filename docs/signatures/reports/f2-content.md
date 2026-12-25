# F2-CONTENT report: drop 2's content text and renames (fix round F2)

Brief: `docs/signatures/PLAN-2.md` section 8.3, "F2-CONTENT" (with 8.1 items 4, 9 and 11-14, and section 7). Branch
`f2-content` from `f2-lead` 7d3aff8 (`main-ipy06f` e05d1e4 plus the plan) in `S/wt-sig-content`; not pushed.

## Status (newest first)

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

## Commits

| Commit | What |
|---|---|
| (this) | Job 1: the four live texts, the test, the decisions entry, this report |
