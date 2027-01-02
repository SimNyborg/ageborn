# HELD-LINE-TIP: the game tells you how to break a held line

For the R6-LEFTOVERS session, on its own branch `r6-leftovers`, started again from `origin/main-ipy06f`. Small and live: two lines of text, one detector.

**Why.** Five War Path levels are fought against Moss, who holds her line behind early turrets. A new player's stand-in wins 6-58% there. The same script with one change, *gather at the flag until your army is bigger than hers and has a siege troop in it, then Charge*, wins 36-69% on four of them (docs/reports/cloud-war-path-walls.md, part 3, on `origin/d3-gates`). Nothing in the game says so.

**Do:**
1. **The level sheet** (`src/ui/screens/warPath/LevelSheet.tsx`) shows how the General plays, in the words we have (`general.<id>.signature` in `content.en.json`: "Early turrets, holds the line, pushes in Overdrive."). **Replace a line, do not add one:** "plays by the same rules as you" is the candidate to go, unless the honesty rule needs it there; then say where it can live instead. Three of the twelve signatures do not read as a hint to a player (Boomsworth's list of cards, the Twins' "two portraits, one AI General", the Warden's place in the game). Rewrite those three by docs/copy-guide.md: how they fight, in one short sentence.
2. **A loss tip for a held line.** A detector beside `TrickleDetector`: the player lost; a good share of their troops died in the enemy half under the enemy's turrets or against a line on Hold; and no siege troop was in those waves (in an age without one, its artillery: Gunpowder's Bronze Cannon). The tip names a card the player **has**, as the heavyGap tip does, for example: "{card} breaks a held line. Gather an army around it at your flag, then tap Charge." If the plan has no such card, name one they own and the age it goes into.
   - Order in `lossTip`: after the stakes causes and the heavy gap, before the wave tip, which is the vaguer form of the same advice.
   - At most one tip, as today.
3. **When it must stay quiet:** a loss to a rush, a loss at the Final Bell with the line in the middle, a player who did send a siege troop. Test each, and the case it is for.
4. **How often?** In 300 losses of the stand-in over the War Path and the Ladder: how many get this tip, how many the wave tip, how many none? It should show in at least half of the losses to Moss and in few others. Put the table in the report.
5. Pictures at 568x320, 844x390 and 1280x720: the sheet for Moss, Kettle and one with a long line, and the Result with the tip.

No new button, no new screen. Report: a section in your report, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.
