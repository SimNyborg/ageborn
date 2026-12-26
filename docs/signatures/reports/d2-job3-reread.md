# Drop 2: F2's job 3 (F2d) and GATES' static G2-G4 re-read (2026-12-26)

SIG-CONTENT, then GATES. Brief: `docs/signatures/PLAN-2.md` 8.7-8.9 (job 3 and its limits), 8.9's next steps 1 and 2,
and GATES' F2e table `docs/signatures/reports/d2rel2-gates.md`. Branch `d2-job3` from `main-ipy06f` 0a3f957f. Nothing
was pushed, and no batch was played.

## The short of it

- **The renames.** 25 named counters lost on X2's final matrix (sig2-745cfbe2): the 21 that have failed since round 2,
  and the held-back raiders' four. 22 of them now name cards that win, or the name is dropped where no card can take
  its place. The Hussar's three stay, because no Gunpowder card beats the Hussar (see "For the lead"; the ruling is
  the lead's).
- **The re-read (G2, G3, G4).**
  - G2 named counters: **255 of 260 pass, 1 not judged** (F2e: 240 of 267). The five that still fail are the Mammoth
    Matriarch's two (debt, 8.9) and the Hussar's three (not renamed, reported).
  - G3 and G4: unchanged, as they must be, because both read the matrix only.
- **Play and the matrix did not move.**
  - X2's inputs id is still `sig2-745cfbe2` (`tools/counters.ts --signatures 2 --check`: up to date), and drop 2's
    content hash is still `30643b66`.
  - No pin moved. `merge15.test.ts` and `signatures.drop3.test.ts` pass unchanged. 8.9's note that "the drop-2 hash
    moves" does not hold: `hashedSlice` strips `signature` with the other presentation fields.
  - Goldens 01-18 pass, and so do the signature, AI and UI tests.
  - The first 50 seeds of three G1 rows replay identically on both trees (section "Proof").
- **F2 closes once the lead confirms the Iron Mantlet–Riveter pair and the Hussar's G3 reading as reported**
  (PLAN-2 8.10). Neither needs a batch. Until the lead rules, the owner's list (8.9 step 3) waits.

## How it ran

- **The batch outputs** are F2e's own. The five shard branches are `gates-d2r2-1` ae5bcd41, `-2` 5d969ae3, `-3`
  eeac49ca, `-4` d6873cf7 and `-5` 4ae2eec6. They were combined into `reports/d2rel2` with the README recipe ("Drop 2
  release run 2 (F2e): five machines"). The completeness check printed nothing: all 58 batches are present.
- **After:** `gates --signatures 2 --from reports/d2rel2/reports/sig2-release --out reports/d2-job3/reports/sig2-release
  --no-gate` ran on the renamed tree, with the go file's environment (`GATES_DROP=2 GATES_SIZE=release GATES_EXCEPT=...`).
  The table is `reports/d2-job3/reports/sig2-release/gates.md`, with its `gates.json`, force-added.
- **Before:** the same command ran on an unrenamed checkout of `main-ipy06f` over the same outputs. Its G2, G3 and G4
  rows match F2e's committed table (`reports/d2rel2/reports/sig2-release/gates.md`) line for line, dates aside. So the
  "before" column below is F2e's own reading.
- **What differs between the two tables:** only G2's rows (its check line, its gate rows and its pair list). Every
  other row, G3 and G4 included, is the same in both tables.

## The rule for a rename

This is drop 1's rule (F1 item 8), applied on X2:
- A failing name gives way to a same-age card that scores ≥ 60 against the card in X2, chosen by theme, then cost.
- Where the matrix has no such card, it gives way to one that passes G2's own scenario for the pair. Only the Grand
  Marshal needed this.
- A card keeps one to three names. Where two or more passing names remain and no card fits, the failing name is
  dropped (the Corsair, the Armored Car), and so are the line cards' fourth names, the lobs. Where only one card scores
  60, the card keeps that one (the Land Dreadnought: the Trench Mortar). The schema allows one name.
- Never named: a card that names the card back, or a Legendary against a Common. An Epic may answer a Common.
- No Cover or stagger card's `counters` changed: the Iron Mantlet, the Steam Tractor, and drop 1's Cover and Shove
  cards. The bots read only those (`coverAnswers`, `lineAnswers`).
- Every Weak line names its counters, each with a reason. Where a reason was in doubt, it was checked with a duel
  probe on X2's own harness: one field changed, the pair re-duelled. Examples:
  - The Dragoon beats the Cuirassier through its carbine's splash: 63.2, or 42.9 without the splash.
  - The Hussar wins through its quick sabre: 60.5, or 25.0 at a 1.5 s swing.
  - The Blunderbuss beats the Bronze Cannon inside the cannon's 150 minimum range: 72.9, or 11.4 without it.

## G2: each row before and after

The values are X2's (the counter's score against the card, %) and, where G2 plays one, the scenario. "Pass" and
"fail" are G2's verdicts on the after tree.

