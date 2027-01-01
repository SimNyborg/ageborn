# Queue item 58: strategic depth (design pass)

**Status.** Design pass, no code. Queue item 58, the owner on 2026-12-24: "is it possible to make the game more competitive, more skill-based, more strategy like Clash Royale? Right now the game is a little flat, not much strategy" (Danish: "Tilføj til køen, er det muligt at gøre spillet mere konkurrencepræget/ mere skill-baseret/ mere strategi ligesom clash royale. Lige nu er spillet en smule 'fladt' ikke så meget strategi"). The owner's questions are in section 8; until they are answered, the recommended defaults apply.

**Date.** 2026-12-24. Synthesis by the senior designer and balance lead of the item 58 workflow. Nothing here is built. The repository was read only, at commit `d8bc209` (content hash `7261ed9b`, `SIM_VERSION` 10.0.0, signature drops off as in the live game).

**Evidence.** Six notes from this pass, kept in the orchestrator's scratch folder (`depth58/`), with their scripts and raw results:
- three measurements: the systems note (`understand-systems.md`: sim runs, round robins, lead dynamics, the ranks P0 addendum), the play note (`understand-play.md`: seven real matches at 844 × 390 and 1280 × 720) and the genre note (`understand-genre.md`: Clash Royale and twelve one-lane peers);
- three independent proposals with their own runs: economy (`proposal-economy.md`), lane (`proposal-lane.md`) and structure (`proposal-structure.md`);
- one rerun from the review round of 2026-12-25 (`pxp2.jsonl`, `pcompare2.txt`): the two-rule script against the plain script and against tier VII with change 1's two-field patch alone (`xp-trades.json`), on the structure run's seeds, because the structure run had also doubled base-damage XP.

The scratch folder may not survive, so every number this plan relies on is quoted here with its source. The numbers were checked against the code: `src/content/raw/economy.ts` (XP and gold fields, clocks, the rope, Last Stand, the falling gate, the Hold flag, `levelStepBp`), `src/ai/tiers.ts` (the six listed rows and the even-tier switches), `src/content/arenas.ts` (bot tier ranges) and `src/contracts/observation.ts` (the public unit states).

**Inputs.** `CLAUDE.md`; `docs/owner-queue.md` items 1, 9, 12, 15, 28, 41, 42, 51, 52, 55 and 58; DESIGN A2.3, A2.4, A2.9, A2.10.2, A2.11, A2.14, A6.6, A6.8, A7.1-A7.3, A15.1, A15.13, A16.1-A16.7, A16.10, A16.13, A16.14, A18.2-A18.4, A18.17; `docs/research/depth-audit.md`, `depth-benchmarks.md`, `depth-architecture.md`, `ai-tells.md` (parts 6 and 8); `docs/design-history/item12-upgrade-paths.md`, `item42-gold-building.md`, `item28-unit-control.md`, `item9-item1-ranks-and-rating.md`, `item41-leaderboard-for-release.md`; `docs/PROGRESS.md` (release R2, signatures drop 1 fix round F1d).

**Binding frame.** CLAUDE.md's hard rules and A15 (`docs/design-engagement.md`, merged into DESIGN A15/A16): no real money; our own IP (no "elixir", "crowns" or "cycle" in the game); `sim`, `ai`, `meta`, `core` and `content` deterministic with integer maths; content is data; art through the ArtProvider; strings through i18n; no AI tells; beautiful and well animated; phone landscape 844 × 390 first, desktop 1280 × 720; A16.1's HUD ceiling (no new always-visible control).

**Samples.** Most runs are small (10-20 matches per cell, about ±25 points for a single cell). The firm results are the 0% and 100% cells, the round-robin means (n = 90 per policy) and the lane note's pooled row (n = 144). The rows of section 4 carry sample sizes derived from the effect each must detect (section 4, "Sample sizes"); a smoke run only stops a clear failure.

---

## 0. Summary

