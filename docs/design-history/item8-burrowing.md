# Queue item 8: burrowing troops (design pass)

Owner item 8 (`docs/owner-queue.md`): "Burrowing class per age (units that dig under the ground)." This pass answers
it against what exists on 2026-12-25: the Tunnel kind built in signatures drop 2 (DESIGN A18.17.17) and carried by the
Industrial Sapper, the bots' gate guard, drops 1-3 with one signature per troop (A18.17.1, A18.17.2, A18.17.7,
A18.17.18), the merged Future Age (item 15) and the planned Samurai Age with its Wall Miners
(`item15-samurai-age.md`). It also settles the older Underground plan (A16.15, approved in September 2026 and
rescheduled by A18.9 to phase 8), which the signature work overtook without retiring.

Written by BURROW-8. Nothing here is built; no game code changed. Section 4 holds two small sim checks (seconds of CPU)
that settle the counterplay call.

---

## 0. Summary

1. **A family, not a class.** Burrowing stays the Tunnel family (one keyword chip, one rule, one tell set) on a few
   cards where digging was a real way to take a fortified place. It does not become a class with its own icon,
   counter row and research line in every age. A class for two or three cards is a label without a job: the research
   line would be stat soup ("Quick Dig +20%"), and "Underground" beside "Tunnel" names one thing twice.
