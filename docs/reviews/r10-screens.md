SHIP (bdd2fad47afca4656ec524f985e77aff0379191d)

# R10 SCREENS (bdd2fad4 against live R9, 57e3e64c)

Reviewer: cloud reviewer R7-SCREENS, 2027-01-02. Production builds of both at `/ageborn/`. Brief:
`docs/briefs/r10-release-reviews.md`, review 2. New faults only.

## Verdict

SHIP. The level sheet's new "how this General plays" line fits at every size and is true for every General I checked
against their settings. The three Result tips fit. Home on a first visit and Army's band look right. Nothing new
blocks. One thing to fix soon: the held-line tip cannot fire at the first place a player meets Mama Moss.

## Checked

| Screen | Sizes | Result |
|---|---|---|
| Level sheet for Pip, Kettle, Moss, Ledger, Boomsworth, the Twins, Rook and the Warden (each reached as the next level) | 568x320, 667x375, 844x390, 1280x720 | the line sits after the tier, wraps to two lines at 568 to 844 and stays inside the sheet; nothing cut (`r10-screens/level-sheet-twins-568x320.webp`). Tempest's line is unchanged from R9 |
| Result tips: gallery `result-heldLine`, `result-heldLineAdd`, `result-heavyGap` | all four | each tip fits its box; the "Open Army" button stays secondary to Next battle (`tips-home-army-568.webp`) |
| Home first visit (`home-first`), Army (`army-first`) | all four | as in R9 apart from the intended fixes |
| A real War Path loss to Mama Moss (Stone Age level 7), no siege troop, playing badly | 844x390 | see finding 1 |

**Are the lines true?** The three rewritten ones, against `src/content/generals.ts` and `src/ai/personalities.ts`:
Boomsworth opens with a turret as his third move, prefers towers and has the artillery style with siege range ("Builds
turrets early, then shells you from long range": true). The Twins switch between Ada (turret 75, hold 65) and Ivo
(aggression 75) by age, so at every evolve ("Ada holds with turrets, Ivo pushes. They swap at every evolve.": true).
The Warden is tier 10, the highest, with all eight Legendaries as signature cards at level 9 ("Fights at full AI
strength with all eight Legendaries": true). The others are R9's lines, unchanged.

## Findings

### 1. Fix soon: the held-line tip can never show where players first meet Moss

- **What:** I lost the Stone Age level 7 against Mama Moss without a siege troop, sending troops a few at a time. The
  detector saw exactly the case it is for (38 of my troops died deep, her army stayed home 76% of the match, no siege
  troop sent), but the Result showed no tip (`moss-loss-stone-844x390.webp`).
- **Why:** `HeldLineDetector.tip()` (`src/app/heldLine.ts`) needs a siege card in that age's plan, or one the player
  owns in an age of the war. Stone has no siege troop, and the Stone levels are a one-age war, so at Moss's first
  level (where most players meet her) the tip returns null every time. Later, a player who owns no siege card
  (most early players do not own the Wooden Horse) gets nothing either.
- **Fix:** when no siege card can be named, give the advice without one, since its first half is the part that wins
  ("gather at the flag until the army is bigger, then Charge", which the detector's own notes measure): a third key,
  for example "Her line holds. Gather your army at the flag, then Charge together." Add a detector test for a
  Stone-only war.

### 2. Nit: the last pennant sits on the enemy's base cap on a short War Path card

On the War Path Result at 844x390 the ledger card is short (the level panel takes room) and the last pennant on the top
rail is drawn over the enemy's base cap at the right end. Keep the pennants inside the plot (stop them short of the
right cap's width).

### 3. Nit: "Add Wooden Horse to Bronze Age"

The tip drops the articles ("Add the Wooden Horse to your Bronze Age army") the way the older heavy-gap tip does. Both
would read more naturally with them; fine to leave if it must stay short at 568x320.

## AI-tells pass (Part 8) on the new lines

The three General lines name what each one does on the lane, in the game's words (turrets, evolve, Legendaries), one
fact each; the two tip lines name the card and the action. Plain, sentence case, no em dashes or stock words. The
Warden's "full AI strength" is the only phrase that sounds like a spec; "Fights at the AI's full strength" or "The
strongest AI in the game" would read more like the game.
