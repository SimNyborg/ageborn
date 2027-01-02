PASS (d3-ai 751d007c27f54a9280d7c1616e26af34aea216ee; the head `c7361f8f` only adds the report's READY line)

# AI-3 round 8: the Epic ask only where a match teaches its lesson

Reviewer REV-DEPTH-B, 2027-01-02. Both round 7 items are answered. The ask is out of General play, and it lapses with
its goal. No FIX items.

## How I checked

- Trial merge of `751d007c` with `origin/main-ipy06f` `3c8cbc9b`: clean. Read the diff of `brain.ts`, `sig3.ts`,
  `openings.ts`, `personalities.ts` and the rules test.
- Ran the report's `l02` probe (appendix) on a seed block of my own, and the same 36 parity matches as in my earlier
  reviews.

## (1) Without the token the bot plays as with the ask off

By reading, this is exact. Every decision on drop-3 content runs `noteFielded` (it only keeps the set of fielded
Epics), then `dropAsk` when `opening.teach` is null. `epicAsk` is never called, `asked` stays null, and
`epicAskBonus` returns 0, so every train score equals round 7's "every rule but the ask" arm. I measured that arm on
fresh seeds in round 7: 49.2% against the mirror's 47.8%, +10 / −4 over 360 matches. It agrees with the builder's new
+4 / −7 and +2 / −0. Nothing in the game passes `teaches` yet (`docs/requests/sig3-ai-teach-lesson.md`), so today
the ask runs nowhere.

Live, drop 1 and drop 2: the 36 seeded matches hash the same on the merge as on main `3c8cbc9b`.

## (2) The lapse

The ask is dropped, and its +30,000 goes with it in the same decision, when the bot is all-in or urgent, when an
enemy is within 300 lu of its gate, or when another counter goal runs (`counterGoal.card !== asked`). `noteFielded`
now runs every decision, so a fielded Epic ends its ask even while the ask is suspended. A new age clears the set and
the ask. The bonus is read from `asked`, which is now null whenever the ask was dropped, so the stale-bonus path of
round 7 is gone. The new test pins the urgent case. A goal that changes to another card drops the ask, and the ask
comes back once the bot is free again.

## (3) The Dive lesson on my own block

`wp.modern.l02` (tier V, bot level 6), Boomsworth with `rule:teach:dive` against the Echo bot on the baseline plan,
seeds 88000-88015, sides alternating:

| Stand-in | Matches with a dive | Dive Bombers | Boomsworth wins |
|---|---|---|---|
| Echo at tier V | **15 of 16** | 16 | 4 of 16 |
| Echo at tier III | **8 of 16** | 12 | 7 of 16 |

Pooled with the report's block (10 and 11 of 16): 25 of 32 and 19 of 32, about seven matches in ten. The weaker
stand-in meets the plane less often, probably because Boomsworth is busier defending against the stronger one. The
lesson stays winnable: the tier III stand-in, the nearest thing to a beginner here, beats Boomsworth 9 times in 16,
and the tier V one 12 times.

## (4) Scratch merge with the next brain.ts

`751d007c` + main `3c8cbc9b` + `origin/drop2-play-review` `232b6343` (with DROP2-BOTS' near-tie rule). `brain.ts`
merges **cleanly**. Only `docs/decisions.md` conflicts (both sides kept). `tsc --noEmit` passes, `eslint src/ai` is
clean, and `vitest run src/ai tools/test/signatures3*` passes: 43 files, 530 tests, the identity rows included. The two
rules cannot fight. `nearTieOrder` gives a tie only within 400 bp, and the asked Epic carries +30,000.

## The T3 finding (200-gold Epics)

I read the table the same way as a fact about raw output: per 100 gold, the EMP Saboteur does about a quarter of a
common Future troop's damage, the Sky Hermit about half, and the Dive Bomber a sixth to a tenth of a Modern troop's.
But damage per gold undervalues the two support cards, whose worth shows in their allies' damage (a switched-off wall,
a stun, a mark). T3 should judge them with a paired A/B of the card in the plan against the same plan without it, not
on damage per gold alone.

## Nit

1. When an ask runs for a card that then leaves the tray, `epicAsk` keeps returning that card until the ask's 30 s run
   out, and the counter goal lapses and returns each decision. Nothing breaks, because the card cannot be trained and
   the tray only changes at a new age, which clears the ask. A tray check in `epicAsk` would make it tidy.
