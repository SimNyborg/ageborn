# Item 55, audit 2: the game design and the systems

> Track AUDIT55-DESIGN, 2026-12-25. The second full "AI tells" audit, design share only (art, UI and copy, and audio
> have their own auditors). Read-only: no game file was changed. Tell IDs (GD-1 ... GD-11, X-1 ... X-6) refer to
> `docs/research/ai-tells.md`; T-D1 to T-D3 to the first audit (`item55-ai-tells-audit.md`, 2026-12-08). The scripts
> that produced every number below, and their output, are in `item55-audit-2/design/` (section 5). The live game is
> release R3 on `main` (content hash `7261ed9b`, signature drops off).

## 0. The ten findings that matter most

Ranked by how strongly a player would read each as design without intent, weighted by how often it is met and how
cheap the fix is. Severity: **S1** a player who plays a week notices it and it undercuts a promise the game makes;
**S2** a careful player or a reviewer notices it; **S3** a designer notices it. Costs are rough agent-days.

| # | Sev | Finding | Tells | Fix in one line | Cost |
|---|---|---|---|---|---|
| 1 | S1 | **The "players" Ranked finds bring one of eight decks.** In Arenas 3-7 every found player fields one of exactly 8 troop lists (the 8 Generals' plans), the same lists the player meets as named AI Generals on the War Path, in Conquest and the Daily; in Arena 1 every found player brings the identical five troops. Their plan level is always a whole number equal to the arena ("Plan Lv 3" in Arena 3), next to the player's "Plan Lv 1.0". (D2-01) | GD-7, X-1 | Found players build their own plan from a personality, a favourite and a plausible collection, with card levels that vary around the arena level; their chat temperament follows their play style | 2-3 |
| 2 | S1 | **The Warden is presented as a found player.** In Arena 8, 21% of Ranked matches show a gamer tag with the Player chip and, under it, "Brings all eight Legendaries at level 9." (D2-02) | GD-11, honesty | The Warden never comes through the search; in Ranked he is an announced boss match with his AI label | 0.5 |
| 3 | S1 | **Price by slot.** 166 units use 8 gold costs. Every Epic costs 200, every Legendary 350, every Common infantry 50, every Ranged Common 75, in all eight ages; train times follow the same slots. Gold, the one number a player weighs on every tap, says nothing about the card. (D2-03) | GD-4, GD-5, GD-6, X-6 | Each card gets its own price inside a band around its slot price, tuned by the gates, so cheap swarms, dear elites and "the cheapest answer" exist | 3-5 |
| 4 | S2 | **Generals that are the same General.** Ada & Ivo's only signature is "two portraits on one bot"; their weights are 14 points from Rook's (both "counters"); 7 of 9 plans share the same three Commons in every age, and two Generals share 24-40 of their 56 troops. (D2-04) | GD-7 | One rule per General that a player can name and play against; plans built around it | 3-4 |
| 5 | S2 | **The War Path is one ten-level template stamped eight times.** Roles called "feature" and "puzzle" have no feature or puzzle, names promise what the level does not hold ("Drone Swarm" against a plan without drones, "Gear Puzzle", "Night Offensive"), 62 of 96 levels pay exactly 40 Amber, 12 of 80 teach anything. (D2-05) | GD-5, GD-10, GD-11 | Three authored levels per region built from existing tools; the rest renamed to what they are or cut | 4-6 |
| 6 | S2 | **A win pays almost what a loss pays.** The Sundial Capsule comes win or lose; in a scripted first week a win paid 21 Amber and a loss 16, and capsules paid 91% of all Amber. The match itself leaves no mark on what the player gets. (D2-06) | GD-6, GD-10 | Spoils of war: a win captures copies of one card the opponent fielded, named on the Result | 2-3 |
| 7 | S2 | **Capsule and meter sprawl is unchanged** (T-D1, P1 still open): nine capsule kinds, seven tiers; a new player's third capsule is a "Supply Capsule", a system retired in September; week one opens 7 kinds, 59 capsules and 314 upgrades. (D2-07) | GD-2, GD-3, GD-11 | Rename the scripted capsule now; decide P1; fold the War Chest into the ranks when they ship | 0.2 now, P1 2-4 |
| 8 | S2 | **Two campaigns against the same nine Generals.** Conquest is still in Mode select from Arena 3, although DESIGN A6.10 says the War Path superseded it (owner decision D5). (D2-08) | GD-2 | Carry out D5: fold Conquest into the War Path as A18.7.10 specifies | 2-3 |
| 9 | S2 | **An age is a multiplier.** In the later ages 27 of 56 slot cards have exactly the Stone card's HP times the age power (ratio 1.00); attack intervals and speeds sit on a handful of values; 38% of units are in cross-age twin sets and 43% have no ability. Signatures (drops 1-2, off) fix abilities, not numbers. (D2-09) | GD-5, X-6 | Each age gets a number temperament (how its armies fire, move and cost), applied in each drop's tuning | +1 per drop |
| 10 | S3 | **The Daily's modifiers are six stat dials** (gold ×1.5, HP ×0.7, power reload ×2, XP ×0.7, Heavy cost −30%, Siege earlier), the genre's stock mutator list, against the same 8 Generals as everywhere else. (D2-10) | GD-1, GD-10 | Modifiers that come from an age and change a decision; one fixed showcase plan per day | 2-3 |

Below these: flat rewards that ignore effort (D2-11), the onboarding's density (D2-12), the gamer-tag template
(D2-13) and the planned War Path Generals' names (D2-14).

**What is not there.** No daily login reward, no streak, no battle pass, no chest timers, no energy, no second premium
currency, no ads and nothing sold. The odds are honest, the bag is disclosed, the found player is never mean. The
design's tells are of one kind: content and systems multiplied from one template faster than each copy was given a
reason (X-6), and a simulated opponent whose identity is generated with care while its army is not.

## 1. Scope and method

**Read:** `CLAUDE.md`; `ai-tells.md` parts 6 and 8; the first audit; DESIGN A3, A6.1-A6.10, A7.1-A7.4, A9.1, A15.4,
A15.7, A18.7, A18.9, A18.17 (signatures, for status); `item58-strategic-depth.md` (to stay out of its lane: AI tier
strength, the age race, trades, the scoreboard, level weight); `docs/owner-queue.md` (items 9, 34, 41, 51, 52, 55, 58
and the P1/P3/P4 decisions); `src/content` (raw age tables, powers, economy, capsules, arenas, Generals, names, quests,
feats, Trophy Road, War Path, ranks), `src/meta/matchmaking.ts`, `src/meta/onlinePlayer.ts`, `src/app/live/persona.ts`,
`src/ui/screens/vs/VsScreen.tsx`.

**Measured** (scripts in section 5): every unit's numbers by slot, age and field; the twins test across ages; the
Generals' weights and plan overlap; the War Path's 80 levels with their names, roles, Generals, modifiers and rewards;
5,000 generated gamer tags; 400 Ranked opponents per arena as the online preview shows them; a scripted first week
and month of an engaged player (A6.9 model: 7 Ranked matches a day at 60% wins, every capsule opened, upgrades,
quests, the Trophy Road) through the real `Meta` rules, with every reward and every found player logged.

**Played:** the dev game at 844 × 390 with an Arena 3 profile (search, "Opponent found", VS, four minutes of a live
Short War with the autopilot). The VS card showed "FancyPancake · Player · 433 · Arena 3 · Plan Lv 3" against
"Warlord-1651 · Plan Lv 1.0", and both bases stood at 100% and 99% at 3:55 (item 58's R3, seen live). The onboarding
was judged from its strings and DESIGN A8, the persona from its code and tests: my DOM watch caught no opponent
message in four minutes (its selectors were too narrow), so nothing below rests on a message I did not see.

**Out of scope here:** names and copy (copy auditor), how things look and sound, and the strength, curve and
skill-expression questions item 58 already measured. Where a finding touches item 58, it says so.

**The first audit's design findings, today:**
- T-D1 capsule and meter sprawl: unchanged; P1 is still open (D2-07).
- T-D2 one roster per age: being fixed by signatures drops 1 and 2 (both built, both off behind the release switch).
  Live today: 72 of 166 units without an ability, 63 in cross-age twin sets (D2-09).
- T-D3 +5% levels: P3 approved (marks at L4, L7, L10 and a trick at L7); building waits for drop 1.

## 2. Findings

### 2.1 The simulated online players

The owner's rule (CLAUDE.md, A7.1) allows the simulation: a search, a generated player, chat, and an AI that plays.
What it asks is that it "feel as real as possible". The identity layer does: the tags, avatars, flags, trophies and the
persona's timing are varied and careful. The army behind them is not, and that is what a player who plays a week sees.

**D2-01. Found players bring one of eight decks, at a whole-number level (S1). GD-7, X-1.**
- Where: `src/meta/matchmaking.ts` (`generalOrCommander`, `commander`), `src/meta/onlinePlayer.ts`
  (`asOnlineOpponent`), `VsScreen.tsx` (`formatInt(o.level)` for the foe, `formatDec(avg, 1)` for the player).
- What: a Ranked opponent is a named General (30%) or a Commander that borrows one of 8 personalities' War Plans,
  after the rarity allowance. Sampled over 400 matches per arena (`out/online.txt`): Arena 1 has **one** troop list
  (Bonker, Pebbler, Tuskback, Spear Hunter, Drum Shaman in every age's order: five troops, while the player fields
  seven), Arena 2 seven, Arenas 3-7 exactly **eight**, Arena 8 nine. In the scripted week, 49 matches showed 49
  different tags and 15 troop lists, with Captain Kettle's brain behind 14 of them (`out/week-7d.txt`). The same lists
  are the ones the player meets labelled as AI on the War Path (80 levels), in Conquest and in the Daily. The VS card
  prints the found player's plan level as an integer that equals the arena's bot level, beside the player's decimal.
  The persona's temperament is drawn from its own seed, unrelated to the brain, so a "cocky" chatterer can play Mama
  Moss's turtle and a "quiet" one Kettle's all-in rush.
- Why it reads as AI: the illusion is built where a player glances (name, face, flag) and absent where a player
  learns (what the opponent fields). After a few days the player can name the "person" by its army. A whole-number
  level that always equals the arena is a pattern a player spots in one comparison.
- Fix, Ageborn's own: a found player is a **recruit with a collection**. From the match seed: a personality (the brain,
  unchanged), a favourite card it always fields, and seven troops per age drawn from what a player with those trophies
  plausibly owns (the arena's drop pool, the starter kit, the rarity allowance), never a General's exact list. Its card
  levels vary per card around the arena's bot level (for example −1 to +1, keeping today's average so difficulty and
  the gates hold), and the VS card shows the real average with one decimal. The persona's temperament is weighted by
  the brain: rushers chatter, turtles are quiet, counter-pickers react to your evolve. Everything stays true: the levels
  shown are the levels played.
- Cost: 2-3 (meta plan builder, level spread, VS format, persona weights, tests; one strength run to confirm the
  average level keeps A6.8's 60% target).

**D2-02. The Warden comes through the search (S1). GD-11, honesty.**
- Where: `ladderOpponent` (Arena 8 `wardenChanceBp` 2,000), `uiServices.ts` (`meta.onlineOpponent` for every Ranked
  pick), `VsScreen.tsx` (renders `o.disclosures` for online opponents too).
- What: 82 of 400 sampled Arena 8 Ranked matches are the Warden shown as a found player: a gamer tag, the Player chip,
  no AI chip, and his disclosure "Brings all eight Legendaries at level 9." on the same VS strip.
- Why: a "player" with the final boss's army and an AI disclosure under his name both breaks the illusion the owner
  asked for and reads as the game contradicting itself. It is residue of two rules that never met (GD-11).
- Fix: in Ranked the Warden is never dressed as a found player. Either the search skips him (the pick re-rolls for an
  online request), or, better for the game, Arena 8's Ranked gets him as an announced event: no search, "The Warden
  challenges you", his own VS with "AI General" and his line. Add a test that no online opponent carries a disclosure.
- Cost: 0.5.

### 2.2 The numbers

**D2-03. Price by slot: 8 gold costs for 166 units (S1). GD-4, GD-5, GD-6, X-6.**
- Where: the raw age tables (`src/content/raw/<age>.ts`), `out/numbers.txt` section 1.
- What: every unit's gold cost and train time are set by its rarity and class, identically in all eight ages:

  | Slot | Cost | Train time | Units |
  |---|---|---|---|
  | Infantry | 50 | 1.5 s | 35 (5 summons at 0) |
  | Ranged (Common and Rare) | 75 | 2.0 s | 28 |
  | Heavy (Common) | 150 | 4.0 s | 16 |
  | Anti-heavy (Rare) | 100 | 2.5 s | 16 |
  | Support (Rare) | 110 | 3.0 s | 22 |
  | Epic (any role) | 200 | 4.0 s | 32 (1 summon at 0) |
  | Legendary (any role) | 350 | 7.0 s | 16 |

  The distinct costs over all units are 0, 50, 75, 100, 110, 150, 200 and 350. Turrets have three prices by rarity
  (150, 175, 250), powers five (50, 75, 100, 125, 150).
- Why it reads as AI: in the genre the price is the card's first identity; a player learns "a 2" and "a 7". Here gold
  tells a player only the slot, so the choice between two Epics is never a gold choice, and the spreadsheet shows
  through every tray. It also flattens item 58's "fair answers" (change 4: "2 Spear Hunters, 200 gold, against a
  350-gold Legendary"): with fixed slot prices, the cheapest answer is the same arithmetic in every age.
- Fix: each card gets its own price inside a band around its slot price (about ±30%: a swarm Common at 35, a veteran
  Common at 65, an Epic at 160 or 260, a Legendary at 300 or 420), with train time following price; the stat budget
  (A16.17) absorbs the difference, and the per-card gate rows (G1) tune it with the signature drops. This is a balance
  change in numbers, not rules (CLAUDE.md). Not the "rising prices for repeated cards" item 58 rejected.
- Cost: 3-5 (content numbers and the stat budget, a counter-matrix regeneration, one gate run on the cloud machines),
  best done inside drop 2's or drop 3's tuning so the gates run once.

**D2-09. An age is a multiplier (S2). GD-5, X-6.**
- Where: `out/numbers.txt` sections 2-6.
- What: dividing each later age's slot card by the Stone card of the same slot and by the age power P gives exactly
  1.00 for HP on 4 of 8 Bronze slots, 6 of 8 Medieval, 4 of 8 Gunpowder, 3 of 8 Industrial, 4 of 9 Modern, 2 of 7
  Future and 4 of 8 Cosmic (Hoplite 186 = Bonker 160 × 1.16). Attack intervals use 1,000 ms on 41 units and 1,200 ms
  on 38; 48 units walk at 65. Of 166 units, 63 (38%) sit in cross-age twin sets (same rarity, class, cost, abilities and
  hit shape, HP, damage per second and range within 15% after dividing by P), for example five 110-gold aura
  supports from Drum Shaman to Bandmaster, and five 75-gold splash mortars from Coehorn Crew to Star Mortar; 72 (43%)
  have no ability.
- Status: signatures drops 1 and 2 give every card a mechanic and its own counters; they keep the cost and the scaled
  base numbers, so after the drops a player will still meet each age as "the last age, times 1.2".
- Fix: give each age a **number temperament** that the drops' tuning applies across its slots: for example Gunpowder
  volleys (slow, heavy single shots, longer windups, the musket's reload made felt), Industrial reach (longer ranges,
  slower walk), Modern rate of fire (short intervals, low damage per shot), Cosmic glass (fast and fragile). Then a
  player can feel an evolve in the rhythm of the fight, not only in bigger numbers. Combine with D2-03.
- Cost: about 1 extra day per drop's tuning; no new rules.

### 2.3 The opponents

**D2-04. Generals that are the same General (S2). GD-7.**
- Where: `src/content/generals.ts`, DESIGN A7.4, `out/generals.txt` sections 1-2.
- What: Ada & Ivo's A7.4 signature is "Two portraits on one bot". Their weights (60, 50, 50, 60, 60, 50, 40) are 14
  points from Rook's (60, 50, 50, 60, 50, 50, 30), which moves no multiplier by more than 0.1; one is "balanced
  counters", the other "counter-picker". Boomsworth's nearest neighbour is the Twins at 30. In every age 7 or more of
  the 9 plans hold the same three starter Commons (Bonker, Pebbler, Tuskback in Stone; Footman, Longbowman, Destrier
  Knight in Medieval), and any two Generals share 24-40 of their 56 troops. What separates them is mostly a weight a
  player cannot see. Item 58 measured the tier side of this (equal pairs, R4); this is the character side.
- Why: opponents should be readable personalities (GD-7). Kettle, Moss, Ledger, Boomsworth and Tempest each have a
  sentence a player could say after one match ("he rushes before each evolve"); the Twins and Rook do not, and Pip
  and the Twins share the word "balanced".
- Fix: one rule per General that the bot follows and a player can name and exploit, and a plan built for it:
  - Ada & Ivo: two plans that swap at every evolve (Ada holds and builds, Ivo pushes), with the nameplate portrait
    showing who is in charge; the player learns to strike in the "Ada age".
  - Rook stays the counter-picker (counter weight ×1.5), and his plan drops the shared core for the age's answer
    cards, so his tray is visibly the "answers" tray.
  - Pip: the honest beginner who never Holds and always opens Ranged (already true; make it his whole identity).
  - Plans keep only the starter Commons their style needs (Kettle's infantry, Moss's ranged), so trays differ at a
    glance.
- Cost: 3-4 (AI rule for the Twins, plans, sim gates for the War Path rows they sit on).

**D2-05. The War Path is one template stamped eight times (S2). GD-5, GD-10, GD-11.**
- Where: `src/content/raw/warPath.ts`, `src/i18n/warpath.en.json`, `out/generals.txt` sections 3-4.
- What: every region runs the same ten roles in the same order (intro, practice, mix, feature, lieutenant, relief,
  ramp, puzzle, spike, boss) with the same tier offsets, window lengths and ★★ goal per role. The data file says lane
  features and fixed loadouts are "not in v0", so "feature" levels have no feature and "puzzle" levels are a tier +1
  bot with "no Economy research" as the goal. Several names promise what the level does not hold: "Drone Swarm"
  (Future L2) is the Twins' plan, which has no drone; "Airfield" (Modern L7) has one gyrocopter; "Armor Column"
  (Modern L4) is Mama Moss's turtle; "Night Offensive", "Phalanx Puzzle", "Gear Puzzle", "Signal Jam". First clears pay
  40 Amber on 62 levels and 60 on 32 (the scripted player earns about 4,500 Amber a day); 12 of 80 levels have a "teaches" tip, 14 a
  modifier. Eight Generals fill 80 levels (Kettle 14, Ledger 11).
- Why: a campaign whose levels differ by which of eight bots plays is content multiplied, not made (X-6); a name that
  promises a swarm and serves a standard plan reads as text generated apart from the thing it names.
- Fix: per region, three levels that are authored with tools that exist today: a **fixed loadout** level (A18.7.10's
  field, the first to build: the player gets the region's showcase troops and must solve the level's stated problem),
  a level whose General fields a **named plan built around the name** ("Drone Swarm" against Attack Drones and the
  Holo Decoy), and the boss. The other levels keep the template and get plain names that say what they are ("Kettle
  again, at the river"). First-clear rewards become the thing the level showed (a copy of its showcase card) rather
  than 40 Amber.
- Cost: 4-6 (24 authored levels' data and plans, the fixed-loadout field through meta and the session, names, tests).

**D2-08. Two campaigns against the same nine Generals (S2). GD-2.**
- Where: `ModeSelectScreen.tsx` (the Conquest card, open from Arena 3), `src/meta/conquest.ts`, DESIGN A6.10 ("Superseded
  by the War Path (A18.7.10, owner decision D5) ... the Conquest tab leaves Mode select and Home").
- What: Conquest (the 9 Generals in tier order, three stars each, an Aeon at 27 stars) and the War Path (the same
  Generals over 80 levels, an Aeon at the Cosmic boss) are both live; with the Trophy Road summit there are three Aeon
  summits.
- Why: a mode that exists because the design had it before its replacement (GD-2); it splits the same fights over two
  boards and two star counts.
- Fix: carry out D5 as written: Conquest's stars map onto the Generals' boss nodes, the milestones become star-chest
  credit, and the card leaves Mode select. Nothing earned is lost (A15.1).
- Cost: 2-3 (the migration is specified; save migration and tests).

### 2.4 Rewards and progression

**D2-06. A win pays almost what a loss pays (S2). GD-6, GD-10.**
- Where: A6.3 (the Sundial Capsule is claimed "win or lose"), A15.8; `out/week-7d.txt`.
- What: in the scripted first week (49 Ranked matches, 29 wins) wins paid 621 Amber (21 each) and losses 330 (16
  each); capsules paid 28,985 Amber, 91% of all Amber, and came to both alike. A win's own reward is its trophies. This
  is a deliberate A15 choice (no pressure to win, rewards for play) and should stay. What it costs is meaning: the
  result screen of a hard-won match and a lost one hand out the same capsule, so nothing the player did in the match
  shows up in what they get.
- Fix, Ageborn's own: **spoils of war.** A win captures a few copies (for example 2-4 by rarity) of one card the
  opponent fielded: the enemy card that did the most damage, named on the Result ("Captured: 3 Corsairs"), a copy of a
  card you just learned to beat. It needs play and a win, adds no currency, no streak and no timer, and the loss keeps
  its capsule. Economy: the copies come out of the capsule tables so A6.9's time to max holds (one economy run).
- Cost: 2-3 (meta, Result row, economy run, copy). An owner decision, since it touches A15.

**D2-07. Capsule and meter sprawl, and a retired capsule in every new save (S2). GD-2, GD-3, GD-11.**
- Where: `src/content/capsules.ts` (`kinds`, 9; `tierOrder`, 7), `capsuleKind.daily.name` "Supply Capsule".
- What: T-D1 stands: nine kinds and seven tiers, P1 open. The scripted third capsule of the onboarding (A6.3: "the
  one-time capsule granted right after capsule 2 is opened") is still kind `daily` and is named "Supply Capsule", a
  system retired on 2026-09-30, so every new player opens a capsule named after something that no longer exists. In the
  scripted first week the player opened 59 capsules of 7 kinds and 5 Wardrobe Crates and made 314 upgrades (73 on day
  one); by day 30, 674 upgrades and 8 kinds. Counting wins feed both the War Chest and the coming ranks (item 9): two
  meters on one number.
- Fix: now, rename the scripted capsule for what it is (an onboarding capsule, for example "Grogg's Capsule"), with
  the same contents (0.2). Then P1 as proposed in the first audit (fewer kinds named by source, four or five tiers).
  When the ranks ship, fold the War Chest's reward into the rank-ups, so one number drives one track.
- Cost: 0.2 now; P1 2-4 after the owner's decision.

**D2-10. The Daily's modifiers are stat dials (S3). GD-1, GD-10.**
- Where: `src/content/dailyModifiers.ts`, A9.1, A15.7.
- What: Gold Rush (passive gold ×1.5), Glass Armies (unit HP ×0.7), Power Hour (reload ×2, price −50%), Fast Forward (XP
  ×0.7), Heavy Metal (Heavy and Legendary cost −30%), Sudden Siege (Siege 1:15 earlier). Each turns a global dial; none
  is tied to an age or asks for a different plan. The opponent is one of the same 8 Generals at L7, so the Daily is a
  Ladder match with a dial.
- Fix: modifiers drawn from the ages that change a decision, built from rule kinds that exist (A16.8 rule-mods): for
  example "Muddy Fields" (heavies walk at half speed, so the Medieval charge dies), "Powder Shortage" (Gunpowder
  powers cost double, so troops carry the age), "Ceasefire at Noon" (no Field powers before 2:00). And one showcase plan
  per day (a fixed loadout for both sides) so the Daily is a shared puzzle, not a ladder rematch.
- Cost: 2-3 (new rule kinds are sim code; a gate row per modifier).

**D2-11. Rewards that ignore effort (S3). GD-6.**
- Where: `feats.ts` (all 12 feats pay 100 Dust), `quests.ts` (100, 150 or 200 Amber), the War Path (40/60), the Trophy
  Road (23 Amber nodes that rise in small steps from 110 to 1,040; the 500 and 1,000 rows repeat one pattern: Dust, Amber,
  Silver, Amber, Dust, Gate, Amber, Silver, Dust, crate), `out/rest.txt`.
- What: "Underdog" (win two ages behind) pays what "No walls" pays; a quest is about 3% of a day's Amber.
- Fix: the feats already have the house voice; give each a small thing named for it (four already give a title; the
  other eight a portrait frame or an emote of the moment) instead of the same Dust. Quests pay by difficulty. Leave the
  road's Amber steps; break its rows' repeat with the War Path powers it already places.
- Cost: 1 content, plus eight small cosmetics through the art track.

### 2.5 Onboarding and naming

**D2-12. Every system in the first two matches (S3). GD-8.**
- Where: `src/i18n/tutorial.en.json` (`tutorial.m1.*`, `tutorial.m2.*`), DESIGN A8.
- What: the prompts are short and active (good: "Tap to send a Bonker", "Spear Hunters beat Heavies"), but match 1
  introduces nine things (sending troops, kill gold, ranged troops, a turret, a counter, evolving, a power, stance,
  Charge) and match 2 four more (the Council, a second mount, scrolling, Last Stand). The War Path's own teaching plan
  (A18.7.5) then teaches the Council and the Hold flag again on its nodes.
- Fix: match 1 keeps troops, counters, the turret and the evolve (the hook); the power and stance move to War Path L2
  and L4, where `TEACHES` already points; the Council stays on L6.
- Cost: 1-2 (tutorial director steps, the War Path tips).

**D2-13. The gamer tags show their template (S3). X-1.**
- Where: `src/content/names.ts` (`ONLINE`), `onlineTag` in `onlinePlayer.ts`; `out/online.txt` section 1.
- What: half of 5,000 sampled tags are two capitalised dictionary words (SwiftOtter, TheSunnyBard), drawn from 64
  adjectives and 81 nouns; the rest add digits. Each tag is fine; over a week the shape repeats. The copy auditor owns
  the word lists; the design point is variety of shape (real tags misspell, abbreviate, repeat letters, use clan-like
  prefixes and game words).
- Fix: more shapes, fewer two-word joins, and a few tags that refer to Ageborn itself (a favourite card, an age).
  Cost: 0.5.

**D2-14. The planned War Path Generals (S3, pre-emptive).** DESIGN A7.4 names Generals for the coming ages: "Legate
Varro Ironhand" and "Jarl Ingrid Stormaxe" are built from the stock fantasy stems the copy guide warns about (Iron-,
Storm-). Name them by the method the live Generals use (Kettle, Moss, Ledger) before they ship. Owner: copy.

## 3. What already works (keep)

- **No generic system stack:** no login calendar, streak, battle pass, energy, chest timers, ads or store; the Sundial
  shows a clock time, never a countdown, and nothing earned expires. This is rarer in the genre than it should be.
- **Two spendable currencies** with clear jobs (Amber upgrades, Dust crafts), honest odds, a disclosed bag.
- **The persona's restraint:** temperaments with real timing, caps per minute and per match, never mean, mute works,
  no free text. The fix in D2-01 builds on it.
- **Generals with a voice:** Kettle, Moss, Ledger, Boomsworth and Tempest each have a play style a player can name in a
  sentence, and lines with character.
- **Specific feats** with riddles ("Caveman Diplomacy": "Old bones, new tricks."; "Stone Cold"), and War Path names in the house voice where the
  level matches them ("Moon Customs", "Tin Can Alley", "The Plughole", "Kettle's Charge").
- **The hook:** "From clubs to lasers in one battle", and the evolve as the moment of every match.
- **Work in flight that removes tells:** signatures (one mechanic, tell and counter per card) and P3 (levels you can
  see on the troops).

## 4. Order and owner questions

**Now, cheap, no rule change:** D2-02 (the Warden), D2-07's rename, D2-13. About one agent-day together.

**Next, with the work in flight:** D2-01 (found players' plans and levels) before item 1's visible rating, which would
make the integer levels and the eight decks easier to spot; D2-03 and D2-09 inside drop 2's or drop 3's tuning, so
the gate table runs once; D2-04 with item 58's spaced AI tiers (same files, same gate rows).

**Then:** D2-05 and D2-08 together (one War Path pass), D2-10, D2-11, D2-12.

**For the owner** (each changes a rule or a structure):
1. Spoils of war (D2-06): a win also captures copies of one enemy card. Recommended: yes.
2. Fold Conquest into the War Path now (D2-08), as already decided in D5. Recommended: yes.
3. P1, fewer capsule kinds and tiers (first audit), still open. Recommended: yes.
4. Per-card prices (D2-03): a balance change in numbers. Recommended: yes, inside a drop's tuning.

## 5. Scripts and evidence

All under `docs/design-history/item55-audit-2/design/`, run from the repository root after `npm ci`. Outputs from
2026-12-25 are in `out/`.

| Script | What it prints | Output |
|---|---|---|
| `npx tsx .../numbers.ts` | costs and train times by slot, roundness per field and age, the Stone × P scaling, abilities, cross-age twins | `out/numbers.txt` |
| `npx tsx .../generals.ts` | weights and nearest General, plan overlap, the shared core per age, War Path Generals, roles, rewards and every level's name next to its role, General, modifier and goal | `out/generals.txt` |
| `npx tsx .../week.ts [days] [perDay] [seed]` | a scripted engaged player through the real `Meta` rules: the reward ledger and every Ranked opponent as shown and as played | `out/week-7d.txt` |
| `npx tsx .../online.ts` | 5,000 gamer tags by shape; 400 Ranked opponents per arena: brains, troop lists, disclosures; the troop lists of Arenas 1 and 4 | `out/online.txt` |
| `npx tsx .../rest.ts` | power, turret and fort prices; reward amounts across quests, feats, the road and the War Path | `out/rest.txt` |
| `node .../play-ranked.mjs <outDir> [arena] [matches]` | plays Ranked in the dev game (needs `npx vite --port 5173`) and screenshots search, VS, battle and the end | `out/play-ranked.txt` |

## 6. Kort resumé til ejeren

Jeg har gennemgået spillets design og systemer for tegn på "AI-spildesign": systemer, der er med, fordi alle spil har
dem, tal uden grund, belønninger uden betydning og indhold, der er kopieret i stedet for lavet. Jeg har læst
tallene i spillets data, kørt scripts over dem, simuleret en spillers første uge og måned og spillet Ranked i spillet.

**Det vigtigste:**
1. **De "spillere", Ranked finder, har kun otte forskellige hære.** Navn, ansigt og flag varierer flot, men hæren er
   altid en af de otte AI-generalers faste hære, de samme som man møder på War Path. I Arena 1 har alle den samme hær
   på fem tropper. Deres niveau står altid som et helt tal, der svarer til arenaen. Det opdager en spiller efter få
   dage. Rettelse: hver fundet spiller får sin egen hær og varierede kortniveauer.
2. **The Warden vises som en fundet spiller** i hver femte kamp i Arena 8, med teksten "Brings all eight Legendaries at
   level 9." under navnet. Det afslører simuleringen. Rettelse: en halv dags arbejde.
3. **Prisen følger kortets plads, ikke kortet.** Alle Epic-kort koster 200 guld, alle Legendary 350 og så videre i alle
   otte aldre. Kun 8 forskellige priser for 166 enheder. Rettelse: hvert kort får sin egen pris inden for et bånd.
4. **To generaler er reelt den samme** (Ada & Ivo og Rook), og de fleste generalers hære deler de samme tre kort.
5. **War Path er én skabelon på ti baner gentaget otte gange.** Baner hedder "Puzzle" uden at være et puslespil, og
   "Drone Swarm" har ingen droner.
6. **En sejr giver næsten det samme som et nederlag,** fordi kapslen kommer uanset hvad. Forslag: en sejr "erobrer"
   kopier af et af modstanderens kort.
7. **Mange slags kapsler** (som i første audit), og nye spillere får stadig en "Supply Capsule", selvom det system blev
   fjernet i september.
8. **Conquest og War Path findes begge**, selvom du har besluttet, at War Path afløser Conquest.
9. **En tidsalder er mest den forrige ganget op.** Signaturerne (på vej) retter evnerne, ikke tallene.
10. **Dagens udfordring ændrer kun tal** (mere guld, mindre liv) i stedet for at give en ny opgave.

**Det gode:** ingen login-belønning, ingen streak, ingen battle pass, ingen timere, kun to valutaer, ærlige odds, en
modstander, der aldrig er led, generaler med personlighed og feats med humor.

**Det skal du tage stilling til:** (1) "erobrede kort" ved sejr, (2) at fjerne Conquest nu som allerede besluttet, (3)
færre slags kapsler (P1 fra første audit) og (4) egne priser pr. kort. Resten kan rettes uden din beslutning.