2. **Where it fits, not per age.** Now: the Industrial **Sapper** (built, the tunnelling companies of the First World
   War) and the Samurai **Wall Miners** (planned, mining crews hired for sieges). Later, if the owner wants a third:
   one Future **drill machine** (a new Epic, the City's machines), after drop 3. No tunneler in Stone, Bronze,
   Medieval, Gunpowder or Modern, each for a stated reason (section 2.3).
3. **No existing card is retrofitted.** Every age already has 20 cards with 20 distinct families, tuned or being
   tuned. The two tunnelers that exist already carry Tunnel as their signature; the optional third is a new card.
4. **The counterplay works, but the card and the gate say it wrong.** Measured (section 4): one Sapper against any
   single melee troop standing between its surfacing point and the gate deals 0% of its open-lane base damage, the
   cheapest Common included. The same troop held 80 lu out lets it through, because the Sapper comes up behind it. So
   the answer is "a body in the last 40 lu", which a player gets by **training a melee troop when the ground cracks**
   (the 1.5 s telegraph equals a Common's 1.5 s train). Drop 2's G2 tunnel scenario holds its defenders at 80 lu and
   plays against the format's Stone base (8,000 HP), so it fails a counter that works. Fix the scenario and the copy,
   not the rule.
5. **No degenerate play found.** `tunnel_rush` reads 3.8-9.5% against tier VII (gate ≤ 25%), the Sapper's G1 row
   +0.8 [−1.2, 2.8]. The real risk is the stack: three Sappers surfacing together take 78% of their raid past one
   guard, 35% past two. That is a fair price curve (the stack costs 600 gold, the guards 50-100), but it gets its own
   gate row.
6. **The old Underground plan retires** (A16.15): the class icon, the Troops research line, three detector turrets,
   the "surface under the enemy shooters" rule (a Leap twin), the Tremor power on the bench and the Gunpowder L1
   lesson. Its good parts already live in the Tunnel kind.
7. **Effort:** fixes for the Sapper about 2 agent-days inside drop 2's fix round; the Wall Miners about 0.5 on top of
   the Samurai plan; the optional Future drill about 7-8.5, after drop 3's switch-on. "One per age" would cost about
   45-55 agent-days more and retune five shipped or tuned ages.
8. **Two owner decisions** (section 10): family where it fits (recommended) or a class in every age; and whether a
   third tunneler, the Future drill, comes later (recommended: yes, on conditions).

---

## 1. What exists today

### 1.1 The Tunnel kind (built, drop 2, behind its switch)

`AbilityDef` `tunnel { digMs: 1,000, surfaceLu: 40, telegraphMs: 1,500, powerBp: 5,000 }`, `src/sim/systems/tunnel.ts`
and `src/sim/sig2bRules.ts`:

| Phase | When | What the troop is |
|---|---|---|
| `digging` | from its spawn, 1.0 s, only if its side is on Charge | on the surface: hittable, blocks and is blocked, cannot act |
| `under` | after the dig, until its front edge is 40 lu from the enemy gate | moves at its speed (slows, stuns and the Siege march apply; the stance does not, it is committed); untargetable by troops, turrets and forts; never blocked, blocks nobody, no knockback, traps ignore it; powers (and Last Stand) hit it at 50%; foe auras still reach it |
| `surfacing` | 1.5 s at the surfacing point | hittable, cannot act |
| `up` | after the telegraph | its card's own rules (the Sapper is `siegeOnly`: it walks to the base and fights troops only while blocked; its death blast stays); never burrows again |

Spawned on Hold or Fall back it starts `up` and walks the lane. `Observation.units[].burrowed` is public in the first
three phases. The event `tunnel { id, phase }` drives the view and the audio. Goldens 01-18 keep their hashes; the
state hashes on tunnelers only.

### 1.2 The card that carries it

**Sapper** (Industrial Epic siege, 200 gold, 8 pop, 4.0 s; HP 560, speed 85; 12 to troops and 240 to the base per
2.0 s; death blast 180 in r60 on ground enemies). Drop-2 text: "Trained on Charge, it digs under the battle and
surfaces at the enemy gate after a 1.5 s warning, then hits the base hard. Underground only powers reach it, at half
strength. Its charge goes off when it dies." Strong: "Walls, forts and turtles: it passes under them to the gate."
Weak: "Melee troops kept at your gate, such as the Riveter or the Coal Miners, and gate turrets."

### 1.3 Tells, sounds, captions (built)

- View (VIEW-2, ART-2): the `burrow` (6 frames, 1,000 ms) and `surface` (6 frames, 1,500 ms) clips judged at game scale
  and kept; `fx.tunnel_burst`, `fx.tunnel_mound`, `fx.tunnel_trail`, `fx.surface_crack` (the crack ring for the whole
  telegraph); the burrowed icon (first in A18.17.1's state-icon priority) on the minimap.
- Audio (AUDIO-2): `sapper_dig`, `tunnel_rumble` (scrapes through a 1.8 kHz low pass over a low rumble; its open
  question is whether it reads on a phone), `sapper_burst`.
- Teaching (UI-2): the first-seen caption on the surfacing telegraph, "Tunnel: a Sapper is coming up at your gate.
  Meet it there with melee or a gate turret." The Info preview stages the four phases.

### 1.4 The bots (built, `src/ai/signatures2.ts`, drop-2 content only)

- `tunnelThreat`: a burrowed enemy counts at its card value as a base threat (III+), read by the base's defence (turret
  and mount scores), not as urgency.
- **The gate guard** (V+): when an enemy tunneler surfaces within 3 s (`TUNNEL_GUARD_LEAD_TICKS` 60), or one stands at
  the gate, and no own melee troop is within 150 lu of the gate or queued, the bot trains one melee card (+6,000 bp).
  Since F2 the same guard fires for an unblocked raider (`raidGuardWanted`), which took `raider_rush` in
  `short.medieval` from 36% to 23.3%.
- Turrets: a turret whose minimum range lies beyond the surfacing point drops to a last resort; a gate-zone turret
  scores +5,000 bp.
- Use: a tunneler scores +5,000 bp on Charge against a turtle (Hold, two turrets or a built fort) and −6,000 off
  Charge, where it would only walk (V+).

### 1.5 The gates on drop 2 (F2 cloud round 1, `reports/f2r1/reports/sig2-release/gates.md`)

| Gate | Reading | Verdict |
|---|---|---|
| G1 Sapper (2,000, w1.industrial) | +0.8 [−1.2, 2.8]; live −0.2; drop − live +1.0 | PASS |
| G5 `tunnel_rush` (mono tunnelers on Charge, tier VII) | Short 3.8%, `short.medieval` 3.8%, Standard 9.5%, Full 9.0% | PASS (≤ 25%) |
| G2 Riveter vs Sapper | matrix 50.0%; tunnel scenario: raid kept 100% | FAIL |
| G2 Coal Miners vs Sapper | matrix 50.0%; tunnel scenario: raid kept 59% | FAIL |
| G2 tunnel vs Steam Golem (Heavy defender) | raid kept 15% | PASS |
| G3 Sapper | no answer ≥ 55 | FAIL |

So the Sapper is balanced and not an exploit, but its named counters fail their check. Section 4 shows why.

### 1.6 The plans that already include a tunneler

- **Samurai Age** (`item15-samurai-age.md` 3.1, 4.1, 4.9): **Wall Miners** (Epic siege, 200, 440 HP, 10 to troops
  and 185 to the base per 2.0 s, speed 80), Tunnel as drop 2 built it; named counters Foot Samurai, Pike Pair, Gate
  Mallet; Stone Drop (a gate-zone turret) as the turret answer. The age sits at index 3, before Gunpowder, so the Wall
  Miners are the first tunneler a player can meet (Arena 2's bots may field Epics). That design already adds a
  card-neutral Tunnel caption and counts tunnels in the new-player report, and keeps the Wall Miners out of every
  General's War Path loadout so the region "does not front-run Gunpowder L1's Underground lesson".
- **The older Underground plan** (A16.15, A18.9, A18.5.2, A18.7.5): a full class in phase 8, cards Sapper
  (Gunpowder), Tunnel Rat (Modern), Mole Drill (Future), backline raiders that surface beside the first enemy shooter,
  three detector turrets with `hitsUnder`, a Troops research line (Quick Dig or Shoring, then Surprise or Deep Tunnel),
  the Tremor power on the bench, the lesson at Gunpowder L1. None of it is built. The Sapper has since moved to
  Industrial and become a gate siege troop, and A18.17's rules (one signature per troop, the coverage rule, the
  rarity ladder) did not exist when A16.15 was approved.

---

## 2. The decision: a family where it fits

### 2.1 Class or family

| | Underground **class** (A16.15) | Tunnel **family** (A18.17) |
|---|---|---|
| What it is | a role with its own icon, counter row and research line, beside Infantry, Ranged, Heavy, Anti-heavy, Support, Siege, Air | one sim kind with numbers, shown as the keyword chip "Tunnel" next to the card's class (here Siege) |
| Cards | needs several per age to be worth a research line and a counter row | one card is enough; a player learns the family once and meets it again with age flavour |
| Research | Quick Dig +20% speed, Shoring +15% HP, Surprise +40% first hit, Deep Tunnel 120 lu further | none; the card's own numbers |
| Counters | detector turrets per age (new content) | what already exists: melee at the gate, gate-zone turrets, powers at 50%, Fall back |
| Words | "Underground" (class) and "Tunnel" (keyword) for one idea | one term |

The class fails `ai-tells.md` rule 11 ("upgrades change play, not percentages"; GD-2 systems bloat, GD-4 stat soup):
a research line bought for one card per age is the purest case of a menu entry that exists because the genre has
classes. The class icon would sit next to the Siege icon on the same card and say less than the Tunnel chip. And the
copy guide asks for one term per concept (COPY-8). **Recommendation: the family.** The keyword chip, the "Strong:" and
"Weak:" lines, the caption and the Info preview already do everything the class label was for.

### 2.2 How it sits with one signature per troop and the coverage rule

- **One signature per troop, no family twice in an age** (A18.17.1). A tunneler's signature is Tunnel; its death
  blast and siege rules are kit, as the Sapper's are. Two tunnelers in one age would break the rule, so it is at most
  one per age.
- **Every age uses 20 distinct families** (A18.17.2). Putting Tunnel on an existing card removes that card's family
  from its age. In drops 1 and 3 every card's family was chosen against its age's counter web (A18.17.8) and its G3
  answers; drop 1 is in its release fix round, drop 2 in F2, drop 3 planned with its contracts at M0. A retrofit
  reopens the age's G1-G6 rows. That is the main reason this pass adds no Tunnel to an existing card.
- **The rarity ladder** puts Tunnel among the Epic showpieces (a tell and a state). Both tunnelers are Epic siege
  troops; the third would be too.
- **The coverage rule** (A18.17.4) does not touch Tunnel: an underground troop is never a target, so no shield
  question arises. When it is up it is a plain ground troop.
- **The counter web** (A18.17.8) already lists Tunnel as an answer to Long range and siege range and to turtles; its
  own answers (section 3) cost 50-250 gold against its 200.

### 2.3 Age by age

The test for each age: was digging under the enemy a real way to take a fortified place in this age's picture; is
there a card that already carries the idea; would a tunneler crowd a job another card already has; and who meets it.

| Age | Fit | Verdict | Why |
|---|---|---|---|
| **Stone** | weak: burrowing beasts (palaeontologists attribute large fossil burrows in South America to giant ground sloths), but no walls to dig under | **No** | Every new player's first age, where the raid already comes off first in the hold-back order (A18.17.12). A beast that vanishes and reappears at your gate in the first matches is a surprise without a lesson. Stone has no siege idea and no gate-zone turret to answer it with |
| **Bronze** | some: siege mining is old (attackers dug under city walls long before iron) | **No** | The second age a new player meets; already 21 cards with the Legion; its siege idea is the Wooden Horse |
| **Medieval** | strong: castle mining (King John's miners brought down a corner of Rochester's keep in 1215 by firing the props of their mine) | **No** | The Samurai Age right after it carries the same idea with the Wall Miners. Two castle-mining cards in neighbouring ages are look-alike content (GD-5). Medieval's siege identity is the Battering Ram and the Siege Belfry; the drop-1 roster is in its release fix round |
| **Samurai** | strong: mining crews hired for sieges, the age's grounding (item 15 5.1) | **Yes, planned** | The Wall Miners, as designed. They are the first tunneler a player meets |
| **Gunpowder** | strong: the sap and the mine of the bastion sieges | **No** | Between two tunnelers; three in a row turns a flavour into a constant. Its base-runner is the Powder Monkey (Raider) |
| **Industrial** | strong: the tunnelling companies of the First World War (Messines, 1917) | **Yes, built** | The Sapper, with its fixes (section 3.4) |
| **Modern** | medium | **No** | Modern already sends two cards past the front (the Commando's Raider, the Bulldozer's Overrun). A16.15's "Tunnel Rat" name refers to soldiers who fought in real tunnels in a war within living memory; Ageborn keeps such names out (the Samurai respect sheet's rule) |
| **Future** | good: a drill machine is part of "the future as it was promised" (item 15 3.2), one of the City's machines | **Optional, later** | A new Epic after drop 3, only on the conditions of section 7 (owner decision 2) |

So the answer to "per age" is: **two tunnelers now, a third if wanted, none forced.** Each sits in an age whose own
picture of war included the mine, each has its own look and sound, and none takes a job another card of its age
already does.

### 2.4 The rejected variant: surfacing under the shooters

A16.15's tunneler surfaced beside the first enemy shooter and hit back lines ×1.5. That is the Leap family's job,
which most ages already give an Epic or a summon (Sabertooth, Amazon Rider, the War Hounds, Hussar, Alpine Climber,
Queue Jumper). A second way to reach the shooters would fail G4 (distinctness) and the "one strength" rule. The gate
tunneler has a job nobody else has: it passes under walls, forts, a Mint and a held ball to the base, and it is
answered at the gate, not at the front. **Rejected**, with the detector turrets (section 3.3).

---

## 3. Counterplay: see, read, answer

### 3.1 What the player sees (the telegraph, start to end)

| Moment | Lane | Sound | Time to act |
|---|---|---|---|
| Train | the card's spawn | `spawn_heavy` | the enemy's choice is public: a Sapper on Charge will dig |
| Dig (1.0 s) | the `burrow` clip at the enemy gate, dirt thrown | `sapper_dig` | it is hittable here, but at the far gate |
| Under | a mound and a dust trail crossing the whole lane, the burrowed icon on the minimap | `tunnel_rumble`, rate-limited | about 23 s across the 2,000 lu lane at speed 85; the player can read how far it is |
| Surfacing (1.5 s) | the crack ring at your gate, the first-seen caption | rising rumble | the answer window: a melee Common trained now spawns as it comes up |
| Up | `fx.tunnel_burst`, the `surface` clip, then the walk to the base | `sapper_burst` | it is a plain troop: block it, shoot it, power it |

Two readability rules follow from A18.17.1 and get a G10 capture each: the mound must read under a full brawl at
844 × 390 (it lives on the ground-decal layer, so a dust puff above the feet on each step keeps it visible between
legs), and the crack ring must read at the gate while the gate is busy.

### 3.2 What the player does (measured, section 4)

1. **Put a body in the last 40 lu.** Any melee troop that stands between the surfacing point and the gate blocks the
   tunneler, and a blocked siege troop fights instead of hitting the base: one Sapper against one Riveter (50 gold)
   at the gate dealt 0% of its open-lane base damage. The answer is position, not kill speed.
2. **Train it at the cracks.** On Charge or Hold your army is never at your own gate, so the practical answer is a
   timed tap: a Common trained when the crack ring appears spawns as the tunneler comes up. This is the kind of
   decision item 58 asks every new kind to create: a window both players can see, at phone speed, with a price
   (keep the queue free when a mound is coming; a Legendary in the queue makes the guard late).
3. **A gate-zone turret.** Medieval's Pitch Cauldron, Samurai's Stone Drop, Industrial's Steam Hammer and the
   Event Horizon (the ex-Cosmic gate turret, if the merged Future keeps it) hit what stands at the gate; the Steam Hammer alone held one Sapper to 20%, the Gatling Gun
   to 30%. A mortar whose minimum range lies past the surfacing point cannot touch it (the bots know this).
4. **Powers at 50%** while it is under, full strength once it surfaces: a sweep or a strike cast on the crack ring
   lands on a troop that cannot act.
5. **Fall back** pulls the army to the gate; it answers a big stack, at the price of the lane.

What the player does not need: a detector turret, a new stance, a new button, a new currency.

### 3.3 Why no detectors

Detectors (A16.15) were the class's answer to an immune troop. The Tunnel kind already limits the immunity: it is
visible the whole way, committed (it cannot turn back or stop), powers reach it, and it has to come up at a known
place with a warning. Two answers at different costs already exist in every age that would hold a tunneler (G3:
a Common at 50, a gate-zone turret at 175-250). Three detector turrets would be one-job content (GD-2), three rigs of
art, and a turret slot spent on one card the enemy may not bring. **Rejected.**

### 3.4 What to fix on the Sapper (no rule change)

- **The weak line says "kept at your gate", which a player reads as "near the gate".** Measured, a Riveter wall held
  80 lu out lets the Sapper come up behind it. Proposed: "Weak: a melee troop standing at your gate when it comes up.
  Train one when the ground cracks." (Copy-guide pass by CONTENT-2; the named counters stay the Riveter and the Coal
  Miners.)
