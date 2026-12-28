# Request: land the late-age swing sounds together with their test tables and A13 row (AUDIO-ANNOUNCER, 2026-12-28)

**Status (round 1, 2026-12-28): applied on `audio-announcer` as the orchestrator ruled (review r1, ruling 7). DESIGN
A14.2's seven cells follow in `audio-announcer-design-a14-swing.md`.**

From: cloud builder AUDIO-ANNOUNCER (branch `audio-announcer`). To: the orchestrator, and whoever owns
`src/content/test/cards.test.ts`, `src/content/raw/raw.test.ts` and `docs/DESIGN.md` A13.

## Why this is a request and not a commit

The brief gave me the seven `sfx` fields of `docs/requests/p7-swing-families.md` and asked that no content hash, golden
or counter file move. Those pins hold. But the `sfx` of an attack is also typed in by hand in three other places, and
each of them fails on its own when only the seven fields change:

| Where | What fails | Whose |
|---|---|---|
| `src/content/test/cards.test.ts` (`A14_2`, the A14.2 attack mapping) | 7 tests: `<unit>: projectile or effect, sound, damage type, mods and priority` | not mine (the brief forbids `src/content/test/**`) |
| `src/content/raw/raw.test.ts` (`UNIT_ROWS`, the A5 sample; Photon Knight, EMP Saboteur, Chrono Titan) | 3 tests: `<unit> matches its A5 row and A14.2 mapping` | not given to me |
| `tests/integrity/ids.test.ts` reads the A13 list from `docs/DESIGN.md` | `every content sound id is an A13 id` (`swing_servo`, `swing_energy` are not in A13 yet) | DESIGN, not mine |

A branch with the seven fields alone would be red, so I left all of it out of `audio-announcer` and put the whole change
in one patch that applies to `main-ipy06f` at `daea4ebe`:
[`audio-announcer-swing-families.patch`](audio-announcer-swing-families.patch).

## What the patch does

- The seven `sfx` fields, exactly as `p7-swing-families.md` lists them, nothing else in those rows:
  `photon_knight`, `emp_saboteur`, `star_legionnaire`, `graviton_halberdier`, `warp_stalker` → `swing_energy`;
  `walker_mech`, `chrono_titan` → `swing_servo`.
- `cards.test.ts`: the seven `A14_2` rows take the new sound.
- `raw.test.ts`: the three A5 rows take the new sound; the frozen fixture (`tests/fixtures/content`, never edited) keeps
  `swing_whoosh`, through a small `FIXTURE_SFX` map next to `FIXTURE_UNIT`.
- `docs/DESIGN.md` A13: the row from `p7-swing-families.md`, after "Signatures drop 1":

```
| Late-age swings (P7, 2026-12-25, recorded in tools/audio/sources/p7) | `swing_servo` (a machine's blow winding up: a servo whine and a pneumatic hiss; the Walker Mech, the Chrono Titan), `swing_energy` (an energy blade: a plasma hum with a Doppler rise and fall; the Photon Knight, the EMP Saboteur, the Star Legionnaire, the Graviton Halberdier, the Warp Stalker). The whoosh's role and level |
```

DESIGN A14.2 lists these units with `swing_whoosh` too; the lead may want to update those seven cells in the same pass
(no test reads A14.2 from DESIGN; `cards.test.ts` types it in).

## Checked (with the patch applied on `audio-announcer`)

`npx vitest run src/content src/sim tests/integrity`: 136 files, 2120 tests passed, 1 skipped, 0 failed. Among them the
pins: `src/content/test/compile.test.ts` (the content hash), the golden replays in `src/sim/test/golden/` and
`src/content/test/counters.test.ts` (the counter matrix). `git status` after the run showed no golden, hash or counter
file changed: `sfx` is stripped before hashing (`PRESENTATION_KEYS` in `src/content/util.ts`).

## To land it

```
git apply docs/requests/audio-announcer-swing-families.patch
npx vitest run src/content src/sim tests/integrity
```
