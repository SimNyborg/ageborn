# Queue items 9 and 1: military ranks with frames, and a rating (design pass)

Date: 2026-12-22. Designer pass for owner queue items 9 and 1, designed as one system. Nothing here is built. The
repository was read only; no tests, builds or headless runs were made, so every number marked "to measure" is a
starting value for the P0 step (7.1).

Inputs: `CLAUDE.md`; `docs/owner-queue.md` items 1, 9, 15, 34, 35, 41 and 55; `docs/decisions.md` (MMR 2026-09-28, AI
strength 2026-09-28, the owner requests of 2026-10-03); DESIGN A5.8, A6.1, A6.3, A6.6-A6.8, A11, A15.1-A15.5, A15.9,
A15.13, A15.22, A16.1, A16.2, A16.7, A16.16, A16.21, A16.28, A18.6-A18.8, A18.9.4; `docs/ui-principles-short.md`;
`docs/ui-plan.md` 4.8-4.11 and 5.3; `docs/copy-guide.md`; `docs/research/ai-tells.md` (parts 5, 6, 8),
`depth-benchmarks.md` 2.11, `engagement-psychology.md` 3.12, `engagement-law-ethics.md` (C7),
`engagement-benchmarks.md` 3.12; `docs/design-history/engagement-proposal.md` (EL-7) and the item 12 and 42 passes
(format); the code in `src/meta/{mmr,matchmaking,onlinePlayer,rewards,trophies,titles,codex,warChest,daily}.ts`,
`src/content/{cosmetics,arenas,names}.ts`, `src/content/raw/cosmetics.ts`, `src/contracts/{save,sim,meta}.ts`,
`src/save/migrations/{index,v13,v16}.ts`, `src/save/replaySchema.ts`,
`src/ui/screens/{profile/ProfileScreen,customize/GeneralPanel,vs/VsScreen,result/ResultScreen}.tsx`,
`src/ui/screens/home/{hub,plate,ranked,online}.tsx`, `src/ui/components/avatar/ProfileArt.tsx`,
`src/i18n/{content,ui}.en.json`, `tools/{strength,economy}.ts`.

Web facts come from search-result summaries; the pages themselves could not be opened from this environment (the host
did not resolve).

---

## 0. Summary

- **Item 9, recommendation: service ranks in eight armies.** Forty real military ranks, five per age, one army per
  age: the Stone Age war band (Pioneer to Leader of a Hundred), the Hellas army (Ouragos to Strategos), the Medieval
  army (Man-at-Arms to Constable), the Musket army (Ensign to Captain General), the Great War army (Second Lieutenant
  to Field Marshal), the Air force (Pilot Officer to Air Chief Marshal), the Sky navy (Midshipman to Commodore) and the
  Star fleet (Rear Admiral to Lord High Admiral). Top of one army, and you are called up to the next, the way a match
  evolves through the ages. Each rank has a one-line joke, most of them built on a true fact.
- **Earned by wins that count** (the War Chest's definition: Ranked, the Daily, War Path wins that earn a star or beat
  a strong General; never Skirmish). A rank is never lost. First promotion after 2 wins, a new army within the first
  week, the top after about 2 years of daily play.
