# Queue item 35: the founder reward (design pass)

Date: 2026-12-25. Designer pass for owner queue item 35 by cloud builder FOUNDER-35. Nothing here is built yet; phase
2 builds it behind a switch after the owner's review ("GO phase 2" in `docs/feedback/founder35.md`).

Inputs: `CLAUDE.md`; `docs/owner-queue.md` item 35 and the decisions of 2026-12-24/25; DESIGN A5.8 (skins and other
cosmetics), A6.1-A6.3 (profile, currencies, the Sundial and the clock rule), A6.6 and A6.9 (Amber and pacing), A8
(onboarding), A15.1 (red lines and the five tests), A15.13 (the screen and counter budget), B8 (save system);
`docs/design-history/item9-item1-ranks-and-rating.md` (6.3 frames, 6.10 art, addendum A: the switch pattern and the
"Special" frame row reserved for this item); `docs/design-history/item41-leaderboard-for-release.md` (identity and the
release); `docs/copy-guide.md`; `docs/research/ai-tells.md` Part 8; the code in `src/content/{cosmetics,skins,release}.ts`,
`src/contracts/save.ts`, `src/save/migrations/{index,v17,v18}.ts`, `src/save/store.localStorage.ts` (`reset`),
`src/app/uiServices.ts` (`resetSave`, `importCode`), `src/meta/{newSave,ranks}.ts`,
`src/ui/components/avatar/ProfileArt.tsx`.

---

## 0. Summary

- **What "launch" means.** The game is already public on GitHub Pages, but nobody has been invited yet. The launch is
  the **public release**: the day the owner announces the game (with the Daily leaderboard of item 41, if it is ready
  then). The founder switch goes on in that build.
- **The window and who is a Founder.** The launch build carries one fixed date, the **close date** (recommended: 30
  days after the launch day). Every save **started on or before the close date** is a Founder, and that includes every
  save that exists today, because the people playing now are the earliest players of all. A later **closing build**
  stops new grants for good, whatever the device clock says. Status is decided on the device, from the save and the
  build; no server is needed.
- **Earned in play.** A Founder gets a **Founders' Wall** with three hands to fill, one per **win that counts** (the War
  Chest's wins): 1 win, 3 wins, 7 wins. No deadline, no timer, nothing expires.
- **What they get.** Hand 1: the **Cave Wall banner** and the **Founder** title, plus 500 Amber. Hand 2: the
  **Cornerstone Frame**, plus 1,000 Amber. Hand 3: **one Rare skin of your choice** from the Wardrobe pool, plus 1,000
  Amber. In all 2,500 Amber, about two thirds of one day's income for an engaged player (A6.9: about 3,600 a day). The
  banner, the frame and the title are for Founders only and never come back; the skin is an ordinary Rare skin and the
  copy says so.
- **The look.** The idea comes from the Stone Age, where every war in Ageborn starts: the oldest "I was here" marks
  people made are hands stencilled in ochre on cave walls. The banner is a strip of cave wall with ochre hand stencils;
  the frame is a ring of dressed stone with a keystone that carries one ochre hand. Vectors in the house style, drawn
  in the same frame and banner system as the Codex and service frames.
- **Shown three ways.** A one-time welcome moment on Home (a hand presses onto the wall and leaves its stencil), a
  Founder card on Profile ("Founder since March 2027", the wall with its hands, the next step), and the frame, banner
  and title themselves, which show wherever the player's look shows (Home, VS, Result, Profile).
- **Survives migrations and resets.** The save gains `founder` (save v19, additive). A small **keepsake** outside the
  save slots (`ageborn.founder`) remembers it on the device: Reset progress keeps it, so the new profile is a Founder
  again with the hands it had filled, the cosmetics back and **no second Amber**. Export and import carry it in the save.
- **Farming.** Every way to get a second grant needs a fresh profile (clearing the browser, another browser, a clock set
  back before the closing build). Nothing in v1 is traded or compared between players, so a second grant only gives a
  fresh profile 2,500 Amber and the looks. That is accepted and written down.
- **Off by default.** `content.founder.phase` is `'off'` today. With it off nothing is granted, shown or written, and
  live play is byte-for-byte unchanged. Save v19 is prepared with fixtures and tests but is **not** registered in the
  live chain (v18 belongs to the leaderboard client); the orchestrator registers it when the owner approves the window.
- **Six owner decisions** (section 9), each with a recommendation.

---

## 1. The goal

### 1.1 In the owner's words

