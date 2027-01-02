## R9 PARITY (57e3e64c): SHIP

**Rerun on 57e3e64c (2027-01-02).** The fix in `src/ai/scripted.ts` lets Grogg fall back to `GROGG_SCRIPT` unless the
profile holds a real script line. Against R8 (545b4ed7), with the same harness, save and seeds as below:
- 240 of 240 matches through the app's set-up are identical: setup, command stream, final hash, winner and end tick.
- 96 of 96 War Path levels are identical.
- War Path Stone L1's Grogg is back to R8's play: 44 commands, 3,662 ticks and 42 commands, 3,635 ticks in the two
  seeded runs.
- Live content hash `ae96420f` on both.

The only other change since ca81c3c1 is CSS and docs. **Finding 1 below is fixed; nothing else blocks.**

---

The first round, on ca81c3c1, follows.

### R9 PARITY (ca81c3c1): HOLD (first round)

Candidate `origin/main-ipy06f` at ca81c3c1 against live R8 (`origin/main` at 545b4ed7).

**Verdict: HOLD, for one War Path level.** Live content plays as in R8 everywhere except War Path Stone L1. There,
Old Grogg loses his script: the new `teaches` token makes his opening list non-empty, so the scripted brain stops
falling back to `GROGG_SCRIPT`. He goes from about 43 commands a match to 13-14. The first War Path level a player
meets changes, and not on purpose. The fix is one line (below).

## Checks

| Check | R8 545b4ed7 | R9 ca81c3c1 |
|---|---|---|
| Live content hash | `ae96420f` | `ae96420f` |
| **240 matches through the app's own setup code** (`pickOpponentAt` + `matchSetupFor`): 48 each of Ladder, War Path, Daily (3 difficulties, with modifiers), Skirmish (all Generals, tiers 0-10, all 34 formats) and Conquest | | 239 identical (setup, command stream hash, final hash, winner, end tick); **1 differs: War Path `wp.stone.l01`** |
| **Every War Path level once** (96 levels, same save and seeds on both) | | 95 identical; **`wp.stone.l01` differs**: R8 42 commands, 3,635 ticks; R9 13 commands, 3,447 ticks |
| 68 matches on the plain live content (the earlier reviews' harness, mixed Generals, tiers and proxies) | | 68 of 68 identical |
| `sortNearlySorted` (`src/sim/spatial.ts`, used by the spatial index and `movement.ts`) | | Safe: both comparators are total orders with an id tie-break (`byX`: x then id; `frontFirst`: p then id), and the insertion sort is stable, so the result never depends on input order (side 0 is now collected in reverse). It falls back to `Array.prototype.sort` past 4 shifts an item. No match above differs because of it |
| `flagNear` (`src/ai/brain.ts`) | | Safe on live: it differs from `flagMin` only when the side owns a research pick with `sallyPort`. The only one is `sally_port` in `raw/upgradePaths.ts`, behind `LIVE_UPGRADE_PATHS = false` |

## Finding

**1. HOLD: War Path Stone L1 plays a passive Grogg.**

- **What.** `matchmaking.ts` now copies a level's `teaches` into the bot profile, and `personalities.ts` turns it into
  the opening token `rule:teach:<lesson>`. Stone L1 teaches `basics`. R8's profile for L1 has `openings: []`; R9's has
  `openings: ["rule:teach:basics"]`. That is the only difference in the whole setup.
- **Why it matters.** L1's opponent is Old Grogg at tier 0, whose brain is `ScriptedController`. It reads
  `profile.openings.length > 0 ? profile.openings : GROGG_SCRIPT` (`src/ai/scripted.ts:155`). The list is no longer
  empty, so it parses the one teach token, which `parseOpenings` skips, and Grogg plays an empty script. In both seeded
  runs he issued about a third of his R8 commands (44 → 14 and 42 → 13). The other 95 levels use the utility brain,
  whose openings start from the personality's own list (`personalities.ts:409`) before the token is added, so they play
  as before. So does the tutorial match, which sets Grogg's script itself. The lesson `basics` feeds no bot rule at all:
  only drop 3's `dive`, `emp` and `pulse` do (`sig3.ts`).
- **Exact fix.** In `src/ai/scripted.ts`, let a teach token not count as a script:
  `const own = profile.openings.filter((t) => !t.startsWith('rule:teach:')); const script = parseScriptFull(own.length > 0 ? own : GROGG_SCRIPT);`.
  (Or have `controller.ts:102` and `scripted.ts` both test for steps rather than list length.) Add a test: the War Path
  L1 setup's Grogg plays `GROGG_SCRIPT`'s commands, the same command stream as on R8 for one seed. Then rerun this
  check: all 96 levels should be identical.