- **The caption** becomes card-neutral (the Samurai design asks for this already) and names the timing: "Tunnel: an
  enemy is coming up at your gate. Train a melee troop now to block it."
- **The G2 tunnel scenario** (`tools/signatures/scenarios.ts`, owned by GATES-2) holds its defenders at p 80, beyond
  the surfacing point, and plays in the `full` format against the Stone base (8,000 HP), so a three-Sapper raid can
  end the run by killing the base and "kept 100%" reads a dead base. Requested: defenders at p ≤ 30 (between the
  surfacing point and the gate) or trained at the telegraph, the tunneler's own age's base, and the stack reported
  beside the single (section 5). Then G3 reads the same scenario for the Sapper's answers, as G2 does for raiders,
  because the matrix's duels cannot judge a troop that never fights in them (the 50.0% rows).
- These go to `docs/requests/` as change requests when the lead accepts this pass; they touch measurement and copy,
  so they move no number in drop 2's tuning.

---

## 4. Measured

Two lane checks on the drop-2 content (`contentFor({ signatures: 2 })`, card level 1), through the G2 scenario
runner `runLane` (`tools/signatures/scenarios.ts`), the setup of its `tunnel` scenario: Sappers spawn on Charge at
p 80 and dig in at once; the defenders hold at the stated p from their own gate; 60 s or until the Sappers are gone;
"kept" is the defended run's base damage as a share of the same seeds' open run. Each check ran in a few seconds;
small samples, so read them as directions, not as gate rows.

