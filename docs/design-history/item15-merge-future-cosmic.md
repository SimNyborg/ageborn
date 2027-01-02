# Queue item 15: merge the Future and Cosmic ages, and a new age for the freed slot (design pass)

Date: 2026-12-24. Designer pass (DESIGN-15) for owner queue item 15, after the owner's go-ahead the same day
("Fremtiden og Kosmos skal lægges sammen"). Nothing here is built. The repository was read only (tree
`origin/main-ipy06f` f78046a); no tests, builds or headless matches were run, so every number marked "to measure" is a
starting value for the gates in 5.10.

Inputs: `CLAUDE.md`; `docs/owner-queue.md` items 15, 45, 51, 52, 55 and 56 (and 9, 16, 46 and 47 where they touch
ages); `docs/research/ai-tells.md` (parts 6 and 8); `docs/copy-guide.md`; DESIGN A2.2, A2.4, A2.5, A2.10, A2.14, A3,
A5.1, A5.6, A5.7, A6.3, A6.4, A6.10, A7, A11, A13, A16.19, A17.8, A17.11-A17.13, A18.3, A18.6-A18.9, A18.17, B3, B8,
B13 and B15; `docs/design-history/item45-testudo.md`, `item51-signatures.md`, `item9-item1-ranks-and-rating.md` (house
style) and `item47-art-audit.md` (art costs); `docs/art-round/scene-logic-audit.md` (item 56); `docs/signatures/PLAN.md`
and `PLAN-2.md`; `docs/PROGRESS.md`; the content in `src/content/raw/{future,cosmic,powers,economy,warPath,scenes,
baseSkins,fortKit}.ts` and `src/content/{ages,arenas,cardArena,album,rosterShape,skins,generals,names,feats,
cosmetics,trophyRoad}.ts`; `src/i18n/{content,warpath,scenes,ui,tutorial}.en.json`; `src/save/{schema,replaySchema}.ts`
and `src/save/migrations/`; `src/sim/rules.ts`; `src/meta/{warplan,newSave,tables,formats,warPath}.ts` and
`src/meta/capsules/{grant,roll}.ts`; `src/contracts/{ids,save}.ts` and `src/contracts/fakes/content.ts`;
`src/sim/test/golden.test.ts`; `tests/integrity/copyLint.test.ts`; `src/ui/screens/modeSelect/ModeSelectScreen.tsx`,
`src/ui/screens/model/homeMode.ts` and `src/ui/screens/warPath/`.

---

## 0. Summary

- **One Future Age, every card kept.** The Cosmic Age's 20 troops, 6 turrets, 8 powers and 6 forts move into the
  Future Age with their ids, names, art and rarities. The Future then holds 40 troops, 12 turrets, 16 powers and 12
  forts (80 album entries). Their stats drop from the Cosmic power scale to the Future's (× 33,200 / 44,800, about
  ×0.74), so no card is stronger for having been Cosmic; then each is tuned by its per-card row.
- **What the age is about: the future as it was promised.** Everything the twentieth century said the future would
  bring, all at once and all working: the dome city, robots and drones, the jetpack and the ray gun, the rocket with
  fins and the base on the Moon, and the odd things that turn out to live there. Its 40 troops read as three crews of
  one army: the City (today's Future cards), the Fleet (the rocket crews) and the Moon (the locals). The name stays
  "Future Age".
- **The merge changes no war that players start today.** Ranked, Quick Battle, Skirmish, the Daily and Conquest all
  start at Stone, and their windows (Short Stone to Medieval, Medium Stone to Industrial, Long and No clock Stone to
  Future) stay exactly as they are. Today the Cosmic Age is played only in the War Path's last region (12 of its 96
  nodes); after the merge its cards are played in every Long War and No clock war.
- **Nine near-twin pairs become variants, not skins.** In one age, nine pairs would do the same job: two starter
  shields, two shields against shots, two raiders, two cleaving brutes, two Long range Rares, two healers, two air
  gunships, two summoners and two area stunners. Both cards of every pair stay; signatures drop 3 (items 51 and 52)
  gives the second card of each pair another job from families that already exist. Two turret pairs and two fort pairs
  that become identical after the rescale get small data variants in the merge itself.
- **Seven slots stay; capsule odds per card stay.** Random capsules pick card by card from the arena's pool, so every
  card keeps its odds; a Future Age Capsule spreads over twice the cards, and its odds sheet shows it. The Arena 3 gate
  gives one Future Age Unlock Capsule with both halves' contents.
- **Cosmic's art stays in the game.** Basalt Moon becomes the Future's second free classic scene and the Star Ark its
  second free base; Ringed Giant, Nebula Shipyard and the three Cosmic base skins become Future items. Item 56's rework
  goes on unchanged and gets the age's identity as its brief for the Future scenes.
- **The War Path keeps every level.** The Cosmic region becomes the second half of a 20-level Future region (the City,
  then the Moon) with stable level ids, so stars, crowns and The Warden as the final boss all stay.
- **The new age: recommended the Samurai Age, between Medieval and Gunpowder.** Its hook is the first cut: a ready
  swordsman strikes the moment an enemy steps into reach, before the enemy's own swing lands. It leaves the Short War
  that new players play untouched, makes every step from Stone to Modern a half step with one big leap into the Future,
  and looks unlike any age we have. The rest of the shortlist: the Renaissance Age (machines that unfold on the lane),
  the Iron Age (Rome, its legions and the testudo) and the Steppe Age (riders who shoot as they ride).
- **With the new age, the Long War should hold all eight ages** (owner question 2). A seven-age Long War would end at
  the Modern Age, and the 40-card Future would again be played only on the War Path. Recommended: all eight within
  today's clock, each middle age about 10% shorter.
- **Order and size.** Phase 0 now (about 1-1.5 agent-days; nothing in flight is disturbed). The merge after
  signatures drop 2's switch-on, built behind a switch (about 17-24 agent-days). Drop 3 then on the merged roster (its
  planned 18-24 plus 1.5-2.5 for the twins). The new age last, its art from the next art round in parallel with drop 3
  (about 48-65 agent-days, about half of it art).

---

## 1. The goal

### 1.1 In the owner's words

Queue item 15 (2026-10-07): "two future ages (Future and Cosmic) feel odd; merge them into one Future age, keeping all
their cards (pool ~2x in that age; rarity/deck/balance per age to re-check), freeing a slot for a new age elsewhere in
history (owner to pick from a shortlist)." On 2026-12-24 the owner said yes: "Fremtiden og Kosmos skal lægges sammen".

### 1.2 What "done" means

- One Future Age in every format, screen and table, and no player loses a card, level, copy, skin, scene, base, star
  or crown.
- The 40 troops of the merged age read as one age with an idea of its own, and after drop 3 no two of them do the same
  job (the signature rule of A18.17.1).
- The merged age passes the gates every age passes: the A2.14 per-card rows, the Anti-heavy lane gate, has-an-answer
  and the power rows.
- The owner has a shortlist for the freed slot, with a recommendation and the cost of each option.

---

## 2. Today, from the content

### 2.1 Two rosters of one size

| | Future | Cosmic |
|---|---|---|
| Index, P, base max HP (8,000 × P) | 6, P 3.32, 26,560 | 7, P 4.48, 35,840 |
| Troops (Common / Rare / Epic / Legendary) | 20 (8 / 6 / 4 / 2) | 20 (8 / 6 / 4 / 2) |
| Turrets (C / R / E), powers (Home / Field) | 6 (3 / 2 / 1), 8 (4 / 4) | 6 (3 / 2 / 1), 8 (4 / 4) |
| Forts (wall / tower / camp / trap) | 6 (1 / 2 / 2 / 1) | 6 (2 / 1 / 1 / 2) |
| Album entries | 40 (Nos. 103-119, 161-164, 283-301) | 40 (Nos. 120-136, 165-168, 302-320) |
| Base and scenes | the Spire; Spire City (classic), Skyway Metropolis (Rare), Terraformed Gardens (Epic) | the Star Ark; Basalt Moon (classic), Ringed Giant (Rare), Nebula Shipyard (Epic) |
| Base skins | Bio-Dome Arcology, Midnight Neon, Crystal Spire (the troop-system skin) | Asteroid Citadel, Solar Sail Ark, Nebula Ark |
| Troop skins | Space Cadet, Synthwave, Chrome Rail, Kaiju Walker, Grandfather Clock | Starlight Legionnaire, Shadow Stalker, Classic Saucer |
| War Path | region 7: 10 levels and 2 side nodes, boss Madame Tempest | region 8: 10 levels and 2 side nodes, boss The Warden (L9 Legendaries, the Aeon finale) |
| Music | arpeggiated synths, sidechain pump | choir pad, sub pulse, bell arpeggios |

