## PATHS-ART round 4 (fa0e82ac): FIX

Reviewed only what changed since 8ed98654: the round 4 commit fa0e82ac on top of the main-ipy06f merge 64547135 (head 5afade5e adds the READY line). The tray pips with the new frame, the two battleView lines and the 3 lu plate gap all pass. The one-time enemy hint behaves well but says "this line" from a place where no line is meant, so it does not do its job. That is one string to change, and it is why this is FIX.

I took my own captures from a dev server on the branch. The battle was Quick Battle on `?dev=1&sig=1&paths=1&frame=2` at 844x390, 667x375 and 1280x720 (DPR 2), with 28 troops and three ranked lines a side, in a fresh browser profile (hint not yet seen). For switch-off I compared production builds of 64547135 and fa0e82ac. Nothing was patched.

### Findings, most severe first

**1. The hint's words point at nothing (blocks, one string).** The hint shows as a chip under the top bar, centred, above the whole lane. It reads "Enemy upgrade: this line is rank III". With three enemy lines on the field at III, II and I, "this line" has no referent: the chip is not next to any troop, and it does not mention the orange pips it exists to explain. I proposed this wording in round 3 for a hint placed at the plate; in the top-bar position it no longer works. The rank is also the highest over all enemy lines (`foeLaneRank`), so the player cannot match it to a plate anyway.

![844x390, frame 2: the hint under the top bar, four seconds after the signature hint cleared](paths-art/r4-hint-844.webp)

*Fix:* name the pips and the line, not "this". For example `paths.hud.enemyRank`: "Orange pips: enemy upgrades. Their {cls} is rank {rank}." Here `cls` is the class name of the enemy line that holds the highest rank, the same class name `paths.hud.cardRank` uses. Return the line from `foeLaneRank` as `{ rank, cls }` and keep the test with the real class. It still follows `docs/copy-guide.md`: the keyword leads with a colon, it is sentence case, and it has no exclamation mark or em dash.

**2. The hint's quiet check does not know the opponent's emote and quote bubbles (does not block).** `screenBusy()` waits for moments, the research card, the power and Fort hints and the tutorial bubble, which also carries the signature hints. In my run it waited correctly: it came up only once the "Momentum" bubble had gone, stayed about 4.5 s and faded by itself. But it does not check the found player's emotes and quick-chat lines. I did not see one collide in my runs, and I have not checked where those bubbles sit. *Fix:* add the emote and quote bubble's selector to `screenBusy()` if it shows in the top third of the screen. If it does not, note that in the comment.

### Passed

- **Tray pips with the new frame.** At 667x375 the row sits under the price pill on the hair line, above the eyes of Bonker, Pebbler and Tuskback. It is clear of the cost, the class badge and the name. At 844x390 and 1280x720 the column sits under the class badge, beside the face. It reads at all three sizes; at 667 the empty sockets are small but visible. `councilPips.spec` has the `frame=2` cases (20/20 in the builder's run; I did not rerun e2e, as asked).

![Tray with the new frame, 667x375, 844x390, 1280x720](paths-art/r4-tray-frame2.webp)

- **battleView.** Exactly the two requested lines: `this.mySide` into the sync and `councilMarks.base(...)` in `syncBases`. Both return at once on live content.
- **The plate gap.** 17 lu left of the bar. The I plate no longer touches the Heavy leader's chevron tag.
- **The hint's behaviour.** It fires once per player and is stored in `ageborn.hud.enemyRankHint` like `fortHint`, so a new device shows it again, as the Fort hint does. It waits for a quiet screen, clears by itself and never shows in read-only or hint-free matches (tests in `cardPips.test.tsx`). On live content the first card has no `turretPaths`, so it renders nothing.
- **Switch off.** In a live production Quick Battle, 64547135 and fa0e82ac both give 11 draw calls a frame and the same frame time. The screenshots differ in 0.05 % of pixels (clock and clouds). The live chunks grow by `index.js` +1,595 B (the report says about 1 KB), `index.css` +872 B and `i18n` +52 B. `provider` is unchanged.
- **Gates.** `npm run typecheck` (both configs) and `npm run lint` exit 0. `vitest src/ui/hud src/render src/visuals tests/integrity`: 187 files, 5,945 passed, 1 skipped. `npm run build` exit 0 on both commits.
- **AI-tells pass** (`ai-tells.md` Part 8). No new art. The one new string is finding 1: as written it would fit any game with ranks and says less than it should. The rest of the change has a reason that belongs to Ageborn.

### Verdict

FIX, for finding 1 only: one string and the class name passed into it. Finding 2 can ride along.