**Check 1: three Sappers (600 gold), 5 seeds.** Open run: 8,160 base HP, the whole base of the scenario (it plays the
`full` format, so the defending base is Stone's).

| Defenders | Hold at p 80 | p 60 | p 40 | p 20 |
|---|---|---|---|---|
| 12 Riveters (600) | 100% | 61% | 56% | 56% |
| 12 Coal Miners cards (600) | 59% | 59% | 56% | 56% |
| 4 Steam Golems (600) | 15% | 15% | 0% | 0% |
| 1 Riveter (50) | | | | 78% |
| 2 Riveters (100) | | | | 35% |

| Gate turrets alone | Kept |
|---|---|
| Gatling Gun | 100% (one Sapper killed, the base still falls) |
| Gatling Gun and Mortar Pit | 100% |
| Steam Hammer | 53% |

**Check 2: one Sapper (200 gold), 8 seeds**, defenders standing at p 20. Open run: 4,800 base HP per run.

| Defender | Kept | Defender HP left |
|---|---|---|
| 1 Riveter (50) | 0% | 24% |
| 1 Coal Miners card (50) | 0% | 4% |
| 1 Steam Golem (150) | 0% | 81% |
| 1 Steam Tractor (150) | 0% | 82% |
| 1 Harpoon Gunner (100) | 0% | 0% (dies, but the Sapper dies first) |
| 1 Steam Driller (100) | 0% | 46% |
| 1 Riveter and a Gatling Gun | 0% | 35% |
| Gatling Gun alone | 30% | |
| Steam Hammer alone | 20% | |

**What the numbers settle.**
- Against a single tunneler, every melee troop of its age is an answer if it stands in the last 40 lu, the cheapest
  included. The family's counter is real; the scenario's p 80 is the wrong place to look for it.
- Against a stack the answer has to scale: three Sappers surface close together, their death blasts (180 in r60) hit
  a packed gate guard, and Commons give back half the raid. Heavies hold. This is the risk to gate (section 5), not
  a reason to change the rule.
- A guard held further out than the surfacing point is no guard. The copy must say "at your gate", and mean it.

Reproduce: a script that calls `runLane(contentFor({ signatures: 2 }), { groups: [[{ card: 'sapper', count, p: 80 }],
defenders], hold: [null, p], seconds: 60, seed, until: 'side0', turrets: [[], guns] })` for each row, run with
`npx tsx --tsconfig tsconfig.json`.

---

## 5. Degenerate play and the gates that catch it

| Risk | Why it might happen | Gate (A18.17.14 pattern, per drop or age) | Today |
|---|---|---|---|
| **Tunnel spam** (only tunnelers on Charge) | a guaranteed base hit each | `tunnel_rush` ≤ 25% against tier VII | 3.8-9.5%: 200 gold off the lane per Sapper loses the lane |
| **The stack** (bank, then three tunnelers at once) | one guard cannot block three; death blasts clear a packed gate | new `tunnel_stack`: the baseline plan plus three tunnelers trained together whenever the bank allows, against tier VII, ≤ 35% (the mono ceiling); the scenario's three-Sapper row reported against one, two and three guards | not measured in matches; check 1's 78% / 35% |
| **The finisher** (tunnels in Siege or Overdrive, when the base is low) | the base is the only target that matters late | the Final Bell share of tunneler plans ≤ the baseline + 2 (G5's Bell slack), and the share of last base hits dealt by tunnelers reported | not measured |
| **The turtle that no longer works** | a tunneler passes under walls and a held ball; turtles were already weak | `siege_turtle` stays in its band with tunnelers on the attacker's side; a held ball with a guard at the gate reported | `siege_turtle` 0% already (a drop-1 finding, A18.17.14) |
| **The stall** (a defender who parks troops at the gate forever) | a guard at the gate blocks every tunneler | none needed: troops at the gate are troops not on the lane, and Fall back gives up ground; the existing turtle band covers it | |
| **New players swamped** | the Wall Miners meet players in Medium Wars two ages before the Sapper, against tiers II-IV | the Samurai design's new-player report counts tunnels beside raids (share of matches where tunnels dealt more than 30% of the loser's base damage); the tunneler enters the hold-back order after the raiders if it crosses | planned (item 15 4.9) |
| **Tells lost in a brawl** | the mound under 80 units | G10 captures of the mound under a full brawl and the crack ring at a busy gate, both sizes, Lite and Reduce motion | built tells; these two captures to add |

**Levers, in order** (numbers only, no rule change): the telegraph 1.5 → 2.0 s (more time for the timed guard); the
death blast's radius 60 → 45 (a packed guard survives the stack); the surfacing point 40 → 60 lu (more room to place
a body); `powerBp` 5,000 → 7,500 (powers read better on the mound); last, the tunneler's base damage.

