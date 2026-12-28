# DROP2-STEP4 4c: drop 2 in play, the UI, the teaching and the strings

Package DROP2-STEP4 (`docs/briefs/drop2-step4.md`), step 4c, the UI verdict: tells, tips, captions, card detail and
the War Path teaching node. The play verdict waits for the A2.7 targeting fix and is not part of this file. Tree:
`main-ipy06f` daea4ebe, re-checked on c9cac892 (no drop-2 string, card detail or caption change in between).
Reviewer: cloud builder DROP2-STEP4, 2026-12-28.

**Verdict: passed for switch-on, with one fix before release.** No S1. One S2: the Sapper's card detail tells the
player to counter it with ranged troops while its own Weak line says melee at your gate. Four S3 nits.

## How it was checked

- `npm ci`, `npm run dev` (Vite on localhost:5173), and the owner preview build for the production checks.
  Playwright with the pre-installed Chromium. State: `?dev=1&sig=2&game=1`, the controller's `setSave` with every
  drop-2 card owned at Lv 3.
- **Sizes:** 844 x 390, 667 x 375 and 1280 x 720, as the brief asks.
- **Card detail sweep:** all 43 drop-2 cards, that is the three showpieces and every Gunpowder and Industrial card
  (Army tab, age tab, the card, Info; deck cards through the slot), at all three sizes, top and scrolled to the end. For each:
  clipped or ellipsed text, the scrolling column, a screenshot. The class rows ("Strong vs", "Weak vs") were compared
  with the card's Strong and Weak lines.
- **Captions:** the battles of `drop2-captures/README.md`, with the hint state cleared, at 844 x 390 and
  1280 x 720 in both builds, and six of them at 667 x 375. The teaching bubble was read off each frame.
- **Numbers:** every number in a drop-2 card text (`content.en.json`, the `sig.desc` lines and the rule lines) was
  compared by hand with `src/content/raw/signatures/drop2.ts`. All match: Lindworm 4% for 3 s and half healing,
  Hydra 10% per stack up to 2, Mammoth half stomp on medium, Fusilier and Carbineer 20%, Voltigeurs 60 every 5 s,
  Dragoon 3 shots and range 90, Armored Car 11 and range 150, Grand Marshal 7 s, 20%, 15% and 4 s, Steam Driller 20%
  per hit up to x2, Sapper 1.5 s warning and half strength to powers, Flare Spotter 20% mark and 100 further,
  Highlander 30%.
- Copy guide (`docs/copy-guide.md`), `docs/ui-principles-short.md` and the AI-tells pass (`ai-tells.md` Part 8) on
  every string shown.

## What works

- **Card detail layout:** no clipped or ellipsed text on any of the 43 cards at 844 x 390 or 1280 x 720. At
  667 x 375 the only hidden element is the age name next to the age icon in the header (`cd-sub__label`), and that is
  the screen's own responsive rule on every card, not drop 2. The Sapper's long text, the longest in the drop, fits
  above the fold at 844 x 390.
- **Tray names:** Steam Driller, Iron Mantlet, Flare Spotter and Trench Mortar wrap to two lines inside the tray
  card at all sizes; none is cut.
- **Captions:** Focus, Square, Tunnel (on the warning, in time to act), Firing Line, Momentum, Overrun and Cover all
  showed in play, one at a time, once per profile, and fit their bubble at all three sizes
  (`drop2-review/ui-captions-667.webp`). Spotting has no caption, by design (the arc teaches itself). In the Lindworm
  battle Cover fires before Burn and takes the slot; that is the queue working as built.
- **Wording:** the new strings follow the copy guide: short, concrete, one idea per sentence, US spelling except
  S3-3, numbers as digits, "you" for the player.

## Findings

### S2-1. Sapper: "Weak vs Ranged" contradicts the card's own Weak line

- **Where:** card detail of the Sapper (Industrial), any size. The same rows feed the tray's long-press keywords.
  Screenshot `drop2-review/ui-sapper-detail.webp`.
- **What:** the Weak line reads "A melee troop standing at your gate as it comes up, such as the Riveter or the Coal
  Miners. Train one when the ground cracks." Right under it the class row says **Weak vs Ranged**. Ranged troops are
  exactly what does not work: the Sapper is underground until it is at your gate, and the rule text says only powers
  reach it there.
- **Why it matters:** the class row is the line a player scans first (recognition over recall). Here it teaches
  the wrong counter for the one troop whose counter is a timing trick.
- **Cause:** `detailCounterClasses` in `src/ui/screens/model/cards.ts` takes today's `weakVs` classes from the
  counter table and only removes classes that the Strong line names. It never checks that a Weak class agrees with
  the signature's named counters (`signature.counters`, for the Sapper Riveter and Coal Miners, both Infantry).