- **Nine new service frames** (one per army, plus one for the top rank), drawn as vectors in the existing frame style,
  each with a crest and a seat for the **rank badge** (the army's shape with 1-5 marks). Frame and badge show on
  Profile, VS, the Result and the online preview's found-player card. The eight Codex frames stay.
- **Item 1, recommendation: one rating, shown as a number.** The hidden MMR becomes a visible rating that measures
  play at equal card levels: the card-level edge (about 150 points a level, to measure) is folded into the opponent's
  shown rating, so the two numbers on VS give your chances and upgrading never moves your number by itself. It moves
  only in Ranked, settles over 10 battles ("1,214?"), never decays, and its best never falls. Shown beside the trophies
  on Home with a trend mark, on the found card, VS, the Result and a Profile graph. No leagues: arenas and ranks
  already name the steps.
- **Honest while every opponent is AI:** an opponent's rating is its real strength against your cards within ±120,
  the math uses the numbers on screen, there is no percentile, player count or board, and Settings › About adds "Your
  rating comes from these matches."
- **The simulated players** get a rating, a rank and a frame from their seed, believable for their trophies, the same
  on every screen and in the replay.
- **How they fit:** the rank is what you have done (it only rises), the rating is how well you play now, trophies are
  the ladder's road and rewards. None feeds another, none pays Amber, none changes the sim.
- **Effort:** about 21.5 agent-days (META 8, UI 6, ART 6, CONTENT 1.5), including a 1.5-day measuring step that
  ships nothing. No `SIM_VERSION` change; save v17.
- **Five owner questions** (section 8).

---

## 1. The goal

### 1.1 In the owner's words

> "Profile frames unlocked by reaching military ranks (like Risk: Global Domination); a long list of military ranks by
> progress." (`docs/owner-queue.md` item 9)

> "Skill rating like chess.com (already queued in decisions 2026-10-03). Note: `ladder.mmr` Elo K=32 already exists
> hidden for matchmaking; build on it." (item 1)

The 2026-10-03 note in `docs/decisions.md`: "A chess.com-style rating (Elo or Glicko-2) that later drives matchmaking
so players meet others at the same level, and that the player can follow over time from Home. It must stay secondary
on Home (a small chip or row with a trend, a history graph one tap away), never the main focus. Offline it rates
results against AI opponents with honest, labelled AI ratings; online it becomes the matchmaking key. Trophies and
arenas stay as the progression; the rating is the skill measure."

The motive (A16.1): "skill beats spam, luck and levels ... the owner's 'like why online chess became popular'". The
chess lesson (depth-benchmarks 2.11): "The loop is 'I got better', not 'I got more stuff'."

### 1.2 What "done" means (our reading)

1. **Ranks:** a long ladder of real military ranks, earned by playing well, never lost, with frames unlocked along the
   way and shown where players meet (VS, the found card).
2. **Ageborn's own:** tied to the eight ages and to the game's humour, not a list copied from another game (ai-tells
   GD-1, COPY-5).
3. **Rating:** one number that rises and falls with results, settles fast, has a best and a history graph, measures
   skill rather than card levels (A16.7), and picks the opponents (it replaces the hidden MMR).
4. **Honest** while every opponent is AI, and believable on the simulated players of the online preview.
5. **Inside the A15 budgets:** no decay, no new Home widget, at most one new Result step (a promotion, like a feat).

---

## 2. What exists today

### 2.1 Ranks, frames and titles

| What | Today | Where |
|---|---|---|
| Military ranks | None. The start title is "Recruit", "Veteran" is a title for 100 wins, and the Daily's difficulties are Recruit, Veteran and Warlord | `content/cosmetics.ts`, A5.8, A15.7 |
| Frames | 8 material frames (Bark, Bone, Bronze, Iron, Brass, Steel, Chrome, Aeon) at Codex Levels 5, 15 ... 75; vector rings with cel bands, drawn in code; Chrome glints, Aeon shimmers | A5.8, A6.7, `meta/codex.ts`, `ProfileArt.tsx` |
| Where frames show | Profile (104 px) and Customize › General. VS draws team-coloured plates; Home's 32 px avatar and the found card's 44 px avatar wear no frame | `ProfileScreen.tsx`, `GeneralPanel.tsx`, `VsScreen.tsx`, `ranked.tsx` |
| Long tracks | Trophy Road to 4,000 (about month 2), arenas 1-8, War Path stars and crowns, Codex Level (months 5-6), 22 titles, the War Chest every 20 counting wins | A6.3, A6.7, A15.2, A15.5 |
| Lifetime counting wins | Not saved: the War Chest bar restarts at 20, and `stats.wins` counts every mode, Skirmish and the tutorial included | `meta/warChest.ts`, `contracts/save.ts` |
| Military words already used | Cards: Lance Corporal, Grand Marshal (a Gunpowder Legendary), Sapper, Conscript, Fusilier, Grenadier, Hussar, Dragoon, Squires, Standard Bearer, Bulldog Sergeant, Warhammer Sergeant, Balloon Admiral, Space Cadet, Clone Cadet and five Levy cards; Generals Captain Kettle and Sgt. Boomsworth | `i18n/content.en.json` |

### 2.2 Rating and matchmaking

| What | Today | Where |
|---|---|---|
| Hidden MMR | Elo, K 32, start 1,000, through a 41-entry bp table (meta has no `Math.pow`); only ladder matches move it; a Retreat counts as a loss, a void match changes nothing | `meta/mmr.ts`, A6.8 |
| Tier choice | AI tier rating 800 + 100 × tier; tier = clamp(round((MMR − 870) / 100), the arena's range), which targets a 60% expected win; after 3 losses in a row a "Warm-up match" one tier lower | `meta/matchmaking.ts` |
| Skill tier | The same formula without the clamp; internal; sets the Daily's default difficulty and which War Path wins count | `meta/warChest.ts`, `meta/daily.ts` |
| Card levels | Bot level follows the arena (L1-L8, Commanders ±1), not the player; +1 level is worth about 20 points of win rate (A16.2), while AI tiers two apart win 65-80% head to head (decisions 2026-09-28) | A6.8, A16.2 |
| Shown skill number | "Highest AI tier beaten", raised only at even levels and only in labelled AI modes. "There is no live rank chip on Home. Trophies are the one rank number that moves." | A15.9, A16.7 |
| Online preview | Ranked from Home finds a generated player: tag, avatar, trophies near yours in your arena, banner, flag, connection bars, seeded by the match, so the search, VS, Result and replay agree. No rating, rank or frame | `meta/onlinePlayer.ts`, `ranked.tsx` |
| Online later | Glicko-2 shown as "1500?" until settled, no decay, only human matches move it, ranked at L8 for everyone, trophies and a rating both shown (owner decision O3) | A16.21, A16.7, A16.28 |

### 2.3 Rules this design keeps, and the one it changes

- **Kept:** red line 3 (no decay, no penalty for absence; the law notes rate rank decay "Never", C7); red line 8 and
  A15.22 (no imitation population, no bottom-of-board display); A15.1 rule 10 (fairness is the only tuning target);
  A15.13 (no new Home widget, at most three staged Result steps plus feat-like steps); A16.7 (skill is measured at even
  levels); A16.28 (AI matches never move an online rating); item 41 (no public board before real online play); item
  34 (the persona is never mean); determinism (integer meta, seeded draws).
- **Changed, by the owner's request of 2026-10-03:** A15.9's "There is no live rank chip on Home. Trophies are the one
  rank number that moves.", and the A15.22 row "Live skill-tier chip", which the builder-scope review (BS 2.5) turned
  down as "a second moving rank". The safeguards the reviews asked for stay: no decay, a best that never falls, calm
  losses, no shaming, and nothing paid for the number.

---

## 3. What the peers do

| Game | System | Lesson for Ageborn |
|---|---|---|
| Risk: Global Domination | **Battle Points:** XP from finished games (not friend games) that unlock levels with rewards such as dice, frames and gems, with a daily cap [1]. **Rank Points:** won and lost by results, weighted by the opponents' skill, in tiers from Novice to Grandmaster [2][3] | The split this design uses: progress you keep, and a skill number that moves. Do not copy the daily cap: it pays a weekly player less than a daily one, against A15.4's walk-away rule. The summaries showed no military rank names, so nothing is copied |
| chess.com | Glicko with a rating deviation [4]; per a community post, a new player picks a starting level (about 400, 800 or 1,200) and the rating settles after 10-20 games [5]; a graph and a best on the profile | A number, a short settling period, a graph |
| lichess | Glicko-2; "1500?" until the deviation falls below 110, after 15-20 games (depth-benchmarks [S62]) [6] | Mark the unsettled rating, as A16.21 chose |
| Clash Royale | Trophy Road and arenas for progress; matchmaking by trophies alone ignores card levels, "a constant complaint"; tournaments cap levels at 11 (meta-collection 1.1, depth-benchmarks 2.1) | Keep progress and skill apart; take levels out where skill is measured |

Sources (search-result summaries):

1. SMG Studio support, "Battle Points released v3.7.1": https://smgstudio.freshdesk.com/support/solutions/articles/11000115646-battle-points-released-v3-7-1-
2. SMG Studio support, "How is my RISK rank calculated": https://smgstudio.freshdesk.com/support/solutions/articles/11000025021-how-is-my-risk-rank-calculated-
3. Risk: Global Domination fan wiki, Ranking System: https://risk-global-domination.fandom.com/wiki/Ranking_System
4. Chess.com help, Ratings on Chess.com: https://support.chess.com/en/articles/8566476-how-do-ratings-work-on-chess-com
5. Chess.com blog, Understanding the Rating System: https://www.chess.com/blog/bullet_308/understanding-the-rating-system
6. lichess, rating systems: https://lichess.org/page/rating-systems

---

## 4. Options

### 4.0 Rules every option keeps

1. Nothing is sold, and neither system pays Amber or battle power (A15.1 rule 8: Dust and cosmetics only).
2. No decay, no streaks, no calendar caps, nothing lost by stopping.
3. Ranks and ratings never change the sim, the bots' stats or the rewards of a match.
4. Content is data in `src/content`; meta stays integer and seeded; every string goes through i18n.
5. Our own names: real ranks in our own wording, never another game's list, never a card, General or title name.

### 4.1 Item 9: what earns a rank

| | A: best trophies | **B: wins that count (recommended)** | C: War Path progress |
|---|---|---|---|
| Rule | 5 ranks per arena by best trophies | each counting win (A15.5) adds 1; nothing subtracts | stars and crowns earned |
| Length | ends with the road, about month 2 | about 2 years of daily play (tunable, 6.2) | ends with the campaign: 7.5 h first pass, a few weeks with stars and crowns |
| Who climbs | Ranked players only | Ranked, Daily and War Path players; Skirmish never | War Path players only |
| Overlap | a third name for the trophy count, beside arenas and the road (GD-2) | the War Chest counts the same wins over a week; ranks count them over years | the map's stars, crowns and its four planned titles |
| Farming | none | as for the War Chest (Daily replays; a lever in 7.3) | none: stars and crowns are earned once |
| Save | nothing new | one lifetime counter | nothing new |

Also rejected: every finished battle (a counter of time served, which A15.22 turned down for Star levels), and a
weighted mix of wins, stars, feats and arenas (harder to explain, no gain).

### 4.2 Item 9: how the names climb

- **N1, eight armies (recommended).** Each age has its own army, with five real ranks of that age, lowest to highest.
  At the top of one army you are called up to the next age's army, at its first rank and in a grander frame, the way
  every evolve starts a new age. Every name is real and belongs to its age, and history supplies the jokes (a
  Constable began as the count of the stable). The cost: the name restarts at each call-up, so the call-up moment, the
  bigger frame and "13 of 40" must carry the sense of promotion.
- **N2, one straight climb.** Private to Field Marshal, then air and fleet ranks. Real armies have only about 25
  distinct grades, so 40 ranks need numbered steps ("Sergeant II") or swaps between equal grades. It reads most
  simply, and it is the list most war games use (GD-1: it would fit ten other games unchanged).
- **N3, age plus number** ("Bronze III"). The league pattern; not military; the genre default.

### 4.3 Item 9: the frames

- **F1, nine service frames plus the rank badge (recommended).** One frame per army plus one for the top rank, each
  with a crest and a seat for the badge, so they read as a family apart from the Codex rings. The Codex frames stay.
  Art: 9 frames and 8 badges.
- **F2, move the Codex frames to the ranks.** Little new art, but the eight materials do not fit the eight armies (two
  are Stone, none is Future), they have no military look, and the Codex Level loses its frames.
- **F3, one frame per rank (40).** Look-alike content (GD-5) and about four times the art.

### 4.4 Item 1: the rating

| | 1-A: show the hidden MMR | **1-B: one rating at equal levels (recommended)** | 1-C: leagues only |
|---|---|---|---|
| What it measures | Ranked strength with your cards: upgrading raises it | how well you play: card levels are taken into account | as 1-A, in named bands |
| Shown as | a number | a number, "?" while settling, a best and a graph | a band name |
| Matchmaking | unchanged | the same tier at migration and on average; reacts to an upgrade at once | unchanged |
| Fits "I got better" | weakly: the graph mostly follows upgrades | yes | weakly: no number to follow |
| Work | small | medium: a measured level edge and a model check | small, plus band art |
| Risk | grind reads as skill, against A16.7 | a wrong level edge makes the number drift | a third named ladder beside arenas and ranks (GD-2) |
| Online later | would seed Glicko-2 too high for well-levelled players | seeds Glicko-2; online ranked is at L8, so the edge falls away | needs a number anyway |

**A number, not a league.** Arenas (by trophies) and ranks (by wins) already give named steps; a third named ladder
would be bloat, and "Gold III" is the genre default.

---

## 5. Recommendation

### 5.1 Item 9: service ranks (B, N1, F1)

1. **It is what the owner described:** a long list of military ranks that grows with play and unlocks frames, like
   Risk's level track.
2. **It is Ageborn's own:** the eight armies are the eight ages a player evolves through in every match, every name
   is real, and the humour comes from true facts (6.2).
3. **It rewards the right thing:** wins in every mode that tests skill, with Skirmish farming shut out by the counting
   rule that already guards the War Chest.
4. **It lasts:** about two years to the top for a daily player, with a new frame in the first week and a new army
   every one to six months.
5. **It never takes anything away:** a rank only rises, frames are kept, and the table may only get easier.

### 5.2 Item 1: one rating at equal levels (1-B)

1. **It answers the owner's motive:** the graph shows a player getting better, not getting more stuff, and A16.7's
   rule holds: skill is measured at even levels.
2. **It builds on the MMR:** the same Elo table, K 32 once settled, the same tier anchors and matchmaking target (60%),
   and still one number, now visible.
3. **It is honest when every opponent is AI:** opponents' numbers are their real strength against your cards, and the
   math uses what the screen shows (6.5).
4. **It carries into online play:** it seeds the Glicko-2 rating of A16.21, where ranked is at L8 and the level edge is
   zero.

### 5.3 How the two fit together

| | Rank | Rating | Trophies |
|---|---|---|---|
| Says | what you have done | how well you play now | how far up the ladder you are |
| Moves | only up | up and down | up, and down only to the arena gate |
| Counts | wins that count, every skill mode | Ranked only | Ranked only |
| Pays | frames and a little Dust | nothing | arenas and the Trophy Road |
| Shows as | name, badge and frame on your avatar | a number with a trend mark | a number with a cup |
| Sets matchmaking | no | yes | no (it sets the arena) |

None feeds another: a high rating does not speed up ranks, and a high rank does not change opponents. The found player
shows all three, generated so that they agree with each other (6.6).

---

## 6. Rules

### 6.1 Ranks (item 9)

| | |
|---|---|
| Class | Healthy: it only rises, one info panel explains it, it pays cosmetics and Dust, and it adds no Home meter |
| Size, phase, owners | M · WP0 (contracts), WP1 (table, strings), WP7 (rules), WP8 (save), WP9 (screens), WP4 (art), WP12 (tests) |
| From | Owner queue item 9 |

- **What counts.** Every counting win (A15.5, `isCountingWin`) adds 1 to `stats.countingWins`. Nothing else adds and
  nothing subtracts. Retreats, void matches, Skirmish, Quick Battle and the tutorial never count.
- **The ladder.** 40 ranks (6.2). Your rank is the highest whose `wins` is at most `stats.countingWins`; it is derived,
  never stored, so it cannot drift.
- **Never lost.** Later content may lower a threshold, never raise one, and may rename a rank, never remove it (a test
  compares the table with a frozen copy). Owned frames stay owned.
- **Promotion.** The Result stages a "Promoted" step, like a feat (A15.13): the badge stamps onto your avatar, the new
  name and its line appear, and the Dust lands. A rank that opens an army also shows "Called up: Medieval army" and
  its frame with **Wear it**. The new frame goes on by itself only when you wear the previous service frame or none
  (undo in Customize). Rank 40 is a Large moment the first time (ui-plan 5.3).
- **Rewards.** Rank n pays 20 × n Dust (40 at rank 2, 800 at rank 40; 16,380 in all, about 4% of an engaged player's
  Dust over the climb). Frames at ranks 2, 6, 11, 16, 21, 26, 31, 36 and 40 (6.3). No Amber, no capsules, no titles.
- **Progress.** Only inside Profile's Rank card ("41 of 58 wins to Castellan") and as a candidate for the Result's one
  progress bar (A15.13: whichever of the next Trophy Road node, the War Chest or the next rank is closest).
- **Where the rank shows.** The badge and the frame on every avatar of 44 px or more (Profile, VS, the Result's
  portrait, the found card); Home's 32 px avatar wears the frame only; the rank name under the name on VS and Profile.
- **Online later.** For an online account the server keeps the count of online wins, so an edited offline save cannot
  show a rank online that the server has not seen.

### 6.2 The forty ranks

The armies are a fixed list named after today's eight ages. If item 15 merges Future and Cosmic, the last two armies
(the Sky navy and the Star fleet) stay; new ages add no ranks and nothing is renumbered. The Stone Age had no ranks,
so its war band uses the oldest titles in history, counts of heads, in plain English.

Thresholds: 2, 6, 12 and 20 wins, then each gap is 10 + 6 × (n − 6) wins. Days are for the engaged player (about 35
counting wins a week, A15.5) and a casual one (3 battles a day at 60%, about 14 a week).

| Army | Badge (1-5 marks) | Frame | Starts at | Engaged | Casual |
|---|---|---|---|---|---|
| Stone Age war band | a hide tag; ochre stripes | Tusk Frame (rank 2) | rank 1, 0 wins | day 0 | day 0 |
| Hellas army | a round bronze boss; studs | Crest Frame | rank 6, 30 wins | day 6 | day 15 |
| Medieval army | a heater shield; bars | Helm Frame | rank 11, 170 | day 34 | day 85 |
| Musket army | a gorget; braid bars | Gorget Frame | rank 16, 460 | day 92 | day 230 |
| Great War army | a collar tab in dark wine; chevrons | Red Tab Frame | rank 21, 900 | day 180 | day 450 |
| Air force | wings; sleeve stripes | Wings Frame | rank 26, 1,490 | day 298 | day 745 |
| Sky navy | a hex plate; light bars | Pennant Frame | rank 31, 2,230 | day 446 | day 1,115 |
| Star fleet | a ringed planet; stars | Planet Frame | rank 36, 3,120 | day 624 | day 1,560 |
| Top rank | a fouled anchor and five stars | Admiralty Frame | rank 40, 3,940 | day 788 (2.2 years) | day 1,970 (5.4 years) |

The names (our wording of real ranks; ids are stable forever; lines are drafts for the copy pass):

| # | Rank (id) | Wins | Real source | Line |
|---|---|---|---|---|
| 1 | Pioneer (`pioneer`) | 0 | British Army rank for a private of the Royal Pioneer Corps; pioneers went first and cleared the way | "First in, carrying the shovel." |
| 2 | Leader of Five (`leader_five`) | 2 | head of the five-man squad of the Qin and Han armies | "Five warriors and one good idea." |
| 3 | Leader of Ten (`leader_ten`) | 6 | decanus (Rome), dekadarch (Greece), the arban's leader (Mongols) | "Counts the band on both hands. Exactly." |
| 4 | Leader of Fifty (`leader_fifty`) | 12 | pentekontarch (Greece); the "captain of fifty" of the Hebrew Bible | "Needs a friend to help with the counting." |
| 5 | Leader of a Hundred (`leader_hundred`) | 20 | centurion (Rome), hekatontarch (Greece), the jaghun's leader (Mongols) | "Stopped counting. Started shouting." |
| 6 | Ouragos (`ouragos`) | 30 | the file-closer at the back of a phalanx file | "Leads from the back of the file, on purpose." |
| 7 | Enomotarch (`enomotarch`) | 46 | leader of a Spartan enomotia, a sworn band of about thirty (Thucydides 5.68) | "Thirty Spartans swore an oath. You keep the list." |
| 8 | Lochagos (`lochagos`) | 68 | captain of a lochos, a company (Xenophon) | "Captain of a lochos, and of its loudest voice." |
| 9 | Taxiarch (`taxiarch`) | 96 | one of the ten regiment commanders Athens elected each year | "Elected every year. Be nice to the voters." |
| 10 | Strategos (`strategos`) | 130 | general; Athens elected ten a year | "The word 'strategy' is named after this job." |
| 11 | Man-at-Arms (`man_at_arms`) | 170 | a fully armoured soldier, paid twice an archer's wage | "Paid twice an archer's wage. Mentions it often." |
| 12 | Knight Bachelor (`knight_bachelor`) | 216 | the lowest knighthood: a knight under another lord's banner | "A knight under someone else's banner. For now." |
| 13 | Knight Banneret (`knight_banneret`) | 268 | a knight who led men under his own square banner | "Promoted in the field: they cut the tails off your pennon." |
| 14 | Castellan (`castellan`) | 326 | the commander of a castle | "Holds the castle keys. And the larder's." |
| 15 | Constable (`constable`) | 390 | from "count of the stable"; the Constable of France led the royal army | "Started in charge of the stables. Ended in charge of the army." |
| 16 | Ensign (`ensign`) | 460 | the junior officer who carried the colours; named after the flag | "Named after the flag you carry. Do not drop it." |
| 17 | Lieutenant (`lieutenant`) | 536 | French "lieu tenant", place-holder | "French for 'place-holder'. Hold the place well." |
| 18 | Captain (`captain`) | 618 | commands a company | "Head of a company, and of its marching songs." |
| 19 | Colonel (`colonel`) | 706 | commands a regiment; Italian "colonnello", little column | "From the Italian for 'little column'. The column is not little." |
| 20 | Captain General (`captain_general`) | 800 | the supreme command of 16th-18th century Spain and England (Marlborough, 1702) | "Started as a captain and kept going." |
| 21 | Second Lieutenant (`second_lieutenant`) | 900 | the platoon officer of the Great War | "Leads a platoon. Owns a whistle." |
| 22 | Major (`major`) | 1,006 | a battalion's second in command; Latin "greater" | "Second in command of a battalion, first to get a horse." |
| 23 | Brigadier General (`brigadier_general`) | 1,118 | commands a brigade; a British rank until 1922 | "Commands a brigade. The cap gets a red band." |
| 24 | Lieutenant General (`lieutenant_general`) | 1,236 | commands a corps, and outranks a major general | "Outranks a major general. Ask a historian why." |
| 25 | Field Marshal (`field_marshal`) | 1,360 | the highest army rank; carries a baton | "Carries a baton. Has never conducted with it." |
| 26 | Pilot Officer (`pilot_officer`) | 1,490 | the RAF's first officer rank (1919) | "The first officer rank of the air. Scarf included." |
| 27 | Flight Lieutenant (`flight_lieutenant`) | 1,626 | RAF rank, two stripes on the sleeve | "Two stripes on the sleeve, one aeroplane in the hangar." |
| 28 | Squadron Leader (`squadron_leader`) | 1,768 | RAF rank, leads a squadron | "Knows each of twelve aeroplanes by its engine note." |
| 29 | Wing Commander (`wing_commander`) | 1,916 | RAF rank, commands a wing | "Commands a wing. Has never once flapped." |
| 30 | Air Chief Marshal (`air_chief_marshal`) | 2,070 | RAF four-star rank | "Commands the air over every front. Mostly from a map room." |
| 31 | Midshipman (`midshipman`) | 2,230 | junior naval officer, berthed amidships | "The ship flies now. You still sleep amidships." |
| 32 | Lieutenant Commander (`lieutenant_commander`) | 2,396 | naval rank between lieutenant and commander | "Second in command of a sky carrier. First in line for tea." |
| 33 | Commander (`commander`) | 2,568 | naval rank that commands a smaller ship | "Commands a ship that has never touched water." |
| 34 | Post-Captain (`post_captain`) | 2,746 | a Royal Navy captain posted to command a rated ship | "A real captain at last: the navy has posted you to a ship." |
| 35 | Commodore (`commodore`) | 2,930 | commands a squadron and flies a broad pennant | "A squadron of sky ships, and a broad pennant to prove it." |
| 36 | Rear Admiral (`rear_admiral`) | 3,120 | first commanded the rear squadron of a fleet | "Commands the rear of the fleet. In space, the rear is wherever you say." |
| 37 | Vice Admiral (`vice_admiral`) | 3,316 | second to the admiral; Latin "vice", in place of | "'Vice' is Latin for 'in place of'. The admiral is busy." |
| 38 | Admiral (`admiral`) | 3,518 | from the Arabic "amir", commander | "Commands a fleet, its flagship and a few small moons." |
| 39 | Admiral of the Fleet (`admiral_of_the_fleet`) | 3,726 | the highest British naval rank | "The highest rank at sea. Space has more sea." |
| 40 | Lord High Admiral (`lord_high_admiral`) | 3,940 | the office above every admiral; in Britain held by the Crown since 1964 (by the Duke of Edinburgh 2011-2021) | "Above every admiral. Britain keeps this one for its monarch, and now you." |

None of these equals a card, General, title, Daily difficulty, frame, banner or arena name (a test checks it); "Captain"
sits beside the General Captain Kettle and "Admiral" beside the Gunpowder card Balloon Admiral, as words, never as
whole names. A fallback list for N2 (one straight climb) is ready if the owner prefers it (question 2).

### 6.3 Frames and badges

- **Nine service frames,** ids `tusk`, `crest`, `helm`, `gorget`, `red_tab`, `wings`, `pennant`, `planet`, `admiralty`
  (unique across banners, titles and frames, which share `cosmetics.owned`). Each is the existing 11-unit ring of the
  120-unit avatar box (so every avatar layout keeps its size) with three parts:
  - a material and edge pattern of its army: rawhide lashed over bone; bronze with a meander band; oak with iron
    straps; dark wood with brass edging and braid; riveted steel with a dark wine tab; olive canvas with a stitched
    edge; white ceramic with mint light strips; violet-black with star rivets; gold rope with stars;
  - a crest on the ring's top band, inside the box: two tusks, a horsehair crest, a great helm, a bicorne, a steel
    helmet, a propeller, a visor, a ringed planet, a fouled anchor;
  - a seat on the bottom band where the badge sits: a flat stone, a bronze boss, a shield, a gorget, a tab, a pair of
    wings, a pennant, a comet, a gem.

  The crest and the seat make the family read apart from the plain Codex rings. Motion: the Pennant Frame's light
  strips pulse, the Planet Frame's stars twinkle, the Admiralty Frame shimmers (the existing `glint` and `shimmer`
  mechanism); all are still under Reduce motion.
- **The rank badge** is its own component, drawn over any frame at the bottom centre at 28% of the avatar's width (16
  px minimum; hidden on avatars under 44 px). The army gives the shape, the grade gives 1-5 countable marks in the same
  place (6.2's table), so the rank reads without colour. Accessible name: "Knight Banneret, 13 of 40".
- **Frame rules.** No reserved team blue or orange on large areas (ui-plan 3.2), metals on the ramps the existing
  frames use, the Great War tab in dark wine (red means "denied" in the UI), violet only for the Star fleet (UI rule
  23). On VS the team colour moves from the frame to the card's plate.
- **Customize › General › Frame** gets three labelled rows: Service (nine), Codex (eight) and Special (the founder
  frame of item 35, when it exists). A locked service tile says "Rank 11: Man-at-Arms".

### 6.4 The rating (item 1)

| | |
|---|---|
| Class | Grey (a comparison number that can fall). Safeguards: no decay; a best that never falls; losses shown calmly; nothing paid for it; no population claims; a switch that hides it; fairness the only tuning target |
| Size, phase, owners | M · WP0, WP7, WP8, WP9, WP12, WP1 |
| From | Owner queue item 1; the 2026-10-03 request; A16.21 (owner decision O3) |

- **One rating replaces the hidden MMR.** Start 1,000, floor 100. It moves only in Ranked, the ladder mode, whether
  started from Home (shown as online) or from Mode select's labelled Ladder card, as the MMR does today. A Retreat is a
  loss (a reload or 2 minutes away is a Retreat); a void match changes nothing; the Daily, the War Path, Quick Battle,
  Skirmish and the tutorial never move it.
- **The math** (integer, the existing Elo table and `roundDiv`):

  ```
  edge     = (your plan's average level − the opponent's level) × levelPoints / 100
             // centi-levels, as A16.7's peak rule measures them; levelPoints 150 to start, measured in P0
  shown    = anchor(opponent's tier) − edge + spread          // spread: ±120 for a found player (6.6), 0 for a labelled AI
  expected = expectedScoreBp(rating − shown)
  k        = 48 for the first 10 rated battles, then 32
  rating'  = max(100, rating + round(k × (score − expected) / 10,000))     // score 10,000 win, 5,000 draw, 0 loss
  tier     = clamp(round((rating + arenaEdge − 870) / 100), the arena's tier range)
             // arenaEdge: the same edge against the arena's bot level; warm-up as today
  ```

  Example: you are 1,214 with cards at level 6.2 on average, in an arena whose bots play at level 5. Your edge is
  1.2 × 150 = 180, so matchmaking picks tier V (round((1,214 + 180 − 870) / 100) = 5), whose anchor is 1,300 at
  equal cards. Against your cards it is worth 1,300 − 180 = 1,120, and the found player's spread makes it 1,188. The
  two numbers on VS give the chances: you are expected to win 54%, so a win adds 15 and a loss costs 17.
- **Why the edge.** A win against lower cards proves less than a win at equal cards, so an opponent is shown, and
  counted, at its strength against your cards: 150 points lower for each level your cards are higher, higher for each
  level they are lower. Matchmaking adds the same edge, so an upgrade raises your opponents at once and your number
  stays where your play puts it. Without the edge the number would follow upgrades (1-A).
- **The Warden** (1 in 5 Arena 8 battles) is rated at his tier and level; his disclosed L9 Legendaries are not in the
  edge, a small known bias.
- **Settling (the placement period).** For the first 10 rated battles the number shows a "?" ("1,214?") and moves
  faster (K 48); there are no separate placement matches. The best counts from the 10th rated battle on, so an early
  lucky streak is not kept forever.
- **The scale's anchors** stay A6.8's AI tier ratings (tier 0 = 800 ... tier X = 1,800), re-checked in P0 against the
  measured head-to-head results; if the tiers' real spacing differs, the anchors are refitted as data before P1 (the
  "honest AI ratings" of the 2026-10-03 note).