1. **Decisions already matter, but only two of them.** With the same cards, two script rules (pick the counter to what you see, bank about 400 gold, then send it all) take a deck from 0% to 58% against tier VII. That two-rule script beats nine other scripts 95.6% of the time. Most other levers tested are worth little or nothing: when to cast a power, baiting, turrets, evolve timing, falling back into cover, reading the enemy's gold or queue, a Siege push. Casting at all is worth 0-12 points and research about 5-20, depending on the opener. Nine variants of the two-rule script, each with one extra lane skill, scored 35.1% ± 7.8 against it (n = 144).
2. **The age race is not a race.** The side that loses units gets 50% of their cost back as XP, against 70% for the killer. Both sides evolve a median 1-5 s apart, and in a pairing that the better script won 100% of the time, the loser evolved first in 9 of 10 matches (the tenth was a tie).
3. **The scoreboard stands still, then collapses on the clock.** In tier VII mirrors the loser's base is still at 100% when Overdrive starts at 5:00, and only 4% of its damage lands before then. In the even played matches both bases stayed at 95% or more for 90-91% of the match, then one base fell from full to zero in 35-93 s when Siege began. Where the fight stood at Siege decided 3 of 7 played matches, and the screen never said so. A side that trains from 0:06 without banking loses 90% to a side that fields nothing for three minutes.
4. **The opponents do not punish and do not differ.** Blind spam of the cheapest unit won Arena 1 and the War Path's tier 0 level. At the top, tier VIII ties tier VI (50%) and tier X loses to VIII (31%); the AI tiers come in identical pairs, and tier V to tier X is worth about 95 rating points.
5. **Levels outweigh play.** One card level wins about 80% of even matches, about 220 rating points: more than twice the whole range from tier V to tier X.
6. **What transfers from Clash Royale** (section 2) is not its random hand, its 2D placement or its 3-minute matches. It is four ideas: a won trade must leave a mark, answers must sometimes be out of reach for a known time, a spell must be worth more at the right moment, and the ladder must reward play over cards. Plus the learning loop that shows players why they won.
7. **The plan** (section 3) merges the three proposals into thirteen changes and one measuring tool, in three tiers:
   - **Numbers only:** trades win the race (loss XP 50 → 20%, kill XP 70 → 90%; it also makes tier VII easier for the two-rule script, so it merges only if that ceiling row holds or with the upper-tier retune); fair answers (no auto-pick Legendaries; the cheapest answer that holds is measured and shown); lighter levels (+3.5% per level instead of +5%, an owner decision); cover that pays (a gate on item 12's turret paths).
   - **Rules within existing kinds:** show the stakes (Last Stand's reach, the falling gate and a Siege call drawn on the lane, honest result reasons); opponents that punish (an Arena 1 floor, spaced AI tiers, measured anchors, and a bot card level that can step ±2 to keep Ranked fair, an owner decision); the match story on the Result; caught committed (a power cast on a troop that is charging or aiming deals ×1.5 to it); the Legendary musters (30 s before the side can train another, shown as a ring); pick the plan at VS.
   - **New systems:** Single out (tap an enemy to make your shooters fire at it first), prototyped beside item 28; doctrines (A16.10, waiting for the owner); the Supply Cache only if the greed and arc rows still fail.
8. **Measured first.** A `sim-cli skill` board (section 4) with seventeen rows makes "a better player wins more with the same cards" a number that every change, and items 12, 42, 28 and 51/52, must move the right way. Each row's sample size follows from the effect it must detect.
9. **Order** (section 5): the board, show the stakes, the Arena 1 floor and the tier A/B can start now, beside the work in flight. All told, the measuring tool and the first two tiers come to about 46.5 agent-days, the first wave to about 15. The new systems add about 10 more, plus doctrines and a conditional Supply Cache.
10. **Rejected with evidence** (section 6): a visible purse or queue (worth −6 to −12 points even as perfect knowledge), a drain on the side pushed back before Siege (it punishes banking, and the Bell went from 8% to 42% against tier VII), XP for holding ground, the Supply Cache as A18.3.5 wrote it (almost never claimed), a random hand, more buttons.
11. **Four owner questions** (section 8): lighter levels; powers that hit harder at the right moment; a bot card level that can differ from the arena's by up to two, shown on VS, so that item 1's rating can match fairly before the AI tiers are spaced; doctrines in step three.

---

## 1. The diagnosis

### 1.1 What a match is made of today

A tier VII bot's Short War (7:20 on average) is about 13 commands a minute (systems note 1.4):

| Command | Per side per match | Share |
|---|---|---|
| Train | 57.6 | 60% |
| Stance (Hold 13.3, Charge 7.5, Fall back 1.0) | 21.8 | 23% |
| Power casts (Field 4.9, Home 1.6) | 6.5 | 7% |
| Research | 5.0 | 5% |
| Evolve | 2.0 | 2% |
| Turret build, Modernise, mount | 2.2 | 2% |

The real choices are about 5 binary research picks, about 6 cast timings and the stream of "which card next". Everything on the lane is public except gold, the training queue and unplayed cards; all seven tray cards are always available; the HUD's "Beats Heavy" chip names the counter.

### 1.2 Five reasons the game plays flat

**R1. One line wins, and nothing else pays.**
- *Evidence.* Round robin on a sane opener (systems 3.4, 450 matches): counter-pick plus bank 95.6%, counter alone 81.1%, bank alone 80.0%; no research 35.6%, no turret 35.6%, late evolve 33.3%, the plain script 30.0%, never casting 27.8%. Head to head on this opener, never casting scored 50% against casting; against the release gate's greedy Balanced script, `no_power` wins 37-38%, so casting at all is worth 0-12 points depending on the opener, while *when* to cast is worth almost nothing. Against the bot the two-rule script beats tier IV 92%, VII 58% and X 42% (n = 12). The lane note gave it one extra skill at a time (queue foreknowledge, the enemy's exact gold, falling back into turret cover, chasing a Supply Cache, a Siege push, Hold then Charge, live and drop 1): every variant lost, pooled 35.1% ± 7.8.
- *Mechanism.* Mass at contact decides fights, and banking delivers mass. Every answer arrives in time: a unit's first fight comes a median 11 s after it spawns (10.9 s steady scripts, 11.0 s tier VII), against 1.5-4 s of training. Damaging powers return 0.97-1.04 gold of value per gold whenever they are cast (target 1.2-2.0), by design ("a ready power never gets better by waiting", A2.9.3); baiting the enemy power adds +0 to +2.4 points (target +5 to +20). Turrets are invulnerable but weak: no turret beats one turret 60%, and every turtle wins 0% against tier VII. The ranks set the order inside a wave by themselves.
- *Why it reads as flat.* Once a player finds the line, every match asks the same two questions with the same answers.

**R2. The age race is not a race.**
- *Evidence.* In tier VII mirrors the winner ends with 7.7% more gold and 3.6% more XP; passive income is 72% of all gold; first evolves land a median 1-5 s apart (systems 3.6, 3.7). When the counter-and-bank script beat the plain script 100% of the time, the winner evolved first in 5% of matches (structure 1.3).
- *Mechanism.* `ownLossXpBp` 5,000 refunds the loser almost as much as `bountyXpBp` 7,000 pays the winner (per T7 mirror: own-loss XP 1,417 winner, 1,698 loser; kill XP 1,936 and 1,522). Evolving is free and pressed at once. Doctrines (A16.10) are not built.
- *Why it reads as flat.* The genre's own tension, out-tech them or break them before they age up, does not exist. Each age's big moment is symmetric and decides nothing.

**R3. The scoreboard stands still, then collapses on the clock.**
- *Evidence.* Tier VII mirrors, Short War: the loser's base at 5:00 is 100% (median), 4% of its damage lands before Overdrive, the first 25-point base lead comes at 6:50 with 0:59 left; Standard War: 100% at 8:00, 19%, the first 25-point lead at 10:40. Nothing before 4:00 predicts an even match (40-56%). A side that fields no troop for up to 3 minutes beats a side attacking from 0:06 in 70-90% of matches, yet a banking side punishes that greed 90-100% of the time, with the greedy base still at 98-100% at 5:00 (systems 3.8, structure 1.3). So the early lead is real, but it lives in army value, gold and timing, and none of those is shown as a lead.
- *Mechanism.* Bases take damage only from units with nothing to fight, turrets guard the gate, the lane is a 23 s walk, and every rule that makes base damage pay starts at Overdrive or Siege: doubled income, the falling gate (300 lu), base damage ×2-3, the rope.
- *Why it reads as flat.* For two thirds of a match no score moves. Then a clock-driven collapse settles it, with stakes the HUD never announced (1.3).
- *What the plan does about it.* Phases A-C treat R3 mainly as a legibility problem: the stakes drawn on the lane (2) and the match story (6) show the lead that already exists in army, gold and age. They are not expected to make early base damage pay or to make a non-banking early army beat greed. Two board rows that fail today measure that part (SK4b, SK6b), and change 13 is the plan's lever for it if they still fail after phase C.

**R4. The opponents do not punish and do not differ.**
- *Evidence.* The strength run (systems 3.1, 304 Short Wars): cheapest-unit spam beats tier II 87%; tier VIII vs VI 50% [28, 72], X vs VIII 31% [14, 56] (n = 16). The ranks P0 (6,400 matches, branch `ranks-code`, `docs/reports/cloud-ranks-code.md`): adjacent tiers at L7 score 1v0 69.3%, 2v1 53.5%, 3v2 92.3%, 4v3 48.8%, 5v4 81.4%, 6v5 49.9%, 7v6 59.5%, 8v7 49.5%, 9v8 56.5%, 10v9 46.4%; refitted strengths (tier V = 1,300) 457, 598, 622, 1,048, 1,048, 1,300, 1,300, 1,364, 1,364, 1,395, 1,395. Arena 8's tier range [VIII, X] spans 31 points; Arena 6 and 7 span 64.
- *Mechanism.* `src/ai/tiers.ts` lists rows at tiers 0, I, III, V, VII and X; `counterDepth` and `maxTurrets` take the lower row, so they step only at I, III, V and VII; the even-tier switches (II forts, IV `punishThin`, VI `econPlan`, `waveCommit`, `readsHeldLine`, VIII a second base turret) measure flat. From tier V up the bots all play "counter, bank, push at the gate" and differ in reaction speed, which is worth little.
- *Why it reads as flat.* A new player meets no reason to think, and a strong player meets one opponent strength. Moving up a difficulty does not change how the opponent plays.

**R5. Levels outweigh play.**
- *Evidence.* Ranks P0: +1 card level wins 78-84.5% of equal-bot mirrors, about 220 rating points (267 at L3, 209 at L5, 194 at L8); +2 levels 87.5-95.5%. DESIGN A16.2 assumed about 70%. With today's anchors, matchmaking cannot reach a 60% win target for a player whose cards are above the bots' (criterion 3 failed).
- *Mechanism.* `levelStepBp` 500: each level adds +5% HP, damage, heals and shields (L10 is +45% over L1). On the AI ladder the bot's level follows the arena, not the player (A6.8).
- *Why it reads as flat.* A visible rating (items 1 and 9) or a leaderboard (item 41) built on these numbers would mostly rank collections.

### 1.3 The play log

Seven real matches on the dev server (play note), a casual human's reaction time (a decision every 1.2-2.5 s):

| # | Mode, view | Plan | Result | What decided it |
|---|---|---|---|---|
| 1 | Training, phone | Follow the coach | Win 2:56 | Scripted; won without evolving |
| 2 | Ranked (online preview), Short, phone | Counter, then waves | Loss 6:26 | Their Last Stand killed 19 of 22 units at 23% base (3:17); then a ranged and healer ball beat a trickle |
| 3 | Ranked, Short, phone | Cheapest unit, nothing else | Win 4:54, base 100% | At their gate at 0:36 and never pushed back; two decisions in the match |
| 4 | Ranked, Medium, phone | Economy first, big waves | Win 10:09 | A 6-minute standoff at the Hold flag, then 10 Steam Golems at pop cap into Siege; 1,186 gold idle |
| 5 | War Path Stone L3, tier 0 | Counter what you see | Win about 4:30 | At the gate at 0:57; a 3-minute siege |
| 6 | Skirmish, Long War, Hard (tier VI), L7, phone | Full competitive plan | Loss 15:33 | Even for 14 minutes (led 100% to 75%); the AI answered Heavies with Anti-Tank Guns and Walker Mechs with Rail Gunners; the fight was in my half when Siege began, and the base fell in 93 s |
| 7 | Ranked, Short, desktop | Competitive, power-aware | Loss 7:05, their base at 100% | Both banked for minutes; the fight sat in my half at Siege (6:30); the base fell 97% to 0 in 35 s |

What the log adds to the numbers:
- **Against weak opponents** the match is settled in the first minute by whoever reaches the gate, then a slow siege follows (the defender had no unit on the field 55-59% of the time in matches 3 and 5).
- **Against even opponents** the base bars hardly move (both bases ≥ 95% for 90-91% of matches 4 and 7), and the match turns in the last 35-93 s.
- **Decisions that changed the outcome**, counted by hand: about 2 in matches 3 and 5, about 6 in matches 4 and 7, about 12 in match 6. Only the Hard AI read the player's composition and forced a change of plan.
- **The rules that decided matches are not on screen:** Last Stand's 450 lu reach (wipes of 13-22 units in matches 1, 2, 3 and 5 read as "my army died for no reason"), the falling gate, the Siege stakes (at 6:15 the HUD shows OVERDRIVE and a clock), and after a Siege loss the result tip blamed trickling although the player had banked.
- **The simulated players did not cast their Home power for minutes** while their own gate was camped (matches 2 and 3). The play note read this from the enemy power's "?" mark, which shows until a power's first cast (A2.9.10), so why they held it (no gold, the ROI bar, or no rule for the case) is not verified; change 3 traces it first.
- **What felt strategic:** a single counter holding a lane (match 4), the Hard AI answering a composition twice (match 6), playing around Last Stand, banking against a trickle, the Siege position, an economy opening.

### 1.4 What the September depth pass fixed and what it left

| September finding (`depth-audit.md`) | Today | Evidence |
|---|---|---|
| Blind spam beats the bot (cheap spam 54-60% vs VII, Heavy spam 98%) | **Fixed** | Gate vs VII: cheap spam 4.8% Short, 0.0% Standard; random 8.3-8.5%; mono Heavy 0.0% (drop 1 content) |
| Two AI fixes (save for a counter; capped safe window) | **Built** | A16.3 rules 1-4 in `src/ai/brain.ts` |
| Stalemates (Bell 22-33% Short) | **Fixed** | Three-wide front, falling gate, the rope: tier VII Bell 1.6 / 6.7 / 2.6% (Short / Standard / Full). The cost is R3: base damage now waits for Overdrive and Siege |
| At equal strength defence beats attack | **Reversed** | Every turtle 0% vs VII (band 35-45%) |
| Banking is the deepest decision, and nothing teaches it | **Still holds** | The loss tip shipped (A16.6); banking is still the only "when" |
| Evolve is a non-decision | **Still holds, and the race is gone** | Evolves 1-5 s apart; doctrines not built |
| Power timing is shallow | **Still shallow** after the power rework | Value per gold 0.97-1.04; bait +0 to +2.4 |
| Counter-picking matters only against mono-armies | **Now matters a lot**, and is a lookup | Counter alone 81.1% in the round robin; the HUD chip names the answer |
| Levels outweigh skill (+1 level ≈ +20 points) | **Still holds, and larger** | +1 level ≈ +30 points (about 80%) |
| Above tier V, skill barely converts | **Still holds** | VIII = VI, X < VIII; tiers in pairs |
| Legendaries beat their own counters | **Still holds for some** | Live per-card rows: Ursa Paladin +26.4, Torch Runner +14.5, Elk Chieftain +9.5, Hunting Wolves −11.0 (target ±3) |
| Click speed is not the problem; attention is a mild tax | **Still holds** | A script deciding every 3 s instead of 0.5 s lost about 10 points |

---

## 2. What Clash Royale and the one-lane peers teach

The genre note names five engines in Clash Royale: an economy with equal income and a cap, the 4-of-8 card cycle, 2D placement, short windows (a troop reaches a tower in seconds) and the three-tower race; plus two frames, deck building and fair matchmaking. Ageborn has the economy engine in a stronger form (its 50% kill bounty pays every trade in gold), almost none of the cycle and placement, and the opposite of short windows (a 23 s walk). Only what transfers to one lane with ages is kept below.

| Lesson | In Clash Royale and the peers | In Ageborn today | What we take (change) |
|---|---|---|---|
| A won trade must leave a mark | An elixir lead becomes a push the opponent cannot answer | A won trade buys 7.7% gold and 3.6% XP over a match; loss XP refunds the loser | Trades win the race (1); the match story shows trades (6) |
| Answers out of reach for a known time | The cycle: a played card returns after 4 more plays, and both players track it; Battle Cats and PvZ recharges | Every card always available; the one showpiece can be bought again the moment it falls | The Legendary musters (9). Not a random hand |
| A spell is worth more at the right moment | Log at the moment of commitment; bait the spell first | Powers are priced to return their gold whenever cast | Caught committed (8) |
| Pull them into your cover | Kiting and King Tower pulls | Falling back into turrets loses (37.5%) | Cover that pays (7), with item 12's turret paths |
| Choose what dies first | Placement and targeting decide who hits whom | Targeting is automatic; held long-range and shield balls are the strongest scripted strategies left (31-41.5% vs tier VII, live), and a ranged and healer ball contributed to two played losses | Single out (11), beside item 28's Lead |
| Stakes you can see coming | Towers can fall at any moment; double elixir changes the phase | The rules that decide matches (Last Stand, falling gate, rope) are not drawn | Show the stakes (2) |
| A fair ladder | Level caps in Ranked; trophies; criticism when levels beat skill | +1 level ≈ 220 points; bot tiers in pairs | Opponents that punish (3), lighter levels (5), fair answers (4) |
| A learning loop | Replays and third-party "elixir leaked" stats were part of the 2025 comeback | Replays exist; no trade or leak view | The match story (6), later Review (A16.16) |
| Fewer, sharper decisions | Supercell cut special slots from 4 to 3; Tooth and Tail cut "un-fun skill" | A16.1's HUD ceiling | No new always-visible control in this plan |

**What does not transfer, and why:**
- **A random hand (4 of 8).** It breaks A3, recognition over recall and the 844 × 390 tray; the muster (9) gives the function without the randomness.
- **Short windows.** Ageborn's lane is a 23 s walk, and a shorter lane or a forward spawn would still leave counters a lookup (A2.1, A17).
- **A countable purse.** Clash Royale's elixir can be counted because income is fixed. Measured here: perfect knowledge of the enemy's gold or queue was worth −6 and −12 points to the two-rule script (lane 1.1); a coarse purse band lost 35% and 20% head to head, and the one reading that won (60%) pushed the Bell from 5% to 30% (economy 1.3). Against tier VII the band never once showed full. In one lane, the lane itself is the information.
- **Crowns and destructible towers.** A large rule change against item 12's turret paths; Last Stand and the falling gate already give the base race milestones once they are shown.
- **3-minute matches.** The owner chose longer wars (A18); the problem is legibility and the backwards race, not length.
- **Names.** No elixir, crowns, King or Princess Tower, cycle or Champion in the game (CLAUDE.md, own IP).

---

## 3. The plan

The changes are numbered in overall priority (the order of section 5) and grouped by kind in three tiers: numbers only, rules within existing kinds, new systems. Each one gives the rule and its numbers, the player's experience, the UI and teaching, the AI, the measurement and its target, the effort, and its relation to the planned items.

### 3.0 How each proposal change was judged

Each change was scored as a senior designer and balance lead would, 1 to 5 (5 best): **Skill** (how much a better decision is worth, measured or likely, and whether one rule of thumb solves it), **Clarity** (can a new player on a phone see and use it), **Fit** (with the hard rules, A15, A16.1 and the planned items). **Risk** is low, medium or high; **effort** is in agent-days.

| Proposal change | From | Skill | Clarity | Fit | Risk | Effort | Verdict |
|---|---|---|---|---|---|---|---|
| A skill board in `sim-cli` | lane step 0, structure C1, economy 5 | (enabler) | n/a | 5 | L | 4 | **Merged as 0.** First |
| XP follows trades (loss XP 50 → 20%, kill XP 70 → 90%) | economy 1, structure C3 | 4 | 5 | 4 | M | 2.5 | **Merged as 1** |
| Base-damage XP 8 → 16 per 1% | structure C3 | 1 | 4 | 2 | M | 0 | **Dropped.** Pays the winner when the match is already decided (A18.2 rule 6) |
| Show the stakes (bands, Siege call, honest tips) | lane C1, structure C2 | 3 | 5 | 5 | L | 3.5 | **Merged as 2** (the view and copy) |
| Bots defend the gate, play around Last Stand, an Arena 1 floor, spaced tiers, anchors | lane C1 AI, structure C4, economy AI terms | 5 | 4 | 4 | M | 8.5 | **Merged as 3** |
| Higher card levels for opponents at the top, disclosed (structure C4), widened to the ranks P0's level-step matchmaking (bot level within ±2 of the arena's) | structure C4, ranks P0 | 2 | 3 | 3 | M | 1 | **3 step 6**, owner question 3; item 1's unblock |
| Every big spend has a cheaper answer; fix the auto-pick Legendaries | economy 4, structure C7 | 3 | 4 | 5 | L | 3.5 | **Merged as 4**, with the duel check reported, not gated |
| Levels weigh less (+3.5% per level) | structure C5 | 4 | 5 | 3 | M | 2.5 | **5**, owner question 1 |
| Gold ledger card on the Result; match graph | economy 3, structure C6 | 3 | 3 | 4 | M | 4.5 | **Merged as 6** |
| In-battle trade chip ("+140" over each fight) | economy 3 | 2 | 2 | 3 | M | 1.5 | **Deferred.** Clutter on a crowded phone lane; validity unproven |
| Cover worth falling back to (a gate on item 12) | lane C3 | 3 | 4 | 5 | M | 1.5 | **7** |
| Caught committed (powers ×1.5 on committed troops) | lane C2 | 5 | 3 | 3 | M | 7 | **8**, owner question 2; narrowed to charges and aims judged at the cast |
| A fallen Legendary musters for 30 s | economy 2, genre R2 | 4 | 4 | 3 | M | 5 | **9** (restates A16.2's recharge rule); per side, not per card |
| Pick the plan after the VS reveal | economy 6, A3 v1.1 | 3 | 3 | 4 | L | 3 | **10**, after drop 2; VS waits for the pick |
| Single out (tap an enemy; shooters fire at it first) | lane C4 | 4 | 2 | 3 | M | 10 | **11**, prototype beside item 28 |
| Lead on the same picker; Lead's own focus goes | lane C5 | (item 28) | | | | -0.5 | **Folded into item 28** (see 3.5) |
| Doctrines (A16.10) | systems, structure | 4 | 4 | 4 | M | M | **12**, owner question 4 |
| The Supply Cache, made claimable | economy 5 | 2 | 3 | 3 | H | 7 | **13, conditional.** The lane run found that chasing crates costs 25-31 points; build only if SK4b or SK6b still fail after phase C |
| Visible purse band, queue tells | genre R3, tested by economy and lane | 0 | 3 | 3 | M | | **Rejected** by measurement (2, 6) |
| A drain on the side pushed back before Siege | structure 1.7 | 1 | 4 | 3 | H | | **Rejected** by measurement (6) |
| XP for holding ground | lane 1.4 | 1 | 3 | 3 | M | | **Rejected** by measurement (6) |
| A big-spend tell at the gate while a Legendary trains | genre R1 | 1 | 4 | 4 | L | | **Rejected.** The 23 s walk already shows every wave |
| Archetype names for plans (genre R4 proposed Push, Raid, Siege, Hold) | genre R4 | 2 | 4 | 4 | L | | **Folded into 10**, with new names: Siege and Hold are taken (the phase, the stance) |

Dropped for adding busywork, randomness that beats skill, pay-to-win pressure or clutter: the random hand, the in-battle trade chip, the big-spend tell, rising prices for repeated cards, a leaking gold cap, more buttons. Nothing in the plan sells anything, adds a currency or adds an always-visible control.

### 3.1 Tier 0: the skill board (tools only)

**0. The skill board.** `npx tsx tools/sim-cli.ts skill --mode smoke|full`, with `--patch` and `--signatures N` (WP12). It promotes this pass's scratch policies into `tools/proxies.ts`, all on the steady opener (one turret at 0:00, Granary and six research picks from 0:20, trains from 0:06): `steady`, `steady_wave`, `steady_counter`, `steady_ctrbank` (the reference, the two-rule script), `greedy_open` (today's `balanced`, which fields its first troop at about 3:01) and one knob variant per lever. This fixes a tool caveat: every gate row that uses `balanced` as the reference measures against a greedy opener, which changes which decisions look good (systems 3.1, 3.3). It prints the seventeen rows of section 4 with targets and exits non-zero when a gated row fails; the two trigger rows (SK4b, SK6b) print their verdict without failing the run. Scripted rows play paired seeds and report the paired difference (section 4, "Sample sizes").
- **Dependency.** SK7, SK10, SK11 and change 3's A/B use the `rating` command and `tools/rating.ts`, which exist only on branch `ranks-code` (the ranks P0, with `MatchJob.levels` in `tools/lib/jobs.ts`); `tools/sim-cli.ts` on `main` (d8bc209) has no `rating` command. The first step merges those P0 tools to `main` (they are unchanged since the P0 commit); until that merge lands, the three rows print as stubs.
- **Effort.** 4 agent-days (merging the P0 rating tools 0.5, tool and rows 1.5, proxies 1.5, tests and the first report 0.5).
- **Why first.** Every change below has a go/no-go on this board. Items 1/9 and 41 need the same gradient before a rating means something.

