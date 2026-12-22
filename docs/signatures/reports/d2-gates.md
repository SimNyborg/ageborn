# Track GATES-2 report: the tools and gates of signatures drop 2 (milestone G2)

Branch `d2-gates` (from `main-ipy06f` 0fae5b3, M0 inside). Brief: `docs/signatures/PLAN-2.md` section 6.7.

## Status (newest first)

- 2026-12-22, final: the drop-2 gate tools are built, tested and pushed. K1, K2 and C2 were still not on
  `main-ipy06f` at the last fetch, so no smoke row has run on real drop-2 content. The smoke table's batches ran end to end
  through the script on a drop-2-shaped test content instead (0 crashes), except `bench` and `g7`, which are drop 1's
  unchanged commands. When C2 lands, `tools/signatures/smoke2.sh` runs the
  whole table in one command. Tuning (T2) waits for drop 1's switch-on and X2, as the brief says.
- 2026-12-22: started. Read PLAN-2 1-6, DESIGN A18.17.13-A18.17.17 and drop 1's gate tools and report.

## What was built

| Commit | What |
|---|---|
| a097b271 | Reference content (drop n is measured against drop n-1), drop-2 roles, the kind-off variants, the proxies `tunnel_rush`, `line_ball` and `focus_wall` with their G5 gates, the test content `tools/test/drop2Fixture.ts` |
| 3d2f9f09 | G2's scenarios for Focus, Backstep, Tunnel, Overrun and the line; `sim-cli kinds` (every family on and off, Spotting with and without its marker, Burn against heals); G6's Firing Line and Square breakers; G1's baseline probes (`sim-cli probes`); the gate table on the drop's own ages |
| 4f1ff1ce | The smoke table `tools/signatures/smoke2.sh`; fixes found in the dry runs (square rows, fast-melee answers, the square's splash breaker, `probes --cards-for`, `gates --patch`) |

All of it is in `tools/**`. Nothing outside the owned paths was changed, and `tools/counters.ts` was not touched.
Drop 1's runs measure the same as before: the reference content of drop 1 is the live content, new variants and
proxies are only added, `FORMATION_ORDER` gained `line` at the end (no drop-1 card is a line member), and drop-1 pairs
never match a drop-2 scenario. The 45 existing tool and integrity test files still pass.

### `--signatures 2` in every tool

`tools/lib/signatures.ts` already took any drop id in `SIGNATURE_DROP_IDS`. New: `referenceDrop`,
`referenceContent(drop)` and `dropOfContent(content)`. `balance --live-rows`, the `live` and `revert.<card>` variants,
bench, ablation and the gate table all read the reference content, so a drop-2 card is compared with its drop-1 self,
not with the shipped game.

### G5: the new proxies

| Proxy | Plan | Gate |
|---|---|---|
| `tunnel_rush` | Mono Tunnel (Sappers) on Charge | ≤ 25% vs tier VII |
| `line_ball` | Fusilier or Carbineer lines in slot 1, the Square at the flag (`flagBall`, hold 800) | the turtle band 35-45%, a Bell row ≤ 50%, and no better than `formation_ball` (`exploit.line_ball.<format>.vsControl`) |
| `focus_wall` | Iron Mantlets in slot 0, Steam Drillers in slot 3, mass then charge | ≤ 50% vs tier VII |

Formats: Short War has no drop-2 age, so drop 2 adds `short.medieval` (Medieval, Gunpowder, Industrial) to Short and
Standard.

### G2: the family scenarios (`sim-cli kinds`)

Each row runs the kind on and off (`<kind>.off.<card>`, `links.off.firingLine`, `links.off.square`, `spotting.off`,
`marks.off.<card>`). A row whose kind never fires is not judged; it says so, so a missing sim rule shows up as a skip
with a reason, never as a pass.

| Family | Answers picked from the data |
|---|---|
| Focus | chaff, a summoner |
| Backstep | the fastest melee (speed ≥ 70, no raiders or leapers), a leaper |
| Tunnel | the age's Infantry and Heavy gate defenders, and the gate turrets alone (the age's baseline turrets); pass when the raid keeps ≤ 25% of its open-lane damage |
| Overrun | a braced troop, a large troop |
| Spotting | the marker plus two shooters holding, with and without `economy.spotting` and the marker's mark |
| Firing Line | artillery, a lob |
| Square | a charger, a leaper (the charger is the threat, the line the answer) |
| Burn | the burn card charging Heavy commons with a healer behind; Burn ticks must land and the healing must fall |

### G6: the Firing Line and the Square