- **Fix (the lead's choice of two):**
  1. Narrow: for a signature unit with named counters, keep only the Weak classes that one of the named counters
     has: `weak: base.weak.filter((c) => weakNamed.has(c) && !strongNamed.has(c))`. The Sapper then shows no Weak
     row, which is honest.
  2. Better for the player: for a signature unit with named counters, build the Weak row from the named counters'
     classes (`[...weakNamed]` minus `strongNamed`), so the Sapper shows **Weak vs Infantry**. This changes the row
     on several drop-1 and drop-2 cards (see S3-1), so `trayKeywords.test.tsx` and
     `cardDetail/test/signatures.test.tsx` need new expectations.
  Either is a UI-only change (no sim, content or save change). Option 2 is the one that agrees with the lines.

### S3-1. Fifteen more cards have a Weak class row that their Weak line does not back

- **Where:** card detail, Gunpowder and Industrial. Screenshot `drop2-review/ui-class-rows.webp` (four of them).
- **What:** by a word check of each Weak line against the class of every troop it names (the list is approximate:
  a line can name a class without naming a troop), these rows show a Weak class the line does not mention:
  Bronze Cannon (Heavy), Voltigeurs (Heavy), Coehorn Crew (Heavy), Wall Gunner (Ranged), Hussar (Heavy), Grand
  Marshal (Anti-armor, Support), Carbineer (Siege), Harpoon Gunner (Ranged), Flare Spotter (Siege), Land Dreadnought
  (Siege), Iron Mantlet (Heavy), Bomb Bowler (Heavy, Siege), Trench Mortar (Heavy, Siege), Steam Driller (Ranged),
  Clockwork Tinker (Heavy); the held-back Dispatch Rider (Siege) too. None is as wrong as the Sapper (the line does
  not deny those classes, it just names others), so it is a nit.
- **Fix:** option 2 of S2-1 fixes all of them at once. With option 1, look at the list by hand.

### S3-2. Carbineer says "they square up", the Fusilier says "they form a Square"

- **Where:** card detail of the Carbineer and the Fusilier. Screenshot `drop2-review/ui-square-wording.webp`.
- **What:** the two cards describe the same formation in two ways. "Square up" also means "get ready to fight" in
  everyday English, so it does not point at the Square at all. The caption and the Fusilier say "Square".
- **Fix:** `content.en.json`, the Carbineer's `sig.desc`: "...and against a charge they form a Square." (one term
  for one thing, copy guide).

### S3-3. Steam Tractor: "plough" is UK spelling

- **Where:** card detail of the Steam Tractor, both its desc and its sig line. Screenshot
  `drop2-review/ui-tractor.webp`.
- **What:** "its plough blade scoops sideways" and "Every third scoop of its plough staggers". The copy guide uses
  US spelling, and the same desc already says "Armored".
- **Fix:** "plow" in both strings.

### S3-4. Drop 2 adds no War Path teaching node

- **Where:** War Path. Screenshot `drop2-review/ui-warpath-tip.webp` (the Stone L2 tip, the only signature teaching
  node, from drop 1).
- **What:** `TEACHES` in `src/content/raw/warPath.ts` covers Stone to Medieval only, drop 1 adds one node
  (`wp.stone.l02` teaches the run-up), and `drop2.ts` has no `warPathLevels`. So under `sig=2` the War Path teaches
  no drop-2 rule. The drop-1 tip renders correctly under `sig=2` at all three sizes (at 667 x 375 "run-up" breaks at
  its hyphen, which is fine). The captions do teach every drop-2 rule in battle, so nothing is missing for
  switch-on; it is a gap in the planned teaching, not a bug.
- **Fix:** if PLAN-2 wants a node, the natural one is a Gunpowder level whose AI fields a charge into the player's
  line troops, with a tip like "Two line troops side by side form a Firing Line. Hold them still when a charge comes
  and they form a Square." Otherwise record in PLAN-2 that drop 2 teaches by caption only.

### Note (not a finding). The caption bubble sits over the top of the fight at 667 x 375

At 667 x 375 the bubble covers the top of the troops' heads and the damage numbers while it shows (Focus is the
clearest case: the stacked "+75" is behind it). It is the bubble's existing place for every caption, not drop 2,
and it does not hide the tell itself. Noted for the HUD owner.

## AI-tells pass

The drop-2 strings name things the way the game does elsewhere and give the reason in the same breath ("Shoot or
shell it instead", "Train one when the ground cracks"). No filler, no "unleash", no stacked adjectives, no em dashes.
Two strings fail "one term for one thing" (S3-2) and the house spelling (S3-3); both are one-word fixes.