### 3.2 Tier 1: numbers only

#### 1. Trades win the race

- **Rule and numbers** (data, `src/content/raw/economy.ts`, `EconomyRules`):

  | Field | Today | New | Lever range |
  |---|---|---|---|
  | `ownLossXpBp` (XP back when your unit dies) | 5,000 | **2,000** | 2,000-3,000 |
  | `bountyXpBp` (kill XP) | 7,000 | **9,000** | 8,000-9,000 |
  | `baseDamageXpPerPct`, `passiveXpPerSec` 5, `xpCapBp` 15,000, `underdogBp` 5,000, gold bounty 50% | as today | unchanged | |
  | `WINDOW_XP[0]` | 620 | 620; 580 only if the full run's tier VII mirror first evolve is above 75 s | 580-620 |

  First-age arithmetic on the T7 mirror's sources: 348 passive + 160 × 9/7 + 133 × 2/5 ≈ 607 XP against 641 today, so the first evolve stays near its 60-75 s target. Over a whole Short War the same sources give less: the winner's 6,149 XP becomes about 5,852 (−5%) and the loser's 5,937 about 5,353 (−10%) (systems 3.7), so later ages arrive later; the guards below watch it.
  `fort.bountyXpBp` (7,000, the XP for breaking a fort) stays: a lost fort refunds no XP today, so a fort trade already favours the breaker; 7,000 → 9,000 is a lever only if the fort rows show forts going unanswered. Power kills pay no XP (`powerKillXpBp` 0), unchanged.
- **Evidence.** Two independent runs of the adopted two-field patch (economy, and the review rerun), and the structure run, which also doubled base-damage XP (8 → 16 per 1%, a lever this plan drops). Short War, same seeds as their baselines:

  | Row | Today | Two-field patch (the change) | Three-field run (also base-damage XP 16) |
  |---|---|---|---|
  | Tier VII mirror, gap between first evolves, median (p90) | 2.1-2.5 s (7-10 s) | **10.2 s** (21 s), n = 20 | 10.0 s (18 s), n = 20 |
  | Gap between second evolves, median | 4.3 s | 11.1 s | not measured |
  | Counter-and-bank vs the plain script: the winner evolved first | **5%** (n = 10) | **100%** (n = 10, review rerun; still wins 100%; gap 9.0 s) | 100% (n = 10) |
  | Counter-and-bank vs tier VII: the winner evolved first | 50% (n = 12) | **42%** (n = 12, review rerun) | 42% (n = 12) |
  | Tier VII mirror: the first evolver wins | 43-45% | 60% (12 of 20) | 50% |
  | Winner's XP over the loser's, median | +0.6% | +8.5% | not measured |
  | Winner was 20+ base points behind at some time | 2 / 20 | 4 / 20 | 2 / 20 |
  | First evolve, median | 64-68 s | 76 s | 64.5 s |
  | Median length; Final Bell (mirror) | 7:22; 0 | 7:27; 0 | 7:21; 0 |
  | Cheap, random, mono Heavy spam vs VII (n = 24) | 0 / 0 / 0% | 0 / 0 / 0% (cheap spam reaches Medieval 3:18 instead of 2:55) | not run |
  | Counter-and-bank vs tier VII (n = 12), SK8 | 58% (Bell 8%) | **67%** (economy); **67%, Bell 17%** (review rerun) | 75% (Bell 25%) |
  | Tier VII vs tier V (n = 40) | 52.5% | 52.5% | not run |

  The change creates a race without longer Short Wars, fewer comebacks or help for spam, and against a weaker trader with the same cards the better trader now evolves first every time. Two costs: against tier VII the evolve order did not follow the result (50% → 42%, n = 12), and the two-rule script's win rate against tier VII rose 9 points in both two-field runs (SK8, the ceiling, moves the wrong way). Alone, it does not separate the AI tiers; that needs change 3. Standard and Full War are not measured yet.
- **The player's experience.** You win a fight and your XP bar jumps; you lose troops and get little back. Against an opponent who trades worse, the side that trades better evolves first (10 of 10 in the rerun), and its new age (×1.16-1.35 power) meets the old one: a window of 10-20 s to press. Against an even opponent the order still has to be shown at full size (SK5): in the tier VII runs the winner evolved first only 42% of the time. The side behind holds near its turret and trades carefully until its own Ascension, helped by the existing catch-ups (underdog +50% for killing a higher-age card, −20% research while behind, Last Stand).
- **UI and teaching.** No new control: both XP bars are already public. One War Path hint on a Bronze node ("You won that fight. Your next age is closer."); one line in the match story (6), such as "You reached Bronze 14 s before them". Strings through i18n under the copy guide.
- **AI.** Every tier plays it through the same numbers. From tier V, an age-window term in the push score (A7.2): when the bot has evolved and the foe has not, it pushes harder for 20 s; when the foe is ahead in age, it prefers Hold inside its turret cover until its own Ascension. Weights in `src/ai/tiers.ts`.
- **Measurement and target.** Measured with its age-window AI term, at full size, in Short, Standard and Full War. Board row SK5: in decisive pairs the winner evolves first ≥ 70%; the tier VII mirror's first-evolve gap has a median of 5-15 s and a p90 ≤ 30 s; the first evolver wins 55-65%. SK3: an "age window" lever (hold when behind in age, press when ahead) ≥ +5 points. Guards: **SK8's win rate**, not only its Bell (the two-rule script against tier VII and X; the release rule's 5 points apply); comebacks (winner 20+ points behind at some time) ≥ 10% of tier VII mirrors; the army leader at 3:00 wins ≤ 80% of mirrors; spam rows; first-age stay 60-75 s; A18.12's "no age after the first under 75 s" and "the winner's evolve lead at the 3rd evolve ≤ 30 s (median)"; A18.3.1's median stays per age in Standard and Full War; Final Bell; the two-rule script's Bell against tier VII (lever: loss XP 3,000).
- **Merge rule.** Change 1 merges together with its age-window term if SK8 worsens by 5 points or less at full size. If it worsens more, change 1 waits for the balance window of change 3's upper-tier retune (step 4b, after phase C), or ships earlier only under the release rule (a written reason and the lead's sign-off). Section 5 carries this.
- **Documents.** A18.3.2's table; A2.11's comeback list (own-loss XP 20%); A18.2 rule 6 gains one sentence: XP to the winner of a trade is how the genre converts a trade, the gold bounty stays 50% and the catch-ups stay, so the winner is not paid twice in gold. A16.2's "less loss XP: no useful effect" stays true for what September measured (spam and stalls, audit V1); this pass measured the race. A `docs/decisions.md` entry.
- **Effort.** 2.5 agent-days (content 0.5, gate runs in three formats 1.5, AI term and docs 0.5). No `SIM_VERSION` change: the content hash moves, and the goldens play the frozen fixture.
- **Relation to the planned items.** Item 12's ranks open by age position, so the race leader opens rank II first: report the rank-II timing gap (target ≤ 20 s at the median). Item 42's Mint pays gold only and is untouched. Doctrines (12): A16.10's own counterplay (the side that evolves second sees the first's pick and can answer it) now follows the fights. Item 15's eight-age thresholds (620, 1,200 … 1,700) were set from today's XP income to bring the eighth age at about 10:20; with change 1's lower whole-match XP they must be re-measured (each age's stay and the eighth age's arrival, Long War) before they are fixed, so item 15 and change 1 share one balance window or item 15 measures with change 1's patch on.

#### 4. Fair answers