- **Skill tier** (A15.9: the Daily's default difficulty, which War Path wins count) is computed from the rating.
- **No decay, no seasons offline.** Time away never changes the number (red line 3). Online seasons carry over (A16.21).
- **Shown** (6.11): beside the trophies on Home with a trend mark, on the found card, on VS, in the Result's first
  step, and in Profile's Rating card with the best, the Ranked record and a graph of the last 50 rated battles.
- **Trend mark:** the change over the last 10 rated battles; ▲ at +10 or more, ▼ at −10 or less, else none; both in
  neutral colours.
- **A loss is shown calmly,** like a trophy loss (MR-27): the number steps down once, with no count-up, no red and no
  sound. A win counts up with ticks within 600 ms.
- **Hide switch.** Settings › Play: "Show ratings" (on by default). Off hides every rating outside Profile; matchmaking
  is unchanged.
- **Online later (M5).** The shown rating becomes the online Glicko-2 rating, seeded from this number and marked "?"
  again; only human matches move it (A16.21, A16.28). The labelled AI ladder keeps its own number for matchmaking,
  no longer shown, so there is always exactly one rating on screen.

### 6.5 What the display says while every opponent is AI

1. **The opponent's number is its real strength against your cards:** its AI tier's anchor at equal cards, adjusted by
   the card edge, plus a seeded spread of ±120 for a found player (6.6), unbiased. About one found player in five is
   rated above you and the rest a little below, which is what the 60% target means. A labelled AI in the Ladder shows
   its tier beside the number ("AI · Rook · Tier VII · 1,380"); unrated modes show no AI rating, so every rating on
   screen means the same thing.
2. **The math uses the numbers on screen.** The Result's change follows from your rating and the opponent's as VS
   showed them; nothing hidden is added. The plan levels VS already shows say where the edge comes from, and the info
   panel explains it.
3. **No population claims:** no percentile, "top 10%", position, player count or board of simulated players (red line
   8, item 41).
4. **Nothing is tuned for engagement:** the number and the matchmaking target win rate only (A15.1 rule 10).
5. **The facts stay where they live:** Settings › About keeps "All opponents in this version are AI." and adds "Your
   rating comes from these matches." For parents is unchanged.
6. **The persona never mentions ratings or ranks** in quick chat (item 34; a string test).

### 6.6 The simulated players

Everything comes from the match seed's existing stream `online:<seed>`, drawn **after** the draws `onlinePlayerFor`
makes today, so every existing generated player keeps its name, avatar and trophies (old replays and tests unchanged).

- **Rating:** the anchor of the bot's tier, minus the card edge, plus a uniform draw in [−120, +120], clamped
  100-3,000. With the 60% target this sits about 70 below your rating whatever the card levels, so about 21% of found
  players are rated above you; a warm-up opponent never is. Only when the arena's tier range runs out (your cards far
  above its bots) are opponents rated well below you, as a thin queue would give.
