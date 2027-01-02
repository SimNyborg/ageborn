PASS, f999eac1 (head fb637b68)

# VIEW-3 round 9: review of the geode's burst and cracks

Both drawings now say what the card does. Nothing needs fixing.

**The burst: broken crystal from the first frame.** In `r.geode` at ticks 89-95 big and small shards fly off at odd
angles, and no ring of petals forms. In the brawl (82-87, 130-132) two bursts at once read as one heap of shards. They
still cover the middle of the fight for about half a second, but troops show between them now. Lite's seven shards and
Reduce motion's still ones are not a flower either. In Reduce motion the two tall shards can pass for ears, as the report
says. It is brief, and I would leave it.

**The cracks: a cracked stone, not lightning.** Dark, thin, branched lines run over the faces of the slab and the head.
Hurt more, the guard shows more of them: one on the slab, then the front of the head, then its back.

- **At rest** (ticks 40, 60, 80): they follow the facets and stay inside the outline.
- **In a swing and leaning** (45, 50, 55, 65, 70, 88): they turn with the head and the slab, and none sticks out into the
  air. Where an arm or a blade covers the slab, they are covered too.
- **At game scale** they are quiet. Alone they can be read at 844 x 390 and still just seen at 1280 x 720. In the brawl
  the health bar says it first. That is acceptable: the burst needs no action from the player in that second.

Seen at 844 x 390 in default, Lite and Reduce motion, and at 1280 x 720 in default; `r.geode` and `r.brawl3` in each.

## Did anything else move?

One thing outside the two drawings, on purpose: the battle view now also asks for damage spots and level marks by the age
of the sheet that draws a unit. I compared each card's age with the folder of its sheet, in all four drops. On live, drop 1
and drop 2 none of the cards I could match to a sheet differs (167 or 168 cards; 48 had no sheet by that name). So nothing
new is loaded there. On drop 3, 21 ex-Cosmic cards differ, and they get the damage marks they lacked. The builder's
account of the fault is right, and the point for MERGE15 stands.

The rest of the round's code is the burst, the cracks and their tests.

## Checks

- Typecheck passes, eslint passes on the changed files, and `src/render`, `src/visuals/test`, `src/dev`, `tests/integrity`
  and the sim's goldens pass: 166 files, 6,072 tests, 1 skipped. The live and drop-2 digests are among them.
- main-ipy06f has moved on to d76057fc. A trial merge has no conflicts. I did not run the tests on that merge.
- I did not run the build or e2e, and did not measure the cost again.
