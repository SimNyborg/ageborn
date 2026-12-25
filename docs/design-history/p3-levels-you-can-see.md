# P3: levels you can see on the troops (design pass)

Date: 2026-12-24. Designer pass (DESIGN-P3) for the owner's answer to proposal P3 of the item 55 audit. Nothing here is
built. The repository was read on `main-ipy06f` at f78046a; no game file was changed and no match was run, so every
number marked "starting value" is for the gates of section 4.7 to settle.

Inputs: `CLAUDE.md`; `docs/design-history/item55-ai-tells-audit.md` (T-D3 in 2.4, P3 in 3.3);
`docs/research/ai-tells.md` (GD-4 and Part 8); DESIGN A1, A2.14, A3, A5.1, A6.3, A6.6, A6.8, A6.9, A11, A16.1,
A16.7, A17.12, A18.2, A18.5, A18.17 (signatures drops 1 and 2), B5, B8, B16; `docs/signatures/PLAN.md` (section
10) and `PLAN-2.md`; `docs/design-history/item40-visible-damage.md` (layered marks), `item51-signatures.md` (rosters
7.1-7.8) and `item9-item1-ranks-and-rating.md` (the per-age armies); `docs/copy-guide.md`;
`docs/ui-principles-short.md`; `art/blender/README.md` (detail standard, damage spots, skins); the code in
`src/sim/{rules,units}.ts`,
`src/content/raw/{economy,stone,warPath}.ts`, `src/content/raw/signatures/drop{1,2}.ts`, `src/content/rarities.ts`,
`src/contracts/{art,content,observation,sim}.ts`, `src/visuals/adapters/atlas.ts`, `src/ui/screens/model/cards.ts`,
`src/ai/view.ts`, `tools/counterDuel.ts`, and the unit scripts' look notes in `art/blender/units/`.

---

## 0. Summary

- **Both readings, one system.** A level now shows on the troop's body and, once, changes how it fights. At L4, L7 and
  L10 a troop wears new marks from its own age; at L7 it also learns **one trick** that deepens its own signature.
- **The trick is the L7 step.** It replaces that level's +5%: a card with a trick has the same HP and damage at L7 as
  at L6, and its curve ends at ×1.40 plus the trick at L10 (today ×1.45). Each trick is measured to be worth one level,
  within ±3 points at release size, so L10 is no stronger than today and no rarity gains. The other eight steps stay
  +5%. No currency, meter, HUD control, copy or Amber cost changes.
- **Why L7.** It is the game's standard level (the Daily Challenge, Skirmish's standard toggle, every balance test;
  online ranked will play at L8), so everyone fights with tricks there. Favourite cards reach it in about three to five
  weeks. Ladder bots reach it only from Arena 6, so new players learn the plain signatures first.
- **A trick deepens, never copies.** Numbers on kinds the card already has (about one trick in five adds an optional
  field to its own kind), one mechanic and one tell, no weaker named counter, nothing for the held balls, and different
  tricks for same-family cards of different ages. That is where P3 helps P2: the Friar and the Field Surgeon, the
  Pikeman and the Can Opener stop being twins.
- **The look: one grammar, eight vocabularies.** L4 a token (close up), L7 a crest that changes the silhouette (it
  reads on an 844 × 390 phone at 1x and means "knows its trick"), L10 a piece that moves. Each age honours its fighters
  its own way: Stone's mammoth-ivory crescent, the victor's palm and ribbons of the Games, tournament crests and
  mantling, the musket age's gorget and sash, the Great War's goggles and an ace's silk scarf, and so on.
- **Layered, not re-rendered.** The marks are small Blender pieces in the troops' own toon look, placed every frame at
  spots the anchors-only pass writes, as item 40's damage marks are: 0 MB of unit sheets (an iPhone plans only 200 MB
  for them), about 1-2 MB in a war, inside the frame-time and draw-call budgets. The look needs no contract change:
  `UnitPose.levelTrim` already carries the tier.
- **Phasing.** Stone first: its marks now (presentation only, so the signatures' tuning cannot feel it), its tricks
  built after drop 1's switch-on and switched on after drop 2's; then one age at a time; drop 3 writes its tricks
  together with its signatures.
- **Size.** About 60-90 agent-days in all: the look about 25, the tricks the rest. The Stone pilot, with the one-off
  plumbing, about 24-28 (its marks alone about 10-12).
- **Three owner decisions** (section 7).

---

## 1. Goal and constraints

### 1.1 The owner's words and our reading

> "Good with upgrades you can see on the troops." (owner, 2026-12-24, translated from Danish)

It answers P3 of the item 55 audit. Today every level adds +5% HP, damage, heals and shields (A6.6; A5.1: stat = table
value × (10,000 + 500 × (L − 1)) / 10,000, so L10 = +45%), the tutorial says "+5% HP and damage", and the ring trims
(bronze at L4-6, silver at L7-9, gold at L10) are the only visible steps. The catalogue calls that stat soup (GD-4);
Part 8 rule 11 asks for upgrades that add behaviours and visible breakpoints, in fewer and bigger steps.

We read it both ways. A step that changes how the troop **looks**, on its body and not only on its ground ring, and a
step that changes how it **plays**, visible in battle. The second alone is invisible on an enemy; the first alone is a
costume. Together, at the same level, the upgrade is something you see and something you feel.

### 1.2 What "see it on the troops" means at game scale

- On an 844 × 390 phone infantry stands about 62 px tall (A11, A17.7): 0.915 px per lu at 1x, 1.83 device px per lu
  at DPR 2. At 1x a 12 lu piece is about 11 px; a 5 lu mark is a 4-5 px speck. Item 40's mock-up found marks under
  about 5 lu vanish at phone size and soldiers' 6-9 lu marks read only at a second glance; motion read where texture
  did not.
- So the bar: **the L7 step reads at 1x on the lane**, through a change of silhouette (a piece at least 10 lu long and
  6 lu thick, at least 15 levels of value from its surroundings on both team colours and every backdrop) and through
  the trick's own tell. **The L10 step reads at 1x by motion.** **The L4 step reads at DPR 2 and close up** (Home's
  island, the card detail, the upgrade moment); at 1x the bronze ring trim still carries it.
- The test a player must pass: in a busy fight, tell an enemy's L7 troop from the same troop at L3, and know what it
  means (it has its trick, and Scouted says which).

### 1.3 What must not change

