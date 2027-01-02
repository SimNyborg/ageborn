**Done (PATHS-ART round 4, 2027-01-01, on the orchestrator's go):** both lines are in `src/render/battleView.ts`.

# Request (PATHS-ART): one line in battleView.syncBases for the wall courses

From PATHS-ART (item 12 P3) to the owner of `src/render/battleView.ts` (signature-polish this wave). Inert on live
content: `CouncilMarksSync.base` returns at once when the content has no turret paths (`LIVE_UPGRADE_PATHS` off).

In `syncBases(gameDt)`, inside the loop over `this.bases` after `s` is read (today `src/render/battleView.ts` about
line 4166), add:

```ts
this.councilMarks.base(b.view, b.side, s.research, b.age, gameDt, s.baseHp > 0 && !b.collapse);
```

It draws Thick Walls and Keep Walls as wall courses of the age on the base's foot (A.6 `base.walls.<1|2>`), raises a
new course when it is bought (read from state, no event) and hides them while the base collapses. A new base view
(after an evolve) gets its courses again without the rise. Until the line lands, the courses show only in the
contact sheet (`?dev=1#council/...`); PATHS-ART's battle shots called the same method from a dev loop.

**Round 3 addition:** pass the player's side to the sync, so it knows whose lines draw no plate on the lane (today it
assumes side 0, which is right wherever `mySide` is 0):

```ts
this.councilMarks = new CouncilMarksSync(o.art, this.config.content, () => this.settings.teamPreset, this.mySide);
```

(`src/render/battleView.ts` about line 715; `this.mySide` is set a few lines earlier, at about 640.)
