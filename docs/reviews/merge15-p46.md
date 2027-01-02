PASS 9a559b9e (head 3a314e7f)

# MERGE15 pushes 45 and 46: review

Branch `merge15`, READY 9a559b9e, head 3a314e7f (report only). Against `origin/main-ipy06f` b2219598. Everything is
behind `MERGE15_LIVE = false` and `SHOGUN_LIVE = false`.

**Verdict: PASS.** Push 46 does what the verdict on pushes 42 and 43 asked, and push 45's numbers hold on my own seeds.
The live game and every non-Samurai build play exactly as on main. One thing was asked for and not done: the rally's
look in a real Samurai battle. I found no route to it (finding 1). It does not block, because the rally is behind the
switch and the report lists the battle capture as still to come. There are two nits.

## The merge with main-ipy06f

**No conflicts: it is a fast-forward.** main-ipy06f (b2219598) is an ancestor of merge15. Push 46's merge (2850159f)
and the later main commits are already in the branch, and main has no commits since the merge base. Every gate below
ran on 3a314e7f, which is the tree the merge produces.

## Checks

| Check | Result |
|---|---|
| `npm run typecheck` (both configs) | pass |
| `npx eslint .` | pass |
| vitest `src/ai src/content src/sim tools/test tests/integrity` | 227 files passed; 3,263 passed, 1 skipped |
| `tools/test/shogunRows.test.ts` | the three tests are there and pass (AI rules reach every bot seat, the War Path rows' reference window ×2) |
| `docs/requests/shogun-bait-loss-tip.md` | exists, says what the verdict asked |
| `npx tsx tools/counters.ts --signatures 2 --shogun --check` | "up to date (shogun-sig2-d70dee81)" |
| Content pins | against main, `shogun.test.ts` changes only sh2 (`60691516` → `3ce5751f`) and sh3 (`7e2f5720` → `d8fbb6ad`); the live, drop and merged hashes are untouched |
| Parity, same seeds, AI vs AI (mixed Generals, tiers 0-10, a third against scripted proxies), merge15 against main | **live 162 of 162, drop 2 40 of 40, drop 2 merged 40 of 40 identical** (winner, end tick, final state hash). Samurai 40: 14 differ, as they should (the hint at ×1.0, the rally, the new prices) |
| Teaching nodes, node by node by level id | drop 1 vs drop 1 merged: 12 of 12 the same; drop 2 vs drop 2 merged: 14 of 14; drop 2 vs the Samurai build: 14 of 14 (the Samurai build adds one lesson of its own, 15); drop 3 vs drop 3 with the Samurai Age: 14 of 14 |
| Reed Beds vs an empty Field slot, w1.shogun, echo tier V mirror, sides alternating, **800 matches, seeds 30001-30800** | Reed Beds side 66.6%: **+16.6 [±3.3]**, no draws. Passes the +15 bar on its point estimate; the builder read +18.3. The two agree within noise |
| Lane row: mono Heavy vs tier VII, w1.shogun, 240 matches, seeds 35001-35240 | **1.7%** (bar ≤ 35%; the builder's two blocks read 2.5% and 2.9%) |

**The hint at ×1.0 (push 45 item 2).** Nothing that fed the old factor is left in production code. `cutHints`,
`plainDropValue`, `plainDrops`, the book's `common` flag, the AI's Draw drop value, the counter term's `ready` mark,
`drawCell`, `CUT_BAIT_FROM` and the bait tally are all gone. `first-cut-off` now turns off only the VII+ Hold
(`cutHold`), and its doc line says so. Outside the Samurai Age the bot plays the same, as the parity batch above shows.

**Reed Beds, the War Fan and First Arrows (item 2).** The table, the strings and the sim agree. Reed Beds is a
`rally` / `army` starter at 75 gold with a 30 s reload. Its effect is `buffAll` on 8 targets with damage +35%, pace +20%
and attack speed +25% for 15 s. The string says "Your 8 frontmost units ... 35% more damage, attack 25% faster and move
20% faster for 15 s". The sim's `buffAll` takes the caster's frontmost units (ties to the lower id, levies last). The
War Fan costs 125 and First Arrows deal 80 a pulse; the cards read cost and damage from the data, and the strings quote
neither.

## Findings

1. **Not done: the rally's look in a real Samurai battle (asked in point 3).** What I tried, and why each route is
   closed:
   - **Production build:** `?dev=1&shogun=1` does nothing there. `shogunFromUrl` needs `DEV_SWITCHES`, which is on only
     in the dev server and the owner-preview build.
   - **Dev server:** `controller.quickBattle('w1.shogun')` starts a real Samurai battle. But the player's plan has no
     Samurai loadout, so the Field slot is empty. A baseline Samurai loadout written into the save did not reach the
     battle either.
   - **The foe:** the AI did not cast Reed Beds in 200 s of watching.
   - **The `#capture` page:** it ignores `format=w1.shogun` and `left=shogun` and plays `capture.all` with the eight
     live ages.

   So the look is still judged only from the effects gallery, as the report says. Fix, for the builder before the
   switch-on (not for this push): give the Samurai preview a default Samurai loadout with its starters, or let
   `#capture` take the Samurai build. Then attach one 844x390 battle shot of a cast to the report, with the reed burst,
   the 15 s mark and a crowd of troops under it, beside a Royal Decree cast.

2. **Nit. Two First Cut helpers are dead in production.** `bigHitter` and `readyDraw` (`src/ai/firstCut.ts`) are now
   imported only by `src/ai/test/firstCut.test.ts`. `view.ts` still copies `Observation.units[].ready` into
   `SeenUnit.ready`, which no rule reads now. Fix: delete the two helpers and their test lines, or keep them with a
   comment that the First Cut's AI may need them again at the age's tuning.

3. **Nit. The Reed Beds bar is tight.** +16.6 on my block against +18.3 on the builder's; the 95% interval of mine
   reaches 13.3. Re-read the row at full size before the age's release run, since a small cut to the rally could push it
   under +15.
