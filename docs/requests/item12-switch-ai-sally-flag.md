# ITEM12-SWITCH-PREP → owner of `src/ai/**`: bots ask for a Hold flag that Sally Port has moved (blocks the switch-on)

**From:** ITEM12-SWITCH-PREP (2027-01-02). **To:** the owner of `src/ai`. **Status:** fixed on branch `paths-pace` (ITEM12-SWITCH-PREP round 2, 2027-01-02; report §8); traced: the flag move
of `flagSpot`, below the side's near end.

With the upgrade paths live (rehearsed in a scratch tree: `LIVE_UPGRADE_PATHS = true`, the overlay applied in
`src/content/index.ts`), `src/ai/test/fuzz.test.ts` fails: 60 random matches, 12,703 bot commands, 11 rejected, every
one `sameStance` (a stance command to Hold with the flag the side already has). The same rejections fail
`tierOrder.upper`, `tierOrder.vii-iii` and `tierOrder.x-i` (`rejected` 11, 3 and 4 against 0), `lead.test.ts` (tier 4's
bad-command share) and `signatures.matches.test.ts` (drop 1 fuzz). None of them fails with the switch off, and no test
fuzzes the overlay today, so the bug has been there unseen since the prototype.

Likely cause (read, not traced): Sally Port moves its side's near end of the Hold flag forward (the flag starts at
380; `holdMinFor` in `clampHoldP`, `src/sim/commands.ts:64`). The brain aims the flag at a spot below that end
(`src/ai/brain.ts` around lines 1196 and 1211: `lim * MILLI !== v.holdP`), the sim clamps it to the near end, and on
the next decision the bot sees a flag that differs from its aim and asks again, which the sim refuses as
`sameStance` (`commands.ts:228`). Sally Port is the only pick that changes the flag range.

Ask: compare the aim after the same clamp the sim applies (the side's own near end), so a clamped flag counts as
reached; and add the overlay to the fuzz (`fuzz.test.ts` on `withUpgradePaths(content)`) so it stays caught. The
switch-on steps (`docs/reports/cloud-item12-switch-prep.md` §3) list this as a precondition.