Queue item 35 (2026-10-14): "a founder reward for the first players, because 'a big bonus for the first players' has
been promised publicly. Players who start in the launch window get a clearly generous welcome (for example a founder
banner and frame, a rare skin and extra Amber), all earned in play and never sold. Define the window and the claim
rule before launch; it must work offline and survive save migrations."

### 1.2 What "done" means (our reading)

1. A public promise is kept: everyone who starts in the window gets something they can see is generous and that later
   players do not have.
2. It is literally true: every line on screen about it can be checked (A15.1 pillar 4). It is never called more than it
   is.
3. It is earned in play, like every other reward (A15.1 rule 1), and nothing is sold.
4. It works with no server and no account, on one device, and it never disappears: not through a save migration, a
   reset, an unreadable save or a later version of the game.
5. It adds no permanent counter to Home and no lasting pressure (A15.13 and the five tests).

---

## 2. What exists today

- **Cosmetics.** 8 banners (arena gates, Tar Pit at the start), 8 Codex frames, 9 service frames (item 9, unreleased
  until the ranks switch goes on), 25+ titles. Banners, frames and titles share `cosmetics.owned` by plain id; collection
  items use `<collection>.<id>`. `cosmetics.fresh` drives the NEW pips. Item 9's design reserves a third frame row in
  Customize, **Special**, for this item.
- **Skins.** 12 Rare skins in the Wardrobe pool (the original four and one per content wave), all with shipped art.
  A duplicate Rare skin pays 50 Dust; crafting one costs 200 Dust (A6.6).
- **Profile and save.** `SaveDoc.createdAt` is the first-launch time of the save (epoch ms, the device clock), kept by
  every migration since v1. `flags` holds one-time notices (`notice.sundial`, `notice.capsuleLadder`). There is no
  founder field.
- **Reset.** `LocalSaveStore.reset()` removes the two slots, the backups, the unreadable-save backup and the replays,
  and nothing else; `uiServices.resetSave` then writes `meta.newSave`. A key of our own outside that list survives.
- **Clock rule.** A6.3: "Clock tampering is accepted because no money is involved." The Sundial runs on epoch ms and
  copes with a clock moved either way.
- **The switch pattern.** Item 9 put its feature behind `content.ranks.enabled` (false) with `ranksPreview(content)` for
  dev pages and tests, and kept its frames `released: false` until their art passed. This item copies that pattern.

---

## 3. What "launch" means for an offline browser game

There is no server and no install count, so "launch" cannot be the first day a server saw a player. The candidates:

| Option | What it means | For | Against |
|---|---|---|---|
| **L1. The public release (recommended)** | The day the owner announces Ageborn (store pages, portals, social posts), shipped as the build that turns the founder switch on | It is the moment the public promise points at; the date is the owner's to choose; existing players count too (below) | Needs a decision on the date, and one build on that day |
| L2. Today's GitHub Pages | Everyone who has played since the site went up in September 2026 | Nothing to decide | Nobody outside the owner's circle has been told about the game yet, so "the first players" would be a handful of testers, and the promise to the public would be empty |
| L3. A portal launch | The day a portal (CrazyGames, Poki) lists the game | Portals bring the first large wave | Each portal has its own storage, so a player's save there is new anyway; it ties the reward to one partner's timetable |

**Recommendation: L1.** The launch build is the release build. If the leaderboard (item 41) ships with the release, the
two go out in the same build.

---

## 4. The window and the claim rule

### 4.1 Three ways to draw the line

| Option | Rule | Clock | Weakness |
|---|---|---|---|
| W1. A date range in the build | Founder if the device clock is inside [launch, close] when the save starts | Device | A clock set back reopens the window for ever |
| W2. A first-play date in the save | Founder if `createdAt` ≤ close | Device (at save start) | Same weakness, once a save is started with the clock set back |
| W3. A cut-off build | Founder if the save was started while a founder build was live | The build itself | A cached or saved copy of an old build keeps granting; no clear date for the player |
| **W4. W2 plus a closing build (recommended)** | Founder if `createdAt` ≤ close **and** this build still grants; a later build stops all new grants | Device until the closing build, then none | A clock set back works only between the close date and the closing build |

**Recommendation: W4.** The player gets a plain date ("started on or before 1 March 2027"), the rule is one comparison, it
works offline, and the closing build (a one-line content change, shipped on or soon after the close date) makes the
clock irrelevant from then on.

### 4.2 The rule, exactly

Content (`content.founder`, data; section 7.1):

- `phase`: `'off'` (today: nothing granted, nothing shown, any founder data in a save kept untouched), `'open'` (the
  launch build: grants and shows), `'closed'` (the closing build: shows and keeps every Founder, grants nobody new).