Both ages were built on one per-P budget (A17.11's curve check: Infantry HP 142-156 per P, Heavy HP 560 per P), so a
Cosmic card is about the Future card of the same job, scaled ×1.35: the Hover Tank's 2,509 HP against the Walker
Mech's 1,860.

### 2.2 Where the Cosmic Age is played today

Every live mode starts its war at Stone: the Home plate's Short, Medium, Long and No clock (`LENGTHS` in
`ui/screens/model/homeMode.ts`), Quick Battle and Skirmish (`ALL_FORMATS` in `ModeSelectScreen.tsx`), and the Daily and
Conquest (both `standard`). The Long War and No clock window is seven ages, so it ends at the Future
(`content/raw/economy.ts`: `full` and `last` are Stone to Future). The later-start windows that reach Cosmic
(`short.modern`, `standard.gunpowder`, `full.bronze`, `last.bronze`, `w1.cosmic`, `w2.future`, `w4.industrial`) are
generated, but only the War Path's Cosmic region uses any of them. So a player meets the Cosmic Age in 12 of the War
Path's 96 nodes and nowhere else: 20 troops and 6 turrets that capsules hand out and Amber upgrades, and that Ranked
never shows. That is one plain reason the two future ages feel odd, and the merge fixes it without changing a single
Stone-start window.

### 2.3 Near twins

Item 51's counter-twin scan (`item51-signatures.md` 2.2) already found each age full of look-alikes on its own
(Future: Walker Mech ~ Crab Mech 0.994; Cosmic: Star Legionnaire ~ Crystal Guard 0.997). Side by side at one power
scale, nine troop pairs do one job (3.5), and two turret pairs become the same turret: the Ray Gun's 27 every 0.3 s at
range 370 rescales to the Laser Pointer's 20 every 0.3 s at range 360, and the Shard Launcher's 363 (splash r60, every
5 s, range 480, min 180) rescales to 269, beside the Goo Mortar's 270 with the same splash, interval and ranges.

---

## 3. The merged Future Age

### 3.1 Name

Keep **Future Age** (short form "Future"). It is the owner's word, it fits the copy guide's pattern of period words,
and it is what the timeline promises from match 1 ("From clubs to lasers!"). Considered: "Space Age", a real period
word for exactly the future this age shows; but half the age fights in a city on Earth, and "Future" is what every
player expects at the end of history (owner question 3). The theme goes into a flavour line, which the Future lacks
today (only Bronze, Gunpowder and Industrial have one). A draft for the copy pass (`age.future.flavour`): "The future
we were promised: dome cities, jetpacks and a base on the Moon."

### 3.2 What the age is about

**One idea: the future as it was promised.** Every age of Ageborn shows history as it looked. The future has no look
of its own yet, so Ageborn shows it the way the twentieth century kept promising it, with all of it working at once:
the dome city and its monorail, the robot that does the dishes and the one that fights, drones, holograms and
hardlight, the jetpack and the ray gun, the rocket with fins on its gantry, the base on the Moon, and the strange,
mostly friendly things that turn out to live there. The game's copy has already found this voice: the copy guide's
"period's own future-talk" ("Space Cadet", "Ray Gun", "Drop Pods"), the Cosmic level names (The Launch Pad, Moon
Customs, Tin Can Alley, Ticker-Tape Parade, Square Peg) and the AI Commanders' names in `content/names.ts` (the
Future's Arlo Dronewrangler and Ivy Packetsniffer, the Cosmic's Gus Finpolisher and Dottie Gantrypainter). The merge
makes that the age's one idea instead of two loose ends.

**Three crews of one army.** The 40 troops fall into three groups a player can tell apart at a glance and that belong
together in the story:

| Crew | Who they are | Troops |
|---|---|---|
| **The City**: white ceramic, chrome, mint signals | the dome city's guard, its robots and drones | White Knight, Android Pair, Barrier Trooper, Hover Biker, Long Shot, Needle Gunner, Arc Lobber, Walker Mech, Crab Mech, Rail Gunner, Lance Corporal, Repair Drone, Overclock Engineer, Projectionist, EMP Saboteur, Jetpack Trooper, Dish Crawler, Overload Android, Drone Carrier, Clock Titan |
| **The Fleet**: rocket-age crews and their craft | the ships' hands and their machines | Deckhand, Board Bandit, Lens Ranger, Sunball Thrower, Star Mortar, Hover Tank, Can Opener, Tank Popper, Beacon Keeper, Queue Jumper, Strafer, Mothership |
| **The Moon**: crystal, moon rock, violet | the locals, who joined the Fleet (or the other side's) | Moonlings, Crystal Guard, Asteroid Golem, Tendril Nurse, Hush Monk, Sky Hermit, Swarm Matron, Moon Whale |

The crews are art direction and copy, not a rule (GD-2: no new system): no crew bonus, no tag the sim reads. They show
in three places only: the Album's Future section gets three short headings (City, Fleet, Moon), so its 80 entries read
as three groups; the War Path's Future region runs from the City to the Moon (5.4); and the AI Commanders draw their
names from the City list or the Fleet list, both kept.

**What it gives the look.** The scene audit says the Future "reads AI-like for another reason: it is the median sci-fi
city ... Its fix is identity, not logic" (`scene-logic-audit.md`, Future). The idea above gives item 56 the one
architectural idea the audit asks for: the World's Fair city (domes, saucer-topped towers on stalks, a monorail on
pylons, boomerang roofs, a rocket gantry on the skyline), and on the Moon the same city's outpost (a lander, two domes
and a pressurised walkway under the basalt pipes, which the audit itself proposes for Basalt Moon). The palettes stay:
the Future's charcoal, white, magenta and mint for the City, the Cosmic void, violet and star white for the Moon, and
mint as the signal colour both already share. Units keep their art; nothing is re-rendered for the merge.

**What it gives the sound** (a brief for the audio project, items 53 and 54): one Future theme in three colours, the
City's arpeggiated synths, a theremin-like lead for the Fleet and the Cosmic choir pad for the Moon.

### 3.3 The card pool after the merge

| Rarity | Future today | From Cosmic | Merged |
|---|---|---|---|
| Common | 8: White Knight, Long Shot, Walker Mech (starters), Android Pair, Barrier Trooper, Hover Biker, Needle Gunner, Crab Mech | 8: Deckhand, Lens Ranger, Hover Tank (starters), Crystal Guard, Board Bandit, Moonlings, Sunball Thrower, Asteroid Golem | 16: Infantry 7, Ranged 5, Heavy 4 |
| Rare | 6: Rail Gunner (starter), Repair Drone, Arc Lobber, Lance Corporal, Overclock Engineer, Projectionist | 6: Can Opener (starter), Beacon Keeper, Star Mortar, Tank Popper, Tendril Nurse, Hush Monk | 12: Anti-heavy 4, Support 6, Long range 2 |
| Epic | 4: EMP Saboteur, Jetpack Trooper, Dish Crawler, Overload Android | 4: Queue Jumper, Strafer, Swarm Matron, Sky Hermit | 8: two air gunships, two skirmishers, two supports, the EMP Saboteur and the Dish Crawler |
| Legendary | 2: Clock Titan, Drone Carrier | 2: Mothership, Moon Whale | 4: two siege heavies, an air gunship and a heavy beast |

- **Turrets, 12:** Common 6 (Laser Pointer, Arc Coil, Ray Gun and Sparkler are starters; Cryo Pod, Shard Spitter),
  Rare 4 (Goo Mortar, Tractor Beam, Shard Launcher, Plughole), Epic 2 (Huddle Gun, Skewer Beam).
- **Powers, 16:** Home 8 (Orbital Lance and Glass Rain are starters; Point Defense Grid, Black Hole, Freeze Frame, Nano
  Mesh, Solar Flare, Lighthouse Sweep), Field 8 (Drone Swarm and Comet Run are starters; Nanite Surge, Target Painter,
  Drop Pods, Meteor Drizzle, EMP Blackout, Pinpoint).
- **Forts, 12, three of each kind:** walls Hardlight Barrier, Bulkhead, Crater Bunker; towers Sentry Pylon, Skyguard
  Pylon, Bolt Buoy; camps Clone Bay, Mech Bay, Shuttle Pad; traps Grav Mire, Void Mine, Glitter Trap.
- **Air:** Repair Drone, Jetpack Trooper, Strafer and Mothership.

The roster shape (`content/rosterShape.ts`) gets a merged row: troops 16 / 12 / 8 / 4, turrets 6 / 4 / 2, powers
8 / 8, forts 3 / 3 / 3 / 3. Rarity stays a sidegrade (A3), so twice the cards means more choice, not more strength.

**Starters.** Both halves' starters stay starters, so nobody loses what they own and new players get the same: 6
Common troops, 2 Anti-heavy Rares, 4 Common turrets and 4 powers. The starter loadout fills by today's rule
(`starterLoadout` in `meta/warplan.ts`: the starter Commons in table order, then the age's first Anti-heavy): White
Knight, Long Shot, Walker Mech, Deckhand, Lens Ranger, Hover Tank and Rail Gunner; the turrets Laser Pointer and Arc
Coil; the powers Orbital Lance and Drone Swarm. The Can Opener is owned but not slotted. The Future's own rows stay
first in the table, so every "first card of the age" rule keeps today's answer: the Vanguard (`sim/rules.ts`: the first
Common Infantry by id that is no raider, the Android Pair), the Mail research's scale, the starter Anti-heavy (Rail
Gunner) and the Age Unlock's Support Rare (Repair Drone).

