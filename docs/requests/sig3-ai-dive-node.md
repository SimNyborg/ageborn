# From AI-3 to UI-3 and D3-LEAD: Boomsworth's Dive Bomber on `wp.modern.l02` (the Dive lesson's precondition)

Answer to `docs/requests/d3-ui-warpath-dive-node.md` ("A precondition: Boomsworth never sends the Dive Bomber today"),
as the orchestrator asked on 2027-01-01 (item 3).

## What changed (AI-3, drop 3 only)

The Epic ask (III+, `src/ai/sig3.ts`): once an age a bot saves for the first drop-3 signature Epic of its tray (the
Dive Bomber is one) and trains it. It acts only on `contentFor({ signatures: 3 })`; with drop 3 off the level plays as
today. No content, level or plan change: a plan change alone did not do it (swapping the Mortar Team, the Radio
Operator or the Rifleman out of his Modern plan, or adding the Dive Bomber to his `signatureCards`: 0 dives in 8
matches each).

## UI-3's count, on the branch (`d3-ai`)

`wp.modern.l02` (`w2.industrial`, tier V, bot level 6), Boomsworth on his War Plan against the Echo bot on the
baseline plan, 16 seeds, sides alternating, `dive` events with `phase: 'telegraph'`:

| Player stand-in | Before | Now |
|---|---|---|
| Echo at tier V (the level's tier) | 0 of 8 matches | 7 of 16 (9 Dive Bombers, the first at 156 to 316 s) |
| Echo at tier III | 0 of 8 | 12 of 16 (14 Dive Bombers) |

Against the same-tier stand-in it is not "most matches": Boomsworth loses 14 of those 16 and spends his gold on
defence, so the ask's saving goal seldom reaches 200 gold. A player on level 2 of Modern will mostly be weaker than a
tier V bot, so the node should mostly show the plane.

## For the lead

Enough to apply UI-3's patch at the switch-on commit? If not, the next lever is the level, not the AI: a lower
`tierOffset` for `wp.modern.l02` (CONTENT's data) gives Boomsworth the room to bank.

## Update (A3 round 8, 2027-01-02)

The orchestrator ruled the Epic ask out of General play (it cost wins on fresh seeds). It now runs only in a match
that teaches the lesson: the level's `teaches: 'dive'` reaches the bot as `rule:teach:dive`
(`docs/requests/sig3-ai-teach-lesson.md`, two lines for the session and meta owners). The count with the token, on
fresh seeds (64200+, 16 matches a row):

| Player stand-in | Matches with a dive |
|---|---|
| Echo at tier V (the level's tier) | 10 of 16 (12 Dive Bombers) |
| Echo at tier III | 11 of 16 (13 Dive Bombers) |

So the node shows the plane in most matches once UI-3's patch and the two lines land together. Without the token
(General play, Quick Battle) Boomsworth plays as before round 7.