- **Rarity stays a sidegrade** (A3, A2.14): one level scale, and every rarity's step costs and is gated the same.
- **L10's power budget**: an L10 card is exactly as strong as today, measured (4.7, T3).
- **Determinism** (B2, B3): integer data, no new randomness (no `Math.random`, no `Date`), the B3 order, the import
  graph.
- **The economy** (A6.6, A6.9): copies, the Amber per level (20 / 50 / 100 / 200 / 350 / 800 / 1,700 / 4,800 /
  12,000), income and every capsule table stay; the years-long curve keeps its measured rows.
- **No new currency or meter** ("A16 adds no currency", A16.1; GD-3), and nothing for sale.
- **The counter web** (A18.17.8): every named counter still beats its card.
- **The complexity budget** (A16.1, A18.17.1): no new HUD control; one mechanic and one tell per card.
- **Memory** (B16 and the governor): no new or re-rendered unit sheets. The governor plans 320 MB of unit sheets and
  200 MB on WebKit (every iPhone), and a war stays under 600 MB at DPR 2.
- **Art stays swappable** (B5, the manifest), content stays data, strings go through i18n and the copy guide.

---

## 2. Options and the recommendation

### 2.1 Three options

**A. Marks only.** Each age's marks at L4, L7 and L10, and +5% at every level as today. About 25 agent-days, no sim or
balance risk, shippable at any time. It answers the owner's words literally, but an L10 Bonker still fights exactly
like an L1 Bonker, so T-D3 and GD-4 stay half open.

**B. One trick at L7, plus the marks (recommended).** At L7 every troop learns one trick that deepens its own
signature, in place of that level's +5%. The marks come at L4, L7 and L10, and the L7 crest is the sign that a troop
knows its trick. About 60-90 agent-days in all.

**C. Two tricks, at L5 and L10, plus the marks.** Each replaces its level's +5% (L10 at ×1.35 plus two tricks). Twice
the design and tuning (320 tricks), and the L10 trick never shows in the Daily (L7) or online ranked (L8), so it would
be a grind reward for the AI ladder only. Two deepenings per card strain "one mechanic, one tell", and new players
would meet tricks in their second week. About 100-130 agent-days.

B is the only option that changes play without changing the game's shape: one rule to learn ("L7 teaches a trick"),
one visible language for levels, the same budget at L10, and work that rides the signature drops instead of competing
with them.

### 2.2 Which levels carry a step, and why L7

- **L4, L7 and L10 carry the look**, on the ring trims' own tiers, so the eye learns one ladder: bronze, silver, gold.
  The six levels between stay +5% steps that the upgrade moment already celebrates (hammer slam, count-up, stat bars,
  A6.6).
- **L7 carries the trick**, for three reasons:
  - *It is the standard level.* The Daily Challenge and Skirmish's standard toggle play every card at L7 (A6.8), as do
    every A2.14 per-card row and the later standard-level modes (A16.7); online ranked will set every card to L8. So
    tricks are part of the competitive game and of every balance measurement, and the L10 budget is never at stake in
    ranked.
  - *It arrives as a goal.* By copies (A6.6 over A6.9's rates of about 1.46, 1.33, 0.73 and 0.11 copies a day for a
    median Common, Rare, Epic and Legendary) a Common reaches L7 in about five weeks, a Rare in four, an Epic in two to
    three and a Legendary in about eight; a focused War Plan is all L7 after about 94 days (A6.9). The first marks come
    in week one: a new War Plan's mean level is L3.6 on day 7.
  - *It keeps a new player's battles plain.* Ladder bots play at their arena's level ±1 (A6.3, A6.8), so an enemy trick
    first appears in Arena 6 (1,900 trophies, one commander in four) and is common from Arena 7. The War Path's bots
    reach L7 only at the Modern boss and in the Future and Cosmic regions. The Daily shows tricks to everyone, which is
    how a newer player sees what L7 will bring; the Daily already plays above their levels.
- *Why not L5:* two weeks in, a player is still learning the signatures (A8, progressive disclosure), Arena 4-5 bots
  would carry tricks, and the step would sit off the trim tiers. *Why not L10:* few players would see it for months, and
  never in the standard modes.

### 2.3 The budget

- **The curve of a card with a trick:** multiplier = 10,000 + 500 × (L − 1) − 500 × [L ≥ 7] bp, one integer step in
  centi-units as today. L1-L6 are unchanged; L7 equals L6 (×1.25); L8 ×1.30, L9 ×1.35, L10 ×1.40. The trick is the L7
  step, so an L10 card is ×1.40 plus its trick, against ×1.45 today.
- **The trick is worth the +5% it replaces.** Per card, the card at L7 with its trick (×1.25) against the same card at
  L7 without it (×1.30) reads within ±3 points (4.7, T1); the same at L10 (T3); and an army's step from L6 to L7 is
  worth the same as a plain level's step, about 20 points (A16.1, A16.7; T4).
- **Why the whole step, not half.** A visible breakpoint needs room: a trick worth half a level would have to be so
  small (half a bounce, a sliver more reach) that nobody could see it on the lane. And the rest of the curve stays "+5%
  a level", so the tutorial's line stays true and one sentence explains the change. **Why not more than one step:** a
  level that gives nothing feels like a loss, and a trick worth two levels would be a spike in every standard mode.
- **The price rule.** A trick is paid for by the replaced +5% and, if it is worth more, by its own numbers (an extra
  target at half damage), never by the card's shown stats. No number on the upgrade screen ever goes down.
- **What keeps the plain curve:** a troop with no trick (an age not yet switched on, or a card whose trick fails its
  gate and ships plain), turrets (they level as today; a turret step is a later option, the owner asked about troops),
  and the loadout multiplier of powers and forts (A2.9.6, A16.14.2: the average of 10,000 + 500 × (L − 1) over the
  loadout's cards, so an L7 loadout's powers and forts lose nothing).
- **Stacking.** Research, doctrines, relics and modifiers multiply on top as today (A18.5.1), inside the A18.2 caps,
  and "never the same effect twice, the larger applies" (A18.17.1) covers tricks too.

### 2.4 The trick and the signature: eight rules

1. **Same kind, same tell.** A trick changes numbers on kinds the card already has (its `AttackDef` and `AbilityDef`
   fields): a count, a reach, a rhythm, a time. The schema enforces it. About one trick in five needs a new optional
   field on its own kind (the Bonker's opening stagger, the Riveter's shield drop below), added to the contracts with
   the family and inert where content does not use it.
