# REVIEW D1R2-PLAY: drop 1 in play, the bots, a new player and the first War Path levels

Milestone R2 of `docs/signatures/PLAN.md` section 9 (REVIEW job 9), share "how the bots use the drop-1 mechanics, a
new player's first matches and the first War Path levels". Tree: `main-ipy06f` at def64b67 (the Legion held back,
`released: false`). Reviewer: cloud reviewer D1R2-PLAY, 2026-12-25. The sibling reports are `d1r2-art.md` and
`d1r2-ui.md`. Nothing they found is repeated here, apart from one cross-reference at the end of the findings.

**Verdict: not passed.** No S1. Two S2 findings, both War Path levels a new player meets in their first hours that
got more than 10 points harder with drop 1, measured with the deck a new player really has. R4 says such a level is
retuned or reported. Neither was retuned, one was never measured, and the other was reported at half its size. Six S3 findings. The exit "no S1 or S2 open" needs S2-1 and S2-2 closed
by a retune or reported to the owner.

## How it was checked

- `npm ci`, `npm run dev` (Vite on 127.0.0.1:5173, base `/ageborn/`). Playwright with the pre-installed Chromium at
  `/opt/pw-browsers/chromium`. All browser runs used `?dev=1&sig=1`.
- **A new player in the browser.** A fresh profile at 844 x 390 played onboarding, training match 1 against Grogg,
  match 2 against Pip, the capsules, the forced upgrade and the hub. A naive tapper played: it tapped the next ready
  tray card, Evolved when it could, pressed Hold when a bubble asked and Charge about eight steps later, and fast
  forwarded 40 ticks per step through `__agebornDev.fastForward`. Every bubble was logged with its tick and captured.
  The same run on drop 0 (no `sig=1`) is the comparison.
- **War Path in the browser.** Stars were injected up to the target level, then the level was played through
  `home-campaign` and `wp-play` with `session.onTick` hooked to log the drop-1 events (charges, formations, raids,
  glances, shoves). Levels played: Stone L3 and Medieval L1-L2 at 844, Bronze L5 and Stone L4 at 844, Stone L4 at
  1280. An early 1280 run had a tapper bug (it never left Hold). Its results are not used, but its captions are
  valid.
- **Headless, the War Path rows.** `tools/signatures/rows.ts` as shipped (`--signatures 1 --short-seeds 10
  --level-seeds 20 --mirror 0 --wp-regions stone,bronze,medieval --wp-levels 5 --wp-seeds 200`): 13,340 matches, none
  crashed. A scratch harness then rebuilt the same rows (it reproduces sigrows exactly on all 15 levels). It added
  arms that rows.ts lacks:
  - the real starter deck (`starterLoadout`, `src/meta/warplan.ts:30`) next to GATES' stand-in (`newPlayerPlan`,
    `tools/signatures/rows.ts:92`);
  - drop 1 with the signatures stripped (`sigoff`), and drop 1 with the General's `sigStyle` cleared (`nostyle`);
  - every `tools/signatures/variants.ts` variant that touches the levels (`revert.<card>`, `cover.off`, `links.off`),
    each paired with drop 1 on the same seeds and sides.
  - Seeds 1-200 (the GATES stand-in) or 1-100 (the starter deck), both sides each.
- **Headless, the bots.** The scratch harness ran each General as the bot against a G5 proxy: the seven Generals at
  tiers II, IV and VII, the `balanced`, `mono_momentum`, `cover_ball`, `raider_rush`, `mono_ranged`,
  `longrange_turtle` and `turret_turtle` proxies, Short War, on drop 1, live and `sigoff`. It logged per side the
  trains, Charge stances, charge swings and charges into braced targets, shoves and spoiled swings, formations,
  glances, `raidPast`, Plunder, Hold time and base damage by raider. It flagged odd moments: a bot raider trained into
  two or more enemy melee troops, a charge into a braced target, a Hold longer than 30 s, the base hit while holding.
  Tier IV against `balanced` ran 40 seeds per General (paired drop against live), the Ledger variants 40 seeds each,
  Kettle against the shooter proxies 20 seeds per tier.
