# Track CONTENT-2 report: drop 2's overlay, schema and strings (milestone C2)

Branch `d2-content`, from `main-ipy06f` 0fae5b3 (with M0: `AttackDef.focus` is in `src/contracts/content.ts`). Brief:
`docs/signatures/PLAN-2.md` 6.3. X2 (the drop-2 matrix) waits for drop 1's switch-on and is not part of this job.

## Status

- **C2 done.** `contentFor({ signatures: 2 })` plays drops 1 and 2 and validates with no issue (hash `a28b54ee` on
  8c2541b, before the merge of `main-ipy06f` e1d1d06, which touched docs only). The live hash stays `7261ed9b`; drop 1
  compiles exactly as its overlay alone does (tested).
- Checks on the final tree: both `tsc` projects, `eslint` on my paths, the whole vitest suite (410 files, 9,304 tests,
  2 skipped; 342 s), `golden.test.ts` and `signatures.test.ts`. Merged `origin/main-ipy06f` (e1d1d06, docs only).
- No UI or view change, so no screenshots.

## What I built

| Commit | What |
|---|---|
| 8c2541b | `src/content/raw/signatures/drop2.ts` (the overlay), its registration in `drops.ts`, the schema, the strings |
| fe7191d | `signatures.drop2.test.ts` (24 tests) and `signatures.drop2.schema.test.ts` (7 tests) |
| (final) | this report, the merge of `main-ipy06f` |

### The overlay (`drop2.ts`)

