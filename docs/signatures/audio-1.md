# Track AUDIO, signatures job: the sounds of drop 1 (queue items 51 and 52, item 45)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). Each
signature has a short sound that tells the player what just happened: a charge, a shield glance, armour clinking, a
shield shattering, an aim, a war cry, a raider dashing past. This job adds them through the audio track's own pipeline
(items 53 and 54), in the order and at the priority the orchestrator sets beside your current job.

Read first: `docs/signatures/PLAN.md` (section 6: the sound ids VIEW plays), `docs/DESIGN.md` A18.17.10, A18.17.3
(each family's tell), A18.17.6 (the Legion), A13 and B7, `docs/design-history/item45-testudo.md` 4.1 ("Audio"),
`CLAUDE.md` and your track's brief and COMMON.md rules.

## The sounds (ids are fixed by the plan)

| Id | What | Notes |
|---|---|---|
| `charge_rise` | a gallop, wheels or a stampede rising into a charge | variants by age (hooves, chariot wheels, beast), once per charge |
| `shield_glance` | a shot glancing off a shield: a dull tock with a short ping | quiet, pitch-varied, rate-limited by the mixer |
| `armour_clink` | a small hit clinking off thick hide or armour | softer than a body hit |
| `shield_shatter` | a shield or hide breaking under a heavy blow | a crack and shards |
| `aim_draw` | a bow or crossbow drawn and held | starts with the aim, short |
| `warcry_horn` | a horn blast (Stone) | the War Cry stingers, about 0.6-1 s |
| `warcry_tune` | a short marching tune on pipes (Bronze) | |
| `warcry_fanfare` | a fanfare (Medieval) | |
| `raid_dash` | a sharp whoosh with quick footfalls | once per pass, rate-limited |
| `plunder_coins` | coins flying | short |
| `shield_lock` | shields clacking into a wall | the formation lock |
| `pike_set` | a pike or spear thudding into place | the Phalanx lock |
| `legion_lock` | four wooden-and-bronze clacks 60 ms apart and a low thud | 3 variants |
| `legion_glance` | a dull tock with a short bronze ping | at most one per squad per 120 ms, quieter than body hits |
| `legion_break` | a shield whoosh, swords drawn, a short low grunt | |
| `gladius_thrust` | the Legion's attack: a short stab whoosh and a thud | |

Register each id in `src/audio/sounds.ts` (bus `battle`, the right group and voice limits) so VIEW's feel rules can
name it; the live game plays none of them until drop 1 ships (only drop-1 events trigger them). Mix them below the
impacts (A13: the impact is the loudest beat). Keep the track's quality bar: nothing that sounds generic or AI-made
(item 53).

Commit and report as your track does; message the orchestrator when the set is in, with the commit hash.