---

## 6. The bots

- **Nothing new is needed for the Wall Miners.** Every rule reads `sig.tunnel` from the content (the book), so the
  gate guard, the turret choice, the threat count and the use against turtles apply to any tunneler with the kind.
- **One change for the stack:** the guard trains one troop and then goes quiet while one is at the gate or queued.
  Against two or more tunnelers due within the lead window, it should want one guard per tunneler, Heavies first
  where the matrix ranks one (check 1: Commons give back half a three-stack, Heavies none). V+, drop content only, so
  live and drop-1 play stay identical. Owner: AI-2's successor in the drop that ships `tunnel_stack`.
- **The lower tiers** (0-IV) have no guard and no Charge rule for tunnelers. They still field the Wall Miners in
  Arena 2 (Epics allowed); off Charge the miners walk the lane, which is a weaker card, not a broken one. Tier III-IV
  get the gate guard only if the new-player report shows tunnels deciding matches.
- **Using it:** the bots tunnel against turtles and forts already; against a Mint (item 42) the same bonus
  should apply, since item 51 treats the Mint as a fort; check that the bot's fort list includes it when the Mint is built.
- **Same commands and public information** (A7.1): `burrowed` is public, the guard uses the train command like a
  human's tap, and the reaction floors hold. The simulated online opponent (the persona) needs no change.

