# From AI-3 to the session and meta owners (WP11, `src/meta`, `src/app`): pass a War Path level's lesson to its bot

Context: the orchestrator's ruling on A3 round 7 (`docs/feedback/d3-ai.md`, "Round 7 (7838e5b0)", item 2): the Epic
ask runs only "on the War Path level that teaches the card (`teaches`), at any tier, for that card only. Carry it as
a fact in the bot's setup that the level sets, not as a level id in the AI". AI-3 has built the AI half (d3-ai, round
8): `botProfile({ ..., teaches })` adds the rule token `rule:teach:<lesson>` to the profile's openings, the brain reads
it (`OpeningPlan.teach`) and, on drop-3 content only, fields that lesson's drop-3 Epic once an age (`dive` the Dive
Bomber, `emp` the EMP Saboteur, `pulse` the Sky Hermit; any other lesson, such as `holdFlag`, does nothing). Without
the token nothing changes, and on live, drop-1 and drop-2 content the token does nothing either.

## What is asked (two small edits outside AI-3's paths)

1. `src/meta/matchmaking.ts`: `OpponentSpec` gets an optional `teaches?: string`, and `warPathOpponent` sets it from
   the level: `...(level.teaches ? { teaches: level.teaches } : {})` in the `spec({ ... })` call.
2. `src/app/matchSetup.ts` `botProfileFor`: pass it on, `...(opponent.teaches ? { teaches: opponent.teaches } : {})`.

Then UI-3's Dive node (`docs/requests/d3-ui-warpath-dive-node.md`, `wp.modern.l02` `teaches: 'dive'`) brings the
Dive Bomber with it. The count on fresh seeds (64200+, 16 matches, Boomsworth with the token against the Echo bot on
the baseline plan): a dive in 10 of 16 matches against a tier V stand-in (the level's tier), 11 of 16 against tier
III. Report: `docs/signatures/reports/d3-ai.md`, "Round 8".
