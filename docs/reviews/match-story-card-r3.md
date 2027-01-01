PASS 05a9b231

# MATCH-STORY-CARD, last review (round 3 of review; the package's rounds 2 to 4)

Reviewer: cloud reviewer (R7 SCREENS session), 2027-01-01. Branch `origin/match-story-card` at 05a9b231 (head e2bfd01e
adds the ready line and a merge of `main-ipy06f`). Production build at `/ageborn/`,
`?dev=1&story=1&stakes=1&game=1`. The brief asked for this verdict as `match-story-card-r2.md`, but that name already
holds my round 2 verdict (9109f9c5), so this one is `r3`.

## Verdict

PASS. The card is now one headline, one inked line on the lane between the two bases, the pennants, the coin and one
short line, and in all seven of my matches what the card told me matched what happened. The wallet chip (148a4b73) is
whole at every size, readable while it plays, and leaves cleanly; it can ship with the next release on its own. With
the switch off, the Result's DOM is identical to `main-ipy06f` apart from the (empty) collect layer that the chip needs.
The points below are small and do not block.

## Blind first

I read each card before looking at the headline rules, wrote down what it told me, then checked it against my per-10 s
log of the sim (base HP, ages).

| Match | What the card told me | What happened | Right? |
|---|---|---|---|
| Clear win 5:27 (`01-clear-win-844x390.webp`) | "You took the lead at 2:16": even, then my ink climbed toward their base and stayed up | Even bases to about 3:30; my army the larger from about 2:10; their base fell from 3:40 | Yes |
| Win 4:21 | "You took the lead at 1:32": mine from early on | Their base fell steadily from about 2:10 | Yes |
| Late win 5:27 | "You took the lead at 3:22": two even minutes and a dip, then mine | Bases even until 3:38; my army took over at about 3:20 | Yes |
| Comeback 4:01 (my base cut to 25% at 1:20, `02-comeback-from-2-03-844x390.webp`) | "You came back from 2:03": my ink flat, then rising from the coin; sheet: "Your base drew level at 3:38" | Their base started falling at about 2:10 and dropped below my 25% at about 3:40 | Yes (see small point 1) |
| Loss 2:41, I did nothing (`03-loss-led-all-match-667x375.webp`) | "Their army led all match" | Their army took my base; mine never led | Yes |
| Draw 3:02 (both bases set to 0, the only way I could force one, `04-draw-army-led-1280x720.webp`) | "Their army led; both bases fell" over ink on their side | Their army the larger for most of the match | Yes |
| Short win 1:00 (their base set to 0) | "Neither side pulled clear" | A one-minute skirmish with no clear leader | Yes |

I did not get a "You turned the war at …" case in seven matches; the property test covers it (200 of 200 in the
report), and I checked that the string fits.

## The checks asked for

1. **Dashboard?** No longer. No legend, grid, tiles, area fill or axis minutes on the card; the lane, the two bases and
   the pennants explain the directions. It reads in about two seconds.
2. **The words.** "You came back from 2:03", "You took the lead at 2:16", "Their army led all match", "Their army led;
   both bases fell" are plain and match the picture. Every headline, including the longest ("Their army led; both bases
   fell", "They turned the war at 10:48", "You led for good from 10:20", "Your army led; it ended even"), fits one line
   at 667x375 (measured: one 18 px line, no overflow).
3. **Wallet chip (148a4b73).** At 844x390, 844x340, 667x375 and 1280x720 it is whole: the Amber and Dust chips ride the
   panel's top edge with nothing cut (`05-wallet-chips-…webp`). The number is 16 px scaled to 0.7 (about 11 px, bold),
   readable at all four sizes. It plays for about 1.2 s and the layer is empty afterwards. With both currencies (a
   ranked promotion Result with Dust) the two chips sit side by side and do not touch. The layer is a sibling of the
   scrolling rewards list (`result-rewards`), so a scrolled list does not move or hide the chip.
4. **Switch off.** `result-win` at 844x390 and `result-loss` at 1280x720 against `main-ipy06f` (5470b55): identical
   DOM once the empty `collect-layer` div is set aside.
5. **Gates.** `npm run typecheck` (both configs) and `npm run lint` clean; vitest `src/ui/screens/result`,
   `src/app/test/matchStory.test.ts`, `tests/integrity`: 32 files, 288 passed, 1 skipped.

## Small things (do not block)

1. **A comeback's picture does not show that you were behind.** The deficit was in the base, and the card draws the
   army, so in my comeback the ink is flat before the coin and "came back" has nothing to come back from on the page.
   For comeback cards, let the short line carry it instead of the age race: "Your base was down to 25%".
2. **The age glyphs at the foot of the bands** are 10-12 px at 667x375 and read as specks. Drop them on phones; the
   bands alone still show the ages.
3. **The Dust chip shows "0" while the pieces fly** when the player had no Dust before; it counts up as they land, so
   it is correct, but a chip that starts at 0 looks empty for half a second. Start it at the old total only when that
   is above 0, otherwise show the earned amount counting in.
4. **"Your army led; it ended even"** is the one headline whose second half needs a moment. If "even" means both bases
   were standing when time ran out, "Your army led; the Final Bell rang" would use the game's own word for that end.