- `closesAt`: the close date as epoch ms (end of the last day, 23:59:59 in UTC-12, the last zone to finish a day, so
  every time zone gets the whole day; the copy says "on or before" that day). One number in the build.

A save **becomes a Founder** at `tickTimers` (load, import, every timer tick) or at `newSave` when all of these hold:

1. `phase` is `'open'`;
2. the save has no `founder` yet;
3. `createdAt` ≤ `closesAt`.

Nothing else is read: not the device clock at the moment of the check, not trophies, not progress. So every save that
exists today and every save started up to the close date qualifies, and a save started after it never does, however
long it waits. A save that was started in the window but first opened after the closing build shipped is not a Founder;
that can only happen to a save untouched for the weeks between the close date and the closing build, so it is
accepted.

When a save becomes a Founder, meta writes `founder = { since: createdAt, grantedAt: now, wins: 0, hands: 0,
skin: null, amberPaid: 0 }` (7.2) and sets `flags['notice.founder']` for the welcome moment. `wins` counts only
counting wins after the grant, so a veteran's old wins do not fill the wall without playing.

**The keepsake** (`ageborn.founder` in localStorage, outside the slots; 7.4) is written whenever a save with `founder`
is written, and read by `newSave` after Reset progress and when the store falls back to a fresh save. A fresh save with
a keepsake is a Founder **whatever the phase and the date**, because the person was one already.

### 4.3 The window length

Recommended: **30 days** after the launch day. Long enough that people who hear about the game from the first posts,
a week later, still count; short enough that "the first players" stays true. Alternatives: 14 days (tighter, closer to
"first"), 60 days (kinder to word of mouth, weaker as a promise).

### 4.4 What the game says about the window

- To a Founder: the date they qualified by ("You started on or before 1 March 2027") and that only Founders have the banner,
  the frame and the title.
