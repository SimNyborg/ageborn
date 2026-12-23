# F1-CONTENT report: words that teach the right thing (signatures drop 1, fix round F1)

Brief: `docs/signatures/PLAN.md` section 10.3, "F1-CONTENT" (the F1 plan, 2d0da75), with sections 10 and 2; the
reviews' copy findings (`review-drop1.md` item 4, `review-drop1b.md` items 4 and 5). Worktree `S/wt-sig-content`,
branch `f1-content` from 2d0da75. Not pushed (the orchestrator's instruction for this job).

## Status (newest first)

- 2026-12-23 ~22:00 UTC: **Item 8, the G2 renames, and the Armored sweep are done** (789eee5). On the final matrix
  `sig1-2308c11b`, 18 of the 19 cards in F1-SIM's list name counters that win, and G2 reads 160 of 162. The Mammoth
  Matriarch keeps hers: no Stone card beats her (G3). The drop 1 and drop 2 lines say "the Armored Car" and "the
  Armored Train"; the name fields wait for POLISH's merge (section "Item 8").

- 2026-12-23 ~13:28 UTC: **F1-SIM's Momentum rule in the keyword text**: the run-up builds only while its side is on
  Charge, and another stance ends a charge. `kw.momentum.rule` "After a clear run on Charge, it charges: it moves
  faster, and its first hit deals double and knocks back. A slow, a stop, a knockback or another stance ends the
  charge." ("another stance" covers Hold and Fall back, the HUD's names); a test pins both clauses. The charger cards'
  texts stay. Next: merge `main-ipy06f` once round 7 (CONTENT-2) lands and change drop 2's three "shove" lines.

- 2026-12-23 ~13:30 UTC: **the "Now" part (items 1-7) is done and green** (2d16641; this report and the decisions
  entry in the commit after it). Item 8, the G2 renames, waits for F1-TUNE's regenerated matrix.

## What changed (`src/i18n/content.en.json`, every key a drop-1 key unless marked live)

| # | Brief item | Key | Before | After |
|---|---|---|---|---|
| 1 | Stagger | `kw.shove.name` | Shove | Stagger |
| 1 | | `card.bonker.weak` | Tuskback and Woolly Rhino (too big to push far), and the Pebbler's bouncing rocks. | Tuskback and Woolly Rhino (they shrug off a spoiled swing), and the Pebbler's bouncing rocks. |
| 1 | | `card.hoplite.weak` | War Chariot and War Elephant (too big to push far), and the Javelineer. | War Chariot and War Elephant (they shrug off a spoiled swing), and the Javelineer. |
| 1 | | `card.belly_bowman.sig.desc` | ... A shove or a stun spoils it. | ... A stagger or a stun spoils it. |
| 1 | | `kw.aimedShot.rule` | ... A shove or a stun spoils the aim. | ... A stagger or a stun spoils the aim. |
| 1 | | `formation.phalanx.rule` | ... behind a shield or shove troop hits harder. | ... behind a shield or stagger troop hits harder. |
| 2 | The Legion | `card.legion.desc` | ... arrows, javelins, stones and bolts ... | ... arrows, javelins, stones and crossbow bolts ... |
| 2 | | `card.legion.weak` | The Scorpion's bolts (they pass shields), ... | The Scorpion's siege bolts (they pass shields), ... |
| 3 | The Kennel Master | `card.kennel_master.sig.desc` | ... Hounds leap the front at enemy shooters and hunt in packs. | ... Hounds leap the front at enemy shooters; with a second Kennel Master they hunt as a Pack. |
| 4 | Numbers and words | `card.crossbowman.sig.desc` | Cranks and aims for about 1.7 s ..., 25% harder against armour. A shove or stun spoils it. ... | Cranks and aims for about 1.8 s ..., 25% harder against armored targets. A stagger or a stun spoils it. ... |
| 4 | | `kw.warCry.rule` | Every few seconds it calls out, ... | Every 9-12 s it calls out, ... |
| 4 | | `kw.momentum.rule` | After a clear run it charges: ... its next hit deals double ... A slow, a stop or a knockback ends the charge. | After a clear run on Charge, it charges: ... its first hit deals double ... A slow, a stop, a knockback or another stance ends the charge. (F1-SIM: no run-up under Hold or Fall back) |
| 4 | | `kw.shatter.rule`, `kw.sunder.rule`, `card.boulder_hurler.sig.desc`, `card.flailman.sig.desc` | armour | armor |
| 4 | | `card.warhammer_sergeant.desc` (**live**, shown unchanged in drop 1) | Each hit cracks the armour | Each hit cracks the armor |
| 4 | | `card.elk_chieftain.sig.desc` | Every 12 s its horn calls a charge: nearby allies run faster ... | Every 12 s its horn rallies the troops around it: they run faster ... |
| 5 | Look-alikes | `card.tuskback.sig.desc` | After a clear run it charges: faster, ... | After a clear run it charges with its tusks down: faster, ... |
| 5 | | `card.war_chariot.sig.desc` | (the Tuskback's text, word for word) | After a clear run its horses gallop: faster, and the first hit of its scythed wheels deals double and knocks back. ... |
| 5 | | `card.destrier_knight.sig.desc` | After a clear run it charges: faster, and its lance deals double ... | After a clear run it lowers its lance and charges: faster, and its first hit deals double ... |
| 5 | | `card.hide_shield.sig.desc` | Its hide shield covers it ... Arcs pass over. | Its mammoth-hide shield covers it ... from straight shots: pebbles and bolas thud into the hide. Arcs pass over. |
| 5 | | `card.shield_bearer.sig.desc` | Its big shield covers it ... Arcs and siege bolts pass. | Its big oval shield covers it ... from straight shots: javelins and sling stones glance off. Arcs and siege bolts pass. |
| 5 | | `card.footman.sig.desc` | Its shield covers it ... Arcs pass over. | Its kite shield covers it ... from straight shots: arrows and crossbow bolts stick in the wood. Arcs pass over. |
| 5 | | `card.bonker.sig.desc` | Every third bonk staggers the target and spoils its swing. | Every third bonk lands on the head: it staggers the target and spoils its swing. |
| 5 | | `card.hoplite.sig.desc` | Every third blow is a shield bash that staggers ... | Every third blow is a bash with its round bronze shield: it staggers ... |
| 6 | Weak lines with reasons | `card.wooden_horse.weak` | The Bronze Colossus: its stomps crush the horse and the Hoplites that jump out. | Phalangites break the horse; a War Elephant then beats the two Hoplites that jump out. The Bronze Colossus crushes both. |
| 6 | | `card.siege_belfry.weak` | The Kennel Master's hounds: they keep coming at the tower and the Footmen that jump out. | Pikemen break the tower; a Greatsword Knight then beats the two Footmen that jump out. The Kennel Master's hounds keep coming at both. |
| 6 | | `card.shield_bearer.weak` | The Cretan Archer's arcs, the Scorpion's bolts (they pass shields) and the Bronze Colossus. | The Cretan Archer's arcs and the Scorpion's siege bolts: both pass its shield. |

Notes on the choices:
- **The age-true details** come from each card's own live text and roster (the Tuskback's Gore, the War Chariot's
  Scythe Charge, the Destrier's Lance; the Hide Shield's mammoth hide, the Shield Bearer's big oval shield; the
  Hoplite's Shield Bash) and from the age's own straight shooters (pebbles and bolas, javelins and sling stones,
  arrows and crossbow bolts: the cards each shield's Strong line names). The Footman's text was a third near-twin, so
  it got a detail too. The longest new card text is the War Chariot's (146 characters; the Crossbowman's 165 was
  already the longest).
- **The two-step answers** are what the matrix (sig1-4896cdb9, riders counted) says: with the riders counted the braced
  Anti-heavies lose to the carrier (Phalangite 43.0, Pikeman 41.5), but they break the carrier itself, and a Heavy
  beats the riders that jump out (War Elephant vs Hoplite 81.8, Greatsword Knight vs Footman 76.1); the named counters
  beat both (Bronze Colossus 86.2, Kennel Master 62.1). The lines name extra cards, which G2 does not judge.
- **The Shield Bearer's Bronze Colossus** stays in `signature.counters` (G2 judges it) and leaves the line (a 350-gold
  Legendary is no answer to a 50-gold Common). It was already last; the brief allowed either, and the line now names
  only what a player reaches for. The strings test lists such a counter in `UNSHOWN`.
- **"armor"**: the copy guide's templates spell the adjective "armored", so the noun is "armor". Changed in every
  drop-1 card text and keyword rule, and in the one live card text drop 1 shows unchanged (the Warhammer Sergeant's;
  a live text fix, spelling only, noted in `docs/decisions.md`). Left alone: the names Armoured Car, Armoured Train,
  Steamplate Armour, Overtime Armour and Armour Column (names), and three skin looks (flavour outside this pass).
- **"Every 9-12 s"** covers drop 1's criers (Herald 9 s, Aulos Piper 10 s, Elk Chieftain 12 s) and drop 2's Grand
  Marshal (10 s); a test computes the range from the data.
- **The Kennel Master's Pack** is true as written: one Kennel Master keeps at most two hounds, a Pack needs three
  linked beasts, two Kennel Masters keep four (a test checks the three numbers).

## Tests (`src/content/test/signatures.drop1.test.ts`)

- In step: the Crossbowman's "about 1.8 s" (the 70% windup of 2.5 s within a tenth); the stagger lines.
- New: the keyword reads "Stagger", drop 1's shoves push nothing (`knockback` 0) and no drop-1 line says "shove" or
  "push far"; the Legion's "crossbow bolts" against the Scorpion's `coverPass` "siege bolts"; the Kennel Master's Pack
  (two hounds each, a Pack of three); War Cry's period from every crier; "first hit" everywhere, no "next hit"; no
  "armour" in a drop-1 string; the look-alikes' texts distinct within each family, each with its detail; the carriers'
  two-step lines; the `UNSHOWN` counter left out of its line but kept in `counters`.
- Checks (2026-12-23 13:19-13:23 UTC through `S/bin/heavy.sh SIGC`; `S/sig-content/f1/checks.log`): both `tsc`
  projects, `eslint` on the changed files and `src/content`, and vitest on `src/content`, golden 01-18,
  `tests/integrity` (copy lint, strings, copy review, signatures, hard-coded strings, ids), the UI's card detail,
  keyword chip and tray tests, the captions and the showcase: 33 files, 959 tests, green.

## Item 8: the G2 renames on the final matrix (`sig1-2308c11b`)

F1-SIM's list has 22 failing rows on 19 cards. Each failing counter gives way to a card of the same age that scores 60
or more against the card and does not name the card itself. The choice among those goes by theme and cost.

| Card | Lost (matrix %) | Named now (matrix %) |
|---|---|---|
| Bonker | Pebbler 40.0 | Cave Bear 80.2 |
| Tuskback | Bolas Thrower 11.5 | Boulder Hurler 79.3 |
| Sabertooth | Bonker 59.0 | Tuskback 69.3 |
| Hunting Wolves | Pebbler 28.2 | none: it keeps two names (Woolly Rhino 82.3, Cave Bear 76.0); the only other winner is a Legendary (Mammoth Matriarch 87.5) |
| Woolly Rhino | Atlatl Thrower 19.0 | Cave Bear 72.7 |
| Cave Bear | Pebbler 24.8 | Mammoth Matriarch 81.1 |
| Hoplite | Javelineer 38.7 | Minotaur 71.4 |
| War Chariot | Tragic Chorus 9.1, Rhodian Slingers 20.6 | Belly Bowman 81.5; it keeps two names (the Bronze Colossus, 75.1, is a Legendary) |
| Phalangite | Rhodian Slingers 32.6 | Javelineer 66.2 |
| Amazon Rider | Hoplite 58.2 | War Chariot 69.4 |
| Legion | Tragic Chorus 12.9 | War Chariot 80.1 |
| Destrier Knight | Longbowman 22.5 | Warhammer Sergeant 80.8 |
| Pikeman | Squires 56.1 | Brigand 69.0 |
| Flailman | Longbowman 27.2 | Kennel Master 71.4 |
| Greatsword Knight | Crossbowman 26.0 | Kennel Master 71.5 |
| Yeoman Archer | Kennel Master 14.2 | Destrier Knight 80.3 |
| Warhammer Sergeant | Squires 58.4 | Kennel Master 82.0 |
| Lindworm | Pikeman 57.7, Crossbowman 39.9 | Kennel Master 71.3, Ursa Paladin 77.9 |
| Mammoth Matriarch | Spear Hunter 27.7, Boulder Hurler 44.9 | unchanged: no Stone card scores 60 against her (G3) |

The lines (`src/i18n/content.en.json`; every renamed card's Weak line names its counters, each with a reason):

| Key | After |
|---|---|
| `card.bonker.weak` | Heavies that shrug off a spoiled swing: the Tuskback, the Woolly Rhino and the Cave Bear. |
| `card.tuskback.weak` | Braced Anti-heavies such as the Spear Hunter and Boulder Hurler, and Hunting Wolves that eat the charge. |
| `card.sabertooth.weak` | The Cave Bear (its roar stuns it), and heavies such as the Woolly Rhino and Tuskback that outlast its bite. |
| `card.hunting_wolves.weak` | The Woolly Rhino (its thick wool shrugs off bites) and the Cave Bear (its roar stuns both). |
| `card.woolly_rhino.weak` | Big hits: the Boulder Hurler's smash, the Spear Hunter's triple damage and the Cave Bear's paw swat. |
| `card.cave_bear.weak` | Spear Hunter and Boulder Hurler (triple damage), and the Mammoth Matriarch, too big to stun for long. |
| `card.hoplite.weak` | Heavies that shrug off a spoiled swing: the War Chariot, the War Elephant and the Minotaur. |
| `card.war_chariot.weak` | Braced Anti-heavies: the Phalangite and the Belly Bowman deal it triple damage. |
| `card.phalangite.weak` | Light troops: the Hoplite, Shield Bearer and Javelineer. |
| `card.amazon_rider.weak` | Heavies it cannot bring down: the Minotaur, the War Elephant and the War Chariot. |
| `card.legion.weak` | The Scorpion's siege bolts (they pass shields), and melee such as the War Elephant and War Chariot. |
| `card.destrier_knight.weak` | Braced Anti-heavies such as the Pikeman and Warhammer Sergeant, and Squires that eat the charge. |
| `card.pikeman.weak` | Light troops: the Footman, Flailman and Brigand. |
| `card.flailman.weak` | Heavies such as the Destrier Knight and Greatsword Knight, and the Kennel Master's hounds. |
| `card.greatsword_knight.weak` | Pikeman and Warhammer Sergeant (triple damage), and the Kennel Master's hounds, too many to sweep. |
| `card.yeoman_archer.weak` | The Mangonel (outranges it) and the Destrier Knight's charge into the back line. |
| `card.warhammer_sergeant.weak` | Light troops: the Footman and Flailman, and the Kennel Master's hounds. |
| `card.lindworm.weak` | The Warhammer Sergeant (triple damage), the Kennel Master's hounds and the Ursa Paladin's roar. |
| `card.bolas_thrower.strong` | Slowing a Tuskback for your Spear Hunters (no charge while slowed), and raiders for a blocker to catch. |
| `card.tragic_chorus.strong` | Slowing chargers for your Phalangites (no charge while slowed), and raiders for a blocker to catch. |
| `card.longbowman.strong` | Slowing a Destrier Knight for your Pikemen (no charge while slowed), and raiders for a blocker to catch. |
| `card.pebbler.strong` | Supports at the back and the Beast Caller's pups: each rock bounces to one more. |
| `card.javelineer.strong` | Squads and spearmen in file, such as the Rhodian Slingers and Phalangite: each javelin pierces a second enemy. |
| `card.crossbowman.strong` | The Battering Ram and the supports behind the front: its heavy bolt reaches them first. |
| `card.greatsword_knight.strong` | Squires and infantry lines: each sweep hits two. |

Notes on the choices:
- **The slows** lose the fight in the matrix and in the charge scenario (F1-SIM). A slow does empty the run-up, so
  their Strong lines now teach the pairing: the slow plus the card that wins. The chargers name braced Anti-heavies
  that win (the Boulder Hurler, the Belly Bowman, the Warhammer Sergeant).
- **No Legendary named against a Common**, as with the Shield Bearer's line in items 1-7. The War Chariot and the
  Hunting Wolves keep two names. An Epic may answer a Common: the Cave Bear against the Bonker, the Minotaur against
  the Hoplite. A Legendary may answer an Epic or a Legendary: the Mammoth against the Cave Bear, the Ursa Paladin against
  the Lindworm.
- **Strong lines that named a card that beats it are rewritten:**
  - The Pebbler's "Squads and pups": the Hunting Wolves beat it 71.8. The supports and the Beast Caller give it
    63.5-100.
  - The Javelineer's "Infantry in file and squads": it now names the Rhodian Slingers (75.5) and Phalangite (66.2).
  - The Crossbowman's "Armored knights": the Greatsword Knight beats it 74.0 and the Destrier 78.6. The Battering Ram
    (92.3), the Friar and the Herald (100) fit instead.
  - The Greatsword Knight's "War Hounds" goes: the Kennel Master's hounds beat it 71.5.
- **A check over every drop-1 line** (`S/sig-content/f1/stronglines.mts`) lists each same-age card a Strong or Weak
  line names, with the matrix score. What remains under 50 or 60:
  - The pairs G2 judges by a scenario or by G6's cut, as the lead's readings say.
  - The three slows' Spear Hunters, Phalangites and Pikemen, who are partners in those lines.
  - The two-step carriers' riders.
  - The Spear Hunter's and Boulder Hurler's "Mammoth Matriarch": the class answer, kept for tuning.
  - The Herbalist's "keeping a Woolly Rhino standing": a partner.
  - The Discus Thrower's "Hoplite lines" (18.8 at equal gold). It is outside item 8 and may be true behind a front, so
    it is left for the review.
- **G2 after** (GATES' `g2Rows` on this tree): 163 rows, 1 not judged. The 18 new rows pass in the matrix (136 matrix
  passes in all). The 25 rows judged by a scenario or G6's cut are the same pairs F1-SIM judged, on the same sim. That
  makes 160 of 162 if their verdicts hold; only the Mammoth's two rows fail.

For the lead (tuning, G3):
- **The Mammoth Matriarch** beats all 19 Stone cards. Her Spear Hunter and Boulder Hurler (27.7, 44.9) stay as the
  tuning target.
- **The Kennel Master** beats 18 of 19 Medieval cards with its hounds counted. Only the Yeoman Archer beats it
  (85.8). It is now named against 12 cards, four of them new (the Flailman, the Greatsword Knight, the Warhammer
  Sergeant, the Lindworm). If tuning brings it down, those four rows move first.

Other tracks' files (minimal edits, for the merge):
- `src/content/raw/signatures/drop2.ts` (CONTENT-2): the Lindworm's drop-2 counters follow drop 1's. The drop-2 test
  keeps the showpieces' names equal to drop 1's. Its Burn may move these pairs in drop 2's own matrix, which judges
  them there.
- `tools/test/signatures.static.test.ts` (GATES): a synthetic G2 test now uses the Boulder Hurler as the Tuskback's
  second counter.
- DESIGN A18.17.7's roster lists the old names. It can take the new ones, as after job 3.

**The Armored sweep.** These lines now say "the Armored Car" and "the Armored Train": `card.coal_miners.weak` and the
Strong lines of the Steam Driller, Riveter and Harpoon Gunner. The cards' own lines already said "armor". The name
fields stay "Armoured" on this branch, for POLISH's merge. On this branch alone, one drop-2 test fails as expected:
"names each counter of a Weak line by its display name", because the Coal Miners' line says "Armored Car" while the
name field still says "Armoured Car". With POLISH's two names put in for one run, it passes (4 files, 61 tests; the
file was restored after). What still says "armour": three skin looks (Chrome Rail, Night Shift Deckhand, Tin Can) and
code comments.

Checks (21:48-21:52 UTC through `S/bin/heavy.sh SIGC`; `S/sig-content/f1/checks-item8.log`):
- Both `tsc` projects: 0.
- `eslint` on the changed files and `src/content`: 0.
- vitest on `src/content`, golden, `tests/integrity` (copy lint, strings, copy review, signatures, hard-coded strings,
  ids), the card detail, keyword chip, tray, captions and showcase, and GATES' static, drop-2, report and proxies
  tests: 38 files, 1,063 passed, 1 skipped, and the 1 expected failure above.

## For the orchestrator and the other F1 tracks

1. **Drop 2's strings** (CONTENT-2, on `origin/d2-content`, not yet in `main-ipy06f` 7e94cd0) say "shove" three times
   where the mechanic is the stagger: `card.wall_gunner.sig.desc` ("A shove or a stun spoils it."),
   `card.steam_driller.sig.desc` and `kw.focus.rule` ("... a stun or a shove resets it."). With `kw.shove.name`
   "Stagger" (shared by both drops; the Steam Tractor staggers too) they should say "stagger". A dry-run merge of the
   orchestrator's `orch-check` into this branch merges `content.en.json` cleanly; I can change the three lines once
   CONTENT-2 is in `main-ipy06f`, or CONTENT-2 can.
2. **F1-UI**: `hint.sig.aimedShot` (`tutorial.en.json`) still says "shove or stun" (its brief item 2). The showcase
   (`src/render/showcase/signature.ts`) stages a shove with `knockback ?? 20` clamped to at least 12 lu, so the Info
   preview still pushes the dummy although drop 1's shoves push 0 (UI or VIEW).
3. **F1-TUNE**: if the Destrier's ×2 becomes ×1.75 (decision 3's second lever), its text "deals double" and the test
   pin for the three chargers change with it; the run-up (120 → 160) is in no string.
4. **Item 8** (the G2 renames on the final matrix) is done; see the section above. Its cross-track edits, the
   Lindworm's drop-2 counters and GATES' static test, are listed there.

## Commits

| Commit | What |
|---|---|
| 2d16641 | The strings, the stale Flailman comment (28, not 31), the tests |
| f41990a | This report and the `docs/decisions.md` entry |
| ee554ff | Momentum's rule: the run-up builds only on Charge (F1-SIM) |
| fcc1e7a | Merge `main-ipy06f` 7b62471 (round 7, CONTENT-2's drop 2) |
| a6510fa | Drop 2's stagger and armor lines |
| 74b683e | Merge `f1-sim` 28f0ca5 (the final drop-1 matrix `sig1-2308c11b`) |
| 789eee5 | Item 8: the G2 renames, their lines and tests; the Armored sweep |
| (next) | This report's item-8 section and the `docs/decisions.md` entry |
