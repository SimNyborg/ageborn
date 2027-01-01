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
