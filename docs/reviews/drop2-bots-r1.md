PASS (drop2-bots 186045b0bafecc4153c2f4b181c78d3eddb34d2d; the head `e8e816b4` only adds the READY line)

# DROP2-BOTS round 1

Reviewer REV-DEPTH-B, 2027-01-02. The near-tie rule (400 bp) and the Sapper's tunnel worth are sound, act only on
drop 2 content, and leave live and drop 1 alone. No FIX items; two nits.

## How I checked

- Trial merge of `186045b0` with `origin/main-ipy06f` `4fb18e36`: only `docs/decisions.md` conflicts (both sides
  kept). `tsc --noEmit` pass, `eslint src tools tests` clean, `vitest run src/ai tools/test tests/integrity src/sim/test
  src/content/test/signatures.live.test.ts`: 192 files, 2,217 passed, 1 skipped.
- Read the diff of `brain.ts`, `signatures2.ts`, `rules.ts`, `tiers.ts` and the new tests.

## (1) Live and drop 1 unchanged

The same 36 seeded bot-vs-bot matches as in my earlier reviews hash the same on the merge and on main `4fb18e36` for
all 24 live and drop 1 matches, so they agree command by command. The 12 drop 2 matches (Echo on the baseline plan)
also match: no near tie with a fresher rival came up in them. The goldens, `signatures.live.test.ts` and the identity
rows pass.

## (2) The near-tie rule

- **Deterministic:** integer and no random draw. It reads only the scored list and the brain's own train counter. The
  same drop 2 match (Ledger III against Rook VII, `w1.industrial`, seed 777) gives the same hash twice.
- **`trainedAt` on a replay or a resumed match:** it is kept and rebuilt exactly like `recentTrains` and
  `lastTrain`: set in `noteTrain` from the brain's own train decisions. A replay that re-runs the bots from tick 0
  rebuilds it. No brain field is serialised today, so a mid-match resume, if one is ever built, must carry all of them,
  `trainedAt` included. Nothing new here.
- **A card that leaves the tray:** the rival is picked only from this decision's scored train candidates (cards in the
  tray, affordable, queue not full). A stale `trainedAt` entry for a card no longer in the tray can never win. A best
  card that was never trained (`at < 0`) gives nothing away. The rival gets the best's score plus 1, so the rule never
  lifts a train above an action that already beat the best train.
- The gate is `book.sig2Active`, and the AI rules can switch the rule off or narrow the band for tools only. The
  tunnel worth reads only what the player sees (built turrets, the enemy's Hold, built forts), under the same gate.

## (3) Tier III on `w1.industrial`, a third block

`abRun.ts w1.industrial 3 400 … near-tie-off 5001` (seeds 5001-5200, each on both sides, content `a6c6e5b2`, 0
crashed): **49.4% [44.5, 54.3]**. Pooled with the builder's two blocks (46.4%, 48.3%) over 1,200 matches: **48.0%
[45.2, 50.8]**. That is above 47%, so the easy bots are not measurably worse. At most they are a point or two weaker,
inside the noise.

## (4) The two missed bars, and the Sapper's saving goal

On the Driller I take the orchestrator's ruling. On the Sapper, with AI-3's round 7 in front of me (my review
`d3-ai-r7.md`): the Epic ask could cover the Sapper only with two changes. `drop3Epic` would have to accept a
tunneler, and the ask would have to run on drop 2 content, where today it sleeps because `sig3On` is false there. I
would not build one shared rule on the ask as it stands. On fresh seeds the ask costs the bot wins (576 matches, 39
flips for and 64 against, p = 0.018, the S1 of that review), and the reason is that it saves for a card whether or not
the card is any good in the match. The builder's proposal here is the better base for both drops: count the card's
worth in the counter goal, so the bot saves for the Sapper (or a drop 3 Epic) only when its worth beats the best
affordable card by the counter edge. The "once an age" part can stay as a cap. Measure it against the AI off on at
least 300 fresh matches before it ships.

## (5) Scratch merge of `d3-ai` (7838e5b0) and `drop2-play-review` (186045b0)

`src/ai/brain.ts` and `src/ai/tiers.ts` **merge cleanly**. The two branches touch different lines: the near-tie call
sits after `sig.order(scored)`, the tunnel worth in the drop-2 bonus, and AI-3's ask in the goal code and the drop-3
bonus. The only conflict is `docs/decisions.md` (both sides kept). On the result, `tsc --noEmit` passes and `vitest
run src/ai` passes: 38 files, 472 tests, the 7 identity rows included. Nothing to resolve by hand in code. If AI-3's
ask changes after its FIX, the two still meet only in the train-score bonus line of `brain.ts`.

## (6) The tips and the checks

- `warPath.teach.firingLine` "Send two line troops together: side by side they kneel into a Firing Line and fire
  harder." and `warPath.teach.square` "When their cavalry charges, keep two line troops together: they close into a
  Square." Both name their rule, read in one pass and follow `docs/copy-guide.md` (one sentence, sentence case, no em
  dash, no exclamation).
- Typecheck, lint and tests: above.

## Nits

1. A train "counts" in `trainedAt` when the brain chooses it, even if the sim then rejects it (as `recentTrains`
   already does). Harmless, but worth one line in the function's comment.
2. The report's think-time reading ("not slower") rests on two runs that differ by 6% between themselves. Fine as
   stated. Do not quote the 10.1 against 11.3 µs as a gain.

## Not checked

- The band table, the Sapper rows, G1 and the War Path scan: not rerun. The A/B above and the parity batch cover what
  the orchestrator asked.