### 3.4 One power scale

An age's P is baked into every stat of its cards and prices are flat across ages (A2.2, A5.1), so a Cosmic card that
joined the Future unchanged would be 35% stronger than its Future neighbour at the same cost, and every Future deck
would become a Cosmic deck. The merged age keeps the Future's P 3.32 (a ×1.35 step from Modern, as today; P 4.48 would
make it ×1.82) and rescales every ex-Cosmic number that P scales.

- **What scales:** HP, damage (with `vsBaseDamage`), heals, shields, the numbers of riders, summons, levies and death
  blasts, called strikes, trap damage and power damage: new = round(old × 33,200 / 44,800) in the raw table, one
  integer step like the level multiplier. **What does not:** cost, train time, pop, speed, range, intervals,
  durations, radii and bp values (A5.1).
- **Examples:** the Deckhand 700 HP and 90 damage → 519 and 67 (the White Knight: 470 + a 90 shield, 66); the Hover
  Tank 2,509 and 179 → 1,859 and 133 (the Walker Mech: 1,860 and 140); the Asteroid Golem 2,950 and 146 → 2,186 and 108
  (the Crab Mech: 2,000 and 109); the Mothership 2,100 HP → 1,556, its strike 150 → 111, its crash 350 → 259; the
  Tendril Nurse's 135 HP/s → 100 (the Repair Drone's 100); Glass Rain's 380 a shard → 282; the Void Mine's 430 → 319.
