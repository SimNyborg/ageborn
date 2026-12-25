# REVIEW D1R2-UI: drop 1 in play, the UI, the teaching and the strings

Milestone R2 of `docs/signatures/PLAN.md` section 9 (REVIEW job 9), share "the UI, the teaching and the strings".
Tree: `main-ipy06f` at 9f9bc0c (detached checkout of the session). Reviewer: cloud reviewer D1R2-UI, 2026-12-25.

**Verdict: not passed.** No S1. Five S2 findings, all small (four are one or two strings or one function call; the
fifth is a missing design item the lead can build or cut). Nine S3 nits. Exit needs the five S2 closed or cut by the
lead.

## How it was checked

- `npm ci`, `npm run dev` (Vite on 127.0.0.1:5173). Playwright with the pre-installed Chromium
  (`executablePath: /opt/pw-browsers/chromium`; the repo pins another Playwright build, so the default launch fails).
- **State for every screen:** `http://127.0.0.1:5173/?dev=1&sig=1&game=1`, then through the `__agebornDev.controller`
  hook the save of `tests/e2e/helpers.ts` `pastOnboarding` (tutorial step 4, Stone L1 and L2 cleared) plus every
  drop-1 card owned at Lv 3 (deck A keeps its Lv 1 starters). Card detail: Army tab, age tab, the card, Info (deck
  cards: the slot, Info).
- **Sizes:** 844 x 390, 1280 x 720, and 844 x 390 with a 47 px safe area left and right and 21 px at the foot (CDP
  `Emulation.setSafeAreaInsetsOverride`, as `hud.spec.ts` does).
- **Card detail sweep:** all 60 drop-1 cards (the Legion is held back, `released: false`, and does not show anywhere)
  at 844 x 390 and 1280 x 720, six long-text cards on the notched phone. For each: font sizes, clipped or ellipsed
  text, the scrolling column, a screenshot.
- **Battles:** three Short War quick battles against Captain Kettle with the dev autopilot (844 x 390, 1280 x 720,
  notched 844 x 390), polling the teaching bubble every 0.4 s for 260-330 s; on the notched run a tray card was tapped
  while each caption showed.
- **Numbers:** `docs/reviews/d1r2-ui/numbers.ts` reads every number in the drop-1 card texts and the War Cry rule and
  compares it with `contentFor({ signatures: 1 })`. Output `numbers.txt`: 58 checks, 57 pass, 1 fail (S3-1). The
  Strong and Weak lines were also checked by hand against the card data, and every same-age card they name against
  `generated/counters.sig1.json` (the pairs G2 judges by scenario left aside, as the lead's readings say).
- Copy guide, ui-principles and the AI-tells pass (`ai-tells.md` Part 8, rules 1-3, 7-10) on every string shown.

## Findings

### S2-1. The Stagger caption says big troops shrug the stagger off; the sim staggers every target

- **Where:** any battle on `?dev=1&sig=1`, the first stagger swing (seen 11.8 s into each of the three runs).
  Screenshot `d1r2-ui/caption-stagger-844.jpg`.
- **What:** `hint.sig.shove` reads "Stagger: every third blow staggers the target and spoils its swing. **Big troops
  shrug it off.**" In the sim nothing shrugs it off: `impacts.ts` `stagger()` spoils the pending windup even where
  Brace or flight resists the whole push, and drop 1 pushes nobody (`knockback` 0), so size changes nothing. The
  counter web (A18.17.8) even lists Shove as an answer to the charger ("a shove spoils the charged hit").
- **Why it matters:** a first-seen caption is the one place the rule is taught. This one teaches a player not to
  stagger a Tuskback or a War Elephant, which is exactly where a spoiled swing is worth most. The Weak lines say the
  true thing ("Heavies that shrug off a spoiled swing": they outlast it).
- **Fix:** "Stagger: every third blow staggers the target and spoils its swing. Heavies outlast it." (same template;
  the `sigCaptions.test.ts` template test still passes).

### S2-2. "Cover" is taught as a stop; it is a 25% cut

- **Where:** the Cover caption in battle (seen at 150 s at 844 x 390, 89 s notched, 150 s at 1280 x 720), screenshot
  `d1r2-ui/caption-cover-844.jpg`; the card texts on the Shield Bearer and Footman card detail
  (`d1r2-ui/detail-shield-bearer-notch.jpg`).
- **What:** `hint.sig.cover`: "Cover: shields **stop** straight shots at the troops behind them." Shield Bearer:
  "javelins and sling stones **glance off**". Footman: "arrows and crossbow bolts **stick in the wood**". The data:
  `cover` `bp: 2500`, a 25% cut that `damage.ts` takes instead of (not on top of) the target's resists. The keyword
  rule behind the chip is right ("they take less from straight shots").
- **Why:** the caption and two card texts promise immunity. A player who parks shooters behind one Footman and watches
  them die to Longbowmen learns not to trust the words. F1-CONTENT's goal was words that teach the right thing.
- **Fix:** caption "Cover: troops behind a shield take less from straight shots. Arcs and melee get through." Shield
  Bearer "...from straight shots: javelins and sling stones hit it softer." Footman "...from straight shots: arrows
  and crossbow bolts lose their bite in the wood." (The Hide Shield's "thud into the hide" can stay: a thud is not a
  stop.)