`sim-cli formations --ages gunpowder,industrial` runs both on and off with paired seeds. Breakers:
Firing Line: artillery, a lob, a charger in the open, a leaper. Square: artillery, a lob, splash, a shooter.

### G1: baseline probes

`sim-cli probes` picks one probe per changed baseline card by rule: the first unchanged released card of the same
group and age, not in the drop's plan, by rarity, then table order. On drop 1 the rule gives the lead's own picks
(Pelt Rager, Squire Pair, Yeoman Archer, Greatsword Knight). `--cards-for <age>` prints the card list for the G1 batch.
Probes appear in the gate table only for drop ≥ 2, so drop 1's table is unchanged.

### The smoke table

```
tools/signatures/smoke2.sh            # all batches, reports under reports/sig2/, then reports/sig2/gates.md
tools/signatures/smoke2.sh kinds g6   # chosen batches; FORCE=1 re-runs a batch whose report exists
```

Batches: `kinds`, `g1.<age>` for all five ages (changed cards and probes in the one-age window, with live rows), `g5`
(the drop-2 proxies on `short.medieval` and `standard`), `g6`, `duels`, `bench`, `g7` (the full exploit set; long) and
`gates`. Estimated time on this 4-core machine: about 20 minutes per G1 age, 2-3 hours for the whole table.

## Dry runs on the test content (data is fake; these find broken tools, not numbers)

The test content is drop 1 plus invented drop-2 fields (`drop2Fixture`). kinds, g1.industrial, g5.short.medieval, g6, duels and
gates ran through `smoke2.sh` with 0 crashes. What the runs
showed, for whoever tunes after X2:

- **The sim rules for Focus, Backstep, Tunnel, Overrun, Burn and Spotting did not fire** (0 Focus steps, hops,
  surfacings, tramples, Burn ticks, Spotting shots). That is expected while K1 and K2 are not merged; the rows say
  "not judged" and will start judging when the rules land. If a row still skips after K1 and K2, the set-up or the
  data is wrong, and that is the first thing to look at.
- **The Firing Line and the Square form**, and both come out weak in the fixture: the Square loses value against a
  charge (10.6% with it vs 12.2% without for Fusiliers vs Cuirassiers; 9.5% vs 15.0% for Carbineers vs Steam Golems),
  and the G6 runs gave it −1.6 to −6.1 points. Lobs never beat a held Firing Line (0.0% and 25.5%). Worth a look once
  C2's real numbers are in.
- G1 in Industrial: the fixture's Dispatch Rider (given Raider for the test) fell 34 points and the Iron Mantlet rose
  10. Fake numbers; they show the live-row comparison works.

## Decisions

1. Drop n is measured against drop n-1, not against the shipped game (`referenceContent`). For drop 1 that is the
   same thing.
2. G5 for drop 2 adds `short.medieval`, because Short War holds no drop-2 age.
3. The line ball is gated like a turtle (band 35-45%, Bell ≤ 50%) plus one more row: no better than
   `formation_ball`, its drop-1 control.
4. A tunneler is judged by its tunnel scenario only, like raiders in drop 1.
5. The static gates read the drop's own ages; for drop ≥ 2 the changed cards are found across all ages (drop 2 also
   changes the Legendary showpieces in Stone, Bronze and Medieval).
6. Fast melee means speed ≥ 70 (`FAST_SPEED`), not a raider or a leaper.

## Open questions for the lead

1. Industrial has no unchanged Heavy, so the Steam Golem gets no baseline probe (the gate table shows it as pending).
   Pick a probe by hand, or accept the card's own live row?
2. Gunpowder may also lack an unchanged Infantry or Heavy, depending on C2's overlay. Same question.
3. Is `short.medieval` the right G5 format for drop 2, or should Standard alone carry it?
4. If the Square's value stays negative on C2's data, is that a tuning issue (T2) or a rule issue for K2?
5. A tunnel raid report in `sigrows` (like drop 1's raider rows) was not built; the tunnel scenario covers G2. Needed?

## Notes for other tracks

- K1/K2: the kinds rows read the events `attackStarted.focus`, `backstep`, `tunnel` (phase `surfacing`), `trampled`,
  `rampage`, `projectileFired.spotted`, `hit.burn`, `healed` and `formed`, as named in A18.17.17. A renamed event
  makes the row skip.
- C2: the tools find families by field (`AttackDef.focus`, the abilities, onHit `burn` and `mark`, `formation: 'line'`,
  `economy.spotting`, `economy.burn`). The test content in `tools/test/drop2Fixture.ts` shows the shapes they expect.
- X2: run `tools/signatures/smoke2.sh` first; every batch writes one report folder, and `gates` builds the table.