- To everyone else: **nothing.** No countdown, no "join before" banner, no locked tile in Customize, no greyed-out
  founder card on Profile. A15.1 red line 12 (countdown offers, time pressure) and red line 3 ("collectibles gone for
  good" as a penalty for absence) both point here: someone who never saw the item cannot feel they lost it. The public
  promise and its date live outside the game, in the owner's posts.
- Settings › About gets one line for everyone, true in every phase once it is on: "Players who started on or before
  1 March 2027 are Founders." (shown only when `phase` is not `'off'`). This is the explain-it test: the rule is public
  and checkable, without urging anyone.

---

## 5. How it is earned: the Founders' Wall

### 5.1 Options

| Option | How | For | Against |
|---|---|---|---|
| E1. Granted at first launch, with a moment | All of it at once | Simplest; nobody misses anything | Not "earned in play" (the owner's own words); a gift that needs no play is a login reward in spirit (A15.1 red line 3's family) |
| **E2. A short founder quest (recommended)** | Three hands, one per milestone of wins that count | Earned in play; spreads the joy over the first evenings; gives the moment three beats instead of one | One small track to build and show |
| E3. A long founder quest | Ten steps over weeks | More to do | Becomes a to-do list and a reason to feel behind (A15.13); a veteran founder would grind it |

### 5.2 The three hands (recommended)

| Hand | Needs (counting wins since becoming a Founder) | Gives |
|---|---|---|
| 1 | 1 | Cave Wall banner, the title **Founder**, 500 Amber |
| 2 | 3 | Cornerstone Frame, 1,000 Amber |
| 3 | 7 | One Rare skin of your choice, 1,000 Amber |

- **Wins that count** are the War Chest's (A15.5, `isCountingWin`): Ranked, the Daily, War Path wins that earn a star
  or beat a strong General. One rule the player already knows from the War Chest, and Skirmish cannot be farmed for it.
- **No deadline.** The wall waits for ever (A15.1 rules 2 and 3). A Founder who comes back after a year finds the same
  hands.
- **A new player** is a Founder from the first launch, but the welcome moment and the wall wait until Home has
  unlocked Customize (after match 1 and capsule 1, A8 "built"), so onboarding's script and its eight-word lines are
  untouched. Onboarding's own wins after that point count.
- **A veteran** (a save from before the launch) sees the welcome on the first load of the launch build and fills the
  wall in an evening. That is fine: they were the earliest.
- **The skin pick.** Hand 3 opens a sheet with every released Rare skin of the Wardrobe pool the save does not own,
  each shown on its troop; the player picks one and it is equipped on that troop at once (can be changed in Customize
  as usual). "Pick later" keeps the choice open on the Profile card, for ever. If the save already owns every Rare
  skin, hand 3 pays 200 Dust instead (the price of crafting one, A6.6) and says so. The skin is the player's choice
  because a choice is worth more than a fixed gift, and because it adds no new art that could go stale.

### 5.3 Why these numbers

- **Amber.** 2,500 in all. A6.9: the engaged player earns about 3,600 Amber a day, so the whole gift is about 0.7 days of
  income; for the casual player (3 matches a day, roughly 1,500 Amber; to measure) it is about 1.7 days. Early levels cost 20 / 50 / 100 /
  200 / 350, so on day 1 it buys real, visible upgrades (about three cards from L1 to L6), which is what makes it feel
  generous. From day 10 the curve is gated by L7-L10 prices (800 to 12,000), where 2,500 Amber is a third of one L9
  upgrade: no lasting change to the years-long curve. To measure in phase 2 with `tools/economy.ts` (founder on and
  off, 30 seeds): the day-7 mean War Plan level may rise at most 0.25 level, and the War-Plan-only player's whole plan
  at L10 may move at most 2 days. If either fails, the Amber shrinks before anything ships.
- **A15.1 rule 8 says new systems pay Dust and cosmetics, never Amber.** The owner asked for Amber by name, and the
  promise says "a big bonus". The design keeps the Amber because it is one-time, small against the curve, and
  harmless to fairness in v1: Ranked is against AI, the Daily leaderboard plays everyone on the same General's War
  Plan (item 41), so no real player meets a founder's upgraded cards. This is flagged as owner decision 3, with Dust as
  the alternative (2,500 Amber would become 1,000 Dust: two Rare crafts, or a Rare skin and change).
- **The wins.** 1 / 3 / 7 counting wins: the first is a real win, the second is an evening, the third about two days of
  normal play (an engaged player makes about 4 counting wins a day). Short enough that nobody grinds, long enough that
  the three beats feel apart.

---

## 6. What a Founder gets, and how it looks

### 6.1 Names (copy guide: a name comes from a method)

| Item | Id | Name | Method |
|---|---|---|---|
| Title | `founder` | Founder | The literal word of the promise; players need to recognise it from the owner's posts |
| Banner | `cave_wall` | Cave Wall | A place, like the other banners (Tar Pit, Frostfang, Moat) |
| Frame | `cornerstone` | Cornerstone Frame | An object, like the service frames (Tusk, Crest, Helm): the first stone of a building |
| The track | (no id shown) | Founders' Wall | Where the hands go |

Checked against the content: no card, General, title, banner, frame, arena or collection item uses these ids or names.
A web search for "Cave Wall" and "Cornerstone Frame" in other games is part of phase 2 (copy guide), reported there.

### 6.2 Why the hand stencil

Ageborn's every war starts in the Stone Age, and the game's look is cartoon prehistory to the stars. The oldest marks
people left to say "I was here" are hands blown in ochre around a palm pressed on a cave wall (Sulawesi, El Castillo,
Chauvet; tens of thousands of years old). That is exactly what a founder is, it is ours (it would not fit ten other
games: a fantasy or sci-fi game has no Stone Age), and it reads at 16 px as a hand. It avoids the stock founder look of
crowns, gold laurels, stars and "VIP" ribbons (ai-tells rule 1; and a crown already means a title, a star War Path
stars).

### 6.3 Art (vectors through the existing frame and banner system)

Frames and banners are UI chrome drawn as SVG by `ProfileArt.tsx`'s shape system (item 9, 6.10: flat fills, two-tone
cel shading, one highlight per part, outlines in the fill darkened 45%, A11). The founder pair joins the same tables,
so it is drawn the same way and swaps the same way (the visual stays a lookup by id; nothing is hard-coded in screen
logic).