- **Rank:** a draw from its arena's band (content data), most often near the band's usual rank, with a long tail of
  veterans:

  | Arena | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
  |---|---|---|---|---|---|---|---|---|
  | Rank band (lowest, usual, highest) | 1, 2, 5 | 2, 4, 8 | 4, 6, 12 | 5, 7, 16 | 6, 9, 20 | 7, 10, 24 | 8, 11, 30 | 9, 13, 40 |

  The bands come from the trophy curve (about 23 trophies per Ranked win at 60%) plus War Path and Daily wins, and P1
  checks them against `tools/economy.ts`.
- **Frame:** its army's frame 60%, an older service frame 20%, a Codex frame plausible for its arena 12%, none 8%.
- **Shown** on the found card, VS, the Result and the replay, through `OpponentSpec.side.online` as today.

### 6.7 Save v17 and its migration

```ts
// SaveDoc v17 (contract change approved with the item)
rating: {
  value: number;      // the shown rating; replaces `mmr`
  games: number;      // rated battles so far; "?" while under 10
  best: number;       // highest value from the 10th rated battle on; never falls
  history: number[];  // the value after each of the last 50 rated battles, oldest first
};
stats.countingWins: number;     // lifetime counting wins (A15.5): the rank count; never decreases
settings.showRatings?: boolean; // true when missing
```