2. **One mechanic, one tell** (A18.17.1). No second keyword, status or kind. The lane shows the trick through the
   signature's own tell: one size bigger, one more often, or one more target. A trick never needs a new animation clip
   or a new state icon.
3. **The counter web holds.** Every named counter (`signature.counters`) still scores at least 60 against the tricked
   card, and every threat keeps two same-age answers (G2, G3; read again with tricks in T5). No immunity, randomness
   or stealth.
4. **Different within a family.** Same-family cards of different ages take different axes where the family has room:
   Momentum splits into the Tuskback's shorter run, the War Chariot's rolling charge and the Destrier Knight's longer
   throw. The twins that G4 and the audit's T-C2 flag must differ: the Friar and the Field Surgeon, the Pikeman and the
   Can Opener, the Shield Bearer and the Barrier Trooper.
5. **Nothing for the held balls.** No trick strengthens holding at the flag or a formation's hold (`flag_ball`,
   `shield_ball` and `line_ball` are still open, PLAN 10.6). Breaker tricks (pierce, shield drops, splash) are welcome.
6. **Visible first.** Prefer one more of what the tell already shows (a target, a bounce, a summon), then a bigger drawn
   area (a ring, a zone, a leap), then a tempo (the tell comes sooner or more often). A trick that changes only a hidden
   number fails the review.
7. **Named by method** (copy guide): from the card's job, its age or its joke; no stock stems; unique across cards,
   powers, research, feats and cosmetics.
8. **Written on final numbers.** A card's trick is designed on its drop's final signature numbers (drop 1 for Stone to
   Medieval, drop 2 for Gunpowder and Industrial). Drop 3 writes its cards' tricks with their signatures and tunes both
   in one pass.

### 2.5 The look: one grammar, eight vocabularies

**The grammar** is the same in every age, so it is learned once:

- **L4, a token:** a small piece on the largest camera-facing part (chest, arm, flank, hull), 5-8 lu. It reads close up
  and at DPR 2.