- Every confidence interval below is the 95% interval of the paired difference on the same seeds and sides.
- The AI-tells pass (`docs/research/ai-tells.md` Part 8) on what the bots do and what the flow shows.

## Findings

### S2-1. Bronze L5 (Ledger) is 10-16 points harder, and no gate measures it

- **Where:** `src/content/raw/warPath.ts:80-91`, Bronze region, level 5: Ledger, region tier II, bot level 2. It is
  the first Ledger level on the War Path. Browser: a loss at 844, capture `d1r2-play/03-bronze-l5-ledger-elephant-hardened-844.jpg`
  (the Hardened caption at t2926, the War Elephant spawned at t2617).
- **What:** the player's win rate drops from 86.5% live to 70.9% on drop 1 with GATES' stand-in (−15.6, CI −20.9 to
  −10.3, 400 matches per arm). With the real starter deck it is 82.8% to 72.2% (−10.5 ±8.1). GATES' War Path rows
  stop at level 3 (`tools/signatures/rows.ts:60`, `wpLevels: 3`), so this level was never measured, and the owner's
  list in PLAN 10.8 does not name it.
- **Cause:** the War Elephant's drop row (`src/content/raw/signatures/drop1.ts:179-181`: HP 720, damage 41, Hardened
  perHit 6). `revert.war_elephant` closes the whole gap: +16.2 ±6.1 with the stand-in, +14.8 ±7.8 with the starter
  deck. Every other variant is within ±4. Ledger trains 3.6 War Elephants per match on drop 1 against 1.0 live (1.05
  with the revert). Clearing his `sigStyle` changes nothing (same result on every seed), so the counter matrix
  picks the Elephant, not his Hardened style. The Elephant deals 25% of the bot's base damage on drop 1. Live, it
  is not in the top four.
- **Why it matters:** the starter deck is a Hoplite-heavy deck. Its Hoplites lose almost a third of every hit to
  Hardened (−6 on a 19-damage swing). Its answer is the Anti-heavy Rare (the Phalangite), which the starter deck
  fielded about once a match in these runs. The player meets the Hardened caption in the same match.
- **Fix:** do one of these, then re-run the row:
  - Retune through the level's own numbers. Note that the War Path has no per-level tier: offsets come from the
    shared A18.7.2 sawtooth (`warPath.ts:20-31`, level 5 is the `lieutenant` at +1), so a level-only retune needs a
    small per-level override in the data, or another General in that slot of the region's `generals` list. Not
    measured here.
  - War Elephant perHit 6 → 5, or HP 720 → 690, with the G1 row re-checked.
  - Report it to the owner as "Ledger's first Bronze level, about 15 points harder".

  In every case, raise `wpLevels` to 5 in the GATES War Path rows so the first two Generals of each region are
  measured, not only levels 1-3.

### S2-2. With the deck a new player really has, Bronze L3 is 17 points harder and Medieval L1 is 10 points harder

- **Where:** Bronze L3 (Moss, `warPath.ts:84`), Medieval L1 (Kettle, `warPath.ts:97`).
- **What:** GATES' stand-in (`newPlayerPlan`) is the baseline loadout plus a Rare support and the age's raider. The
  first War Plan a player owns is `starterLoadout`: three starter Commons and the Anti-heavy Rare, no support, no
  raider. The two give different answers:

  | Level | Stand-in drop − live | Starter deck drop / live | Starter drop − live |
  |---|---|---|---|
  | Bronze L3 (Moss) | −7.8 | 37.5 / 54.8 | **−17.2 ±8.7** |
  | Medieval L1 (Kettle) | −2.4 ("ships") | 48.0 / 58.5 | **−10.5 ±8.5** |
  | Bronze L5 (Ledger) | −15.6 | 72.2 / 82.8 | −10.5 ±8.1 (S2-1) |
  | Medieval L2 (Ledger) | −12.5 | 78.8 / 86.0 | −7.2 (S3-3) |
  | Medieval L3 (Moss) | −2.1 | 42.5 / 50.5 | −8.0 ±9.5 |
  | Stone L4 (Kettle) | +11.4 | 71.8 / 55.0 | +16.8 ±8.7 (S3-4) |

  The owner was told Moss's Bronze level is "about 8 harder" and Medieval L1 was not named. For a new player
  Bronze L3 is the biggest drop in the first three regions: the player wins only 37.5% of the time.
