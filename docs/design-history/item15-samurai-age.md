# The Samurai Age (`shogun`): roster, signatures, region and General (design pass)

Date: 2026-12-24. Design pass (no code) for phase 3 of queue item 15 ([item15-merge-future-cosmic.md](item15-merge-future-cosmic.md),
sections 4.2 A and 6.5), after the owner's decision the same day ("Må jeg bruge anbefalingerne for Fremtiden og den
nye tidsalder? Ja"): the Cosmic Age folds into the Future Age, the freed slot goes to the Samurai Age between Medieval
and Gunpowder, and the Long War holds all eight ages. This is the age's own design: its roster with signatures, its
War Path region and its General, ready for the lead to write into DESIGN. Nothing here is built. The tree
`wt-design-samurai` was read only; no tests, builds or headless matches were run, so every stat is a starting value
for the gates in 4.10, and every "to measure" is a gate reading. It merges three independent drafts: the play-first
draft is the base (both judges ranked it first: 38 and 37 points, 75 in all, against 73 for the art-first draft and 66
for the identity-first draft), with the grafts both judges listed, every fatal flaw and rejected idea removed, and the
remaining contradictions resolved in section 11.

Inputs: item 15 (sections 0, 3.2, 3.4, 4, 5, 6.5-6.8); DESIGN A2.7, A5.7, A11, A12, A17.15, A18.7, A18.8, A18.9,
A18.17 (with A18.17.17); `docs/signatures/PLAN.md` and `PLAN-2.md` (the lead's rulings); `docs/design-history/
a18-proposal.md` and `docs/decisions.md` (every "samurai" and "shogun" line); `docs/copy-guide.md`;
`docs/research/ai-tells.md` (Part 8); `docs/art-round/scene-logic-audit.md`; the content in `src/content/raw/{medieval,
gunpowder,stone,bronze,industrial,powers,economy,fortKit,warPath,scenes,baseSkins}.ts`, `src/content/{rosterShape,ages,
generals,names,skins,trophyRoad,dailyModifiers,types}.ts`, `src/content/raw/signatures/{drop1,drop2}.ts`,
`src/content/schema.ts` (the family, squad and trap checks), `src/core/forts.ts`, `src/sim/rules.ts` (the Vanguard),
`src/sim/systems/combat.ts` (A9a's first-swing de-phase) and `src/i18n/{content,ui}.en.json`.

---

## 0. Summary

1. **Placement.** Index 3, between Medieval (P 1.35) and Gunpowder (P 1.82): P **1.57** (`pBp` 15,700), base HP
   **12,560**. Both steps are half steps (×1.163 and ×1.159), so every step from Stone to Modern is a half step and the
   Future is the one big leap. The Short War is untouched; the Medium War becomes Stone to Gunpowder (Industrial
   leaves it, the Daily and Conquest follow); the Long War and No clock hold all eight ages on today's clocks.
2. **The one idea: ready beats strong.** Whatever is ready strikes first: a sheathed sword, a levelled pike, a horse
   at full gallop. The age is won by making the other side spend its first strike. It runs from the first cut to the
   first volley, and its War Path ends at the harbour where the guns arrive. The cut is a stylised sword opener; the
   period's deciding weapons were the pike, the bow and the gun, and the film quick-draw duel is named and kept out (2,
   10.1).
3. **One new family, the First Cut** (sim kind `draw`), on one card, the starter Foot Samurai. Ready, it cuts the
   first troop that steps into reach 100-250 ms after its swing starts, ahead of any melee swing begun on the same
   tick, for double, and spoils that troop's swing. It cuts only to open a fight and sheathes again only after the
   fight (6 s, then 0.4 s once no enemy is within 60 lu). A melee hit that lands first spends the cut, so long pikes
   beat it. `AbilityDef` `draw { readyMs, sheatheMs, multBp,
   drawMs, clearLu }`.
4. **Every other signature reuses drop 1 and drop 2.** 20 troops, 20 distinct families: First Cut, Spotting, Momentum,
   Cover, Raider, Reach, Lob, Shatter, Pierce, Snag, Heal, War Cry, Summon, Long range, Siege range, Tunnel, Burn,
   Focus, Overrun and Rampage. The age needs neither Fuse nor Dive, so it does not wait on drop 3's kinds, only on its
   contract pass.
5. **The roster fills the shape every age has**, split like Medieval's: Commons 4 Infantry, 2 Ranged, 2 Heavy; Rares 2
   Anti-heavy, 3 Support, 1 Long range; 4 Epics; 2 Legendaries; 6 turrets (3 / 2 / 1), 8 powers (4 Home, 4 Field), 6
   forts (walls 2, tower 1, camp 1, traps 2).
6. **Starters:** Foot Samurai, Whistle Archer, Stirrup Spear and the Teppō Gunner (the starter Anti-heavy, a matchlock
   whose ball goes through armor into the troop behind); Arrow Slit and Stone Drop; Powder Pots (Home) and Tall Grass
   (Field, three ready samurai rise from the grass behind the enemy front); the Earthen Wall.
7. **No air unit.** The war kite flies above its own ground crew on a line; it is ground artillery, and the Gunpowder
   balloon stays the game's first flyer (A2.5). The age's summoner, the provisions officer (Rice Steward), sends rice
   porters forward, and they are the bait its own lesson asks for.
8. **The look:** black lacquer, cedar, plaster white and plum, gold only as small accents; the team colour on the armor
   lacing and the back banner, with the A11 ground-ring shape (a circle for you, a diamond for the enemy) as the crest on
   every banner, which is how these armies told friend from foe. No hand shields. The base is the **Tenshu**, a keep on a
   curved stone plinth whose timber tiers break away and leave the plinth standing. Scenes: The Stone Haulers
   (classic), Cedar Pass and The Water Siege.
9. **The General: Lady Angler** (owner question 1), a castle lady who gives ground to lure your Heavies onto her pikes
   and guns, rises from the grass behind your shooters and pushes right after you evolve. VS line: "After you."
   ("Lady Kaede", the name D4 approved, is the villain of Kurosawa's *Ran*.) She has a War Plan for all eight ages.
10. **Sound:** the Ageborn theme "Dawn March" on bamboo flute over taiko, shaped by jo-ha-kyū (slow, building, sudden),
    with the Noh flute's piercing high cry at phrase ends and the conch for the evolve; the drums are signals, not a
    wall, and no rest is timed to a cut.
11. **Respect is a checklist:** a cliché ledger and a respect sheet (6.10) that a reviewer ticks, a pilot gate on three
    models and the base before the other 17 troops are made, and a culture read by a person before release (owner
    question 2).
12. **Effort:** about 51-69 agent-days (item 15's 48-65 plus about 1 for a new scene kit, 1-2 for the per-age tables
    that gain a Samurai row and 0.5 for strings), about half of it art. It is built behind its own switch after
    signatures drop 3's switch-on and ships with the eight-age Long War and with every signature from its first day.
    `AgeId` gains `shogun` only in the switch-on commit (4.9).

---

## 1. Placement and power

### 1.1 Where the age sits

| | Medieval | **Samurai** | Gunpowder |
|---|---|---|---|
| `AgeDef.index` (after the merge) | 2 | **3** | 4 (was 3) |
| P (`pBp`) | 1.35 (13,500) | **1.57 (15,700)** = √(1.35 × 1.82) | 1.82 (18,200) |
| Base max HP (8,000 × P) | 10,800 | **12,560** | 14,560 |
| Step from the age before | ×1.164 (from Bronze 1.16) | **×1.163** | **×1.159** (was ×1.348) |
| Fallback `xpToNext` (A17.8; no window uses it) | 900 | **800** | 700 |

`ageScale.shogun = { id: 'shogun', index: 3, pBp: 15700, baseHp: 12560, xpToNext: 800 }`. The chain after the merge
and this age reads Stone 1.00, Bronze 1.16, Medieval 1.35, Samurai 1.57, Gunpowder 1.82, Industrial 2.12, Modern 2.46,
Future 3.32. A18.8.1's P 1.49 assumed the Renaissance beside it; that row becomes 1.57. Gunpowder to Future shift one
index up; saves store ids, so the shift needs no migration, and a sim test proves the index rules (underdog bounty,
older turrets, Modernise) on a window with the inserted age (A18.8.3). A unit now beats its previous-age self one on
one with about a quarter of its HP left (1 − 1/1.163² ≈ 0.26), both into this age and out of it, where Medieval to
Gunpowder was a ×1.35 cliff.

### 1.2 How the numbers step (A5.1 templates, the neighbours' real rows)

Costs, train times, pop, intervals, ranges and speeds are flat across ages (A5.1); P scales HP, damage, heals,
shields, levies, called strikes, trap and power damage. The Samurai template is the Stone row × 1.57 (the geometric
mean of the neighbours), and each card pays for its keyword in stats (A16.17, A18.17.1's stat budget).

| Template | Medieval (P 1.35) | **Samurai (P 1.57)** | Gunpowder (P 1.82) |
|---|---|---|---|
| Infantry Common: HP / hit per 1.0 s | Footman 216 / 27 | **251 / 31** (Foot Samurai 240 / 27, paying for the First Cut) | Corsair 291 / 36 |
| Ranged Common: HP / damage | Longbowman 128 / 24 per 1.4 s, range 230 | **149 / about 20 per s** (Whistle Archer 30 per 1.6 s, range 235) | Fusilier 173 / 47 per 2.0 s, range 240 |
| Heavy Common: HP / hit per 1.5 s | Destrier Knight 756 / 54 (52 in drop 1, run-up 160) | **879 / 63** (Stirrup Spear 880 / 62, run-up 140) | Cuirassier 1,019 / 74 (run-up 120) |
| Melee Anti-heavy Rare: HP / hit per 1.2 s | Pikeman 297 / 35, range 70 | **345 / 41** (Naginata Guard 340 / 38 and a slow) | (none: the Grenadier lobs, 253 / 55 per 1.8 s) |
| Ranged Anti-heavy Rare | (none) | **Teppō Gunner 180 HP, 40 per 2.6 s, pierce 2, ×3 to armored, hits air** (the Wall Gunner scaled to P 1.57 would be 181 HP and 34.5 per 2.0 s, ground only: the Teppō pays about 11% of its damage per second for pierce and air) | Wall Gunner 210 HP, 40 per 2.0 s, ×3, Aimed Shot, ground only |
| Support Rare: HP / heal | Friar 175 / 40 HP/s | **204 / 47 HP/s** (Wound Doctor 205 / 47) | Field Surgeon 237 / 55 HP/s |
| Long range Rare | Yeoman Archer 124 HP, 62 per 2.7 s, range 430 | **Far Shot 160 HP, 72 per 2.8 s, range 435** | Coehorn Crew 210 HP, 80 per 3.0 s, range 440 |
| Siege-range Epic | Mangonel 450 HP, 82 r50 per 5.0 s, range 580 | **Province Breaker 480 HP, 96 r50 per 5.0 s, range 590** | Bronze Cannon 500 HP, 110 r50 per 5.0 s, range 600 |
| Single-target starter turret (150) | Crossbow Nest 40 per 1.5 s, range 380 | **Arrow Slit 46 per 1.5 s, range 370** | Swivel Gun 22 per 0.6 s, range 340 |
| Gate-zone starter turret (175) | Pitch Cauldron 14 per 0.5 s, r130, four targets | **Stone Drop 60 per 2.0 s, r130, two targets, each stunned 0.3 s** (its own shape, not the cauldron scaled) | (Grapeshot Gun 50 per 2.0 s, four targets) |
| Arc turret (Rare, 250) | Trebuchet 110 r50 per 4.5 s | **Bomb Sling 128 r50 per 4.5 s** | Sea Mortar 149 r50 per 4.5 s |
| Home bombard starter (125) | Arrow Storm 40 × 55 r20, cap 3 | **Powder Pots 16 × 95 r35, cap 3** | (Broadside 10 × 135 r45, Road) |
| Lane volley (War Path L3) | Longbow Volley 64 | **First Arrows 72** | Rocket Volley 80 |
| Home sweep (War Path L9) | Boiling Oil 200, cap 2 | **Pikes Down 233, cap 2** | (Volley Fire 240, cap 4, the starter) |
| Prices | troops 50 / 75 / 100 / 110 / 150 / 200 / 350; turrets 150 / 175 / 250; forts 125 / 175 / 150 / 150 / 100 | **the same** | the same |

### 1.3 Formats and age windows

| Format | Today (after the merge) | With the Samurai Age |
|---|---|---|
| Short War (3 ages) | Stone, Bronze, Medieval | **unchanged**: match 2, the Home default and new players' first wars never meet the age |
| Medium War (5): Home's Medium, Quick Battle, the Daily, Conquest | Stone to Industrial | **Stone, Bronze, Medieval, Samurai, Gunpowder** (Industrial leaves); `WINDOW_XP` 620, 1,300, 1,580, 1,800 unchanged, so A18.3.4's evolve times hold: the Samurai Age arrives about 4:35 in and Gunpowder about 6:25-6:45 (to measure) |
| Long War and No clock (Last Base Standing) | 7 ages, Stone to Future | **all 8**, Stone to Future; clocks unchanged (Overdrive 12:00, Siege 14:30, Final Bell 17:30); own thresholds 620, 1,200, 1,350, 1,500, 1,600, 1,650, 1,700 (item 15 4.1): the Samurai Age arrives about 4:10-4:30 and the Future about 10:45-11:00 (to measure): the window costs 9,620 XP against the seven-age window's 9,150, whose last age arrives about 10:20, and at today's late XP rate the 470 more take about 25-35 s; each middle age lasts about 90 s, above A18.3.1's 75 s floor. If the target is 10:20, the lever is the last thresholds (trimmed toward 9,150 in all) |
| Training (match 1) | Stone, Medieval, Gunpowder, Modern, Future | unchanged: it skips ages by design |
| Skirmish start eras | one per age | gain `shogun` |

- **Content changes.** `WINDOW_CLOCKS[8]` takes today's seven-age row (`kind: 'full'`) and length 7 leaves the table;
  the eight-age window gets its own list `WINDOW_XP_8` (the shorter windows keep `WINDOW_XP`'s first entries), `last`
  included; `format.full.desc` and `format.last.desc` read "8 ages" from the data. The evolve's music key changes keep
  their total over seven evolves (A13; the audio pass sets the steps).
- **Re-measured against the new arrival times:** the quest "reach your format's final age before 3:00 / 6:45 /
  11:30", Conquest's third-star time (345 s today), the Evolver and Speedrunner titles and the Lightspeed feat.
- **War Path windows** (A18.7.2's sawtooth, region 4): L1 and L6 play `w1.shogun`; L2-L4 and L7-L9 `w2.medieval`
  (Medieval and Samurai); the Lieutenant `short.bronze` (Bronze to Samurai); the boss `w4.stone` (Stone to Samurai).
  Next door, the Gunpowder region's two-age windows become `w2.shogun` (Samurai and Gunpowder), its Lieutenant
  `short.medieval` and its boss `w4.bronze`; its ids, stars and crowns stay, and the War Path tool re-reads its bands.
- **Arenas and capsules** (item 15 5.6-5.7): Arena 1 drops Stone, Bronze, Medieval and the Samurai Age; the starter kit
  drops wherever the age drops; the other cards follow `NEW_CARD_ARENA` (Commons from Arena 2, Rares 3, Epics 4,
  Legendaries 5); Arena 2's gate adds a Gunpowder Age Unlock. The capsule pool grows by 26 cards (20 troops, 6 turrets)
  on today's 208 (12.5%), so the economy sim re-checks the time to max a card (A17.13).

---

## 2. The one idea: ready beats strong

**In the Samurai Age whatever is ready strikes first: a sword with a thumb on its guard, a levelled pike, a horse at
full gallop. So the side that wins is the one that makes the other spend its first strike.** A player feels it in the
first fight: their Stirrup Spear charges into two samurai, a white crescent, and its charge swing breaks off before it
lands. The next time they send two cheap pikemen first, and the charge lands.

**Why this idea and no other.** It is something Ageborn's lane can show that no other age does: an exchange decided
before it starts. It is grounded in the period, said honestly. The Sengoku battle had an order. It opened with an
exchange of arrows (ya-awase), in the older custom with a whistling arrow shot to start the fight; the period's ready
weapons, the ones that decided fights, were the levelled pike (the long ashigaru pike reaches a swordsman before he
reaches it), the bow and, from 1543, when matchlocks reached Tanegashima, the gun; the ambush lay in the tall grass.
The sword was the samurai's sidearm, worn edge-up in the sash so it could be drawn and used in one motion; drawing and
cutting as a school of its own (iai) came only at the very end of the period, as a civilian art. So the First Cut is a
stylised sword opener grounded in that edge-up wear, not a claim that duels decided battles; the lesson around it is
the period's own: reach and readiness. The quick-draw duel is a film trope, and 10.1 rule 1 names it and says what is
ours. Medieval teaches shields and charges, Gunpowder lines and
artillery. Every counter in the age has a reason in the idea: bait spends the first strike, reach keeps out of it,
stuns and shots spoil it, and the age's own chargers need bait to land.

**The arc of the age.** From the first cut to the first volley. The War Path region starts on a paddy road and ends at
a harbour where a foreign carrack lies at anchor with guns on deck (6.12), and the road runs on to Gunpowder's star-fort
coast.

**What follows from it.**

- **Look:** stillness before a snap. Troops hold a pose that means "ready" (the hand at the hilt, the pike set, the bow
  raised) and move short and sharp when it breaks, with a long follow-through. Large flat areas (lacquer, plaster,
  still paddy water) against a few precise lines (the blade, the pike, the bowstring, the kite line). Ready and spent
  read from one cue: a ready samurai shows no blade; a spent one shows a bright steel line.
- **Copy:** short and poised, a little dry, the joke in a concrete period detail. The keyword is "First Cut".
- **Sound:** the cut is one bright steel ring inside the battle's noise. The music's rests are musical (8), never timed
  to a cut, so the audio never stages the film standoff (stillness, one cut, a delayed fall).
- **Places:** places of waiting and of the moment it breaks: a castle above its paddies, a toll barrier on a mountain
  road, a siege that waits for the water to rise.
- **Counterplay is the idea turned round:** bait the cut with something cheap, then hit; or never come close (bows,
  matchlocks, fire pots from above, the great gun).

**The fantastical touches**, each grounded in the period's own stories or craft:

- **The war kite** (an Epic troop): later Edo stage tales and retellings set in the samurai's past imagine
  man-lifting kites. In the kabuki play *Keisei Kogane no Shachihoko* (1782) the thief Kakinoki Kinsuke rides a great
  kite to the golden roof fish of Nagoya Castle (fish made in 1612), and an Edo-era retelling has Minamoto no Tametomo
  send his son to safety on one. Neither is a Sengoku source; Ageborn's kite is the war use those later stories imply,
  made to work: a crew winches the kite from a cart, and a lookout in its frame lobs fire pots.
- **The awake roof fish** (on Fish on the Ridge, a Legendary base skin only): the gilded shachi on a keep's ridge were
  believed to call water against fire. On this skin they flick their tails and breathe a fine mist when the base is
  hit. Cosmetic only.

**What the age is not**: the tourist set, the mystic Orient and other games' samurai. The ledger in 6.10 names each
refused item with its reason (no ninja, geisha, shrines, Fuji, blossoms on everything, kanji, real crests or famous
helmets, oni, bushido talk, gongs, head-taking or ritual suicide).

---

## 3. The roster

Ids are the content keys; display names are drafts for the copy pass (A18.17.7: the id rules). `foot_samurai` sorts
first among the age's Common Infantry, so the Vanguard (A2.4, `sim/rules.ts`: the first Common Infantry by id, or the
table's first non-raider) is two ready Foot Samurai: the First Cut is the first thing every player sees at the evolve.
Every number is a starting value; G1 sets the final ones.

### 3.1 Troops (20)

| # | Card (id) | Rarity, class | Cost, train, pop | HP | Attack | Range | Speed, size | Signature | What it does |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Foot Samurai** (`foot_samurai`), **starter** | C Infantry | 50, 1.5 s, 2 | 240 | 27 slash per 1.0 s, Blunt | 18 | 70, small | **First Cut** (new) | Ready, it cuts the first troop that steps into reach for double and spoils its swing; sheathes again 6 s later, once no enemy is near |
| 2 | **Whistle Archer** (`whistle_archer`), **starter** | C Ranged | 75, 2.0 s, 3 | 149 | 30 pierce per 1.6 s; hits mark +10% damage taken for 2 s | 235, G+A | 65, small | **Spotting** | Its whistling arrows mark the target; your Far Shot, War Kite and Province Breaker reach a marked foe from 100 lu further |
| 3 | **Stirrup Spear** (`stirrup_spear`), **starter** | C Heavy | 150, 4.0 s, 6 | 880 | 62 pierce per 1.5 s (a spear) | 18 | 60, large | **Momentum** | After a 140 lu run on Charge it charges: +50% pace, ×2 and knockback 30 on its next hit |
| 4 | **Bamboo Bearer** (`taketaba_bearer`) | C Infantry | 50, 1.5 s, 2 | 265 | 22 pierce per 1.0 s, Blunt | 18 | 60, small | **Cover** (bamboo) | Carries a man-high bundle of green bamboo (taketaba) and plants it on its prop under fire: it and the troops just behind take 25% less from bullets and arrows |
| 5 | **Horo Rider** (`horo_rider`) | C Infantry | 50, 1.5 s, 2 | 230 | 30 slash per 1.0 s, 60 to bases | 16 | 105, medium | **Raider** | A messenger in a horo cape rides past shooters and supports for the base; any melee troop, fort or the base stops it |
| 6 | **Pike Pair** (`pike_pair`) | C Infantry, squad ×2 | 50 (25 each), 1.5 s, 2 (1 each) | 140 each | 17 pierce per 1.2 s each, Blunt | **70** | 70, small | **Reach** | Two pikemen: their long pikes hit a swordsman before it reaches them; behind a Bamboo Bearer they form a Phalanx |
| 7 | **Pot Lobber** (`pot_lobber`) | C Ranged | 75, 2.0 s, 3 | 150 | 34 blast, splash r35, per 2.2 s, an arc | 170, ground | 65, small | **Lob** | Throws clay powder pots (hōroku) over the front into clumps; arcs pass every shield |
| 8 | **Gate Mallet** (`gate_mallet`) | C Heavy | 150, 4.0 s, 6 | 840 | 58 blunt per 1.6 s | 20 | 55, large | **Shatter** | An oak siege mallet: its blows strip shields and ignore Cover and armor cuts |
| 9 | **Teppō Gunner** (`teppo_gunner`), **starter** | R Anti-heavy | 100, 2.5 s, 4 | 180 | 40 bullet per 2.6 s (windup 50%), **pierce 2 within 60 lu**, ranged Anti-heavy mods (armored and mech ×3, Legendary ×2, light ×0.5); Brace; armored first | 230, G+A | 65, medium | **Pierce** | A matchlock fired from the cheek: one heavy ball goes through armor into the troop behind |
| 10 | **Naginata Guard** (`naginata_guard`) | R Anti-heavy | 100, 2.5 s, 4 | 340 | 38 slash per 1.2 s, melee Anti-heavy mods, slow 30% for 2 s on hit; Brace; armored first | 30 | 70, medium | **Snag** | A castle defender's sweep at the legs: the target slows and cannot charge |
| 11 | **Wound Doctor** (`wound_doctor`) | R Support | 110, 3.0 s, 4 | 205 | 13 pierce per 1.2 s (a half-bow) | 150, G+A | 65, small | **Heal** | Heals the two most hurt allies within 160 lu, 47 HP/s between them; stays behind the front |
| 12 | **Conch Signaller** (`conch_signaller`) | R Support | 110, 3.0 s, 4 | 205 | 13 blunt per 1.2 s (the conch's blast) | 150, G+A | 65, small | **War Cry** | Every 11 s the conch sounds the advance: up to 8 allies within 190 lu +20% pace and +15% damage for 4 s |
| 13 | **Rice Steward** (`rice_steward`) | R Support | 110, 3.0 s, 4 | 210 | 13 blunt per 1.2 s (a short rod) | 40, ground | 65, small | **Summon** | The provisions officer sends a Rice Porter forward every 8 s (first at 2 s, at most two): a porter with a straw rice bale on his back, a body that takes a first cut or an aimed shot |
| 14 | **Far Shot** (`far_shot`) | R Ranged, Long range | 75, 2.0 s, 3 | 160 | 72 pierce, splash r35, per 2.8 s, an arc; 36 to bases | 435, min 90, ground | 60, small | **Long range** | A kneeling samurai with a bow taller than he is, shooting high arcs from far behind (tōya, the period's long-distance shooting) |
| 15 | **Province Breaker** (`province_breaker`) | E artillery | 200, 4.0 s, 8 | 480 | 96 blast, splash r50, per 5.0 s, an arc; 24 to bases | 590, min 150, ground | 45, large | **Siege range** | A breech-loading gun on a timber trestle, its crew swapping powder chambers, fired from very far back |
| 16 | **Wall Miners** (`wall_miners`) | E siege | 200, 4.0 s, 8 | 440 | 10 per 2.0 s to troops, 185 to the base | 12 | 80, medium | **Tunnel** | Mountain miners: on Charge they dig in, travel under the lane and surface 40 lu before the enemy gate after a 1.5 s warning |
| 17 | **War Kite** (`war_kite`) | E artillery | 200, 4.0 s, 8 | 420 | 40 blast, splash r40, per 2.0 s, an arc from the kite; Burn 15% per s for 3 s; 20 to bases | 210, min 60, ground | 50, large | **Burn** | Two men winch a great kite from a cart; the lookout in its frame lobs fire pots behind shields; burning troops heal half |
| 18 | **Lineage Reciter** (`lineage_reciter`) | E skirmisher | 200, 4.0 s, 8 | 760 | 44 slash per 0.9 s, Focus (+30% a hit, up to ×2.5, reset 2 s); armored first | 18 | 75, medium | **Focus** | Goes for armored foes first, declares his name and lineage at the one he picks and keeps cutting that one |
| 19 | **Castle Lord** (`castle_lord`) | L heavy | 350, 7.0 s, 14 | 1,700 | 95 pierce per 1.5 s, single target | 22 | 55, huge | **Overrun** | A lord on a big horse, a head taller than the Stirrup Spear's, his signal baton raised: small and medium troops without Brace do not stop him; each he passes takes half his blow and loses its swing |
| 20 | **Banner Taker** (`banner_taker`) | L heavy | 350, 7.0 s, 14 | 1,550 | 78 slash per 1.8 s, cleave 2 (reach 35) | 24 | 45, huge | **Rampage** | A lord in heavy armor with a long-handled blade, a heavy's height under a tall pole: each kill hangs the fallen troop's banner on his pole: +10% damage and one more target, twice (2 → 4) |

**Tags.** Foot Samurai, Bamboo Bearer, Horo Rider, Pike Pair: `light bio melee ground`. Whistle Archer, Pot Lobber,
Far Shot, Teppō Gunner: `light bio ranged ground`; Wound Doctor and Conch Signaller add `support`; Rice Steward
`light bio support melee ground`. Naginata Guard, Wall Miners: `light bio melee ground`. Stirrup Spear, Gate Mallet, Lineage
Reciter: `armored bio melee ground`. Province Breaker `light mech ranged ground`; War Kite `light bio ranged ground` (a
crew on a cart). The Legendaries `armored bio melee legendary ground`. The three supports have `followSupport` (behind
60, solo 200). The Wall Miners are `siegeOnly`, as Tunnel requires.

**Hidden units.**

| Unit (id) | Of | Numbers |
|---|---|---|
| **Rice Porter** (`rice_porter`) | the Rice Steward's summon (X0 M3) | `light bio melee ground`, small; HP 120; 12 blunt per 1.0 s (a jab of his carrying pole), range 24, ground; speed 70; cost 0, no pop, no bounty, always marches; `aiValue` 18; a porter with a straw rice bale (tawara) on his back, knee-high and lying across it: the villages had to supply the army's porters, and a cut into the bale is the age's one visual joke on the cut |
| **Levy Recruit** (`ashigaru_levy`) | the Barracks Row camp's levy | built by `core/forts.ts` from the Foot Samurai at the camp levy's 35% HP and damage (84 HP, 9 per 1.0 s), no abilities (`levyUnit` builds every levy with `abilities: []`, so it never cuts; `plainLevy` drops a signature as for every levy); its own look, a recruit in a conical hat with a plain short sword, the weapon its stats come from |

### 3.2 Turrets (6)

| Turret (id) | Rarity, cost | Attack | Neighbours | Grounding |
|---|---|---|---|---|
| **Arrow Slit** (`arrow_slit`), starter | C, 150 | 46 pierce per 1.5 s, single target, range 370, ground and air | Crossbow Nest 40 per 1.5 s, range 380; Swivel Gun 22 per 0.6 s | archers behind the keep's loopholes (sama) |
| **Stone Drop** (`stone_drop`), starter | C, 175 | gate zone r130: one heavy stone every 2.0 s, 60 blunt to the frontmost gate attacker and at most one more within the zone (two targets), each stunned 0.3 s (`onHit` stun), ground only | Pitch Cauldron 14 per 0.5 s to four (a steady pour on a crowd); this is a few heavy blows on the leaders, so it reads as a falling stone, not the cauldron scaled by P (G4 re-runs it against the Pitch Cauldron in `w2.medieval`) | the ishi-otoshi, the openings in a wall's overhang for dropping stones |
| **Gun Loophole** (`gun_loophole`) | C, 175 | 50 bullet per 2.5 s, **pierce 2 within 60 lu**, at the nearest armored ground enemy first (else the front), range 330, ground only | Carronade 66 per 2.5 s, single target; Springald 48 per 2.0 s, pierce 3 within 150 | the square gun ports (teppō-zama) of late Sengoku walls; the ball goes on through |
| **Bomb Sling** (`bomb_sling`) | R, 250 | 128 blast, splash r50, per 4.5 s, a high arc, range 480, min 150, ground only | Trebuchet 110; Sea Mortar 149 | a rope sling that throws clay hōroku over the wall |
| **Long Gallery** (`long_gallery`) | R, 250 | 40 pierce per 2.5 s to the five ground enemies nearest your gate within 320 lu (`line { fromGate: 320 }`), ground only | Grapple Crane (drag 100) in Medieval's slot; Stone's Log Roller (45 per 4.0 s, six within 300) | the tamon-yagura, a long roofed gallery along the wall whose archers shoot down the wall's face |
| **Fence Volley** (`fence_volley`) | E, 250 | 66 bullet per 3.0 s to the frontmost enemy and up to two within 80 lu behind it, each stunned 0.4 s; range 360, ground and air | Honk Ballista 70, chain 3 and a slow; Chainshot Cannon 75, pierce 4 | massed matchlocks behind a horse fence firing as one, three ranks of enemies deep |

### 3.3 Powers (8)

The A5.7 template as Medieval fills it: Home holds a starter bombard, a War Path control (L5), a War Path sweep (L9)
and a side-node stun (s1); Field holds a starter, a Trophy Road rally, a War Path lane volley (L3) and a War Path Epic
(L7). Rarities 2 Common, 3 Rare, 3 Epic, as both neighbours. Per-unit numbers against the age's template Infantry (251)
and Heavy (879), A2.9.6.

| Power (id) | Slot, family, rarity, source | Cost, reload | Effect | Neighbours | Grounding |
|---|---|---|---|---|---|
| **Powder Pots** (`powder_pots`) | Home, bombard, C, **starter** | 125, 40 s | 16 clay pots over 2.5 s across 450 lu (even, ±20 lu), 95 each, splash r35, ground only, cap 3; per unit about 228: 91% of the Infantry, 26% of the Heavy | Arrow Storm 40 × 55 r20, cap 3; Broadside 10 × 135 r45 | the hōroku of the sea captains of the Inland Sea (Kizugawaguchi, 1576) |
| **Flooded Paddies** (`flooded_paddies`) | Home, snare, R, War Path L5 | 75, 30 s | a 300 lu zone floods for 8 s (16 pulses), ground only: 6 a pulse and snare 40% for 1.0 s; cap 6; 96 in all (38% of the Infantry) | Caltrops 5 a pulse, snare 35%; Boarding Nets (a pull) | castles flooded the deep paddies around them as wet moats |
| **Pikes Down** (`pikes_down`) | Home, sweep, E, War Path L9 | 125, 40 s | a hidden line of pikes rises and beats down across a 250 lu zone over 1.0 s: 233 once, ground only, cap 2 (93% / 26%) | Boiling Oil 200, cap 2 | the pike's real technique: raised together and beaten down from above (tataki), so the name says the blow, not a wall |
| **Big Drum** (`big_drum`) | Home, stun, E, War Path s1 | 75, 35 s | one boom over a 350 lu zone, ground only: 60 and a 2.0 s stun with the dizzy look; cap 5 | Great Bell (no damage, cap 5); Cannon Salute (130, cap 6) | the great war drum (ōdaiko) that gave the army its signals |
| **Tall Grass** (`tall_grass`) | Field, drop, C, **starter** | 150, 60 s | three Foot Samurai at your Foot Samurai level rise from the grass 150 lu beyond the enemy's frontmost ground unit (p ≤ 1,850; p 1,000 without one), **ready**; summoned, no pop, no bounty (`paradrop`, the view plays a rise) | Paratroopers (Modern's starter: 150, 60 s, three Riflemen) | the lure and ambush the Shimazu made famous (tsuri-nobuse): a decoy falls back, the men in the grass rise behind |
| **War Fan** (`war_fan`) | Field, rally, R, Trophy Road | 75, 30 s | your 8 frontmost troops +30% damage, +15% attack speed and +20% pace for 12 s (near the Royal Decree's measured shape: its old +30% and +20% for 8 s read −10 points next to Knights' Charge; the first lever is the duration) | Royal Decree +35% damage, +25% attack speed, +20% pace for 15 s | the commander's signal fan (gunbai) |
| **First Arrows** (`first_arrows`) | Field, lane volley, R, War Path L3 | 50, 25 s | one pulse: 72 to the 8 hittable enemies nearest your gate anywhere on the lane, ground and air (29% of the Infantry, inside the lane cap of 30%) | Longbow Volley 64; Rocket Volley 80 | the arrow exchange that opened a battle (ya-awase) |
| **Morning Fog** (`morning_fog`) | Field, cloud, E, War Path L7 | 100, 40 s | a 450 lu fog for 8 s: enemy ranged and turret attacks fired from or into it miss 50% (sim RNG, as Smoke Screen); no damage boon; cap 8 | Smoke Screen 350 lu, 6 s, +20% damage (Gunpowder's Common starter) | the river fog over the plain at Kawanakajima (1561) |

### 3.4 Forts (6)

HP, decay, pads and a tower's attack come from the age baselines at compile time (`core/forts.ts`); prices from
`FORT_COST`. Trap totals sit inside the A16.14.3 budget (0.6-1.2 × the Foot Samurai's 240 HP; a control trap may go
below).

| Fort (id) | Kind, rarity, source | Fort kit row | Grounding |
|---|---|---|---|
| **Earthen Wall** (`earthen_wall`) | wall, C, starter | `wall('shogun', 'earthen_wall')`: the age's wall baseline, 125 | the dobei: rammed earth under a tile cap |
| **Horse Fence** (`horse_fence`) | wall (cover), C, War Path s2 | `wall('shogun', 'horse_fence', { cost: FORT_COST.bunker, hpBp: 10000, cover: { behindLu: 60, rangedTakenBp: 2000 }, from: { side: 2, road: 4350 } })`: 175, HP of the Heavy Common, troops within 60 lu behind take 20% less from ranged attacks (the Hoplon Line's numbers) | the anti-horse palisade gunners fired through |
| **Corner Tower** (`corner_tower`) | tower, E, War Path L8 | `tower('shogun', 'corner_tower', { warPath: 8, road: 2400 })`: the Whistle Archer's arrow × 1.5 (45 per 1.6 s, range 235, ground and air; no mark) | the sumi-yagura at a wall's corner |
| **Barracks Row** (`barracks_row`) | camp, R, War Path L4 | `camp('shogun', 'barracks_row', 'ashigaru_levy', { warPath: 4, road: 2400 })`: a Levy Recruit every 10 s, first at 2 s, one alive | the nagaya, the long row-houses where a lord's ashigaru lived |
| **Water Chestnuts** (`water_chestnuts`) | trap, R, War Path L6 | `trap('shogun', 'water_chestnuts', { warPath: 6, road: 2400 }, { charges: 6, damage: 30, statuses: [slow(3000, 2000)] })`: six small charges, 180 in all (75%), a chaff filter | makibishi, caltrops made from dried water chestnuts |
| **Covered Pit** (`covered_pit`) | trap, R, the region's 20-star milestone | `trap('shogun', 'covered_pit', { stars: 20, road: 4350 }, { charges: 1, damage: 200, statuses: [slow(6000, 3000)] })`: one heavy charge, 200 (83%) and the trap maximum slow | the otoshi-ana, a pit under a mat of earth |

Roster shape row: `shogun: after({ wall: 2, tower: 1, camp: 1, trap: 2 })`.

### 3.5 The role matrix, starters and collection

| Slot | Medieval | **Samurai** | Gunpowder |
|---|---|---|---|
| Common Infantry | Footman*, Squire Pair, Flailman, Brigand | **Foot Samurai*, Bamboo Bearer, Horo Rider, Pike Pair** | Corsair*, Highlander, Powder Monkey |
| Common Ranged | Longbowman*, Crossbowman | **Whistle Archer*, Pot Lobber** | Fusilier*, Voltigeurs, Blunderbuss |
| Common Heavy | Destrier Knight*, Greatsword Knight | **Stirrup Spear*, Gate Mallet** | Cuirassier*, Dragoon |
| Rare Anti-heavy | Pikeman*, Warhammer Sergeant | **Teppō Gunner*, Naginata Guard** | Grenadier*, Wall Gunner |
| Rare Support | Friar, Herald, Kennel Master | **Wound Doctor, Conch Signaller, Rice Steward** | Field Surgeon, Drummer Boy, Bagpiper |
| Rare Long range | Yeoman Archer | **Far Shot** | Coehorn Crew |
| Epic | Battering Ram, Mangonel, Siege Belfry, Alchemist | **Province Breaker, Wall Miners, War Kite, Lineage Reciter** | Bronze Cannon, Rocket Cart, Hussar, Mesmerist |
| Legendary | Ursa Paladin, Lindworm | **Castle Lord, Banner Taker** | Grand Marshal, Balloon Admiral |
| Turrets C / R / E | 3 / 2 / 1 | **3 / 2 / 1** | 3 / 2 / 1 |
| Powers Home / Field | 4 / 4 | **4 / 4** | 4 / 4 |
| Forts | wall 1, tower 2, camp 1, trap 2 | **wall 2, tower 1, camp 1, trap 2** | wall 1, tower 1, camp 2, trap 2 |

(* starter.) Rarity counts are `rosterShape`'s 8 / 6 / 4 / 2.

- **Starter kit and loadout.** `starterLoadout` (the starter Commons in table order, then the age's first Anti-heavy):
  Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner; Arrow Slit and Stone Drop; Powder Pots and Tall Grass; the
  Earthen Wall once the Fort slot is open. The deck advisor's four (a Heavy, a Ranged, an Anti-heavy, an air-hitter) are
  all starters: the Whistle Archer and the Teppō Gunner hit air.
- **Rules that read "the first card of the age":** the Vanguard and the Mail research's scale are the Foot Samurai; the
  Age Unlock's Support Rare is the Wound Doctor (the first Support Rare in table order). The age has no Hardened card.
- **Air in the age:** none. Air-hitters: the Whistle Archer, the Teppō Gunner, the Wound Doctor, the Conch Signaller, the
  Arrow Slit, the Fence Volley and First Arrows. Gunpowder's balloon meets them in `w2.shogun`.
- **Album:** Nos. 322-361 (the Legion is 321): troops 322-341, turrets 342-347, powers 348-355, forts 356-361.
- **Save:** one migration (the next free version after the merge's) grants the starter kit at L1 and writes the
  starter loadout into every preset (save v2's pattern), and, in save v7's pattern, grants every new Trophy Road item
  that sits on a node the save has already claimed (`trophies.roadClaimed` stores whole node values, so `claimRoad`
  would refuse that node and never offer it): the War Fan at 300, Flooded Paddies, Morning Fog and Pikes Down at 1,100,
  1,150 and 1,200, First Arrows at 3,600 and, where the Fort slot is already open, the fort set at 2,400
  (`unlockFortSlot` catches claimed Road forts up only at the unlock itself). An item already owned pays 60 Amber
  instead, once; the step is idempotent. Without it every player past 300 trophies would meet a War Fan in bots' hands
  (`botMayUsePower`: Road powers up to 100 above the player's best) that they could never own. The new node at 4,350
  needs nothing: no save has claimed it. Nothing else.

---

## 4. Signatures designed in from day one

### 4.1 The families on the cards

Named counters are same-age cards (`signature.counters`) that should score ≥ 60 against the card (G2), with the
raider judged by its raider scenario only (A18.17.14's readings) and the Epics and Legendaries named by cards that win
at equal gold. Each card also has two answers at different costs, one no dearer than it (G3). Where a row can, it names
three, so one may fail on the measured matrix without a rename.

| Card | Family and numbers | Strong vs | Weak vs (named counters) | Card text (`card.<id>.sig.desc`, draft) | Formation |
|---|---|---|---|---|---|
| Foot Samurai | **First Cut** (new, 4.2): ready 6,000 ms, sheathe 400 ms, ×2, draw 100 ms, clear 60 lu, spoils | the first swing of chargers, leapers and big single hitters walking in (it spoils the swing, not the fight: a Heavy still beats it at equal gold, G8); raiders (it blocks and cuts them) | **Pike Pair, Whistle Archer, Pot Lobber** | "First Cut: while its sword is sheathed, it strikes first when an enemy troop steps into reach, for double damage, and spoils that troop's swing. It sheathes again 6 s later, once no enemy is near. A melee hit that lands first spends the cut: longer reach beats it." | |
| Whistle Archer | **Spotting**: mark 1,000 bp for 2,000 ms; `economy.spotting` (100 lu) unchanged | marking targets for the Far Shot, the War Kite and the Province Breaker; air | **Bamboo Bearer, Stirrup Spear, Far Shot** | "Its whistling arrows mark the target for 2 s: it takes 10% more damage, and your long-range troops reach it from 100 further. Hits ground and air." | |
| Stirrup Spear | **Momentum**: run-up 140 lu (its own: the Destrier runs 160, the Cuirassier 120), +50% pace, ×2, knockback 30 | shooters in an open lane; a Wedge with a second Stirrup Spear | **Naginata Guard, Teppō Gunner, Pike Pair** | "After a clear run on Charge it charges: it moves faster, and its spear's first hit deals double damage and knocks the target back. A slow ends the charge, and a ready samurai spoils its swing." | charger |
| Bamboo Bearer | **Cover**: 60 lu, 2,500 bp, stops `bullet` and `pierce` (bamboo) | matchlocks and straight arrows, the Fusilier's bullets one age up | **Pot Lobber, Gate Mallet, Far Shot** | "Carries a bundle of green bamboo and plants it under fire: it and the troops just behind take 25% less from bullets and arrows shot straight at them. Arcs, splash and melee pass." | cover |
| Horo Rider | **Raider** | all-ranged armies, turtles | **Foot Samurai, Pike Pair, Bamboo Bearer** | "Raider on a horse: rides past shooters and supports for the base, where it deals double. Anything that blocks it wins." | |
| Pike Pair | **Reach** (range 70); squad ×2 as kit | swordsmen (it hits first and spends the cut), lone melee walking in | **Pot Lobber, Gate Mallet, Stirrup Spear** | "Squad ×2: one card trains two pikemen with long pikes. They strike from 70 away, before a sword can reach them. Each is weak alone; splash and sweeps hit them all." | reach |
| Pot Lobber | **Lob** | clumps, pike files, Bamboo Bearer walls (arcs pass) | **Stirrup Spear, Far Shot, Whistle Archer** | "Lobs clay powder pots over the front for splash. Arcs fall behind shields. Cannot hit air." | |
| Gate Mallet | **Shatter** | Bamboo Bearer walls; the Hardened, Barrier and War Cry shields of other ages | **Teppō Gunner, Naginata Guard, Lineage Reciter** | "Its oak siege mallet smashes through: hits ignore cover and armor, and break shields." | |
| Teppō Gunner | **Pierce**: count 2, length 60 | Stirrup Spears (and their Wedge: the ball goes on into the second rider), Gate Mallets, Destriers and Cuirassiers | **Bamboo Bearer, Foot Samurai, Whistle Archer** | "Fires one heavy matchlock ball that goes through its target into the enemy behind it. Deals triple damage to armored and mech targets and goes for them first, but half to light units. Brace: immune to knockback and charge bonuses. Hits ground and air." | |
| Naginata Guard | **Snag**: slow 3,000 bp for 2,000 ms on hit | chargers (a slowed troop cannot charge), Heavies (×3), the Castle Lord (Brace stops him) | **Foot Samurai, Whistle Archer, Pot Lobber** | "Its sweeps cut at the legs: the target is 30% slower for 2 s and cannot charge. Deals triple damage to armored and mech targets and goes for them first. Brace: immune to knockback and charge bonuses." | |
| Wound Doctor | **Heal** (47 HP/s, the two most hurt, 160 lu) | long fights, a Stirrup Spear push | **War Kite, Far Shot, Stirrup Spear** | "Support. Heals the two most hurt allies nearby. Stays behind the front line." | |
| Conch Signaller | **War Cry**: every 11 s, 8 allies, 190 lu, +20% pace and +15% damage for 4 s | getting chargers to their run-up and pikes to the front at once | **Far Shot, Province Breaker, War Kite** | "Support. Every 11 s the conch sounds the advance: up to eight allies nearby move 20% faster and hit 15% harder for 4 s. Stays behind the front line." | |
| Rice Steward | **Summon**: a Rice Porter every 8 s (first at 2 s), at most two | single big hitters, first cuts and charges (bait) | **Pot Lobber, War Kite, Far Shot** | "Summoner: sends a Rice Porter forward every 8 s at no gold cost (up to two at a time). Rice Porters use no population, pay no bounty and always march." | |
| Far Shot | **Long range** (the built shape) | held lines, Bamboo Bearer walls, pike files | **Stirrup Spear, Province Breaker** | "Long range: shoots high arcs from far behind the front, splashing a small area where the target stood. Cannot hit units closer than 90, or air. Half damage to bases." | |
| Province Breaker | **Siege range** (range 590, min 150, 5.0 s, splash 50, a quarter to bases) | held lines and turtles | **Stirrup Spear, Lineage Reciter** | "Siege range: its breech-loading gun fires a heavy ball from very far back for big splash. Cannot hit troops closer than 150, or air. Quarter damage to bases." | |
| Wall Miners | **Tunnel** (dig 1 s, surface 40 lu before the gate, telegraph 1.5 s, powers 50%) | turret-only defences, slow armies | **Foot Samurai, Pike Pair, Gate Mallet** | "On Charge they dig in, tunnel under the lane and come up 40 before the enemy gate after a warning, then dig into the base. Melee at the gate catches them as they surface." | |
| War Kite | **Burn** (1,500 bp for 3,000 ms; heals ×0.5) | shield walls and phalanxes (the pot falls behind the shield), healed pushes | **Stirrup Spear, Far Shot, Lineage Reciter** | "Its crew flies a great kite, and the lookout aboard lobs fire pots over shields: splash, and every troop hit burns for 3 s and heals half as much. Kill the crew and the kite comes down. Cannot hit air." | |
| Lineage Reciter | **Focus** (+3,000 bp a hit, up to 25,000, reset 2 s) | Heavies and Legendaries one at a time | **Pike Pair, Teppō Gunner, Naginata Guard** | "Goes for armored foes first and keeps cutting the same one: each hit on it deals 30% more, up to ×2.5. A new foe or a stun starts it over." | |
| Castle Lord | **Overrun** (`maxSize` medium, 5,000 bp, every 2 s) | squads, files of Infantry and shooters | **Naginata Guard, Teppō Gunner, Gate Mallet** | "Rides through small and medium troops without Brace; each he passes takes half his blow and loses its swing. Braced and large troops, forts and the base stop him." | |
| Banner Taker | **Rampage** (1,000 bp a kill, 2 stacks, +1 target each) | squads and chaff, a broken front | **Teppō Gunner, Naginata Guard, Lineage Reciter** | "His long blade hits two. Each kill hangs the fallen troop's banner on his pole: 10% more damage and one more foe in his sweep, twice." | |

Two rows follow the equal-gold rule rather than the theme. The Foot Samurai is no named counter of the Stirrup Spear:
by the count in 4.2 three samurai (150 gold) lose to one Stirrup Spear (150 gold), which keeps about 85 of its 880 HP,
so the cut spoils the charge but loses the fight, the pattern drop 1's F1 removed ("a slow empties a charge but loses
the fight, so a charger names the braced Anti-heavies that win it"); its third name is the Pike Pair, as Medieval's
Squire Pair names the Destrier Knight (a squad spends the charge's ×2 and knockback on one body). The Lineage Reciter is
no named counter of the Castle Lord: it is medium-sized without Brace, so Overrun rides through it, and every trample
cancels its windup, which resets Focus; the Gate Mallet is large and stops him.

### 4.2 The First Cut (sim kind `draw`): the one new family

**Why a new family at all.** The first cut is the age's hook (item 15 4.2) and nothing built does it. Shove spoils a
windup but works on every third swing and has a windup of its own; Momentum is an offensive first hit after a run; the
old first-hit bonus waited for a fresh engagement and showed nothing; Aimed Shot is ranged. The First Cut is a state
the player can see (sheathed or drawn), a trigger the player causes (walking into reach) and an answer the player
learns in one fight (spend the cut). It is built from three paths drop 1 already has: A9a's first-swing test and wait,
the first-hit bonus path (Momentum's charge swing) and Shove's spoil.

**Why one card.** No two cards of one age share a signature (A18.17.1), and the idea is carried by the whole roster
anyway: the levelled pikes and the Stirrup Spear's run-up are the other ready weapons, and the bait, reach and spoil cards
are the answers. A second First Cut card (a Legendary sword master) would need the exception only Flying has. A state
with a tell sits on a Common here for the reason Momentum sits on every starter Heavy (A18.17.1's ladder): it is the
age's one lesson, and a starter is where every player meets it.

**The data.** `AbilityDef` `{ kind: 'draw'; readyMs: number; sheatheMs: number; multBp: number; drawMs: number;
clearLu: number }`. The Foot Samurai: `{ kind: 'draw', readyMs: 6000, sheatheMs: 400, multBp: 20000, drawMs: 100,
clearLu: 60 }`. State `UnitState.draw { phase: 'ready' | 'spent' | 'sheathing'; tick }`, present and hashed only on a
unit whose card has the kind (the X0 inert pattern). Item 15 sketched `draw { readyMs, multBp }`; each added field has
one job: `drawMs` makes the cut land first in the sim, where the timing is owned, not only in the clip; `sheatheMs`
makes the sheathe true in the sim, so the view never shows a ready samurai that is not; `clearLu` keeps the cut an
opener (a samurai never sheathes with an enemy at arm's length).

**The rule** (integer ticks of 50 ms; no RNG; the B3 order below):

1. **Ready at spawn.** A Draw troop is ready when it enters the lane: trained, a Vanguard, or raised by Tall Grass.
2. **The cut.** When a ready troop's attack 0 starts a swing at an enemy troop (a unit, summon or levy; never a fort or
   the base, which get a plain swing while the troop stays ready) as the **first swing of a fresh engagement** (A9a's
   test: attack 0 had no target in range and no windup on the tick before), the swing is a cut:
   - its windup is `drawMs` (2 ticks) instead of its `windupPct`, plus A9a's de-phase wait as for every first swing (0
     or `battle.dephaseTicks`, 3, chosen by `firstSwingWait` so that two impacts on each other land at least 3 ticks
     apart); its interval is unchanged. The cut lands 2 to 5 ticks after it starts, so it lands before any fresh melee
     swing started on the same tick: the fastest melee windup in the content is 6 ticks (0.8 s at 40%), 5 at the +25%
     attack-speed cap, and A9a's rule keeps two fresh first swings 3 ticks apart. A9a's wait does not cover one case: an
     enemy already engaged elsewhere that retargets the samurai takes no first-swing wait (`combat.ts` applies it only
     to a unit's own fresh engagement), and `firstSwingWait` cannot see a swing started later in the same tick, so a
     samurai processed first that drew the 3-tick wait can tie with that enemy's 5-tick windup at the cap. So the rule
     adds: **a cut and an enemy melee impact on its own troop that fall on the same tick resolve the cut first** (the
     impact pass takes cuts before other impacts), and the cut's spoil then cancels the enemy's swing. The golden plays
     this case;
   - its phase becomes spent at the start (`tick` = the start), so a cut that a stun cancels is spent; `attackStarted`
     carries `draw: true`.
3. **On landing** (B3 step 13): the primary takes × `multBp` / 10,000 on the first-hit path (`bonusBp`, outside the
   +35% damage cap, like a charge's ×2). Brace ignores the multiplier, as it ignores every charge bonus. First-hit
   research (the Infantry's Rush, the Anti-heavy's Ambush) never adds to it: the larger applies (A18.17.1). After all
   damage the cut **spoils the target's pending attack-0 windup** through Shove's spoil path: the swing is lost and its
   cooldown runs, whatever the target's size, Brace or rank (the cut has no knockback for them to resist). The `hit`
   carries `draw: true`; a cancelled windup is reported the way Shove's spoil path already reports it, a zero-length
   `knockback` with `spoiled: true` (`impacts.ts`, `stagger`), so there is one tell channel and no new `hit` field.
4. **Caught.** A melee impact (its attack's range under `formation.meleeRangeLu`, 100) that lands on a Draw troop
   while it is ready, or while its cut is still in its windup, **spends the cut**: a ready troop becomes spent from that
   tick, and a pending cut lands as a plain swing (no ×2, no spoil). Event `drawCaught { unit, by }`. Ranged hits,
   turret shots, powers, called strikes, death blasts, tramples and Burn ticks never do. So a pike (range 70) that hits
   the samurai while it walks its last 52 lu wins the exchange, and a samurai standing under arrows stays ready.
5. **Stuns.** A stun that lands on a ready troop spends the cut (the hand leaves the hilt). Knockbacks, pulls and drags
   do not touch readiness.
6. **The sheathe.** A spent troop sheathes once `readyMs` has passed since its phase tick, its attack 0 has no pending
   windup and starts nothing this tick, and no enemy ground troop is within `clearLu` (60 lu, edge to edge). For
   `sheatheMs` (8 ticks) it starts no attack (it may walk); event `drawSheathe` at the start; then it is ready (event
   `drawReady`). A stun does not pause the sheathe. So a samurai in a brawl stays drawn until the brawl is over, and the
   cut stays an opener, never a ×2 and a spoil every 6 s.
7. **Mirrors.** Two ready Foot Samurai meeting: A9a puts one cut at +2 ticks and the other at +5, and the first cut
   spoils the second's pending windup, so exactly one cuts, chosen by A9a's hash of unit id and tick, the same on every
   replay. No double KO.

**Schema checks** (`schema.ts`): a Draw troop is a melee ground troop (attack 0 has no projectile and a range under
100) with no squad and no formation role; attack 0 has no cleave, splash, pierce or follow-behind; 10,000 < `multBp` ≤
20,000 (only the triangle keeps more than ×2, A18.17.1); `readyMs` ≥ 3 × attack 0's interval; one tick ≤ `drawMs` <
attack 0's own windup; one tick ≤ `sheatheMs` < `readyMs`; `clearLu` ≥ attack 0's range. `FAMILY_MECHANIC` gains
`draw` ("a draw"), and `SIGNATURE_MECHANICS` gains it, so a card below Legendary with a draw always shows it.

**Contracts and the B3 order.** `SignatureFamily` gains `draw`; `AbilityDef` gains the kind; `UnitState.draw`;
`Observation.units[].ready` (public: the pose shows it); events `drawCaught`, `drawSheathe`, `drawReady`, and the
`draw` flag on `attackStarted` and `hit` (the spoil reuses Shove's zero-length `knockback { spoiled: true }`). A camp
levy never has the kind: `levyUnit` builds every levy with `abilities: []`. Step 6 (the status pass): the
sheathe test and the sheathe's end. Step 8 (attack start): the cut test, its windup and the phase. Step 13: the bonus in
the damage pipeline; after all damage the spoil (beside the shove and Wedge knockbacks), then the caught test. A stun
ends readiness where it is applied. Inert on content without the kind, so every golden keeps its hash.

**The tell** (A18.17.1's budget: one mechanic, an event tell under 400 ms, a pose that changes how to fight it):

- **The pose is the state.** Ready: knees bent, weight forward, the left thumb pushing the guard a finger's width out
  of the scabbard, the right hand hovering at the hilt, no blade showing. Spent: both hands on the hilt in a middle
  guard, the blade a bright steel line. **No state icon**: A18.17.1's one-icon budget stays off the age's most common
  unit. The fallback, only if G10 shows testers cannot tell ready from spent at 844 × 390, is a hilt glyph in the state
  slot after aiming and charging (a lever, not the plan).
- **The cut:** 100-250 ms from the start to the impact (2 ticks plus A9a's 0 or 3), then a white crescent with a
  gold edge along the blade's path and the victim's swing breaking off into Shove's stagger pose (the `spoiled` flag
  already drives it); 6.4 has the keys.
- **The sheathe:** 400 ms, true in the sim (6.4).
- **The catch:** the hand leaves the hilt with a flinch and the troop draws plainly into its guard (`fx.draw_caught`).
- Lite keeps the crescent as a sprite and the poses; Reduce motion keeps the poses, and the crescent becomes a line.

**Numbers and levers.** The Foot Samurai pays for the cut: 240 HP and 27 damage against the template's 251 / 31.
Against a Stirrup Spear (armored, so Blunt makes its hit 18.9 and the cut about 38), a rough count at equal gold, three
Foot Samurai against one Stirrup Spear: the three cuts deal about 113 and spoil one swing, and the Heavy still wins with
about 85 of its 880 HP left. The cut costs a Heavy one swing, not the fight (G8: Heavy beats Infantry ≥ 65 must hold).
It still nearly halves the Heavy's margin: a template Heavy keeps about 18% of its HP against three template Infantry,
about 10% against three Foot Samurai. So the levers are split by what they move. A cut fires once, at the start of a
fight, and a samurai never re-readies inside a duel (the sheathe needs no enemy ground troop within `clearLu`), so
`readyMs` and `clearLu` do nothing in the duels G8 measures. **For G8 and the duel rows** (G1, G2): `multBp` ×2 → ×1.75
→ ×1.5, then Foot Samurai HP 240 → 225 or damage 27 → 25; the per-fight burst is the G8 lever. **For the held-ball and
wave rows** (`draw_hold`, `mono_draw`, G5), where a samurai re-readies between waves: `readyMs` 6,000 → 8,000, then
`clearLu` 60 → 100. If weak: `sheatheMs` 400 → 300, then HP. The spoil is not a lever: without it the family is a
plain first-hit bonus.

**Counterplay, in the player's words:** "Send a cheap troop in first" (a Pike Pair, a Rice Porter or any Infantry eats the
cut, and the samurai stays drawn while the fight goes on); "keep it at pike's length" (a pike that hits first spends
it); "shoot it" (every shooter, the Pot Lobber's arcs); "stun it" (the Big Drum, the Fence Volley, the Stone Drop at
your gate); "hit it while it
sheathes". Every one is in the age's own roster.

### 4.3 The reused families: what is new, what is not

All rules are drop 1's and drop 2's as built (A18.17.3, A18.17.17); only data is new.

- **Spotting** (drop 2): the Whistle Archer's mark is a timed `mark`, so `economy.spotting { extraLu: 100, marks:
  ['mark'] }` lets every own troop whose first attack has a `minRange` (the Far Shot, the War Kite, the Province
  Breaker) target it 100 lu beyond its range. The mark is half the Flare Spotter's (10% for 2 s against 20% for 3 s),
  since it is a Common that shoots every 1.6 s.
- **Momentum** (drop 1, F1's Charge-only run-up): the Stirrup Spear builds its 140 lu only on Charge.
- **Cover** (drop 1): a new material row (data), green bamboo: `stops: ['bullet', 'pierce']`, the steel set. See 4.4.
- **Reach** (built): range 70 on each pike; the squad of two uses the X0 squad code (25 gold and 1 pop each).
- **Pierce** (built, `AttackDef.pierce { count: 2, length: 60 }`): on a ranged Anti-heavy for the first time in its
  family (the Future's Rail Gunner pierces with Anti-heavy mods as kit): the ball goes through the target into one
  troop within 60 lu behind it, at the same type mods.
- **Snag** (drop 1's Longbowman shape) on a melee Anti-heavy: a slow empties a run-up (Momentum's rule).
- **Burn** (drop 2): on the War Kite's attack; every troop its pot's splash hits burns.
- **Focus** (drop 2): on a melee skirmisher; it resets on a new target, a stun, any knockback or stagger, or 2 s.
- **Overrun** (drop 2, the Mammoth's showpiece): the Castle Lord is huge, so `maxSize: 'medium'` passes the schema.
- **Rampage** (drop 2): the Banner Taker's cleave of 2 grows to 4 at two kills, inside the damage cap (2 × 1,000 bp).
- **Tunnel** (drop 2): the Wall Miners are a ground `siegeOnly` troop, as the schema asks.
- **Heal, War Cry, Summon, Long range, Siege range, Lob, Shatter, Raider:** as built, with this age's numbers.

**First-time combinations** (A17.15's pattern: one WP2 unit test each, no new code if it passes): a paradrop of a Draw
card (it lands ready); a squad with reach (the Pike Pair); a turret attack with `followBehind` and an on-hit stun on
every target (the Fence Volley); a gate-zone turret with an on-hit stun on at most two targets (the Stone Drop); an
arcing attack with a minimum range and Burn (the War Kite); a trap of six charges (the Water Chestnuts).

### 4.4 The coverage rule in this age

The rule (A18.17.4) is unchanged; the age adds one material and two readings players feel at the evolve.

- **Bamboo stops bullets and arrows**: the bundles (taketaba) real sieges set up on props against matchlock fire. A Bamboo
  Bearer covers itself and its troops within 60 lu behind (a Shield Wall of two: 100 lu and 35%) from the Teppō
  Gunner, the Whistle Archer, the Arrow Slit and the Gun Loophole when they shoot straight from ahead. A pierce shot is
  a covered shape (rule 4), so the Teppō's ball is cut too.
- **What passes bamboo:** every arc (Pot Lobber, Far Shot, War Kite, Province Breaker, Bomb Sling, Powder Pots); the
  Fence Volley's follow-behind and the Long Gallery's line (group shapes); powers; the Gate Mallet's Shatter; melee.
- **One age down, one age up.** Medieval's shields (hide, wood and steel faces: `blunt`, `pierce`, `slash`) do not stop
  bullets, so the Teppō Gunner shoots through a Footman's wall: the evolve into this age is felt, not just counted.
  Gunpowder's Fusilier bullets are cut by bamboo, and Gunpowder answers it the way history did: lobs (Grenadier),
  cannon (Bronze Cannon) and melee (Highlander).

### 4.5 Formations (A18.17.5, unchanged rules)

- **Shield Wall:** two linked Bamboo Bearers.
- **Phalanx:** a Pike Pair member directly behind a Bamboo Bearer (+25% damage). The pike's 70 lu strikes over the
  bundle from the whole link distance (48). The pair's second member stands behind its partner, not the shield, and
  takes no bonus: two pairs behind two Bearers is the full block.
- **Wedge:** two Stirrup Spears charging together.
- None for the Foot Samurai: a swordsman stands alone, and a held line of ready samurai is strong enough by itself
  (`draw_hold`, 4.10).

Combos without a rule: Bamboo Bearers in front of Teppō Gunners; Whistle Archers spotting for the Far Shot; the Conch
into a Stirrup Spear charge; a Pike Pair as the bait in front of a Stirrup Spear (the age's lesson in its own deck);
Flooded Paddies under a Bomb Sling; Tall Grass behind a front held by pikes; Rice Porters walking ahead of a Lineage Reciter; the
War Kite burning a healed push.

### 4.6 The counter web inside the age

| Threat | Beaten by (same age) | Why |
|---|---|---|
| First Cut (Foot Samurai) | Pike Pair; Whistle Archer, Pot Lobber; Rice Porters or any cheap troop sent first; Big Drum, Fence Volley, Stone Drop | a pike that hits first spends it; shooters never step in; the cut takes one body and the samurai stays drawn; stuns spend it |
| Momentum (Stirrup Spear) | Naginata Guard; Teppō Gunner; Pike Pair; Flooded Paddies | Brace and a slow; ×3 and the ball into the second rider; a squad spends the charge's ×2 on one body; a snare empties the run-up. A ready Foot Samurai spoils the charge swing but loses the fight at equal gold: a tell, not a counter |
| Cover (Bamboo Bearer) | Pot Lobber, Far Shot, War Kite, Province Breaker; Gate Mallet; any melee | arcs; Shatter; bamboo stops shots only |
| Raider (Horo Rider) | Foot Samurai, Pike Pair, Bamboo Bearer; Stone Drop; any fort; Flooded Paddies | melee and structures stop it; a slow holds it for a blocker |
| Reach (Pike Pair) | Pot Lobber, War Kite; Gate Mallet, Stirrup Spear; Teppō Gunner (pierce through the file); Banner Taker; Castle Lord | splash and burn on two small bodies; Heavies beat Infantry; pierce and cleave; trample |
| Spotting (Whistle Archer) | Bamboo Bearer; Stirrup Spear in an open lane; Far Shot; Tall Grass | bamboo stops its arrows; it is a light shooter at the back |
| Lob (Pot Lobber) | Stirrup Spear; Far Shot, Whistle Archer; Tall Grass | it stands in the open behind its front, out-ranged |
| Shatter (Gate Mallet) | Teppō Gunner, Naginata Guard; Lineage Reciter | ×3 on armored; Focus on one big target |
| Pierce (Teppō Gunner) | Bamboo Bearer; Foot Samurai; Whistle Archer; Big Drum | bamboo stops the ball; a cheap light troop that reaches it spoils its shot; it out-ranges it; a stun spoils the windup |
| Snag (Naginata Guard) | Foot Samurai, Whistle Archer, Pot Lobber | an Anti-heavy deals ×0.75 to light troops |
| Heal, War Cry (Wound Doctor, Conch Signaller) | War Kite; Far Shot, Province Breaker; Stirrup Spear | Burn halves heals; arcs reach the back; a charge in an open lane |
| Summon (Rice Steward) | Pot Lobber, War Kite, Far Shot; Banner Taker; Powder Pots | splash and fire on many small bodies; a Rampage fed by chaff |
| Long range, Siege range (Far Shot, Province Breaker) | Stirrup Spear once the fronts meet; Lineage Reciter; Tall Grass; the Province Breaker out-ranges the Far Shot; First Arrows | they stand alone far back, blind inside their minimum range |
| Tunnel (Wall Miners) | melee kept at the gate (Foot Samurai, Pike Pair, Gate Mallet); Stone Drop | they surface 40 lu from the gate after a 1.5 s warning |
| Burn (War Kite) | Stirrup Spear; Far Shot; Lineage Reciter | the crew is a ground troop at the back |
| Focus (Lineage Reciter) | Pike Pair (every new target starts it over); Teppō Gunner, Naginata Guard; Big Drum | chaff resets it; ×3 on armored; a stun resets it |
| Overrun (Castle Lord) | Naginata Guard, Teppō Gunner (braced); Stirrup Spear, Gate Mallet (large); forts; a ready Foot Samurai spoils his swing | Brace and size stop him |
| Rampage (Banner Taker) | Teppō Gunner, Naginata Guard (×2 on Legendary, braced); Lineage Reciter | early burst before the stacks; do not feed it squads |

No dominant plan: mono First Cut loses to pikes and pots, mono Momentum to naginatas and Teppō Gunners (and its first
swings to ready samurai), mono Cover with
shooters to arcs, mono raiders to any melee, mono Long range to a charge in an open lane and Tall Grass, mono summons
to splash.

### 4.7 The counter web against the neighbours

| Matchup | Samurai strong | Samurai weak | Why |
|---|---|---|---|
| vs Medieval (`w2.medieval`, the Medium War's evolve into the age) | the cut spoils the Destrier's lance, the Greatsword's big swing and the War Hounds' landing bite; the Teppō Gunner shoots through the Footman's wall (no bullet in its stops); the Bamboo Bearer stops the Longbowman's and Crossbowman's straight shots; the Naginata Guard's Snag empties a Destrier's run-up | the Pikeman (reach 70) and the Squires (bait) beat the cut; the Yeoman Archer and the Mangonel arc over bamboo; the Flailman's Shatter breaks it; the Kennel Master's hounds leap the pikes | readiness against charges; guns against old shields |
| vs Gunpowder (`w2.shogun`, the evolve out of the age) | the cut spoils the Cuirassier's charge, the Hussar's landing and the Corsair's hook swing; bamboo cuts the Fusilier line's bullets | the Voltigeurs' Backstep keeps them out of a sword's reach; the Firing Line out-shoots samurai on the approach; the Mesmerist's daze (a stun) spends the cut, and the Bagpiper's Dread slows the Foot Samurai so the Voltigeurs kite it and shoot it; the Grenadier's lob and the Bronze Cannon pass bamboo; the balloon flies over the age's few air-hitters | the road from castles to muskets: drilled guns beat the sword, and the higher P (×1.159) does the rest |

### 4.8 The AI (WP3)

Same commands and public information (A7.1); every General labelled AI.

- **Book:** a per-card `draw` flag read from the content's ability (never an id); the counter matrix regenerated with
  the age (190 pairs inside it, and its pairs with the neighbours).
- **Estimates:** a ready enemy Draw troop counts ×1.5 against the bot's melee Heavies, chargers, leapers, Epics and
  Legendaries in the counter sample (the charger's ×2 pattern); army totals keep card values, so the balance levers stay
  put.
- **Against the First Cut: bait before the hit** (tier V and up, as item 15 5.1 approved it). Everything goes through
  the player's command set: stance is side-wide (`{ t: 'stance'; side; mode; holdP? }`, no per-unit order), and a bot
  sees only the Observation, no sim events. When the bot's next Heavy, charger, leaper or Legendary would meet ready
  enemy Draw troops (`units[].ready` on the troops in front of it), it trains its cheapest melee troop, squad or summoner
  first and delays that big hitter's `train` until the observed `ready` of the Draw troops in contact turns false, or 3
  s pass. With the big hitter already on the lane, it sets Hold (side-wide) with the bait already queued ahead, then
  Charge once it saw `ready` turn false, inside the 4 s while the samurai is drawn. Tiers 0-IV never bait: their Heavies
  are cut, which is what War Path L1 shows a new player, and L2-L9 (bots at tier II to IV) stay in their A18.7.2 bands
  without a new bait threat; the boss (tier V) baits.
- **Playing the First Cut:** the counter matrix values the Foot Samurai against chargers and leapers by itself. Tier VII
  and up prefer Hold (side-wide) while two or more enemy chargers or leapers are scouted, so their samurai stay ready for
  the charge (A18.4's "Hold, then let them come").
- **The rest** is drop 1's and drop 2's AI unchanged: Cover troops before shooters in a banked wave (III+), formations in
  pairs (V+), chargers released only into a clear run-up, Spotting's book entry, the Tunnel's gate threat.
- **Measured before the switch:** the scripted bait check of 4.10 and the `strength` gates with and without the First
  Cut hints.
- The Generals' Samurai loadouts and Lady Angler are in 7.

### 4.9 Raider safeguards, the release switch, versions

- **Raider:** the Horo Rider is the age's only raider. The owner-approved hold-back order goes in age order, so it
  becomes **1 Torch Runner, 2 Thracian Raider, 3 Brigand, 4 Horo Rider, 5 Powder Monkey, 6 Dispatch Rider**. Its tells
  are drop 1's (the run-past trail, `raid_dash`, the raid glyph). The horo is presentation only: it billows at speed in
  place of the speed streaks, and arrows that hit the rider stick in the cape; it reduces nothing (a cape that cut damage
  would also blunt the turrets that are a raider's answer). The new-player report adds Medium Wars against tiers II-IV,
  the first wars that meet it, and counts tunnels beside raids: the Wall Miners are an Epic that Arena 2's bots may
  field (`botMaxRarity: 'epic'`), so tunnellers now reach Medium Wars two ages before the Sapper, and drop 2's ruling
  not to run a tunnel report ("the Sapper is not on a new player's early path", PLAN-2) no longer holds. The Tunnel hint
  (`tutorial.en.json` `tunnel`, which names the Sapper) gains a card-neutral wording, so the first tunneller a player
  meets gets its caption wherever that is. No General brings the Wall Miners on the War Path (7.3), so the region does
  not front-run Gunpowder L1, which teaches the Underground class when it ships (A18.7.5).
- **The release switch:** the age is a content overlay (`contentFor({ shogun: true })`, the merge's `merge15`
  pattern): its raw file, its `ageScale` row, roster shape, album rows, the Medium and eight-age windows, the Generals'
  loadouts, Lady Angler, the War Path region, the Trophy Road items and the strings. Tools, tests and dev pages compile
  it; the live game, its content hash, stored replays, the counter matrix and the goldens stay unchanged until one
  release commit turns it on. The cards carry their signatures in their own rows from the start: there is no live
  version to overlay. The `draw` kind lands with drop 3's contract pass, inert until this content uses it.
- **Where the new ids land (one rule).** A type union cannot live in an overlay, and adding `shogun` to `AgeId` early
  would force a live `ageScale` row, from which `AGE_LIST`, every generated window and the live content hash follow. So
  the mirror of the merge's `RetiredAgeId`: **`AgeId` gains `shogun` and `GeneralId` gains `angler` only in the
  switch-on commit.** Until then the overlay names them through `PendingAgeId = 'shogun'` and `PendingGeneralId =
  'angler'` (drop 3's contract pass), and the per-age tables the overlay's tools and dev pages read (54
  `Record<AgeId, …>` outside tests: `visuals/palette.ts`, `visuals/puppets/index.ts`, `visuals/manifest.world.ts`,
  `visuals/forts.ts`, `capsule/palette.ts`, `ui/screens/model/plan.ts` and the rest) are keyed by `AgeId | PendingAgeId`
  and gain their `shogun` row in the content work, rows nothing live reads. The live `ageScale`, `AGE_LIST`, the
  generated windows and the save's `AGE_IDS` (`save/schema.ts`) gain `shogun` in the switch-on commit, with the save
  version; there `PendingAgeId` and `PendingGeneralId` fold into `AgeId` and `GeneralId`. `Personality` `ambush` (the
  content union and the AI's `PersonalityId` with its rules row) lands with the AI work: no live General names it, so it
  is inert.
- **Versions and golden:** goldens keep their hashes; a new golden (the next free number after drop 3's, `21-draw.json`
  if drop 3 takes 20) plays a cut on a charge swing, a spoiled shot windup, two ready samurai meeting, a caught cut, a
  stun spending readiness, a brawl in which the samurai stays drawn, and the sheathe, plus the first-time combinations,
  on a fixture copy (`tests/fixtures/shogun.ts`). A sim test plays the mirror many times: exactly one cuts first, the
  same on every replay. `SIM_VERSION` steps by the drop policy (minor unless a golden moves).

### 4.10 Gates (A18.17.14, plus item 15 5.10's format rows)

Measured on the overlay with `npx tsx tools/sim-cli.ts balance | exploits | strength` (`--shogun`), smoke size on every
run and release size before the switch, after the last counter regeneration, judged by the F1-TUNE 2 rule (the estimate
within the bound, its 95% CI within twice the bound).

| Gate | This age |
|---|---|
| G1 per-card rows | all 20 troops and 6 turrets in `w1.shogun` (tier V Balanced, L7), against 0 (they are new); `w2.medieval` and `w2.shogun` reported |
| G2 named counters | the table in 4.1 on the age's own matrix, with these scenarios: **`draw_reach`** (Pike Pairs against Foot Samurai at equal gold, ≥ 60); **`cut_shoot`** (Whistle Archers against Foot Samurai, the `front` kind, ≥ 60); **`cut_charge`** (a reported tell scenario, not a counter row: Foot Samurai holding at the flag against a Stirrup Spear at full run-up, the `charge` kind; the charge swing is spoiled in ≥ 95% of runs, while the Heavy still wins the fight at equal gold); **`cut_bait`** (at equal gold, 200 a side: a Pike Pair 1.5 s ahead of a Stirrup Spear against four ready Foot Samurai, the charger's side ≥ 60; its control arm trains the same Pike Pair after the Stirrup Spear); **`cut_brace`** (Naginata Guards against a Stirrup Spear behind ready Foot Samurai: Brace ignores the ×2, so the Anti-heavy lane gate must hold; reported); the raider scenario for the Horo Rider; Tunnel against gate defenders; Spotting with and without its marker; Burn against heals; the Teppō Gunner's pierce against a Wedge |
| G3 two answers | every card, from 4.1 and 4.6 |
| G4 distinctness | no same-age fighting pair ≥ 0.92; watch the Stirrup Spear and the Gate Mallet, the Teppō Gunner and the Naginata Guard, the Foot Samurai and the Bamboo Bearer, the Castle Lord and the Banner Taker (one hits once and walks through, one cleaves and snowballs: apart on purpose); across the evolve, the Stone Drop against the Pitch Cauldron in `w2.medieval` |
| G5 exploit proxies | `mono_draw` ≤ 35% against tier VII; **`draw_hold`** (ready Foot Samurai behind Bamboo Bearers at the flag, Teppō Gunners behind) within `flag_ball` + 2 and in the turtle band; `raider_rush` ≤ 25% (Short from Medieval, and Medium); `tunnel_rush` ≤ 25%; `mono_momentum` ≤ 35%; `cover_ball` ≤ 45% with its Bell share ≤ the baseline + 2; `formation_ball` ≤ 50%; `siege_turtle` (the Province Breaker behind Bamboo Bearers) in the turtle band; a new **`spot_ball`** (Whistle Archers, Far Shots and Province Breakers held at the flag) in the turtle band and within +2 of the live `longrange_ball` row (G5's reading) |
| G6 formations | the Shield Wall, the Phalanx and the Wedge each +2 to +8 to their cards, with their breakers (arcs and Shatter for the wall, a cleave or pierce through the pike file, the First Cut for the Wedge's lead rider) |
| G7 unchanged rows | Final Bell and medians, first-mover 47-53% (paired seeds), spam and mono rows, the held balls (`flag_ball`, `shield_ball`, `longrange_ball`) within +5 of their live rows in the Samurai windows, power rows (each option within ±3 of its slot's first starter, the slot within ±5) |
| G8 Heavies | mono Heavy ≤ 35% against tier VII in `w1.shogun`; Heavy beats Infantry ≥ 65 with the First Cut in the matrix (its lever is the per-fight burst, `multBp`, then Foot Samurai HP or damage: 4.2); the Anti-heavy lane gate (mono Anti-heavy ≥ 70% against mono Heavy) |
| Scripted bait check (item 15) | gold held equal in both arms (a Pike Pair, then a Stirrup Spear, against the same Pike Pair trained after the Stirrup Spear, both into four ready Foot Samurai), plus a control pair of arms with the Draw kind off: the bait's gain with the cut minus its gain without it is at least 15 points, so the gain comes from the counterplay, not from gold or order alone |
| Formats | the eight-age Long War (median 15:00, 80% within 12:00-17:00, Final Bell ≤ 5%, no age after the first under 75 s); the Medium War with the age (median about 10:30, Final Bell ≤ 8%); the B3 time per Long War within 850 ms |
| War Path | all 12 nodes in their A18.7.2 bands with the tool; the Gunpowder region's shifted windows re-read |
| G9, G10 | performance as A18.17.14; Playwright captures of the ready pose, the cut, the spoiled swing, the spent blade, a caught cut, the sheathe, the kite and its line, the horo and the Banner Taker's banners at 844 × 390 and 1280 × 720; the owner's video check |

### 4.11 UI, teaching and strings

- **Chip:** "First Cut" with a hilt glyph in the class-icon style, shown only on content with a signature. The Info
  preview stages a ready Foot Samurai, a charging dummy, the cut and the dummy's broken swing, then the sheathe after the
  dummy falls.
- **Teaching:** War Path Samurai L1 teaches the First Cut (A18.7.5 gains the row) with one first-seen caption on the
  signature-hint template, inside A8's limits: "First cut: a ready samurai strikes first. Let a cheap troop take it."
  Nothing new on the HUD (A16.1).
- **Keyword:** `kw.draw.name` "First Cut"; `kw.draw.rule` "A ready swordsman strikes first when an enemy steps into
  reach: double damage, and the enemy's swing is spoiled. It sheathes again once the fight around it is over. A melee
  hit that lands first spends the cut: longer reach beats it." "Spoil" names only what the cut does to the enemy's
  swing; what happens to the cut is "spends". The sim kind stays `draw`; no player-facing string says "draw" for it, because
  "Draw" is already the tied war (`ui.en.json` `draw`, `outcomeDraw`) and part of the "Long Draw" research.
- **Strings** (about 200, WP1): the 20 troops' album entries with five keys each (name, description, signature line,
  Strong and Weak: 100); name and description for the 6 turrets, 8 powers and 6 forts (40); the two hidden units (4);
  12 level names; the age and region lines (name, short forms, flavour, mechanic, region name and short: about 7); the
  boss's five keys (name, personality, signature, line and quote); the keyword, its rule and the caption (3);
  `format.full.desc` and `format.last.desc`; 3 scenes, 3 base skins and 3 troop skins with their descriptions (18); 9
  tray names (5.6); the card-neutral Tunnel hint; the AI Commander table (20 names). English now, Danish in v1.1 by a
  native reader.

---

## 5. Names and copy

### 5.1 How each name was made

By the copy guide's method: the job, the object or material, the period's own word where it is the plainest name of
the thing and readable in a tray, an idiom, and a little humour. Japanese words appear only where they are the thing's
own name and the art shows what it is (Samurai, Teppō, Naginata, Horo), never as decoration and never invented; period
words that players never read live in ids and comments only.

| Name | Method | Why it is this age's |
|---|---|---|
| Foot Samurai | job | most Sengoku samurai fought on foot; the starter is the age's namesake, as the Hoplite and the Footman are theirs |
| Whistle Archer | job + object | the kaburaya, the whistling arrow that opened a fight; here it marks targets for the long bows |
| Stirrup Spear | object, the stance | the open, slipper-shaped Japanese stirrup (abumi) let a rider stand to shoot or thrust, and by the Sengoku period a lord's mounted guard (umamawari) fought with the spear; no "Guard" in the name, which reads in English as Britain's Horse Guards and in Danish as the Royal Life Guards |
| Bamboo Bearer | job + material | bundles of green bamboo (taketaba), carried by one man and set up on a prop or on cart shields, stopped matchlock balls in sieges (nothing shows them rolled; a rolled bundle is the European sap roller of later sieges); the id keeps the period word, `taketaba_bearer`, which also sorts after `foot_samurai`, so the Vanguard stays the samurai |
| Horo Rider | the period's word | the horo, the balloon-like cape of a lord's mounted messengers; a messenger rides past the lines |
| Pike Pair | job, in Medieval's "Squire Pair" shape | the long ashigaru pike; two bodies to one card |
| Pot Lobber | job + object | the hōroku, a clay pot of powder thrown by hand or rope |
| Gate Mallet | object + job | the kakeya, the great mallet that broke gates |
| Teppō Gunner | the period's word + job | "teppō", Japan's name for the matchlock from 1543 |
| Naginata Guard | weapon + job | the castle defender's polearm, swung at the legs of men and horses |
| Wound Doctor | job (translation) | the kinsō-i, surgeons of arrow and blade wounds |
| Conch Signaller | job | the conch (horagai) signalled the advance |
| Rice Steward | job (translation) | the provisions commissioner (hyōrō bugyō) ran an army's rice and its baggage train; not a village elder with bamboo-spear farmers, which is *Seven Samurai*'s picture |
| Rice Porter (hidden) | job + object | the villages had to supply the army's porters; each carries a straw rice bale (tawara), so a cut sinks into straw |
| Far Shot | deed (translation) | tōya, the period's long-distance shooting; the Whistle Archer uses the same tall asymmetric bow, so the name says what only this card does, and "Great Bow" was the stock fantasy weapon class |
| Province Breaker | translation of a nickname | the breech-loading guns the Ōtomo bought from the Portuguese (1576) were called kunikuzushi, "province breaker"; we use our own English |
| Wall Miners | job | mining crews were hired to dig under castle walls |
| War Kite | object | the man-lifting kites of later Edo stage tales set in the samurai's past, made into a war use (2) |
| Lineage Reciter | job + a little humour | the nanori: a warrior of rank declared his own name and lineage before he fought one opponent; he declares it at the armored foe he picks and keeps cutting that one, and the joke is how long a lineage takes. It replaces "Name Caller", whose stated custom pointed the wrong way (the nanori names oneself) and which read as an insult to a player who does not know the custom |
| Castle Lord | job (translation) | the jōshu, the lord of a castle |
| Banner Taker | job, what the Rampage does | taking an enemy's banner was a deed worth reporting; each kill hangs one on his pole |
| Arrow Slit, Gun Loophole, Long Gallery, Stone Drop | object | the castle's own loopholes, the tamon-yagura gallery, the stone-drop openings |
| Bomb Sling | object + job | a rope sling that throws hōroku over the wall |
| Fence Volley | place + job | massed matchlocks firing as one from behind a horse fence; no claim about who fired in which rank |
| Powder Pots, Flooded Paddies, Big Drum, Tall Grass, War Fan, First Arrows, Morning Fog | object, place or deed | each the plain English of the period thing it shows |
| Pikes Down | deed | the pike's real blow, raised together and beaten down (tataki); not "Pike Wall", the English of Total War: Shogun 2's "Yari Wall" and an echo of Stone's L8 "Spear Wall" |
| Levy Recruit (hidden) | job | plain English; "Ashigaru Levy" had the "Yari / Bow / Matchlock Ashigaru" shape of other games' names |
| Earthen Wall, Horse Fence, Corner Tower, Barracks Row, Water Chestnuts, Covered Pit | object | the castle's dobei, the umayoke-saku, the sumi-yagura, the nagaya, the makibishi, the otoshi-ana |
| Lady Angler | idiom, the house style of Captain Kettle and Mama Moss | she fishes for your Heavies: the lure and ambush was called "fishing and lying down" (tsuri-nobuse) |

### 5.2 What the names avoid, and what was checked

- **Other games' and films' names.** Not used: Age of Empires II's "Samurai" as a card beside other units; Age of
  Empires III's "Yumi Archer", "Naginata Rider", "Ashigaru Musketeer", "Daimyo"; Age of Empires IV's "Mounted Samurai",
  "Yumi Ashigaru" and "Ozutsu" (which is why play's "Ōzutsu Crew" became the Province Breaker); Total War: Shogun 2's
  "Katana Samurai", "Yari Ashigaru", "Bow Ashigaru", "Matchlock Ashigaru", "No-Dachi Samurai", "Warrior Monks" and its
  formation and ability names ("Yari Wall" among them); For
  Honor's "Kensei", "Nobushi", "Orochi"; Sekiro's "Sword Saint"; Rise of the Ronin's "Ronin"; TABS's "Samurai Giant";
  Nioh's "Thronecrusher Cannon"; Genshin Impact's "Kunikuzushi"; *Akame ga Kill!*'s "Night Raid"; Kurosawa's *Ran*
  ("Lady Kaede") and *Seven Samurai*'s villagers, bamboo-spear farmers drilled under their elder (which is why the
  summoner is a provisions officer with porters). The quick-draw duel of samurai film (the *Sanjuro* and Zatoichi
  standoff: stillness, one cut, a delayed fall) and Ghost of Tsushima's Standoff are named in 10.1 rule 1 and the
  ledger (6.10). The bare word "Samurai" stands only inside "Foot Samurai" and the age's name, the one word a player
  expects to find there.
- **Web checks** made by the drafts: "Lady Kaede" (the villain of *Ran*, 1985); the kite legend (Kakinoki Kinsuke in
  the kabuki play, not Ishikawa Goemon); "Lady Angler", "Lady Lacquer", "Horo Rider" and "Teppō Gunner" (no game
  found); review web checks: the *Seven Samurai* elder and bamboo-spear drill, Shogun 2's "Yari Wall", the taketaba's
  carried use, the nanori. The names this revision brings (Bamboo Bearer, Stirrup Spear, Far Shot, Lineage Reciter,
  Rice Steward, Rice Porter, Levy Recruit, Pikes Down, The Stone Haulers, the three base skins, the level names of 7.2)
  are drafts: the copy pass checks them with every other card, turret, power, fort, scene and skin name on the web and
  lists them in its report, as the guide asks.
- **The stock pool and stems:** none of Elara, Kael, Lyra, Thorne; no Shadow-, Void-, Ember-, Star-, Nova- stems; no
  adjective-plus-power-noun name. No "Star" or "Void" name in the age.
- **Glossary and copy lint:** "First Cut", never "Draw" (the tied war); "Tall Grass", not "Ambush" (an Anti-heavy
  research); no "Fire Arrows" in any name (item 12's planned research shares Burn); "Rice Porter" and "Levy Recruit"
  for the two kinds of bodies that cost no gold, never "levy" for the porters; "spoil" only for what the cut does to the
  enemy's swing, "spend" for what a pike or a stun does to the cut; "pikemen", not "ashigaru", in card text; no "free"
  (the Summoner template says "at no gold cost"); counts as words and measures as digits in card text; no em dashes.
- **Names close to existing ones, resolved:** play's "Rolling Logs" sat beside Stone's "Log Roller" turret (now Pikes
  Down); the camp fort is "Barracks Row" so that "Muster" (Bronze's Muster Tents, Gunpowder's Militia Muster) does not
  repeat next door; no Commander surname repeats one of another age ("Matchlighter" is Gunpowder's).

### 5.3 No card flavour lines

Cards have no flavour slot (`content.en.json` holds an age flavour only, `age.<id>.flavour`), so this pass writes no
card flavour lines and counts none. The period details the drafts had for them live in the art and the album
descriptions instead: the real pike three to four times a man's height (the art draws 2.5 bodies, 6.3), the gun fired
from the cheek with the match kept dry, green bamboo that catches a ball. If a flavour slot is ever added, each line holds one checked fact and the set
varies its rhythm.

### 5.4 Age strings

- `age.shogun.name` "Samurai Age"; short form "Samurai"; the id stays `shogun`, as A18.8.1 planned it. This is a named
  exception to the copy guide, not its pattern: the guide names ages by era or material and keeps a theme in the
  flavour line, and "Samurai" is a theme, a warrior class. The owner chose "the Samurai Age" on 2026-12-24 (queue item
  15), and it is the word a player looks for; the guide records the exception in its own sentence (DESIGN text below),
  so a later copy lint or reviewer does not "fix" it. 6.10 notes why it is acceptable.
- `age.shogun.flavour` "Castles on stone plinths, swords worn edge-up and, from 1543, the first guns." (`THEMED_AGES`
  gains `shogun`, since it has a flavour line.)
- `age.shogun.mechanic` "Swords that cut first, long pikes, bamboo against bullets and miners under the walls."
- `ui.army.ageShort.shogun` "Samurai"; `warPath.region.shogun` "Samurai Age", `warPath.regionShort.shogun` "Samurai".
  The evolve banner and the War Path region use the same name; the region needs no subtitle.

### 5.5 AI Commander names (`names.commanders.shogun`)

A given name common in the period and carried by no famous figure alone, and a job of the age's world, at most 21
letters with the space (the table's rule):

- given: Gonbei, Kihei, Jiro, Saburo, Yohei, Kichibei, Ume, Kame, Haru, Tome;
- surnames: Saltboiler, Strawplaiter, Inkgrinder, Stonestacker, Cordtwister, Flagstitcher, Kilnstoker, Tilelayer,
  Ricepounder, Bowstringer.

The longest, "AI · Kichibei Flagstitcher", is 21 letters with the space. No "Paddy" in any surname (it would put a
slur inside a person's name); no anime name (Natsu, Heiji, Chiyo are left out); no name tied to one famous woman of
the period (Naka, Fuku); no kite surname (one kite card is the motif, 6.10).

### 5.6 Tray names (`hud.trayName.<id>`, only where the full name cannot fit)

Foot Samurai "Samurai", Whistle Archer "Archer", Stirrup Spear "Spear", Teppō Gunner "Teppō", Naginata Guard
"Naginata", Conch Signaller "Conch", Rice Steward "Steward", Lineage Reciter "Reciter", Province Breaker "Breaker". The
rest fit on two lines (Bamboo Bearer, Horo Rider, Pike Pair, Pot Lobber, Gate Mallet, Wound Doctor, Far Shot, Wall
Miners, War Kite, Castle Lord, Banner Taker). Each short name is the card's own word and unique in the age; `trayNames.test.ts`
judges the pixels. The copy pass confirms the display font has ō; otherwise the strings use a plain "o".

---

## 6. The look

### 6.1 Palette and materials (a new A11 row; the colour rule checked)

| Use | Colour | Hue, saturation (HSV) | Rule |
|---|---|---|---|
| Large: armor plates, keep boards, scabbards | lacquer black #23201F | 15°, 11% (value 14%) | neutral |
| Large: wood, leather, shafts, bows | aged cedar #6E5644 | 26°, 38% | in the orange band, under 40%: allowed large |
| Large: ashigaru cloth, straw, sandals | undyed hemp #C9BFA8 | 42°, 16% | allowed |
| Large on buildings, small on units | plaster white #ECE7DB | 42°, 7% | neutral |
| Large: blades, gun barrels, helmet bowls, roof tile | iron grey #5C6066 | 216°, 10% | allowed |
| Large: undercloth, hakama | faded indigo-grey #4A4E58 | 223°, 16% | in the blue band, under 40%: allowed |
| Large: linings, cords, the General's cloth | plum #4E3247 | 315°, 36% | outside both bands |
| Large: lacquer trim, saddle cloth | muted lacquer red #6E4A44 | 9°, 38% | in the orange band, under 40%: allowed |
| Large gilt (Fish on the Ridge, roof fish, the Banner Taker's pole top) | pale old gold #B5A67F | 43°, 30% | under 40%: gilt reads by its highlight |
| Accent (≤ 10%): crests, fittings, guards | gold leaf #C9A54A | 43°, 63% | accent only |
| Accent (≤ 10%): scabbard mouths, the doctor's chest | vermilion #B5482F, persimmon lacquer #8F4A3E | 11°, 74%; 9°, 57% | accent only |
| Scenes: pines and cedars | pine green #3E5B48 | 141°, 32% | outside both bands |
| Scenes: rice in late summer | rice green #6E8F52 | 92°, 43% | outside the orange band's 81° edge |

Vermilion lacquer and indigo, the period's most famous colours, sit inside the team bands, so on units they appear
only muted or as accents: units wear black, wood, hemp and paper, and the team colour does the talking. No other age
uses black as a large-area colour, so the age reads at a glance (Medieval is slate and wine, Gunpowder bottle green and
cream). Materials read in greyscale at game scale: glossy lacquer as near-black with one designed highlight streak per
plate (never the all-over plastic sheen of ART-1), matte cedar with two grain strokes, laced armor as a fine horizontal
stripe, plaster flat, paper flat with a translucent edge on the kite, iron with a cool rim light, gold leaf as small
bright points.

### 6.2 The team colour zone

- **The back banner (sashimono) and the armor lacing (odoshi).** Lamellar armor is laced with silk cords over the
  whole plate, and an army told friend from foe by the banner on every soldier's back, so the team zone is the period's
  own and covers the body as well as the flag. The banner carries the team colour as its whole field; the lacing is the
  team colour a value step darker. Both are real lacing styles: dark blue lacing (kon-ito) for you, scarlet-orange
  lacing (hi-odoshi) for the enemy, and yellow lacing (ki-ito) for the Blue/Yellow preset.
- **The crest on every banner is the side's ground-ring shape**, in plaster white: a circle for you, a diamond for the
  enemy. Both are real crest forms (the ring and the hishi), never a real clan's crest, never a rising sun or its rays,
  never a manji or any religious sign. So the A11 redundant cue repeats on every back, in both colourblind presets, and
  High contrast adds its stripe to the banner.
- Per card: the ashigaru's conical hat carries a team-coloured band; horses the tassels and crupper; the Horo Rider's
  cape is all team colour; the War Kite's face carries the team field and crest; the Banner Taker's pole carries the
  side's shape in gilt at its top, and the paper strips of the Castle Lord's signal baton are team-coloured; the base
  flies tall banners (nobori) and a curtain along its parapet. Nothing else on a unit sits in a team band above 40% saturation.

### 6.3 Silhouettes that read at 62 px

Distinct from Medieval's knights (narrow and tall, kite shields, great helms, caparisoned horses) and Gunpowder's
musketeers (tall hats, long coats, crossbelts) by four cues no other age has:

- **No hand shields.** Samurai carried none and fought two-handed; every Medieval front-liner has one. Cover in this
  age is a carried bundle of bamboo, an upright cylinder, not a shield face.
- **A boxy body:** square shoulder plates standing out like boards and a flared skirt of laced plates.
- **A broad head:** the helmet's wide neck guard and turned-back flaps, with a crest of our own shapes (two flat horns,
  a fan, a leaf, each card its own); never Date's crescent, Honda's antlers, the Ii red or Gamo's catfish
  tail. Ashigaru wear the flat conical hat (jingasa): a triangle head, unique in the game.
- **The back banner:** a vertical rectangle on a short pole above every samurai and ashigaru.

Card by card, the cues that must survive the contact sheet: the Foot Samurai's low crouch with the hilt forward and no
blade (spent: a long bright blade line); the Whistle Archer's conical hat, bulb-headed arrows and a bow gripped below
its centre; the Stirrup Spear's stocky native horse (the Medieval horse at 0.88 scale) and the rider standing in the
stirrups with the spear high; the Bamboo Bearer's man-high bundle tied in three bands, carried upright on the shoulder
or planted on its prop; the Horo Rider's huge round cape on a wicker frame; the Pike Pair's two conical hats under pikes
2.5 bodies long (the real pike was three to four times a man's height; the art shortens it to the lane's scale); the Pot
Lobber's net of clay pots; the
Gate Mallet's head the size of a torso; the Teppō Gunner's long thin barrel and a coil of glowing match on the arm; the
Naginata Guard's curved glaive, held low; the Wound Doctor's headcloth and wooden medicine chest, no armor; the Conch
Signaller's spiral conch in a cord net; the Rice Steward's coat, short rod and wooden measuring box at the belt; the
Rice Porter's knee-high straw bale lying across his back (short, fat and horizontal, never the Bearer's tall upright
bundle); the Far Shot's kneeling samurai with the
bow raised high; the Province Breaker's long barrel on a timber trestle with no wheels; the Wall Miners' headbands and
picks; the War Kite's cart, winch and a big rectangular kite on a curved line; the Lineage Reciter's sword pointed at
his chosen foe, chin raised as he declares himself; the Castle Lord's big horse (the Destrier rig at full scale, a head
taller than the Stirrup Spear's 0.88 native horse), his crest and his raised signal baton (saihai, a tassel of paper
strips on a short staff), and no standard: the tall pole belongs to the Banner Taker alone; the Banner Taker's
long-handled blade and the tall pole of captured banners above a heavy's body.

Every spear-like silhouette is counted, and there are four, each with its own length and head (the pike 2.5 bodies and
plain; the Stirrup Spear's spear held high; the naginata curved; the Banner Taker's long-handled blade half grip, half
edge). The Levy Recruit carries a plain short sword, the Rice Porter a carrying pole and the Rice Steward a short rod,
so no fifth spear joins them. The three bows keep their own hat and stance (the conical hat; the kneeling samurai; the
doctor's half-bow). The pilot gate (6.11) checks them first. Scale bands as A11: Infantry about 68 lu, Heavies 100-120,
Legendaries 170-220. Every other Legendary reaches that band through a mount, a beast, a machine or a squad, and no
human on foot stands there: so the Banner Taker's body is drawn at the heavy band (about 110 lu, no giant), and his pole
of captured banners carries the silhouette up into the Legendary band, which makes the pole the tell; the Castle Lord
reaches it on his horse.

### 6.4 Motion notes for the key troops (A11 clip contract: anticipation, impact, follow-through)

- **Foot Samurai: ready.** A low wide stance, the left thumb pushing the guard a finger's width out of the scabbard,
  the right hand hovering at the hilt, the scabbard turned edge-up so the hilt points at the enemy; idle is stillness
  with a 2 px breath and the banner moving a beat behind. Its walk keeps the left hand on the scabbard.
- **The cut** (`draw`, inside the sim's 2-5 ticks): the held pose is the anticipation, so the clip can snap without
  reading as a pop: one coil frame (the hips turn 15° and the left hand pulls the scabbard back as the right draws, which is how
  the draw is done), one smear frame (the crescent, `smear2.arc`), the impact at full stretch (the body 1.1× along the
  cut). Follow-through carries the read: the blade held high and extended for about 150 ms, the sleeves and the banner
  pole whipping after the body, the back foot dragging in, the victim's swing breaking off into the stagger pose. A
  victim the cut kills falls at once along the blow: no held beat and no delayed fall, so no clip stages the film
  standoff (6.10).
- **Spent:** two-handed diagonal cuts from a middle guard (40% windup), the bright blade line always showing.
- **The sheathe** (`sheathe`, 400 ms, the sim's `sheatheMs`): a short flick of the blade, the back of the blade slid
  home along the left hand, the last centimetres slower, the guard meeting the scabbard's mouth with a click and one
  frame of glint (`fx.ready_glint`), the shoulders settling (squash 0.95): back to ready.
- **Caught** (`iai_caught`, 250 ms, view only): the hand leaves the hilt with a flinch and the troop draws plainly into
  its guard.
- **Death:** falls along the blow; the banner pole snaps and the flag flutters down as A11's team-coloured scrap;
  seeded bits are the helmet, the scabbard and the flag.
- **Whistle Archer and Far Shot:** the Japanese draw, unlike any other age's archer: the bow raised high above the
  head and lowered while it draws (a big upward sweep as anticipation), the loose, and the bow turning in the hand after
  it so the string ends outside the wrist (a follow-through no Western archer has).
- **Pike Pair:** pikes upright and swaying like reeds on the march; in the fight they rise together (300 ms) and are
  beaten down a beat apart (the second 120 ms later), the shafts flexing on impact (`pike_beat`).
- **Teppō Gunner:** blows on the match during the windup (a small warm-white glow), cheek to the stock; the shot is a
  sharp crack, a recoil that rocks the gunner back and a big two-tone white cloud (`kit_gunpowder.smoke_cloud`) that
  drifts and thins; a ramrod beat on the reload.
- **Stirrup Spear:** the native horse's short, quick stride; on the charge the rider rises in the stirrups, banner
  streaming flat; at impact a downward two-handed thrust, then he sinks back into the saddle.
- **Bamboo Bearer:** walks with the upright bundle on his shoulder and its prop pole in his other hand; under fire he
  dips at the knees (the anticipation), heaves the bundle onto its prop, leans his shoulder into it and peers round its
  edge; balls thock into it and bamboo splinters fly (`fx.bamboo_glance`); moving on, he shoulders it again with a
  squash and a lift.
- **Rice Porter:** trudges under the bale, the carrying pole jabbing short; a cut lands in the straw with a puff of chaff
  (`fx.bale_chaff`), the age's one visual joke on the cut.
- **Horo Rider:** the horo fills as it gallops and sags when it stops; enemy arrows stick in the cape, not the rider
  (`fx.stuck` on the cape anchor).
- **War Kite:** two men brace on a winch cart; the kite rides a slow figure-eight (2.4 s) **above its crew, not
  ahead**, on a catenary line the view draws from the winch drum to the bridle (`fx.kite_line`), so one wind serves both
  sides. It flies at most 130 lu above the ground, in its own depth row behind the units, never over the HUD. The
  lookout lights a pot, holds it a beat, lobs it; the pot tumbles trailing smoke. When the crew dies the line goes slack
  and the kite falls like a leaf in a slow zigzag along it; the lookout lands sitting, with dizzy stars. The crew
  carries the HP bar and the ground ring. Lite draws the kite as one sprite and a straight line.
- **Lineage Reciter:** at a new target he points his sword at it, raises his chin and stamps, declaring himself without
  a word (view only, on the target pick; no voiced line); each Focus
  step lengthens his cut's arc and brightens its edge (`fx.focus_heat` re-skinned for a blade).
- **Castle Lord:** rides at a walk on his big horse, the signal baton raised, its paper tassel swinging a beat behind;
  Overrun ploughs a path, small troops thrown
  to both sides with landing dust (`fx.trample`).
- **Banner Taker:** the long blade rests on his shoulder; each sweep is a wide figure-eight with a full body turn; each
  Rampage stack hoists the fallen troop's banner up his pole in that troop's team colour (`banner_raise`), so the stack
  is the tell and reads at 62 px.
- **Province Breaker:** the breech-loader's own rhythm: one gunner lifts out the spent mug-shaped chamber, the other
  drops in a loaded one and wedges it with two mallet knocks (the anticipation), the boom rocks the trestle back 6 lu,
  smoke.

### 6.5 Effects and feel (A12)

- **New effect ids** (WP4 recipes, the manifest, the WP5 event mapper): `fx.first_cut` (the crescent and a one-frame
  cut line at 30% white), `fx.spoiled_swing` (Shove's broken-swing puff, shared), `fx.ready_glint`, `fx.draw_caught`,
  `fx.bamboo_glance`, `fx.horo_billow`, `fx.kite_line` (drawn by the view), `fx.fire_pot` (a clay smash and a short
  flame tongue in drop 2's Burn palette, distinct from Gunpowder's black-powder flash), `fx.pike_beat`, `fx.stone_drop`,
  `fx.fence_volley_smoke`, `fx.drum_ring`, `fx.fog_bank`, `fx.paddy_water`, `fx.pikes_down`, `fx.grass_rise`,
  `fx.banner_raise`, `fx.bale_chaff`, `proj.whistle_arrow` (with a thin streak), `proj.clay_pot`, `proj.breech_ball`. Reused: `fx.burn`,
  `fx.burn_tick`, `fx.focus_heat`, `fx.trample`, `fx.rampage`, `fx.spot_mark`, `fx.shatter`, `fx.raider_trail`,
  `fx.momentum_trail`, `fx.charge_hit`, `fx.war_cry_ring` (the speed and damage variant), the formation band and
  glyphs, `fx.tunnel_*`, `fx.land_dust`, the heal glyphs, the siege landing marker, `fx.stuck`. No ink-brush splashes:
  they are another game's signature, and Ageborn's effects are cutout cel shapes.
- **Feel** (`signatureFeel.ts`): a cut holds attacker and victim at least at the heavy tier (45 / 70 ms) whatever its
  share, and kicks 2 px along the cut for the player's own cuts only, inside the one-kick-per-280 ms rule; a hold never
  delays a swing (A12). A caught cut is a plain light or medium hit. Lite keeps the crescent as a sprite without
  particles; Reduce motion keeps the poses and drops the kick.

### 6.6 The base and its three skins

- **The base: Tenshu** (`base.shogun`). A keep of three roof tiers on a dry-stone plinth with the curved batter of real
  castle walls (steep at the top, flaring at the foot into the ground, with long-and-short corner stones): white
  plaster above, black-lacquered weatherboards below, grey tile, hip-and-gable roofs with small triangular gables built
  in the building's own frame (`kit.irimoya`), and two small roof fish in pale old gold on the top ridge. The four
  mounts stack as A11 asks: the plinth's corner turret and the three tiers' balconies. Team colour: two tall banners at
  the plinth's edge and the curtain along its parapet.
  - **Crumble:** at 75% the plaster cracks to the timber frame and a run of tiles slides; at 50% a front gable breaks
    and a roof fish tilts, and the hole shows the wattle and timber inside the plaster (damage that could be built);
    at 25% the top tier leans and smoke leaks from the boards.
  - **Collapse** (A11's base collapse): the timber keep breaks tier by tier and slides off the plinth, roof tiles shower
    in sheets (a new `base_debris_tile` layer over `base_break_stone`), and the curved stone plinth stays standing with
    a smoking stump of the ground floor on top, as so many real keeps burned and left their plinths. This failure mode
    is the age's own.
  - **Evolve morph:** the plinth's stones settle up out of the ground, the tiers stack one by one with a bounce each,
    and the roof fish pop on last with a glint. It leads in from Medieval's Keep and out to Gunpowder's Star Fort.
- **Earth and Timber** (Rare, Time Capsule; named by its material, the copy guide's method): the castle before stone keeps: earth terraces on a ridge, timber palisades, a
  two-storey wooden watchtower with a thatched roof as the keep, a log gate and a dry moat; a well pulley and a banner
  move. Collapse: timber and earth.
- **Curtain Camp** (Epic, Wardrobe Crate; the age's only curtain camp, kept off every scene): the general's field camp walled by cloth curtains (jinmaku) carrying the
  side's crest, tall banners, a war drum on its stand and a raised command platform; the four mounts on a two-level
  timber watch scaffold behind the curtains; curtains ripple. Collapse: the curtains tear and fall, the poles snap, the
  scaffold topples toward the lane and the drum rolls off.
- **Fish on the Ridge** (Legendary, Wardrobe Crate; named for its awake roof fish, the one thing no other keep has): gilded roof tiles and fittings on black-lacquered walls, after the gilded
  keeps of the 1570s and 1580s and a replica of none, with the white Legendary aura. Its two ridge shachi are awake:
  they flick their tails and breathe a fine mist when the base is hit, after the belief that they guarded a keep from
  fire (cosmetic only).

### 6.7 Three troop skins (A5.8: never the silhouette, size, weapon type, team zones or stats)

- **Scarecrow** (Rare, Foot Samurai): the paddy scarecrow dressed as a samurai: straw tufts for lacing, a painted sack
  face, a wooden sword in the same stance; the banner keeps the team colour.
- **Paper Horse** (Epic, Stirrup Spear): horse and rider in painted papier-mâché with visible seams (the folk toy craft,
  pasted, not folded, so it does not repeat Modern's Origami Fortress); the gait a little wobblier, the spear a painted
  pole.
- **Festival Doll** (Legendary, Castle Lord): the lord as a lacquered warrior display doll: a calm painted face from the
  shared face kit, muted brocade armor, a carved wooden horse, the white aura.

### 6.8 The scene kit: new pieces before any scene

Each fixes a scene-logic-audit cause before a Samurai scene can repeat it:

- `kit.irimoya`: the hip-and-gable roof built in the building's own frame (ridge on the centre line, equal eaves, a
  symmetric upturn, the gable triangle sitting on the hip; dormer and front gables as its children). Cause 1.
- `kit.tenshu`: stacked irimoya tiers, each smaller than the one below. Cause 1.
- `kit.ishigaki`: the curved-batter plinth with long-and-short corners and a talus foot that widens into the ground.
  Cause 4.
- `kit.paddy`: terraces notched into one ground sheet, each bund into the next, every level water mirror lower than the
  one above and fed from a named source (a stream, a channel, a flume). Cause 3.
- `kit.minka`: a farmhouse whose thick thatch lets its smoke out by the gable vent; these houses had no chimneys.
  Cause 2.
- `kit.machiya`: a town row under one continuous roof, one yaw per street. Causes 7 and 9.
- Tree presets: `black_pine` (every foliage pad on its own limb: the real pine's pads are exactly the free pads the
  audit warns about, so the limb rule is the preset), `sugi` (straight trunks, narrow tiered crowns, in groups of mixed
  heights) and `bamboo` (clumps of culms of mixed heights, never a row). Cause 6.
- Windows: framed lattice windows and barred rectangles spaced by the bays, never dark blobs. Cause 8.

### 6.9 Three scenes: one free classic, two to win

All three are authored in neutral daylight for the sky system, within 110 KB in layer format 2, with structural
sprites first in file order for Lite (cause 10), and are checked at game scale beside Castle Hills and Star Fort Coast
before release.

| Scene | Rarity, source | The idea | Hero, planes, ambient life | Logic checks (the audit's causes) |
|---|---|---|---|---|
| **The Stone Haulers** | classic, owned by everyone (named for its signature life, so it does not echo Medieval's Castle Hills) | the castle grows out of the hill: every stone plinth is a terrace cut into the slope with one building on it, the keep on the highest, and the rice terraces below repeat the same stepped slope in earth and water | hero, your half: the keep on its top plinth, a value step lighter than the near plane and darker than the sky; the far half: a big farmhouse with its thatch and gable smoke, the paddies stepping down to the lane; back: a forested ridge and a second ridge in haze (no volcano cone); mid: terraces, raised paths, a cedar-lined road, black pines on the plinth corners; life: a crew hauling a plinth stone on a sledge while a man standing on the stone waves a fan to set the pace, a heron landing in a paddy, a farmer stooping and rising, cloud shadows on the terraces, banners on the corner turret; late summer, green rice | every roof from `kit.irimoya`; each plinth's batter meets the hill with a foot and the keep's base matches its plinth top; the paddies are fed by a stream that leaves the forest above through a wooden flume, and the lowest drains to the river at the lane's edge; the sledge's ropes run to the haulers' hands; houses in the farm cluster share a yaw; smoke from gable vents only; no blossoms |
| **Cedar Pass** | Rare, Time Capsule pool | the toll barrier: a timber gatehouse across the mountain road, its palisade climbing both slopes to the cliffs, the one place an army must pass | hero, your half: the roofed gate, its guard house and watch platform; the far half: a waterfall whose stream runs out of the cedar forest above, the road's plank bridge below it; back: mountains with first snow (late autumn); mid: the stone-paved road, a porters' rest shed with a straw awning, a pack-horse train; life: mist banks through the cedars, falling water and its spray, smoke from the shed, a crow | the stream is seen above the lip, and the lip is part of a slope that runs on behind it; the pool drains under the bridge; both bridge ends land on the road; the palisade ends against rock; cedars in groups with gaps; the road lies on the ground sheet; no stone lanterns, shrines or text on posts |
| **The Water Siege** | Epic, Wardrobe Crate | the besiegers' dike: a long embankment of straw bags of earth across the valley, the river turned through a cut into the basin, so the castle stands in a lake of their making (after the siege of 1582 that flooded a castle, unnamed here). **Plan view, drawn before any modelling:** the lane runs on the dry outer flat; the dike curves across the mid plane, its dry outer slope toward the lane and its crest a flat walkway; beyond the crest, in the far plane, lies the lake, with the castle on its plinth standing in it; the river comes down from the hills at the dike's right-hand end and pours through the cut there into the lake | hero, your half: the castle on its plinth standing in the lake beyond the dike's crest, with its reflection and boats about it; the far half: the cut at the dike's right-hand end, where the river from the hills pours in, and a sluice crew working its timbers; back: low hills under a rainy-season sky; mid: the dike's dry outer slope in courses of earth bags, gangs carrying bags up it, a line of watch huts along the crest (no curtain camp: that is the Curtain Camp skin's alone); near: the lane on the dry outer flat, trampled stubble of the paddies the dike cut off; life (the signature moment): the river pouring through the cut, boats rowing on the lake, the bag gangs climbing, rain veils over the hills | built from the plan view; the lane's ground is the dry outer flat, never water; one flat water plane, all of it beyond the crest; the plinth rises from it with a foam line; the drowned paddy bunds show just under the lake's surface; the dike has a foot on both sides and its outer slope is dry; the river is seen coming from the hills to the cut at the dike's end and never crosses the lake; boats only on the lake, beyond the crest; the watch huts stand on the crest's flat top |

### 6.10 The respect sheet and the cliché ledger (a reviewer's checklist)

Every track ticks it, and REVIEW reads it item by item before release.

| Out | Why |
|---|---|
| Ninja, shinobi, smoke bombs, shuriken | the genre's first cliché; the period's spies were real, but they are what ten other games show |
| Geisha, tea-house girls; women as "dragon ladies" or heroines styled after one game's class; the naginata as "the women's weapon" | Edo, not Sengoku, and stereotypes. One rule: women appear on several cards in the same kit as the men (a Teppō Gunner and a Pike Pair look variant, and the castle's defenders), the General in her armor; the Wound Doctor is unarmored whoever it is; no card is made the women's card |
| Cherry blossoms on everything, falling petals in scenes | the tourist set; scenes use pine, cedar, bamboo, rice and plum at most; a player who wants petals picks the Blossom Spring sky |
| Shrines, torii, pagodas, Buddhas, temple bells, stone lanterns, prayer ropes, armed monks, priests | religious objects and people as battle or scene props; also keeps the Wound Doctor and the Rice Steward secular |
| Mount Fuji, the postcard castles (Himeji, Matsumoto) and their nicknames | the postcard; no real castle is copied, and no skin is named after one |
| Kanji, kana, pseudo-kanji, characters on banners, a faux-Asian "brush" display font on any screen | baked text and invented glyphs (ART-7) and a font cliché; banners carry the two geometric crests only |
| Real clan crests, famous helmets (Date's crescent, Honda's antlers, the Ii red, Gamo's catfish tail), a real lord's standard (the thousand gourds, the golden fan), the Rising Sun or sun-ray motifs, the manji | real people's and families' emblems and political or religious symbols |
| Oni, tengu, yōkai, Chinese-style dragons, koi ponds, "ki", mystic glows | the mystic Orient; the age's fantastical touches are the kite and the roof fish only, each grounded (2) |
| Bushido speeches, "honour", seppuku, head-taking, death-before-dishonour themes, "-san" jokes, mock Japanese, accents | caricature and pastiche, in any string, clip or line; and, as everywhere, no blood |
| Faces that squint for an ethnicity | faces come from the shared face kit: the same eye shapes and skin-tone range as every age's humans, topknots and tied hair as period hair |
| Kanabō brutes, a giant swordsman, a pole-vaulting spearman, a headband ronin with a sword longer than himself | other games' and films' samurai (TABS, the film ronin) and invented acrobatics |
| The gong, the erhu, pentatonic koto runs, the breathy shakuhachi "zen" pad, the "oriental riff", synthesised voice calls | Chinese instruments, film shorthand for "the mysterious East" (AUD-1), and voices we cannot make well (AUD-6) |
| Sumo in battle | a ritual sport, and caricature |
| Three kite items (a kite power, a kite skin, a kite scene, a kite surname) | one kite card is the motif; more is a gimmick |
| The film standoff beat (stillness, one cut, a delayed fall) in any clip, sound, cue or line; the quick-draw duel as the age's picture | the most common samurai trope (the *Sanjuro* and Zatoichi duel, Ghost of Tsushima's Standoff); the First Cut is ours through its sheathe cycle, the pike that beats it and bait as the lesson (10.1 rule 1) |
| Bamboo-spear villagers led by their elder | *Seven Samurai*'s tableau; the summoner is a provisions officer with porters |
| The tea ceremony as shorthand for Japan | a tourist-set item; capped at one touch, the L6 level (a dated real event, with its spot on the map) |
| A massed taiko-ensemble wall; an *in*-scale "Japan" riff | kumi-daiko is a 1950s ensemble form and the stock trailer bed; the *in* scale is Edo koto music and *Sakura Sakura*; the drums stay period signals (8) |
| A curtain camp anywhere but the Curtain Camp skin | one curtain camp in the age, so no scene repeats it |

Kept on purpose: the age's name. "Samurai Age" breaks the copy guide's era-or-material pattern (a warrior class is a
theme), and Europe's ages are named for time or technology, so the exception is recorded, not hidden: the owner chose
it on 2026-12-24, and "samurai" is the word a player looks for. Every card name other than "Foot Samurai" keeps the
job-and-object method.

### 6.11 The pilot gate and what the Blender library reuses

**The pilot, before the other 17 troops are modelled:** the body kit, the three Common starters (Foot Samurai, Whistle
Archer, Stirrup Spear) and a blockout of the Tenshu, on a contact sheet at 62 px and as black silhouettes beside the
Footman, Longbowman, Destrier Knight, Corsair, Fusilier and Cuirassier, plus a phone capture (844 × 390) of a
Medieval-to-Samurai evolve. **The owner's look check is a gate**: nothing else is modelled until it passes. It catches
the cultural and the silhouette risk at three models instead of twenty and keeps the art inside its 12-15 agent-day
line. Then the whole age's sheet, three real battles at 844 × 390 and 1280 × 720, and the evolve both ways.

| From | Reused for |
|---|---|
| `kit_medieval` (`face2`, `hit_armoured`, `die_d2`) and the shared face kit | every biped's face and the armored hit |
| the Medieval horse (the Destrier rig) with `kit_gunpowder.horse_leg` | the Stirrup Spear and the Horo Rider at 0.88 scale (the native horse), the Castle Lord at full scale, a head taller: one rig, three tacks |
| `kit_gunpowder.smoke_cloud` | the Teppō Gunner's, Gun Loophole's, Fence Volley's and Province Breaker's smoke |
| the Mangonel's cart and the Bronze Cannon's crew | the War Kite's handcart; the Province Breaker's crew poses |
| `kit_wa.pennant`, `team_band`; `kit_wb.hanging_banner` | the banners, the lacing rows, the nobori and the curtains |
| `smear2.arc`, `streak` | the cut's crescent, the Lineage Reciter's growing arcs |
| the Legion's squad timing tools | the Pike Pair's paired beat |
| `moves.walk_v3`, `gait`, `die_d1`, `die_d3`, `check_variants` | every walk, death and variant |

New: `ageborn_art/kit_samurai.py` (the helmet with neck guard, flaps and crest variants; the laced cuirass; shoulder
plates and the laced skirt as team bands; shin and thigh guards; the conical hat; the banner on its pole; the sword and
scabbard with a sheathe channel; the pike, spear, naginata and long-handled blade; the tall bow and open quiver; the
matchlock and its match; the horo frame; the conch; the medicine chest; the bamboo bundle and its prop; the rice bale and
carrying pole; the signal baton), `rigs_shogun.py`, 20 unit
files, the Rice Porter and the levy, `world/base_shogun.py`, `base_skins_shogun.py`, `turrets_shogun.py`, `forts_shogun.py`,
`scenes/shogun.py` and the kit pieces of 6.8. One body kit serves the bipeds, which is how 20 models fit the budget.

### 6.12 The War Path region's map (DOM and SVG art, A18.9.5)

The road leaves Medieval's moors over a stone bridge into terraced paddies (L1-L3: a farm village, a heron, drying
racks), climbs a cedar forest to the toll barrier in the pass (L4), comes out on a river meadow where an open-air
gathering sits on mats behind screens (L6), follows the river into fog (L7), crosses a plain where pikes stand behind a
horse fence (L8), passes a night camp (L9) and reaches the keep on its plinth above its moat (L10). At the region's far
edge the road reaches a harbour where a foreign carrack lies at anchor with guns on deck: the guns arrive by sea, and
the road runs on to the Gunpowder region's star-fort coast. Side nodes: s1 at the castle's gate drum above the town, s2
at the horse fence on the plain. Animated: herons lifting off, gable-vent smoke, fog drifting at L7, water in the river,
the carrack's flag. Map logic, from the audit's War Path finding: no cloned clusters (every pine group, hut cluster and
paddy drawn once, of different counts, sizes and spacings), the river flows downhill toward the harbour, the road crosses
water only on bridges, no kites on the map.

---

## 7. The General and the War Path region

### 7.1 Lady Angler (the region's boss; owner question 1)

- **The rename.** A18.7.6 and the A18 proposal named the boss "Lady Kaede" with the line "Strike once. Strike true."
  Lady Kaede is the central villain of Kurosawa's *Ran* (1985), so the name breaks the own-IP rule, and the line is the
  genre's stock proverb. The rename is the owner's call, since D4 approved the old name: recommended **Lady Angler**;
  the other choice is **Lady Lacquer** (after the age's lacquer look and her patience: lacquer goes on in thin coats,
  each left to dry). The judges split on it; the winning draft's name is the recommendation. The old name leaves DESIGN
  and is kept as no alias.
- **Who she is.** An older castle lady in armor over plum cloth, calm and polite, a folded war fan with a small fishing
  float tied to its cord. Women held and defended castles in the period, so she is a castle lord, not a schemer. Her
  humour is courtesy. `GeneralId` `angler`, labelled "AI General".
- **Lines** (A16.28: friendly, no taunt): personality "Lure and ambush"; signature "Gives ground to lure your Heavies onto
  her pikes and guns, rises from the grass behind your shooters, and pushes right after you evolve."; VS line
  **"After you."**; emote-wheel quote **"Ah, a nibble."**, from her own fishing (the float on her fan's cord bobs when
  your troops come close). The age's one tea touch is the L6 level, not her (6.10).
- **Profile:** a new `Personality` `ambush`; tiers V-VIII; weights aggr 40, turret 60, economy 50, greed 50, patience
  90, legendary 40, hold 85. No hidden bonus (D7).
- **Her rules** (WP3, about 1 agent-day; all from public information):
  1. She holds at her flag with Pike Pairs and ready Foot Samurai in front and Teppō Gunners behind.
  2. **The lure:** when the player's Heavy, charger or Legendary comes within 300 lu of her front, she sets Back for up
     to 4 s, so her front gives ground into her shooters' range, then Hold again.
  3. **The ambush:** she casts Tall Grass when the player's front passes mid-lane with two or more shooters behind it.
  4. **The counter-timed evolve:** she banks before the player's evolve (the XP bar is public) and pushes in the 20 s
     after it, while the player's tray is full of new-age cards not yet trained.
  5. The A18.7.6 boss rules: +50% base HP, one extra fixed Arrow Slit, the phase at 50% base HP, all disclosed.
- **Her War Plan, all eight ages.** Every non-scripted General needs a loadout for every age (`schema.ts` checks
  `gen.warPlan[age]` for each of `AGE_ORDER`; A18.7.6), and her own boss level plays `w4.stone` (Stone to Samurai). One
  rule makes them: chaff or a squad in front, both Anti-heavies, a slow (where the age has no slow troop, its snare or
  pull power covers it), the age's control power in the Home slot and its drop power where it has one, no Legendaries;
  the age's starter fills the other power slot.

  | Age | Troops | Turrets | Power(s) |
  |---|---|---|---|
  | Stone | Hunting Wolves, Bonker, Pebbler, Spear Hunter, Boulder Hurler, Bolas Thrower, Herbalist | Rock Tosser, Log Roller | Sticky Tar |
  | Bronze | Rhodian Slingers, Hoplite, Javelineer, Phalangite, Belly Bowman, Tragic Chorus, Shield Bearer | Archer Tower, Net Caster | Charybdis |
  | Medieval | Squire Pair, Longbowman, Greatsword Knight, Pikeman, Warhammer Sergeant, Crossbowman, Footman | Grapple Crane, Crossbow Nest | Caltrops |
  | Samurai | 7.3 | 7.3 | Flooded Paddies and Tall Grass |
  | Gunpowder | Voltigeurs, Corsair, Dragoon, Grenadier, Wall Gunner, Bagpiper, Fusilier | Swivel Gun, Carronade | Boarding Nets |
  | Industrial | Coal Miners, Riveter, Carbineer, Harpoon Gunner, Steam Driller, Iron Mantlet, Flare Spotter | Gatling Gun, Mortar Pit | Barbed Wire |
  | Modern | SMG Squad, Trench Raider, Rifleman, Bazooka Trooper, Sticky Bomber, Sandbag Carrier, Combat Medic | MG Nest, Anti-Tank Gun | Concussion Shells and Paratroopers |
  | Future (after item 15's merge) | Android Pair, Photon Knight, Pulse Trooper, Rail Gunner, Plasma Lancer, Void Whisperer, Barrier Trooper | Pulse Laser, Cryo Pod | Nano Mesh and Warp Strike |

- **Where she plays:** her region's boss, Quick Battle and Skirmish; the Ladder pool at her tiers once she is tuned (all
  eight plans are in content from the start). Not the Conquest board, which keeps its nine Generals and its 9, 18 and
  27 stars.
- **Cost:** a portrait, a VS line, eight plans and a profile entry (A18.7.6: about 2 agent hours plus art), plus the
  personality's rules.

### 7.2 The region: 10 levels and 2 side nodes

Region row (`raw/warPath.ts`), inserted between Medieval and Gunpowder: `{ age: 'shogun', baseTier: 3, botLevel: 4,
generals: ['moss', 'kettle', 'twins', 'boomsworth', 'ledger', 'pip', 'kettle', 'rook', 'tempest', 'angler'], relief:
'power_hour', ramp: 'sudden_siege', rare: 'wound_doctor', epic: 'war_kite', bossCapsule: 'silver', bossTurret:
'arrow_slit', sides: { s1: 'tempest', s2: 'moss' } }`. Base tier III and bot level 4 follow item 15's rows (0, I, II,
III, III, IV, V, VI, VII). The modifiers repeat neither neighbour (Medieval: Heavy Metal and Gold Rush; Gunpowder: Glass
Armies and Fast Forward). Players already past it see "New region"; nothing cleared locks again; ids are stable
forever (`wp.shogun.l01`-`l10`, `s1`, `s2`).

| Node | Role, tier | General | Window | First clear | Name (one real detail) |
|---|---|---|---|---|---|
| L1 | intro, −1 | Mama Moss (holds ready samurai at her flag; tier II never baits, so her Stirrup Spears are cut too) | `w1.shogun` | 40 Amber; **teaches the First Cut** (`warPath.teach.firstCut`) | **Hand on the Hilt** |
| L2 | practice, 0 | Captain Kettle (Stirrup Spears and Horo Riders into your samurai) | `w2.medieval` | 40 Amber | **Planting Season** (farmer-soldiers went home to plant the rice) |
| L3 | mix, 0 | Ada & Ivo | `w2.medieval` | 40 Amber; the Wound Doctor; First Arrows | **Whistles at Dawn** (battles opened with whistling arrows at first light) |
| L4 | feature, 0 | Sgt. Boomsworth (the Province Breaker and the Bomb Sling) | `w2.medieval` | 40 Amber; the Barracks Row camp; "take the tower" once victory rules ship (A18.7.3), the default goal until then | **Take the Gate** |
| L5 | **Lieutenant**, +1 | Baroness Ledger | `short.bronze` | 60 Amber; Flooded Paddies | **Paid in Rice** (stipends and taxes were counted in rice, by the koku) |
| L6 | relief, −1, Power Hour | Pip Quickstep | `w1.shogun` | 40 Amber; the Water Chestnuts | **Tea for Everyone** (the great open tea gathering of 1587) |
| L7 | ramp, 0, Sudden Siege | Captain Kettle | `w2.medieval` | 40 Amber; Morning Fog | **Fog on the River** (the river fog of 1561) |
| L8 | counter puzzle, +1 (punishes Heavies) | Rook (pikes, naginatas and Teppō Gunners behind his Earthen Wall: bots bring the age's first wall by id, `botFortCard`, so the Horse Fence is no bot pick) | `w2.medieval` | 40 Amber (the puzzle is not Hard-marked); the Corner Tower | **Pikes Before Horses** |
| L9 | **spike**, +1 | Madame Tempest | `w2.medieval` | 60 Amber; Pikes Down | **Badges, Not Banners** (on a night attack the back banner stayed behind, and men wore small shoulder and helmet badges to know each other) |
| L10 | **boss**, +2 | **Lady Angler** (bot level 5) | `w4.stone` | 60 Amber; Silver Capsule; the War Kite | **Lady Angler's Moat** |
| s1 | side (after L5) | Madame Tempest (rings the Big Drum) | `w2.medieval` | 40 Amber; the Big Drum | **The Gate Drum** (the castle drum that beat the opening and closing of the gates) |
| s2 | side (after L8), +1 | Mama Moss (Bamboo Bearers in front of her shooters, behind her Earthen Wall) | `w2.medieval` | 60 Amber; the Horse Fence | **The Horse Fence** (named for its reward and its place on the map, as Industrial's s2 "The Rail Barricade") |

The 20-star milestone grants the Covered Pit. A18.7.5 gains the row "Samurai L1: the First Cut".

### 7.3 Every General's Samurai loadout (seven troops, two turrets, the named power; the age's starter fills the other slot)

| General | Troops | Turrets | Power(s) |
|---|---|---|---|
| Pip (no Anti-heavy) | Whistle Archer, Foot Samurai, Stirrup Spear, Gate Mallet, Wound Doctor, Pike Pair, Pot Lobber | Arrow Slit, Stone Drop | Powder Pots |
| Captain Kettle (raids and charges) | Pike Pair, Whistle Archer, Stirrup Spear, Teppō Gunner, Lineage Reciter, Horo Rider, Foot Samurai | Stone Drop, Arrow Slit | Tall Grass |
| Mama Moss (walls and shooters) | Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner, Conch Signaller, Bamboo Bearer, Far Shot | Bomb Sling, Stone Drop | Powder Pots |
| Baroness Ledger | Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner, Rice Steward, Province Breaker, Gate Mallet | Arrow Slit, Fence Volley | War Fan |
| Sgt. Boomsworth (artillery) | Foot Samurai, Far Shot, Stirrup Spear, Teppō Gunner, Province Breaker, War Kite, Whistle Archer | Bomb Sling, Arrow Slit | Powder Pots |
| Ada & Ivo | Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner, Wound Doctor, Naginata Guard, Pot Lobber | Arrow Slit, Fence Volley | Powder Pots |
| Rook (Shatter and braced answers) | Foot Samurai, Whistle Archer, Gate Mallet, Teppō Gunner, Province Breaker, Pike Pair, Naginata Guard | Gun Loophole, Bomb Sling | Powder Pots |
| Madame Tempest (two powers) | Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner, Wound Doctor, War Kite, Conch Signaller | Arrow Slit, Fence Volley | Big Drum and First Arrows |
| The Warden (Legendaries, L9) | Foot Samurai, Whistle Archer, Stirrup Spear, Teppō Gunner, Castle Lord, Province Breaker, Lineage Reciter | Arrow Slit, Fence Volley | Tall Grass |
| Lady Angler | Pike Pair, Foot Samurai, Whistle Archer, Teppō Gunner, Naginata Guard, Rice Steward, Bamboo Bearer | Arrow Slit, Long Gallery | Flooded Paddies and Tall Grass |

The Warden's `signatureCards` gains the Castle Lord; Boomsworth's gains the Province Breaker. Only The Warden brings a
Legendary (A6.8). No General brings the Wall Miners (4.9: the region must not front-run Gunpowder L1's Underground
lesson). Bots bring the age's first wall by id, the Earthen Wall; the Horse Fence is a player's reward only. The procedural AI Commanders draw from the arena's pool, with names from 5.5.

### 7.4 Trophy Road fallbacks (for WP7 and the economy sim; the meta pass confirms the nodes)

- **War Fan** (the Road power): a second item on node 300, beside Broadside, near the arena that brings the age (A17.13).
  Players who already claimed 300 get it from the save migration (3.5), as save v7 did for its powers.
- **First Arrows** (the L3 lane volley): on 3,600, a node that holds only Dust today.
- **The fort set** (Barracks Row, Water Chestnuts, Corner Tower): on 2,400 beside its Amber and the Sandstorm, between
  Medieval's 2,300 and Gunpowder's 2,500; if a node may hold only one set of items, on the free node 3,800.
- **The L5, L7 and L9 powers** (Flooded Paddies, Morning Fog, Pikes Down): extra items on 1,100, 1,150 and 1,200 beside
  Gunpowder's, since every plain node up to 1,950 already holds one power.
- **The region set tile** (Big Drum, Horse Fence, Covered Pit): a new node at 4,350 between Medieval's 4,300 and
  Gunpowder's 4,400 tiles, which keeps the region order; its Amber follows the formula (100 + 20 × 43.5 = 970). It breaks
  A6.3's "every 50 to 2,000 then every 100 to 5,000" (71 nodes), so `content/test/meta.test.ts` and A6.3 change with it;
  the alternative, shifting every later tile one node up, would move items under nodes saves have already claimed.

Whichever source comes first grants an item; the other pays 60 Amber. The items on 300, 1,100-1,200, 2,400 and 3,600
reach players who claimed those nodes before the age through the migration (3.5).

---

## 8. Music and sound brief (for the audio project, items 53 and 54)

- **The idea in sound: jo-ha-kyū**, the slow-building-sudden form of the Noh theatre the warlords loved, which is the
  age's "stillness, then the strike". The cue's calm layer is jo, the building layer ha, the clash sting kyū.
- **The theme stays the Ageborn motif** (AUD-3): "Dawn March" on shinobue (the bright bamboo festival flute) over a
  shime-daiko pulse, the motif kept in its own mode and coloured only by the *yo* scale of folk and festival music, the
  one the shinobue actually plays (never the *in* scale of Edo koto music and *Sakura Sakura*), so it stays our tune and
  no borrowed riff. The nōkan (the Noh flute) gives only its piercing high cry (hishigi) as the ornament at phrase ends: the age's
  cry, not a new melody.
- **Instruments, real timbres (AUD-1):** drums as period signals, not a wall: one big drum for weight (the jindaiko,
  the army's signal drum) and the tight shime-daiko for the pulse;
  shinobue; the nōkan's cry; biwa, the lute of the old war tales, for harmony, menus and the War Path map, its plectrum
  snap doubling as the age's attack accent; wooden clappers (hyōshigi) for the count-in and the ready accents; the
  conch (horagai) for the evolve and the War Cry stinger. Not used: koto runs, the breathy shakuhachi "zen" pad,
  shamisen (Edo, and the samurai-trailer sound), the massed taiko-ensemble wall (kumi-daiko, a 1950s form and the
  stock "Japan" trailer bed), gong, erhu, and any synthesised voice calls; no voiced words at all.
- **Structure and intensity:** calm (shime pulse, biwa figures with composed rests, *ma*); building (the big drum
  enters on the downbeats, the flute climbs); clash (the motif in octaves on flute over driving biwa, the hishigi cry,
  the one big drum on the downbeats: the weight is in the flute and the biwa, not in more drums). **The held breath:**
  before a phrase lands the band drops out for half a beat and the big drum lands alone, at most once in 8 bars so it
  never turns into a gimmick; it is a musical rest, never timed to the lane's cuts, so the audio never stages the film
  standoff. Overdrive tightens the shime pulse and lifts the flute an octave; Siege is the big drum's heartbeat.
- **Cues:** `music.shogun` (three layers on the A12 clash rule); `evolve_fanfare_shogun` (a conch call answered by the
  hishigi and a big-drum roll, then the motif on flute); the Lady Angler boss variant (the motif slowed, one big-drum
  stroke a bar); the War Path region loop on biwa. The L6 relief level uses the region loop (one tea touch, 6.10).
- **Sounds** (ZzFX first, three to five variants each for the frequent ones, recorded later through the manifest,
  panned and faded as A13): `draw_cut` (the blade leaving the scabbard and a short steel ring, 4 variants, rate-limited
  so many cuts in a frame stack softly), `sheathe_click`, `ready_glint` (a high quiet tick), `draw_caught`,
  `whistle_arrow` (a rising whistle, rate-limited so a volley is one whistle and an incoming marker is heard),
  `shot_teppo` (a dry crack and a hiss of smoke), `match_blow` (the windup tone), `bamboo_thock`, `horo_flutter`,
  `pike_beat` (wood on armor), `pot_burst` (a clay smash and a dull thump), `mallet_smash`, `naginata_sweep`,
  `conch_call` (the War Cry stinger; at most once per 4 s a side, the enemy's 3 dB softer), `steward_clap` (wooden
  clappers for the Rice Porters), `shot_far_shot` (a deep string thrum), `breech_knock` and `shot_breech`, `miner_pick`,
  `kite_thrum` (a taut line and paper drumming), `reciter_stamp` (a stamp and a blade ring), `lord_trample`,
  `banner_raise`; turrets `shot_arrow_slit`, `stone_drop_thud`, `shot_gun_loophole`, `shot_bomb_sling`,
  `gallery_arrows`, `fence_volley` (one big crack rippling down the fence); powers `pw_powder_pots`, `pw_paddies`,
  `pw_pikes_down`, `pw_big_drum` (one enormous stroke with a long room tail), `pw_tall_grass`, `pw_war_fan`,
  `pw_first_arrows`, `pw_fog`; `evolve_fanfare_shogun`; the collapse's `base_debris_tile`. Sound is an S1 (F1's rule):
  every id exists before the switch.
- **Mix:** music under the effects (about −21 LUFS, item 53); the cut's ring and the whistle in a high band of their own
  so they cut through a crowded fight; Lite and Reduce motion keep all of them.

---

## 9. Phasing, effort, risks and the cut list

### 9.1 Phasing (item 15 6.5)

1. **Design, now (about 2 agent-days with the DESIGN write-in):** this pass; the owner's two answers (10.2); the lead
   writes the age into DESIGN ("DESIGN text to add" below); the art brief and the respect sheet go to the next art
   round's queue; the copy pass runs its web checks.
2. **Contracts, with drop 3's contract pass (WP0 bumps once):** `PendingAgeId` (`'shogun'`) and `PendingGeneralId`
   (`'angler'`), not the live unions (4.9); the `draw` `AbilityDef` and `SignatureFamily`; `UnitState.draw`;
   `Observation.units[].ready`; the events `drawCaught`, `drawSheathe`, `drawReady` and the `draw` flag; `WINDOW_XP_8`.
   The sim kind is built inert during drop 3, so no golden moves.
3. **The art pilot, during drop 3, on the first free Blender slot:** the body kit, the three Common starters and the
   Tenshu blockout on the contact sheet of 6.11. **The owner's look check is a gate:** nothing else is modelled until it
   passes.
4. **Art on both Blender slots, beside drop 3, as item 56 frees them:** the other 17 troops (the Teppō Gunner and the
   War Kite's rig first), then the world (turrets, forts, the hidden units, the base, its collapse and three skins), then
   the scene kit and the scenes at item 56's bar, and the region map. The longest pole.
5. **After drop 3's switch-on:** the content overlay (`contentFor({ shogun: true })`), the `shogun` rows of the per-age
   tables keyed by `AgeId | PendingAgeId`, the strings, the AI with `Personality` `ambush` and Lady Angler's eight
   plans, meta and save (the windows, the region and its neighbour's shift, the Trophy Road, arenas, the migration with
   its Road catch-up), UI, effects and view, the golden on a fixture copy, the tools and gates; then tuning on the
   regenerated matrix.
6. **Release:** REVIEW (the AI tells pass, the respect sheet item by item, the culture read of 10.2), the owner's video
   check, and one switch-on commit: `AgeId` gains `shogun` and `GeneralId` gains `angler` (the pending ids fold in), the
   live `ageScale` row, `AGE_LIST` and the windows, the save's `AGE_IDS` and the save version, the eight-age Long War,
   the live hash and `SIM_VERSION` by the drop policy. The release note in one line: "The Samurai Age arrives between the Medieval and
   Gunpowder ages. The Long War now runs through all eight ages."

Wall clock: about four to five weeks after drop 3's switch-on, with the art running beside drop 3; a second pilot round
after the owner's look check adds about a week.

### 9.2 Effort (agent-days; the lines of item 15 6.6)

| Work | Agent-days |
|---|---|
| Design pass and the DESIGN write-in | 2 |
| Contracts (WP0) | with drop 3's pass (+0.5) |
| Sim (WP2): the First Cut with its tests, the mirror test and the same-tick case, six first-time combinations, the inserted-age test, the golden | 3-4 |
| Content and strings (WP1): `raw/shogun.ts`, the overlay, signatures, about 200 strings, the Commander table | 3.5-4.5 |
| The per-age tables (54 `Record<AgeId, …>` outside tests and the save's `AGE_IDS`) gain a `shogun` row, keyed by `AgeId \| PendingAgeId` until the switch (4.9) | 1-2 |
| AI (WP3): the First Cut rules, Lady Angler's personality and eight plans, nine Generals' Samurai plans, the matrix | 2-3 |
| Meta and save (WP7, WP8): windows and `WINDOW_XP_8`, the region and its neighbour's shift, the Road and its 4,350 node, arenas, the migration with its Road catch-up | 2-3 |
| UI and render (WP9, WP5): the chip, the Info preview beat, the caption, the album section, Customize | 1.5-2 |
| Art: 20 troop models with the Rice Porter, the levy and the kite rig, damage spots, portraits and stills, Lady Angler's portrait | 12-15 |
| Art: world (6 turrets, 6 forts, the Tenshu and its collapse kit, 3 base skins) | 5-7 |
| Art: the scene kit pieces, 3 scenes and the region map | 5-6 |
| Art: 3 troop skins | 1-1.5 |
| Effects and view (WP4, WP5) | 2-3 |
| Audio (WP6) | 2-3 |
| Tools, gates and tests (WP12), with `draw_hold`, `spot_ball`, the First Cut scenarios and the bait check | 2-3 |
| Tuning | 5-7 |
| Review and release (the culture read is a person's hour, no agent-days) | 1.5-2 |
| **Total** | **about 51-69** |

Against item 15's 48-65: about +1 for the scene kit pieces (no other age has these roofs, plinths, paddies or trees, so
nothing built covers them), +1-2 for the per-age tables item 15's 5.13 lists but no line budgeted, and +0.5 for the
recounted strings; the Falconer's flying summon and its air rig are gone, which keeps the art line inside 12-15. Cut 1
below saves about 1-1.5.

### 9.3 Risks

| Risk | Answer |
|---|---|
| The First Cut makes cheap Infantry beat Heavies (G8) | it pays in HP and damage; it fires only to open a fight and re-readies only after it; G8 and the bait check. The per-fight burst is the G8 lever: `multBp` ×2 → ×1.75 → ×1.5, then Foot Samurai HP or damage; `readyMs` and `clearLu` move only the held-ball and wave rows (`draw_hold`, `mono_draw`), since a samurai never re-readies inside a duel (4.2) |
| The First Cut does not read on a phone | the pose is the state, a crescent within 250 ms of the swing's start with a heavy hit-stop and a broken swing, a true 400 ms sheathe with a glint; G10 captures and the owner's video; the hilt glyph as the fallback lever |
| Mirror cuts look random | A9a's hash decides, the same on every replay; a sim test |
| Held lines of ready samurai, or spotted long range, stall wars | `draw_hold`, `spot_ball`, the held-ball rows within +5 of live; the AI's held-ball answers (arcs, powers, bait) |
| The Horo Rider swings early Medium Wars; the Wall Miners bring tunnels two ages earlier | no damage cut on the cape; fourth in the hold-back order; the new-player report adds Medium Wars against tiers II-IV and counts tunnels beside raids; no General brings the Wall Miners; a card-neutral Tunnel hint |
| A real culture in a funny cartoon | the respect sheet and cliché ledger (6.10); names by job and object (5.1); fictional crests only; women drawn as soldiers; the pilot gate with the owner; a culture read before release (owner question 2) |
| Samurai beside knights and musketeers | no hand shields, the boxy body, the broad helmet, the back banner and the conical hat; silhouettes beside both neighbours at the pilot |
| Four long weapons and three bows read alike | length bands, heads, hats and stances (6.3); G4 on the duel profiles; the pilot sheet checks them first |
| The colour rule against lacquer red, indigo and gold | black, cedar and hemp large; muted reds and indigo-greys; red and gold as accents; gilt in pale old gold under 40%; the gallery test |
| Players try to shoot the kite | the crew carries the HP bar and the ground ring, the line draws from the winch, the kite falls when the crew dies, and the card says "kill the crew" |
| The kite clutters the view | at most 130 lu up, its own depth row behind the units, never over the HUD; Lite draws one sprite and a straight line |
| Overrun and Rampage echo the Mammoth and the Hydra | families repeat across ages by design (A18.17.1); the look, the size and the numbers are the age's own |
| The Medium War loses Industrial, and the Daily and Conquest with it | measured in the format rows; one line in the release note |
| The Gunpowder region's windows change | its levels re-measured in the War Path tool |
| Trophy Road nodes for the fallbacks are taken | the meta pass picks the nearest free nodes; the numbers in 7.4 are starting values |
| The art round is the long pole | the pilot first, troops before the world, the cut list below |

### 9.4 Cut list, from the top

1. The Epic and Legendary troop skins (Paper Horse, Festival Doll) and Fish on the Ridge go to the next cosmetics round
   (item 15 6.8 line 5); the Scarecrow ships.
2. The Water Siege (the Epic scene) goes to the next round; The Stone Haulers and Cedar Pass ship.
3. Lady Angler stays off the Ladder pool (her tiers) until she is tuned; all eight of her plans stay in content, since
   the schema and her own `w4.stone` boss level need them.
4. The boss variant of the cue.
5. The Fence Volley's stun (the turret keeps its volley).
6. The tier VII "prefer Hold while chargers are scouted" AI rule.

**Never cut:** the First Cut and every signature from the first day; its tells; the pilot gate; the respect sheet and
the culture read; the eight-age Long War; the gates; the colour rule; the logic checks on every scene; nothing owned
lost in the migration.

---

## 10. The AI tells pass and the owner's questions

### 10.1 The pass on this design (`ai-tells.md` Part 8, yes or no per rule)

| Rule | Answer | Notes |
|---|---|---|
| 1. Specific, not average (X-1, GD-1, COPY-5) | **yes** | one idea of the age's own ("ready beats strong", from the first cut to the first volley); every card, turret, power, fort and level carries a period reason (3, 5.1); the genre average (ninja, blossoms, gongs, "honour", the giant swordsman) is refused by name (6.10). Watch, and named: the hook borrows the most common samurai trope, the quick-draw duel of film (the *Sanjuro* and Zatoichi standoff) and games (Ghost of Tsushima's Standoff: wait sheathed, kill whoever steps in), and "First Cut" is also a familiar card-game idea of striking first. What is Ageborn's own: the sheathe cycle as a visible state, the pike that beats it, bait as the lesson, and the mirror rule; the standoff beat (stillness, one cut, a delayed fall) is in the ledger, so no clip, sound, cue or line stages it, and section 2 says honestly that the sword was the period's sidearm |
| 2. Seen in its set before it ships (X-3, ART-6) | **to do, gated** | the pilot sheet and the owner's look check (6.11), then the 20 troops at game scale beside Medieval's and Gunpowder's 40, the six turrets in a row, the three scenes beside Castle Hills and Star Fort Coast, three real battles at 844 × 390 and 1280 × 720, the cues played back to back with Medieval's and Gunpowder's |
| 3. No residue (X-5, COPY-1, GD-11) | **yes, planned** | rows ship `released: false` until their art is in; the string lint and the placeholder test; "Lady Kaede" removed from DESIGN, not kept as an alias; the working names of the drafts (Swordsman, Ashigaru Pikes, Kite Flyer, Rearguard, Falconer, Ōzutsu Crew) and of the reviewed design (Shield Roller, Horse Guard, Great Bow, Name Caller, Village Headman, Farmer, Ashigaru Levy, Pike Wall, Castle Terraces, Mountain Fort, Commander's Hill, Golden Keep) never reach a string |
| 4. One measured look (ART-6, ART-10) | **yes** | the A11 style, outline, scale bands and a palette row checked against the colour rule (6.1); effects in cutout cel shapes, no borrowed brush style |
| 5. Detail with a purpose (ART-1, ART-5) | **yes** | focal detail at the hilt, the crest, the match and the banner; quiet lacquer planes with one highlight; materials read in greyscale |
| 6. Things must work (ART-2, ART-3, ART-7, ART-9) | **yes, written in** | the kite on its line above its crew (one wind for both sides), the bundle's ropes and its prop (carried, never rolled), the Water Siege's plan view, the bow gripped below its centre, the sword edge-up in the sash, the banner pole in its holder, the roofs in their frame, every paddy fed and level, smoke from gable vents, the plinth's foot; the kit pieces (6.8) and the scene checks (6.9) |
| 7. No web defaults (UI-1 to UI-9) | **yes** | no new screen or control; the chip on the class-icon style; no faux-Asian display font |
| 8. Hierarchy, not grids (UI-6, UI-10, UI-11) | **yes** | no new state icon (the pose is the state); every animation has a job (the sheathe says "ready again") |
| 9. Plain and specific copy (COPY-2, -3, -4, -7, -8) | **yes** | the keyword templates; no em dashes; counts as words, measures as digits; one term per concept ("First Cut", never "Draw"; "Tall Grass", never "Ambush") |
| 10. Names and flavour by method (COPY-5, -6, -9, GD-9) | **yes, with the copy pass's web checks to finish** | every name has a method (5.1); the lifts avoided are listed (5.2), *Seven Samurai*'s elder, Shogun 2's "Yari Wall" and the neighbours' one-word swaps among them; no card flavour lines (there is no slot); the age's name is a recorded exception (5.4); the boss is renamed off a film; Danish by a native reader in v1.1 |
| 11. Distinct or cut (GD-1 to GD-6, GD-10) | **yes, watched** | 20 families on 20 troops, one new; G4's watch list; the cross-age look-alikes the judges found are fixed (below) |
| 12. Music with a theme, under the effects (AUD-1 to AUD-7) | **yes, briefed** | the Ageborn motif on a real flute in its own mode with *yo* colour (no *in*-scale riff), jo-ha-kyū sections, drums as period signals (no taiko-ensemble wall), the held breath rationed and never timed to a cut, music under the effects, variants for frequent sounds, no voiced words |

**GD-5's check: every troop's role in five words** (sorted, no two alike):

| Card | Role | Card | Role |
|---|---|---|---|
| Bamboo Bearer | bamboo stops bullets and arrows | Pike Pair | two long pikes hit first |
| Banner Taker | each kill widens his sweep | Pot Lobber | lobs splash pots over shields |
| Castle Lord | rides through small troops | Province Breaker | heavy shot from very far |
| Conch Signaller | signals advance: faster, harder | Rice Steward | sends porters to soak cuts |
| Far Shot | high arcs from far back | Stirrup Spear | charges after a clear run |
| Foot Samurai | cuts first, spoils the swing | Teppō Gunner | ball through armor and behind |
| Gate Mallet | smashes shields and armor cuts | Wall Miners | dig under, surface at gate |
| Horo Rider | rides past shooters to base | War Kite | fire pots burn shield walls |
| Lineage Reciter | keeps cutting one armored foe | Whistle Archer | marks targets for long bows |
| Naginata Guard | slows legs, stops the charge | Wound Doctor | heals the two most hurt |

**Cross-age look-alikes** (GD-5 across neighbours that share two-age windows):

- **Fixed in this pass:** the Teppō Gunner was Gunpowder's Wall Gunner one age early (Rare Anti-heavy, Aimed Shot, ×3,
  the same numbers scaled): it pierces now, with no aim, and pays for pierce and air hits with 180 HP and a 2.6 s
  reload (about 11% under the Wall Gunner's damage per second scaled to P 1.57). The Stone Drop was the Pitch Cauldron
  scaled by P (14 → 16 per 0.5 s to four): it drops one heavy stone every 2.0 s on at most two leaders, with a 0.3 s
  stun. The Gun Loophole was the Carronade scaled by P (66 → 57 per
  2.5 s): its ball now goes on through. The Rake Hook was the Grapple Crane scaled by P (68 → 79 per 5.0 s, drag 100):
  the Rare slot is the Long Gallery's line instead. Water Chestnuts at 3 × 63 were Wolf Pits scaled by P: now six small
  charges. "Ōzutsu" is an Age of Empires IV unit name. Rolling Logs echoed Stone's Log Roller. The Falconer's air summon
  had no war use in the period and no melee answer in `w2.medieval`.
- **Kept as the A5.7 template, each with its own object, sound and numbers:** the siege-range artillery Epic (the
  Mangonel, the Province Breaker's breech-loader on a trestle, the Bronze Cannon on wheels); the arc turret (Trebuchet,
  Bomb Sling, Sea Mortar); the L5 snare, the s1 stun and the L3 lane volley powers (Caltrops and Flooded Paddies; Great
  Bell, Big Drum and Cannon Salute; Longbow, First Arrows and Rocket Volley); the cloud family (Gunpowder's Common
  starter Smoke Screen; here the larger, longer Epic Morning Fog with no damage boon).
- **Kept, different job in the same slot:** the Rice Steward and Medieval's Kennel Master are both Rare summoners of
  two: hounds leap the front and hunt in a Pack, Rice Porters march slowly and soak a first cut or an aimed shot. The Pot
  Lobber (a Common anti-clump lob) and Gunpowder's Grenadier (a braced Rare Anti-heavy lob) throw round bombs for
  opposite targets. The Wall Miners and Industrial's Sapper share Tunnel two ages apart and never meet in a two-age
  window.

### 10.2 Questions for the owner (only real decisions)

1. **May the boss be renamed, and to what?** The plan you approved (D4) called her Lady Kaede, but that is the villain
   of a famous samurai film (*Ran*, 1985), and the game must not borrow names. **Recommended: Lady Angler**, who
   "fishes" for your heavy troops with a fake retreat and an ambush. The other choice: **Lady Lacquer**, after the
   age's black lacquer and her patience.
2. **Who reads the age for cultural respect before it ships?** Nothing may cost money, so no paid reader.
   **Recommended:** a person with a Japanese background you know, who will spend about an hour on the names, a contact
   sheet of the troops and scenes, and a minute of the music; we send a short page before release and fix what they
   find. Without one, we ship on a written self-review against named sources and say so in the release note.

Decided in this pass, inside the approved recommendation, and only reported: the keyword is "First Cut"; the war kite
flies above its crew on a line, so Gunpowder's balloon stays the first air unit; the pikes are a pair (the squad rule);
the starter Anti-heavy pierces instead of aiming; the rice porters replace the falcons; the base keeps its plinth when
it falls. Changed after the adversarial review, also only reported: the renames of 5.1 (Bamboo Bearer, Stirrup Spear,
Far Shot, Lineage Reciter, Rice Steward and Rice Porter, Levy Recruit, Pikes Down, the base skins, the classic scene
and four level names), the age's name recorded as a copy-guide exception, and Lady Angler's plans for all eight ages.

---

## 11. What this pass took from the drafts

The play-first draft is the base. Both judges named it the winner (38 and 37; combined 75, against 73 for the art-first
and 66 for the identity-first draft), so where they disagreed the winner's choice stands as the recommendation and the
other goes to the owner (the boss's name).

| Topic | Taken | Instead of (and why) |
|---|---|---|
| The keyword | "First Cut", the kind id `draw` (identity, art) | play's "Draw", which is the tied war in `ui.en.json` and part of "Long Draw" |
| The cut's timing | `drawMs` 100 plus A9a's de-phase (art; identity's 1 tick plus the de-phase is the same rule at one tick less) | play's windup 0 and "two ready troops both cut", which brought back the same-tick double KOs that SIM_VERSION 9.0.0 removed |
| When it re-readies | only as the opening swing of a fresh engagement (identity), and only after a 400 ms sheathe with no pending windup and no enemy ground troop within 60 lu (art) | play's mid-fight re-ready, a ×2 and a spoil about every 6.3 s that threatened G8 |
| The counter by reach | the caught rule (identity), widened to a cut still in its windup so a pike's first hit always wins | nothing: a new rule that makes "pikes beat swords" literal |
| State on screen | the pose is the state; the glyph only as a G10 lever (art) | play's "ready" icon on every sheathed samurai, against A18.17.1's one-icon budget |
| Stuns and displacement | play's stun clause kept; knockback, pull and drag dropped (identity) | play's wider clause and art's five-phase machine (a stun returning a sheathe to drawn) |
| The age's gun | the Teppō Gunner with Pierce (identity) | play's Aimed Shot (the Wall Gunner's twin) and art's Common Matchlock (the Crossbowman's) |
| The summoner | identity's summoner idea, recast after review as a provisions officer (Rice Steward) and his Rice Porters; identity's Village Headman with bamboo-spear Farmers was *Seven Samurai*'s picture | play's Falconer and its goshawks (invented war hawks, an air summon in an age with no flyer) |
| The kite | tethered, above its crew on a catenary, at most 130 lu up, falling like a leaf (art) | play's kite "above and ahead" (two winds), identity's free-flying gunship |
| Scenes | The Stone Haulers (play's and art's Castle Terraces, renamed off Medieval's Castle Hills), Cedar Pass (identity and art, without a tea hut), The Water Siege (art, replanned from a plan view, its curtain camp replaced by bag gangs and watch huts) | play's Ford of Banners (a second curtain camp) and Kite Dunes (a kite gimmick on later customs) |
| Base | the Tenshu, art's collapse (the plinth survives) and evolve morph; identity's awake shachi on Fish on the Ridge | play's generic collapse kit |
| Base skins | Earth and Timber, Curtain Camp, Fish on the Ridge (the drafts' Mountain Fort, Commander's Hill and Golden Keep, renamed off generic adjective-and-noun names) | play's Water Castle (a second lake castle beside The Water Siege); art's Heron Keep and Crow Castle (the nicknames of real castles) |
| Troop skins | Scarecrow, Paper Horse (play), Festival Doll (art) | play's Ink-Wash Lord (another game's brush style against A11's cutout look) |
| The Legendary heavy | the Banner Taker: an armored lord at a heavy's height whose pole of captured banners carries him into the Legendary band, the banners as the Rampage tell (identity's device, our object) | play's Rearguard, "a giant with a sword longer than he is tall" (TABS's Samurai Giant) and a name at odds with its mechanic; identity's gourds (a real lord's standard) |
| The Castle Lord's helmet | a crest of our own; his cues are the crest, the big horse and the signal baton, and the tall pole is the Banner Taker's alone | the catfish-tail kabuto (a famous lord's helmet) |
| The Epic turret | Fence Volley, reworded as massed matchlocks | "Three Ranks" and any claim that the doubted three-rank rotation won Nagashino |
| Respect | identity's cliché ledger merged with art's respect sheet; the ground-ring crest on every banner; real lacing styles as team colours | prose promises |
| The General | Lady Angler's rules (play), "After you." (identity) and "Ah, a nibble." (this pass: identity's "Tea first?" was a fourth tea touch); Lady Lacquer as the owner's other choice | "decided and only reported" (identity); play's "Patience. Something always bites." (it explains the joke) |
| Music | jo-ha-kyū, the hishigi cry, the conch (identity); the ration rule (art); the Dawn March motif on shinobue (play) | identity's new nōkan theme (AUD-3); koto and shakuhachi (item 15); voice calls |
| Art process | the pilot gate, the Blender reuse table, the motion notes (art) | modelling all 20 before anyone sees three |
| Copy and map | identity's L1 and L6 names (no card flavour lines: cards have no slot); Kakinoki Kinsuke for the kite legend; art's harbour with a carrack | play's L3 tea bowl (one tea level is enough) and the "Paddy" surnames |
| Gates | art's `cut_charge` (now a reported tell scenario), `cut_bait` (now at equal gold, with a control arm), `cut_brace`, `cut_shoot`, `draw_hold`; identity's `draw_reach`; play's `mono_draw`, `spot_ball` and the 15-point bait check | |
| Resolved here, not in any draft | the Province Breaker (AoE IV's "Ozutsu"), the Long Gallery (the Rake Hook's slot), the Gun Loophole's pierce (the Carronade's twin), six-charge Water Chestnuts (the Wolf Pits' twin), Pikes Down (Stone's Log Roller), Barracks Row (Muster repeats next door; frees the curtain camp for a base skin), the Conch and the War Fan at +20% pace (the A18.2 speed cap), the camp levy at 35% (play said 40%; `economy.fort.levyHpBp` is 3,500), the Foot Samurai at 27 damage (G8's margin); after review: the Stone Drop's own shape (the Pitch Cauldron's twin), the Teppō Gunner's stat budget, the Stirrup Spear's and Castle Lord's counters at equal gold | |

---

## DESIGN text to add

For the lead, to paste once item 15's merge text (its 5.14) is in. Each block names its section; "replace" and "add"
say what to do. Numbers are starting values, as everywhere in A18.17.

**A17.8, power scale table (add the row; Gunpowder to Future move one index up; Gunpowder's step becomes ×1.16).**

| Index | Age | P | P (bp) | Base max HP | Step from the previous age |
|---|---|---|---|---|---|
| 3 | Samurai | 1.57 | 15,700 | 12,560 (8,000 × P, as `ageScale`) | ×1.16 (half step) |

Add under the table: "The Samurai Age (owner decision 2026-12-24, queue item 15) sits at √(1.35 × 1.82) ≈ 1.57, so
Medieval to Gunpowder becomes two half steps (×1.163, ×1.159) and every step from Stone to Modern is a half step; the
Future is the one ×1.35 leap. `ageScale.shogun = { id: 'shogun', index: 3, pBp: 15700, baseHp: 12560, xpToNext: 800 }`
(the fallback no window uses). Its cards, turrets and numbers: A17.19."

**A18.3.4, format table (replace the Full War and Last Base Standing rows' "7" with "8"; add the note).**
"Since the Samurai Age (queue item 15) the Full War and Last Base Standing hold all eight ages, Stone to Future, on the
same clocks. The eight-age window has its own thresholds, `WINDOW_XP_8` = 620, 1,200, 1,350, 1,500, 1,600, 1,650,
1,700 (shorter windows keep `WINDOW_XP`); `WINDOW_CLOCKS[8]` takes the seven-age row and length 7 leaves the table. The
Samurai Age arrives about 4:10-4:30 in and the Future about 10:45-11:00 (to measure: the window costs 9,620 XP against
the seven-age window's 9,150, whose last age arrived about 10:20; the lever for 10:20 is the last thresholds); each
middle age lasts about 90 s. The Standard War (Medium) is Stone to Gunpowder, on its own thresholds, so the evolves stay
about 1:10, 2:50, 4:35 (the Samurai Age) and 6:25-6:45 (Gunpowder, to measure): Industrial leaves it, and the Daily and
Conquest follow. Plate lines: "8
ages · up to 17½ min" and "8 ages · no clock"."

**A18.8.1, the target list (replace the Shogun row and the note under the table; the list is twelve ages after item
15's merge, so Samurai keeps its place, # 6, between Medieval # 5 and Renaissance # 7).**

| # | Age (id) | Theme | P | Status | Signature mechanic |
|---|---|---|---|---|---|
| 6 | **Samurai** (`shogun`), shown as "Samurai Age" | Japan's warring states (about 1467-1600): from the sword to the first volley guns | 1.57 | new, after signatures drop 3 (owner decision 2026-12-24; D4 yes) | The First Cut: ready swordsmen strike first |

"The Samurai Age takes the slot the Cosmic Age's merge into the Future frees (queue item 15); it sits at √(1.35 ×
1.82) ≈ 1.57, so the old split of Medieval to Gunpowder in three (Shogun 1.49, Renaissance 1.65) no longer holds. If
the Renaissance is ever built it sits at √(1.57 × 1.82) ≈ 1.69 (its row's P changes to 1.69, still unscheduled). Its
design is `docs/design-history/item15-samurai-age.md`."

**A18.8.3 (add).** "The Samurai Age is built behind its own content switch after signatures drop 3's switch-on, its art
in the next art round beside drop 3, with a pilot gate (the body kit, three Common starters and the base on a contact
sheet, judged by the owner before the other troops are modelled). It ships with every signature from its first day,
the eight-age Long War and one save version that grants its starter kit."

**A18.7.5, teaching (add the row).**

| Where | New thing |
|---|---|
| Samurai L1 | **First Cut**: "First cut: a ready samurai strikes first. Let a cheap troop take it." |

**A18.7.6, boss Generals (replace the Shogun row; remove "Lady Kaede" from DESIGN).**

| Region | Boss | Style | New? |
|---|---|---|---|
| Samurai | Lady Angler (owner question; or Lady Lacquer) | Lure and ambush: gives ground to draw your Heavies onto pikes and guns, rises from the grass behind your shooters, pushes right after your evolve | new (personality `ambush`) |

**A18.7 region note (add after A18.7.1).** "The Samurai region (`wp.shogun.l01`-`l10`, `s1`, `s2`) is inserted between
Medieval and Gunpowder: base tier III, bot level 4, relief Power Hour, ramp Sudden Siege, L3's Rare the Wound Doctor,
the boss's Epic the War Kite, a Silver boss capsule, the Arrow Slit as the boss turret, side nodes Madame Tempest (the
Big Drum) and Mama Moss (the Horse Fence), the Covered Pit at 20 stars. Next door the Gunpowder region's two-age
windows become `w2.shogun`, its Lieutenant `short.medieval` and its boss `w4.bronze`."

**A11, age palettes (add the row) and bases (add "Tenshu (Samurai)" after "Keep").**

| Age | Large-area colours | Accents |
|---|---|---|
| Samurai | lacquer black #23201F, aged cedar #6E5644, undyed hemp #C9BFA8, plaster white #ECE7DB, iron grey #5C6066, faded indigo-grey #4A4E58, plum #4E3247, muted lacquer red #6E4A44, pale old gold #B5A67F (gilt) | gold leaf #C9A54A, vermilion #B5482F, persimmon lacquer #8F4A3E |

Add: "Samurai team zone: the back banner (sashimono) in the team colour with the side's ground-ring shape as its white
crest (a circle for you, a diamond for the enemy), and the armor lacing a value step darker. No hand shields. The Tenshu
collapses tier by tier and leaves its curved stone plinth standing (`base_debris_tile` over `base_break_stone`)."

**A13, arrangements (add the row) and the evolve list (add `evolve_fanfare_shogun`).**

| Arrangement | Instruments |
|---|---|
| Samurai | the Dawn March motif on shinobue in its own mode with *yo* colour (no *in*-scale riff), over the shime-daiko pulse and one big signal drum (jindaiko), biwa carrying the clash with the flute, the nōkan's high cry at phrase ends, conch stingers; layers by jo-ha-kyū; no massed taiko-ensemble wall; a held half-beat rest before the big drum at most once in 8 bars, never timed to a cut; no voices |

**A18.17.2, families table (add the row).**

| Family | Kind | Drop | Cards (signature) |
|---|---|---|---|
| **First Cut** | `draw { readyMs, sheatheMs, multBp, drawMs, clearLu }` | drop 3's contract pass; content with the Samurai Age | Foot Samurai |

**A18.17.12, raider safeguards (replace the order).** "The hold-back order, in age order: 1. Torch Runner, 2. Thracian
Raider, 3. Brigand, 4. Horo Rider (Samurai), 5. Powder Monkey, 6. Dispatch Rider."

**A18.17.18 (new): The Samurai Age, signatures from its first day.**

"**Status.** Designed 2026-12-24 (`docs/design-history/item15-samurai-age.md`), built behind its own switch
(`contentFor({ shogun: true })`) after drop 3's switch-on. Drop 1's and drop 2's rules hold; this section adds one kind.

| Kind | Data | Rule | B3 place |
|---|---|---|---|
| **First Cut** | `AbilityDef` `draw { readyMs: 6,000, sheatheMs: 400, multBp: 20,000, drawMs: 100, clearLu: 60 }`; `UnitState.draw { phase, tick }`; `Observation.units[].ready`; events `drawCaught`, `drawSheathe`, `drawReady`, and `draw` on `attackStarted` and `hit` | ready at spawn; a ready troop's attack 0, starting as the first swing of a fresh engagement (A9a's test) on an enemy troop (never a fort or the base), is a cut: windup `drawMs` plus A9a's de-phase wait, interval unchanged, spent from its start; it lands × `multBp` on the first-hit path (Brace ignores it; first-hit research never adds) and, after all damage, spoils the target's pending windup by Shove's path; a cut and an enemy melee impact on its troop that fall on the same tick resolve the cut first; the spoil reports as Shove's zero-length `knockback { spoiled: true }`; a melee impact (range under `meleeRangeLu`) on a ready troop or a pending cut spends it (a pending cut lands plain); a stun on a ready troop spends it; knockback, pull and drag do not touch it; a spent troop sheathes once `readyMs` has passed, with no pending windup and no enemy ground troop within `clearLu`, for `sheatheMs` (no attack), then is ready; two ready troops meeting: one cuts first, by A9a's hash; a Draw troop is a melee ground troop with no squad, formation role, cleave, splash or pierce; 10,000 < `multBp` ≤ 20,000; a camp levy never has it (`levyUnit` builds levies with `abilities: []`) | the sheathe in step 6; the cut test and windup in step 8; the bonus, the spoil and the caught test in step 13 |

**The roster** (starting values; G1 sets the final ones):

| Card | Family and numbers | Named counters |
|---|---|---|
| Foot Samurai (C Infantry, starter; 240 HP, 27 per 1.0 s) | First Cut | Pike Pair, Whistle Archer, Pot Lobber |
| Whistle Archer (C Ranged, starter) | Spotting: mark 1,000 bp for 2 s | Bamboo Bearer, Stirrup Spear, Far Shot |
| Stirrup Spear (C Heavy, starter) | Momentum: run-up 140, +50% pace, ×2, knockback 30 | Naginata Guard, Teppō Gunner, Pike Pair (a ready Foot Samurai spoils the charge swing but loses the fight: a tell, not a counter) |
| Bamboo Bearer (C Infantry) | Cover (bamboo: `bullet`, `pierce`), 60 lu, 2,500 bp | Pot Lobber, Gate Mallet, Far Shot |
| Horo Rider (C Infantry) | Raider | Foot Samurai, Pike Pair, Bamboo Bearer |
| Pike Pair (C Infantry, squad ×2) | Reach: range 70 | Pot Lobber, Gate Mallet, Stirrup Spear |
| Pot Lobber (C Ranged) | Lob | Stirrup Spear, Far Shot, Whistle Archer |
| Gate Mallet (C Heavy) | Shatter | Teppō Gunner, Naginata Guard, Lineage Reciter |
| Teppō Gunner (R Anti-heavy, starter; 180 HP, 40 per 2.6 s) | Pierce: 2 within 60 lu; Brace, ×3; hits air | Bamboo Bearer, Foot Samurai, Whistle Archer |
| Naginata Guard (R Anti-heavy) | Snag: slow 3,000 bp for 2 s; Brace, ×3 | Foot Samurai, Whistle Archer, Pot Lobber |
| Wound Doctor (R Support) | Heal: 47 HP/s, two targets, 160 lu | War Kite, Far Shot, Stirrup Spear |
| Conch Signaller (R Support) | War Cry: every 11 s, eight allies, 190 lu, +20% pace and +15% damage for 4 s | Far Shot, Province Breaker, War Kite |
| Rice Steward (R Support) | Summon: a Rice Porter every 8 s, at most two | Pot Lobber, War Kite, Far Shot |
| Far Shot (R Long range) | Long range: 435, min 90 | Stirrup Spear, Province Breaker |
| Province Breaker (Epic) | Siege range: 590, min 150, 5.0 s, splash 50 | Stirrup Spear, Lineage Reciter |
| Wall Miners (Epic) | Tunnel (drop 2's numbers) | Foot Samurai, Pike Pair, Gate Mallet |
| War Kite (Epic) | Burn: 1,500 bp for 3 s | Stirrup Spear, Far Shot, Lineage Reciter |
| Lineage Reciter (Epic) | Focus: 3,000 / 25,000 / 2,000 | Pike Pair, Teppō Gunner, Naginata Guard |
| Castle Lord (Legendary) | Overrun: medium, 5,000 bp, 2 s | Naginata Guard, Teppō Gunner, Gate Mallet |
| Banner Taker (Legendary) | Rampage: 1,000 bp a kill, two stacks, +1 target | Teppō Gunner, Naginata Guard, Lineage Reciter |

**Memberships:** `cover` Bamboo Bearer; `reach` Pike Pair; `charger` Stirrup Spear (the Shield Wall, the Phalanx and the
Wedge). **Coverage:** a new material row, green bamboo, stops `bullet` and `pierce` (the steel set). **Tells:** the
pose is the state (sheathed: no blade showing; spent: a bright blade line), no state icon (a hilt glyph is the G10
fallback lever), the cut a crescent with a heavy-tier hit-stop and a 2 px kick for the player's own cuts, the sheathe a
true 400 ms clip. **Versions:** inert until used; a golden after drop 3's plays the kind on a fixture copy
(`tests/fixtures/shogun.ts`); `SIM_VERSION` by the drop policy. **Gates:** G1-G10 on the age's roster in `w1.shogun`,
with the scenarios `draw_reach`, `cut_shoot`, `cut_bait` (at equal gold) and `cut_brace`, the reported tell scenario
`cut_charge` (the charge swing spoiled in ≥ 95% of runs), the proxies `mono_draw` ≤ 35%, `draw_hold` within `flag_ball`
+ 2, `spot_ball` within +2 of `longrange_ball`, and the bait check (gold equal in both arms, into four ready Foot
Samurai; the bait's gain with the cut minus its gain with the Draw kind off ≥ 15 points). Levers: `multBp`, then the
Foot Samurai's HP or damage, for G8 and the duel rows; `readyMs`, then `clearLu`, for the held-ball and wave rows. The
eight-age Long War and the Medium War rows of item 15 5.10."

**B15 and a new B15.5, the Samurai amendment (add).** "With drop 3's contract pass, inert on content without them:
`SignatureFamily` gains `draw`; `AbilityDef` gains `{ kind: 'draw'; readyMs; sheatheMs; multBp; drawMs; clearLu }`;
`UnitState.draw` (hashed only when present); `Observation.units[].ready`; `SimEvent` gains `drawCaught`, `drawSheathe`
and `drawReady`, and `attackStarted` and `hit` gain an optional `draw` (a spoiled windup reports as Shove's zero-length
`knockback { spoiled: true }`, no new `hit` field); `PendingAgeId = 'shogun'` and `PendingGeneralId = 'angler'` name the
overlay's age and General, and the per-age tables the overlay reads are keyed by `AgeId | PendingAgeId`. `Personality`
gains `ambush` with the AI work (no live General names it). In the switch-on commit only: `AgeId` gains `shogun` (index
3; Gunpowder to Future move one up) and `GeneralId` gains `angler`, the pending ids fold into them, and the live
`ageScale`, `AGE_LIST`, the generated windows and the save's `AGE_IDS` gain the age, the mirror of the merge's
`RetiredAgeId`."

**A17.19 (new, at the end of A17): Samurai Age (P 1.57).**

"Theme: Japan's warring states, about 1467-1600, from the sword to the first volley guns. Raw file:
`src/content/raw/shogun.ts`. Signatures: A18.17.18. Powers: A5.7; forts: A16.14.4.

| Slug | Name | Rar | Role | Cost | HP | Damage / interval | Range | Speed | Size | Hits | Tags | Traits and abilities |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| foot_samurai | Foot Samurai | C | Infantry | 50 | 240 | 27 / 1.0 s | 18 | 70 | S | G | light bio melee | Slash, Blunt. First Cut (A18.17.18); starter kit |
| whistle_archer | Whistle Archer | C | Ranged | 75 | 149 | 30 / 1.6 s | 235 | 65 | S | G+A | light bio ranged | Pierce. Spotting: hits mark +10% damage taken for 2 s; own `minRange` troops reach a marked foe from 100 lu further; starter kit |
| stirrup_spear | Stirrup Spear | C | Heavy | 150 | 880 | 62 / 1.5 s | 18 | 60 | L | G | armored bio melee | Pierce. Momentum: run-up 140 lu on Charge, +50% pace, next hit ×2 and 30 lu knockback; charger; starter kit |
| taketaba_bearer | Bamboo Bearer | C | Infantry | 50 | 265 | 22 / 1.0 s | 18 | 60 | S | G | light bio melee | Pierce, Blunt. Cover, green bamboo (`bullet`, `pierce`): it and own troops within 60 lu behind take 25% less from those shots fired straight at them |
| horo_rider | Horo Rider | C | Infantry | 50 | 230 | 30 / 1.0 s (60 vs base) | 16 | 105 | M | G | light bio melee | Slash. Raider |
| pike_pair | Pike Pair | C | Infantry | 50 (25 each) | 140 each | 17 / 1.2 s each | 70 | 70 | S | G | light bio melee | Pierce, Blunt. Squad ×2 (1 pop each); Reach; reach formation |
| pot_lobber | Pot Lobber | C | Ranged | 75 | 150 | 34 splash r35 / 2.2 s | 170 | 65 | S | G | light bio ranged | Blast, arc. Lob |
| gate_mallet | Gate Mallet | C | Heavy | 150 | 840 | 58 / 1.6 s | 20 | 55 | L | G | armored bio melee | Blunt. Shatter |
| teppo_gunner | Teppō Gunner | R | Anti-heavy | 100 | 180 | 40 / 2.6 s (windup 50%) | 230 | 65 | M | G+A | light bio ranged | Bullet; Pierce 2 within 60 lu; ranged Anti-heavy mods (armored and mech ×3, Legendary ×2, light ×0.5); priority armored; Brace; starter kit |
| naginata_guard | Naginata Guard | R | Anti-heavy | 100 | 340 | 38 / 1.2 s | 30 | 70 | M | G | light bio melee | Slash; melee Anti-heavy mods; priority armored; Brace. Snag: hits slow 30% for 2 s |
| wound_doctor | Wound Doctor | R | Support | 110 | 205 | 13 / 1.2 s | 150 | 65 | S | G+A | light bio support ranged | Heals 47 HP/s split between the 2 lowest-HP% allies within 160 lu; followSupport; Age Unlock Rare |
| conch_signaller | Conch Signaller | R | Support | 110 | 205 | 13 / 1.2 s | 150 | 65 | S | G+A | light bio support ranged | War Cry every 11 s: up to 8 allies within 190 lu +20% move and +15% damage for 4 s; followSupport |
| rice_steward | Rice Steward | R | Support | 110 | 210 | 13 / 1.2 s | 40 | 65 | S | G | light bio support melee | Blunt. Summon: a Rice Porter every 8 s (first at 2 s), at most two; followSupport |
| far_shot | Far Shot | R | Ranged | 75 | 160 | 72 splash r35 / 2.8 s (36 vs base) | 435 (min 90) | 60 | S | G | light bio ranged | Pierce, arc. Long range |
| province_breaker | Province Breaker | E | Artillery | 200 | 480 | 96 splash r50 / 5.0 s (24 vs base) | 590 (min 150) | 45 | L | G | light mech ranged | Blast, arc. Siege range |
| wall_miners | Wall Miners | E | Siege | 200 | 440 | 185 vs base / 2.0 s (10 vs units) | 12 | 80 | M | G | light bio melee | siegeOnly. Tunnel (A18.17.17: dig 1 s, surface 40 lu before the gate after a 1.5 s telegraph) |
| war_kite | War Kite | E | Artillery | 200 | 420 | 40 splash r40 / 2.0 s (20 vs base) | 210 (min 60) | 50 | L | G | light bio ranged | Blast, arc from the kite; Burn 15% a second for 3 s, heals ×0.5; the ground crew carries the HP bar and the ring |
| lineage_reciter | Lineage Reciter | E | Skirmisher | 200 | 760 | 44 / 0.9 s | 18 | 75 | M | G | armored bio melee | Slash; priority armored. Focus: +30% a hit on the same target, up to ×2.5, reset 2 s |
| castle_lord | Castle Lord | L | Heavy | 350 | 1,700 | 95 / 1.5 s | 22 | 55 | H | G | armored bio melee legendary | Pierce. Overrun: small and medium troops without Brace do not stop him; each he passes takes 50% of his blow (once per 2 s) and loses its windup |
| banner_taker | Banner Taker | L | Heavy | 350 | 1,550 | 78 / 1.8 s, cleave 2 (reach 35) | 24 | 45 | H | G | armored bio melee legendary | Slash. Rampage: each kill +10% damage and +1 cleave target, two stacks (2 → 4) |

Hidden: `rice_porter` (Rice Porter, the Rice Steward's summon: 120 HP, 12 / 1.0 s blunt, range 24, speed 70, small,
`light bio melee`, cost 0, no pop, no bounty, always marches, `aiValue` 18) and `ashigaru_levy` (Levy Recruit, the
Barracks Row levy: 35% of the Foot Samurai, 84 HP and 9 / 1.0 s, no abilities).

| Slug | Turret | Rar | Cost | Damage / interval | Range | Hits | Notes |
|---|---|---|---|---|---|---|---|
| arrow_slit | Arrow Slit | C | 150 | 46 / 1.5 s | 370 | G+A | Single target; starter |
| stone_drop | Stone Drop | C | 175 | 60 / 2.0 s | 130 | G | Gate zone r130; at most 2 targets; each stunned 0.3 s; starter |
| gun_loophole | Gun Loophole | C | 175 | 50 / 2.5 s | 330 | G | Bullet; pierce 2 within 60 lu; nearest armored ground enemy first, else the front |
| bomb_sling | Bomb Sling | R | 250 | 128 splash r50 / 4.5 s | 480 (min 150) | G | Arc |
| long_gallery | Long Gallery | R | 250 | 40 / 2.5 s | 320 | G | Line: the five ground enemies nearest your gate within 320 lu |
| fence_volley | Fence Volley | E | 250 | 66 / 3.0 s | 360 | G+A | Bullet; the frontmost enemy and up to two within 80 lu behind it; each stunned 0.4 s |
"

**A5.7, Age Powers (add the block after Medieval's).**

"**Samurai Age (P 1.57; Infantry 251, Heavy 879; Epic Province Breaker 480)**

| Slug | Name | Slot · family | Rar | Source | Cost · reload · telegraph | Cap | Effect | Per unit | FX · sound |
|---|---|---|---|---|---|---|---|---|---|
| `powder_pots` | **Powder Pots** | Home · bombard | C | S | 125 · 40 s · 1.0 s | 3 | barrage: 16 clay pots over 2.5 s, zone 450, 95, r35, ±20, even, ground only | ~228: 91% / 26% | `proj.clay_pot` · `pw_powder_pots` |
| `flooded_paddies` | **Flooded Paddies** | Home · snare | R | WP L5 (Road 1,100) | 75 · 30 s · 1.0 s | 6 | field: zone 300, 8 s (16 pulses), ground only; each pulse 6 damage and snare 40% for 1.0 s | 96: 38% of Infantry | `fx.paddy_water` · `pw_paddies` |
| `pikes_down` | **Pikes Down** | Home · sweep | E | WP L9 (Road 1,200) | 125 · 40 s · 1.0 s | 2 | sweep: zone 250 over 1.0 s, 233 once per ground enemy touched, ground only | 233: 93% / 26% | `fx.pikes_down` · `pw_pikes_down` |
| `big_drum` | **Big Drum** | Home · stun | E | WP s1 (Road 4,350) | 75 · 35 s · 1.0 s | 5 | field: zone 350, one pulse, ground only: 60 and a 2.0 s stun | 60 and 10 d·s at the cap | `fx.drum_ring` · `pw_big_drum` |
| `tall_grass` | **Tall Grass** | Field · drop | C | S | 150 · 60 s · 1.0 s | - | paradrop: three ready Foot Samurai at the player's Foot Samurai level, 150 lu beyond the enemy's frontmost ground unit (p ≤ 1,850; p 1,000 without one); summoned, no pop, no bounty | three troops | `fx.grass_rise` · `pw_tall_grass` |
| `war_fan` | **War Fan** | Field · rally | R | Road 300 | 75 · 30 s · 0.5 s | 8 own | buffAll: your 8 frontmost units +30% damage, +15% attack speed and +20% move speed for 12 s | within the A18.2 caps | the rally glow · `pw_war_fan` |
| `first_arrows` | **First Arrows** | Field · lane volley | R | WP L3 (Road 3,600) | 50 · 25 s · 1.0 s | 8 | field: one pulse, zone L, 72 to the 8 hittable enemies nearest your gate, ground and air | 72: 29% of Infantry | arrows from the `power.fx.<id>.hit` rule · `pw_first_arrows` |
| `morning_fog` | **Morning Fog** | Field · cloud | E | WP L7 (Road 1,150) | 100 · 40 s · 1.0 s | 8 | cloud: zone 450 for 8 s; enemy ranged and turret attacks fired from or into it miss 50% (sim RNG, as Smoke Screen); no damage boon | no damage | `fx.fog_bank` · `pw_fog` |
"

**A16.14.4, Roster (the heading becomes "Roster (38 cards, 9 levies; L1)"; add the row after Medieval and the
variants note).**

| Age | Wall (Common) | Tower (Epic) | Camp (Rare) → Levy | Trap (Rare) |
|---|---|---|---|---|
| Samurai | Earthen Wall (`earthen_wall`) 880 | Corner Tower (`corner_tower`) 440, 45 / 1.6 s, r235 | Barracks Row (`barracks_row`) 528 → Levy Recruit (`ashigaru_levy`) 84, 9 | Water Chestnuts (`water_chestnuts`): 6 × (30 and 30% slow 2 s) |

"**Samurai variants (queue item 15):** Horse Fence (`horse_fence`, Common wall, 175 gold, 880 HP; cover: own ground
units within 60 lu behind it take 20% less from attacks with range ≥ 100; War Path Samurai s2, Road 4,350) and Covered
Pit (`covered_pit`, Rare trap: 1 × (200 and 60% slow 3 s); the Samurai 20-star milestone, Road 4,350). Bots bring the
age's first wall by id, the Earthen Wall, so the Horse Fence is no bot pick."

**A6.3, arenas and the Trophy Road (replace).** In the arena table: Arena 1's drop pool "Stone to Samurai (4 ages: Stone,
Bronze, Medieval, Samurai), no random Legendaries"; Arena 2's pool "Stone to Modern (7 ages)" and its gate rewards gain
a Gunpowder Age Unlock beside Industrial's and Modern's (a player past that gate owns Gunpowder's cards and needs none).
The Trophy Road paragraph: "71 nodes: every 50 trophies from 50 to 2,000, every 100 from 2,100 to 5,000, and one node at
4,350, the Samurai region set tile (970 Amber, the Big Drum, the Horse Fence and the Covered Pit), the one node off the
step, kept between Medieval's 4,300 and Gunpowder's 4,400 tiles for the region order." The Samurai items: the War Fan
beside Broadside on 300; Flooded Paddies, Morning Fog and Pikes Down beside Gunpowder's powers on 1,100, 1,150 and
1,200; the fort set (Barracks Row, Water Chestnuts, Corner Tower) beside the Amber and the Sandstorm on 2,400; First
Arrows on 3,600. `content/test/meta.test.ts` changes with it.

**A18.7.8, rewards (replace in the Fort unlocks row).** "The Fort slot unlock grants the 9 walls and the Stone Camp,
Trap and Tower. … Trophy Road fallback: one fort set per region on the plain nodes 2,200, 2,300, 2,400, 2,500, 2,700,
2,900, 3,100 and 3,200 (Samurai on 2,400); whichever comes second pays 60 Amber."

**B8, save (add).** "**Samurai migration (queue item 15; the next free save version after the merge's).** Additive and
idempotent, after the pre-version backup: grants the Samurai starter kit at L1 (Foot Samurai, Whistle Archer, Stirrup
Spear, Teppō Gunner, Arrow Slit, Stone Drop, Powder Pots, Tall Grass) and, where the Fort slot is open, the Earthen
Wall; writes the Samurai starter loadout into every preset (save v2's pattern); and, in save v7's pattern, grants every
new Road item on a node already in `trophies.roadClaimed` (the War Fan at 300, Flooded Paddies, Morning Fog and Pikes
Down at 1,100, 1,150 and 1,200, First Arrows at 3,600, and the 2,400 fort set where the Fort slot is open), an item
already owned paying 60 Amber once. `AGE_IDS` gains `shogun` in the same version. Fixtures: fresh; a save past 300
trophies; one with the Road claimed to 3,600 and the Fort slot open; one with the slot closed; each asserts no lost id,
no double grant and idempotence."

**A14.1, visual and effect ids (add).** "Samurai (queue item 15): `unit.<slug>` for its 20 troops and `unit.rice_porter`,
`unit.ashigaru_levy`; `turret.<slug>` for its 6 turrets; `power.<slug>` for its 8 powers; `base.shogun` (the Tenshu,
with its collapse kit and `base_debris_tile`) and `backdrop.shogun`; skins `unit.foot_samurai@scarecrow`,
`unit.stirrup_spear@paper_horse`, `unit.castle_lord@festival_doll`, `base.shogun@earth_and_timber`,
`base.shogun@curtain_camp`, `base.shogun@fish_on_the_ridge`; projectiles `proj.whistle_arrow`, `proj.clay_pot`,
`proj.breech_ball`; effects `fx.first_cut`, `fx.spoiled_swing`, `fx.ready_glint`, `fx.draw_caught`, `fx.bamboo_glance`,
`fx.horo_billow`, `fx.kite_line`, `fx.fire_pot`, `fx.pike_beat`, `fx.stone_drop`, `fx.fence_volley_smoke`,
`fx.drum_ring`, `fx.fog_bank`, `fx.paddy_water`, `fx.pikes_down`, `fx.grass_rise`, `fx.banner_raise`, `fx.bale_chaff`."

**Copy guide, age names (replace the section).** "One pattern for all eight: "Stone Age", "Bronze Age", "Medieval Age",
"Samurai Age", "Gunpowder Age", "Industrial Age", "Modern Age", "Future Age"; short forms drop "Age" ("Bronze"). An age's
theme (Hellas, the muskets, the Great War) belongs in its flavour line (`age.<id>.flavour`), never in its name, with one
recorded exception: the Samurai Age, named for its warrior class by the owner's decision of 2026-12-24 (queue item 15),
because "samurai" is the word a player looks for. Do not "fix" it; do not add a second exception."

---

## Sources

- `docs/design-history/item15-merge-future-cosmic.md` (0, 3.2, 3.4, 4.1-4.4, 5, 6.5-6.8): the placement, P, the
  sketch, the eight-age thresholds, the phasing and the effort lines.
- The three drafts and the judges' verdicts in the scratchpad (`samurai/draft-play.md`, `draft-identity.md`,
  `draft-art.md`).
- `docs/DESIGN.md`: A2.7 (the attack cycle), A5.7, A11, A12, A13, A17.8, A17.15, A18.3.4, A18.7, A18.8, A18.9, A18.17
  (with A18.17.14's readings and A18.17.17).
- `docs/signatures/PLAN.md`, `PLAN-2.md` (section 7, the lead's rulings); `docs/decisions.md` (the Dawn March theme);
  `docs/design-history/a18-proposal.md` (the Shogun row, Lady Kaede).
- `docs/copy-guide.md`; `docs/research/ai-tells.md` (Part 6 GD-5, Part 7, Part 8); `docs/art-round/scene-logic-audit.md`
  (the ten causes, the War Path map finding).
- Content read for every number: `src/content/raw/{medieval,gunpowder,stone,bronze,industrial,modern,future,cosmic,
  powers,economy,fortKit,warPath,scenes,baseSkins}.ts`, `src/content/raw/signatures/{drop1,drop2}.ts`,
  `src/content/{rosterShape,ages,generals,names,skins,trophyRoad,dailyModifiers,types,schema}.ts`, `src/core/forts.ts`,
  `src/sim/rules.ts` (the Vanguard), `src/sim/systems/combat.ts` (`firstSwingWait`), `src/i18n/{content,ui}.en.json`.
- Period facts as the drafts' web checks gave them: *Ran* (1985) and Lady Kaede; the kabuki play *Keisei Kogane no
  Shachihoko* and Kakinoki Kinsuke; the arrival of the matchlock at Tanegashima (1543); Kizugawaguchi (1576); the
  Ōtomo's breech-loaders (1576) and their nickname; the flood siege of 1582; Kawanakajima (1561); the open tea gathering
  of 1587; the doubt over the three-rank rotation at Nagashino (1575); the Age of Empires IV and Total War: Shogun 2
  rosters.
- Checked again after the adversarial review (web): *Seven Samurai*'s elder and its bamboo-spear drill; Shogun 2's
  "Yari Wall"; the taketaba carried and set on props or cart shields, with no source for rolling; the nanori as a
  declaration of one's own name and lineage; Nagoya Castle's golden shachi (1612) and the 1782 kabuki play; the castle
  drum tower (taiko-yagura) and its gate signals; shoulder and helmet badges used in place of the back banner in night
  attacks and ambushes; the provisions commissioner (hyōrō bugyō) and village-supplied porters. Code read for the
  review: `src/contracts/{ids,commands,observation,content}.ts`, `src/ai/{controller,forts,personalities}.ts`,
  `src/meta/{trophies,powers,forts}.ts`, `src/save/{schema.ts,migrations/v7.ts}`, `src/sim/{damage.ts,systems/overrun.ts,
  systems/impacts.ts}`, `src/content/{compile.ts,arenas.ts,test/meta.test.ts}`, `src/i18n/{warpath,scenes,tutorial}.en.json`.

---

## Kort resumé til ejeren

**Hvad er det?** Samurai-alderen er Japan i de krigeriske år fra cirka 1467 til 1600, fra sværdet til de første
geværer. Den ligger mellem Middelalderen og Krudtalderen. Den er 16 procent stærkere end Middelalderen, og
Krudtalderen er 16 procent stærkere end den. Den korte krig er som før. Den mellemlange krig går nu fra Stenalderen til
Krudtalderen. Den lange krig har alle otte tidsaldre og varer lige så længe som i dag.

**Sådan spiller den.** Idéen er: den, der er klar, slår først. En samurai med sværdet i skeden hugger først, når en
fjende kommer tæt på. Det giver dobbelt skade, og fjendens slag går tabt. Han hugger kun, når en kamp begynder, og han
stikker først sværdet i skeden igen, når kampen omkring ham er ovre. Du slår ham ved at sende en billig trop ind
først, ved at ramme ham med et langt spyd, før han når frem, eller ved at skyde ham. Det er den eneste nye regel. Alle
andre evner kender spillerne allerede: bambusbundter mod kugler, lange spyd, luntebøsser, der skyder gennem rustning,
minører under muren, en stor papirdrage med ildkrukker og en proviantmester, der sender risbærere frem som lokkemad.

**Kortene.** 20 tropper, 6 tårne, 8 kræfter og 6 forter, fordelt næsten som i Middelalderen. Startkortene er
samuraien, bueskytten med de fløjtende pile, en rytter, der står i stigbøjlerne med sit spyd, og skytten med
luntebøssen. Ingen flyvende tropper: papirdragen hænger i
en snor over sit mandskab på jorden.

**Udseendet.** Sort lak, cedertræ, hvid puds og blommefarve. Guld kun som små detaljer. Holdfarven sidder på
rustningens snører og på det lille flag på ryggen, med en cirkel for dig og en rombe for fjenden. Sådan kunne hærene
faktisk kende ven fra fjende. Basen er et slotstårn på en buet sokkel af sten. Når den falder, styrter trætårnet ned,
og stensoklen bliver stående. Tre baggrunde: et slot over rismarker, et bjergpas med en vejbom og et slot i en sø, som belejrerne
har lavet. Ingen ninjaer, geishaer, templer, skrifttegn eller kirsebærblomster overalt.

**Lyden.** Bambusfløjte, lut og trommer, der giver signaler, med spillets egen melodi. Ingen stor trommeshow-lyd og
ingen "japansk" standardmelodi. Musikken holder vejret et halvt slag, før den store tromme slår, men højst én gang på
otte takter.

**Bossen** er en ældre slotsfrue, der trækker sig lidt tilbage for at lokke dine tunge tropper ind mellem sine spyd og
geværer. Hun er høflig og siger "After you." ("Du først."). Hun får en hærplan for alle otte tidsaldre.

**Tid.** Cirka 51-69 agentdage, og omkring halvdelen er tegninger og animation. Den kommer efter signaturernes del 3.
Først laver vi tre tropper og basen som en prøve, og du ser dem, før resten bliver tegnet.

**Det skal du beslutte:**

1. Bossens navn. "Lady Kaede" er skurken i en kendt samuraifilm (*Ran*), så det navn kan vi ikke bruge. Anbefalet:
   **Lady Angler** ("lystfiskeren"), som lokker dine tropper i en fælde. Den anden mulighed er **Lady Lacquer**
   ("lakfruen").
2. Hvem læser alderen igennem for respekt over for japansk kultur, før den udkommer? Det må ikke koste penge.
   Anbefalet: en person med japansk baggrund, som du kender, og som vil bruge cirka en time på navne, tegninger og
   musik. Ellers laver vi en skriftlig gennemgang ud fra kilder og skriver det i noten til udgivelsen.
