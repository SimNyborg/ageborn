# Request: the Board Bandit plays `board_hop` when it tramples (ART-3 to VIEW-3 / the orchestrator)

**From:** ART-3 (`d3-art`), PLAN-3 §6.9 milestone W3 (Board Bandit, `void_skimmer`, "`board_hop` with its per-pass kick").
**To:** VIEW-3, or the orchestrator, who applies it (`src/render/signatureFeel.ts` and `src/visuals/adapters/atlas.ts` are
VIEW's files).
**Status:** proposed. The clip itself is authored on `d3-art` (`art/blender/units/void_skimmer.py`, `_board_hop`); its
sheet is rendered once MOTION-LIB's ground-dust fix for Future and Cosmic machines is merged (the brief's order). Until
the view plays it, the clip is loaded and never shown, so nothing changes.

## Why the view must change

Overrun (A18.17.17) has no clip hook. The sim emits a trample per small troop the Board Bandit passes over
(`trampled(id, by, tick)` in signatureFeel), and the view shows only the trampled troop's tumble. The brief asks for a
per-pass kick on the Bandit itself, so the view has to start the Bandit's pose on that event. A trample is instant in the
sim (no duration, no impact time), so `board_hop` carries no sim timing: it is a 590 ms one-shot that is the view's own,
like Backstep's `hop_back`.

## The clip

`board_hop`, 7 frames, [50, 70, 80, 90, 90, 100, 110] ms = 590 ms, not looping, `impactAt` on frame 3 (the kick). A crouch,
the board pops up 21-23 lu under the rider, the back foot kicks out at the top with a streak and a small burst, the board
lands with a squash and a dust puff, and he rides out into the walk. It never leaves the lane line by more than the hop.

## The change

```ts
// src/render/signatureFeel.ts, SignatureFeel state: remember the trampler as Backstep remembers the hopper
trampled(id: number, by: number, tick: number): void {
  this.tumbles.set(id, { tick, by });
  this.kicks.add(by); // new: a Set<number>, cleared each frame like `hops`
}

// beside updateHops, called from the same place
/** Overrun: a view with a `board_hop` clip plays it on the trampler, once per pass (not restarted while it plays). */
private updateKicks(): void {
  if (this.state.kicks.size === 0) return;
  for (const id of this.state.kicks) {
    const u = this.host.unit(id);
    const v = u?.view as (UnitView & PoseView) | undefined;
    if (u && !u.dying && v?.hasPose?.('board_hop') === true && v.current?.() !== 'board_hop') u.view.play('board_hop');
  }
  this.state.kicks.clear();
}
```

```ts
// src/visuals/adapters/atlas.ts: the hop starts its own motion, so it cuts in like hop_back
const CUT_IN_POSES: ReadonlySet<string> = new Set(['burrow', 'surface', 'hop_back', 'board_hop']);
```

"Not restarted while it plays" matters: Overrun's `everyMs` is 2000 but a pass over a packed group tramples several troops
in the same tick or a few ticks apart, and a restart on each would stutter the board. If the view has no `current()`, the
same guard works with the tick of the last kick per trampler (skip if under 590 ms ago).

## How to check

`?dev=1#sigfx/<a scene with the Board Bandit passing small troops>`; the Bandit hops once per pass, the kick lands as the
first troop tumbles, and he is back in the walk before the next pass.