- **Cause, Bronze L3:** the Hoplite's drop row (`drop1.ts:152`: HP 190, shove, damage 19, against live 186 HP, 23
  damage and a first hit for double). `revert.hoplite` gives +13.0 ±9.2. `cover.off` +1.5, `links.off` +3.8,
  `revert.bonker` −3.8 and the others give 0. The starter deck trains about 49 Hoplites a match in Bronze (87% of its
  trains), so the Hoplite is the deck. Against Moss's slingers and Shield Bearers, the live Hoplite's double first
  hit was worth more than the drop's stagger. This also qualifies PLAN 10.8 "For the owner" item 3: "the starter shovers
  (Bonker, Hoplite) stay a little stronger than today's" holds in the mirror, but not in the level a new player meets
  first.
- **Cause, Medieval L1:** not fully traced. `revert.footman` gives +5.0 ±5.3, `links.off` +3.0, `cover.off` −5.2. Kettle's
  Destrier Knight goes from 21% to 25% of the bot's base damage, so `revert.destrier_knight` is the next variant to
  run.
- **Fix:**
  - Measure the War Path rows with `starterLoadout` as well as `newPlayerPlan` (rows.ts already builds plans per
    side, so this is one more plan), over levels 1-5.
  - Bronze L3: retune through the level's own numbers (the same per-level override as S2-1), or measure a Hoplite
    candidate that keeps part of the old double first hit next to the shove, with the G1 row re-checked. Neither
    was measured here.
  - Medieval L1: run `revert.destrier_knight`, then retune the level or report it.
  - Whatever is chosen, the owner's list in 10.8 should carry the starter-deck numbers, since that is the deck a new
    player has.

### S3-1. Ledger at tier IV wins 82% against the new-player stand-in, against 28% live

- **Where:** Short War, tier IV, Ledger as the bot against `balanced` with `newPlayerPlan`, seeds 1-20, both sides.
- **What:** the bot wins 82.5% on drop 1 against 27.5% live (+55 ±20). On drop 1 the seven Generals land between 70%
  and 90% against this stand-in (live 28-100%), so drop 1 mostly lifts Ledger from far last into the pack. The mean
  bot win across the seven is 78.9% on drop 1 against 69.3% live.
- **Cause:** spread over many rows, not one lever and not his style. `NOSTYLE=ledger` gives the same result on every
  seed, and `sigoff` (6 seeds) also gives 83%. Paired against drop 1:
  - `revert.war_elephant` −15.0 ±18.0, `revert.hoplite` −15.0 ±18.0, `revert.bonker` −15.0 ±20.5;
  - `revert.footman` −7.5, `revert.woolly_rhino`, `destrier_knight` and `war_chariot` −5.0 each;
  - `revert.kennel_master` 0.0, `links.off` +7.5.

  On drop 1 Ledger trains the Greatsword Knight in 15% of his trains (live: under 4%) and the Kennel Master in 13%
  (live 26%).
- **Fix:** none needed for Ledger as a General. Report the +9.6-point mean to GATES as a ladder row, since no row
  measures a new player against the tier IV bots.

### S3-2. Kettle, the raid General, never trains a raider into an army of shooters

- **Where:** Kettle at tiers IV and VII against `mono_ranged` (Javelineers, Pebblers, Longbowmen; every one ranked
  for the raider rule, range 200-230), 20 seeds per tier, Short War. Also against `longrange_turtle` and
  `turret_turtle`.