- **The save step** (`migrations/v17.ts`; the save package may not read content, B2): `rating = { value: mmr, games:
  flags['meta.ladderPlayed'] ? 10 : 0, best: value, history: [] }`; `mmr` is removed; `stats.countingWins =
  stats.wins` (every win before the update counts, Skirmish included: generous on purpose, since the modes were never
  saved apart). Additive otherwise; the store writes `ageborn.backup.pre-v17` first; a frozen `v17.json` fixture.
- **The meta fill on the next load** (content-aware and idempotent, like `fillNewTroopSlots` after v13), run once the
  release switch `ladder.rating.levelFair` is on (7.1): while `flags['rating.converted']` is unset, `value` drops by
  today's edge (the active plan against the arena's bot level), so the next tier equals today's; `best` follows; the
  flag is set. Until then `value` keeps the old meaning and matchmaking uses today's formula. The service frames of
  the reached rank are granted, and marked fresh (NEW pips), once they are released; if the profile wears no frame,
  the highest goes on once (`flags['rank.frameEquipped']`). Ranks reached through the migration, or while the switch
  was off (wins are counted from v17 on), pay no Dust and stage no Result step.
- **Replays:** WP8's schema gains optional `rating`, `rank` and `frame` on `online`; older replays show the player
  without them.
- **Readers of `mmr` move to `rating.value`:** `meta/{mmr,matchmaking,rewards,warChest,daily}.ts`, `tools/economy.ts`,
  fixtures and tests.