### S2-3. The Discus Thrower's Strong line names the Hoplite, which beats it 81.5 to 18.5, and hides the true row

- **Where:** Army, Bronze, Discus Thrower, Info, 844 x 390. Screenshot `d1r2-ui/detail-discus-844.jpg`.
- **What:** `card.discus_thrower.strong`: "Rhodian Slingers and **Hoplite lines**: each discus skips to a second
  enemy." In `counters.sig1.json` the Discus scores 18.5 against the Hoplite. Worse, `detailCounterClasses` reads the
  name "Hoplite" in the Strong line and removes "Weak vs Infantry" from the card detail, so the one true class row is
  gone and the screen shows only "Strong vs Support". F1-CONTENT left this line "for the review"
  (`f1-content.md`, item 8).
- **Why:** a Strong line that names a card the matrix says wins is the kind F1 rewrote everywhere else (the Pebbler,
  Javelineer, Crossbowman and Greatsword Knight).
- **Fix:** "Rhodian Slingers and supports at the back: each discus skips to a second enemy." (Slingers 70.2, the three
  supports 100.) The "Weak vs Infantry" row then comes back on its own.

### S2-4. The battle tray's tip contradicts the card detail's class rows

- **Where:** a battle at 1280 x 720, hover the Tuskback in the tray (on a phone: long-press). Screenshot
  `d1r2-ui/tray-tip-tuskback-1280.jpg`, against `d1r2-ui/detail-tuskback-844.jpg`.
- **What:** the tip says "Strong vs Infantry, Support" for the Tuskback. Its card detail drops Infantry (F1-UI item 4),
  because its Weak line names the Hunting Wolves ("that eat the charge"). Same on the Hide Shield (tip "Strong vs
  Anti-heavy", Weak line names the Boulder Hurler) and the other 17 of the 19 cards F1-UI lists. F1-UI noted this as
  open.
- **Why:** two screens of one game give opposite advice about the same card, and the tip is the one seen in battle,
  on every hover on desktop.
- **Fix:** in `src/ui/hud/Tray.tsx` `CardInfo`, build the rows with `detailCounterClasses` (as the card detail does)
  instead of `counterClasses`; the Album's tip the same way. One call each, as F1-UI wrote.

### S2-5. The War Path teaching node of A18.17.9 is not built

- **Where:** War Path, Stone, level 2 "Hold the Line", the level sheet's Tip. Screenshot
  `d1r2-ui/warpath-stone-l2-tip-844.jpg`.
- **What:** A18.17.9 asks for "a War Path node per drop [that] teaches one family ('Hold, then Charge' with Momentum on
  Stone L2)". With drop 1 on, Stone L2 still shows today's tip, "The enemy rushes: Hold, then Charge.", with no word of
  the run-up. `drop1.ts` does not touch the War Path, no track's brief carried the item (UI-1, F1-UI), and no decision
  cuts it.
- **Why:** it is the one place that turns Momentum into a plan the player chooses: "Hold, then Charge" is a real tactic
  because the run-up builds only on Charge, so chargers held at the flag charge together the moment the stance
  switches (`signatures.momentum.test.ts`, "Hold, then Charge"). The captions name the rule, but only after it
  happened to them.
- **Fix (either):** (a) a drop-keyed tip, the same way card texts switch (`warPath.teach.stance.sig`, chosen when the
  live drop has Momentum): "The enemy rushes: Hold at the flag, then Charge. A Tuskback that runs in clear charges for
  double." (b) The lead cuts it for drop 1 in `docs/decisions.md` and DESIGN A18.17.9. Either closes this finding.

### S3 (nits)

1. **War Cry rule says "Every 8-12 s"; drop 1's criers are 9-12 s.** `kw.warCry.rule` was widened for drop 2's 8 s
   crier (`drop2.ts` line 160), but drop 2 is not live after the switch, so no card a player owns calls every 8 s
   (`numbers.txt`, the one fail). Fix: "Every 9-12 s" until drop 2 ships, or say "Every few seconds" and leave the
   number to the card texts, which all carry their own.
2. **Numbers break from their units.** Elk Chieftain at 844 x 390 reads "for 4 / s." across two lines
   (`d1r2-ui/detail-elk-844.jpg`). Every "N s" and "N%" in the card texts can do this. Fix: a no-break space
   between number and unit in the strings, or in `t()` for `/(\d) (s|%)\b/`.
