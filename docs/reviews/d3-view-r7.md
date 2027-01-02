PASS: d3-view at 9671da3f (head 5418fd08), with two small fixes for the next push

# VIEW-3 round 7: the Future's tells on the real sim

## Summary

All eight tells say what the card says, also with Lite and Reduce motion on, but two of them carry a false detail (below). Live and drop 2 do
not move, the cost is lower than in round 6, and both trial merges are clean. Two things should be fixed in the next push,
before the switch goes on. Neither breaks a gate or touches live play, so they do not hold this merge:

1. The strafe's first bolts land on the Strafer's own front troop (finding 1).
2. The jump behind the Bulldozer is bigger than the report says, and a few lines remove it (finding 2).

## Findings

### 1. The strafe seems to shoot its own side (fix in the next push)

**Where:** `StrafeStitchFx`, `src/visuals/effects/signatureRecipes3.ts`; scene `r.strafe`, ticks 65 to 67.

**What:** the bolts sweep the whole strip from its near end. The strip is centred on a clump at a blocked front, so its near end
often lies under the Strafer's own front troop. In `r.strafe` the first bolts and their white impact hit the blue White Knight.
My blind note was "the plane shoots its own knight first, then the enemies". The rule is that up to four *enemies* are hit. The
report says a bolt "can land where nobody stands"; it does not mention its own side.

**How often:** 11 strikes in 42 bot matches (tier VII, `w1.future`, C3b as first reviewed) with the Strafer in both plans. In 7 of them at least one of the six bolts landed
nearest to an own troop. Of 66 bolts, 19 landed on an enemy, 9 on an own troop and 38 more than 14 lu from anyone. The sample is
small, and troops the strike killed count as nobody, so read it as "common", not as a rate.

**Fix:** give the effect the near edge of the nearest living enemy on the strip, and start the sweep there instead of at -0.92 of
the half length. Keep the far end, the six (Lite: four) bolts and the 260 ms. The unit test that expects the first bolt beyond 50
needs a case with this start.

### 2. The Bulldozer's draw order jumps twice in about 0.3 s (fix in the next push)

**Where:** `ridesOver`, `src/render/signatureFeel.ts`; scene `r.dozer`, ticks 86 to 93.

**What:** the report calls it "a small change of order". At 844x390 a whole rifleman comes out through the machine by tick 90
and is behind it again at tick 93. It is the one moment in the scene that looks like an error.

**Why:** the ride remembers only the last troop run down, and lets go at 0.7 of the two sizes, while the tracks still cover him.

**Fix (tried in a scratch copy):** remember every troop run down in this ride, and hold the front until the machine is clear of
them all at 1.1 of the sizes:

```ts
// trampled(): this.rides.set(by, { tick, over: (this.rides.get(by)?.over ?? new Set<number>()).add(id) });
if (ms < d3.rideMaxMs) for (const id of r.over) {
  const v = this.host.unit(id);
  if (v && !v.dying && Math.abs(u.x - v.x) < (u.sizeLu + v.sizeLu) * 1.1) return true;
}
```

The jump is gone at every tick I captured from 52 to 122, and the three drop-3 view test files still pass (79 tests). Fill the
set only for drop 3's rigs: the Mammoth's rides are never read, so its set would only grow.

### 3. Smaller points (your call)

- **Mend in a crowd.** With a Nurse on each side, three to five pale sprouts stand close together at the front, over the grey
  smoke. Each can be found, but together they read as foliage. Show one sprout per Nurse at a time, or draw them at 0.8 size when
  more than two are up. The spanner has no such problem.
- **Two strafes at once.** Both sides' strips and bolts are the same magenta. When they overlap they merge into one strip, and
  only the plane above tells whose is whose. It is rare, and the colour rule asks for the signal colour, so I would leave it.
- **The report's "a body that is both"** (bio and mech) does not exist: no unit in drop 3 has both tags.

## 1. Blind reading against the rule

Written from the frames before I opened the report or the diff. I had seen the page's scene titles, which name the cast.

| Tell | What I thought had happened | Rule | Match |
|---|---|---|---|
| Strafe | A starfighter marks a strip with pink arrows, then rakes it with pink bolts; the crowd flashes, but its own knight is hit first | A strip for 2 s, then up to four enemies on it take damage | Yes, except finding 1 |
| Repair | The drone is mending the walker and the crab: a spanner turns on them, not on the rock man | Repairs mechs only | Yes |
| Mend | Something grows on the rock man and he gets better; the nurse behind did it | Mends the living, never mechs | Yes. The link to the nurse is by place only |
| Board Bandit's pass | He hops his board over three troops, kicks each, and comes out on the far side | Rides over small troops and kicks each | Yes |
| Two Board Bandits | They stop nose to nose and trade kicks | They block each other | Yes |
| Bulldozer | It ploughs through, earth flies and the men go under; then one man pops to the front and back | Overrun up to medium troops | Yes, except finding 2 |
| Hardlight off and on | A spark jumps from the blue trooper's pack, the glass goes dead and grey, and later it flickers back | The EMP switches it off for 3 s | Yes |
| Glints | A pink star on the plane's nose and the saboteur's pack: loaded; gone once used | Ready, then spent | Yes |