- **Rule and numbers.**
  1. A numbers pass on the live per-card outliers in their one-age windows to the A2.14 band of ±3 points: Ursa Paladin +26.4, Torch Runner +14.5, Elk Chieftain +9.5, Hunting Wolves −11.0.
  2. A new **reported** row, "a profitable answer": for every Heavy, Epic and Legendary card, the best same-age Common or Rare's duel score while spending at most 70% of the threat's gold (for example 2 Spear Hunters, 200 gold, against an Elk Chieftain, 350). Unequal-gold pairs join `tools/counters.ts` (the duel harness exists in `src/sim/duel.ts`); 7,000 bp and the 5,500 bp reference are data. It is not a gate, because duels do not predict matches: Ursa Paladin has strong duel answers (Kennel Master 93.5%) and still wins +26.4 points in matches, while Mammoth Matriarch has no duel answer even at equal gold (Boulder Hurler 47.4%, Spear Hunter 29.2%) and is not a live outlier. Forcing every big card to lose duels to a 70% answer would need large nerfs, push their match rows out of ±3 and make "never buy big" the new dominant line (the economy proposal's own risk note: "the match rows decide"). A failing duel is fixed only when the card's match row or the cheapest-answer lever also fails.
  3. The A16.13 plan-family check with drop 1 on: no family wins ≥ 60% against every other.
  No new deck constraints: no plan point budget and no fewer slots.
- **The player's experience.** Building a War Plan is a choice, not "always take the Legendary". Where a cheap answer holds, "I stopped their 350-gold Legendary with 200 gold of spears" becomes a play, and the cheapest answer that holds becomes a decision.
- **UI.** Card Info's "Weak vs" line names the cheap answer and its price where the reported row finds one that also holds in matches ("2 × Spear Hunter · 200"). The tray's counter chip stays as it is.
- **AI.** From tier V, the counter pick prefers the cheapest answer that clears the gate (a `counters.cheap` table generated with the matrix); below tier V the bot keeps the equal-gold best, one more thing that separates the tiers.
- **Measurement and target.** Gated: SK12 (every card's match row within ±3; no family ≥ 60%; held balls ≤ 45% vs VII); SK3 "cheapest answer" lever ≥ +5 points; mono Heavy spam ≤ 35%. Reported: the duel row of rule 2.
- **Effort.** 3.5 agent-days (the duel row 0.75, the numbers pass 1.75, the AI table 0.5, the family check 0.5).
- **Relation.** After drop 1's switch-on decision, because drop 1 moves per-card rows (fix round F1d retuned four drop cards). Before items 1/9 and 41 make results visible. If change 9's prototype passes, the Legendaries are tuned with it on. Item 15's Samurai cards join the same rows.

#### 5. Lighter levels (owner question 1)

- **Rule and numbers.** `economy.levelStepBp` 500 → **350**: each level adds +3.5% HP, damage, heals and shields, so L10 is +31.5% over L1 instead of +45%. Unchanged: copies, Amber, capsules, the Daily's L7, the Skirmish "Standard levels" switch, the planned online L8.
- **Why 350.** The rating edge scales roughly with the step, so 350 gives about 150-160 points, about 70% for +1 level: the value A16.2 assumed. With change 3's spacing after phase C (V → X ≥ 300 points) it brings SK11 to about 1.9-2.0 (300 ÷ 150-160); SK11's target is set to that (≥ 1.8).
- **The player's experience.** Upgrades still make cards visibly stronger, and the hammer slam stays. A better plan or better play beats one level of cards more often than not, and "they had better cards" explains fewer losses.
- **UI.** None beyond the stat panels' numbers.
- **AI.** None.
- **Measurement and target.** SK10: +1 level 66-74% at L5 (about 70%), +2 levels ≤ 85%, Short and Standard (`sim-cli rating`, 800 per cell, the edge pooled over L3, L5 and L8 by the tool's maximum-likelihood fit); War Path levels back in their role bands; item 1's `levelPoints` and change 3 step 6's per-level edge re-measured (both were set from about 220).
- **Effort.** 2.5 agent-days (rating rows 0.5, War Path band reruns and offset retune 1.5, docs 0.5).
- **Risk.** Long-term goals feel smaller (the owner's years-long Amber curve of 2026-10-07 stays, but each step is worth less). Over-levelled players climb arenas more slowly, which is intended.

#### 7. Cover that pays (a gate on item 12)

- **Rule.** No new rule. Item 12's turret paths (rank I Reinforced +20% damage, rank II Drilled Crew +20% fire rate, rank III Heavy Shot ×1.5 against armored and mech or Tar Shot, a 25% slow to move and attack speed for 1.5 s) must make "fall back and fight under your turrets" pay. Gate on items 12 and 42's P0: with item 12's tree on, `fall_back` (the reference plus: fall back to the turrets when out-valued ×1.3 with the enemy front in its half, Charge otherwise) scores ≥ 50% against the reference. Today it scores 37.5% (n = 16).
- **Levers, in order:** Tar Shot slow 2,500 → 3,000 bp; rank I damage 2,000 → 2,500 bp; then item 12's own turtle levers (rank prices +25, Heavy Shot ×1.5 → ×1.35). All inside item 12's turtle band: each turtle ≤ 45%, at most 50% of its matches at the Bell.
- **The player's experience.** Outnumbered, you fall back; their wave follows into your ranked turrets, slows, loses its charge, and your survivors counter-push. Falling back becomes a play, not a surrender.
- **UI.** Item 12 shows the ranks. One line in the A8 hint pool: "Outnumbered? Fall back and fight under your turrets."
- **AI.** From tier V, widen A18.4's Fall back rule to "out-valued ×1.3, enemy front in its half, two or more ranked turrets".
- **Effort.** 1.5 agent-days inside item 12's P0 and P4.
- **Relation.** Item 12 is approved; this gives its turret paths a lane job and a number.

### 3.3 Tier 2: rules within existing kinds

#### 2. Show the stakes

- **Rule.** No sim change. The view draws rules that already decide matches, from the public observation (`lastStand`, `phase`, `escalation`, unit positions) and the content numbers:
  1. **Last Stand's reach.** Once a base is at or below 35%, a dashed band marks 450 lu (`lastStand.radius`) in front of its gate; armed (≤ 25%), the band turns solid with the horn on it. When a Last Stand fires, a 1.5 s "Last Stand" caption sits at the blast, so a wipe has a visible cause.
  2. **The falling gate.** From Overdrive, a faint cracked band 300 lu (`gateFall.lu`) in front of each gate. The Overdrive banner becomes "Overdrive · double gold · troops lost near your gate cost your walls".
  3. **The Siege call.** At Siege − 30 s (Short 6:00, Medium 9:30, Long 14:00, from `FormatDef.escalation`) a 1.2 s banner "Siege in 30 s: the side fighting in its own half crumbles", a thin line at mid-lane and a pulse on the minimap's rope marker. At Siege − 10 s, if your front is more than 40 lu (`ropeDeadBandLu`) behind theirs, your HP bar edge cracks (a fact). The Charge segment of the stance control glows only if the advice passes (below), because a glow on Charge is advice to charge. Visual only.
  4. **Honest reasons on the Result**, the first that applies wins. The rope dealt ≥ 40% of the loser's base damage: "Siege began with the fight in your half". An enemy Last Stand killed 8 or more of your units: "Their Last Stand broke your army at 3:17". Only then the trickle tip, when the A16.6 detector fired (and, once 6 exists, the trade total was negative). Otherwise today's tips. Match 6 of the play log got the trickle tip after a Siege loss; with this order it gets the Siege reason.

  View ids through the manifest and the ArtProvider: `fx.band_last_stand`, `fx.band_gate_fall`, `fx.siege_line`. It reuses A2.10.2's HUD (the cracked bar, the Crumbling chip, the rope marker) and A2.11's horn.
- **The player's experience.** Sudden death turns into "I was told, and I chose". You see your clump standing in their horn's reach and hold back, or send a few cheap troops in to draw it. You see Siege coming and get past the middle, or accept the crumble.
- **UI and teaching on a phone.** The bands are ground decals under the troops, at about 35% opacity with a hatched edge, never colour alone. One band per side at a time, and only in its window. The Siege call uses the existing banner slot; nothing new sits in the tray. Lite keeps the decals without animation. First-seen captions within the A8 limits: "Their Last Stand is armed. Troops inside the band will be blasted." and "Siege in 30 s. The side fighting in its own half loses walls every second." Playwright captures at 844 × 390 and 1280 × 720 at 6:00, at 6:20 in the crumble state and with an armed horn, seen beside drop 1's tells and the power ghost.
- **AI.** None here (bots already stage forward 30 s before a rope, A2.10.2); the bots' own fixes are change 3.
- **Measurement and target.** SK3 `horn_aware` (holds outside 450 lu while the horn is armed, until it fires or the base is ≤ 12%) against `horn_blind`: ≥ +5 points. `siege_aware` (stages past the middle at Siege − 30 s without spending its bank) against `siege_blind`: reported. The lane run's cruder "spend everything from 45 s before Siege" scored 43.8% against the reference, so the **advice** ("Get past the middle before Siege") and the Charge glow ship only if `siege_aware` passes ≥ +5 (section 4's pass rule); the stakes, the cracked edge and the factual reason ship either way. SK14: the Result's reason names the measured cause in ≥ 80% of 200 replayed losses (rope ≥ 90%). The owner test: "did you see Siege coming, and can you say why each wipe happened?"
- **Effort.** 3.5 agent-days (VIEW bands and line 1, HUD call and crumble state 0.75, Result reasons 0.5, strings and teaching 0.5, Playwright review 0.5, the two proxies 0.25).
- **Relation.** No planned item touches it. It gives item 28 a visible reason to lead a troop out of the band, and it teaches the phase play the genre note (R8) found missing.

#### 3. Opponents that punish

- **Rules** (WP3 and META; the same commands and the same delayed observation for every bot, A7.1):
  1. **The floor.** The Rookie AI bonus is not part of it: since the owner's feedback of 2026-09-28 it covers only the two onboarding matches (+50 points of mistakes, `arenas.ladder.newPlayer` `{ matches: 2, mistakeBonusBp: 5000 }`), and this plan does not widen it. So from match 3 a new player meets the floor with no handicap, and the floor is measured for that (below).
     - **Trace first.** Before any rule is written, a trace of Arena 1 matches (tiers 0-II, the starter plan camping the bot's gate) logs every moment the Home power could have defended the gate: the bot's gold, the cast's ROI against the tier's bar, and which rule declined it. The play note read "held for minutes" from the "?" mark, which shows until a power's first cast, so the cause is unknown. The floor fixes the cause found: gold (the Home cost joins the gold float while the gate is threatened), the ROI bar (a gate-defence bar for these tiers), or a missing rule (the rule below).
     - **Home defence, tiers 0-VI** (where bait discipline is off): a loaded, affordable Home power is cast on auto-aim when 2 or more enemy troops stand within 450 lu of the bot's gate or its base was hit in the last 2 s. Tiers VII-X keep A2.9.9's bait discipline, which already allows a cast when the base took damage in the last 3 s, so two cheap troops cannot drain an Expert bot's Home power before the wave and A2.9.12's AI row (tier VII casts on covered values < 200 at most half as often as tier V) holds.
     - **Counter floor, tiers whose `counterDepth` is 0** (0-II): a minimum counter chance shaped by A16.3 rule 3's smooth multiplier, m = 1 + 2.5 × max(0, s − 0.4) capped at 2, where s is the largest role group's share of visible enemy army value. The bot trains that group's counter with chance (m − 1) × 50%: 0 at 40%, 25% at 60%, 50% at 80% and above. There is no threshold for a spammer to sit under, as rule 3 intends. Tiers with a `counterDepth` keep their own scoring.
     - **Turrets:** no tier sends a lone unit into two or more turrets. Tiers 0-II may send one into a single turret, which is rule 4's visible mistake.
  2. **Play around Last Stand** (from tier III): while the enemy horn is armed and more than 6 of its troops stand in the band, it holds, trains nothing into the band and keeps 1-2 cheap troops pressing; it charges again once the stand has fired, or when it can take the base under 10% before a 1.0 s stand could land; it holds at most 15 s.
  3. **Find what pairs the tiers.** An A/B on the ranks P0 tool: `counterDepth` and `maxTurrets` interpolated (as a seeded per-decision chance between the two listed rows) instead of taking the lower row; then each even-tier switch alone. Its reach is limited: `maxTurrets` is 4 from tier I to X and `counterDepth` is "all" at both VII and X, so the interpolation can split the pairs from I to VII (counter depth 0 → 1 → 3 → all) but not VII-VIII or IX-X, where the numeric columns already interpolate and still measure flat (8v7 49.5%, 10v9 46.4%).
  4. **Retune the rows** (data in `src/ai/tiers.ts`), in two steps. **4a** (phase B): the pairs step 3 can split, from tier 0 to VII, to 55-65% each, with tier V staying the 1,300 anchor. **4b** (after phase C, when the reads exist): the upper pairs, VII to X, through reads, not speed: the age-window term (1), the caught read (8), the muster read (9); then V → X ≥ 300 points and every arena's range ≥ 150. Low tiers trade some reaction slowness for visible strategic mistakes (spend at once, a random card one decision in three, one lone unit into a single turret) at their measured strength. No tier is made weaker to widen a gap (A16.1).
  5. **Measured anchors** (phase B). The tier strengths from the rating refit are stored as content and refitted each release; matchmaking picks the tier whose anchor is nearest rating + edge − 70 (the 60% target, ranks P0 step 2b) instead of inverting 800 + 100 × tier; the skill tier (A15.9) reads the same anchors.
  6. **The level step** (phase B; owner question 3; item 1's unblock). Matchmaking picks the tier and the bot's card level together: the refitted anchors plus the band's level edge per level, nearest to rating + edge − 70, with the bot level within ±2 of the arena's (the ladder already rolls it ±1, A6.8). This is the ranks P0's measured option: with anchors alone no AI is strong enough for a player whose cards are above the bots' (+1 level needs an opponent near 1,450, tier X is about 1,400), while with the level step all 12 model cases end at 1,296-1,312 with 59.6-60.6% wins and the strength sweep from 900 to 1,700 stays at 59.8-60.8% (within ±1, every case passes except card edge +2, at 65-73%). It changes `meta/matchmaking.ts` only, not the AI or the sim. Disclosure: the opponent's shown rating includes the offset; VS shows the plan levels as today, and a bot whose cards are above the arena's level shows "Cards Lv +1" (or +2) on its VS chip, a labelled AI and a found player alike; Settings › About says "Opponents' card levels can differ from your arena's to keep matches even". Never above L10. Tuned for the win rate only (A15.1 rule 10). After step 4b, the range narrows to ±1 if the model check still passes. If the owner says no, item 1's rating waits for step 4b.
- **The player's experience.** In Arena 1 the first opponents defend their gate and answer blind spam, so the first lesson is "read and answer", not "tap the cheapest card". After phase C each difficulty step is a slightly stronger opponent, never the same one under another number. Hard and above wait out your horn, press when they out-age you, and punish your fallen Legendary.
- **UI.** No new screen. The floor teaches by itself: spam now loses, and the existing counter chip and loss tip point at the answer.
- **Measurement and target.** SK7 in two stages: after phase B, the pairs from tier 0 to VII at 55-65% where step 3 found a lever; after phase C, every pair 55-65%, VII vs V ≥ 65%, X vs VII ≥ 60%, V → X ≥ 300, every arena's range ≥ 150. SK8 (the two-rule script ≤ 45% vs VII, ≤ 30% vs X); SK9 (cheapest spam ≤ 40% vs tier 0, ≤ 25% vs tier II); **SK9b, the new player**: a proxy for matches 3-20 (the starter plan at L1, a mix that trains the counter to the largest visible group half the time and a random card otherwise, deciding every 1.5-2.5 s) against tiers 0-II at the arena's level with the floor on wins about 65% (60-70%); if it fails, the floor phases in by matches played or by arena (for example Home defence from match 3, the counter floor from Arena 2), not by a wider Rookie window. The ranks P0 criterion 3 (12 of 12 cases at 60 ± 3%) with the level step in phase B. Guards for the floor: `bait_wave` against tier VII no better over `plain_wave` than today (+0.8 / +2.4) and A2.9.12's AI row; `bait_switch` (mass one class until the bot counters, then train what beats the counter) against tiers 0-II no more than 5 points above the same spam without the switch. War Path role bands rerun; Home power casts with enemies at the own gate ≥ 80% of eligible moments for tiers 0-VI; units lost to an enemy Last Stand −40% for tier III+.
- **Effort.** 9.5 agent-days: phase A 3.5 (the trace 0.25, floor and Last Stand rules 2, the new-player proxy 0.25, the A/B 1); phase B 4 (retune 4a 1, anchors and nearest-anchor choice 1, the level step 1, gates and the P0 rerun 1); after phase C 2 (retune 4b 1, gates 1).
- **Relation.** Step 6 unblocks item 1's rating in phase B if the owner says yes (criterion 3 failed only on matchmaking; the rating itself measured play within ±40); otherwise criterion 3 waits for step 4b. Item 41's Daily difficulties map to anchors that mean something. Item 28's bot leads with the same commands. It is the "top tier that plays differently" no planned item provides.

#### 6. The match story

- **Rule.** No sim change. The session samples the public state once a second (as the scratch tools do) and reads the existing events (`died` with card, killer and bounty, `goldEarned`, research completions). On the Result's existing stats step, **replacing** rows rather than adding a step (A15.13, the meter test):
  - one card with two thin lines over time: army value lead (trained troops on the lane) and the base HP gap, with markers for both sides' evolves, Last Stand and Siege start;
  - the turning point (the last army-lead change before the decisive base lead) as a dot with a line built from events ("Their Last Stand at 3:17");
  - three numbers: "Army lead held 3:40 of 7:05", "Age race: you evolved 6 s before them on average", "Gold from trades: +420 against +310";
  - behind a tap: idle gold (gold above 400 held while your army stood behind your flag for 20 s or more) and what each economy pick returned (Granary, Market, a Mint).

  Thresholds (3 s without contact ends a fight, 400 gold, 20 s) are data in `src/content`.
- **The player's experience.** "I was winning from 2:10, and here is where it turned." A good opening feels good even when the bars only moved at 6:30. The Granary and the Mint finally show what they earned, which items 12 and 42 both ask for.
- **UI on a phone.** A card of about 760 × 170 at 844 × 390 with large labels; a tap opens the full-width graph; it draws in under 300 ms with eased lines (A12). It must look like Ageborn's own war ledger (stamped coins in the age palette, the lane's pennants as markers), not a web analytics chart. Playwright at both sizes. Review (A16.16, v1.1) later links each moment to its replay tick.
- **AI.** None.
- **Measurement and target.** SK14, before it ships: the side with the larger trade total or the longer army lead wins ≥ 75% of tier VII mirrors and ≥ 80% of decisive scripted pairs; if not, the definitions change first, because a number that disagrees with the result teaches the wrong lesson. Owner test: "could you see why you lost?"
- **Effort.** 4.5 agent-days (sampling and ledger 1.5, the card 2, strings, tests and the validity run 1).
- **Relation.** Items 1/9 and 41 give a rated win a story without moving any rating; nothing shows on Home.

#### 8. Caught committed (owner question 2)

- **Rule** (a rule within the damage pipeline and the windup cancel; data in `economy.power.committed`):
  - A troop is **committed** while, in public state, it is charging (Momentum's run-up full or its charge swing pending) or aiming (an Aimed Shot windup, 1.4-2.8 s by card). Only states that last long enough to read and answer are in: the cast still has to be dragged on a phone (a tap only opens aiming) and its telegraph lasts 1.0 s (A2.9.6).
  - **Judged at the cast, not at impact.** A target is **caught** if it was committed when the cast's telegraph started, or is committed at impact. So reading an aim line or a run-up and casting within it counts, whether or not the shot or the charge has landed by the time the power hits; the player is never asked to predict the moment 1.0 s ahead.
  - A caught hit: damage × `committedBp` / 10,000 at pipeline step 8, beside the Legendary ×0.5, integer-truncated; stun, snare and slow durations × `controlBp` / 10,000; a windup still pending at impact is cancelled, as a knockback does today (A2.7).
  - Start: `{ committedBp: 15,000, controlBp: 15,000, spoil: true, states: ['charging', 'aiming'] }`.
  - **Left out, measured separately:** leaping (a leap plus 500 ms lasts about as long as the telegraph, so catching one is a guess) and formations (a held Shield Wall or a closed testudo is a standing state: "cast on formations" is a rule of thumb, which A16.1 test 5 rules out, not timing). Each can join only if its own lever row shows that timing, not a habit, earns the bonus.
  - **Numbers:** every damaging power −10% in its A2.9.6 family target. An untimed cast keeps 0.9 of today's value; a cast that catches half its targets gets about 1.13, and one that catches all of them 1.35 (0.9 × 1.5), the most the rule can give.
  - **Unchanged:** the target cap (1-6), the screen (nearest your gate first, so a cheap squad in front still soaks a cast), the telegraph, powers ignoring unit reductions. Content without the field plays as today.
  - Contracts: `units[].aiming` (shared with item 28's `aimingAt`) joins the observation (`charging` is already there); `PowerCastState` keeps the ids committed at the telegraph's start. A minor `SIM_VERSION` bump with one new golden (a cast into a charge and into an aim, one cast started inside each state that lands after it ends), or it rides items 12/42's contract bump.
- **The player's experience.** You hold your power while their chariots line up. The moment the lead chariot starts its charge, or a Belly Bowman's aim line appears, you drag the power onto them: it lands heavy, and an aim still in progress is lost. Cast while they are still walking and you get the plain hit. A skilled opponent baits your power with a cheap squad in front before the charge goes. The owner's rule against "wait for a big army and wipe it" holds: the cap and the screen stay, and the most a cast can gain is ×1.5 on its capped targets.
- **UI and teaching.** No new control. While you aim, the ghost's numbered pips (A2.9.5) turn gold on troops that are committed now, which is what the rule checks when you release. A caught hit plays the heavy impact with a 60 ms hit-stop, and a spoiled swing shows the Shove's stagger break. One first-seen caption: "Caught: troops that are charging or aiming take 50% more from powers." A War Path node per drop (Stone L2's chargers, next to "Hold, then Charge").
- **AI.** The power value (A2.9.9) counts a caught target ×1.5. From tier V, with a loaded power and no threat at its gate, a bot waits up to 6 s for a commitment it can see coming; from tier VII it casts inside an aim or a charge with its decision interval, its snapshot delay and the tier's aim error, so it reads the same state a human reads, and because the whole aim or charge counts, its faster decisions buy little; tier X baits enemy powers with a cheap squad before it releases a charge. Reaction floors stay (≥ 300 ms).
- **Measurement and target** (on drop 1 content; section 4's sample sizes; a smoke run only stops a clear failure): `power_read` (casts only when 2 or more eligible targets are committed, else holds up to its reload + 10 s) against the same script's value habit +5 to +12 points; `bait_wave` minus `plain_wave` ≥ +5 (today +0 to +2.4); value per gold 1.15-1.35 for `power_read` and ≤ 1.0 for cast-when-loaded (today 0.97-1.04); **SK13 for the rule**: `power_read` deciding every 3 s against every 0.5 s within 10 points, so the bonus rewards reading, not hands; `no_power` still loses 60-80%; power share of value killed no higher than today's 18-20%, with A2.9.12's 5-12% target kept as the open row it is (this change does not relax it); each held ball against tier VII −5 points or more; drop 1's G6 formations still +2 to +8. **Go/no-go** after a 2.5-day prototype: `power_read`, `bait_wave`, the SK13 row and the formation row pass section 4's pass rule, or it stops there.
- **Levers:** `committedBp` 15,000 → 12,500 if a power row overshoots; `formed` or `leaping` join the states only on a passing row of their own.
- **Documents.** A2.9.12's static row ("median value per gold 1.2-2.0 per damaging power") is amended in the same change: the static check scores an untimed hit, so its band scales with the −10% (1.2-2.0 → 1.08-1.8), and the in-match caught value gets its own row (`power_read` 1.15-1.35). In matches, untimed casts fall from today's 0.97-1.04 to about 0.87-0.94. A `docs/decisions.md` entry records it.
- **Effort.** 7 agent-days (contracts 0.5, SIM 2, content 0.5, AI 1.5, VIEW and HUD 1.5, gates 1).
- **Relation.** It needs drop 1's states, so it waits for the switch-on. It gives the charge and aim tells a second answer besides a card, makes item 28's dodges worth more, and adds a timing answer to the held balls beside drop 1's Siege range (on drop content the line ball is already down to 24.0% after F1d; the live long-range and shield balls read 31-41.5% against tier VII).

#### 9. The Legendary musters

- **Rule** (data plus a small sim rule), **per side, not per card**: every age has two Legendaries and A3 lets one loadout hold both, so a per-card muster would be bypassed by training the other one.
  - New `UnitDef.musterMs` (default 0) and `UnitDef.musterFrom: 'death'` say which cards start a muster and how long it is. Legendary cards: **30,000 ms from death**: the clock starts when that side's Legendary unit dies of any cause; a cancelled queue item starts nothing.
  - Until the side's muster tick, **every** Legendary `train` of that side is rejected with a new code `notReady`, beside today's `legendaryLimit` (one alive or queued) in `sim/commands.ts`. State: one per-side tick, `SideState.musterUntil`, hashed as an integer.
  - **Across an evolve** the muster carries on: the old age's Legendary leaves the tray, the new age's Legendary arrives locked until the same tick. An evolve does not clear it, so evolving is never a way out of a lost showpiece, and the window both players saw stays true.
  - Public: one per-side field, `Observation.me.muster` and `foe.muster`, the side's ready tick (0 when none).
  - **Never on Commons or Rares.** Epics stay at 0; a 12,000 ms muster from enqueue is a lever only if a gate finds Epic spam.
  - **A16.2 is restated, not broken.** It rejected per-card recharges on every unit as an anti-spam tool, because they throttled the answer (audit V3: the counter-picker against spam fell from 100% to 58%, with 83% of matches at the Bell). A muster on the one showpiece per side, which starts only at its death and is shown to both players, throttles no answer.
  - A minor `SIM_VERSION` bump and new goldens: a loadout with both of the age's Legendaries (the second is rejected while the first's muster runs), and a muster across an evolve.
- **The player's experience.** "Their Ursa Paladin is down. No Legendary of theirs can even start training for 30 s, then it needs 7 s to train and about 20 s to walk: push now." On your side: don't feed your Legendary to their turret. Killing the showpiece becomes a plan, and both players see the window, so the side that lost it can hold and the other can strike. This is the one part of the card cycle that fits one lane: a threat out of reach for a known time, with no random hand and no hidden cards.
- **UI.** Each Legendary tray card shows the same clockwise ring as the Fort card, with a lock tint, while the side musters; the Scouted chip's Legendary portrait shows a small ring while the foe musters (at least 20 px at 844 × 390). The ring reuses the fort-ring art through the manifest. One first-seen caption: "Their Legendary fell. No other Legendary of theirs can march for 30 s."
- **AI.** From tier V, a push term while the foe's Legendary musters with ≥ 10 s left (read from the public ring). From tier VII, it never sends its own Legendary alone into turret cover, and falls back when its Legendary is under 35% HP and its lane value is under half the foe's. Tier X baits the foe's Legendary into its Anti-heavy and turret, then punishes the window.
- **Measurement and target.** SK3 "punish the muster" lever ≥ +5 points with a Legendary in both plans (section 4's sizes), and again with both of the age's Legendaries in one plan; tier VII with the read beats tier VII without it ≥ 55%; from the rule alone, Ursa Paladin +26.4 → ≤ +10 and Elk Chieftain +9.5 → ≤ +5 (change 4 then takes every Legendary to ±3); spam rows and the Bell unchanged. **Go/no-go** after a 2-day prototype.
- **Effort.** 5 agent-days (sim 1.5, AI 1, the ring and Scouted chip with screenshots 1, gates 1, strings and docs 0.5).
- **Relation.** With item 28, leading a wounded Legendary out of a lost fight saves a window, not only 350 gold. Signatures give Legendaries identity; this gives their loss a cost. An item 12 rank III pick could later shorten it (not in v1).

#### 10. Pick the plan at VS

- **Rule.** A3's three saved plans get a switch on the VS screen. VS today shows for 2.0 s (2.6 s against a found player), and a tap skips an AI's VS; reading the opponent's style and choosing a plan in that window on a phone would be time pressure (A15.1 red line 12). So when the player has two or more saved plans, **VS waits for the pick**: the plan in use is preselected, a Fight button starts the match, and a calm 10 s bar continues with the preselected plan if nothing is tapped, so doing nothing is always fine. With one plan, VS plays as today. The wait (up to 10 s) counts as pre-match time in the match-length budget. No sim change. The opponent's style is shown first: an AI General's style ("Captain Kettle: rushes"), or for Ranked's found player the style tag of the plan its bot plays, which is true because it is the plan. The War Plan names each plan's archetype from its tags in every age it spans (genre R4); the four names are chosen by the copy guide's name method and checked against its glossary before the build, because genre R4's Siege and Hold are taken (the late phase and the stance), as are Raid's neighbour Raider (a signature) and Wall (a fort).
- **The player's experience.** Three plans for three matchups becomes a skill, and the opponent reads your choice from your first cards.
- **UI.** Three plan chips under the VS card, large touch targets, the Fight button as the one primary action, the bar as a thin calm fill (no ticking sound); a tap is confirmed with a stamp and the chosen chip slides into the nameplate (A12 easing).
- **AI.** Each General's row in `generals.ts` gains up to 3 plans and a matchup table (data). A bot picks from its own style and the battlefield, never from the player's War Plan or matches against other opponents (A7.1: bots never see the player's War Plan). A labelled AI General may also use what the same General saw in earlier matches against this player, and then says so on VS ("Rook remembers your last plan"). Ranked's found player is presented as a stranger, so it uses its own style only.
- **Measurement and target.** A counter-plan policy beats a fixed-plan policy by ≥ +5 points over all General pairings (section 4's sizes); no family ≥ 60% against all.
- **Effort.** 3 agent-days (the wait and the bar 0.5 more). **After drop 2**: before it, every loadout holds one of every role and the pick matters little.

### 3.4 Tier 3: new systems

#### 11. Single out (prototype beside item 28)

- **Rule.** Command `singleOut { side, id }` naming a visible, living, unburrowed enemy unit or fort (the Mint included); rejections `singleOutReloading` and `badTarget`; state `SideState.singleOut { id, untilTick, readyTick }`, hashed once used; data `economy.singleOut { durationMs: 8,000, reloadMs: 20,000, firstMs: 20,000 }`. For every own unit and turret that can hit the target and has it in range, the target becomes a priority class above the card's own; the existing 1.0 s re-check switches to it, and melee joins only if it reaches. **No damage bonus**: it chooses, it does not buff. It ends early when the target dies. Inert without the field: a minor `SIM_VERSION` bump, one golden. The name avoids `mark`, Focus and Spotting, which are taken.
- **The player's experience.** Their Friars keep a ball of Longbowmen alive at your flag. Held balls are the strongest scripted strategies left (live long-range ball 34.0% Short / 41.5% Standard, shield ball 31.3 / 39.0% against tier VII), and a ranged and healer ball contributed to two played losses (matches 2 and 7, decided by a Last Stand wipe and by the Siege). You tap one Friar; a pennant hangs over it, your archers and turret swing onto it, the healing stops and the ball breaks. Next fight you single out their crier before the charge, their Mint, or the Scorpion shelling your line. The opponent sees the pennant and can pull or screen the target.
- **UI on a phone.** It shares item 28's generous lane picker: tap your own troop to lead it, tap an enemy to single it out; the picker previews which troop it will take. The pennant (16 px over the HP pip, the side's colour, a gentle sway in the lane's cloth) is seen by both players, with a short horn tick. Too early, a tap shows "Single out in 12 s" (a deny reason, no new button). Desktop: click an enemy; the key O picks the best reachable target, as Space auto-aims. A first-seen caption the first time an enemy healer or crier is within reach of 2 or more of your shooters.
- **AI.** Tiers 0-II never single out; III-IV a healer or crier within reach of 2+ own shooters; V-VI by value (support, crier, aimer, Siege range, Legendary); VII+ also the Mint, a closing testudo and a charger about to hit its shooters; X a formation's linchpin. From tier V a bot pulls back or screens a support that carries the player's pennant.
- **Measurement and target.** `single_value` +4 to +10 points; `single_spam` (the nearest enemy on every reload) ≤ +1 over none, so the value comes from the choice; ≥ +5 against the held ranged and healer ball; tier VII with it against without 55-65%; SK13 attention within 10 points; support cards within ±6 of their live rows. **Go/no-go** after a 3-day prototype beside item 28's P0.
- **Effort.** 10 agent-days (contracts 0.5, SIM 2, AI 2, HUD and input 2, VIEW and audio 1.5, teaching 0.5, gates 1.5).
- **Why tier 3.** It adds a gesture and a state on a crowded phone lane (A16.1), and its value depends on item 28's picker. The owner sees it in the item 28 prototype before anything is built.

#### 12. Doctrines (owner question 4)

The A16.10 design stands (a pick between two doctrines at two evolves per match, offers visible an age ahead, drawn from a matchup pool, one bonus and one cost each within ±15%, pick-flip ≥ 30%). It was held for the owner's yes at a playtest. Change 1 makes its counterplay matter: the side that evolves second sees the first's pick and can answer it, and with a real race that order follows the fights. Its pool is unchanged (matchup doctrines, not ones for leading or trailing). Recommended: after change 1 is measured and the owner has played it. Size M in A16.10 (about 8-12 agent-days by this plan's yardstick; to be costed on a yes).

#### 13. The Supply Cache (only if needed)

A18.3.5 as written is almost never claimed: 5 of 80 crates in the economy run and 2 of 64 between scripts in the lane run (4 of 32 against tier VII), because units cross the 60 lu zone in about 1.4 s and the Hold flag stops at p 800. Chasing it cost the chasing script 25-31 points. **Build it only if**, after phases A-C, SK4b (the steady opener against greed) or SK6b (early base damage, an earlier decisive lead) still fail, or the owner's playtest still reports standoffs. Both fail today, and phases A-C are not designed to fix them, so this is the plan's real lever for that half of R3. Then the fixed rule from the economy proposal (claim with the ground front within 120 lu of p 1,000 and no enemy ground unit within 120 lu for 4 s; while a crate is out the Hold flag range is [320, 1,000] for both sides; 150 gold flat, no XP; gone after 30 s), with a 2-day prototype go/no-go: a cache-aware lever ≥ +5 points, SK4b ≥ 40% (the economy proposal's own target: the greedy opener wins ≤ 60% against the steady one), the first claimer wins ≤ 65%, the turtle band holds. One crate model per age through the manifest. Effort 7 agent-days.

### 3.5 How the plan relates to the planned items

| Item | What it already covers | Where it falls short | What this plan adds or asks of it |
|---|---|---|---|
| **12** War Council III and turret paths (approved today) | More levers worth something; rank III; turrets that can matter (turtles are at 0%) | Research is priced to break even in Short War (`no_research` 45.8% against the gate's 30%); turret paths make greed and turtles safer, which deepens R3; nothing for power timing or target choice | Change 7's `fall_back` ≥ 50% gate; SK4 must hold and SK4b must not fall with item 12 on; change 1's rank-II timing report; change 6 shows each pick's return |
| **42** the Mint (approved today) | The first greedy investment the opponent can hit; a target to read | Only a decision if greed can be punished; it tilts toward the side that holds the lane (about +400 gold, indicative); one target, not a rule | Gates for its P0: a Mint opener against a pressure opener 45-55%; "attack it when it is placed" worth ≥ +8 points; SK4 ≥ 70% with the Mint in the greedy plan; SK4b reported with the Mint. Change 6 shows its payback; change 11 can single it out |
| **28** lead one troop (prototype on `lead-proto`) | Direct moments: save, dodge, strike | The attention tax; its value depends on moments worth leading in; `leadFocus` duplicates Single out | Shared picker with change 11's prototype; `leadFocus` goes (it was its cut-list item 1); `lead.value` measured on the board with change 8 on; SK13 |
| **51/52** signatures and formations (drop 1 in its fix round, drop 2 built, both off) | Unit identity, tells, named counters, formations, chargers, raiders | Tells without verbs: a scripted Hold-then-Charge scored 31-41%; the held line ball on drop content is fixed (50.5% → 24.0% after F1d); no change to the race or the ladder | Change 8 gives the charge and aim tells a second answer (formations and leaps only on a passing row of their own); change 4's rows run on drop content; change 10 needs drop 2; add the row the A18.17.14 gates lack: `form_then_charge` against the reference on `--signatures 1` |
| **1/9** ranks and a visible rating | Makes skill visible; the rating measured play within ±40. Item 9's ranks are built on `ranks-code` (P1-P2, counting wins); item 1's rating waits for item 58 | It would mostly measure cards (+1 level ≈ 220 points against about 95 for tier V → X); with anchors alone, matchmaking cannot reach 60% for a player whose cards are above the bots' | Change 3 step 6 (the level step, owner question 3) unblocks item 1's rating in phase B; otherwise it waits for step 4b after phase C. Change 5 changes `levelPoints`; SK7, SK10, SK11; the P0 rating tools merge to `main` with change 0 |
| **41** a leaderboard (the Daily at release) | A fair comparison: L7 on both sides, one General's plan | The Daily score's validity is untested; a ranking means little while the bot gradient is flat | The skill gate before the board opens (BOARD-L0 review, `tools/boardDaily.ts`): on new dates, each script with its own dice, the two-rule script places above the plain one on one board ≥ 60% (interval above 55%, no difficulty under 50%), over a season (best 10 of 30) ≥ 80% with the lower bound ≥ 65%, and above `cheap_spam` over a season ≥ 95%; the paired point gap is reported without a bar (the old 150 target is retired: it cannot be reached at the win rates this plan allows); later, aggregate day-to-day rank persistence (target ≥ 0.4), decided with item 41's server and privacy text |
| **15** the Samurai Age, the eight-age Long War | Content | None of R1-R5 | Change 4's per-card rows cover its cards. Its eight-age thresholds were set from today's XP income; change 1 lowers whole-match XP (about −5% for the winner, −10% for the loser in the T7 mirror), so the stays and the eighth age's arrival (about 10:20) are re-measured with change 1 before the thresholds are fixed |

---

## 4. Skill metrics and gates for the tools

`sim-cli skill` (change 0) prints these rows, `nice -n 19` and with a timeout on the shared machine. Every scripted pairing plays both seats on the same seed, at L7 unless stated, in Short War, and in Standard War where the row says so. Sizes follow from the effect each row must detect ("Sample sizes" below).

| Row | What it measures | Today | Target |
|---|---|---|---|
| SK1 Decisions matter | Same deck: the two-rule script / bank only / counter only vs the plain script | 100 / 100 / 100% (n = 10) | ≥ 85 / 70 / 70% (a guard: no change may make decisions worthless) |
| SK2 No single line | The best policy's round-robin mean over the others; best minus worst | 95.6%; 70 points (n = 90) | ≤ 85% while best minus worst ≥ 50 points |
| SK3 Lever worth | Each lever with against without, same script: age window (1), horn aware and Siege aware (2), cheapest answer (4), fall back (7), power read (8), muster punish (9), single value (11), lead (item 28), cache aware (13) | Nine lane skills pooled 35.1% ± 7.8 (−15 points); never casting 50%; bait +0 to +2.4 | Each built lever +3 to +12 points (a change's own go/no-go may ask for more), none above +15; at least three levers ≥ +3 after phase C (800 paired matches per lever) |
| SK4 Greed is punishable by banking | Two-rule script vs `greedy_open`; again with the Mint in the greedy plan | 100% (n = 10) | ≥ 70% (a guard; passes today) |
| SK4b Greed is punishable early | The steady opener (trains from 0:06, does not bank) vs `greedy_open` | **10%** (n = 10; the greedy side wins 90%, systems 3.8) | ≥ 40%. A trigger row: it fails today, does not block a release, and decides change 13 |
| SK5 The race follows the fights | Decisive pairs: winner evolves first; tier VII mirror first-evolve gap; first evolver wins | 5%; 2-2.5 s median; 43-45% | ≥ 70%; median 5-15 s, p90 ≤ 30 s; 55-65% (Short and Standard) |
| SK6 The arc | Tier VII mirror: army-lead changes (median); winner trailed by ≥ 20 base points | 2; 10% | ≥ 2; 10-30% (guards; pass today) |
| SK6b The early score | Tier VII mirror, Short War: share of the loser's base damage that lands before Overdrive; time left when the first 25-point base lead appears | **4%; 0:59** (Standard 19%; 1:29) | ≥ 15%; ≥ 1:30 (Standard reported). A trigger row like SK4b |
| SK7 Tier ladder | Adjacent tiers head to head (the `rating` tool's pairs); VII vs V; X vs VII; V → X in rating points; each arena's range | Four pairs at 46-50%; 52.5% (n = 40); X vs VIII 31% (n = 16); about 95; Arena 8 31 | After phase B: the pairs from 0 to VII at 55-65% where change 3's A/B found a lever. After phase C: each pair 55-65%; ≥ 65%; ≥ 60%; ≥ 300; ≥ 150 |
| SK8 Ceiling | Two-rule script vs tier VII; vs tier X | 37.5-58%; 42% (n = 12) | ≤ 45%; ≤ 30%. Change 1 alone moved the vs VII row up 9 points (n = 12) |
| SK9 Floor | Cheapest spam vs tier 0; vs tier II, at the arena's level | about 87% vs II | ≤ 40%; ≤ 25% |
| SK9b The new player | Matches 3-20 proxy (starter plan at L1, counter to the largest visible group half the time and a random card otherwise, a decision every 1.5-2.5 s) vs tiers 0-II at the arena's level | to measure | About 65% (60-70%), with change 3's floor on |
| SK10 Level edge | +1 level, tier V mirror, L5; +2 levels | 78-80%; 87.5-95.5% | Reported; about 70% (66-74%, the edge pooled over L3, L5 and L8) and ≤ 85% if change 5 is adopted |
| SK11 Decisions over levels | Rating points of X vs V ÷ rating points of +1 level | about 0.45 (95 ÷ 209) | Reported until phase C; then ≥ 1.8 (V → X ≥ 300 ÷ 150-160 with change 5) |
| SK12 Meta health | Per-card match rows in their one-age windows; plan families; held balls vs VII; the cheap-answer duel row (reported) | Ursa Paladin +26.4 … Hunting Wolves −11.0; families unmeasured with drop 1; held balls 31-41.5% live | Each card ±3; no family ≥ 60% vs all; each held ball ≤ 45% |
| SK13 Attention | The same policy deciding every 3 s vs every 0.5 s | about 10 points | ≤ 10 points; gated for every new verb and timing rule (item 28, changes 8 and 11) |
| SK14 Legibility is true | The match story's leader wins; the Result's reason names the measured cause | to measure | ≥ 75% of tier VII mirrors and ≥ 80% of decisive pairs; ≥ 80% of 200 replayed losses (rope ≥ 90%) |

**Sample sizes.** A head-to-head cell of n matches has a 95% interval of about ±98 ÷ √n points: ±7 at 200, ±5 at 400, ±3.5 at 800. Each seed plays both seats, so the two matches of a seed are correlated (the ranks P0 caveat: a 200-match cell's effective sample lies between 100 and 200). Every scripted comparison therefore plays paired seeds and reports the paired difference (with against without, same seed and seat), which cancels the seed's own variance.
- **Rows that must detect 3-5 points** (SK3's levers, SK7's pairs, SK8, SK10's cells, SK13, SK12's per-card rows, and every prototype go/no-go): 800 paired matches per format.
- **Guard rows whose band is 10 points or wider** (SK1, SK4, SK4b, SK5, SK6, SK6b, SK9, SK9b, the spam and Bell guards): 200.
- **Pass rule** for a lever, a go/no-go or a "+N points" target: the point estimate reaches the target and the 95% interval of the paired difference excludes 0. A go/no-go that asks for +5 at 800 matches can pass only above about +3.5 measured noise, so a pass means something.
- **Smoke** (30-50 matches per row) only stops a clear failure: a 0% or 100% cell where the target lies between, or a point estimate more than 15 points off. It never passes a row.

**Measurement cost** on the shared machine (about 2 CPU-seconds per Short War match, about 3 per Standard; the review rerun's matches took 0.9-10 s, median about 1.6 s, at a load average of 9-10 on 4 cores):

| When | Runs | Matches (about) | CPU-hours (about) |
|---|---|---|---|
| A full board | SK3 10 levers × 800 (Short), SK7 12 pairs × 800, SK10 4 cells × 800, SK8 2 × 800, SK13 800; the 200-match rows; Standard for SK5, SK8, SK10 and the levers that pass | 27,000 Short + 8,000 Standard | 22 |
| Phase A | A smoke board (1,500); change 1 in three formats with its guards (4,000); change 3's trace, floor rows and A/B (8,000); change 2's two proxies (1,600); the first full board, in the release window | 15,000 + one full board | 10 + 22 |
| Phase B | Change 3's anchors and the level step (the P0 rating run, 6,400); change 5's SK10 and War Path bands (6,000); change 4's per-card rows (from the release gate's per-card runs); change 6's SK14 (1,000) | 13,500 | 8 |
| Phase C | Changes 8 and 9: prototype go/no-go 2,400 each, then full rows 5,000 each; change 10 (2,000); change 3 step 4b and SK7 at full size (10,000) | 27,000 | 16 |

SK2, SK7, SK10, SK12 and the full SK3 run only in the release window (or on the release machines, as release run 2 did). A change runs its own rows at full size and the rest of the board at smoke size.

**Guards** (existing A2.14 and A16.5 rows, rerun with every change): cheap / random / mono spam ≤ 20 / 15 / 35%; tier VII mirror Final Bell ≤ 10% Short, ≤ 5% Full; Short War median 7:00 with 80% in 5:30-8:30; first-age stay 60-75 s; first-mover 47-53%; the turtle band.

**Release rule** (a `docs/decisions.md` entry):
- A change that worsens SK2, SK7, SK8 or SK11 by more than 5 points (or 30 rating points) needs a written reason and the lead's sign-off. Change 1's merge rule (3.2) applies this to SK8.
- The trigger rows (SK4b, SK6b) never block a release; after phase C they decide change 13.
- The SK rows go into `docs/balance-log.md` with every release.
- Items 12, 42, 28 and 51/52 report their before-and-after SK rows at their prototype gates.
- Bot rows always sit next to rules-only rows (scripts against scripts), and no bot tier is made weaker to widen a gap (A16.1).
- Scripts are not humans: each phase also ends with an owner playtest of a few named matches (section 5).

---

## 5. Phasing

Work in flight that this plan must not disturb: signatures drop 1's fix round F1d and release run 2; drop 2 behind its switch; items 12 and 42's shared P0 (approved today); item 9's ranks on branch `ranks-code` (P1-P2 built, counting wins; item 1's rating held for item 58); item 28's prototype (`lead-proto`); item 15's Samurai Age; item 41's build; items 56 and 57. The machine is shared: every run is under `nice -n 19` with a timeout, a change runs its own rows at full size and the rest at smoke size, and the full board goes to the release window (section 4's cost table).

| Phase | Changes | Effort (agent-days) | Starts | Waits for |
|---|---|---|---|---|
| **A, now, in parallel** | 0 the skill board (WP12) | 4 | Now | Merging the ranks P0 tools (`tools/rating.ts`, the `rating` command, `MatchJob.levels`) from `ranks-code` to `main`; until then SK7, SK10 and SK11 are stubs |
| | 2 show the stakes (VIEW, HUD, Result, copy) | 3.5 | Now | Nothing: no sim or contract change |
| | 3, steps 1-3: the trace, the floor, play around Last Stand, the new-player row, the tier A/B (WP3) | 3.5 | Now | Coordinate with SIG-AI in `src/ai`; the A/B needs the merged `rating` tool |
| | 7 the cover row | 1.5 | With items 12/42's P0 | That P0 |
| | 1 trades win the race | 2.5 | Measure now on the board, with its age-window term, in three formats | Merge after drop 1's release gate settles (one baseline for drop 1), ideally in the same gate run as items 12/42's P0, **and only if SK8 worsens by 5 points or less**; otherwise in change 3 step 4b's balance window, or earlier under the release rule. Share a balance window with item 15's eight-age thresholds |
| **B, after the board's first report and the owner's answers** | 3, steps 4a, 5 and 6: retune the tiers from 0 to VII, the measured anchors, the level step | 4 | After step 3's A/B | Step 6 after owner question 3; item 1's rating starts on a pass of criterion 3 with it |
| | 5 lighter levels | 2.5 | After owner question 1 | Shares the `rating` rows with change 3 |
| | 4 fair answers | 3.5 | After drop 1's switch-on decision | Before items 1/9 or 41 show results |
| | 6 the match story | 4.5 | After 0 and 2 | Uses 2's cause classifier |
| **C, after drop 1 switches on** | 8 caught committed (2.5 to go/no-go) | 7 | After owner question 2 | Drop 1's states; shares items 12/42's contract bump if timed together |
| | 9 the Legendary musters (2 to go/no-go) | 5 | After change 1 | One `SIM_VERSION` bump with 8 where possible |
| | 10 pick the plan at VS | 3 | After drop 2 switches on | Drop 2 |
| | 3, step 4b: retune tiers VII to X with the reads; V → X ≥ 300, every arena ≥ 150 | 2 | After 1, 8 and 9 are in | Their reads; without the level step, item 1's rating starts here |
| **D, new systems** | 11 Single out (3 to go/no-go) | 10 | Beside item 28's P0 | Item 28's picker |
| | 12 doctrines | M | After owner question 4 | Change 1 measured and played |
| | 13 the Supply Cache | 7, conditional | Only if SK4b or SK6b still fail after C | |

**Totals.** Phase A 15, B 14.5, C 17, D 10 plus doctrines and the conditional Cache. Tiers 0-2 (phases A-C) about 46.5 agent-days; the first wave that can start today about 15.

**Owner playtests.** End of phase A: three Short Wars in Ranked on a phone ("did you see Siege coming, and why each wipe happened?"). End of phase B: Arena 1 with a fresh profile, played past the two onboarding matches ("could you still win while learning?"), and a Hard Skirmish ("did the opponent feel different?"). End of phase C: a match with signatures on ("did timing your power matter?"), and an Expert Skirmish ("is Expert harder than Hard?").

---

## 6. Risks and the cut list

### 6.1 Risks

| Risk | Where | Guard and lever |
|---|---|---|
| A snowball: a won trade buys an age, which wins more trades | 1 | SK6 comebacks 10-30%; the army leader at 3:00 wins ≤ 80% of mirrors; levers: loss XP 3,000, kill XP 8,000 |
| The ceiling drops | 1 | The two-rule script against tier VII went 58% → 67% in both two-field runs (n = 12); SK8's win rate is a guard of change 1, which merges only if SK8 worsens ≤ 5 points, or with change 3 step 4b |
| More Final Bells against the bot | 1, 3 | The two-rule script's Bell against tier VII rose from 8% to 17% with the two-field patch (25% with base-damage XP too), n = 12; watch at full size; the Bell rows of A2.14 |
| Later ages arrive later | 1, item 15 | Whole-match XP −5 to −10% in the T7 mirror; A18.12's stay and evolve-lead gates in Standard and Full War; item 15's thresholds re-measured with change 1 |
| Turtles return | 7, item 12 | The turtle band (≤ 45%, ≤ 50% at the Bell); item 12's own levers first |
| The owner's anti-wipe rule | 8 | Cap and screen untouched; at most ×1.5 on a capped set; owner question 2 before the build |
| Formations lose their value | 8 | Formations are not caught at the start; G6 rows +2 to +8 stay a guard |
| A timing rule that rewards fast hands | 8 | Only charges and aims, judged when the cast starts; SK13 for `power_read` within 10 points |
| Attention on a phone | 8, 11, item 28 | SK13 ≤ 10 points; one shared picker; reloads |
| Clutter on the lane and the Result | 2, 6, 8, 11 | One band per side, only in its window; the match story replaces rows; no new always-visible control anywhere in the plan |
| New players lose more early | 3 | The Rookie bonus covers only the two onboarding matches (owner, 2026-09-28) and is not widened; SK9b gates matches 3-20 at about 65% with the floor on; if it fails, the floor phases in by matches played or by arena |
| A top bot drained by bait | 3 | The Home-defence floor applies to tiers 0-VI only; VII-X keep bait discipline; `bait_wave` vs VII and A2.9.12's AI row as guards |
| Opponents with higher card levels | 3 step 6 | Owner question 3; within ±2 of the arena's level, never above L10; shown on VS and in Settings › About; narrows to ±1 after step 4b |
| A longer wait before the match | 10 | Only with two or more saved plans; Fight starts at once; a calm 10 s bar; counted in the match-length budget |
| Legendaries feel weaker | 4, 9 | Per-card match rows ±3; no duel gate; the window is short and visible, the gold unchanged |
| Bots that time perfectly feel unfair | 3, 8, 9 | Public information only, reaction floors, the tier aim error (A7.1); the caught rule counts the whole aim or charge from the cast's start, so a bot's faster decisions buy little |
| A number that disagrees with the result | 6 | SK14 gates the ship |
| Baseline churn | 1, 4, 5 | They move rows that drop 1, items 12/42 and the ranks are measured against: one balance window at a time, each with a decisions entry |
| Tuning to the test | all | Rules-only rows beside bot rows; owner playtests each phase |
| Measurement cost | all | Section 4's sizes and cost table: a change runs its own rows at full size, the full board (about 22 CPU-hours) runs only in the release window; extra cloud machines only with the owner's yes |

### 6.2 Cut list

If time runs short, cut in this order: 13 the Supply Cache; 10 pick the plan at VS; 11 Single out (item 28 goes alone); 6's idle-gold and payback rows (the graph stays); 9 the muster (change 4's numbers stay); 3 step 6, the level step (item 1's rating then waits for step 4b). **Never cut** 0, 1, 2 and 3 steps 1-5: they carry most of the measured value for the least risk. Never cut does not mean merge at once: change 1 still follows its merge rule (3.2).

### 6.3 Rejected, with the evidence

| Idea | Why not |
|---|---|
| A visible purse band, queue tells or a "big spend" banner | Perfect knowledge of gold or queue was worth −6 and −12 points; purse readers lost 35% and 20% to the blind banker; the winning reading raised the Bell from 5% to 30%; the band never showed full against tier VII. A16.6 stands: enemy gold stays hidden |
| A drain before Siege on the side pushed back | It punishes banking (the winner took 19.2% of the drain against 4.1% for the loser), raised the Bell against tier VII from 8% to 42% and left the greedy opener untouched |
| XP for holding ground | The greedy opener still won 81%, and tier VII over V narrowed from 67% to 58% (n = 12) |
| The Supply Cache as A18.3.5 wrote it | 5 of 80 and 2 of 64 crates claimed; chasing cost 25-31 points (change 13 keeps a fixed version as conditional) |
| Teaching "Hold, then Charge" as drop 1's lane skill | 31-41% against the reference: a banked wave already forms on the march |
| Base-damage XP 8 → 16 | Pays the winner when the match is decided; A18.2 rule 6. The review rerun shows change 1's race without it (the better trader evolved first 10 of 10) |
| A duel gate on every big card ("a cheaper answer must win ≥ 55% of duels") | Duels do not predict matches (Ursa Paladin: strong duel answers, +26.4 in matches; Mammoth Matriarch: no duel answer, not an outlier); forcing it would make "never buy big" dominant. Kept as a reported row (change 4) |
| An in-battle trade chip | Clutter on a phone lane, unproven; revisit only if the owner's playtest says trades are not felt |
| A random hand, rising prices, a leaking gold cap, an evolve price, per-card recharges on answers | A3 and the phone tray; throttles the answer (V3); taxes the one deep decision; spam won 83-92% with an evolve price (V2) |
| A shorter lane or a forward spawn | Answers would still be a lookup; the risk to A2.1 and A17 is large |
| Destructible turrets as crowns; a 3-minute Ranked format | A large rule change against item 12; the owner chose longer wars |
| A plan point budget or fewer tray slots | More constraints, not fewer; the owner asked for seven slots |
| Two lanes | A16.13 stands; its revisit trigger has not fired |

---

## 7. The AI tells pass

The twelve avoid rules of `docs/research/ai-tells.md` Part 8, asked of each change as yes/no questions; "no" or "risk" answers cite the tell and its fix. Rules 4-6 apply to the changes with new art; rule 7 to the changes with new UI; rule 12 names every new cue, and each new cue needs variants and a mix check against the sounds it sits next to.

| Change | 1 Specific | 2 Seen in its set | 3 No residue | 4-6 Art | 7 No web defaults | 8 Hierarchy, motion with a job | 9 Plain copy | 10 Names by method | 11 Distinct, changes play | 12 Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 Skill board | yes | n/a | yes: proxies named for what they do | n/a | n/a | n/a | n/a | n/a | yes | n/a |
| 1 Trades win the race | **yes**: the age race is Ageborn's own tension, not a Clash Royale import | n/a | yes | n/a | n/a | n/a | yes | n/a | yes: it changes when you press | n/a: the XP bar's existing cues |
| 2 Show the stakes | yes: it draws Ageborn's own rules (horn, falling gate, rope) | **must**: bands checked at game scale beside drop 1's tells and the power ghost (X-3) | yes | yes: hatch and cracks in the A11 danger palette, not glow (ART-8) | yes: the existing banner slot, no new widget | **risk** UI-4/UI-11: one band per side, only in its window, no pulse loops | yes | yes: Last Stand, Siege and Overdrive are glossary terms | yes | **new cue**: the Siege call's sting, 2-3 variants, mixed under effects and checked against the Overdrive banner and A2.11's horn; the Last Stand caption reuses the horn |
| 3 Opponents that punish | yes | n/a | yes | n/a | n/a | n/a | "Cards Lv +1" on the VS chip and one plain line in Settings › About | yes: no new name; the earlier "Veteran" title collided with item 41's Daily difficulty and item 12's Veterans pick, so it is dropped | **fixes a live tell**: GD-7, opponents without character (VI = VIII = X) | n/a |
| 4 Fair answers | yes | n/a | yes | n/a | n/a | n/a | "Weak vs" names the card and price | n/a | **fixes** GD-6: "always take the Legendary" is a meaningless choice | n/a |
| 5 Lighter levels | yes | n/a | yes | n/a | n/a | n/a | n/a | n/a | yes | n/a: the hammer slam stays |
| 6 The match story | **risk** UI-9: a default line chart reads as app chrome; drawn as Ageborn's war ledger (stamped coins, age palette, pennant markers) | **must**: seen beside the Result's other steps | yes | yes | **must** (UI-1 to UI-9): no chart-library defaults (axes, gridlines, tooltip boxes, system font), the game's display face and palette | yes: one card, the turning point is the focal point (X-2) | numbers in game words ("Army lead held 3:40 of 7:05") | n/a | yes | the line draw uses the Result's existing cues; no new loop |
| 7 Cover that pays | yes | n/a | yes | n/a | n/a | n/a | yes | n/a | yes: it turns a surrender into a play | n/a |
| 8 Caught committed | yes: tied to drop 1's own tells | **must**: the gold pip and hit-stop beside the power ghost and the Shove | yes | yes | n/a | yes: the hit-stop has a job | the caption drops its exclamation mark (COPY-2) | yes: "Caught" is a plain verb, not in the glossary yet; it joins it | **rule 11 asks for behaviours, not percentages**: the ×1.5 is tied to a visible state and a spoiled aim, a behaviour | **new cue**: a caught-hit layer over the power's impact, 3 variants per power family, checked against Momentum's heavy impact and `stagger_thud` so a caught hit reads as its own sound |
| 9 The Legendary musters | yes: "muster" is how armies form; the Fort ring is reused | yes: same ring as the Fort card | yes | yes | n/a | yes | yes | yes: "muster" by method (what armies do), no stock stem | yes | the ring's ready cue reuses the Fort ring's; no new sound |
| 10 Pick the plan at VS | yes | yes | yes | yes | yes: chips and the bar in the game's own UI kit, not default controls | yes: stamp and slide, A12 easing; the bar fills calmly | style tags must be true (honesty) | **must**: the four archetype names by the copy guide's method and its glossary; Siege, Hold, Raid (Raider) and Wall (a fort) are taken | yes | the stamp reuses the UI stamp family, with variants; the bar has no tick |
| 11 Single out | yes: a pennant in the lane's own cloth; the name avoids `mark` and Focus | **must**: beside Lead's plume and the HP pips | yes | yes | n/a | yes | the deny reason is a plain sentence | yes: avoids `mark`, Focus and Spotting; checked against the glossary and a web search before the build | yes | **new cue**: the pennant's horn tick, 3 variants, under the battle mix, checked against `warcry_horn` and the Last Stand horn so it is never mistaken for either |
| 12 Doctrines | yes: A16.10's glyphs on the base | **must**: the split Evolve button beside the Ascension show | yes | yes | n/a | yes | A16.10's onboarding hint is plain | **risk**: A16.10's "Skirmish Screen" collides with the Skirmish mode in the glossary; rename at build | yes: the pick changes what you train | A16.10's pick sound, with variants, checked against the Ascension cue |
| 13 Supply Cache | **risk** GD-1: a crate at mid is a stock capture point; if built, one age-specific supply cart per age | must | yes | yes | n/a | yes | yes | yes: "Supply Cache" is A18.3.5's name; the cart per age by method | only if its lever passes | if built: a claim cue per age, with variants |

**Plan-level checks.** GD-2 (systems bloat): the plan adds no currency (GD-3), no always-visible control, two small sim rules (8, 9) and one new verb behind a go/no-go (11); every change names the decision it creates and the system it feeds. GD-1 (the genre average): what is Ageborn's own is protected and sharpened (the age race, Last Stand, the Siege rope, ages as power spikes), and Clash Royale's forms (random hand, crowns, a countable purse) are not copied. X-6 (volume over intent): three of the thirteen changes wait behind a go/no-go or a condition (11, 12, 13), two more stop at a prototype if their rows fail (8, 9), and the ideas the plan drops or rejects are listed with their reasons (3.0, 6.3). Copy: every string through i18n and the copy guide, sentence case, no em dashes.

---

## 8. Questions for the owner

1. **Lighter levels.** Should each card level count for a little less, +3.5% instead of +5% (a fully upgraded card is +31.5% instead of +45%), so better play beats better cards more often? Upgrades still make cards stronger, and nothing about Amber or copies changes. *Recommended: yes.*
2. **Powers at the right moment.** May a power deal 50% more damage to troops that are charging or aiming when you cast it, with every damaging power 10% weaker against all other troops? Formations and leaps are left out at first, because hitting them would be a habit or a guess, not timing. Your rule against "wait for a big army and wipe it" holds: a power still hits only a few troops, nearest your gate first. *Recommended: yes, as a prototype with a go/no-go first.*
3. **Card levels of computer opponents.** Players whose cards are stronger than the computer's in their arena cannot get fair matches today: no computer opponent is strong enough for them (and the visible rating, item 1, cannot work without that). May the opponent's card level differ from the arena's by up to two levels, up or down, to keep matches even, always shown on the VS screen? The ranks test's model check, built on measured numbers, gave every tested player about 60% wins this way. *Recommended: yes, while change 3 makes the top opponents play better; the range shrinks to one level once they do.*
4. **Doctrines.** The choice at each new age (A16.10) was waiting for your yes after a playtest. Now that the race to the next age will matter, should it join the plan's third step? *Recommended: yes, after you have played the new race.*

The other changes need no owner decision beyond the go-ahead for item 58 (change 3 without its step 6 until question 3 is answered; change 11's prototype is shown to the owner before anything is built). Change 1 changes a design number (loss XP), which the decisions log records.

---

## Kort resumé til ejeren

**Hvorfor føles spillet fladt?**
- Én opskrift vinder næsten altid. Send det, der slår fjendens tropper. Spar op til cirka 400 guld. Send det hele på én gang. Alt andet giver næsten ingenting, for eksempel at bruge kraften på det rigtige tidspunkt eller at trække sig tilbage til tårnene.
- Kapløbet til næste tidsalder er ikke et kapløb. Den, der mister tropper, får næsten lige så meget XP som den, der vinder kampen. Begge sider skifter tidsalder med få sekunders mellemrum.
- Baserne mister næsten intet liv i de første fem minutter. Når Siege starter, kan en base falde på under et minut. Spillet viser ikke, hvad der er på spil.
- Den, der angriber fra start uden at spare op, taber ni ud af ti kampe til en, der ikke sender tropper i tre minutter.
- De svære computermodstandere spiller næsten ens. Og i den første arena vinder man ved bare at sende den billigste soldat.
- Ét kortniveau betyder mere end hele forskellen mellem en middelgod og den bedste computermodstander.

**De største ændringer, og hvordan de føles**
1. **Vind kampene, vind kapløbet.** Man får mere XP for at vinde en kamp og mindre for at miste tropper. Mod en modstander, der kæmper dårligere med de samme kort, nåede den bedste side først op i alle målte kampe og fik en chance for at angribe, før den anden nåede op. Mod lige stærke modstandere skal det stadig måles i stor skala. Ændringen gør også de svære computermodstandere lidt lettere at slå, så den kommer først ind, når det er målt og i orden. Kun tal ændres.
2. **Vis hvad der er på spil.** Et bånd på banen viser, hvor langt fjendens Last Stand rækker. Et varsel 30 sekunder før Siege viser, hvem der står i sin egen halvdel. Efter kampen står den rigtige grund til nederlaget.
3. **Modstandere, der straffer fejl.** Allerede i første arena forsvarer computeren sin port og svarer igen. Nye spillere skal stadig vinde cirka to ud af tre af deres første kampe, og det måles. Hvert sværhedsniveau skal blive tydeligt stærkere; det måles først, og de øverste niveauer kommer sidst.
4. **Kortniveauer vejer lidt mindre.** Bedre spil vinder oftere over bedre kort.
5. **Kraften rammer hårdest på det rigtige tidspunkt.** En kraft gør mere skade på tropper, der er midt i et angreb eller et sigte, når du kaster den. Det bliver noget, man skal se og vente på, ikke en refleks.

Derudover:
- En oversigt efter kampen viser, hvor kampen vendte.
- Når en Legendary falder, kan den side ikke træne en ny Legendary i 30 sekunder. Begge sider kan se det.
- De kort, der vinder for ofte, bliver justeret, og kortets info viser det billigste svar, der virker.
- Du kan vælge en af dine tre gemte planer, når du har set modstanderen. Du får god tid, og vælger du ingenting, bruger du den plan, du plejer.

**Rækkefølge og tid**
- Først et måleværktøj, der viser, om en bedre spiller vinder oftere med de samme kort. Værktøjet, ændring 2 og en del af ændring 3 kan starte nu, ved siden af det, der allerede er i gang. Det tager cirka 15 dages arbejde for agenterne.
- Så de første sværhedsniveauer, computerens kortniveau, kortniveauer, der vejer mindre, justeringen af de kort, der vinder for ofte, og oversigten efter kampen. Cirka 15 dage.
- Så kraften på det rigtige tidspunkt, pausen for Legendaries, valget af plan før kampen og de øverste sværhedsniveauer, når signaturerne er tændt. Cirka 17 dage.
- I alt cirka 47 dage for de tre første trin. Nye systemer, som at pege på en fjende, så dine skytter skyder den først, kommer bagefter og kun efter en prøve.

**Spørgsmål til dig**
1. Må hvert kortniveau tælle lidt mindre, +3,5 % i stedet for +5 %? Anbefaling: ja.
2. Må en kraft gøre 50 % mere skade på tropper, der er midt i et angreb eller et sigte, når du kaster den? Til gengæld gør alle kræfter, der gør skade, 10 % mindre skade på alle andre tropper. Den rammer stadig kun få tropper, som du ønskede. Anbefaling: ja, først som en prøve.
3. Spillere, hvis kort er stærkere end computerens i deres arena, kan i dag ikke få jævne kampe. Må computerens kortniveau ligge op til to niveauer over eller under arenaens, så kampene bliver jævne? Det vises altid før kampen. Det er også det, der gør den synlige rating (punkt 1 i køen) mulig. Anbefaling: ja, indtil de øverste computermodstandere spiller bedre.
4. Skal valget ved hver ny tidsalder (doktriner) med i planens tredje trin? Anbefaling: ja, når du har prøvet det nye kapløb.
