# Request (MERGE15 to the orchestrator and the drop-3 lead): start SIM-C3, the Samurai's Draw sim kind

**Asked by:** MERGE15 (queue item 15, phase 4, branch `merge15`), 2026-12-27.
**Status: answered and built.** The orchestrator gave SIM-C3 to MERGE15 as a separate WP2 job on `merge15` (its
ruling on push 28); push 30 builds it (`src/sim/systems/draw.ts`). The text below is the request as asked, kept for
the record, with the G2 list corrected to the ruling.
**Owner of the work:** SIM-C3, the Samurai's own sim track (`docs/signatures/PLAN-3.md` section 5 and 6.3b). It is not
started: no branch, brief, report or feedback file exists for it, and no earlier request asks for it. PLAN-3 orders it
("after K3a and K3b have merged") and leaves its brief, effort and report to the Samurai's plan
(`docs/design-history/item15-samurai-age.md` 4.2, B15.5, 9.1 step 2 and 9.2). So the orchestrator, or the drop-3 lead
if the orchestrator delegates it, is the one who can start it. MERGE15 does not touch `src/sim/` (layering and Part C
ownership), so the work cannot move to this branch without that decision.

## Why now

Its preconditions hold on `main-ipy06f` (41b9c34b):
- **M0 is in:** the `draw` ability in `src/contracts/content.ts` (`readyMs`, `sheatheMs`, `multBp`, `drawMs`,
  `clearLu`), `UnitState.draw` (set at spawn in `units.ts`), its hash tags in `hashState.ts`, and the compiled
  `DrawRules` in `rules.ts` (`draw: drawRules(def)`, "used by no rule yet (SIM-C3)").
- **K3a and K3b have merged:** SIM-A3's `systems/delayedImpact.ts`, `fuse.ts` and `dive.ts` and SIM-B3's
  `systems/hardlight.ts` are on `main-ipy06f`.
- **Content uses it behind a switch:** `contentFor({ signatures: 2, merge15: true, shogun: true })` gives the Foot
  Samurai `FIRST_CUT` (`src/content/raw/shogun/table.ts`); live, drop 1, drop 2 and the merged build never compile a
  `draw` rule, so the kind can be built and stay inert on every live hash.

## The work (from `item15-samurai-age.md` 4.2, B15.5; follow 4.2 itself where this summary is shorter)

In its own modules (`src/sim/systems/draw.ts`, `src/sim/sig3cRules.ts`) with one hook per shared file, as PLAN-3 5:
`UnitState.draw.phase` ready | spent | sheathing (no "drawing" phase: a cut in its windup is already spent, 4.2 rule
2); the cut (windup `drawMs`, the first hit × `multBp`) when a ready troop's attack 0 starts the first swing of a fresh
engagement at an enemy troop, never at a fort or the base (they get a plain swing and the troop stays ready); a cut and
an enemy melee impact on its troop on the same tick resolve the cut first; the spoil of that troop's swing (the
`charge` swing included); "a melee hit that lands first spends the cut"; a stun on a ready troop spends the cut (rule
5); the sheathe after `readyMs` with no enemy ground troop within `clearLu`;
`attackStarted.draw` and the age's three events; `Observation.units[].ready` from `UnitState.draw.phase === 'ready'`
(the AI review of push 20 asked for exactly that source). Tests on a fixture copy (4.2's list); every golden
byte-identical; its own golden after drop 3's.

## What is blocked until it lands (MERGE15's phase 4)

Everything below is built behind `SHOGUN_LIVE = false` and reads `inert` or "not fired" today:
- **The scripted bait check** (4.10) and **`cut_bait`**: cannot judge (`pass: null`).
- **The tell scenarios** `cut_charge` (no swing is spoiled), `cut_brace` and `cut_shoot` (a tell since the ruling on
  push 28); the G2 row **`draw_reach`** can fail but cannot pass (`lostWhileInert`).
- **G5's `mono_draw` and `draw_hold`** mean what 4.10 asks only once samurai cut.
- **G8's "Heavy beats Infantry ≥ 65 with the First Cut in the matrix"**: today's cells are an upper bound.
- **4d:** the Samurai golden on a fixture copy (it plays cuts) and the `strength` rows with and without the AI's
  First Cut rules.
- **The AI's bait and Hold rules** (4.8, tier V and VII): they act on `Observation.units[].ready`, which nothing fills.
- **The age's switch-on** (9.1 step 6) and the G9 and G10 captures of the cut, the spoiled swing and the sheathe.

What MERGE15 can still do meanwhile: the first tuning pass on rows the cut can only make worse for the counter side
(4e on G2 and G8, push 28), the copy pass, and the art round's inputs.

## Asked

1. Start SIM-C3 as its own track (a cloud builder on its own branch, owning only the paths above), or tell MERGE15 to
   take it as a separate WP2 job on a separate branch.
2. Name who reviews it, and whether its golden waits for drop 3's (PLAN-3 says it does).
