PASS a44fab31

# R4-PREP, review round 2 (cloud reviewer, 2027-01-02)

**Summary.** Findings 1 and 2 are fixed. At 0 nothing live moves. Merged with `main-ipy06f` 86d38206 and switched on, steps 1 to 7 of PLAN 9 R4 run through. One thing is not as written: **step 5's list is four tests short on the merged tree** (14 tests in 9 files, not 10 in 6). The four come from `main-ipy06f`, not from this package. All four are plain re-pins, but one of them prints an instruction that is wrong for this commit. Put the text below into step 5 in the merge commit; it needs no new push from the package and no new review.

Both branches moved while I ran: `drop1-recheck` to 2b07e988 (a report note) and `main-ipy06f` to 147d3133 (three feedback files). Docs only, so the results stand for them.

## 1. Findings 1 and 2

- Drop 0's recorded matches (`signatures.live.test.ts`, the drop-0 row in `signatures3.identity.test.ts`) pass on their old pins on the switched tree. `contentFor({ signatures: 0 })` reads `sig0-581ea3f1`.
- With the `0:` line taken out of `SIGNATURE_COUNTERS`, both files I ran fail with "drop 0 is below the live drop 1 and has no counter matrix of its own", and the message names the command.
- No test needed a judgement about play. On the package's own tests, exactly the 10 tests in 6 files of step 5 fail.

## 2. At 0

Merged tree against `main-ipy06f`: every content hash (drops 0 to 3, merged, Samurai, Mint) is the same, and 30 of 30 bot matches are identical (15 live, 15 on drop 1). Typecheck and lint pass; vitest: 647 files, 12,291 passed, 0 failed, 3 skipped, goldens included.

## 3. The merge

Four conflicts. `drops.ts` and `merge15.test.ts` merge by themselves, and the result is right.

| File | Resolution |
|---|---|
| `src/content/mint.ts` (imports) | `import { buildTables, counterFileFor, isMerged } from './drops';` and `import { LIVE_SIGNATURE_DROP } from './index';`. Drop `applySignatures`, `baseMetaTables` and `raw`. |
| `src/content/test/mint.test.ts` (imports) | Both sides: `LIVE_SIGNATURE_DROP, content` from `../index`; `LIVE_MINT, MINT_IDS, MINT_ROWS, mintContentFor` from `../mint`. |
| `src/content/test/signatures.drop3.test.ts` (imports) | `buildTables, contentFor, counterFileFor, signatureStringKeys` from `../drops`; `baseMetaTables, kwChipKeys` from `../index` (`content` is no longer used, and lint would say so). |
| `docs/PROGRESS.md` | Keep both entries. |

`counters.sig0.json` still equals `counters.json` there: same units, same matrix, `sig0-339bf5f5` against `339bf5f5`.

**Steps 1 to 7 on the merged tree:**

| Step | Result |
|---|---|
| 1 | Green (above). All five `--check` runs clean. Smoke table's first half written. |
| 2, 3 | As written. |
| 4 | Five matrices in 8 minutes in parallel, every `--check` clean. Only the hashes move: the sig0, sig2, merged and Samurai matrices hold the same numbers as before, and `counters.json` equals the old `counters.sig1.json`. |
| 5 | **14 failed in 9 files**: the 10 listed, plus the 4 below. After the re-pins, those 9 files, the goldens and the two drop-0 files pass (181 tests). |
| 6 | Holds, with the note on `boardRules` below. |
| 7 | Typecheck, lint and build pass; the three e2e specs 8 of 8. I did not repeat the full vitest after the re-pins: only those 9 test files changed since the full run (12,368 passed, 14 failed, 18 skipped). |

Step 8 as well: the two tables hold the same results.

**Add to step 5:**

- `src/meta/test/levelStepOff.test.ts` (2) and `levelStepOn.test.ts` (1): fingerprints of the opponents picked on live content. Ladder `5806733:123b533` → `5817492:ef7eb0e0`; other modes `2713287:b68ec9f0` → `2718742:404304e`, in both files. I compared all the picks: only the level list (it gains `legion`) and the Bronze troops of Kettle and Rook differ. The MMR fingerprint does not move.
- `src/app/test/boardRules.test.ts` (1): six leaderboard runs on live content. **Re-pin the runs; do not raise `BOARD_RULES_VERSION`, although the message says so.** That number is for changes the content hash does not cover, and R4 moves both the content hash and `SIM_VERSION` in the board's version id. BOARD-SLOTS-2 is reported to change this test so that it asks for a new pin when the content hash moves. If it merges first, follow its message.

Any package merged before R4 can add another pin like these. The rule for the day is better than a list: a failing test may move only if it pins the live hash or something recorded on live content.

## 4. What could still surprise us on the day

1. **More pins than the list**, as above. Expect BOARD-SLOTS-2 and 3 to change the board's.
2. **`--signatures 0` means another file before the switch.** At drop 0 it checks and writes `counters.json`, never `counters.sig0.json`. So if live content or the sim changes before R4, `signatures.counters.test.ts` turns red and no command fixes it. Until the switch: copy `counters.json` over `counters.sig0.json` and prefix its `inputHash` with `sig0-`. One sentence in step 1 is enough.
3. **Kettle and Rook play other Bronze troops, without the Legion.** The drop swaps out Kettle's Amazon Rider and Rook's Discus Thrower for it, and the release gate fills the gap: in the picks I compared, mostly the Javelineer and the War Chariot. It is by design (`drop1.ts`, `planSwaps`), but players will see it, and the release notes should not promise the Legion in their armies.
4. **Leaderboard runs play differently on drop 1.** The six pinned runs change a lot (for example 323 → 0 and 413 → 35 points). Six runs prove nothing and the board is off, but skill measurements made on drop 0 should be read again on drop 1 before it opens.
5. **`liveReachOff` in `signatures3.hash.test.ts` gets the same values as `live`** on drop 1: the retarget rule never acts in that match. This is not a typing error. `ui3Inert` still tells the two apart, and its new live pins equal its recorded drop-1 pins, which is a good cross-check.
6. **Step 8 lists one difference too few:** `params.cardFormat` is also missing from the second table, because `sim-cli.ts:456` writes it only for drop runs. The format is still used.

## Not checked

The rest of the Chromium suite on the switched tree, and WebKit and Firefox: that is CI's run. I added the six spec files `matchStory`, `tutorial-hand`, `level-step-vs`, `boardParity`, `founder` and `escape-council` to step 7's three: 37 of 37 pass. Steps 9 and 10 were not rehearsed this round. The switched tree was not committed.