### 6.8 Contracts and content

| Where | Change |
|---|---|
| `contracts/save.ts` (WP0) | `RatingState`; `SaveDoc.rating` in place of `mmr`; `ProfileStats.countingWins`; `Settings.showRatings?` |
| `contracts/sim.ts` (WP0) | `OnlinePlayer.rating?`, `rank?`, `frame?` (optional for old replays; presentation only, outside every hash) |
| `contracts/meta.ts` (WP0) | `RewardStep` `{ kind: 'rank'; rank; frame: string \| null; dust }` (a staged step) and `{ kind: 'rating'; before; after; settling }` (inside step 1) |
| `content/types.ts` (WP0) | `RankDef { id; index; army: AgeId; grade: 1-5; wins; dust; frame?; nameKey; lineKey }`; `FrameDef` gains `rank?` beside `codexLevel?` and `released?`; `LadderRules.rating { start 1000, floor 100, k 32, kSettling 48, settlingGames 10, levelPoints 150, historySize 50, foundSpread 120 }` (the anchors stay in `mmr`); `OnlineNameTables.rankBands` and `frameOddsBp` |
| `content/raw/ranks.ts` (WP1, new) | the 40 rows of 6.2 |
| `content/cosmetics.ts` (WP1) | 9 service frames with `rank` and `released: false` until their art ships |
| `content/names.ts` (WP1) | the rank bands and frame odds of 6.6 |
| `meta/ranks.ts` (WP7, new) | `rankFor`, `promote` (steps, Dust, frames, auto-wear rule), the counting-win hook in `applyMatchResultAt` |
| `meta/rating.ts` (WP7, replaces `mmr.ts`) | the 6.4 math, settling, best, history, trend, skill tier |
| `meta/onlinePlayer.ts` (WP7) | the 6.6 draws |
| `meta/matchmaking.ts` (WP7) | the tier choice with `arenaEdge` |

No sim, AI or `SIM_VERSION` change; goldens and the content hash are untouched (ranks, frames and ratings are outside
`hashedSlice`).

### 6.9 Strings (keys; English text)

| Key | English |
|---|---|
| `rank.<id>.name` (40) | the names in 6.2 |
| `rank.<id>.line` (40) | the lines in 6.2 |
| `rank.army.<age>` (8) | "Stone Age war band", "Hellas army", "Medieval army", "Musket army", "Great War army", "Air force", "Sky navy", "Star fleet" |
| `frame.<id>.name` (9) | "Tusk Frame", "Crest Frame", "Helm Frame", "Gorget Frame", "Red Tab Frame", "Wings Frame", "Pennant Frame", "Planet Frame", "Admiralty Frame" |
| `ui.rank.title` | "Rank" |
| `ui.rank.ofTotal` | "{n} of {max}" |
| `ui.rank.toNext` | "{n} wins to {name}" (one: "1 win to {name}") |
| `ui.rank.top` | "Top rank" |
| `ui.rank.all` | "All ranks" |
| `ui.rank.locked` | "Rank {n}: {name}" |
| `ui.rank.promoted` | "Promoted" |
| `ui.rank.calledUp` | "Called up: {army}" |
| `ui.rank.newFrame` | "New frame" |
| `ui.rank.wear` | "Wear it" |
| `ui.rank.info` | "Win battles to rise in rank. Wins in Ranked, the Daily and the War Path count, the same wins that fill the War Chest. A rank is never lost." |
| `ui.rating.title` | "Rating" |
| `ui.rating.best` | "Best {n}" |
| `ui.rating.settling` | "Settling: {n} of 10 Ranked battles" |
| `ui.rating.graph` | "Last {n} Ranked battles" |
| `ui.rating.aiTier` | "Tier {tier} · {rating}" |
| `ui.rating.info` | "Your rating goes up when you win and down when you lose. Beating a higher-rated opponent moves it more. An opponent's rating already counts the difference in card levels, so the two ratings show your chances. Your rating sets who you are matched with, and it never drops while you are away. The ? goes after 10 Ranked battles." |
| `ui.settings.showRatings` | "Show ratings" |
| `ui.ai.ratingFromAi` | "Your rating comes from these matches." |

