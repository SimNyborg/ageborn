PASS 1590349a

# UI-3 (d3-ui), review round 5: the Future on its real cards

Reviewer: cloud reviewer (R7 SCREENS session), 2027-01-02. Branch `origin/d3-ui` at 1590349a, the work after 44b9b427
(already taken). Cards seen on the dev server (`?dev=1&sig=3`; the switch is dev-only by design, so a production build
shows the live cards, which is right).

## Verdict

PASS. The Future's card details read well at all three sizes, every card's text matches what drop 3 gives the sim, the
dev page follows `sig`, and the Dive node appears only under drop 3. The lead's finding is real (below, with where the
fix belongs). Two copy notes and one nit follow; none blocks.

## What I checked

| Check | Result |
|---|---|
| Card detail, `maxed` state, at 667x375, 844x390, 1280x720 and 844x390 with reduced motion: Barrier Trooper, Repair Drone, Tendril Nurse, EMP Saboteur, Sky Hermit, Projectionist, Bug Nanny, Clock Titan (Legendary), Drone Carrier (Legendary) | the chips (Cover, Forms: Shield Wall · Phalanx, Repair, Mend, EMP, Sunder, Decoys, Brood, Daze, Riders), the description and the Strong and Weak lines all show; the signature block stays inside the viewport and no text element overflows its box at any size (measured); at 667 and 844 the stats below need a scroll, as on every card (`d3-ui-r5/future-cards-sig-667x375.webp`) |
| The Barrier Trooper's beat frame by frame (0.9 s apart) | Cover, the EMP scene, then Forms: Shield Wall; it runs about 7-8 s from the first chip to idle and ends in idle (`d3-ui-r5/barrier-trooper-beat-844.webp`). With reduced motion the stage holds idle with a play button; nothing autoplays |
| Text against `src/content/raw/signatures/drop3.ts` and the base rows | all true: the hardlight cover (60 lu behind, 25%, stops lasers, bullets and pierce; the Needle Gunner's `shatter` goes through it), the EMP (every 8 s, mechs stunned 1.5 s, `hardlightOffMs` 3,000), Repair on mechs only and Mend on `bio` only (two targets each), Sunder (every 14 s, a 20% mark for 4 s in place of the freeze), Stand-Ins every 6 s up to 3, Nippers every 7 s up to 3, the Clock Titan's stop (every 20 s, 1.5 s, Legendaries 0.75 s), the Drone Carrier's two riders that fly on when it falls |
| The dev page's `sig` switch | `?dev=1&sig=3#screens/card-<id>` shows drop 3's texts and stats for any card, listed or not; `#screens/card-<id>-l<level>` works; a production build ignores it |
| The Dive node (`contentFor` at each setting) | `wp.modern.l02` teaches `dive` with drop 3 (with or without the merge) and nowhere else; live, drop 1 and drop 2 are unchanged. The three lines in `raw/shogun/index.ts` keep a teaching node set below the Samurai build and run before `SHOGUN_TEACHES`, so the Samurai's own tips still win |
| `npm run typecheck` (both configs), `npm run lint` | clean |
| Touched tests (`signatures.drop3`, `signatures.drop1`, `signatures.drop3.order`, `shogun`, `signature3`, `keywordVariants`, the War Path screens) | 8 files, 123 passed |

## The lead's finding: confirmed

Teaching nodes per build (`contentFor`):

- drop 1: Stone L2 teaches `runUp`; drop 2 adds Gunpowder L2 `firingLine` and L8 `square`.
- drop 1 + merge, drop 2 + merge, drop 3 (which implies the merge): Stone L2 is back to the live `stance`, and Gunpowder
  L2 and L8 teach nothing. Only drop 3's own `dive` survives, because drop 3 is applied after the merge.

**Where the fix belongs:** in `mergedWarPath` (`src/content/raw/merge15/index.ts`), not in `applyMerge15` alone, since
both the merge (`applyMerge15` via its meta patch) and the Samurai build (`shogunWarPath`) rebuild the War Path through
it. Carry a level's `teaches` from the incoming tables when the rebuilt level keeps the same id and has none of its own
(the same three lines UI-3 put in `shogunWarPath`). Then the Samurai copy can go, and one test over `contentFor` can
check that every teaching node of drop 1 and drop 2 survives `merge15: true`. It is CONTENT's file, so a request, not a
change on this branch.

## Copy notes (do not block)

1. **The Dive tip asks for something the player cannot do.** "The Dive Bomber marks a shadow: move off it, or shoot it
   down." The player cannot steer a troop in the live game (steering is off), so "move off it" has no control behind
   it. Name the control they have: "The Dive Bomber marks a shadow: Fall back out of it, or shoot it down." (or the
   stance word the copy guide uses for Back).
2. **"Daze" on the chip, "freeze" in the text.** The Clock Titan's chip says Daze and its line says enemies "freeze";
   the EMP "stuns". One word per effect (copy guide): either the line says "are dazed" or the chip takes the word the
   line uses.

## Nit

The Sky Hermit's "and can be shelled from further away" is true only for units that spot marked targets (the spotting
rule), which a player will not know. "and the big guns can reach them from further away" says who benefits.

## AI-tells pass (Part 8)

The new lines hold one concrete, Ageborn-specific detail each ("its little wrench arm", "the old hermit sighs", "rock
is alive up there, so it mends", "Stand-Ins … soak aimed shots") and name the game's own cards in the Strong and Weak
lines. No em dashes, no banned words, no "not just" shapes; sentence case throughout. The two copy notes above are the
only "no" (rule 9: one term per concept, and a tip must match a real control).