- **What:** in 40 matches against `mono_ranged`, Kettle trains no Torch Runner, Thracian Raider or Brigand at all.
  He still wins all 40. A tick count on seeds 1-6 shows `raidOpen` holding for 350-1,400 ticks per match (18-70 s).
  In those windows he trains Hunting Wolves (2-4 per match), Footmen (up to 13 on t7 seed 4) and a Pebbler, never a
  raider. Against the two turtle proxies, raiders are 4-13% of his trains, and `raidPast` is 0-0.5 per match. Across
  the first bots batch (tiers II/IV/VII, all proxies) it is 0-0.5. Wedges are formed 0-0.1 times per match.
- **Cause (likely, not traced):** the counter score of the wolves and Footmen beats a raider even with `RAID_OPEN_BONUS` (3,000) and his
  raider style (1,500) (`src/ai/brain.ts:1617-1627`). His choices are effective, since he wins every match, but
  his drop-1 identity (A18.17.11) never shows in Short War. In the War Path his Torch Runner does raid (browser Stone L4,
  `raidPast` at t1154 and the Raider caption at t1265, capture `d1r2-play/05-stone-l4-kettle-raider-caption-1280.jpg`).
- **AI tell:** a General whose signature move never shows reads as a skin on a shared brain (Part 8, "would fit ten
  games unchanged").
- **Fix:** trace one `mono_ranged` seed with the train scores. If the wolves win by the matrix, raise Kettle's raider
  style to about 3,000 while the raid is open. The F1-AI one-in-three cap already stops the raider spam review 9 saw.
  Re-check `raider_rush` and the new-player raid report afterwards.

### S3-3. The lead's reading of Ledger's Medieval L2 names the wrong card

- **Where:** PLAN 10.8, "For the owner" item 4: "Ledger's level comes mostly from the Kennel Master's hounds (+6.5)
  ... its fix in the first pass should ease that level too."
- **What:** paired variants on Medieval L2 (150 seeds, GATES' stand-in, drop 76.5% / live 88.5%):

  | Variant | Player win Δ |
  |---|---|
  | `revert.footman` | +7.8 ±5.5 |
  | `links.off` | +5.3 ±5.4 |
  | `revert.brigand` (the player's own raider) | +4.7 ±6.1 |
  | `revert.war_elephant` | +4.0 ±3.0 |
  | `revert.kennel_master` | +3.2 ±3.8 |
  | `revert.hoplite` | +2.7 |

  The Kennel Master is fifth. A Kennel Master fix alone moves this level about 3 points. With the starter deck the
  level is −7.2, under the R4 line.
- **Fix:** correct item 4 before it reaches the owner. "Spread over several cards; the Footman's Cover and the
  formations weigh most" is accurate. Do not count on the Kennel Master pass to ease it.

### S3-4. Stone L4 (Kettle's first level) got 11-17 points easier, from the wolves' nerf

- **What:** player win 46.6% live to 58.0% on drop 1 (stand-in, +11.4), or 55.0% to 71.8% (starter deck, +16.8 ±8.7).
  Stone L5 moves +5.3 / +10.0. `revert.hunting_wolves` gives −8.0, so the F1e wolf nerf is most of it. `links.off`
  gives +5.5 (Kettle's Pack helps him), `revert.bonker` −4.0.
- **Why S3:** easier is the safe direction for a new player, and the level stays harder than Stone L1-L3.
  But R4 asks for every move over 10 points to be reported.
- **Fix:** report it in the owner's list as "Kettle's first Stone level is easier".

### S3-5. Pip cannot answer a player who only charges

- **Where:** tier IV Short War against `mono_momentum`, 40 seeds.
- **What:** Pip wins 22%. The other six Generals win 90-100%. Pip's War Plans hold no braced Anti-heavy in any age,
  so the matrix has nothing to pick. Across the Generals, braced or slowing cards make up 48% of trains against
  chargers at tiers IV and VII (10% at tier II), the same with `sigoff`, so the answer comes from the matrix and the
  plans. (The `mono_momentum` plan falls back to the baseline on live content, so there is no drop against live row
  here.)
- **Why S3:** Pip is an early General and the A18.17.7 counter web says "mono-Momentum loses to braced Anti-heavy".
  A player who finds Charge spam against Pip learns the wrong lesson.
- **Fix:** give Pip's Bronze and Medieval plans their age's braced Anti-heavy (Phalangite, Pikeman) in one slot.

### S3-6. The Result after a loss never names a drop-1 cause

- **Where:** `src/app/trickle.ts:73-95` (`lossTipKey`, `lossTip`). Capture
  `d1r2-play/04-bronze-l5-defeat-no-reason-844.jpg` (Bronze L5, a loss to War Elephants).
- **What:** the loss tips cover the heavy gap and the trickle only. When raids dealt most of the base damage, when a
  Hardened troop decided the match (S2-1), or when shots glanced off Cover all match (104 glances in the Medieval
  L2 browser loss), the Result shows the stats and nothing else. This is the moment a new player cannot
  tell why they lost.
- **Fix:** three loss tips keyed on facts the match already has:
  - raider base damage at least 30% of the total: "Raiders ran past your shooters. A melee troop stops them."
  - an enemy Hardened troop alive at the end with many small hits absorbed: "Small hits barely hurt armour. Use
    Shatter or big hitters."
  - the player's shots glancing at least 40 times: "Their shields stopped your arrows. Arcs and melee get round
    them."

  Copy to be checked against `docs/copy-guide.md`.

### Cross-reference (not counted): the captions' timing

UI S3-6 ("captions do not check the camera") holds in play, and it is worse for a carried caption.
`SignatureCaptions` shows a carried caption once its family is anywhere on the lane (`src/tutorial/hints.ts:446`
and `:525-528`). At the start of match 2 (Pip), the Stagger caption carried from match 1 showed at t101 with the
player's army at 0/60 and no shover on screen (`d1r2-play/01-stagger-carried-empty-lane-844.jpg`). The Hardened
caption at t3159 showed with no Hardened troop in view (`02-hardened-caption-no-subject-844.jpg`). The fix in UI S3-6
(check the camera) covers both. A carried caption should also wait for its family on the player's half of the screen.

## What the bots do well

- **Nothing reads as cheating.** In the browser runs and the logs, I saw no bot move that a player could not
  make. I did not audit gold and population per action.
- **Charges into braced spears are rare:** 0-0.43 per match across all Generals, tiers and proxies, the same with
  `sigoff`. One example: Moss t4 against `cover_ball`, seed 1, bot side 1, t9227, into a braced Pikeman.
- **The raid gate holds.** Against the `raider_rush` proxy the player's raiders run past 62-85 times a match and deal
  about 90% of its base damage, yet the bot wins 67/83/93% at tiers II/IV/VII. The rush wins about 7% against tier
  VII, inside the 25% gate.
- **Chargers get answered from tier IV:** 48% of trains are braced or slowing against `mono_momentum`. Against
  `cover_ball`, Cover answers rise from 9% (t2) to 16% (t7).
- **Raiders into melee** happen (465 bot raiders spawned with two or more enemy melee troops on the lane across the
  first batch, for example Kettle t2 balanced seed 1, bot side 1, t2787, a Thracian Raider into three melee troops).
  But `sigoff` gives 470, so this is the base AI's habit and not a drop-1 regression.
- **Long holds** only appear at tier VII (55-89 s per match) and for Moss (67-133 s), which fits her style.

## What is good for a new player

- **Onboarding is winnable on drop 1.** Training match 1 won at about 1,760 ticks (drop 0: 1,560), match 2 won with
  2 stars at about 2,400 ticks (drop 0: 1,858). Capsules, the forced upgrade and the hub worked with no console
  errors.
- **The first War Path levels play fine.** Stone L1-L3 and Bronze L1 stay at 96-100% for the stand-in. Browser Stone
  L3 and Medieval L1 were wins, with the Momentum caption at t3655 over a real charge
  (`d1r2-play/06-stone-l3-momentum-caption-844.jpg`) and the Cover caption at t602.
- **The captions are readable at 844 x 390.**
- **The raid report is inside its band:** raids above 30% of the loser's base damage in 0.6-1.1% of Short Wars at
  tiers II-IV, 3.0% of Stone levels and 3.8% of Bronze levels.

## The AI-tells pass (Part 8, on what the bots and the flow show)

| Check | Result |
|---|---|
| Does each General play like itself? | Partly. At War Path tiers the drop-1 AI rules and the styles change nothing measurable (`sigoff` and `nostyle` give the same result as drop 1 on every seed), so identity comes from the War Plans alone. Kettle's raids never show in Short War (S3-2). |
| Repetition a player would notice | Ledger's 3-4 War Elephants in one Bronze match (S2-1). Kettle's wolf packs every match against shooters. |
| Teaching text against what is on screen | Two captions with no subject in view (cross-reference). |
| A loss with no reason | Yes (S3-6). |
| The simulated online player | Its emotes and quick chat do not react to drop-1 moments (`src/app/live/moments.ts` has none). Nothing it says is wrong or generic for drop 1, so this is not a tell. |
| Names, strings and labels the bots show | Nothing new in drop 1. |

## Not checked

- War Path levels 6-10 and the Hard-marked levels; levels beyond Medieval.
- Level modifiers and boss bases (rows.ts leaves them out too, and so did my harness).
- The ladder above tier VII, Full War and Conquest with drop 1.
- The Legion (held back).
- The online preview's persona beyond reading `moments.ts`.
- Audio.
- The War Path in the browser at 1280 beyond Stone L4. The 1280 Stone L4 loss came from the tapper bug and is not
  counted.

## Evidence

- Captures in `docs/reviews/d1r2-play/` (844 x 390 unless named 1280, JPEG):
  - `01-stagger-carried-empty-lane-844.jpg`: match 2, t101.
  - `02-hardened-caption-no-subject-844.jpg`: match 2, t3159.
  - `03-bronze-l5-ledger-elephant-hardened-844.jpg`: Bronze L5, t2926.
  - `04-bronze-l5-defeat-no-reason-844.jpg`: Bronze L5, the Result.
  - `05-stone-l4-kettle-raider-caption-1280.jpg`: Stone L4, t1265.
  - `06-stone-l3-momentum-caption-844.jpg`: Stone L3, t3655.
- The scratch harness (War Path rows with variants and plans, the bot logger) is not committed, as the brief asks.
  It reproduces `tools/signatures/rows.ts` exactly on the 15 levels. Every number above can be re-run with rows.ts
  plus a `starterLoadout` plan and `contentVariant()` from `tools/signatures/variants.ts`.

## For the owner (kort, på dansk)

Drop 1 er spilbart for en ny spiller. Begge træningskampe blev vundet, og de første Stone-baner er lige så lette som
før. Jeg har ikke set botterne snyde eller gøre noget dumt, der skyldes drop 1.

To baner er blevet for svære. Ledgers første Bronze-bane (bane 5) er 10-16 point sværere på grund af
krigselefanten, og den har du ikke hørt om. Mama Moss' Bronze-bane 3 er 17 point sværere for en spiller med
startdækket, ikke 8 som du fik at vide, fordi den nye Hoplite er svagere mod hendes skytter. Begge kan rettes uden at røre reglerne, enten ved at gøre banens
bot lidt svagere eller ved at justere ét kort. Medieval bane 1 er også 10 point sværere med startdækket.

Mindre ting: Kettle bruger næsten aldrig sine raidere. Pip har intet svar på en spiller, der kun angriber med
stormløb. Når man taber, får man ikke at vide, om det var raidere, rustning eller skjolde, der afgjorde kampen.
