# WAR-PATH-WALLS: levels that stop a new player on today's map

For the GATES-3 session, on a new branch `war-path-walls` from `origin/main-ipy06f`. Read and measure first; change nothing live without a ruling.

**Why.** MERGE15's push 54 read the Gunpowder region on the live map with the new-player stand-in (40 seeds a side, both decks). The region's levels read 45-64%, except three: **L3 (Kettle, tier III) 13.8 / 15.0%, L4 (Moss, tier III) 7.5 / 6.3%, L9 (Kettle, tier IV) 5.0 / 10.0%**. L3 is a Mix level, where a card unlocks, and it comes right after a level the same player wins 63% of the time. A player who meets a wall there stops. Nobody has read the whole map this way.

**Do:**
1. **The whole map once.** `sigrows`' War Path rows for all eight regions, L1-L10 and the side nodes, both decks, 40 seeds a side, on live and on drop 1 (it goes live next). Say what the stand-in does not model for each level: modifiers, boss bases, objectives, a special start. Where a level's rule cannot be played by the stand-in, mark the row "not readable" and do not count it. Side nodes: MERGE15 is teaching the tool `--wp-ids` for them; take that change from its branch `merge15` if it is there.
2. **List the walls.** A wall is a readable level more than 30 points under the mean of the two nearest readable levels of its region that have the same or a harder role. Also list any level a new player wins more than 95% of the time after region 1.
3. **Find one cause per wall.** For Kettle III in `w2.medieval`: what does he do in the first two minutes that Ledger III does not? Take things away one at a time (his plan, his opening, his General power, his weights), 200 matches each. Kettle with the Samurai Age as first age reads 52%, so his Medieval plan is the first suspect. The same for Moss III and the other walls.
4. **Propose one change per wall**, on the level or the General's plan for that age, never on a card, and never on the AI's rules. Measure it: the level, the General's other levels, and his Skirmish at tiers III, V and VII (within 5 points). Put the proposals in a patch file, off.
5. Look at it as a player, too: play each wall once by script at 844x390 with the starter deck and look at three pictures (1:00, 2:00, the end). Does the player see why they lose, and does the Result's tip name the answer?

**Report:** docs/reports/cloud-war-path-walls.md with the map table, the walls, the causes and the proposals, ending with READY FOR REVIEW <commit>. Push to `war-path-walls` and stop. Be economical: the account has a weekly limit until 5 January 21:00 UTC; read the map at 40 seeds before you go deeper anywhere.