---

## 7. Art, motion and sound

The owner's bar: a polished commercial mobile game within A11, motion with anticipation, squash and stretch and
follow-through, effects by A12. The Sapper's set is built and judged; each new tunneler needs its own, in its age's
look, never a recolour.

**The beats every tunneler needs** (clip contract A11; the sim's 1.0 s dig and 1.5 s telegraph set the clip lengths):

| Beat | Motion | Effect | Sound |
|---|---|---|---|
| Dig (1.0 s) | anticipation: plant the feet, raise the tool; three strikes, the body sinks a third each strike; the last frame folds into the hole | soil thrown in arcs, a ring of loose earth left at the spot for 2 s | a tool biting the age's ground, soil falling |
| Travel | (the body is hidden) the mound heaves once a step, crumbs roll back down its sides, it never slides | a ridge of the age's soil colour on the ground decal; a small dust puff above unit feet each step | a muffled rhythm under the lane, rate-limited, one bed for several tunnelers |
| Telegraph (1.5 s) | the ground bulges, pebbles hop, the cracks spread from one point in three rings | `fx.surface_crack` | a rumble that rises to the burst |
| Surface | the burst: the troop pops up with a stretch, lands with a squash, shakes off soil (follow-through), then walks | `fx.tunnel_burst`, debris that falls with weight | the breakout, the age's own material |

**Per tunneler.**
- **Sapper** (built): keep. One check to add: the mound under a full Industrial brawl (G10).
- **Wall Miners** (Samurai): mattocks and wicker baskets, headbands (item 15 6.3); dark volcanic soil for the mound
  and debris, matching the age's scene kit; `miner_pick` (already in the Samurai audio brief) for the dig; the
  breakout throws timber shoring splinters as well as earth, so it reads as a mine, not a mole. Part of the Samurai
  model work; about 0.5 agent-days for the two clips and the soil variant.
- **Future drill machine** (optional): a squat machine with a spiral nose and treads; the dig is the nose tilting
  down with a spin-up whine and sparks; the mound is a straight seam that smokes faintly; the breakout is the nose
  punching up through cracked paving (the City's ground), then the machine levels and clanks forward. Metal grind
  and a drill whine that falls in pitch as it stops. A new rigged model: about 3-4 agent-days, like the Legion's.
- **Graphics Lite:** the mound as one sprite, no particles; the crack ring as a sprite. **Reduce motion:** the mound
  without the heave, the crack ring static, the burst as a short fade with the pose kept.

---

## 8. Effort and order

| Work | When | Agent-days | Disturbs tuning? |
|---|---|---|---|
| Sapper fixes: weak line and caption copy (CONTENT-2, UI-2), the G2 scenario's defender place and base, G3 reading the scenario, the stack row reported (GATES-2), two G10 captures (VIEW-2) | drop 2's fix round (F2), before its switch-on | about 2 | no: measurement and copy only; the Sapper's G1 row is unchanged |
| `tunnel_stack` and the finisher row as G5 proxies; the guard per tunneler (AI) | with drop 2's next gate run, or drop 3's gates if F2 has closed | about 1.5 | only if a proxy fails; then the levers of section 5 |
| Wall Miners: clips, soil variant, sound, the card-neutral caption, the tunnel count in the new-player report | the Samurai Age's own phases (after drop 3's switch-on) | about 0.5 on top of item 15's plan | no: the age is tuned with them from day one |
| Retire A16.15 in DESIGN (the class, the research line, detectors, the Tremor bench item, the Gunpowder L1 lesson) and move the lesson | the lead, with this decision | about 0.5 | no |
| Optional Future drill: content and strings 0.75, model and clips 3-4, effects 0.5, audio 0.5, gates and tuning 2-2.5, AI 0 (the book reads it) | after drop 3's switch-on and the Samurai Age's tuning, as its own overlay row | about 7-8.5 | the merged Future's G1-G6 rows for its Epic slot |
| For comparison: a tunneler in every age (six more new cards) | | about 45-55, plus a retune of five ages | yes |

**The lesson's place.** A18.7.5 teaches "Underground" at Gunpowder L1, an age without a tunneler. Move it to the first
age that has one: one Samurai War Path level (a mid level, L5 or L6) where the region's General brings the Wall
Miners, so the first tunneler a War Path player meets comes with the caption and a level built around the timed guard.
Until the Samurai Age ships, the Industrial region teaches it with the Sapper. This is the lead's and the War Path
designer's call, not the owner's.

**Order against the drops.** Drop 1: nothing. Drop 2: the fixes of section 3.4, inside F2. Drop 3: nothing (Modern
and the Future have no tunneler; the Fuse's "carrier underground" rule already exists). Samurai: the Wall Miners as
planned, measured on the fixed scenario. The Future drill last, only after the owner's yes and the conditions below.

**Conditions for the Future drill** (owner decision 2): the Sapper's G2 and G3 pass on the fixed scenario;
`tunnel_stack` passes on drop 2; the Wall Miners pass their rows on the Samurai Age; and the merged Future has a slot
the drill fills without a twin (G4) and without pushing a tuned card out of its window.

---

## 9. The AI tells pass (`ai-tells.md` Part 8)

| Rule | Yes or no | Note |
|---|---|---|
| 1 Specific, not average | yes | each tunneler is tied to a real way of taking a fortified place in its age; the generic "burrowing class in every age" is the version that would fit ten other games, and this pass declines it |
| 2 Seen in its set | yes, with two captures to add | the Sapper's clips were judged at game scale; the mound under a brawl and the crack ring at a busy gate are added to G10 |
| 3 No residue | yes | no placeholder names or art proposed; the Future drill gets a name by the copy guide's method when it is built |
| 9 Plain and specific copy | yes after the fix | "kept at your gate" becomes "standing at your gate when it comes up"; one term, Tunnel |
| 10 Names by method | yes | Sapper and Wall Miners name the job; "Tunnel Rat" is dropped (a real war's name for real soldiers) |
| 11 Distinct or cut | yes | the shooter-ambush variant is cut as a Leap twin; detectors and the research line are cut as one-job content |
| 12 Sound | yes | each age's dig has its own material (spade, mattock, drill); the travel bed is shared and rate-limited |

---

## 10. Owner decisions

**Decision 1. Burrowing as a family where it fits, or a class in every age?**
- (a) **A family where it fits** (recommended): two tunnelers, the Samurai Wall Miners and the Industrial Sapper, with
  the Tunnel chip, the timed gate guard as the counter, no class icon, research line or detector turrets. The older
  Underground class plan (A16.15) retires.
- (b) A class in every age: eight tunnelers, a research line and detector turrets. About 45-55 agent-days more,
  retunes five ages, and puts a surprise mechanic into the first two ages new players meet.
- Why (a): it keeps one signature per troop and the tuned counter webs, it puts the mechanic where history had it,
  and the measured counter (a melee troop at the gate, trained when the ground cracks) is a real decision rather than
  a menu.

**Decision 2. A third tunneler later: a Future drill machine?**
- (a) **Yes, later, on conditions** (recommended): a new Future Epic, about 7-8.5 agent-days, after drop 3 and the
  Samurai Age, only if the Sapper and the Wall Miners pass their counter rows and the stack gate.
- (b) No: two tunnelers are enough.
- Why (a): a drill machine is the most "promised future" picture of the three, it gives the late game one tunneler,
  and the conditions make sure it is built on a family that has proved itself.

---

## Kort resumé til ejeren

Gravende tropper bliver en familie, ikke en klasse i hver tidsalder: tunnelgraveren findes, hvor den hørte til i historien.
Nu: Sapperen i Industrialderen (bygget) og Wall Miners i Samurai-alderen (planlagt). Senere måske en boremaskine i Fremtiden.
Stenalder og Bronzealder får ingen: det er nye spilleres første kampe, og en trop, der forsvinder, ville gøre dem tilfældige.
Ingen eksisterende kort ændres, så de færdigtunede tidsaldre ikke skal tunes igen.
Min test viste, at modtrækket virker: én billig nærkæmper ved porten stopper en Sapper helt.
Men den skal stå ved selve porten, så spilleren skal træne den, når jorden revner. Kortets tekst og testen siger det forkert i dag.
Den gamle plan med egen klasse, forskning og detektortårne foreslår jeg droppet.
Du skal tage to beslutninger: familie frem for klasse (anbefalet), og om boremaskinen skal med senere (anbefalet: ja, på betingelser).
