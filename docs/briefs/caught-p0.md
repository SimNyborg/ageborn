# CAUGHT-P0: powers at the right moment, the prototype (item 58, change 8)

For the TOP-TIERS session, on its own branch `depth-b-recheck`, started again from `origin/main-ipy06f`. The owner said yes to this prototype on 2026-12-25 (docs/owner-queue.md, item 58, answer 2). The design is docs/design-history/item58-strategic-depth.md, section 3.3, **change 8**; read it whole. It is the one candidate from your 2b that gives a good player something faster numbers cannot buy.

**The rule in one line:** a power deals ×1.5 to a troop that was charging or aiming when the cast's telegraph started (or is at impact), and every damaging power does 10% less to all others.

**Behind a switch** (`economy.power.committed`, absent: the game as today). Live, drop 1, 2 and 3 stay byte for byte as they are without it. Build it on **drop 1's content**, which has the states (Momentum, Aimed Shot). It does not wait for drop 1 to go live; only its switch does.

**P0, go or no-go. Nothing for the eye yet.**
1. **Sim and contracts.** The pipeline step, the spoiled windup, the ids committed at the telegraph's start, `aiming` in the observation. `src/sim/sig3aRules.ts` already judges a cast the same way for drop 3's pulse ("judged at the cast"); share the code, do not write a second version. One golden of its own. No live `SIM_VERSION` bump: the field is absent on live.
2. **The scripts.** `power_read` (casts only when two or more eligible targets are committed, else holds up to its reload + 10 s), the same script with the value habit, `bait_wave` and `plain_wave`. Use what is in `tools/proxies.ts` and the skill board.
3. **The rows of the design's "Measurement and target", on fresh seeds**, smoke size first. A clear failure stops the work there.
   - `power_read` against the value habit: +5 to +12 points.
   - `bait_wave` minus `plain_wave`: +5 or more.
   - **SK13:** `power_read` deciding every 3 s within 10 points of every 0.5 s. This is the row I care about most: the rule must reward reading, not fast hands.
   - `no_power` still loses 60-80%; each held ball against tier VII −5 points or more (add the cover ball with Gunpowder as its second age in Short, which beats tier VII today at 62-66%); drop 1's formations still +2 to +8.
4. **How often does it happen?** In 200 ordinary bot matches on drop 1: how many casts could catch something, and how many committed troops does a player see in a minute, per age? If a Stone or a Gunpowder player meets one a minute or fewer, the rule is invisible there. Say so.

**Report:** a new file docs/reports/cloud-caught-p0.md: the rows, go or no-go by the design's pass rule, and what a player would see in one sentence. READY FOR REVIEW <commit>, push and stop. The AI, the HUD's gold pips and the hit-stop come after a go, as their own package. Be economical: the weekly limit resets on 5 January 21:00 UTC.