- **Cave Wall banner** (40 × 54 box like every banner): the cloth is a strip of warm limestone (light buff, darker
  buff cel shade, a few hairline cracks), hung from a wooden rod with bone finials (the Stone Age's materials). On it
  three ochre hand stencils: a large one in the middle, two smaller ones lower and to the sides, each a sprayed
  halo (red ochre, two tones) around a bare-stone palm. A few ochre dots above them, as on real walls. The cloth sways
  with the shared banner motion. No text.
- **Cornerstone Frame** (the 11-unit ring of the 120-unit avatar box, like every frame): a ring of dressed stone blocks
  with visible joints, lighter on the upper left (A11 light), and at the top a wider keystone with one ochre hand
  stencil cut into it. The bottom has a flat stone seat (the rank badge sits there when the ranks are on, item 9 6.3).
  Motion: one slow glint across the keystone every few seconds (the existing `glint`), still under Reduce motion.
- **Seen in its set** (ai-tells rule 2): the dev contact sheet shows both at 16, 24, 44, 104 and 150 px beside the Codex
  frames, the service frames and the eight banners, on a light and a dark panel. The pair must read as one family with
  them, not as a special-edition sticker.
- **Placeholder rule** (ai-tells rule 3): until the final art passes review, both items carry `placeholder: true` in the
  data and a test fails any release build (phase not `'off'`) with a placeholder left.

### 6.4 The moments

All through the existing motion helpers (`src/ui/motion`), with sound through the audio pipeline (existing cues first:
a soft puff and `frame_on`; the item 53/54 batch may replace them later), and Reduce motion versions that keep the
content and drop the movement.

1. **Welcome (once, on Home).** A card rises over Home (Medium, at most 2.5 s): a limestone panel; a hand comes in from
   below, lifts a little (anticipation, 120 ms), presses on the wall with a small squash (0.94), an ochre puff blows
   around it, the hand lifts away and leaves the stencil. Then the text and the wall's three empty hand outlines.
   One button, **Play**, which closes the card and starts nothing by itself (it returns to Home's Battle button). A
   close cross does the same. The card never comes back once closed (`flags['notice.founder']` is cleared).
2. **A hand on the Result.** When a counting win fills a hand, the Result stages one step for it (like a found feat or
   a promotion: rare, at most three times in a save's life, A15.13): the hand presses onto its outline on the wall, then
   the reward shows: the banner unfurls (hand 1), the frame slams on (hand 2, the ranks' `FrameSwap`), or the skin pick
   sheet opens (hand 3). The Amber joins the summary row like any Amber. Hands 1 and 2 show **Wear it**.
3. **Profile.** A Founder card under the Rank card: the wall with its hands (filled ones in ochre, empty ones as faint
   outlines), "Founder since March 2027" (the month and year of `founder.since`), the next step ("Next hand: 2 more
   wins that count") or, when the wall is full, "All three hands are yours." An info button explains the rule (4.4).
4. **Customize › General.** Banner and Frame each get the **Special** row; it shows only items the save owns, so a
   player who is not a Founder sees no Special row at all.

### 6.5 Where the looks appear, and where they never do

- The player's own frame, banner and title show on Home, VS, the Result and Profile, as every look does.
- **Simulated players never wear founder items.** The online preview's found players draw frames from their own odds
  (item 9); founder ids are left out. Showing them on bots would invent a population of founders (A15.1 red line 8) and
  make the mark common.
- The leaderboard shows call signs only (item 41), so the founder mark never reaches the board. There is no founder
  number ("Founder #312"): an offline game cannot count founders, and a made-up number would be a lie.

### 6.6 Copy (English drafts; i18n keys; reviewed against the copy guide)

| Key | Text |
|---|---|
| `founder.welcome.title` | You're a Founder |
| `founder.welcome.body` | You started Ageborn on or before {date}. Thank you for being here this early. |
| `founder.welcome.wall` | Wins that count fill the Founders' Wall. At 1, 3 and 7 wins you get the Cave Wall banner and the Founder title, the Cornerstone Frame, and a Rare skin you pick, with Amber at each hand. |
| `founder.welcome.play` | Play |
| `founder.profile.title` | Founder |
| `founder.profile.since` | Founder since {monthYear} |
| `founder.profile.next` | Next hand: {count, plural, one {# more win} other {# more wins}} that count |
| `founder.profile.done` | All three hands are yours. |
| `founder.profile.pick` | Pick your Rare skin |
| `founder.info.body` | Players who started on or before {date} are Founders. Wins that count (Ranked, the Daily, War Path stars) fill the wall. The banner, the frame and the title are only for Founders. The skin is a Rare skin from the Wardrobe Crate. |
| `founder.result.hand` | Founders' Wall: hand {n} of 3 |
| `founder.pick.title` | Pick one Rare skin |
| `founder.pick.later` | Pick later |
| `founder.pick.allOwned` | You own every Rare skin, so this hand pays {dust} Dust. |
| `founder.reset.kept` | Your Founder mark stays on this device. |
| `about.founder` | Players who started on or before {date} are Founders. |
| `banner.cave_wall.name` | Cave Wall |
| `frame.cornerstone.name` | Cornerstone Frame |
| `title.founder.name` | Founder |

No em dashes, no "free", no exclamation marks (none of these is a peak in the copy guide's list), sentence case,
"wins that count" as the War Chest says it. The skin is never called exclusive, and the Amber is never called "huge":
the numbers are shown.

---

## 7. Data, save and code

### 7.1 Content (`src/content/founder.ts`, compiled as `content.founder`)

```ts
founder: {
  phase: 'off' | 'open' | 'closed';   // 'off' today
  closesAt: number;                   // epoch ms; the owner's date (decision 1)
  hands: [
    { wins: 1, amber: 500,  grants: { banner: 'cave_wall', title: 'founder' } },
    { wins: 3, amber: 1000, grants: { frame: 'cornerstone' } },
    { wins: 7, amber: 1000, grants: { skinPick: 'rare' }, allOwnedDust: 200 },
  ];
}
```

The banner, frame and title rows join `content.cosmetics` with `founder: true` and `released: false` (and
`placeholder: true` until the art passes). `founderPreview(content)` turns the phase to `'open'` and releases the rows,
for dev pages and tests, like `ranksPreview`. Content stays outside `hashedSlice` (no sim effect, no replay change, no
`SIM_VERSION` bump). Schema checks: `closesAt` is a whole number, wins strictly rise, the granted ids exist and are
founder rows.

### 7.2 Save v19 (`src/save/migrations/v19.ts`; prepared, not registered)

```ts
interface FounderSave {
  since: number;      // the save's createdAt when it became a Founder (or the keepsake's)
  grantedAt: number;  // when it became one
  wins: number;       // counting wins since then
  hands: number;      // 0-3 filled
  skin: SkinId | 'pending' | 'dust' | null;  // the hand-3 choice
  amberPaid: number;  // Amber already paid by the wall (never paid twice)
}
SaveDoc.founder?: FounderSave
```

- `up` (v18 → v19): additive. An older doc gains nothing (the grant is meta's job, because only the content knows the
  window). A `founder` that is not an object is dropped; anything else is left to the schema. It reads and writes no
  other field, so it stays safe whatever a later version adds.
- **Schema, never erase.** A present but broken `founder` is repaired field by field rather than dropped (a bad `since`
  becomes `createdAt`, a bad count becomes the lowest the owned cosmetics prove: owning the frame means at least two
  hands), because dropping it would erase the status.
- **Fixtures:** `fixtures/v19.json` (a Founder with two hands), plus named fixtures outside the glob for a fresh
  Founder, a broken founder field and a non-Founder.
- **Tests** run the chain as `[...SAVE_VERSIONS, v19]` (the live chain is not touched): v1-v18 fixtures reach v19 with no
  founder; a v19 Founder validates; a second run changes nothing; a test re-runs every later migration step that will
  exist (the chain from v19 up) and asserts `founder` comes out deep-equal, so a later migration cannot lose it.
- **Registering** (the orchestrator, after the owner approves the window): append `v19` to `SAVE_VERSIONS` (or renumber
  it to the next free version if another item took v19 first: the file says how), add the field to the contract
  through a `docs/requests/` note, freeze the fixture.

### 7.3 Meta (`src/meta/founder.ts`, pure)

- `grantFounder(save, content, clock)` from `tickTimers` and `newSave`: section 4.2.
- `addFounderWin(save, content, rng)` from `applyMatchResultAt`, after the War Chest, on a counting win only: `wins + 1`,
  fills the next hand when `wins` reaches it, grants its cosmetics (joining `cosmetics.owned` and `fresh`), pays the
  Amber not yet paid, and returns a `RewardStep { kind: 'founder'; hand; grants }`. Retreat, void, tutorial and Skirmish
  add nothing (the counting rule already says so).
- `pickFounderSkin(save, content, skinId)`: only a released Rare pool skin not owned; equips it; or `'dust'` when none is
  left.
- `restoreFounder(save, content, keepsake)`: used by `newSave` with a keepsake: writes `founder` from it, grants the
  cosmetics of the filled hands and the picked skin, and sets `amberPaid` from the keepsake so no Amber is paid twice.
- With `phase: 'off'` every one of these returns the save unchanged. A save that already has `founder` keeps it in
  every phase; only `'off'` hides it from the screens.

### 7.4 The keepsake (`src/save`, the only localStorage owner)

`ageborn.founder` = `{ v: 1, since, hands, skin, amberPaid }`, JSON, a few dozen bytes. Written with each save write
when `founder` changes; never removed by `reset()`; read by the app before `newSave` after a reset or an unreadable
save. It holds nothing personal. Clearing the browser's site data removes it with the save, which the info panel says
in the export reminder's words ("Back it up with Export").

### 7.5 UI (`src/ui`, no meta imports, B2)

Home welcome card, the Result step, the Profile card and info panel, the skin pick sheet, Customize's Special rows,
the About line, the reset confirm's extra line; the dev contact sheet `?dev=1#screens/founder`. Playwright captures at
844 × 390 and 1280 × 720 (also 844 × 340 for the welcome card), with Reduce motion.

### 7.6 Tests that prove it

| Where | What |
|---|---|
| `meta/test/founder.test.ts` | Grant only with `'open'` and `createdAt` ≤ `closesAt`; never with `'off'` or `'closed'`; the device clock at check time is not read; an existing founder is kept in every phase; hands at 1, 3, 7 counting wins since the grant, never from old wins, Retreat, void, Skirmish or the tutorial; Amber paid once per hand; the skin pick only takes an unowned released Rare pool skin; all-owned pays 200 Dust; restore from a keepsake grants the looks with no Amber |
| `meta/test/founderOff.test.ts` | With `'off'` a full season of matches through `applyMatchResultAt` and `tickTimers` gives a save byte-for-byte equal to today's |
| `save/test/founderMigration.test.ts` | Section 7.2 |
| `save/test/keepsake.test.ts` | `reset()` keeps `ageborn.founder`; a reset save is restored as a Founder with no Amber; an unreadable save falls back to a restored Founder |
| `content/test` | Founder ids unique across banners, frames and titles; `released: false` and the phase `'off'` in this build; a release build with a placeholder fails |
| `meta/test/onlinePlayer.test.ts` | No found player ever wears a founder item |
| String and honesty tests | The new strings pass the copy lint (no em dash, no "free", no banned words); no founder string reaches a non-Founder screen |
| e2e | The welcome card, a hand on the Result, the Profile card, the pick sheet; captures at both viewports |
| Tools | `economy`: founder on and off rows (5.3's gates) |

---

## 8. Farming and edge cases

| Case | What happens | Accepted? |
|---|---|---|
| Reset progress during or after the window | The keepsake restores the Founder with its hands, banner, frame, title and skin; no Amber again | Yes: the rule the owner asked for |
| Clear the browser's data, then start again in the window | A new Founder with the full wall | Yes: it costs the whole profile for 2,500 Amber on a fresh start |
| A second browser or device | Its own save, its own Founder | Yes: same reason; nothing moves between saves |
| Clock set back after the close date | A new save looks started in the window and becomes a Founder, until the closing build ships | Yes: A6.3's rule (no money involved); the closing build ends it |
| An old copy of the launch build kept offline | Can keep granting with a clock set back | Yes: unusual and harmless |
| Import of a Founder's export code on many devices | Each import is a Founder (it is that save) | Yes: no trading or comparison exists (A15.1 red line 2) |
| A hand-edited export | Can make anyone a Founder | Yes: already true of every field; the mark is a thank-you, not a proof |
| An unreadable save | The keepsake restores the Founder on the fresh save | Yes: never erase |
| Online play later | Founder status from v1 saves carries over as it stands; when accounts exist, the account can adopt it once | Later decision, out of scope |

**Honest limit, written down:** offline, the founder mark proves nothing to anyone but the player. It is a thank-you to
people who came early, and the design never pretends otherwise (no founder count, no board mark).

---

## 9. Owner decisions (each with a recommendation)

1. **The launch date and the close date.** Recommended: the launch is the public release day you choose, and the window
   closes **30 days later**. Every save started on or before the close date is a Founder, including all saves that
   exist today. Other choices: 14 or 60 days.
2. **Do today's players count?** Recommended: **yes**, everyone who has played before the launch is a Founder too.
   Other choice: only saves started from the launch day (this leaves out the testers who helped most).
3. **Amber or Dust?** The game's own rule says new systems pay Dust and looks, not Amber. Recommended: **keep 2,500 Amber**
   (500, 1,000, 1,000), because you promised a big bonus, it is one-time and small against the long upgrade curve, and
   no real player meets a Founder's cards in v1. It is measured before release and shrinks if it moves the curve. Other
   choice: 1,000 Dust in place of the Amber.
4. **Earned or given?** Recommended: **earned**, three hands for 1, 3 and 7 wins that count, with no deadline. Other
   choice: everything at once with the welcome moment.
5. **The skin.** Recommended: **one Rare skin the player picks** from the existing Wardrobe skins. Other choice: a new
   skin made only for Founders (new troop art, about 2-3 days of art work, and a second thing that never comes back).
6. **Hidden from everyone else?** Recommended: **yes**. Players who are not Founders never see a founder item, a locked
   tile or a countdown; only one plain line in Settings › About states the rule. Other choice: show the founder items
   as locked in Customize (this tells late players what they missed, which the game's rules count as pressure).

---

## 10. Plan and effort (phase 2, behind the switch)

| Step | What | Agent-days |
|---|---|---|
| 1 | Content, schema, `founderPreview`, the cosmetic rows | 0.3 |
| 2 | Save v19 (unregistered), fixtures, keepsake, tests | 0.5 |
| 3 | Meta grant, wins, hands, pick, restore, `RewardStep`, tests, the off test | 0.7 |
| 4 | Art: banner and frame vectors, contact sheet, review at game scale | 0.8 |
| 5 | UI: welcome, Result step, Profile card, pick sheet, Customize rows, About and reset lines; screenshots | 1.2 |
| 6 | Economy rows (5.3), e2e, report | 0.5 |

About 4 agent-days. Not touched: the sim, replays, `SIM_VERSION`, the AI, the live save chain. The orchestrator's
steps after the owner's yes: set `closesAt`, register v19, set `phase: 'open'` in the release build and `'closed'` in a
build on or soon after the close date.

**Risks.** (1) The Amber moves the early curve more than estimated: measured, then cut (5.3). (2) The welcome card
competes with onboarding: it waits until Customize unlocks (5.2). (3) A later migration drops the field: the chain test
in 7.2 fails first. (4) The art reads as a sticker beside the other frames: the contact sheet review decides, and the
placeholder test blocks a release until it passes.

---

## 11. Kort resumé til ejeren (dansk)

**Hvad er "lanceringen"?** Spillet ligger allerede offentligt på GitHub Pages, men ingen er inviteret endnu. Jeg
foreslår, at lanceringen er den dag, du offentliggør spillet. Den dag går en version ud, hvor founder-belønningen er
slået til.

**Hvem er Founder?** Alle, der har startet spillet senest på en fast slutdato, som står i spillet. Jeg foreslår 30 dage
efter lanceringen. Det gælder også alle, der spiller i dag, fordi de er de allerførste. Kort efter slutdatoen sender vi
en version, der lukker for nye founders, så det ikke hjælper at stille uret på telefonen tilbage.

**Hvordan optjenes det?** En Founder får en lille "Founders' Wall" med tre håndaftryk, der fyldes med sejre, der tæller
(de samme som i krigskisten): 1, 3 og 7 sejre. Der er ingen frist, og intet udløber.

**Hvad får man?**
- Første hånd: banneret Cave Wall, titlen Founder og 500 Amber.
- Anden hånd: rammen Cornerstone Frame og 1.000 Amber.
- Tredje hånd: et sjældent (Rare) skin, man selv vælger, og 1.000 Amber.

I alt 2.500 Amber. Det svarer til lidt under en dags indtjening for en, der spiller meget, og mærkes tydeligt de første
dage uden at ændre den lange opgraderingskurve. Banner, ramme og titel kan kun founders få. Skinnet er et almindeligt
Rare skin, og det står der.

**Udseendet.** Idéen kommer fra stenalderen, hvor alle krige i Ageborn starter: de ældste tegn på "jeg var her", som
mennesker har sat, er hænder malet med okker på hulevægge. Banneret er et stykke hulevæg med okkerhænder, og rammen er
en ring af tilhuggede sten med en slutsten, der bærer én hånd.

**Det vises tre steder:** en velkomst én gang på forsiden (en hånd trykkes mod væggen og efterlader sit aftryk), et
Founder-kort på profilen ("Founder siden marts 2027") og selve banneret, rammen og titlen, som ses overalt, hvor
spillerens udseende ses. Spillere, der ikke er founders, ser intet om det i spillet, så ingen føler, de er gået glip af
noget.

**Sikkerhed.** Founder-mærket gemmes i spillerens gemte spil og desuden i en lille note på enheden. "Nulstil fremskridt"
sletter ikke mærket: den nye profil er stadig Founder og får sine ting tilbage, men ikke Amber igen. Mærket overlever
også fremtidige opdateringer af det gemte spil. Man kan godt snyde sig til en ekstra belønning ved at starte helt
forfra i en anden browser, men det koster hele ens fremskridt og giver kun 2.500 Amber og udseendet. Det er i orden,
fordi intet kan sælges eller sammenlignes mellem spillere.

**Dine beslutninger** (mine anbefalinger står først):
1. Slutdato: 30 dage efter lanceringen (ellers 14 eller 60 dage).
2. Dagens spillere tæller med: ja.
3. Amber eller Dust: behold 2.500 Amber, fordi du har lovet en stor bonus. Vi måler, at det ikke ødelægger balancen.
4. Optjent eller givet: optjent med tre hænder.
5. Skin: et Rare skin, spilleren selv vælger (ikke et nyt skin kun til founders).
6. Skjult for andre: ja, kun én neutral linje under Indstillinger › Om.

Indtil du siger ja, er alt bygget bag en kontakt, der står på "slukket", så spillet er helt uændret.
