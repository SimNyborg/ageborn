## SHORT-PHONES push 4 (9e25810f, head 173b7bba): PASS

Reviewer: REV-SHORT-PHONES (cloud). I compared production builds of `9e25810f` against its merged main-ipy06f parent
`3c8cbc9b`. The screenshots come from the screens gallery (`#screens/<id>/<state>/fill`) in Chromium, with animations
finished or paused. The notch is Chromium's safe-area override (44 px at the sides, 21 px at the bottom), as the
builder's spec uses it.

### Summary

The live fault is fixed the right way. At 568 px Home's bottom row now fits: Battle loses its swords, the tabs share
what is left (62 px, labels whole), and the mode switcher ("RANKED · ONLINE", "DAILY · VS AI") is free of the tab bar.
The plate's controls are 44 px again. The stage keeps the arena number and the trophy count.

The new reach test catches the original fault. On the old build it fails 14 states, starting with
`button[home-modes] … covered by svg`. It takes under 40 s, and two runs in a row gave the same result. 844x390 and
1280x720 are unchanged, and 667x375 changes by 4 px in one state. Both trial merges are clean or append-only. The
findings below are small, and none blocks.

### 1. Home at 568x320, 568x260 and 568x320 with a notch

- **568x320:** the row is tabs (labels whole), the switcher and BATTLE (gold, the word, no swords). It reads as made for
  the size. The plate shows the length or difficulty chip, the "New: 3 decks" hint and the deck tabs, all 44 px. The
  stage shows "ARENA 4" and the trophy bar with its count. What goes (the arena's name, the cup, the next reward) is one
  tap away on the Trophy Road. Nothing a player needs is gone.
- **568x260:** the same row. The line under the choice and the deck hint go, the plate closes up and ends under the top
  bar's chips. It looks tight but designed.
- **568x320 with a notch:** the tabs show icons only (their names stay in the accessible labels), and the switcher and
  BATTLE are whole. The stage is squeezed: the "ARENA 4" chip and the trophy count are cut between the War Path card
  and the plate (`ENA` and `1` visible). Nothing there is a control, and no real phone is 568 px wide with a notch, so
  this is a nit. If it is ever fixed, hide the stage's chip and bar when they have no room, rather than clip them.

### 2. 667x375, 844x390 and 1280x720

I compared 17 gallery states per size, pixel by pixel. Among them: Home (mid, new, campaign unlock, Daily, Army unlock),
Mode select, Army (mid, new), Capsules, Progress, Trophy Road, the Album, Customize, Settings, VS and two Results.

- **844x390 and 1280x720:** the only differences are motion: cloud drift, the Result's amber flight, and a few pixels
  of idle animation. The unlock line measures the same box in base and head at both sizes.
- **667x375: one unannounced change.** In the campaign unlock state the line was already narrowed by the plate (181 px
  wide). The new global rule in `warPath.css` (`.wp-unlock__line` wraps, Open below the words) makes it 4 px shorter:
  `226,84,181,139` became `226,88,181,135`. It looks the same or better, but the report says "667 x 375 and up are as
  before". Mention it, or scope the rule to lines stopped by a wall.

### 3. The unlock line over its own target at 568x260

- At 568x260 the line (12,50, 296x91) rests over the top of the War Path card, over its art.
- The card's title and stars stay visible below it, and the ring still marks the card.
- The line carries the card's own Open, so the target can still be reached, for six seconds, once, and only at that
  size.
- At 568x320 the line rests above the card, clear of it.

**Acceptable.** The only cost is that the ring's top edge is hidden under the line, and nothing else on Home offers
300x90 px at that height. The reach test's exception is as narrow as the report says: only the line's own highlighted
target, and only when the line holds Open.

### 4. The reach test

- **Would it have caught the fault? Yes.** I ran head's `short-phones.spec.ts -g "smallest phone"` against the old
  build (`3c8cbc9b`): 14 failed, 30 passed, 16 skipped.
  - Every Home state failed at 568x320, 568x260 and with the notch.
  - The first line reads `button[home-modes] "Mode: Ranked · Online…": covered by svg` (a tab icon).
  - The collection failed too (the stuck headers).
- **Quick and steady:** on the head, two runs in a row each gave 44 passed and 16 skipped (the notch outside Home, by
  design). They took 38.7 s and 38.6 s of test time on 3 workers.
- **One limit, worth knowing:** the test asks for 44 px only on Home. Army's band slots at 568x320 are 30x40 px, and
  their labels ("Troop", the Fort's "400", the reload times) are cut. It is the same on the old build, so this push did
  not cause it. It was not asked, but a player does tap those slots. A note for a later package, with 568x320 added to
  Army's 44 px check.

### 5. Trial merges

- **`origin/battle-frame` (c597df2d):** no conflict.
- **`origin/match-story-card` (28ef1825):** one conflict, at the end of `src/ui/screens/result/result.css`. Both sides
  append a `@container ui-root (max-height: 339px)` block: this push's scrolling left column, and the story card's
  hidden recap heading.
  - Keep both, as separate blocks. I did that in a scratch tree with both branches merged on top of `9e25810f`.
  - The merged build passes all of `short-phones.spec.ts` (68 passed, 16 skipped).
  - The Result at 568x320 and 568x260 looks the same as on the head.

### Gates

I did not run typecheck, lint, vitest or the whole e2e suite again; the builder reports them clean (478 passed).
Beyond those, I ran the reach test on the old build, twice on the head and once on the merged tree. **WebKit was not
run** (Chromium only in this container).

My worktrees, builds and servers are removed. Nothing was committed on `short-phones`.
