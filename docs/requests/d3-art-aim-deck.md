# Request: the deck berths and the `aim` poses are ready to use (ART-3 to VIEW-3 / the orchestrator)

**From:** ART-3 (`d3-art`), PLAN-3 §6.9, the optional Drone Carrier `deck` anchor and Dish Crawler `aim`.
**To:** VIEW-3, or the orchestrator (`src/render/signatureFeel*.ts` are VIEW's files).
**Status:** part 1 done (VIEW-3 round 8: the deck drones are drawn at the berths). Part 2: left as it is, the attack's
hold covers the aim.

## 1. The Drone Carrier's deck berths

PLAN-3 §6.6 has the Drone Carrier's two drones hover just above its deck, "from a manifest anchor until ART's optional
`deck`". The berths are now measured on the carrier's own rig (no live sheet changed), the same way as the primed
anchors:

- `src/render/deckAnchors.gen.ts`: `DECK_ANCHORS_ART.drone_carrier`, two points, aft berth first, in
  `PRIMED_ANCHORS_ART`'s convention (from the hit centre, as shares of the body height measured from the head anchor,
  x along the drawn facing, y up). A point is where a hovering drone's feet go. At rest: aft (-25.5, 84.7) lu from the
  feet, fore (25.5, 56.1) (push 9: a few lu further apart, per push 8's review nit).
- `art/blender/deck_anchors.gen.json`: the same berths on every unique frame of every clip (they ride the hull, so they
  sway and bob with it on the walk, the attack and the hit).

The berths are stepped, not side by side: the deck between the island and the turret is about two drones wide, so two
drones level with each other hide each other. Aft sits high in front of the island, fore low over the deck by the turret.
`docs/reports/d3-art/drone-carrier-deck-berths.jpg` draws the Attack Drone's idle at both berths on the carrier's idle
and walk. Regenerate with `.venv-blender/bin/python art/blender/deck_anchors.py` (`--check` fails when stale).

**Proposed use:** the view does not draw the two hovering drones yet (I found no code for them). When it does, read the berth by index from
`DECK_ANCHORS_ART[cardId]` (as `PRIMED_ANCHORS` reads `PRIMED_ANCHORS_ART`), falling back to the view's own offsets for a
card without an entry. The drones' own hover bob stays the view's.

## 2. The `aim` poses are not played

The Ghillie Sniper has had an `aim` pose on its pose sheet, and the Dish Crawler now has one on `future/particle_cannon.sig.x`
(a 460 ms loop of its attack's held charge and partner frame, no new pixels). I found no code that plays an `aim`
pose: `updatePoses` sets `stand` for Cover, the Phalanx, the Firing Line, the Square and the Legion's shell, not for an
aim. During an aimed shot the view plays the attack with `impactAtMs`, and the attack's own held step (with its hold
loop) fills the wait, so the shot already reads; the pose would add nothing that the attack does not show.

**Proposed decision:** either leave it (the attack's hold covers the aim, and the two `aim` clips stay as unplayed data),
or, if the view wants a distinct waiting stance before the shot's own wind-up, set `stand = 'aim'` while
`state.aims.has(u.id)` and the view `hasPose('aim')`, with the attack played over it at the shot as today. No sim timing is
involved either way: the aim's length is the sim's, and the loop has no impact.
