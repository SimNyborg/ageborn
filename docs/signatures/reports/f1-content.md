# F1-CONTENT report: words that teach the right thing (signatures drop 1, fix round F1)

Brief: `docs/signatures/PLAN.md` section 10.3, "F1-CONTENT" (the F1 plan, 2d0da75), with sections 10 and 2; the
reviews' copy findings (`review-drop1.md` item 4, `review-drop1b.md` items 4 and 5). Worktree `S/wt-sig-content`,
branch `f1-content` from 2d0da75. Not pushed (the orchestrator's instruction for this job).

## Status (newest first)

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
4. **Item 8** (G2 renames on the final matrix) is the next part of this job: it waits for F1-TUNE's regeneration.

## Commits

| Commit | What |
|---|---|
| 2d16641 | The strings, the stale Flailman comment (28, not 31), the tests |
| (next) | This report and the `docs/decisions.md` entry |