- **Sizes and settings:** 844x390 in default, Reduce motion, and Lite with Reduce motion together; 1280x720 in default. All
  eight read the same in each. Lite's four bolts are enough.
- The boot-up is the weakest moment: it is short, and it competes with whatever is fighting in front of the glass. The dead glass
  itself is very clear, and that is the part a player acts on.

## 2. A crowded fight

I staged two fights of 28 troops, with a Strafer, a Repair Drone and a Nurse on each side, plus the EMP and the Board Bandits.

- **Found:** the spanner and the strafe at once; the glints, because planes fly clear of the crowd; the strip, because it lies in
  front of every row. The Bandit's pass takes a second look, but his hop and the star carry it. The dark glass is found if the
  front row does not cover it.
- **Hidden:** no tell covers an HP bar or a badge. Bars and badges are drawn over the bolts, the sprouts and the spanners. A
  spanner hides part of a hull for 0.7 s, which is fine. The bolts cross other tells only while the strike lasts.
- **The strafe's colour:** gone when the strike is over. The last bolt starts 260 ms after the strike and lives 190 ms. In the
  frames it is a faint trace 8 ticks (0.4 s) after the strike, and nothing is left at 11 ticks.

## 3. The healer's tool

It is never the wrong tool between the Drone and the Nurse: no unit is both bio and mech, so at most one of them fits. What can
go wrong is the source. A `healed` event names no healer, so a heal from elsewhere also shows the tool if a fitting healer
stands within 160:

- **Nanite Surge** (the Future's healing power): mechs near a Drone show spanners and the living near a Nurse show sprouts, while
  the rest show the plain plus.
- **A Combat Medic** left over from the Modern Age, beside a Nurse: his patient shows a sprout.

A player would hardly notice: the body is being healed, and a fitting healer is right there. I read this from the code and did
not stage it. No fix needed now. If the event ever gets a source for another reason, use it here.

## 4. Draw order

The trampler in front is right. The Board Bandit reads as riding over them, his victims go down behind him, and he does not
cover the next fight, since he drops back once he is clear. For the Bulldozer, see finding 2.

## 5. Live, drop 1, drop 2 and cost

- **Digests:** `signatures3.hash.test.ts`, its pin-free twin and the sim goldens pass unchanged.
- **By eye:** a Medieval fight on live content and the real sim (Friars, a Destrier Knight and archers on both sides), round 6
  and round 7 side by side at four ticks. The troops, bars, effects and the Friar's green plus match. Only birds and drifting
  motes differ, and they also differ between two runs of the same build.
- **Drop 1:** I hashed screenshots of eight drop-1 and live scenes at three ticks. `r.bronze`, `r.raid` and `r.charge` gave the
  same bytes in both builds at all three, `r.legion` and `r.wall` at two. The page varies a little from run to run of the same
  build, so the rest show nothing either way; the digests settle it.

| `__sigfx.measure`, 844x390 | Draws, average (max) | Particles, max | View ms a frame |
|---|---|---|---|
| `stress3`, High: round 6, round 7 | 24.5 (55), 21.5 (55) | 27, 27 | 1.29, 1.29 |
| `stress3`, Lite | 14.2 (36), 12.3 (36) | 27, 27 | 1.25, 1.27 |
| My 28-troop fight, High | 21.1 (56), 16.4 (42) | 55, 52 | 1.60, 1.72 |
| The same, Lite | 13.4 (38), 10.5 (24) | 55, 52 | 1.81, 1.79 |

Nothing is dropped. The report's numbers hold. The ms figures come from a software renderer with other work running, so use them
only to compare.

## 6. Trial merges

- `origin/main-ipy06f` (86d38206): already contained, nothing to merge.
- `origin/signature-polish` (5d1b445d): merges without conflict, though it changes four of the same files (`battleView.ts`,
  `eventMapper.ts`, `signatureFeel.ts`, `signatureRecipes.ts`). On the merged tree the typecheck passes, and vitest over
  `src/render`, `src/visuals/test`, `src/dev` and `tests/integrity` gives 165 files, 5,965 passed, 1 skipped. Its changes (the
  Focus pip on the weapon tip, the plate Shield Wall) do not meet round 7's code.

ESLint passes on round 7's own TypeScript files.

## What I did not check

- Lite without Reduce motion on its own, and Lite or Reduce motion at 1280x720.
- The sounds; a real phone; the two team colour presets.
- `npm run build` and the full lint (the report says both pass).
- How the merged tree with signature-polish looks: tests only.
- The sandbox page does not start in this browser, on round 6 either, so the live fight was staged on the sigfx page.
- Nanite Surge and the Combat Medic in a picture. The scenes staged for the next push (`r.geode` and on).
