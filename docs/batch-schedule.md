# Batch schedule (made 2026-12-16; all items frame- and audio-checked and committed in queue/)

A "STUDIO BATCH SLOT" wake posts the item for that slot (Copenhagen time). Before posting: recreate /tmp/soc per
RUNBOOK if missing; `python3 tools/ig.py me` must work (token ~/.config/ageborn/ig_token or env IG_ACCESS_TOKEN; if
not, tell the owner in one short Danish line and stop); check `python3 tools/ig.py media 5` and state/posted.json so
nothing goes out twice. Post with `setsid nohup bash tools/post_item.sh <kind> <key> devlog "dilemma batch 12-16" &`,
wait for "done" in state/last-post.log, add one change-log line to docs/PLAN.md, commit. No new content is needed.

| Slot | Kind | Key |
|---|---|---|
| 12-16 18:29 (posted early, owner asked) | reel | dv28-shooters-or-rider |
| 12-17 12:21 | reel | dv29-tank-or-legion |
| 12-17 16:37 | story | story-dv29 |
| 12-17 20:08 | reel | dv30-knight-or-archers |
| 12-18 12:33 | reel | dv31-bear-or-cavemen |
| 12-18 16:28 | story | story-dv31 |
| 12-18 19:52 | reel | dv32-mech-or-troopers |
| 12-19 12:17 | reel | dv33-chariot-or-hoplites |
| 12-19 16:44 | story | story-dv33 |
| 12-19 20:19 | reel | dv34-tankette-or-raiders |
| 12-20 13:49 (slot 12:26 missed while busy; posted late) | reel | dv35-gunners-or-golem |
| 12-20 16:31 | story | story-dv35 |
| 12-20 20:03 | reel | dv36-tuskback-or-slingers |
| 12-21 12:12 | reel | dv37-jetpack-or-knights (last; then tell the owner the batch is done and ask about the next) |
| 12-21 16:36 | story | story-dv37 |


# Batch 2 schedule (made 2026-12-20, see docs/content-plan-2026-12.md)

Same posting rules as above. One Reel a day; where a Story is listed, post it right after the Reel in the same slot
(`post_item.sh story <key> devlog "batch2 story"`). After the last slot, tell the owner the batch is done and ask
about the next one.

**Daily runs while a batch is scheduled (through 2027-01-12):** do not make, render or schedule any extra Reels or
Stories. Only snapshot analytics, update docs/PLAN.md, and check with list_triggers that every remaining slot below
still has its wake; if one is missing, re-create it with send_later. If a slot wake arrives late, post at once unless
state/posted.json shows the item already went out.

| Slot (Copenhagen) | Reel | Story |
|---|---|---|
| 2026-12-22 12:34 | dv38-santas-budget | story-dv38 |
| 2026-12-23 19:52 | dv39-cavemen-vs-future | story-dv39 |
| 2026-12-24 12:34 | dv40-christmas-eve-twist |  |
| 2026-12-25 21:56 (wake arrived 2 h late) | dv41-eight-giants-for-christmas |  |
| 2026-12-26 12:34 | dv42-hoplites-vs-golem | story-dv42 |
| 2026-12-27 19:52 | dv43-crab-or-androids |  |
| 2026-12-28 12:34 (missed: session down; moved to 2027-01-12 19:52) | dv44-one-archer-eight-ages |  |
| 2026-12-29 19:52 (missed: session down; moved to 2027-01-11 12:34) | dv45-rhino-or-shields |  |
| 2026-12-30 12:34 | dv46-swords-vs-guns | story-dv46 |
| 2026-12-31 19:52 | dv47-golem-or-throwers |  |
| 2027-01-01 12:34 | dv48-eleven-riveters | story-dv48 |
| 2027-01-02 19:52 | dv49-gun-or-commandos |  |
| 2027-01-03 12:34 | dv54-pirates-vs-walker (swapped 12-27: weekend gets the big-vs-many type) | story-dv54 |
| 2027-01-04 19:52 | dv51-cavemen-vs-knight | story-dv51 |
| 2027-01-05 12:34 | dv52-minotaur-or-shields |  |
| 2027-01-06 19:52 | dv53-future-vs-mammoth | story-dv53 |
| 2027-01-07 12:34 | dv50-tank-hunters-eight-ages (swapped 12-27) |  |
| 2027-01-08 19:52 | dv55-sword-or-archers |  |
| 2027-01-09 12:34 | dv56-swords-vs-tank | story-dv56 |
| 2027-01-10 19:52 | dv57-nine-vs-titan | story-dv57 |
| 2027-01-11 12:34 | dv45-rhino-or-shields (moved) |  |
| 2027-01-12 19:52 | dv44-one-archer-eight-ages (moved; last batch-2 slot) |  |