3. **Counts as digits in shown card texts** (copy guide: a count of units is a word). New in drop 1: the Scorpion's
   "skewers up to 3 in a row" ("three"). Kept live texts drop 1 shows: Herald "the 4 nearest allies (61 for 5 s)"
   (also "61" has no unit; "a 61-point shield"), Greatsword Knight "hits 2 enemies", Lindworm "up to 4 more" while its
   own Strong line says "four behind it".
4. **Two Strong lines the matrix contradicts, known and reported:** Spear Hunter and Boulder Hurler name the Mammoth
   Matriarch (27.3 and 43.7). It is the kept class answer (G3, on the owner list); just make sure the release notes
   do not repeat it as a fact.
5. **The class-row notes are generic and wrong for the age.** "Spears and rockets pierce armor." under the Tuskback's,
   War Chariot's, Elk Chieftain's and Belly Bowman's class rows (Stone and Bronze have no rockets). They sit right under the new, specific Strong and Weak lines, which makes the contrast
   loud (AI-tells rule 1). Live text, older than drop 1; a per-age note or none.
6. **Captions do not check the camera.** `SignatureCaptions.update` (`src/tutorial/hints.ts`) fires on the event
   wherever it happens; a waiting caption can show up to 15 s later. Once (`caption-cover-844.jpg`) the Cover caption
   showed with no shield troop in view; I could not prove where the glance happened. Suggest: count an event only
   when its unit is in the view, or keep the caption waiting until one of the family is on screen.
7. **Thracian Raider "deals double" at the base is ×1.86** (41 against 22); the Torch Runner and Brigand are exactly
   ×2. `vsBaseDamage: 44` or leave it (the text says double, the eye will not tell).
8. **Album tile rows lose their line** where a name wraps: "Mammoth Matriarch" pushes its copies bar and keyword label
   a line below its row (`d1r2-ui/album-keywords-844.jpg`). A fixed two-line name box would keep the row.
9. **Pre-existing, seen in the same battles:** the adaptive hint "Heavies! Send Phalangite." uses an exclamation mark
   on a routine hint (copy guide). Not drop 1's, for the copy lint list.

## What is good

- **Every number in the drop-1 texts matches the data** (57 of 58; the 58th is S3-1): slows, stun times, timers,
  Hardened 5 and 6, plunder 3, the aim times (1.4 s; 1.75 s as "about 1.8 s"), minimum ranges, quarter damage to
  bases, the pierce count, the summons. No em dashes, no banned words, no "free", no residue in any drop-1 string.
- **The card detail fits everywhere.** On all 60 cards at 844 x 390 and 1280 x 720, and six long ones on the notched
  phone, nothing clips or ellipses; the text column scrolls inside its panel and the action bar stays put. Body 14 px,
  Strong and Weak 12 px at phone size (16 and 13 px on desktop); contrast about 10:1 for the lines and 7.5:1 for the
  red "Weak:" label.
- **The chips work as controls:** a 28 px pill with a 48 px invisible target, a clear "i", a rule popover that sits
  next to the chip and does not cover the card (`detail-tuskback-844.jpg`). The Momentum rule behind the chip is the
  complete and correct one (stance, knockback).
- **The Strong and Weak lines read like Ageborn:** specific to the card and the age ("pebbles and bolas thud into the
  hide", "a bash with its round bronze shield"), one shape for each kind of line, and they agree with the named
  counters (G2 reads 160 of 162).
- **The captions behave:** one at a time, 5 s, two balanced lines on a phone, never over the tray, the gold or the
  stance buttons; a tray tap during a caption trains the troop (gold 62 to 29 with the caption still up). The notched
  phone keeps the HUD clear of the insets.
- **The showcase stages each signature right of the card on a phone** (Cover with the mate behind the shield, the
  Tuskback's run-up and Wedge), and the card shrinks to a badge so nothing is drawn over it.
- **The Album's keyword filter** is sorted by name, its chips are 44 px tall, it filters correctly (Momentum: the
  Tuskback, War Chariot and Destrier Knight), and every owned tile carries its keyword under its class.
- **The held-back Legion is truly absent:** not in the Album, the Army or any General's shown deck.

## Not checked

Reduce motion and Lite captures of the showcase, colour-vision captures, the Aimed Shot, Hardened and Tortoise
captions in a real battle (none of the three runs met them; F1-UI's staged captures cover their text fit), a power
dragged and dropped over a caption bubble, and a real touch long-press on the tray tip.

## Evidence

`docs/reviews/d1r2-ui/`: the eleven JPEGs named above; `numbers.ts` and its output `numbers.txt`.
