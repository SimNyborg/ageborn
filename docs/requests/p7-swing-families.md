# Request: the late ages' melee swings get their own sounds (AUDIO, P7, 2026-12-25)

From: Track AUDIO (branch `p7-audio`, item 55 audit 2 section 5.7, finding audio-5 / AA-5). To: whoever owns
`src/content/raw/future.ts` and `src/content/raw/cosmic.ts` at the time (P8 or the merge15 builder).

## Why

One swing whoosh (`swing_whoosh`) serves 29 melee attack rows in all eight ages. For the Future and Cosmic machines and
energy blades it fits worst: a Walker Mech's fist and a Photon Knight's blade swing with a caveman's club. P7 adds two
swing sounds in the battle sheet, at the whoosh's role and level, so the hit stays the loudest beat:

- `swing_servo`: a machine's blow winding up, a short servo whine and a pneumatic hiss.
- `swing_energy`: an energy blade, a plasma hum with a quick Doppler rise and fall.

Both are in `src/audio/sounds.ts`, with ZzFX fallbacks, recorded variants in the battle sheet and the A13 row below.
They are in the battle sheet, which every battle loads, so they play in a Cosmic battle too (and after the merge, when
the Cosmic troops move into the Future).

## The change (seven rows, `sfx` only)

| File | Line (on `main-ipy06f` `f2ba3e4e`) | Unit | `sfx` now | `sfx` after |
|---|---:|---|---|---|
| `src/content/raw/future.ts` | 23 | `photon_knight` | `swing_whoosh` | `swing_energy` |
| `src/content/raw/future.ts` | 54 | `walker_mech` | `swing_whoosh` | `swing_servo` |
| `src/content/raw/future.ts` | 101 | `emp_saboteur` | `swing_whoosh` | `swing_energy` |
| `src/content/raw/future.ts` | 117 | `chrono_titan` | `swing_whoosh` | `swing_servo` |
| `src/content/raw/cosmic.ts` | 24 | `star_legionnaire` | `swing_whoosh` | `swing_energy` |
| `src/content/raw/cosmic.ts` | 72 | `graviton_halberdier` | `swing_whoosh` | `swing_energy` |
| `src/content/raw/cosmic.ts` | 108 | `warp_stalker` | `swing_whoosh` | `swing_energy` |

The EMP Saboteur and the Graviton Halberdier ("its gravity halberd") deal laser damage with their melee weapon, so
they take the energy swing. The Warp Stalker blinks past the front to strike, a slash in the late-age palette, so it
takes the energy swing too. Only the `sfx` field changes:
no number, rule or timing, so the sim and the goldens are untouched (content is data). If the merge15 builder moves a
Cosmic troop into the Future, the row keeps its new `sfx`.

## The A13 row (for the lead)

```
| Late-age swings (P7, 2026-12-25, recorded in tools/audio/sources/p7) | `swing_servo` (a machine's blow winding up: a servo whine and a pneumatic hiss; the Walker Mech, the Chrono Titan), `swing_energy` (an energy blade: a plasma hum with a Doppler rise and fall; the Photon Knight, the EMP Saboteur, the Star Legionnaire, the Graviton Halberdier, the Warp Stalker). The whoosh's role and level |
```