Glossary additions for `docs/copy-guide.md`: **Ranked** (the mode), **Rating** (the number), **Rank** (the military
rank: a name and a badge, never shown as a bare number), **Trophies** (the ladder's progress). Rank names translate
in the Danish pass ("Leader of Ten" becomes Danish words; the Greek names stay), read by a native speaker.

### 6.10 Art and sound: vectors, which fit A11

- **Vectors, not renders.** Frames and badges are UI chrome seen from 16 to 150 px at every DPR. Drawn as SVG through
  `ProfileArt.tsx`'s shape system they follow A11's cutout rules exactly (flat fills, two-tone cel shading, one
  highlight per part, outlines in the fill darkened 45%), stay crisp and light (2-5 KB each), reuse the frame motion
  already built, match the eight frames, banners and title ribbons beside them (one look, ART-6) and need no Blender
  slot. Blender renders suit 3D objects in the lane (bases, decorations); a rendered ring at 16-44 px would blur and
  drift from the vector set.
- **To draw:** 9 frames (6.3); 8 badges, each with 1-5 marks as a parameter; a rating glyph (a balance beam with two
  pans: never a cup, star, crown or shield, which mean trophies, War Path stars, titles and the Heavy class); the
  promotion stamp and the call-up frame swap.
- **Motion** (rows for the ui-plan catalogue): the promotion stamp, Medium, at most 2 s: the badge lifts and glows
  (120 ms), stamps with a 0.9/1.1 squash and a puff of the army's material, the marks fill with ticks, a glint
  remains; the call-up: the old frame drops away and the new one slams on, at most 2 s; rank 40: Large, up to 6 s the
  first time; the rating: count-up on a win, one step on a loss; the "?" fades when the rating settles. Reduce motion:
  fades and glows, counts kept.
- **Sound** through the audio pipeline: `rank_up` (a drum roll into a stamp), `frame_on`, the existing count ticks
  for the rating; ZzFX first, the item 53/54 batch later.
- **Seen in its set** (ai-tells rule 2): a dev contact sheet (`?dev=1#screens/ranks`) with every frame and badge at
  16, 24, 44, 104 and 150 px beside the Codex frames, the banners and a team-coloured VS card, reviewed before release.
  Frames stay `released: false` until their art passes, so no placeholder ships (rule 3).

### 6.11 Screens touched

Budgets at 844 × 390, 844 × 340, 800 × 360 and 1280 × 720 first; Playwright at all four, with Reduce motion and the
colour-vision presets.

| Screen | Change |
|---|---|
| Home (`hub.tsx`) | The 32 px avatar wears its frame; under the name, the trophies and the rating with its glyph and trend mark; the button already opens Profile, so the graph is one tap away. If 844 × 340 has no room, the rating moves into the Ranked plate's top line |
| Ranked plate, found (`ranked.tsx`) | The 44 px avatar wears the found player's frame and badge; the chip row adds their rating after the trophies (the arena label drops first when tight) |
| VS (`VsScreen.tsx`) | Both busts wear their frames and badges, the team colour moves to the card plate; the rank name under each name; the rating under the trophies; a labelled AI in the Ladder shows "Tier VII · 1,380" |
| Result (`ResultScreen.tsx`) | Step 1 gains the rating row (count-up on a win, one calm step down on a loss, "?" while settling); the Promoted step; the next rank as a progress-bar candidate; the portrait wears frame and badge |
| Profile (`ProfileScreen.tsx`) | Avatar with frame and badge; the rank name under the title; a Rank card (badge, name, army, "13 of 40", the bar to the next rank, the nine frames as a strip, All ranks); a Rating card (number, "?", best, trend, the graph of the last 50, the Ranked record); both with an info button. Each Ranked row of the match history shows the opponent's rating and the change (cuttable) |
| Customize › General › Frame (`GeneralPanel.tsx`) | Service, Codex and Special rows; locked tiles name their rank |
| Settings | Play: "Show ratings"; About: the new line |
| Mode select (labelled Ladder card) | The rating chip (cuttable) |
| Dev pages | The contact sheet |

A rough phone mock of the found card:

```
+---------------------------------------------------------+
| .--^--.  Opponent found!                                |
| | (:) |  [flag] Brannoch_77  [Player]                   |
| '-[#]-'  (cup) 1,262 · Arena 4   (beam) 1,188   [bars]  |
+---------------------------------------------------------+
  ^ the Helm Frame's crest; [#] the badge (heater shield, 3 bars)
```

### 6.12 Tests that prove it

| Where | What it proves |
|---|---|
| `meta/test/ranks.test.ts` | Thresholds strictly rise; only counting wins add; Retreat, void, Skirmish, Quick Battle and tutorial add nothing; no sequence of results lowers a rank; one Promoted step per crossing; frames at 2, 6, 11 ... 36 and 40, idempotent; Dust 20 × n; the auto-wear rule; a save left 30 days keeps its rank |
| `content/test` | The rank table never raises a threshold or drops a rank against its frozen copy; names never equal a card, General, title, Daily difficulty, frame, banner or arena name; frame ids unique across banners, titles and frames |
| `meta/test/rating.test.ts` | The Elo table and `roundDiv`; K 48 then 32; "?" under 10 rated battles; an opponent's shown rating falls by `levelPoints` for each level your cards are higher, so a win with higher cards gains less; the update uses exactly the shown rating; Retreat is a loss, void changes nothing; 365 days of `tickTimers` leave the rating unchanged; floor 100; best from the 10th battle and never falls; history keeps 50 |
| `meta/test/ratingModel.test.ts` | A model player of fixed strength at equal levels, with card edges of −1, 0, +1 and +2 levels and the arena clamp off, ends within ±40 of that strength after 600 battles, and its win rate stays at 60 ± 3% |
| `meta/test/matchmaking.test.ts` | After the v17 fill a save picks the same tier as before it; an upgrade raises the tier at once |
| `meta/test/onlinePlayer.test.ts` | Same seed, same rating, rank and frame on the found card, VS, Result and replay; existing names, avatars and trophies unchanged; ratings within ±120 of the anchor minus the edge, with a mean within ±10 of it over 2,000 seeds, and about 21% above the player's at every card edge while the arena range allows; no spike at round numbers; ranks inside their arena's band; frames owned for that rank |
| `save/test` | v16 fixtures migrate to v17 (rating from `mmr`, settled when the ladder was played, `countingWins` from `stats.wins`), then the meta fill (the edge, frames, the one-time wear); the backup is written; a re-run changes nothing |
| String and honesty tests | No em dash or "free" in the new strings; no string puts a rating next to "%", "top" or "players"; no leaderboard route; the About line exists; no quick-chat line mentions rating or rank |
| e2e (Playwright) | A promotion stages its step; Profile shows the Rank and Rating cards; the found card shows a rating and a framed avatar; VS shows both ratings and ranks; "Show ratings" off hides them outside Profile; captures at the four viewports and under Reduce motion |
| Tools | `economy`: rank pacing rows (the day each army starts, engaged and casual, within ±20% of 6.2) and the promotion Dust; `strength`: per-side card levels for the level edge |

### 6.13 DESIGN sections to amend (for the lead)

A5.8 (frames: 8 Codex plus 9 service frames), A6.1 (Profile: rank and rating), A6.3 (the rating beside trophies), A6.7
(Codex frames stay), A6.8 (the rating replaces the hidden MMR; the tier choice with the edge), A9 (Home, the found card,
VS, Result, Profile, Customize, Settings), A15.3 (the About line), A15.9 (the owner's 2026-10-03 request reverses "no
live rank chip"), A15.13 (the rating rides step 1; the Promoted step; the next rank as a bar candidate), A15.22 (the
live-chip row superseded; decay and bottom-of-board rows stand), A16.7 (the rating at equal levels), A16.21 (online
Glicko-2 seeded from it; one rating on screen), B8 (save v17), B9 (meta ranks and rating), B15 (contracts), C2 (owners),
and the copy-guide glossary.

---

## 7. Plan, effort, risks and cuts

### 7.1 Phases

| Phase | What | Ends with |
|---|---|---|
| **P0** measure (nothing shipped; when the machine is free) | Extend `tools/strength.ts` with per-side levels; measure the level edge at L3, L5 and L8 (tier V mirror, +1 and +2 levels on one side, Short and Standard, 200 paired matches each) and re-check the adjacent-tier spacing; run the rating model check; add the rank pacing rows to `tools/economy.ts` | The go/no-go below, told to the owner in plain words |
| **P1** rules | One WP0 contract change with save v17; the rank table, frames as data (unreleased), rating rules, online bands; meta ranks, rating, matchmaking, simulated players; the migration and its fill; tests and tool rows. With the switch `ladder.rating.levelFair` off, nothing a player sees changes: the rating stays hidden and the tier choice stays today's | Unit tests and smoke rows green |
| **P2** screens | Home, the found card, VS, Result, Profile, Customize, Settings, built behind the switch (dev builds show them) | Screenshots reviewed at four viewports |
| **P3** art and sound | 9 frames, 8 badges, the glyph, the moments, the sounds; the contact sheet; then the frames are released and the switch goes on in one release | The art review and the AI-tells pass |
| **Owner check** | The owner plays Ranked for a few days and reads the ladder | Feedback on names and pacing |

**P0 go/no-go, written before the run.** Go only if all hold:

1. The level edge has a 95% interval within ±30% of its mean at each measured level (one value, or one per level band,
   is stored).
2. Adjacent tiers are ordered and imply 60-140 rating points per tier; otherwise the anchors are refitted as data first.
3. The model check (6.12) converges within ±40 for every card edge and keeps 60 ± 3% expected wins.
4. Rank pacing: the engaged player reaches the Hellas army in 4-10 days, the Medieval army in 25-45 days and the top in
   1.8-2.8 years; the casual player the top in 4-7 years.

On a fail, in order: a level edge per level band, refitted anchors, K 64 while settling, thresholds scaled. Still
failing: the lead reports to the owner before P1.

### 7.2 Effort per track (agent-days)

| Track | Work | Days |
|---|---|---|
| META (WP0, WP7, WP8, WP12) | P0 measuring and the model check 1.5; contracts 0.5; ranks 1; rating, matchmaking and skill tier 1.5; simulated players 1; save v17 and the fill 1; tests and tool rows 1.5 | 8 |
| UI (WP9, WP11) | Profile cards and graph 1.5; Customize rows 0.5; Home 0.5; found card and VS 1; Result steps 1; Settings, About and info panels 0.5; review at four viewports 1 | 6 |
| ART (WP4 or the UI art track, WP6) | 9 frames 3; 8 badges with marks 1.5; glyph and moments 0.5; sounds 0.5; contact sheet and fixes 0.5 | 6 |
| CONTENT (WP1) | Rank table, frames, rating rules, online bands 0.5; about 110 strings and the copy pass 1 | 1.5 |
| **Total** | About 1.5 weeks with three tracks in parallel after P0 | **21.5 (19-24)** |

### 7.3 Risks

| Risk | Answer |
|---|---|
| A wrong level edge makes the rating drift as players upgrade | Measured in P0, checked by the model test, re-measured after release; one value per level band as the lever |
| The new tier choice shifts difficulty | Equal to today's at migration (test) and on average (model check, 60 ± 3%); behind a switch until the release after P3 |
| Three status signals confuse | Each lives where it is used, with one info panel and a glossary; the rank is never a bare number |
| A call-up reads as a demotion ("Strategos" to "Man-at-Arms") | The call-up moment, the bigger frame, "13 of 40"; owner question 2 with N2's list ready |
| Service and Codex frames look alike | Crest and badge seat; labelled rows; the contact sheet review |
| A falling number upsets children | Calm losses, a best that never falls, nothing paid for the number, the hide switch |
| Simulated ratings, ranks and frames read as a fake population | Tied to real strength and trophies; no percentile, count or board; the About line |
| Phone space at 844 × 340 (Home, the found card, VS) | Budget first; the fallbacks in 6.11 |
| Daily replays farm counting wins (shared with the War Chest) | Lever: only the first Daily win per difficulty and day counts |
| Migration | Save step plus meta fill, fixtures, the pre-v17 backup, idempotent |
| The first promotion collides with the scripted onboarding beats (A8) | Check the A8 timeline; rank 2 moves from 2 wins to 3 if it does |
| Timing against other contract changes (signatures drop 1) | One WP0 bump, scheduled with the lead |

### 7.4 What to cut, in this order

1. The rating chip on Mode select's Ladder card.
2. Opponent ratings in Profile's match history.
3. The trend mark on Home.
4. Dust per promotion.
5. The motion of the Pennant, Planet and Admiralty frames (ship them still).
6. The badge on the found card's 44 px avatar (frame only).
7. The simulated players' frames (keep their rank and rating).

Never cut: no decay; ranks never drop; the screen shows the math it uses; the settling mark; nothing taken away in
the migration; no population claims; the P0 step.

---

## 8. Questions for the owner

1. **What should earn a rank?** **Recommended: wins that count, the same wins that fill the War Chest** (Ranked, the
   Daily, and War Path wins that earn a star or beat a strong General). Skirmish and losses never count, and a rank is
   never lost. Other choices: trophies (the climb ends after about two months and only Ranked players climb), or every
   finished battle (a counter of time spent).
2. **How should the names climb?** **Recommended: each age has its own army of five real ranks**, from the Stone Age's
   "Pioneer" to the star fleet's "Lord High Admiral"; at the top of one army you are called up to the next, with a new
   frame, just as a battle evolves. Other choice: one straight climb from Private to Field Marshal, which reads more
   simply but is the list most war games use.
3. **How long should the climb to the top take?** **Recommended: about two years for a player who plays every day**
   (about five and a half at three battles a day), with the first promotion and the first frame after 2 wins and the
   next frame within the first week. Other choices: about one year, or longer.
4. **Should card levels count in the rating?** **Recommended: no; the rating takes them into account**, so it shows
   how well you play, as in chess: a win against weaker cards counts for less, and upgrading never raises the number
   by itself. Other choice: let them count; simpler, and upgrading raises your rating, but it then says less about
   skill.
5. **Should the eight frames from the Codex Level stay?** **Recommended: yes**, as a second set for collectors, with
   the nine new frames coming from ranks. Other choice: all frames come from ranks, and the Codex Level pays Dust
   instead.

---

## Addendum A (2026-12-24): the ranks are built alone; the rating waits

P0 (7.1) ran on 2026-12-24 (`tools/sim-cli.ts rating`, report in `docs/reports/cloud-ranks-code.md`). The level edge
and the rank pacing passed; the tier spacing and the rating model did not, after every fallback of 7.1 (adjacent AI
tiers come in pairs of equal strength, so no anchor set gives 60 ± 3% wins at every card edge). Following 7.1 ("still
failing: the lead reports to the owner before P1"), the lead split the item: **the ranks (item 9) are built now, with
the rating kept hidden as today; the rating and its matchmaking wait for queue item 58**, which fixes the tier
spacing. `tools/rating.ts` stays as it is: it is the measure that fix is judged with.

### A.1 What is built (P1 and P2 for the ranks)

| Part | Where | Notes |
|---|---|---|
| The count | `ProfileStats.countingWins` (save v17), `meta/ranks.ts` `addCountingWin`, hooked into `applyMatchResultAt` after the War Chest | Counted from v17 on whatever the switch; the v17 step starts it at `stats.wins` |
| The 40 ranks | `content/raw/ranks.ts`, compiled as `content.ranks.list` with `armyKeys` | Outside `hashedSlice`; schema checks 40 rising rows and the frame links |
| The switch | `content.ranks.enabled` (false) | Replaces `ladder.rating.levelFair` for the ranks: that name belongs to the rating, which waits. `ranksPreview(content)` turns it on, with the service frames released, for dev pages and tests |
| Service frames | `content.cosmetics.frames`, 9 rows with `rank` and `released: false` | `FrameDef.codexLevel` is now optional: a frame has either `codexLevel` or `rank` |
| Promotion | `RewardStep { kind: 'rank'; rank; frame; dust }` | Staged only with the switch on; `frame` is null while the frame is unreleased |
| Load fill | `fillRankFrames` from `tickTimersAt`; flag `rank.frameEquipped` | Only with the switch on and only released frames |
| Found players | `OnlinePlayer.rank?` and `frame?`, drawn last from `online:<seed>` (`onlineRankFor`); `names.online.rankBands` and `frameOddsBp` | Only with the switch on, so today's players and replays are byte-for-byte unchanged; the replay schema accepts the two optional fields |
| Tools | `tools/economy.ts` rank pacing rows and, new, the rank on reaching each arena against its band | |
| Screens (P2) | Profile's Rank card, frames and badges on avatars, the Result's Promoted step, Customize's Service row | Behind the switch; dev pages show them on `ranksPreview` |

### A.2 What waits for queue item 58

- `SaveDoc.rating` (`RatingState`) in place of `mmr`, `settings.showRatings`, the `rating.converted` fill and the
  readers of `mmr`: none of these is in save v17, which only adds `stats.countingWins`. The rating gets the next free
  save version when item 58 lands.
- `meta/rating.ts`, the tier choice with `arenaEdge`, `LadderRules.rating`, `RewardStep { kind: 'rating' }`,
  `OnlinePlayer.rating`, the switch `ladder.rating.levelFair`.
- Every rating surface of 6.11 (Home, the found card's rating chip, VS, the Result's rating row, Profile's Rating card,
  Settings' "Show ratings", the About line) and the `ui.rating.*` strings.
- The tests of 6.12 for the rating (`rating.test.ts`, `ratingModel.test.ts`, the matchmaking rows).

### A.3 Small decisions made while building

- The armies are a fixed list in `content/ranks.ts`, not `AGE_ORDER`, because new or merged ages add no ranks (6.2).
- A found player's rank: 60% within one of its band's usual rank, 25% between the lowest and the usual, 15% between
  the usual and the highest. Its frame: its army's frame (the highest service frame at or below its rank), an older
  service frame, a Codex frame of Codex Level 10 × arena − 5 or lower, or none, at 6.6's odds; released frames only.
- A promoted frame goes on by itself over no frame or a service frame; a worn Codex frame is kept (6.1).
- A service frame granted by promotion or by the fill joins `cosmetics.fresh` (its NEW pip), keyed by its plain id like
  the banners and titles in `cosmetics.owned`; `fresh.ts` ignores keys that are not collection items, so nothing else
  sees them.
- The screens may not import meta (B2), so `ui/screens/model/ranks.ts` derives the rank from the content the same way;
  `ui/screens/test/ranks.test.tsx` checks the two agree for every count.
- Where the badge and frame show, with the switch on: Profile (the 104 px avatar with its badge, the rank's name under
  the title, the Rank card), VS on a ranked match (both cards: badge, frame and the rank's name under the name, as 6.1
  and 6.11 say; on the smallest phones the found player's arena label gives way first), the Result's portrait (badge),
  the found card on Home (badge and frame, the badge on the frame's corner at 44 px), Customize's preview (badge and
  frame) and Home's 32 px avatar (frame only, 6.1). On the Rank card and in Customize a
  released service frame of a reached rank reads as earned, since the load fill grants it.
- The Result stages a promotion as its own step before the progress bar (it is rarer than any bar), with the Dust, a
  "Called up" line on the first rank of an army and, for a frame rank, the frame with **Wear it** (or "Wearing it").
- The badge is sized as 28% of the avatar's rendered width (16 px at least), so it follows an avatar a screen's CSS
  resizes. Until P3 all rank art was a tagged placeholder (`avatar/rankArt.ts`, `data-placeholder="rank-art"`).
- P3 (2026-12-25): RANKS-ART's final art replaced the placeholder. The screens draw `ranks/RankBadge.tsx`
  (`RankBadge`, `RankSeat`, `FrameSwap`, `badgeForRank`) and one frame table in `ProfileArt.tsx` (Codex plus
  `serviceFrames.ts`); no placeholder flag is left. The call-up on the Result plays the frame swap of 6.10. The switch
  stays off until the owner turns it on.
