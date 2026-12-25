# Request: GATES-3 to F2-GATES (then to whoever holds `tools/**` after F2): wire drop 3's tools into the shared ones

From: GATES-3 (branch `d3-gates`), 2026-12-25. For: F2-GATES while F2 runs; GATES-3 itself once F2 closes (PLAN-3 s5:
`tools/**` returns to GATES-3 then, so GATES-3 can make these changes without a further request).

Drop 3's tools live in `tools/signatures/drop3*.ts` because F2-GATES owns the shared tools while F2 runs (PLAN-3 6.10).
They work on their own today (tests in `tools/test/signatures3*.test.ts`), but four shared places should call them so
`--signatures 3` reaches every tool and "AI off" is fully off. None of the changes moves live, drop-1 or drop-2 play:
every hook is a no-op on content without drop 3's fields (tested: `stripDrop3` returns the same object, `drop3Variant`
returns null for any id it does not own, `drop3OffBook` finds no `sig3*` field).

## 1. `tools/lib/jobs.ts`: "AI off" fully off (PLAN-3 6.10)

```ts
import { drop3OffBook, stripDrop3 } from '../signatures/drop3AiOff';

export function sigOffContent(content: CompiledContent): CompiledContent {
  ...
  for (const u of Object.values(book.units)) u.sig = null;
  drop3OffBook(c);            // new: the drop-3 book facts AI-3 lists (sig3* fields), none today
  offContents.set(content, c);
  return c;
}

export function stripSignatures(o: Observation): Observation {
  return stripDrop3({ ...o, units: o.units.map(({ charging: _c, formation: _f, testudo: _t, burrowed: _b, ...u }) => u) });   // new: fuse, diving, coverOff, primed
}
```

## 2. `tools/signatures/variants.ts`: drop 3's `<kind>.off[.<card>]` variants

```ts
import { drop3Variant } from './drop3Kinds';

export function isVariantId(id: string): boolean {
  return /* today's test */ || /^(fuse|dive|hardlight|healTags|pulse|volleyRow|splashStagger)\.off(\.[a-z0-9_]+)?$/.test(id);
}

function build(base: CompiledContent, id: string): CompiledContent {
  const d3 = drop3Variant(base, id);   // new, first: null for every id it does not own
  if (d3) return d3;
  ...
}
```

## 3. `tools/proxies.ts`: register drop 3's G5 proxies

- Add the ten ids of `DROP3_PROXIES` (`tools/signatures/drop3Proxies.ts`) to `ProxyId`; in `STRATEGIES`, each entry is
  `{ ...PROXIES3[id].strategy, id, title: PROXIES3[id].title, plan: PROXIES3[id].plan }`.
- `SIGNATURE_PROXIES[3] = ['overrun_rush', 'hardlight_ball', 'heal_ball', 'decoy_screen', 'mono_dive', 'mono_fuse',
  'mono_air', 'mono_mech', 'air_base_share', 'form_then_charge']`.
- The mono proxies need their group: either a `MonoGroup` per drop-3 group (`dive`, `fuse`, `air`, `mech`, `overrun`,
  read with `isDiver`, `isFuse`, `isAirUnit`, `isMech` and `!isAirUnit`, `isOverrun`) in `inMonoGroup`, with
  `train: 'mono'`, or `createProxy` wraps them in `MonoDriver` as `createProxy3` does. The first is the board's own
  pattern and is preferred.
- `tools/exploits.ts`: `DROP_FORMATS[3] = ['short.industrial', 'full', 'w2.modern']` (DESIGN A18.17.18 G5).

## 4. `tools/signatures/scenarios.ts`: one lane loop

`runLane` reads its events inside its own loop, so `drop3Lane.ts` is a smaller copy with drop 3's tallies. After F2:
add an `onEvents?: (ev: readonly SimEvent[], ctx) => void` hook and a `stunPlanters` option to `runLane`, and make
`runLane3` a thin wrapper, so the two scenario runners share one set-up and score.

## 5. `tools/sim-cli.ts`, `tools/skill.ts`, `tools/gates/*`

- `sim-cli.ts`: `scenarios3`, `breakers3`, `g4` (drop 3's merged-age reading) and `shards3` commands that call the
  functions behind `tools/signatures/drop3.ts`; `--merge15` once item 15's overlay exists (no overlay exists today, so
  nothing can read it yet).
- `skill.ts`: drop 3's rows (`drop3SkRows`) on the board under `--signatures 3`, the lever seats through
  `seatController` (a `SeatSpec` kind `lever3`, or the levers as `Strategy` flags if the board prefers).
- `tools/gates/run.sh` and `lists.ts`: drop 3's batch names as `drop3Batches` lists them (`g2.scenarios3`,
  `g6.breakers3`, `g1r.<card>`, `sk3.<row>.<format>`, `g5.<format>` for G5's three formats), and the README's shard
  table from `npx tsx tools/signatures/drop3.ts shards --signatures 3` on the measured commit.
