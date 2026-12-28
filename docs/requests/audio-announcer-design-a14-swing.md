# Request: DESIGN A14.2's swing cells for the seven late-age melee units (AUDIO-ANNOUNCER, 2026-12-28)

From: cloud builder AUDIO-ANNOUNCER (branch `audio-announcer`), after the orchestrator's ruling 7 on review r1. To: the
lead (DESIGN.md).

The branch now carries the seven `sfx` fields of `docs/requests/p7-swing-families.md` with their test tables and the A13
row (`docs/requests/audio-announcer-swing-families.patch`, applied as ruled). DESIGN A14.2's attack mapping still lists
those seven units with `swing_whoosh`. No test reads these cells, so nothing fails, but DESIGN is the single source of
truth. Please change the sound column of these rows:

| Unit | Line in DESIGN.md (at `main-ipy06f` merge) | `swing_whoosh` → |
|---|---|---|
| `photon_knight` | `\| photon_knight \| melee \| swing_whoosh \| laser \|` | `swing_energy` |
| `walker_mech` | `\| walker_mech \| melee \| swing_whoosh \| blunt \|` | `swing_servo` |
| `emp_saboteur` | `\| emp_saboteur \| melee; EMP fx.emp_ring \| swing_whoosh; emp_pulse \| laser \|` | `swing_energy` (keep `emp_pulse`) |
| `chrono_titan` | `\| chrono_titan \| melee; fx.time_ripple \| swing_whoosh; time_stop \| blunt \|` | `swing_servo` (keep `time_stop`) |
| `star_legionnaire` | `\| star_legionnaire \| melee \| swing_whoosh \| laser \|` | `swing_energy` |
| `graviton_halberdier` | `\| graviton_halberdier \| melee \| swing_whoosh \| laser \|` | `swing_energy` |
| `warp_stalker` | `\| warp_stalker \| melee; blink fx.blink \| swing_whoosh; blink_warp \| slash \|` | `swing_energy` (keep `blink_warp`) |

The A13 row ("Late-age swings (P7, ...)") is already in DESIGN on this branch, as part of the applied patch.

One more thing to check in the same pass: that A13 row ends "The whoosh's role and level |", copied word for word from
`p7-swing-families.md`, where the sentence also stops there. It probably means "keep the whoosh's role and level"; please
finish it in your words.
