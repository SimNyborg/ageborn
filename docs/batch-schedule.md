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
| 12-20 12:26 | reel | dv35-gunners-or-golem |
| 12-20 16:31 | story | story-dv35 |
| 12-20 20:03 | reel | dv36-tuskback-or-slingers |
| 12-21 12:12 | reel | dv37-jetpack-or-knights (last; then tell the owner the batch is done and ask about the next) |
| 12-21 16:36 | story | story-dv37 |