| Card | Before (F2e) | After | G2 after |
|---|---|---|---|
| Corsair | Blunderbuss 23.6, front 25.0 | dropped; keeps the Cuirassier 70.6 and the Dragoon 76.5 | pass |
| Fusilier | Grenadier 25.9, line 2.0 | dropped (its lob); keeps the Coehorn Crew 94.4, the Bronze Cannon 65.3 and the Hussar 74.1 | pass |
| Cuirassier | Fusilier 23.3, square 25.6 | Dragoon 63.2 | pass |
| Cuirassier | Bagpiper 32.2, charge 32.2 | Hussar 60.5 | pass |
| Voltigeurs | Blunderbuss 20.6 | Coehorn Crew 93.7 | pass |
| Voltigeurs | Grenadier 30.5 | Powder Monkey 83.5 (fast melee: Backstep's answer) | pass |
| Dragoon | Wall Gunner 31.9, front 37.0 | Hussar 64.3 | pass |
| Hussar | Fusilier 25.9, front 36.7 | unchanged | fail (reported) |
| Hussar | Mesmerist 26.3 | unchanged | fail (reported) |
| Hussar | Highlander 27.4 | unchanged | fail (reported) |
| Grand Marshal | Wall Gunner 31.0, front 25.1 | Coehorn Crew 0.0, front 70.9 | pass |
| Grand Marshal | Grenadier 57.2, front 43.1 | Rocket Cart 20.2, front 77.5 | pass |
| Grand Marshal | Voltigeurs 42.7, front 29.3 | dropped (he names two) | pass |
| Riveter | Carbineer 31.5, front 28.3 | Armored Car 74.9 | pass |
| Carbineer | Bomb Bowler 23.5, line 29.2 | dropped (its lob); keeps the Trench Mortar 92.8, the Alpine Climber 69.9 and the Steam Golem 74.7 | pass |
| Land Dreadnought | Harpoon Gunner 49.3 | dropped: only the Trench Mortar (78.2) scores 60, and no scenario fits | pass |
| Land Dreadnought | Steam Driller 42.6 | dropped, as above | pass |
| Coal Miners | Bomb Bowler 47.2, front 38.1 | Steam Tractor 82.7 | pass |
| Armored Car | Riveter 25.1 | dropped; keeps the Harpoon Gunner 80.2 and the Steam Driller 68.1 (no other card scores 60) | pass |
| Alpine Climber | Spark Scientist 46.9 | Steam Tractor 63.8 | pass |
| Spark Scientist | Alpine Climber 53.1 | Bomb Bowler 100.0 | pass |
| Powder Monkey (held back) | Corsair 42.3 | Cuirassier 68.7 | pass |
| Powder Monkey (held back) | Highlander 40.4 | Dragoon 74.8 | pass |
| Dispatch Rider (held back) | Riveter 52.0 | Steam Golem 68.4 | pass |
| Dispatch Rider (held back) | Coal Miners 37.4 | Steam Tractor 60.6 | pass |
| Mammoth Matriarch | Spear Hunter 29.5; Boulder Hurler 41.5 | unchanged (debt, 8.9) | fail (debt) |
| **All named counters** | **240 of 267 pass, 1 not judged** | **255 of 260 pass, 1 not judged** | FAIL: the five above |

- **The Grand Marshal's two** pass by G2's front scenario (both sides behind a front of two Corsairs, equal gold). The
  duel cannot show them: a mortar or a rocket rack cannot fire inside 90, so he walks up and wins. His line says
  where they win: "Shells and rockets from behind your front".
- **The held-back raiders** fight what they meet, so X2 judges their counters, as F2e did. Both new pairs of names are
  heavies within melee reach (the Dragoon's carbine reaches 90, under the 100 lu melee line). So they still stop the
  raider if its raid ships (`signatures.drop2.test.ts`, "names the melee troops that stop a raider").
- **Pairs that stay mutual:** only the Fusilier and the Hussar name each other. The Hussar's name for the Fusilier is
  one of the three reported pairs.

### The lines (`src/i18n/content.en.json`)

Weak lines (each named counter by its display name, with its reason):

| Card | Weak line |
|---|---|
| Corsair | Big armored riders that barely move: the Cuirassier and the Dragoon. |
| Fusilier | The Coehorn Crew and the Bronze Cannon, which outrange it, and the Hussar's leap at a lone line. |
| Cuirassier | The Grenadier (braced, its grenades splash armor), the Dragoon's splashing carbine and the Hussar's quick sabre. |
| Voltigeurs | The Coehorn Crew's shells, which hit all three, and fast melee that catches them: the Powder Monkey and the Hussar. |
| Dragoon | Big hits: the Grenadier's grenades, the Coehorn Crew's shells and the Hussar's heavy sabre. |
| Grand Marshal | Shells and rockets from behind your front: the Coehorn Crew and the Rocket Cart. |
| Powder Monkey | Heavies in his way, such as the Cuirassier or the Dragoon. Shoot him early: his cask pops where he falls. |
| Riveter | Heavies that outlast it: the Steam Golem, the Steam Tractor and the Armored Car. |
| Carbineer | The Trench Mortar's shells, the Alpine Climber's leap and a Steam Golem charge. |
| Land Dreadnought | The Trench Mortar, which shells it from beyond its cannon's reach. |
| Coal Miners | The Spark Scientist's arc and the Armored Car's spray, which hit both, and the Steam Tractor, whose armor blunts their picks. |
| Dispatch Rider | Heavies in its way, such as the Steam Golem or the Steam Tractor. |
| Armored Car | The Harpoon Gunner and the Steam Driller (triple damage). |
| Alpine Climber | Heavies that catch it after the landing: the Steam Golem and the Steam Tractor. |
| Spark Scientist | The Trench Mortar and the Bomb Bowler: their shells and bombs reach him at the back. |

**Strong lines.** A Strong line that named a card the renamed pair says beats it is rewritten, as in drop 1. Each
card it now names scores ≥ 60 against in X2. The Bagpiper's names a partner instead, in drop 1's form for the slows.

| Card | Before | After |
|---|---|---|
| Fusilier | Infantry and shooters, from a kneeling line; in a Square, a Cuirassier charge. | The Grenadier, the Wall Gunner and supports, from a kneeling line, and the Balloon Admiral overhead. |
| Carbineer | Infantry and shooters, from behind an Iron Mantlet. | The Bomb Bowler, the Harpoon Gunner, the Flare Spotter and the Bandmaster, from behind an Iron Mantlet. |
| Grenadier | The Cuirassier, the Dragoon and Squares: its grenades splash armor. | The Cuirassier and the Dragoon: its grenades splash armor. |
| Blunderbuss | Squads up close, such as the Voltigeurs. | The Bronze Cannon, which cannot hit it inside 150, and the Wall Gunner's slow aimed shot. |
| Wall Gunner | Heavies and riders: the Cuirassier, the Dragoon and the Grand Marshal. | Supports behind the front, such as the Drummer Boy, the Bagpiper and the Mesmerist: its long gun reaches them. |
| Bagpiper | The Cuirassier (no charge while slowed) and the Powder Monkey, slowed for a blocker to catch. | Slowing a Cuirassier for your Grenadiers (no charge while slowed), and the Powder Monkey for a blocker to catch. |
| Voltigeurs | Slow melee such as the Highlander and the Corsair: they hop away and keep firing. | Short-range troops such as the Blunderbuss and the Grenadier: they outrange them. |
| Riveter | Iron Mantlet walls, the Armored Car's plates and shields. | Iron Mantlet walls, whose shields it smashes, and Anti-heavies such as the Harpoon Gunner and the Steam Driller. |
| Bomb Bowler | Lines, Mantlet walls and Coal Miners: its bombs arc over shields. | Mantlet walls, the Steam Driller and supports at the back: its bombs arc over the front. |

The X2 values behind the new Strong lines:
- Fusilier: Grenadier 74.1, Wall Gunner 93.2, every Gunpowder support 100, Balloon Admiral 85.5.
- Carbineer: Bomb Bowler 76.5, Harpoon Gunner 84.4, Flare Spotter 100, Bandmaster 100. Not "supports": it scores 27.2
  against the Clockwork Tinker (round 2's F3).
- Blunderbuss: Bronze Cannon 72.9, Wall Gunner 81.3.
- Wall Gunner: Drummer Boy 89.7, Bagpiper 82.9, Mesmerist 91.0.
- Voltigeurs: Blunderbuss 79.4 and Grenadier 69.5; at the Grenadier's 250 range they would win 7.7.
- Riveter: Iron Mantlet 60.8, Harpoon Gunner 82.0, Steam Driller 78.7.
- Bomb Bowler: Steam Driller 79.4, every Industrial support 61.4-100. Its Mantlet walls pass G2 by G6's cut, as the
  Mantlet's own line says.

## G3: each row before and after

G3 reads the matrix only, so no rename moves it. The re-read gives F2e's five rows exactly. Item 13's reading compares
them with drop 1's current matrix (sig1-b0c59377, F1e), where run 1 read the stale sig1-f8f8393c.

| Card | Before (F2e) | After | Drop 1's matrix now | Reading |
|---|---|---|---|---|
| Powder Monkey (50 g) | fail: Dragoon 74.8, Hussar 73.4, Cuirassier 68.7, Grand Marshal 59.7 | the same | fail (Dragoon 75.4, Hussar 73.4, Cuirassier 68.8) | confirmed: live-shared, a cheap card answered only by dearer ones |
| Hussar (200 g) | fail: no answer ≥ 55 | the same | fail: no answer ≥ 55 | live-shared, so report, but **read differently**: this is not "a cheap card answered only by dearer ones". No Gunpowder card answers it at all (see "For the lead") |
| Riveter (50 g) | fail: Armored Car 74.9, Steam Golem 74.4, Steam Tractor 72.8, and dearer | the same | fail (Steam Tractor 73.3, and dearer) | confirmed: live-shared |
| Land Dreadnought (350 g) | fail: Trench Mortar 78.2 only | the same | pass (Trench Mortar 78.3, Harpoon Gunner 64.0, Clockwork Tinker 55.1) | confirmed: caused by the drop, reported (8.9) |
| Dispatch Rider (50 g) | fail: Armored Car 73.7, Steam Golem 68.4, Steam Tractor 60.6, and dearer | the same | fail (Steam Tractor 71.5, and dearer) | confirmed: live-shared |

## G4: each row before and after

G4 also reads the matrix only. Before and after are F2e's five pairs exactly.

| Pair | Before (F2e) | After | Drop 1's matrix now | Reading |
|---|---|---|---|---|
| Coal Miners–Iron Mantlet | 0.984 | 0.984 | 0.943 | confirmed: over 0.92 on drop 1 too |
| Coehorn Crew–Rocket Cart | 0.977 | 0.977 | 0.982 | confirmed |
| Steam Golem–Steam Tractor | 0.974 | 0.974 | 0.965 | confirmed |
| Iron Mantlet–Riveter | 0.940 | 0.940 | **0.918** | **read differently**: under 0.92 on drop 1's current matrix (run 1's 0.927 was the stale one), so by item 13 drop 2 causes it, by 0.022. For the lead |
| Corsair–Powder Monkey | 0.943 | 0.943 | 0.921 | confirmed: both play today's rules in drop 2, report (8.9) |

Drop 1's current matrix also has the Highlander–Powder Monkey pair at 0.941. On X2 it is under 0.92, so drop 2 does not
fail it.

## The six family scenarios and the Sunder row, as they read after the renames

These rows come from the `kinds` batch. `kinds.ts` picks each answer from the age by its fields (`answersFor`), never
by named counters, so the renames leave them exactly as F2e read them. They are reported (8.9: "job 3, then report").

| Row | Reads | Before the renames |
|---|---|---|
| The Firing Line against a lob: Grenadier against the Fusilier | 2.0% (3.0% with the line off) | the same |
| The Firing Line against a lob: Bomb Bowler against the Carbineer | 29.2% (29.2% off) | the same |
| The Square against a charger: Fusilier against the Cuirassier | 25.6% (17.5% without the Square) | the same |
| The Square against a charger: Carbineer against the Steam Golem | 26.9% (20.9%) | the same |
| The Square against a leaper: Fusilier against the Hussar | 25.0% (23.4%) | the same |
| The Square against a leaper: Carbineer against the Alpine Climber | 31.5% (30.0%) | the same |
| Spotting: the Warhammer Sergeant's Sunder mark | +0.0 (≥ +2), 0 Spotting shots | the same |

What the renames did to the named counters behind them:
- The Grenadier and the Bomb Bowler are no longer named against the line cards.
- The Fusilier is no longer named against the Cuirassier.
- Neither line card is named against the Steam Golem or the Alpine Climber, and none was before.
- The Fusilier stays among the Hussar's names, one of the three reported pairs.
- No Strong line now promises a Square against a charge.

## Proof that play and the matrix did not move

- **X2:** `npx tsx tools/counters.ts --signatures 2 --check` says "counters.sig2.json is up to date (sig2-745cfbe2)".
  The matrix's inputs hash strips `signature` (`counterInputHash`, `stripPresentation`).
- **Content hash:** `contentFor({ signatures: 2 }).hash` is still `30643b66`. No test that pins it changed.
- **The bots:** they read named counters only of Cover and stagger cards (`src/ai/signatures.ts` `coverAnswers`,
  `src/ai/balls.ts` `lineAnswers`). The Iron Mantlet's, the Steam Tractor's and drop 1's Cover and Shove cards'
  counters are untouched.
- **Replays:** the first 50 seeds (`--matches 100`, full mode) of three rows were played on both trees, the unrenamed
  `main-ipy06f` and `d2-job3`. Every number in the output is identical: win rates, deltas and intervals, damage per gold
  per card, and power use.
  - The Iron Mantlet's G1 row with its live row: 200 matches, a Cover card in play.
  - The Grand Marshal's G1 row with its live row: 200 matches, a renamed card in play.
  - The Carbineer's self probe (`--today-self`): 100 matches.

## For the lead

1. **The Hussar has no answer in Gunpowder, so its three names stay.**
   - No Gunpowder card scores 55 against it on X2 or on drop 1's current matrix. The best is the Corsair at 53.4.
   - It beats 16 of the age's 19 other cards at 60 or more.
   - The only G2 scenario it loses is the Rocket Cart's front scenario (64.5% at equal gold). But it beats the Rocket
     Cart 83.7 in the duel and is the Rocket Cart's own named counter, so naming the Rocket Cart would make two cards
     name each other.
   - The Hussar is a kept card, so this is live debt. SIG-CONTENT's suggestion: it goes on the owner's list beside the
     Matriarch's, and its names stay as the tuning target.
   - The Mesmerist's Strong line ("A landing Hussar and a Cuirassier wedge", 26.3 and 26.4) is left with it.
2. **G4, the Iron Mantlet and the Riveter: 0.940 on X2, 0.918 on drop 1's current matrix.**
   - By item 13's letter, drop 2 causes this pair. The Mantlet's Cover and HP 410 and the Riveter's Shatter raised it
     by 0.022.
   - No rename can move G4. The two are the Industrial infantry Commons, both 50 g melee, so a close duel profile is
     natural to the pair.
   - SIG-CONTENT's suggestion: report it with the other look-alike pairs, for after the switch-on with design and ART.
     A number would regenerate X2. By item 13 a drop-caused row is renamed or retuned, so reporting it is the lead's
     deviation to make, as 8.9 made it for the Land Dreadnought.
3. **Lines job 3 did not touch** (for REVIEW's UI pass):
   - The held-back raiders' Strong lines say they run past shooters ("he runs past them to the gate"). Held back, they
     fight what they meet, though X2 says both beat shooters.
   - DESIGN A18.17.17's roster still lists the old "Weak vs" names. It can take the new ones in the switch-on's docs
     pass, as after drop 1's job 3.
   - The Wall Gunner's card text says it goes for armored and mech targets first, with triple damage. Its new Strong
     line names only supports, which is what X2 shows: it loses to every Gunpowder heavy (Cuirassier 18.4, Grand
     Marshal 31.0, Dragoon 31.9). The card's identity and its line disagree. That is a card question for the lead, or
     for REVIEW's UI pass, not a rename.
   - The Voltigeurs now name the held-back Powder Monkey ("fast melee that catches them"). If its raid ships, a raider
     runs past shooters (`movement.ts`), and the name and the line go wrong. The round that ships the raid re-reads
     them (the `HELD_BACK` comment in `drop2.ts` says so).
4. **The Land Dreadnought keeps one name, the Trench Mortar** (78.2), the one card that scores 60 against it. 8.9
   traces the Harpoon Gunner's 15-point fall (64.0 on drop 1's matrix, 49.3 on X2) in the first balance window. So
   the lead could keep the Harpoon Gunner as the tuning target instead, as the Hussar's names are kept. G2 would then
   fail one more row, reported with the Land Dreadnought's G3 row. Job 3 dropped it, by the rule.

## Tests and checks

- **Tests:**
  - `src/content/test/signatures.drop2.test.ts`, "names counters that win on X2's final matrix": each pair job 3
    named scores ≥ 60 on X2 and is not named back, and the 22 names that lost are gone.
  - `tools/test/signatures2.job3.test.ts`: G2 on drop 2's content fails exactly the five reported pairs, with the War
    Hound's one row not judged. The Grand Marshal's two win G2's front scenario, and no Gunpowder card beats him in
    X2's duels.
  - `src/content/test/signatures.drop2.test.ts`, "names in the Strong lines job 3 rewrote only cards each one beats on
    X2" (round 2): each card a rewritten Strong line names scores ≥ 60 against it on X2, partners aside, and a line
    that says "supports" loses to none of its age's supports. With the old Carbineer line it fails on the Clockwork
    Tinker (27.2).
- **Checks:**
  - Both `tsc` projects: 0 errors.
  - `eslint` on the changed files: 0.
  - vitest on `src/content`, `src/ai`, `src/ui`, golden 01-18, `tests/integrity` and `tools/test`: 218 files, all
    passed (1 skipped test, as before).

## Round 2: REVIEW's fixes (2026-12-26)

REVIEW read b39248b5 and asked for three fixes, all in docs or strings (verdict FIX, `d2-job3-1`). Play, the matrix
and the gates stood. This round changes no number, no named counter and no sim or AI file.

- **F1, the owner's list (PLAN-2 8.10, item 7).** The new item 7 keeps 8.9's sentences on G3 and G4: a few cards have
  only expensive answers or play like another card, and the Land Dreadnought has one good answer left, the Trench
  Mortar. Those rows are "report" in 8.9, and 8.2's exit sends every reported row to the owner. The rename sentence now
  says "in the game's own fights (the Grand Marshal's two from behind a front line)", which holds for the Marshal,
  whose two read 0.0 and 20.2 in the duels. The Hussar's sentence and an Iron Mantlet–Riveter sentence are in
  brackets: they go in if the lead confirms those readings.
- **F2, F2's close.** 8.10's heading, its closing paragraph and its next steps, this report's summary and the
  `decisions.md` entry now say that F2 closes once the lead confirms the Iron Mantlet–Riveter pair and the Hussar's
  G3 reading as reported. The pair is caused by the drop (0.918 on sig1-b0c59377), so by item 13 it is renamed or
  retuned unless the lead rules otherwise, as 8.9 did for the Land Dreadnought. 8.2's exit needs the lead's reading on
  every red row, and 8.9 step 1 sends a row read differently back to the lead. Step 3 (the owner's list) waits for the
  ruling, and 8.10 has a line for the lead to record it. "A number would be an item for the first balance window" is
  now marked as SIG-CONTENT's suggestion. The `decisions.md` entry was this branch's own and unmerged, so it was
  corrected in place.
- **F3, the Carbineer's Strong line.** It said "supports", and the Carbineer scores 27.2 against the Clockwork Tinker,
  an Industrial support. It now reads "The Bomb Bowler, the Harpoon Gunner, the Flare Spotter and the Bandmaster, from
  behind an Iron Mantlet." (76.5, 84.4, 100 and 100). The evidence list above is corrected, and the Fusilier's and the
  Bomb Bowler's "supports" are spelled out (every support of the age, 100 and 61.4-100). A new test checks every
  rewritten Strong line: each card it names scores ≥ 60 on X2, partners aside, and a line that says "supports" loses
  to none of its age's supports. With the old Carbineer line it fails on the Clockwork Tinker.

The nits:
- The Dragoon's Weak line now ends "and the Hussar's heavy sabre". A Hardened card is beaten by big hits, and the
  sabre's 78 a hit is what wins; "quick" read against its own lead-in. The Cuirassier's line keeps "quick sabre",
  which its probe measured (60.5, or 25.0 at a 1.5 s swing).
- The Voltigeurs' Strong line now says "Short-range troops such as the Blunderbuss and the Grenadier". The Grenadier
  throws grenades.
- The rule for a rename says "one to three names", with the Land Dreadnought's one. "For the lead", item 4, gives the
  lead the option to keep the Harpoon Gunner as its tuning target.
- The Voltigeurs' Powder Monkey: "For the lead", item 3, says the round that ships the raid re-reads that name and
  line, and so does the `HELD_BACK` comment in `drop2.ts`. The `raider()` comment now says that X2 judges a held-back
  raider's counters, and only a raider with its raid is judged by the raider scenario alone.
- The Wall Gunner's identity against its new Strong line is in "For the lead", item 3, for the lead or REVIEW's UI
  pass.
- PROGRESS.md: left to the orchestrator, as for every sub-job.

Checks:
- Content hashes unchanged: live 7261ed9b, drop 1 d20a3fe7, drop 2 30643b66, drop 3 5cd5e2f4. `tools/counters.ts
  --signatures 2 --check`: up to date (sig2-745cfbe2). Only strings, comments, a test and docs changed.
- Both `tsc` projects: 0 errors. `eslint` on the two changed TS files: 0.
- vitest, `--maxWorkers=2 --testTimeout=900000`: `src/content`, the integrity tests (copy lint, copy review,
  hard-coded strings, strings, ids, signatures, determinism), `tools/test` signatures (job 3, drop 2, static, report,
  switch), goldens, both `merge15` tests and three AI files: 50 files, 1,261 passed, 1 skipped. All of `src/ai/test`:
  33 files, 427 passed. A first run of the same 80 files with the default 5 s timeout, on a machine at load 60, failed
  38 tests in 14 files. Its details were lost (the output went through `tail`), and the re-runs above with the long
  timeout pass every one of the 80 files, so they read as timeouts under load.

## Commits

| Commit | What |
|---|---|
| b39248b5 | Job 3: the renames, the lines and their tests; the re-read table and this report; PLAN-2 8.10; `docs/decisions.md` |
| (this branch) | Round 2: REVIEW's F1-F3 and nits (the Carbineer's, the Dragoon's and the Voltigeurs' lines, the Strong-line test, 8.10's wording, this report, `decisions.md`, two comments in `drop2.ts`) |
