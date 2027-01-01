# Request: tell the render overlay when a Focus stack resets (DROP2-FIX to the event mapper owner)

**From:** DROP2-FIX (`drop2-fix`), answering `docs/signatures/reports/drop2-review-art.md` S2-2 (b), last part.
**To:** the owner of `src/render/eventMapper.ts`, through the orchestrator. **Status:** proposed, not applied.

The review asks for "a short ring flash on the target when the stack resets". The bit's heat steps, residual glow,
heat haze and sparks from the third hit are done on `drop2-fix` in `FocusHeatFx`. A reset, though, is a stack that
stops growing without a final bite: today the mapper only emits `sig.focus` on a stacked hit, so the render side
cannot tell a reset (swarm, stun, stagger or a new target) from a Driller that is still winding up.

Proposal: when the sim's Focus stack for a unit goes from 2 or more back to 0 while both units live, the mapper emits
one `sig.focus` event with `step: 0` and `reset: true`, at the old target, with the same `follow` rule. The overlay
then plays a 200 ms cool-grey ring flash (no new colour) on that target. With `step: 0` absent the overlay keeps
today's behaviour, so the change is safe to land on either side first. No sim change: the stack is already in the
unit state the mapper reads.