- **L7, a crest:** a piece that changes the silhouette above or behind the head (a beast's brow, a machine's top, a
  Legendary's biggest feature), at least 10 lu. It reads at 1x, and it means "knows its trick".
- **L10, in motion:** a piece of two or three segments that trails a frame or two late (tassels, ribbons, cloth,
  chimes; A11's follow-through), at least 12 lu, with a small gold accent. It reads at 1x because it moves.

Marks accumulate: an L10 troop wears all three. The ring trims stay as the exact readout, as the HP bar does beside
item 40's damage stages.

**The vocabularies.** Each age honours its fighters its own way, so the marks are a small history of service that only
a game about the march of ages has. Where it fits they share item 9's per-age armies (its Stone frame crest is already
two tusks and its musket seat a gorget), so a player's rank frame and a troop's marks speak one language per age.

| Age | L4 token | L7 crest | L10 in motion |
|---|---|---|---|
| Stone | white clay war stripes | a mammoth-ivory crescent tied in the hair | hide tassels from the crescent |
| Bronze | an olive wreath, the Games' crown | a victor's palm | victor's ribbons (the taeniae tied on winners) |
| Medieval | a favour tied to the arm | a tournament crest on the helm | heraldic mantling from the helm |
| Gunpowder | a gilt gorget at the throat | a white hackle plume | an officer's sash, its tassels swinging |
| Industrial | a long-service medal | brass-rimmed goggles on the cap | an ace's silk scarf |
| Modern | a unit patch | helmet scrim with sprigs | a camouflage cape |
| Future | a mint light stripe | a hardlight fin | hardlight ribbons |
| Cosmic | a crystal stud | crystal shards | crystal chimes |

**Bodies.** Beasts wear the token on the flank, the crest on the brow and the moving piece on the harness; riders share
them with their mount. Machines and planes take paint and fittings (Modern's kill rings and mission tallies, nose art of
Pebble, the game's own mascot, a finial for the crest, gold edging at L10), since their wheels, treads and propellers
already move. Legendaries carry the marks on their biggest feature (the Elk's antlers, the Mammoth's tusks). A card that
already wears its tier's form takes the age's second form or another spot: the Bonker already has a bone-tooth
necklace, the Destrier Knight a big team plume, the Field Surgeon a team cockade. Where a trick adds a body part (a
gunner, a turret), that part is the card's crest.

**Rules**, checked on each age's contact sheet (every troop at L1, L4, L7 and L10 beside its neighbours, both teams and
the colour-vision presets, at 1x and DPR 2; AI-tells rule 2):

- the colour rule (A11): team parts in the two team tones, the rest neutral, bone or the age's own materials; accents,
  gold included, inside the 10% the unit already shares; the team zone stays at 20-40% of the silhouette;
- clean and whole: never torn, sooty or cracked (item 40's damage language); no glow or additive light (ART-8); no star
  shapes and nothing that circles the head (the stun); no trails (the raider); no flag or pennant shapes (the pennant on
  heavies and Legendaries is one of A11's team cues);
- nothing covers the HP bar, a formation glyph or a state icon: the view lifts the stack over the head by the crest's
  height;
- skins wear the same marks on their unit's spots, and no skin uses a mark piece as its own;
- seen at game scale beside its neighbours before it ships; a placeholder piece is tagged and refused in a release.

### 2.6 Considered and set aside

- **An evolution track with its own shards** (Clash Royale's Evolutions): a new currency and the genre default (GD-1,
  GD-3). Tricks come with the levels a player already earns.
- **Re-rendered gear tiers** (a new sheet per tier, the Clash of Clans way): +100% sheet memory per tier for every card
  in view, far past an iPhone's 200 MB, and about 25 Blender process-hours a roster render (item 40, option b).
- **Veterancy chevrons or stars over the head** (the RTS default): it would fit ten other games, it sits where the HP
  bars live, and stars mean stun.
- **A choice of two tricks per card:** more depth, but twice the work, and the opponent could not know which trick a
  card has (A16.1's information test). A later idea if the owner wants it.
- **A step at every third level** (tricks at L4, L7 and L10): 480 tricks and three deepenings per card, unreadable on a
  phone.
- **Renamed percentages** ("Toughened: +5% HP"): stat soup in a costume.

---

## 3. Ten worked examples

Starting values, for T1 to settle. Each names the card, its signature today, the trick, what a player sees, why it
belongs to that card, and its marks. The ten lean on the harder cases on purpose: four need a new field on their own
kind, where across the roster about one trick in five will.

**1. Bonker** (Stone · Common Infantry · starter). Today: Stagger "Bonk", every third swing staggers the target and
spoils its swing (drop 1, damage 17).
- **L7, Hello Bonk:** "Its first swing at each new foe staggers too." A new optional field on its Stagger; the
  third-swing count runs on as before.
- **Sees:** at every clash, the moment A12 already stages with a crash and a dust curtain, the Bonker opens with the
  heavy overhead bonk and its foe reels; a swing that was winding up breaks off.
- **Why:** it is the first card every player meets, so its trick is the plainest deepening of a tell they already know,
  placed where everyone looks. It does not stagger more often in a long duel, so the Heavies that outlast a spoiled
  swing (its named counters, the Tuskback, the Woolly Rhino and the Cave Bear) still win. The obvious alternative,
  "every second swing staggers", would spoil far more of exactly their swings, so it is only the fallback.
- **Marks:** white clay stripes on its leather arm wraps, the ivory crescent in its messy hair, hide tassels that bounce
  with its club-bouncing idle.

**2. Sabertooth** (Stone · Epic Skirmisher). Today: Leap, when blocked it pounces on the nearest enemy shooter or
support within 150 lu beyond the blocker (10 s cooldown, first bite ×2).
- **L7, Long Pounce:** "It spots prey up to 300 lu past the blocker." `pounce.searchRange` 150 → 300.
- **Sees:** the pounce arc clears the whole front and lands on the Atlatl Throwers at the back.
- **Why:** Long range keeps 40% of its range behind its melee front (160-176 lu ± 15%, A5.1), mostly out of a 150 lu
  search, and A5.1 itself names "Sabertooth pounce search 150 → 350" as the open lever for divers. The trick gives the
  big cat its back-line hunt at L7 without touching L1-L6. It still lands alone among shooters, so its counters (the
  Cave Bear, the Woolly Rhino, the Tuskback, any melee at the back) still answer it. Lever: first bite ×2 → ×1.75.
- **Marks (beast):** white clay stripes across its team war pelt, an ivory crescent strapped on its brow between the
  ears, hide tassels on its collar that stream out in the leap.

**3. Elk Chieftain** (Stone · Legendary). Today: War Cry, every 12 s up to eight allies within 200 lu get +20% pace
and +15% damage for 4 s; its antlers sweep two.
- **L7, Big Lungs:** "Its horn carries 260 lu and rallies up to ten allies." `radius` 200 → 260, `maxTargets` 8 → 10.
- **Sees:** the horn's ring spreads wider and more allies flash; a wave strung along the lane surges as one.
- **Why:** a Legendary pays the same 5% as a Common, so its trick is a reach step on its own cry, not a new power; the
  boons stay inside the A18.2 caps (+20% pace is already the move-speed cap). Its counters, the Spear Hunter and the
  Boulder Hurler, still kill the crier.
- **Marks:** on the elk, because the chief already wears feathers, a bear-claw necklace and a team cape: white clay
  stripes on the elk's neck, ivory caps on the antler tines, hide tassels hanging from the rack that swing through its
  antler sweep.

**4. Scorpion** (Bronze · Epic Artillery). Today: Siege range, a bolt from far back (range 560, minimum 150) that
skewers up to three in a row and passes shields (`coverPass`; drop 1).
- **L7, Souvlaki:** "Its bolt runs through up to four in a row." `pierce.count` 3 → 4.
- **Sees:** one more troop jolts from each bolt along a held line or a shield wall.
- **Why:** Hellas gets a Greek skewer joke, and the trick is a breaker: it pays most against tight held lines, the held
  balls that are still open (PLAN 10.6), and it changes nothing about who answers the Scorpion (the Amazon Rider, the
  Cretan Archer).
- **Marks (machine):** an olive wreath on the crewman's leather cap, a bronze victor's palm standing as a finial on the
  torsion housing, victor's ribbons tied to the bow arms that jump with every shot.

**5. Destrier Knight** (Medieval · Common Heavy · starter). Today: Momentum "Lance", after a 160 lu run on Charge it
charges at +50% pace, and its first hit deals ×2 and knocks back 30 lu (drop 1, damage 52).
- **L7, Full Tilt:** "Its lance throws the target 50 lu." `firstHitBonus.knockback` 30 → 50.
- **Sees:** the lance hit tosses its victim in a long hop.
- **Why:** the joust's throw belongs to the knight, and it is a real trade-off: a long throw can carry a foe out of the
  knight's allies' reach, or an artillery piece out past its minimum range. It also shows how one family splits by age:
  the Tuskback's trick would be **Short Temper** (run-up 120 → 80 lu: the boar charges after a short run) and the War
  Chariot's a rolling charge (a charge hit that kills keeps half its run-up). Braced Anti-heavies still take no bonus
  and hit back ×3.
- **Marks (rider):** a favour tied to the knight's lance arm; the crest goes on the horse, since the great helm already
  carries a big team plume: a carved bear's head on the chanfron, the bear of the knight's own charges (bear paws on
  his shield and caparison); at L10 mantling flows from the helm behind the plume.

**6. Field Surgeon** (Gunpowder · Rare Support). Today: Heal, the two most hurt allies within 160 lu heal 55 HP a
second. The Friar has the same rule at 40: the audit's word-for-word twins.
- **L7, Triage:** "The most hurt ally in reach heals twice as fast." A new optional field on Heal (a worst-first rate).
- **Sees:** the mint heal glyphs come double on the worst-hurt troop, and a Heavy on its last legs climbs back.
- **Why:** triage was invented by Napoleon's chief surgeon, Dominique Larrey, in this very age. The Friar's trick goes
  the other way, **Soup for Three** ("it heals three allies", `targets` 2 → 3), so the two healers that share one
  sentence today play differently from L7. Its counters, the Hussar and the Coehorn Crew, still reach it.
- **Marks:** a gilt gorget at his throat, a white hackle plume on the fore-and-aft bicorne beside its team cockade, an
  officer's sash across the coat whose tassels swing with the bouncing doctor's bag.

**7. Riveter** (Industrial · Common Infantry · starter). Today: Shatter, its big wrench pops rivets: its hits ignore
cover and armor and smash shields (drop 2).
- **L7, Wrench in the Works:** "A hit on a shield troop knocks its shield aside for 2 s: the troops behind it lose
  their cover." A new optional field on Shatter, riding the built rule that a stunned Cover troop holds no shield up
  (A18.17.3).
- **Sees:** an Iron Mantlet's steel shield swings wide, the Cover zone behind it goes out, and the next shots stop
  glancing off the Carbineers it hid.
- **Why:** the Industrial age's shield-breaker breaks its own age's shield, and the trick widens Shatter from the shield
  it hits to the troops that shield protects. It is a held-ball breaker, and its counters (the Steam Golem, the Steam
  Tractor, a Carbineer line) still beat it.
- **Marks:** a brass long-service medal on its bib, brass-rimmed goggles pushed up on its team flat cap, an ace's silk
  scarf that flies off its shoulder in the rising golf-swing attack.

**8. Sky Fortress** (Modern · Legendary Air). Today: a carpet bomber that never stops, with two gunners (riders: 6
damage every 0.6 s at ground and air) who bail out as Riflemen when it crashes.
- **L7, Tail Gunner:** "A third gunner joins the crew." `riders.count` 2 → 3, so three Riflemen bail out.
- **Sees:** a third stream of tracers from a new tail turret.
- **Why:** the period's four-engined bombers flew with a tail gun. The trick adds a body part, so the tail turret is
  this card's L7 crest, drawn as a mark and firing from its spot, with no re-render. Its counters (the SMG Squad, the
  Bazooka Trooper, the Flak Gun, the Gyrocopter) still bring it down. Lever: the third gunner at half damage.
- **Marks (plane):** mission tallies under the cockpit, Pebble as nose art with the tail turret, gold edging on the tail
  fin's cream band.

**9. Projectionist** (Future · Rare Support). Today: Summon, a Stand-In every 6 s, up to three at a time; they soak
aimed shots and block raiders.
- **L7, Double Feature:** "A Stand-In every 3 s, up to four at a time." `summon.everyMs` 6,000 → 3,000, `maxAlive`
  3 → 4.
- **Sees:** Stand-Ins flicker in twice as fast and a fourth joins the line.
- **Why:** it carries the card's own cinema joke and does more of what the card is for: baiting the Dish Crawler's
  beam and screening raiders. T5 must show its counters (the Arc Lobber, the Jetpack Trooper, the Dish Crawler) still
  reach it through the extra bait; if the Dish Crawler drops under 60, the lever is `maxAlive` back to 3.
- **Marks:** a mint light stripe on its team shoulder pad, a hardlight fin rising from its cowl beside the lens mast,
  hardlight ribbons cut like a film strip trailing from the mast.

**10. Can Opener** (Cosmic · Rare Anti-heavy · starter). Today a twin of the Pikeman (reach, Brace, ×3: the audit's
headline pair). Drop 3 gives it Hook "Gravity Pull": the first enemy it fights is pulled 40 lu in.
- **L7, Family Size:** "Its gravity pull drags the target and the enemy beside it." A new optional field on Hook (a
  second target within 30 lu of the first), designed with drop 3.
- **Sees:** two Hover Tanks slide into its line at once.
- **Why:** the name keeps the card's can joke, and the trick parts it from the Pikeman for good, whose own trick works
  on its pike against chargers. A pull of two pays against the heavy hulls it is for; T5 must show its counters (the
  Deckhand, the Crystal Guard, the Moonlings) still beat it when it drags two of them in.
- **Marks:** a crystal stud on its shoulder pad; the crest goes on the halberd, since its winged helm already has a
  crest ridge: crystal shards growing from the back spike; at L10 crystal chimes hang under the blade and swing through
  every chop.

---

## 4. What it touches

### 4.1 Sim (WP2)

- **Contracts** (types only, inert): `UnitDef.trick?: { nameKey, descKey, patch }`, where `patch` has the signature
  overlays' shape (attack patches by index, ability parameters), and `economy.trick: { level: 7, statBp: 500 }`. New
  optional fields join their own kind, one family at a time, each inert where content does not use it.
- **One curve helper.** Today three copies compute the level multiplier: `levelBp` in `src/sim/rules.ts`,
  `levelMultBp` in `src/ui/screens/model/cards.ts` and in `src/ai/view.ts`. They become one pure function in
  `src/content` (card, level → bp) that the sim, the card detail and the AI share, with a test that pins the plain
  curve, the stepped one and the powers' loadout multiplier. In the sim, the unit's own call sites (spawn, its heals and
  shields in `systems/abilities.ts`, its death blast) take the stepped value; turrets and powers keep the plain one.
- **Compile and spawn.** The content compiler builds a second rule set for each tricked card once (`UnitRules.trick`),
  so the per-tick code never branches on tricks. `spawnUnit` takes that set when the unit's level is at least
  `economy.trick.level`; squad members and riders follow their card; summons keep their summoner's level as today.
  Turrets, powers and forts keep the plain curve.
- **State and hashing.** A number trick adds no state: rules are not state, and a unit's `level` is already in it. A new
  field's state (the Riveter's shield-drop timer) is hashed only where present (the X0 pattern, A18.17.13). The B3
  order does not change; a new field runs where its kind runs.
- **Goldens, `SIM_VERSION`, replays.** The plumbing lands inert: goldens 01-19 stay byte-identical, and the version does
  not move. At each age's switch-on the live content and its hash change; the version takes a minor bump if no golden
  moves (the F3 policy), else a major one. A new golden plays every trick kind and new field on a fixture copy
  (`tests/fixtures/tricks.ts`), recorded after drop 2's switch-on so it never re-records for a drop's version string.
  Replays from before a switch-on read "Recorded on an older build" (D8).

### 4.2 Content (WP1)

- **A switch like the signatures'.** Each age's tricks live in `src/content/raw/tricks/<age>.ts`, applied by
  `contentFor({ tricks })` up to `LIVE_TRICK_AGES` (tools `--tricks`, dev `?tricks=1`), so the live hash, the counter
  matrix and the goldens stay until an age switches on.
- **Schema rules:** a patch keeps the card's attacks and ability kinds (numbers only, plus listed new fields of the
  same kind); no patch lowers a shown stat at L7 against L6; every troop of a switched age has a trick or an explicit
  `plain` entry with its reason; trick names are unique.
- `rarities.levelTrims` stays as it is. The marks are art (4.5), not content.

### 4.3 The AI (WP3)

- **Bots play tricks by their levels**: the ladder's arena level ±1, the War Path's region levels (bosses +1), the
  Daily's L7, the Warden's L9 Legendaries. Nothing is chosen, so no tier logic and no persona change.
- **The book and the estimates read the unit's rules at its level** (the trick set from L7), from content fields, never
  ids (A18.17.11): an L7 Elk's cry reaches 260 lu, an L7 Sabertooth threatens the back line.
- **The enemy's trick is public**: `Observation.units[].level` already exists, so a bot knows exactly what a player can
  see (A7.1).
- **The counter matrix stays at L1** (`tools/counterDuel.ts` duels at level 1), because a trick never changes who
  counters whom (rule 3). An L7 matrix with tricks is generated for the gates only (T5).
- **Hints only where a trick needs a decision.** Most tricks are passive. The AI's live regression is re-recorded at
  each switch-on, and the `strength` gate keeps the tier gaps (T7).

### 4.4 UI (WP9, WP11; Playwright at 844 × 390 and 1280 × 720)

- **Card detail.** Under the keyword line, one trick row: the keyword glyph with a small 7, the trick's name and its one
  line ("Lv 7 · Hello Bonk: its first swing at each new foe staggers too."). Below L7 it is dimmed and says "At Lv 7";
  a tap plays the trick in the Info preview (the showcase stages the signature beat with the trick's rules, for example
  the Bonker opening on a dummy with the heavy bonk). The preview troop wears its current marks. No new panel and no
  new primary: Upgrade stays the one gold button.
- **Before paying.** The first tap of the two-tap spend (ui rule 14) shows the result: at L3 → L4 and L9 → L10 it names
  the new mark ("Lv 4: white clay war stripes"); at L6 → L7 it shows "New: Hello Bonk" where the stat gains would be,
  with HP and damage shown as unchanged.
- **The moment** (after A6.6's hammer slam, count-up and stat bars):
  - *L4 and L10:* anticipation (the troop braces and looks up, 120 ms), action (the mark pops onto its spot at
    1.25 → 1.0 with an overshoot over 120 ms, shedding a few bits of its material), impact (the age's own sting: a bone
    rattle, a bronze ting, a herald's note, a drum flam, a works whistle, a radio blip, a hardlight chime, a crystal
    ring), follow-through (the cheer, `celebrate()`; the piece sways and settles), residue (the stage's ring trim sweeps
    to bronze or gold). About 1.2 s.
  - *L7:* the same beat with the crest, then the stage plays the trick once while its line stamps in below. At most 2 s
    (a medium event, rule 18), skippable on tap; Reduce motion shows a two-frame storyboard, as the victory moment does.
  - New rows in the ui-plan's motion catalogue (rule 16).
- **Battle.** No new control (A16.1). Scouted shows an enemy card's level and trick line once that card is scouted; one
  first-seen caption fires the first time an enemy trick plays in view ("Lv 7 troops know a trick. Scouted shows it."),
  on the A8 limits.
- **Home's island** shows the player's own troops in their marks; it already plays their battle sheets.
- **At an age's switch-on** a save holding a troop of that age at L7 or more gets one line ("Your Lv 7 Stone troops
  learned their tricks, in place of +5%.") with a jump to Army. Each such card's trick row carries a NEW dot, and the
  first time its card detail opens, its L7 moment plays once, so the change is a celebration, not a silent loss.
- Army tiles and the battle tray keep their one level badge (no new mark, T-U6).

### 4.5 Art pipeline, memory and frame time (WP4, WP5)

- **Spots.** `rig.mark_spot(name, joint, pos, radius, layer)` sits beside `rig.damage_spot` (art README, "Damage
  spots"), with the names `token`, `crest` and `motion` and a front or behind layer. The anchors-only pass writes each
  spot per frame (`[x, y, rotDeg, scalePct, visPct]`) into the age's bundle, in about 10-20 s a unit with no Cycles,
  and checks itself against the shipped frames as it does for damage spots. No unit sheet changes, so Home's kept troop
  strips stay valid.
- **The kit.** Per age, a small Blender set (three tiers, by body: soldier, beast, rider, machine, plane) rendered in
  the troops' own look (outline v4, the detail standard's lifts, the game camera and light), with team parts as a grey
  layer tinted at runtime, into one marks page per age (HD and 1x). Moving pieces are rendered as two or three segments
  and swung by a small spring at runtime. Blender-rendered rather than code-drawn, so the marks never open the seam of
  two art styles side by side (T-R4).
- **Runtime.** The atlas view already receives `UnitPose.levelTrim` (none, bronze, silver, gold) and maps it to the
  tier: 1-3 sprites per marked unit, placed from the spot table when the frame changes, behind or in front of the body,
  with the team tint and the spot's visibility. Skins use their unit's spots (same rig, poses and clips, as for damage
  marks); the procedural tier parents the pieces to its bones; the showcase and Home's island pass the real level; the
  stack over the head lifts by the crest's height.
- **Budgets.** Memory: a marks page is about 0.5 MB decoded in HD, so 1-2 MB in a war with two ages in view, plus about
  1 KB a unit of spots; 0 MB of the unit sheet plan. Frame time: item 40's estimate for the same kind of sprites, 3-6 µs
  a marked unit, so about +0.1-0.3 ms in the 80-unit stress battle at CPU 4x, inside the +1 ms gate together with the
  damage marks. Draw calls +1-2 (a page per age in view; High ≤ 80, Lite ≤ 40). No filters, masks, render textures or
  standing additive layers (the WebKit lesson). Lite keeps the marks; Reduce motion halves the sway.

### 4.6 Save data (WP7, WP8)

- **No shape change.** Card levels are already saved, and tricks and marks follow from them. At an age's switch-on,
  meta sets one notice flag for a save that holds a troop of that age at L7 or more (as the Sundial notice did, B8), and
  a seen flag per card clears its NEW dot. Exports import unchanged.
- **Honesty** (A1 pillar 4, A15.1): levels, copies and Amber stay as earned. An L7+ card trades 5% of its HP and damage
  for its trick, measured to be worth the same, and the notice and every later L6 → L7 preview say so.

### 4.7 Balance gates (WP12)

Measured with `sim-cli` and `--tricks <age>`, smoke at 400 matches on every run and release at 2,000, judged by the G1
rule of A18.17.14 (the estimate within the bound, its 95% CI within twice the bound).

- **T1, a trick's worth** (the "+5% share"): per card, in its one-age window, tier V Balanced, both sides at L7, the
  card in its A2.14 slot, paired seeds: the card with its trick at ×1.25 against the same card without it at ×1.30,
  every other card plain. Within ±3.
- **T2, all on:** the card's per-card row with every trick of its age on, against the same row with none. Within ±3
  (two tricks that feed each other show here).
- **T3, L10:** T1 at L10 (×1.40 plus the trick against ×1.45), for every Legendary and one card per family. Within ±3.
- **T4, the level edge:** an all-L7 army against an all-L6 army with tricks, beside L6 against L5, mirrored. The two
  edges within ±3 of each other.
- **T5, counters:** on an L7 matrix with tricks, every named counter at least 60 (G2), every card two answers (G3), and
  no new pair over G4's 0.92.
- **T6, unchanged rows:** G5 and G7 (the Final Bell, medians, first-mover 47-53%, the spam, mono and turtle rows, the
  Anti-heavy lane gate, the power and research rows) as on the same content without tricks; each held ball at most 2
  points above it; the War Path levels whose bots reach L7 within 10 points, or retuned through their own numbers.
- **T7, bots:** the `strength` tier gaps within noise of the plain content.
- **T8, rarity:** T1's mean per rarity within ±1.5 points of the others.
- **Economy:** nothing to re-run; `tools/economy.ts` never reads the stat curve.
- **Machine time:** T1 needs about 4,000 one-age matches a card at release size, 640,000 for 160 troops, and about a
  million with the other rows over the eight ages. That is about 18-25 machine-hours; drop 1's release run played
  276,000 matches in about an hour on five machines.

### 4.8 Strings (WP1; the copy guide)

- Per card `card.<id>.trick.name` and `card.<id>.trick.desc` (one line, "<Name>: <what changes>."); per age the mark
  names the upgrade preview uses (`marks.<age>.lv4`, `.lv7`, `.lv10`); UI keys for the trick row, the preview, the
  moment, the caption, the notice and the Scouted line.
- The glossary gains one term: **trick**, what a troop learns at L7. Never "skill", "perk" or "evolution" (Evolve is
  the age change).
- The copy lint learns the trick names (unique, no stock stems). Danish in v1.1 by a native speaker, who adapts the
  puns rather than translating them: "Souvlaki" survives, "Hello Bonk" needs a Danish joke of its own.

### 4.9 Tests

- **Content:** the schema rules of 4.2, every switched age complete, strings for every trick and mark.
- **Sim:** L6 and L7 stats equal for a tricked card, the plain curve unchanged, the powers' and forts' multiplier
  unchanged, the trick set chosen at spawn by level, unit tests per new field, goldens 01-19 byte-identical with tricks
  off, the trick golden.
- **AI:** the book reads the trick set; the live regression unchanged until a switch-on.
- **View and UI:** the gallery with `trim`, a contact sheet per age, Playwright at both sizes (card detail, preview, the
  three moments, Reduce motion, colour-vision captures), the memory spec (600 MB at DPR 2) and the stress battle.
- **C5 #30** becomes: "An upgrade spends copies and Amber, raises stats by +5% or at Lv 7 teaches the card's trick (the
  card detail preview matches), and grants Codex points."

### 4.10 DESIGN sections for the lead to amend

A3 (the sidegrade line), A5.1 (the curve), A6.6 (the steps and the moment), A6.8 and A16.7 (standard levels with
tricks), A11 (marks and the lifted bar stack), A14.1 (the mark ids), A18.17 (a trick axis per family, the eight rules),
B5 (marks in the manifest), B8 (the notice), B13 (the tests), B15 (the contract lines) and C5 #30.

---

## 5. Phasing

1. **Now: the Stone marks** (presentation only). The pipeline (spots, kit, runtime, the moment's look beats, Home's
   island with real levels), the Stone kit on its 20 troops, the contact sheet, REVIEW at both sizes and the owner's
   look. Nothing in the sim, content or gates changes, so neither signature drop can feel it, and it can ship with the
   next release. About 10-12 agent-days.
2. **After drop 1's switch-on: the trick plumbing and the Stone tricks.** Contracts, the shared curve, the spawn rule,
   the content switch, the tools, the AI's book and the UI's trick row, all inert, so live play and both drops' goldens
   stay. The Stone tricks are written on drop 1's final numbers and tuned in `w1.stone` while drop 2's T2 tunes
   Gunpowder and Industrial in their own windows. **Stone's tricks switch on after drop 2's switch-on**, so drop 2's
   tuning and its multi-age rows never see a trick; if drop 2 runs late, Stone may go first, before X2, with its lead's
   agreement. The owner's video comes before the switch. About 14-16 agent-days and a few machine-hours.
3. **Bronze and Medieval**, one age at a time, about 6-8 agent-days each (marks 2, tricks 4-6). The Legion's trick
   ships with the Legion.
4. **Gunpowder and Industrial**, after drop 2's switch-on, once their numbers are final.
5. **Modern, Future and Cosmic, with drop 3.** Drop 3's lead writes each card's signature and trick together and T3
   tunes both in one pass, which saves a second tuning round of about 3-5 days; their marks come with drop 3's art wave.

**Why Stone is the pilot.** Drop 1's numbers are final first. Stone is every player's first age and most of a new
player's lane time, so its L4 marks are the most seen. Its plain hide-and-bone silhouettes are the hardest test of a
crest at 1x: if an ivory crescent reads on a Bonker, a crest reads anywhere. Its 20 troops cover most trick shapes:
drop 1's Stagger, Momentum, Cover, Hardened, Shatter, Raider, War Cry and Pack, and the built Leap, Ricochet, Squad,
Summon, Daze, Heal, Aura, Call-in, Frenzy, Snag, Reach and Long range. And Stone's tricks cannot make a new player's
first weeks harder: an L7 enemy appears only from Arena 6.

---

## 6. Size and risks

Rough agent-days:

| Part | All eight ages | Stone pilot, with the one-off plumbing |
|---|---|---|
| Sim (contracts, curve, spawn rule, new fields, golden) | 6-9 | 3-4 |
| Content and strings | 5-7 | 1.5-2 |
| Trick design (160 troops, by the eight rules) | 5-7 | 1 |
| Tools and gates (T1-T8) | 3-4 | 2.5 |
| Tuning (plus 18-25 machine-hours) | 12-20 | 2-3 |
| AI | 3-4 | 2 |
| View (marks at runtime, the bar lift, the new fields' tells) | 5-7 | 3 |
| UI (trick row, preview, three moments, Scouted, notice) | 5-6 | 4 |
| Art (spots, eight kits, contact sheets) | 12-16 | 3-4 |
| Audio (eight age stings) | 1-1.5 | 0.5 |
| Review and the owner's video | 4-6 | 1 |
| **Total** | **about 60-90** | **about 24-28** |

Option A (marks only) is about 25 of these; drop 3's shared tuning takes about 3-5 off the total.

**Risks, and what answers each:**

1. *A trick worth more or less than a level, so tuning drags.* The trick's own numbers are the levers, smoke size comes
   first, and a card that cannot pass ships plain (it keeps its +5% at L7) and is reported.
2. *Clutter in an 80-unit fight on a phone.* One silhouette piece at L7, motion only at L10, no glow or particles, the
   lifted bar stack, and contact sheets at 1x before every release (G10's method).
3. *Sameness: one crest per age on many troops.* Second forms, per-card spots, Legendaries marked on their biggest
   feature. A rank sign repeats on purpose, like the team colour; the troops under it stay distinct (FACES, the
   signatures).
4. *Marks read as skins, damage or a status.* The rules of 2.5 and the review; no skin uses a mark piece.
5. *Players see L7+ stats fall by 5% at a switch-on.* The honest notice and the one-time L7 moment; T1 proves the trade;
   nothing earned is lost.
6. *Interference with the signatures' tuning.* Its own switch, the build after drop 1's switch-on, the switch-on after
   drop 2's, and drop 3 designing both together.
7. *Held balls.* Rule 5 and T6.
8. *A bot misplays a trick.* Most tricks are passive; the book reads the trick set; the `strength` gate and the War
   Path rows.
9. *Machine time on the owner's credit.* Smoke size first, release size once per age, batched with other gate runs.
10. *The method turns generic* ("one more target" everywhere, an AI tell of its own). Rule 4's different axes per
    family, the AI-tells pass in every age's review, and tricks named by method.

---

## 7. Decisions for the owner

1. **Should an upgrade also change how a troop fights?** I recommend yes: at Lv 7 every troop learns one trick of its
   own, in place of that level's +5%, and at Lv 4, 7 and 10 it wears new marks from its age. The other choice is the
   marks only: about a third of the work and no balance risk, but a Lv 10 troop would still fight exactly as at Lv 1.
2. **At which level does the trick come?** I recommend Lv 7. Players reach it on the cards they use most after three
   to five weeks; the Daily Challenge and the coming online ranked games play at Lv 7 and 8, so everyone fights with
   tricks there; and new players meet no enemy tricks in their first weeks. The other choices are Lv 5 (sooner, but
   busier for new players) or two tricks, at Lv 5 and Lv 10 (twice the work, and the Lv 10 trick would never show in
   the Daily or in ranked).
3. **When do we start?** I recommend the Stone marks now, because they only change the look and cannot disturb the
   signature tuning; then the Stone tricks once signatures drop 1 is live, switched on after drop 2; then one age at a
   time, with the tricks for Modern, Future and Cosmic built together with their signatures in drop 3. The other choice
   is to wait until all three signature drops are live.

---

## 8. Kort resumé til ejeren

Du sagde ja til opgraderinger, man kan se på tropperne. Jeg foreslår to ting, der hører sammen.

**1. Tropperne får mærker, der viser deres niveau.** På niveau 4, 7 og 10 får en trop et nyt mærke fra sin egen
tidsalder. Hver tidsalder hædrer sine krigere på sin egen måde. Stenalderen bærer en halvmåne af mammutelfenben i
håret. Bronzealderen får sejrherrens palmegren og bånd, som vinderne ved de olympiske lege. Middelalderen får et
hjelmtegn fra ridderturneringerne og et hjelmklæde, der vajer. Niveau 4 er et lille mærke, som man ser tæt på. Niveau 7
er et stort mærke, som kan ses i kampen, også på en lille telefon. Niveau 10 bevæger sig, når tropperne går og
kæmper. Mærkerne lægges oven på de figurer, vi har. Så bruger de næsten ingen hukommelse, og en iPhone kan sagtens
klare dem.

**2. På niveau 7 lærer hver trop et trick.** Tricket gør det, kortet allerede er godt til, lidt bedre, og man kan se
det i kampen. Bonkerens første slag mod en ny fjende får altid fjenden til at vakle. Sabeltigeren kan springe hen over
hele fronten og ned på bueskytterne. Feltlægen fra krudtalderen behandler den mest sårede først, sådan som den franske
hærlæge Larrey fandt på omkring år 1800. Tricket erstatter de 5 procent, som niveau 7 giver i dag. Et kort på niveau 7
har altså samme liv og skade som på niveau 6, men det har lært sit trick. Vi måler hvert trick i tusindvis af kampe, så
det hverken er stærkere eller svagere end de 5 procent. Et kort på niveau 10 bliver ikke stærkere end i dag, og sjældne
kort får ikke mere end almindelige. Der kommer ingen ny valuta, og opgraderinger koster det samme som før.

**Sådan bygger vi det.** Først mærkerne på Stenalderen. De ændrer kun udseendet, så de forstyrrer ikke signaturerne, som
vi finjusterer lige nu. Derefter tricksene på Stenalderen, når første del af signaturerne er live. Så de andre
tidsaldre én ad gangen. For Moderne, Fremtid og Kosmos laver vi tricks og signaturer på samme tid.

**Hvad det koster.** Mærkerne på alle otte tidsaldre er cirka 25 agent-dage. Det hele er cirka 60 til 90 agent-dage.
Stenalderen med alt det grundlæggende er cirka 25 dage, og mærkerne alene på Stenalderen er cirka 10 til 12 dage.

**Tre spørgsmål til dig** (mit forslag først):

1. Skal en opgradering også ændre, hvordan tropperne kæmper? Jeg anbefaler ja: et trick på niveau 7 og mærker på niveau
   4, 7 og 10. Det andet valg er kun mærker.
2. På hvilket niveau skal tricket komme? Jeg anbefaler niveau 7. Det andet valg er niveau 5, eller to tricks på niveau
   5 og 10.
3. Hvornår starter vi? Jeg anbefaler mærkerne på Stenalderen nu og tricksene, når første del af signaturerne er live.
   Det andet valg er at vente, til alle tre dele af signaturerne er live.