- **All 40 Gunpowder and Industrial cards** get a signature (family, `card.<id>.strong` and `.weak`, named counters).
  Two ages of 20 distinct families each (the integrity gate's minimum of 20 is met exactly).
- **Changed rows** (a patch names only what changes; the test checks every other field and every other attack field):
  Corsair Hook 20 → 40 lu; Fusilier and Carbineer `line`; Cuirassier and Steam Golem Momentum (`charger`); Bronze
  Cannon siege range; Highlander Frenzy (replaces Guard); Powder Monkey and Dispatch Rider Raider; Voltigeurs Backstep;
  Dragoon Hardened 9; Armoured Car Hardened 12; Wall Gunner Aimed Shot; Grand Marshal War Cry; Riveter Shatter (replaces
  Big Wrench); Sapper Tunnel; Iron Mantlet Cover (steel); Steam Tractor Shove (cleave dropped, damage kept); Steam
  Driller Focus (`reach`); Flare Spotter text only (Spotting is an economy rule).
- **Showpieces:** Mammoth Matriarch Overrun (riders kept), Hydra Rampage (bites and venom kept), Lindworm Burn on its
  breath. Family chip changes; drop 1's Strong and Weak lines and named counters stay.
- **Economy:** `formation.links.firingLine` and `square` (A18.17.17 numbers, beside drop 1's links), `burn { healBp
  5,000 }`, `spotting { extraLu 100, marks ['mark'] }`.
- **Hold-back:** `HELD_BACK` in `drop2.ts`, order 4. Powder Monkey, 5. Dispatch Rider (after drop 1's Brigand). Tested:
  a held-back raider validates and keeps today's row and text under its Raider chip.
- **No plan swaps:** drop 2 adds and removes no card, so no General's War Plan needs one.

### `drops.ts`

- `SIGNATURE_DROPS = [drop1, drop2]`, so `contentFor`, `--signatures 2` and `?dev=1&sig=2` reach drop 2 through the
  existing `SIGNATURE_DROP_IDS`.
- `counterFileFor(drop)` now falls back to the highest lower drop with a matrix: drop 2 compiles with drop 1's
  `counters.sig1.json` until X2 (PLAN-2 section 4). Drop 1 and the live drop behave exactly as before.

### Schema (`schema.ts`)

- Structure: `StatusKind` `burn`; `AttackDef.focus`; the abilities `backstep`, `tunnel`, `overrun`, `rampage`;
  `economy.burn` and `economy.spotting`.
- Semantics (each with a negative test): Focus ramps above ×1 and resets no faster than its swing; a burn is a positive
  share for at least 1 s; `burn.healBp` ≤ 10,000; a backstep troop is a shooter (first attack reaches the ranks' line)
  and its hop ends before the next; a tunneler is a ground `siegeOnly` troop with `powerBp` in (0, 10,000]; an
  overrunner only passes smaller troops; Rampage needs a cleave and stays in the damage cap; a Spotting marker's mark is
  one `economy.spotting` reads, which reads marks only.
- Families: `FAMILY_MECHANIC` gains `lob` (it was missing: an arc without a minimum range), `firingLine` (the `line`
  role) and the seven drop-2 kinds. The "a card never hides a signature mechanic" list (renamed
  `SIGNATURE_MECHANICS`) gains `firingLine`, `burn`, `focus`, `backstep`, `tunnel`, `overrun`, `rampage` (Legendaries
  exempt, as before).

### Strings (`content.en.json`, drop-2 keys only)

- `card.<id>.sig.desc` for the 23 changed cards (20 + 3 showpieces), `card.<id>.strong` and `.weak` for all 40;
  `kw.<family>` for `hook`, `lob`, `volley`, `flying`, `firingLine` and the seven new kinds; `formation.firingLine` and
  `formation.square`. The Steam Tractor's text is A18.17.17's, word for word.
- The test checks every number a text spells against the data (Burn's 15% for 3 s and half heals, Focus's 30% up to
  ×2.5, the hop of 60 every 5 s, the 1.5 s surfacing warning and half-strength powers, Overrun's sizes and half stomp,
  Rampage's 10% and one bite up to two kills, Spotting's 100, the Firing Line's 20% and the Square's 50% and half speed,
  Hardened 9 and 12, the 1.4 s aim, the Marshal's cry, the cannon's 150 and quarter to bases), that every named counter
  appears by name in its "Weak:" line, chip names ≤ 12 letters, and that no drop-2 text or line repeats another card's.

## Decisions within the plan (for the lead to confirm or change)

1. **Steam Driller range 40 → 50.** A18.17.17 makes it a `reach` member, and the schema's reach role (A18.17.5, the
   second rank) needs a melee reach of at least 50 lu. At 40 it misses the enemy from the far end of a link (Mantlet
   half 12 + link 48 − Driller half 16 = 44 lu). The alternative is to lower the schema's line for drop 2; I chose the
   number so the Phalanx works as designed. G1 may move it.
2. **Flare Spotter's family is `spotting`** (the roster says "Sunder (kept) and a Spotting marker"). Industrial has no
   other Sunder, and the new keyword needs a card to show it. Its mark is unchanged.
3. **Highlander's Frenzy uses the Minotaur's numbers** (below 50%, +30% damage, +20% attack speed); the roster gives
   only "30% more damage and faster blows".
4. **Grand Marshal's War Cry:** every 10 s (his call-in's period), 200 lu (his old aura's radius), up to 8 allies, +20%
   pace and +15% damage for 4 s (the Elk Chieftain's boons). His call-in and cleave stay.
5. **Bronze Cannon:** range 600 (item51), minimum 150, one ball every 5 s and splash 50 (the low ends of A18.17.3's
   ranges, as drop 1's Mangonel), 27 to bases (110 / 4, rounded down).
6. **Raiders' named counters are melee stoppers only** (drop 1's rule): the Powder Monkey names the Corsair and the
   Highlander (the roster's Bagpiper is a support and the Swivel Gun a turret); the Dispatch Rider the Riveter and the
   Coal Miners (the Tinker's soldiers are a hidden summon, the Gatling Gun a turret; its Weak line still mentions the
   soldiers). The Sapper names the melee troops kept at the gate, the Riveter and the Coal Miners.
7. **Trench Mortar names one counter**, the Alpine Climber: the roster's other two (Iron Horse, Railway Gun) are Modern
   cards. A G3 question on drop 2's matrix.
8. **The Carbineer squares up too.** The sim's Square takes every `line` card (A18.17.5), so its text says so, although
   item51 lists it for the Firing Line only.
9. **Showpieces keep drop 1's Strong and Weak lines** (shared keys; changing them would change drop 1's strings).

## Open questions for the lead

1. **Stale live texts on kept drop-2 cards** (not my keys, so not changed): Drummer Boy says 15% faster (data 25%);
   Bagpiper says within 130 and 20% slower (data 140 and 35%); Mesmerist every 15 s (data 12 s); Clockwork Tinker every
   8 s (data 7 s). They show under drop 2's chips too. A one-line string fix each, for whoever owns the live keys.
2. **`compile.ts` `plainLevy`** strips drop 1's attack fields from a levy but not `focus` or an on-hit `burn`. No drop-2
   levy template carries either (the test checks the levies of both ages), so nothing breaks; for safety the lead may
   add `focus` to the stripped fields:
   ```diff
   -  const marked = (a: AttackDef): boolean => a.shove !== undefined || a.shatter !== undefined || a.aim !== undefined || a.coverPass !== undefined;
   +  const marked = (a: AttackDef): boolean => a.shove !== undefined || a.shatter !== undefined || a.aim !== undefined || a.coverPass !== undefined || a.focus !== undefined;
   ...
   -  return { ...rest, attacks: u.attacks.map(({ shove: _shove, shatter: _shatter, aim: _aim, coverPass: _coverPass, ...a }) => a) };
   +  return { ...rest, attacks: u.attacks.map(({ shove: _shove, shatter: _shatter, aim: _aim, coverPass: _coverPass, focus: _focus, ...a }) => a) };
   ```
3. **`src/contracts/content.ts`:** M0 put `burn?` and `spotting?` between the Ranks doc comment and `formation?`, so the
   Ranks comment now documents `burn`. A cosmetic move of the two fields above that comment.
4. **G2 pre-read** (not a gate: drop 1's matrix, which plays Gunpowder and Industrial with today's mechanics). 71 of 105
   named pairs score ≥ 60 today. Below 60, by kind:
   - Scenario pairs drop 1 also could not show in duels: raiders (Powder Monkey: Corsair 43.8, Highlander 41.2;
     Dispatch Rider: Riveter 48.5, Coal Miners 37.6), the Square against charges and leaps (Cuirassier: Fusilier 23.0;
     Hussar: Fusilier 18.2), arcs over Cover and lines (Iron Mantlet: Bomb Bowler 31.4, Trench Mortar 36.5; Carbineer:
     Bomb Bowler 23.5; Fusilier: Grenadier 27.7; Steam Tractor: Trench Mortar 20.0), chaff against a charge (Steam
     Golem: Coal Miners 17.4).
   - Pairs drop 2's kinds should move (re-read on X2): Armoured Car vs Riveter 27.2 (Shatter now skips Hardened), Land
     Dreadnought vs Steam Driller 45.3 (Focus), Coehorn Crew vs Bronze Cannon 24.0 (siege range), Highlander vs Coehorn
     Crew 35.1 and Mesmerist 37.4 (the Guard goes).
   - Pairs likely to fail on X2 too, candidates for a rename: Voltigeurs vs Blunderbuss 17.0 and Grenadier 16.8 (they
     outrange both, and Backstep makes them harder to catch); Corsair vs Blunderbuss 24.3; Hussar vs Mesmerist 27.3 and
     Highlander 25.0; Dragoon vs Wall Gunner 28.8 and Coehorn Crew 36.1; Grand Marshal vs Wall Gunner 35.0; Riveter vs
     Carbineer 26.8; Cuirassier vs Bagpiper 42.6; near misses Grand Marshal vs Grenadier 58.5, Clockwork Tinker vs Bomb
     Bowler 56.5, Bronze Cannon vs Balloon Admiral 54.3, Alpine Climber vs Spark Scientist 48.8 (and back 51.2), Coal
     Miners vs Bomb Bowler 48.0.

## Notes for the other tracks

- **Everyone:** `contentFor({ signatures: 2 })` is ready. It compiles with drop 1's matrix (`counterFileFor(2)` is drop
  1's file) until X2, so its `strongVs`/`weakVs` and the AI's counter scoring read today's mechanics for these ages.
- **UI-2:** new keys `kw.{hook,lob,volley,flying,firingLine,burn,focus,backstep,tunnel,overrun,rampage,spotting}.{name,
  rule}` and `formation.{firingLine,square}.{name,rule}`; `formationsOfRole(c, 'line')` is `['firingLine', 'square']`
  on drop 2. The three showpieces show their new chip with drop 1's Strong and Weak lines.
- **AI-2 and GATES-2:** the cards per kind are Lindworm (burn), Steam Driller (focus), Voltigeurs (backstep), Sapper
  (tunnel), Mammoth Matriarch (overrun), Hydra (rampage), Flare Spotter (spotting marks; the Long range and siege range
  troops of every age read them). Line members: Fusilier, Carbineer.
- **SIM-A2 and SIM-B2:** the overlay's numbers are A18.17.17's starting values exactly (the test pins them).
- **X2 (later, this track):** `npx tsx tools/counters.ts --signatures 2` writes `generated/counters.sig2.json`; then
  register it in `SIGNATURE_COUNTERS` in `drops.ts` (the fallback stops applying by itself).