- **Then the rows.** The rescale lands the cards on the Future's budget because both ages share one per-P curve (2.1),
  but a few sat above it (the Asteroid Golem has 658 HP per P against the Crab Mech's 602), so every ex-Cosmic troop and
  turret is tuned by its A2.14 per-card row in the Future window (5.10).

### 3.5 Twins become variants, not skins

The owner asked to keep every card, and a skin cannot carry a card's level, copies and album number, so no card becomes
a skin. Where two cards do one job, both stay, and the second gets another job. For troops the new jobs come with drop
3 (A18.17.16: Modern, Future and Cosmic, now Modern and the merged Future, still 60 cards). Drop 3 was to give each
age's 20 troops 20 distinct signatures; the merged age needs 40, because no two cards of one age may share a signature
(A18.17.1). Its planned rosters (`item51-signatures.md` 7.7 and 7.8) collide nine times inside the merged age. Each
pair keeps the planned signature on one card and gives the other a family that already exists, or that drop 3 brings
anyway:

| Pair (one job today) | Keeps the planned signature | The other card's job | Why it fits |
|---|---|---|---|
| White Knight / Deckhand: the starter Infantry, both shielded | White Knight: **Barrier** (its regenerating shield) | Deckhand: **Shove** "Spanner": every third swing staggers the target and spoils its swing | a ship's hand with a big spanner; the early ages' starters hold the front the same way |
| Barrier Trooper / Crystal Guard: shields against shots | Barrier Trooper: **Cover** (hardlight; an EMP switches it off) | Crystal Guard: **Death Blast** "Shard Burst": when it breaks, its crystal bursts over the foes around it | strong against squads and swarms that crowd it, weak against shooters who kill it from afar |
| Hover Biker / Board Bandit: raiders | Hover Biker: **Raider** | Board Bandit: **Overrun** (drop 2's kind): it skims over small and medium troops and kicks each it passes; anything large or braced stops it | a board rides over small things; the age's answer to its many squads and summons |
| Crab Mech / Asteroid Golem: cleaving Heavy Commons | Crab Mech: **Hardened** (its cleave goes, as planned) | Asteroid Golem: **Cleave**, kept (its uppercut hits two) | one armoured shell, one rock fist |
| Arc Lobber / Star Mortar: Long range Rares | Arc Lobber: **Long range**, one big lob | Star Mortar: Long range with a **Volley** of three small stars | many small hits beat squads and lose to Hardened; one big lob is the reverse |
| Repair Drone / Tendril Nurse: heal the two most hurt | Repair Drone: **Heal**, machines only ("repairs", as the copy guide words it for machines) | Tendril Nurse: **Heal**, living troops only | each crew gets its own medic, and the two never treat the same patient (a small field, `heal.tags`, inert until used) |
| Jetpack Trooper / Strafer: air gunships | Jetpack Trooper: **Flying** gunship | Strafer: **Dive** (drop 3's kind): a telegraphed strafing run along the densest ground group | the name is the mechanic |
| Projectionist / Swarm Matron: summoners | Projectionist: **Summon**, decoys (no damage; they draw fire) | Swarm Matron: **Summon**, a brood that fights and forms a Pack | two variants of one family, as Flying has three: decoys bait aimed shots and block raiders, the brood swarms single hitters |
| Clock Titan / Sky Hermit: stuns in an area | Clock Titan: **Time Stop** (the clock freeze) | Sky Hermit: **Sunder** "Crush": every 14 s, enemies near it take 20% more damage for 4 s (its periodic pulse carries a mark instead of a stun) | gravity cracks armour, and the age's mortars may then use Spotting on the marked |

With these, the 40 troops use 38 families, one card each, except Heal and Summon, which appear twice as two variants:
the Future becomes the age where nearly every family a player has learned comes back once. That suits the last age,
and it is why the two small fields (`heal.tags`, a status on the periodic pulse) are worth adding: they make the splits
real. The Moon Whale's signature is its Cone; its Moonling riders are kit, as the Mammoth's riders are, so it does not
collide with the Drone Carrier's riders. Drop 3's G4 gate (no fighting pair of one age at a duel-profile correlation
of 0.92 or more) then reads a matrix of 780 pairs instead of two of 190.

Turrets and forts have no signatures, so the merge fixes their twins itself, with data and kinds that are already built:

- **Turrets.** The Ray Gun's hits mark the target for 2 s (+15% damage taken from all sources, the Searchlight Sniper's
  rule at a smaller size): the Laser Pointer sprays, the Ray Gun paints. The Shard Launcher fires a volley of four
  shards (the Rocket Battery's shape): the Goo Mortar keeps its one big blob.
- **Forts.** A default tower and a default camp take their numbers from the age's baselines (`core/forts.ts`), so after
  the merge the Sentry Pylon and the Bolt Buoy are one tower and the Clone Bay and the Shuttle Pad one camp. The Bolt
  Buoy becomes a chain tower (the Tesla Pylon's rule: its bolt jumps to a second foe within 80 lu) and the Shuttle Pad a
  ranged camp (the Slinger Camp's rule: its levy is a gunner). The walls (plain, regenerating, cover) and the traps (a
  slow, a blast, a chip trap) already differ.
- **Powers** have no twins that matter. Freeze Frame (a 3 s freeze, no damage) and Lighthouse Sweep (122 damage after
  the rescale and a 2 s daze) share slot, rarity and price, but they are a real choice between control and damage. Each
  slot now has eight options and two starters; the power rows read each option against its slot's first starter
  (5.10).

### 3.6 Seven slots and capsule odds

- **Seven troop slots stay.** Every slot adds coverage, and the tray is full at 844 × 390 (A18.9). The merged age simply
  has the most choice, 7 of 40 troops. The Army builder's Available list keeps its class headings (owner item 32), so
  its 33 spare cards fall into short groups; auto-fill and the deck advisor (a Heavy or Legendary, a Ranged, an
  Anti-heavy and an air-hitter) work unchanged.
- **Random capsules: unchanged per card.** A stack rolls its rarity, then a card of that rarity from the arena's whole
  drop pool, with unowned cards weighing ×3 (`meta/capsules/roll.ts`). The Future and Cosmic cards in that pool are the
  same 52 before and after, so every card keeps its odds and the time to max a card does not move.
- **Age Capsules: the player's choice gets wider.** A Future Age Capsule (one age; 4 stacks, 5 from Arena 3) now draws
  from 52 cards, so each Future card gets about half the copies from it. Its total copies and Amber are unchanged and
  the odds sheet lists the larger pool. No compensation is needed: the age is the player's pick, and the default pick
  (`defaultCapsuleAge`, the age with the most cards not owned yet) will often be the Future, where a NEW card is most
  likely.
- **Age Unlock.** The Arena 3 gate gives two Age Unlock Capsules today, each with the age's first Support Rare and 4
  copies of each starter Common. After the merge it gives one Future Age Unlock with the same cards: the six starter
  Commons ×4 and both Support Rares, the Repair Drone and the Beacon Keeper (a short content list of unlock Rares, since
  `ageUnlockStacks` takes only the age's first).

### 3.7 What happens to Cosmic's art

Nothing is thrown away and nothing is re-rendered for the merge. The art keeps its own family label: sheets, scripts
and palettes stay under `cosmic` (`public/art/units/cosmic/`, the `cosmic` world scripts), and the visuals read an
`ArtAge` (the content age, or `cosmic` for the Fleet and Moon art) wherever they pick a palette, damage-decal kit,
death or effect variant or capsule walk-out by the card's age today. The Moon crew keeps its crystal shards and violet
while the content says Future.

| Art | After the merge |
|---|---|
| Troops, turrets and forts | Go with their cards (ids unchanged); sheets and HD tiers stay as they are |
| The Star Ark base, with its crumble stages, collapse kit and evolve morph | A second free base of the Future, owned by everyone like a classic scene (`base.future@star_ark`), next to the Spire in Customize › Bases |
| Basalt Moon, the Cosmic classic scene | The Future's second free classic scene; AI-labelled bots show Spire City except on the War Path's Moon levels, which show Basalt Moon |
| Ringed Giant (Rare) and Nebula Shipyard (Epic) | Future scenes; owned keys and sources unchanged. The Future has six scenes: two free, four to win |
| Nebula Ark, Asteroid Citadel, Solar Sail Ark | Future base skins (`base.future@<id>`). The Future has eight base looks: the Spire and the Star Ark for everyone, and six skins, Crystal Spire included, one worn at a time as today |
| Troop skins (Starlight Legionnaire, Shadow Stalker, Classic Saucer) | Unchanged: skins target card ids |
| Item 56's scene rework | Goes on as planned; only the scene rows' `age` changes (data). The identity in 3.2 is the brief for the Future scenes' "identity, not logic" fix, and the Moon scenes become the city's outpost |
| The War Path map's Cosmic region art | The Moon half of the Future region; its evenly spaced crystal-and-mushroom clump (an S2 in the scene audit) is fixed when the two landscapes are joined |
| Age icon, evolve fanfare, music cue | `icon.age.cosmic` and `evolve_fanfare_cosmic` retire; `music.cosmic` becomes the Future cue's Moon layer over the Moon scenes, or retires with the new score of items 53 and 54 |
| Code-painted stand-ins (`visuals/backdrops/`) | The Cosmic sky, silhouettes and ground stand in for Basalt Moon until its layers load |

---

## 4. The freed slot: a new age

### 4.1 Where a new age fits

Three facts decide more than the theme does.

1. **The power chain.** After the merge the scale reads Stone 1.00, Bronze 1.16, Medieval 1.35, Gunpowder 1.82,
   Industrial 2.12, Modern 2.46, Future 3.32. Every step is a half step (×1.16) except two full steps (×1.35): Medieval
   to Gunpowder, and Modern to Future. An age at P 1.57 (√(1.35 × 1.82)) between Medieval and Gunpowder splits the
   first into two half steps, so every step from Stone to Modern is the same size and the Future is the one big leap at
   the end. An age between Bronze and Medieval splits a half step into two quarter steps (×1.08): evolves that barely
   change a duel, since a unit then beats its previous-age self with about 14% of its HP left, against about a quarter
   after a half step (A17.8).
2. **The Short War.** The Short War is the first three ages from Stone (Stone, Bronze, Medieval): match 2, the Home
   plate's default length and most new players' first wars. A new age before Medieval changes it; one after Medieval
   does not.
3. **The Long War.** With eight ages, a seven-age Long War from Stone ends one age short. Today that age is Cosmic
   (2.2); with a new age before the Future it would be the merged Future, 40 troops played again only on the War Path.
   So a new age should come with an eight-age Long War and No clock (owner question 2): all of history, Stone to
   Future, as both are once the merge is in. Starting values to measure: the clocks stay (Overdrive 12:00, Siege 14:30,
   Final Bell 17:30) and the eight-age window gets its own thresholds, 620, 1,200, 1,350, 1,500, 1,600, 1,650 and 1,700
   (today's seven-age window: 620, 1,300, 1,580, 1,800, 1,850, 2,000), so the eighth age arrives about when the seventh
   does today (about 10:20) and each middle age lasts about 90 s instead of 100-115 s, still above A18.3.1's 75 s floor.
   The lever if that feels rushed: Overdrive, Siege and the Bell one minute later.

### 4.2 The shortlist

Four ages, each with a mechanic a player feels in the lane. Each cost covers the shape every age has today (20 troops,
6 turrets, 8 powers, 6 forts; a base, three scenes, three base skins, three troop skins; a War Path region of 12 nodes
with a boss General) and its signatures designed in from the start.

#### A. The Samurai Age (recommended)

- **Where:** between Medieval and Gunpowder, P 1.57 (base HP 12,560; A18.8.1's 1.49 assumed the Renaissance beside
  it), id `shogun` as A18.8.1 planned it. Its era, Japan's warring states of the 1500s, runs from the sword to the
  first volley guns: the road from castles to muskets.
- **Hook: the first cut.** A ready samurai stands with a hand on the hilt. When an enemy melee troop comes into its
  reach, it draws and cuts first: double damage, and the enemy's swing is spoiled. Then it must sheathe again (about
  6 s). A player learns it in one match: never lead into samurai with one big hitter; send a cheap troop first to take
  the cut, or shoot them. It answers chargers (the cut spoils the charged swing) and divers that land beside it. New
  family **Draw**, A18.8.1's planned "first-strike counters" made concrete (`AbilityDef` `draw { readyMs, multBp }`),
  built from what drop 1 has: Shove's windup cancel and Momentum's first-hit path.
- **Signature cards** (working names for the copy pass): the **Swordsman** (Common Infantry, starter: the Draw); the
  **Ashigaru Pikes** (a Common squad of three: Reach, and a Phalanx behind a shield); the **Kite Flyer** (Epic: a man on
  a war kite who drops fire pots, Burn on the ground below; a light flyer an age before Gunpowder's balloon).
- **New in the look:** black lacquer and cedar with gold leaf; the team colour on the armour lacing and on the small
  back banner every samurai carried, which is how those armies told friend from foe and so the most natural team zone
  in the game; castles with swept roofs on sloping stone plinths, pines and terraced fields, ink-wash mountains and
  falling petals in the scenes; the base a castle keep on its plinth; music for koto, bamboo flute and taiko. Nothing
  in Ageborn looks like it.
- **Cost:** about 48-65 agent-days (6.6).
- **Risks:** a real culture in a funny cartoon (names by job, never mock Japanese, no shrines or religious symbols as
  battle props, a sensitivity read before release); the colour rule (vermilion and indigo sit in the team bands, so
  units use muted reds, black and gold); samurai beside knights (the silhouettes must differ: the crested helmet, the
  back banner, the two-handed draw).
- **What it does to the wars:** the Short War is unchanged; the Medium War becomes Stone to Gunpowder (Industrial
  leaves it), and the Daily and Conquest, which play Medium, follow; the Long War holds all eight.

#### B. The Renaissance Age

- **Where:** between Medieval and Gunpowder, P 1.57, id `renaissance`.
- **Hook: machines that unfold.** The age of workshops: inventions roll up to the front and change shape there. New
  family **Deploy**: a war wagon drives to the front, stops and locks into a gun wall its crew fire from; deployed, it
  is a structure, and artillery, Heavies and Shatter break it.
- **Signature cards:** the **War Wagon** (Epic: Deploy); the **Glider** (Rare: a pilot on a canvas wing who glides
  over the front, drops a fire pot on the shooters and lands as a pikeman); the **Organ Gun** (Common: a fan of
  barrels, one great volley, then a long reload).
- **New in the look:** terracotta roofs and a dome under scaffolding, a canal city with waterwheels, painted shields in
  the team colour; ochre, Florentine green and gold, muted on units; the base a walled workshop with a half-built dome
  and a crane; music for crumhorn, viol and tabor.
- **Cost:** about 51-70 agent-days. Deploy turns a unit into a fort at any spot, which touches the forts' pads, decay
  and targeting, and the glider lands from the air.
- **Risks:** guns and pikes close to Gunpowder's Fusiliers and Medieval's Pikemen; inventor figures already in three
  ages (the Alchemist, the Clockwork Tinker, the Spark Scientist).

#### C. The Iron Age (Rome)

- **Where:** between Bronze and Medieval, P 1.25 (base HP 10,000), id `rome`. "Iron Age" follows "Bronze Age" in the
  copy guide's pattern of material words; Rome goes into its flavour line.
- **Hook: the legion moves as one.** Formations become the age's own mechanic. Beside the testudo (built for the
  Legion), a new formation, **Relief**: in a linked line of legionaries a hurt front member steps back and the next
  takes its place, so the front rank is always fresh.
- **Signature cards:** the **Legion** (Epic: the testudo; it moves here from Bronze, or stays there as item 45 advised
  while Rome gets a cohort of its own); the **Pilum Thrower** (Common: a heavy javelin thrown before contact that sticks
  in shields and strips them, Shatter); the **Centurion** (Legendary: a War Cry that re-forms the line).
- **New in the look:** legion red and gold, brick and roof tiles, aqueducts and marble arches; the base a legion camp's
  stone gate with eagle standards; music for brass horns and war drums.
- **Cost:** about 46-64 agent-days. The Legion's model exists (3-4 days saved if it moves), and Bronze then needs a
  tuning pass.
- **What it costs the game:** the Short War becomes Stone, Bronze and Iron, so a new player's first wars lose
  Medieval's knights and castles; two quarter-step evolves (×1.08) early on; and a second classical age beside Hellas
  (shields, spears, marble), which already holds the Legion, the Scorpion and the Onager. It is the age the owner asked
  about in item 45; on the merits it is the weakest fit for one free slot.

#### D. The Steppe Age

- **Where:** between Medieval and Gunpowder, P 1.57, id `steppe`: the riders who carried gunpowder west.
- **Hook: they shoot as they ride.** Ranged troops today stop to shoot. Horse archers never stop: they fire on the
  move and wheel away when melee comes close, still firing. New family **Ride-by**: fire while moving, and turn back at
  60 lu from melee (drop 2's Backstep is a one-hop cousin).
- **Signature cards:** the **Horse Archer** (Common: Ride-by); the **Eagle Hunter** (Rare: an eagle that dives on a
  shooter, a small air summon); the **Yurt Cart** (Epic: a camp on wheels that rolls forward and trains free riders).
- **New in the look:** grass to the horizon, felt yurts with lattice walls, horse-tail standards, lapis and gold; the
  base a great yurt on a wagon platform; music for horse-head fiddle, a wordless throat drone and frame drums.
- **Cost:** about 50-69 agent-days (moving fire touches the ranged attack cycle and the ranks).
- **Risks:** a real culture whose conquests were brutal (show a horse people, not a conquest); its century sits inside
  Medieval's; an open steppe is hard to make impressive (the audit's empty-sky problem); riders already in Bronze (the
  Amazon Rider, the Thracian Raider) and Gunpowder (the Hussar, the Dragoon).

#### Left off the list

A18.8.1's other planned ages: **Nile** (between Stone and Bronze) overlaps Bronze's sandstone, ziggurat base, chariot,
Sun Mirror and sandstorm, and would change the Short War; **Norse** (between Bronze and Medieval) brings raiders,
frenzy and shield walls that drop 1 already gives three ages, and would change the Short War too.

### 4.3 Compared

| | A. Samurai | B. Renaissance | C. Iron (Rome) | D. Steppe |
|---|---|---|---|---|
| New mechanic | the first cut (Draw) | Deploy and the glider | Relief, with the testudo | Ride-by |
| Look against its neighbours | the most distinct in the game | a warmer Medieval | close to Hellas | distinct, but sparse |
| The Short War new players play | unchanged | unchanged | changes | unchanged |
| Steps of the power chain | half steps | half steps | quarter steps | half steps |
| Built work it reuses | drop 1's windup cancel | | the Legion and the testudo | Backstep |
| Culture risk | medium | low | low | medium |
| Agent-days | 48-65 | 51-70 | 46-64 | 50-69 |

### 4.4 Recommendation

**The Samurai Age.** It is the one option that does well on all three structural facts (half steps, the Short War
unchanged, a reason to keep every age in the Long War); its mechanic is new, cheap and learnable in one match; and it
gives Ageborn its first age from outside Europe and the Mediterranean, with a look that makes the evolve into it a
surprise. Its risks are about care, not size. It is also an age the owner has said yes to before: decision D4 kept a
Shogun age in the target list, with Lady Kaede as its boss (A18.7.6). The Renaissance is a close second, with lower
risk, but its guns and pikes stand close to the ages on either side. Rome is what the owner asked about in item 45,
and the Legion already brings the testudo to Bronze.

---

## 5. Everything the change touches

Each area gives the concrete change for the merge (phase 1) and, where it differs, for the new age (phase 3, written
for the Samurai Age at index 3; another pick changes only the place).

### 5.1 Sim and AI

- **The age count.** No sim code reads it: formats carry their ages (`ctx.fmt.ages`), thresholds follow the window
  position (`FormatDef.xpToNextOverride`), and the sim, AI and core name no age id (checked in `src/sim`, `src/ai` and
  `src/core`). The merge needs no sim change and no `SIM_VERSION` step. A sim test proves the seven-age content:
  underdog bounty, older turrets and Modernise compare `AgeDef.index`, and the Future keeps index 6.
- **XP thresholds and the evolve.** Unchanged, since they follow the window position. The per-age fallback `xpToNext`
  (A17.8's values, used by no window) becomes `null` for the Future, now the last age. The evolve, Ascension, queue
  conversion by role group, research carry-over, the 5% heal and Overcharge in a window's last age are unchanged, and
  the Vanguard stays the Android Pair (3.3). New age: Gunpowder to Future shift one index up (saves store ids,
  A18.8.3); the eight-age thresholds of 4.1; the Draw kind is inert until content uses it.
- **Bot plans per age.** The nine Generals' personal War Plans (`content/generals.ts`) lose their Cosmic loadouts and
  get one Future loadout of 7 troops from the 40, each by its style: Kettle the raiders and chargers, Moss the
  Barrier Trooper and shooters, Ledger the four Heavies, Boomsworth the Arc Lobber, Star Mortar and Dish Crawler, Rook
  the four Anti-heavies, Tempest the supports, The Warden the Clock Titan, the Mothership and two Epics. Each also gets
  a Fleet-and-Moon variant for the War Path's Moon levels (5.4). The procedural commanders draw from the larger pool as
  they do now. The AI book reads the age order from content, and the counter matrix regenerates for a 40-card age (780
  pairs). New age: a loadout for every General; its boss (A18.7.6 already names one for this age: Lady Kaede, "ambush
  on Anti-armor, counter-times your evolve"); the Draw in the book (answer it with chaff and shooters; a bait-first
  rule for the bots was tried and dropped, item 15 4.8).

### 5.2 Content

- **Ids stay; the `age` field changes.** The Cosmic rows (20 troops and the Swarmling, 6 turrets, 8 powers, 6 forts and
  the Shuttle Pad's levy) fold into the Future table after the Future's own rows, with the rescale of 3.4 and the
  turret and fort variants of 3.5. Following them: `AGE_ORDER` (`content/ages.ts`), `ageScale` (`raw/economy.ts`), the
  roster shape, the album (numbers unchanged: the Cosmic cards keep Nos. 120-136, 165-168 and 302-320 and show under the
  Future), `cardArena` (unchanged: both ages first dropped at Arena 3), the scene and base-skin rows (`age: 'future'`;
  Basalt Moon and the Star Ark as free classics), the unlock Rares, the Generals and the War Path. `AgeId` loses
  `cosmic` at the switch-on; a `RetiredAgeId` keeps the word for the save migration, the replay schema and the frozen
  fixture.
- **What no table changes:** costs, prices, the pop cap and the 7 / 2 / 2 / 1 loadout.
- **New age:** one raw file, the `AgeId` entry, its `ageScale` row (P 15,700, base HP 12,560), a roster shape row and
  album numbers from 322 (the Legion is 321).

### 5.3 Formats and age windows

- **Merge:** the generated windows that reach Cosmic disappear (`short.modern`, `standard.gunpowder`, `full.bronze`,
  `last.bronze`, `w1.cosmic`, `w2.future`, `w4.industrial`). Every window from Stone and the scripted tutorial run
  (Stone, Medieval, Gunpowder, Modern, Future) are unchanged, and `full` and `last` now cover every age. Tests and dev
  pages that name a removed window move to its Future equivalent.
- **New age:** the Short War is unchanged; the Medium War is Stone to Gunpowder; the Long War and No clock hold all
  eight, with their own thresholds (4.1), and the plate reads "8 ages · up to 17½ min" from the data. The quest "reach
  your format's final age before" (3:00 / 6:45 / 11:30), the Evolver and Speedrunner titles and the Lightspeed feat (the
  Future before 9:00 in a Long War) are re-measured against the new arrival times. If the Era of the Week (A18.3.4, not
  built) comes later, it rotates Short and Medium windows only.

### 5.4 The War Path

- **Merge: one Future region of 20 levels and 4 side nodes.** First the City (the Future's L1-L10, boss Madame
  Tempest), then the Moon (the Cosmic levels as L11-L20, boss The Warden with the Aeon finale). Level ids are stable
  forever (A18.7.1), so the Moon levels keep `wp.cosmic.l01` to `l10`, `s1` and `s2` as ids (documented, with a test
  that every level's region is an age), and stars and crowns need no migration. Each half keeps its sawtooth, base tier
  (VI and VII), bot level (7 and 8), named Rare and Epic (Rail Gunner and EMP Saboteur; Can Opener and Queue Jumper),
  boss capsule and 20-star milestone (Mech Bay; Glitter Trap). The Moon half's windows end at the Future, so they are
  the City's windows, and its Generals field their Fleet-and-Moon loadouts on Basalt Moon. The map draws one region
  whose landscape climbs from the city to the launch pad and the Moon (the Cosmic region's art), with a chapter banner
  at L11. Region lookups by `age` (`meta/warPath.ts`, `WarPathScreen.tsx`) already find the one Future region.
- **New age:** its region of 12 nodes is inserted at its place, marked "New region" for players already past it, and
  nothing cleared locks again (A18.7.1). Base tier III, as Gunpowder's (the rows run 0, I, II, III, III, IV, V, VI,
  VII), bot level 4; its L1 teaches the Draw.

### 5.5 Conquest

Conquest plays the Medium War (`standard`), Stone to Industrial, so the merge does not touch it. With the new age its
window becomes Stone to Gunpowder like every Medium War, and its third-star time is re-measured.

### 5.6 Arenas and lane grounds

Arenas go by trophies, each with its own ground layer; their grounds (Tar Pits to Chrono Rift) and names do not
change. Merge: Arenas 3-8 drop seven ages, and the Arena 3 gate gives one Future Age Unlock (3.6). New age: Arena 1
drops Stone, Bronze, Medieval and the new age (the Short War's ages and the next, as it drops Gunpowder today), so
Gunpowder's capsule cards start at Arena 2, which drops them already, and Arena 2's gate adds a Gunpowder Age Unlock
beside Industrial's and Modern's (players past that gate own Gunpowder's cards and need none). Every save gets the new
age's starter kit through the migration (5.9), as save v2 did for Bronze, Industrial and Cosmic.

### 5.7 Capsules and pools

Merge: random capsules unchanged per card, the Future Age Capsule wider, one Future Age Unlock, and unopened capsules
keep their rolled contents (5.9). New age: its starter kit drops wherever the age drops (from Arena 1), and its other
cards follow `NEW_CARD_ARENA` (Commons from Arena 2, Rares 3, Epics 4, Legendaries 5), as every card added since
launch does (`content/cardArena.ts`). The capsule pool grows by 26 cards on today's 208 (12.5%), so the economy sim
(`tools/economy.ts`) re-checks the time to max a card against A17.13's rule (keep today's pace); by A17's ratio (60%
more cards needed ×1.75 copies) capsules may need about 15% more copies (to measure).

### 5.8 The album and milestones

The album keeps every number. Its Future section holds 80 entries under the three crew headings, with one completion
bar. The collection titles count cards (Card Scout 100 owned, Archivist the whole album, Master Smith 50 maxed, Grand
Curator everything maxed), so the merge leaves them as they are; with the new age, the Archivist and the Grand Curator
need its cards too, and titles already earned stay earned. The War Path's star milestones stay per half (5.4), and
Conquest's 9, 18 and 27 stars are unchanged. Item 9's ranks, if built, already plan for this: "the last two armies (the
Sky navy and the Star fleet) stay" (its 6.2).

### 5.9 The War Plan and the save migration

The next free save version (v17 unless item 9's lands first) runs once, before the schema check, after the store has
written `ageborn.backup.pre-vN`. It is idempotent, with a frozen fixture: a v16 save with a tuned Cosmic loadout in
every preset, Cosmic equips, Cosmic War Path stars and an unopened Cosmic Age Capsule.

- **Owned cards and troop skins:** nothing to do. Ids are unchanged, so levels, copies, foils and NEW marks stay.
- **Loadouts, per preset:** the Future loadout stays as the player built it; any empty Future slot (troop, turret,
  power or fort) is filled from the Cosmic loadout (troops by level, ties in table order); then `loadouts.cosmic` goes.
  Most players' Future loadouts have few empty slots, so their Cosmic picks live on in a one-time note.
- **The note:** each preset's Cosmic loadout is kept once in an optional `legacyCosmic` field. The Army's Future tab
  shows one card, "Your Cosmic deck", with **Use** (those troops swap in, with Undo) and **Keep mine**; either clears
  the field. It is the first thing to cut if time is short (6.8).
- **Equips:** `cosmetics.equipped.scenes.cosmic` and `baseSkins.cosmic` move to the Future only where the Future wears
  its classic; otherwise they are dropped and stay owned. The v14 rule holds: one base skin per age across both skin
  systems, with Crystal Spire kept first.
- **Unopened capsules:** a `PendingCapsule` with `age: 'cosmic'` gets `'future'`; its rolled contents are card ids and
  stay.
- **War Path:** stars and crowns are keyed by level id, so nothing changes. A saved single-player match in progress is
  discarded, as after any content update (its content hash no longer matches).
- **Replays:** stored replays keep their result card, "Recorded on an older build" (D8); the replay schema keeps an
  optional `cosmic` loadout so they still parse.
- **New age:** one more version grants its starter kit (its starter Commons and turrets, its Anti-heavy Rare and both
  starter powers, all at L1) and adds its starter loadout to every preset, the pattern of save v2; nothing else.

### 5.10 Goldens, `SIM_VERSION` and the balance gates

- **Goldens and the version.** The merge changes no sim code, so `SIM_VERSION` stays where it is. Goldens 01-18 play
  the frozen fixture and its copies (`contracts/fakes/content.ts`), whose `ages` record lists all eight ages and is part
  of its content hash; the fixture keeps its Cosmic `AgeDef` verbatim, typed through `RetiredAgeId`, so every golden
  keeps its hash. The live content hash changes, as with any content release. New age: its kind is inert until used,
  its golden plays a fixture copy, and the version steps by the drop policy (minor unless a golden moves); its
  contracts go with drop 3's, so WP0 bumps once.
- **Gates for the merge** (A2.14 at release size, 2,000 mirrored matches a row, judged by A18.17.14's rule):
  - the per-card rows of every ex-Cosmic troop and turret in `w1.future`, and the Future's own 20 read again beside
    their new neighbours (`w2.modern` reported);
  - the Anti-heavy lane gate in `w1.future` with four Heavies and four Anti-heavies: mono Heavy ≤ 35% against tier VII,
    mono Anti-heavy ≥ 70% against mono Heavy;
  - has-an-answer (every non-Legendary has a same-age answer scoring ≥ 55), the mono family rows, cheapest and random
    spam;
  - the power rows with eight options a slot: each within ±3 of its slot's first starter, the slot's options within ±5;
  - the Long War and No clock rows (medians, Final Bell ≤ 5%, first-mover 47-53%, the turtle band), expected unchanged;
  - the War Path tool: all 20 Future levels in their role bands (A18.7.2);
  - reported only: the merged age's duel-profile twins (G4 is drop 3's gate) and the Age Capsule spread in the economy
    sim.
- **Gates for the new age:** G1-G10 of A18.17.14 for its roster; the eight-age Long War (median 15:00, 80% within
  12:00-17:00, Final Bell ≤ 5%, no age after the first under 75 s); the Medium War with the new age (median 10:30,
  Final Bell ≤ 8%); exploit proxies including `mono_draw` ≤ 35% and a scripted check that chaff-then-hit beats a lone
  Heavy charge into ready samurai; the B3 time per Long War within 850 ms (the clock is unchanged).

### 5.11 i18n and copy

- **Merge:** retire `age.cosmic.*`, `ui.army.ageShort.cosmic`, `warPath.region.cosmic`, `warPath.regionShort.cosmic` and
  `cosmetic.sceneClassic.cosmic.name` (Basalt Moon keeps its name under a Future key). Add `age.future.flavour` (3.1),
  the chapter names (drafts: "The City", "The Moon"), the crew headings and the Cosmic deck card. `age.future.mechanic`
  names both halves ("Energy shields, EMP stuns, blinks, time control and called strikes"), and
  `ui.profile.futureReached` reads "Wars that reached the Future Age" (it counts wars that reach the game's last age,
  the Future again). Card names stay; the owner may still veto R2's renames. Checks inside the one age: the copy lint's
  one "Star" and one "Void" name pass (Star Mortar, Void Mine); "Space Cadet" names both the Long Shot's skin and the
  Shuttle Pad's levy, so the levy gets a new name; the Can Opener and the Tank Popper tell one joke twice, and the copy
  pass may rename one; tray names stay unique within the age; a new test, no two cards of one age share a description.
- **New age:** about 120 strings (40 album entries with name, description, signature line, Strong and Weak; 12 level
  names; the region, flavour and mechanic lines; the boss; the caption), named by the copy guide's method and checked
  against the stock pool and on the web.

### 5.12 The tutorial

Neither change touches it. Match 1 plays its scripted run (Stone, Medieval, Gunpowder, Modern, Future: "From clubs to
lasers!"), which skips ages by design and so skips the new one too, and the onboarding stays Stone L1-L6 (A18.7.10).
Players first meet the new age in a Medium War or in its War Path region, whose L1 teaches the Draw with one caption on
the signature-hint template ("First cut: swordsmen strike first. Let a cheap troop take it."), within A8's limits.

### 5.13 Tests

31 test files name `cosmic` (content, meta, save, sim, render, visuals, audio, UI, tools and two e2e specs); the
frozen save fixtures v2 to v16 name the Cosmic Age and stay frozen, now also proving the fold; and hard-coded age
lists live in `src/visuals` (`ages.ts`, `manifest.world.ts`, `effects/combat.ts`, `damage/bundle.ts`),
`src/capsule/capsuleStage.ts`, `src/save/schema.ts`, `src/app/boot.ts`, `src/render/test/designIds.ts`,
`src/content/raw/warPath.ts` and the War Path map art. New or changed: the migration fixture and its idempotence; the
Age Unlock contents; the 20-level region and its stable ids; the roster shape; the album (every card exactly one
number); the four variants (Ray Gun mark, Shard Launcher volley, Bolt Buoy chain, Shuttle Pad gunner); one sim test on
seven ages and one on an inserted age; e2e for the Future tab and its Cosmic deck card, Customize's Future scenes and
bases, and a Moon level; Playwright at 844 × 390 and 1280 × 720.

### 5.14 DESIGN sections to amend (for the lead)

A2.2, A2.5, A2.10 (the window table and `last`), A3 (seven, then eight loadouts), A5.1 (counts), A5.6 with A17.11 folded
in, A6.3 (Arena 3), A6.4 (the Age Capsule), A11 (bases, palettes, the skyline chain), A13 (arrangements), A14 (retired
ids), A17.8 and A17.12-A17.13, A18.3.4, A18.6.2 (region tiers), A18.7 (the Future region, bosses and rewards), A18.8
(the age list: the target becomes twelve, and A18.8.3's "frozen until the realistic restyle is proven" falls with the
cartoon decision of 2026-09-30), A18.17.16 (drop 3 is Modern and the merged Future), B8 (save) and B15 (`AgeId`).

---

## 6. Phasing, effort and risks

### 6.1 What is in flight

- **Signatures drop 1** (Stone, Bronze, Medieval and the Legion): fix round F1d and release run 2, then the switch-on
  (`SIM_VERSION` 11.0.0, the regenerated matrix, goldens re-recorded for the version string).
- **Signatures drop 2** (Gunpowder, Industrial): built behind its own switch, tuned after drop 1's switch-on.
- **Item 56:** WORLD-D fixes the kit and recomposes the 24 scenes, REVIEW judges each; its R3 batch left the space
  scenes as they are for now.
- **The next releases:** drop 1's switch-on with the passed scenes, then drop 2's.

Item 15 touches none of drop 1's or drop 2's rows: they change Stone to Industrial, the merge changes the Future and
Cosmic rows and the age lists. The shared places are other lines of `generals.ts`, the save schema and the balance
machine.

### 6.2 Phase 0: now, disturbing nothing (about 1-1.5 agent-days)

- The owner's three answers (section 8).
- The identity brief of 3.2 to WORLD-D for item 56's Future scenes before they are recomposed, with the Moon scenes as
  the city's outpost.
- The copy drafts: the flavour line, the chapter names, the Shuttle Pad's levy.
- The DESIGN amendments of 5.14 by the lead; once the owner has picked, the new age's own design pass (no code).

### 6.3 Phase 1: the merge (about 17-24 agent-days)

Built behind a release switch like the signature drops: a content overlay (`contentFor({ merge15: true })`) in which the
Cosmic rows carry the Future's age and the age list stops at the Future, compiled by the tools and dev pages, so the
merged age is measured headless while the live game stays unchanged. The build can start once drop 1 is switched on
(drop 1's Long War release rows play the live Future as their seventh age); its tuning waits until drop 2's
release-size gate run has had the machines. It ships in a release of its own right after drop 2's switch-on, with the
save migration, the `AgeId` change and the new live content hash in one commit. It gets its own release because it
carries this plan's riskiest changes to saves and screens, and alone it is easy to verify and roll back. It comes before
drop 3 because drop 3 would otherwise design, build and tune Future and Cosmic as two ages and then redo nine of their
cards.

### 6.3a The switch-on, rehearsed (MERGE15-SWITCH-PREP, 2027-01-02)

Rehearsed on a scratch tree of `main-ipy06f` bdd2fad4 (never pushed): drops 1 and 2 switched on as PLAN 9 R4 and
PLAN-2 section 9 write them, then the merge on top. The report is `docs/reports/cloud-merge15-switch-prep.md`. Times
are wall-clock on 4 cores.

1. **Drops 1 and 2 first** (PLAN 9 R4, PLAN-2 9): `LIVE_SIGNATURE_DROP = 2`, `LIVE_OVERLAYS = [drop1, drop2]`, SIM
   `11.1.0`. The live hash reads `effad0e1`, as on drop 2's rehearsal, so their steps hold as written (2 min). Their
   matrices are regenerated once, in step 4, not twice.
2. **The merge's switch** (one line; push 57 landed the rest inert): `MERGE15_LIVE = true`
   (`src/content/raw/merge15/live.ts` since push 58). `tests/integrity/merge15Switch.test.ts` fails until step 3's
   save step is registered with it. `src/content/index.ts` already merges the live tables when the switch is on,
   and `buildTables` already merges every merged build.
3. **The save** (five lines and a fixture):
   - `src/meta/rules.ts` and `src/contracts/fakes/saveStore.ts`: the save version moves to the new number (both keep a
     copy, for layering; if meta's is missed every new save is written at the old version and never stored, the
     rehearsal's 37 e2e failures).
   - `src/save/migrations/index.ts`: append `merge15Step(n)`, n the chain's length plus one (push 57, ruling 1: a
     step's number is its place; `migrations/planned.ts` holds the expected order and nothing spells a number).
   - `src/save/schema.ts` `WarPlanSchema`: `cosmic: v.optional(LoadoutSchema)` (`legacyCosmic` and the contract's
     optional Cosmic loadout are in since push 57).
   - Freeze `src/save/test/fixtures/v<n>.json`: the v18 fixture migrated through the new chain (`currentFixture()` reads
     the fixture of the live version).
   - `AgeId` keeps `cosmic`. Removing it (with a `RetiredAgeId`) was tried: 371 type errors in about 60 files, most in
     the raw Cosmic tables, which stay the merge's input, and in the art and sound tables, which keep the Moon's looks
     under the old key. The live content simply has no `cosmic` age; nothing else needs the type change.
4. **The matrices** (7 min, four in parallel): `for a in "" "--signatures 0" "--signatures 1" "--shogun --signatures 2";
   do npx tsx tools/counters.ts $a & done; wait`, then the same with `--check`. `counters.json` becomes the merged drop
   2 matrix; `counters.sig0.json` and `counters.sig1.json` are drops 0 and 1 merged (every build is merged once the
   switch is on). No build reads `counters.m15.sig2.json` or `counters.sig2.json` any more; keep both (drop 3 reads the
   live file). `tools/counters.ts --signatures 3` asks for a `counters.sig3.json` that nothing registers: ignore it.
5. **The pins** (push 57: every test of kind (b) now holds with the switch off and on). On the switched tree the only
   failures left are pins that move with the live content: the content hashes (compile's drop-0 snapshot stays, it is
   read on eight ages by name), the live match recordings (`signatures.live`, `signatures3.identity`, `signatures3.hash`,
   `ui3Inert`, `signatures3b`), the board pin (a new `BOARD_RULES_VERSION` id), the founder season digest (it holds the
   save version) and drop 2's own pins (`signatures.test`, `upgradePaths`, `levelStep`, `shogun`, the merge15 hash
   test). Move them; nothing else should fail.
6. **Checks:** `npm run typecheck`, `npm run lint`, `npx vitest run`, `npm run build`, the Chromium e2e suite (about 45
   min), then the rows: the Future lane rows, mono Heavy against tier VII, the Long War's length and stays, the nine
   twin pairs.
7. **In the browser** (844 x 390 and 1280 x 720): saves from the last release boot into Home and start a battle; the
   Army, the War Path's Moon chapter and its boss, the capsule odds and Customize show the merged age.
8. **Rollback:** a fix-forward build, never a revert (ruled on push 56): `MERGE15_LIVE` back to false, the merge's step
   kept, and `unmerge15Step(n)` (`src/save/merge15/unstep.ts`, prepared in push 57) appended after it, with meta's
   `SAVE_VERSION` moved along. The step gives each Future loadout its Cosmic cards back, brings the Cosmic loadout
   back from `legacyCosmic` or from those cards and the owned starters, and moves Cosmic equips back. Why: the
   switch-prep report, "The way back".

### 6.4 Phase 2: drop 3 on the merged roster (its planned 18-24, plus 1.5-2.5)

Drop 3's lead writes its roster for Modern and the merged Future (3.5) into A18.17 while the merge is built. Its kinds
(Fuse, Dive and the hardlight switch, plus the two small fields of 3.5, and the Draw if the owner picks the Samurai Age)
go into one contract pass, and it tunes once the merge is live. Between the merge's release and drop 3's, the live game
shows the nine troop pairs as twins (turrets and forts are fixed already); keep that gap to one release.

### 6.5 Phase 3: the new age (about 48-65 agent-days)

- Its design pass right after the owner picks (about 2 days): the roster with its signatures, the region and the
  General, written into DESIGN.
- Its art in the next art round, on the two Blender slots as item 56 frees them, in parallel with drop 3: about half the
  cost and the longest pole (troops first, then the world, then the scenes at item 56's bar).
- Its sim kind in drop 3's contract pass; its content, AI and tuning after drop 3's switch-on; the eight-age Long War
  switched on with it.
- It ships with its signatures from the first day, so no later drop has to touch it.

### 6.6 Effort (agent-days)

| Work | Phase 1: the merge | Phase 3: the Samurai Age |
|---|---|---|
| Contracts and types (WP0) | 1-1.5 | with drop 3's pass |
| Design pass | this document | 2 |
| Sim (WP2) | tests only | 3-4 |
| Content and strings (WP1) | 3-4 | 3-4 |
| AI (WP3) | 1-1.5 | 2-3 |
| Meta and save (WP7, WP8): formats, migration, Age Unlock | 2-2.5 | 2-3 |
| UI and render (WP9, WP5) | 2-3 | 1.5-2 |
| Art: 20 new troop models to the detail standard, with aim clips, damage spots, portraits and stills | | 12-15 |
| Art: world (6 turrets, 6 forts, the base and its collapse kit, 3 base skins) | | 5-7 |
| Art: scenes and the War Path region art | 1.5-2.5 (re-keys, the art family, the joined region) | 4-5 |
| Art: 3 troop skins | | 1-1.5 |
| Effects and view (WP4, WP5) | | 2-3 |
| Audio (WP6) | 0.5 | 2-3 |
| Tools, gates and tests (WP12) | 1.5-2 | 2-3 |
| Tuning | 3-5 | 5-7 |
| Review and release | 1-1.5 | 1.5-2 |
| **Total** | **about 17-24** | **about 48-65** |

The art lines use item 47's per-ticket figures for a new model (about three times a detail pass). Wall clock: the merge
about two weeks with three or four agents (tuning on a shared machine is the long pole); the new age about four to five
weeks, its art running beside drop 3.

### 6.7 Risks

| Risk | Answer |
|---|---|
| The migration breaks a deck or an equip | Fold rules that never touch a filled Future slot; a frozen fixture with every case; the pre-version backup; idempotent; e2e on an old save |
| Ex-Cosmic cards land off their rows after the rescale | Their rows in `w1.future` before the switch-on; the levers are per-card numbers only |
| Nine troop twins are live until drop 3 (a GD-5 tell) | Turrets and forts fixed in the merge; drop 3 in the next release; G4 in drop 3 |
| Players miss "reaching the Cosmic Age" | Nothing is removed: the Moon levels, scenes, base and The Warden stay; the release note says so in one line ("The Cosmic Age joins the Future. Every card, scene, base and star stays.") |
| Eight power options a slot hide a dominant pick | The power rows (±3 each, ±5 a slot) on the merged age |
| The balance machine is shared with drops 1 and 2 and the art tracks | The merge tunes after drop 2's release run, in short batches |
| The eight-age Long War feels rushed in its middle ages | The stays row (no age after the first under 75 s); the lever: the clocks a minute later |
| The new age moves the Medium War (Industrial leaves it), and the Daily and Conquest with it | Measured in its gates; told in the release note |
| A real culture in a cartoon (the Samurai Age) | Names by job, no mock language, no religious props, a sensitivity read; FACES' head types for the age, made with the same care |
| The colour rule against lacquer red and indigo | Muted reds, black and gold on units; the team colour on the lacing and the back banner |
| Ids that no longer say where they live (`wp.cosmic.*` in the Future region, the `cosmic` art family) | Documented in the content; a test ties every level to an age |
| Save versions collide with item 9's v17 and other contract changes | One lead schedules the versions |

### 6.8 Cut list, from the top

1. The "Your Cosmic deck" card (the fold of empty slots stays).
2. The Fleet-and-Moon loadouts for the Moon levels (one Future loadout per General serves both halves).
3. The Album's crew headings.
4. The Moon layer of the Future music (`music.cosmic` retires).
5. For the new age: its Epic scene, third base skin and troop skins can follow in the next cosmetics round.

Never cut: the rescale; nothing owned lost in the migration; the turret and fort variants; the eight-age Long War with
the new age; the gates; the new age's signatures from its first day.

---

## 7. The AI tells pass (`ai-tells.md` Part 8)

- **Rule 1, specific, not average:** the age gets one idea of its own (the promised future and its three crews) instead
  of generic sci-fi, and the new age a mechanic no other age has. Pass.
- **Rule 2, seen in its set:** before the merge ships, a contact sheet of the 40 troops at game scale, the six scenes
  and eight base looks side by side, and three real Future battles at 844 × 390 and 1280 × 720, so the City and Moon
  crews are seen to read as one age. To do in phase 1.
- **Rule 3, no residue:** retired ids and keys removed; the two kept on purpose (the `wp.cosmic.*` level ids and the
  `cosmic` art family) documented with their reason; no placeholder ships. Pass, with the tests of 5.13.
- **Rules 9 and 10, copy:** names by method; the Space Cadet clash and the doubled tank joke are found here; the new
  age's names are checked against the stock pool and on the web. To do in the copy pass.
- **Rule 11, distinct or cut:** the nine troop pairs, two turret pairs and two fort pairs each get a job of their own.
  Pass once drop 3 lands.

---

## 8. Questions for the owner

1. **Which new age should fill the free place?** **Recommended: the Samurai Age**, between the Medieval and Gunpowder
   ages: swordsmen who strike first when an enemy comes close, war kites, castles on stone plinths. It keeps the short
   battle that new players start with, and it looks like nothing else in the game. You said yes to a samurai age once
   before, in the plan for more ages (decision D4). Other choices: the Renaissance Age (machines that roll up and
   unfold on the field), the Iron Age with Rome's legions and the tortoise (it changes the short battle and stands
   close to the Bronze Age, which already has the Legion), or the Steppe Age (riders who shoot as they ride).
2. **Once the new age comes, should the Long War hold all eight ages?** **Recommended: yes, in the same time as
   today**, each middle age about 10% shorter, so the Long War still runs from the Stone Age to the Future. Other
   choices: all eight with one to two minutes more; or seven, and then a Long War from the Stone Age ends in the Modern
   Age and the Future is played only on the War Path.
3. **Should the merged age keep the name Future Age?** **Recommended: yes.** Other choice: "Space Age", which names the
   promised future well but fits the city on Earth less well.

---

## Kort resumé til ejeren

**Fremtid og Kosmos bliver én tidsalder: Fremtiden.** Alle Kosmos-kort flytter med: 20 tropper, 6 tårne, 8 kræfter og
6 forter. Fremtiden får dermed 40 tropper. Alle spillere beholder deres kort, niveauer, kopier, skins, baser,
baggrunde og stjerner.

**Samme styrke.** Kosmos-kortene var 35 procent stærkere, fordi Kosmos lå et trin højere. De bliver skaleret ned til
Fremtidens niveau, så intet kort er bedre bare fordi det kom fra Kosmos. Bagefter finjusteres hvert kort med tusindvis
af automatiske kampe.

**Hvad Fremtiden handler om.** Fremtiden, som man altid har lovet os den: byer under kupler, robotter, jetpacks,
raketter med finner og en base på Månen. Tropperne hører til tre hold i én hær: byens soldater og robotter,
raketskibenes besætning og Månens egne væsener. Det giver også baggrundene (punkt 56) én klar idé at bygge på.

**Hvorfor det hjælper.** I dag møder man kun Kosmos på den allersidste del af War Path, aldrig i Ranked. Efter
sammenlægningen kan alle 40 tropper bruges i den lange krig. Ellers er alle de kampe, spillerne starter i dag, præcis
som før.

**Ni par tropper ligner hinanden.** For eksempel to skjoldsoldater, to raidere og to healere. Begge kort i hvert par
bliver i spillet, men det ene får en anden evne, når signaturernes del 3 kommer. Intet kort bliver lavet om til et
skin.

**War Path.** Kosmos-delen af War Path bliver anden halvdel af Fremtiden: først byen, så Månen. The Warden er
stadig den sidste boss.

**Den nye tidsalder.** Jeg anbefaler Samurai-alderen mellem Middelalderen og Krudtalderen. Samuraien slår først: når en
fjende kommer tæt på, hugger han, før fjenden selv når at slå. Så man skal sende en billig trop ind først eller skyde
ham. Den ændrer ikke den korte krig, som nye spillere starter med, og den ligner intet andet i spillet. Du har
tidligere sagt ja til en samurai-alder i planen for flere tidsaldre. De andre muligheder er Renæssancen (opfindelser,
der ruller frem og folder sig ud), Jernalderen med Roms legioner og skildpadden, og Steppen med ryttere, der skyder,
mens de rider.

**Rækkefølge og pris.** Først et lille forarbejde nu. Så sammenlægningen, når signaturernes del 1 og 2 er ude: cirka
17-24 agentdage. Så signaturernes del 3 på den samlede Fremtid. Til sidst den nye tidsalder: cirka 48-65 agentdage, og
omkring halvdelen er tegninger og animation.

**Det skal du beslutte:**

1. Hvilken ny tidsalder skal vi lave? Anbefalet: Samurai-alderen.
2. Skal den lange krig have alle otte tidsaldre, når den nye kommer? Anbefalet: ja, på samme tid som i dag. Ellers
   slutter den lange krig i Moderne tid, og Fremtiden spilles kun på War Path.
3. Skal den samlede tidsalder stadig hedde Fremtiden (Future Age)? Anbefalet: ja.
