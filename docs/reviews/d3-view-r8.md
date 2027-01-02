FIX, 9180b6eb (head e54e783b)

# VIEW-3 round 8: review

Two of the seven new tells say the wrong thing to a newcomer: the geode's burst is a flower, and its cracks are
lightning. Both are drawing changes in `signatureRecipes*.ts`. The other five tells, the three findings from round 7, the
cost and the merged code are good. Nothing here is a risk to live, so the merge itself can go ahead if that helps; the two
points should be closed before drop 3 goes live.

## To fix

**1. The geode's burst reads as a white flower.** At tick 89-90 of `r.geode` twelve pointed petals stand round one core.
In `r.brawl3` at 82-84 two big daisies open side by side. From tick 92, when the splinters turn and part, it is crystal.
In Reduce motion it never gets there: the splinters stand still at 0.6 of their way, all pointing outward, until they
fade. That is the "still ring of points" the recipe's own comment rules out.

The cause is that every splinter points exactly away from the middle (`r: a`) and that their inner ends meet. I tried this
in a scratch copy, and the flower was gone in default and Reduce motion, alone and in the brawl:

- Nine splinters of clearly unequal size: `[-62, 1.9, 1], [-158, 1.45, 0.95], [-8, 1.1, 0.9], [-112, 0.8, 0.6],
  [14, 1.3, 0.55], [-30, 0.6, 1], [-188, 0.7, 0.6], [-84, 0.55, 1], [-136, 0.5, 0.75]`.
- Each starts already turned: `r0 = a + turn`, with `turn` as now.
- They leave the core at once: 0.35 of the way at t 0, 0.75 at t 0.15, 0.92 at t 0.5, 1 at the end.
- Reduce motion: still, but at the full distance and with `r0`.

I did not try Lite with these values. Its `slice(0, 7)` takes the seven first, so check it once.

**2. The cracks read as lightning.** A white zigzag in a thick black rim is the sign for electricity, so the guard looks
shocked or angry, not about to split (`r.geode` 45, 65, 80). When it leans back, the head's bolt also sticks out into the
air beside the head (65 and 88), which finishes the bolt.

Asked: a crack that stays inside the body's outline on every frame, and no white bolt. Long, thin and uneven, in the
crystal's own dark violet with the light as a hairline, is the direction I would try. Smaller branches on the same spots
are not the answer: I tried that, and it read as sparks.

## The seven, read blind

Read from single frames at 844 x 390 before I opened the report or the diff.

| Tell | My first sentence | Right? |
|---|---|---|
| Crystal Guard, burst | A white flower opens where it fell, then breaks into shards | No, see 1 |
| Crystal Guard, cracks | It has been struck by lightning | No, see 2 |
| Drone Carrier | Two drones sit on the tank; the tank dies and they fly off | Yes |
| Sky Hermit | The ring over its head drops and sweeps out; the enemies it met stand in violet | Yes. That they take more damage is not readable, and need not be |
| Can Opener | It hooks him and drags him in; something like a magnifying glass or a can's tab comes off | The pull, yes. The object, only with the card's name |
| Assault Gun, third shell | This one goes right through him and out of his back, and he sees stars | Yes |
| Star Mortar | Three stars fall and land in a row | Yes |

The can's tab may stay. The pull is clear without it, and the name explains the rest. I tried a fuller tab with an oval
hole, and it was no better.

Lite: the same readings as in default; seven splinters are still petals at tick 90. Reduce motion: the same readings,
except that the burst stays a flower throughout.

## In the 20-troop fight

- **Health bars and badges:** the bars are drawn over all seven. Only the gold number covers one for a moment, as before.
- **The strafe's strip:** it stays readable through the pulse, the violet ground and the tab (ticks 33-60). The violet lies
  partly under it, in another colour and without an edge.
- **Clutter:** the two bursts together are the only moment that hides the fight, for about half a second. The values in
  point 1 also open gaps in it.
- **The pulse's ring** passes over the Hermit's own troops first, but only enemies glow after it. That is enough.
- **The three stars** are quiet and gone in half a second. Three troops did not disappear behind them.

## The three findings from round 7

- **Strafe: fixed.** In `r.strafe` the first bolt lands on the front enemy and the sweep goes on from there. I worked the
  new start out again in twelve bot matches (6 strikes, 36 bolts): none on the Strafer's own side, ten on enemies, the
  rest on open ground. The old start on the same strikes: five on its own side, in three of the six.
- **Bulldozer: fixed.** From tick 52 to 122 of `r.dozer` no troop jumps in front and back again. Each comes out once, when
  the machine is past it.
- **Mend: fixed in the code.** Sprouts that open when more than two are up are drawn at 0.8, and troops healed on the same
  tick are all counted first. I read this and its test passes; I did not look at a crowd with a Nurse on each side.

## Live, earlier drops and cost

- The live and drop-2 digests, the sim's goldens and the builder's tests that none of the seven shows on live or drop-2
  content pass. Every new branch asks for a drop-3 rule first. I did not take new pictures of a live fight this time.
- Cost, 844 x 390, same scenes on both builds (`stress3` 600 frames, `r.brawl3` 260):

| | Round 7 | Round 8 |
|---|---|---|
| `stress3`, High | 21.4 draws (max 53) | 21.5 (51) |
| `stress3`, Lite | 12.3 (36) | 12.3 (36) |
| `r.brawl3`, High | 17.6 (63) | 16.8 (57) |
| `r.brawl3`, Lite | 13.1 (58) | 12.4 (52) |

Particles are the same (82 and 80 at most in the brawl), nothing is dropped, and the time per frame has not changed.

## Checks

- On the branch: typecheck passes, eslint passes on the changed files, and `src/render`, `src/visuals/test`, `src/dev`,
  `tests/integrity` and the sim's goldens pass: 165 files, 6,041 tests, 1 skipped. I did not run the build or e2e.
- **Merge with main-ipy06f at 28494069** (it has moved since the branch last took it in): one conflict, in
  `docs/decisions.md`, where both sides added text at the end. Keep both. The code merges by itself. On the merged tree
  typecheck passes, and the same tests pass: 166 files, 6,066 tests, 1 skipped.

## AI tells (Part 8)

1. Specific: no two of the seven shapes can be swapped. Crystal, halo, tab, the carrier's own drones, a blast with a
   direction and fallen stars each belong to their card. The cracks are the exception: a lightning sign would fit any
   shocked troop in any game. See point 2.
2. Seen in its set: yes, alone and in the brawl.
3. Residue: none found.
4-5. One look, materials that read: the outlines match the troops'. The burst's material is not clear until it parts.
6. Things must work: yes.
7-10. No UI, copy or names changed.
