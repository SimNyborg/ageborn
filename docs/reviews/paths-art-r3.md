## PATHS-ART round 3 (8895712f): PASS

Reviewed `origin/paths-art` at 8895712f (head 8ed98654 merges main-ipy06f and adds the report). I looked only at what changed since round 2: your own lines draw no plate on the lane, each enemy ranked line carries one on its leader's HP bar row, and the tray's pip stamp is stronger. Round 2's one blocker is fixed. Two small nits below do not block.

Captures were my own, from a dev server on the branch. I ran Quick Battle on `?dev=1&sig=1&paths=1` at 844x390, 667x375 and 1280x720 (DPR 2), with 28 troops and Infantry III, Ranged II and Heavy I on both sides. I ran default, Lite and Reduce motion (set through the save's settings), plus a DOM probe of the tray pips after single and double grants. Nothing was patched this round.

### What changed, checked

**The enemy plate: readable and clear (passes).** At all three sizes the orange plates read at a glance as I, II and III on the enemy's front troops. No blue plate is left on the lane. The plates sit on the leaders' bar rows, 140 px or more under the HUD's top bar even at 667x375. They never reach the tray, which was round 2's problem. They sit left of the HP bar and its state icon, and they stay clear of the Heavy flags over the heads. On a Tuskback leader the plate sits on the armour under the flag pole, which still reads.

![844x390: enemy plates I, II, III](paths-art/r3-enemy-844.webp)
![667x375](paths-art/r3-enemy-667.webp)
![1280x720](paths-art/r3-enemy-1280.webp)

**Your own rank-up without a lane plate (passes).** The moment is carried by the "Research complete" banner, which names the pick and its class. The tray card's new pip lands with a team-colour ring in 420 ms, and it is the only pip that moves. In the probe, the older pips on the same card and on other cards do not replay when a rank is added: Pebbler went from II to III, and only the third pip animated. In a fight your eye is on the lane, so the card pip alone would be easy to miss. But the banner plus the card, which says which line, is enough, and it matches what the player already learns from the tray.

**Two upgrades close together (passes).** Two grants 150 ms apart on two cards (Heavy and Anti-armor): each new pip runs its own 420 ms stamp, offset by 150 ms. At pip size (about 5 px on the phone tray, 11 px at the peak) this is not too much; it reads as two taps. Reduce motion gives a 150 ms fade per pip. Lite does not change the tray (CSS only), which is right.

**Switch off: no change (passes).** The production build's live chunks are the same as round 2: `provider` 675,923 B and `index.js` 2,541,000 B. `index.css` is +800 B against the old base (+472 since round 2), and all of it is rules under `.hud-card-pips`, which only renders with paths. The render change is inside the lazy `councilMarksSync` chunk (4,217 B).

**Gates (pass).** `npm run typecheck` (both configs) and `npm run lint` exit 0. `vitest src/visuals src/render src/ui/hud tests/integrity`: 183 files, 5,889 passed, 1 skipped. `npm run build`: exit 0.

### Nits (do not block)

1. **The Heavy leader's plate touches its chevron badge.** The « tag over a Heavy leader's head and the I plate left of the bar meet edge to edge at 844 and 1280 and read as one mark ("①«"). *Fix:* keep 3 lu between the plate's right edge and the chevron tag, or move the plate 3 lu left when the carrier has a tag.
2. **A newcomer sees orange pips but is not told what they mean.** The pips match the tray's own (blue) pips, so a player who has ranked a line will get it. A player who has not, will not. *Fix:* the first time an enemy plate appears in a player's battles, show a one-line hint: "Enemy upgrade: this line is rank II". It goes through i18n and is shown once, stored like `ageborn.hud.fortHint`.

### Still open

- Round 1 finding 4 (the tray pips over the faces at 667x375 with `?frame=2`) waits for battle-frame on main-ipy06f.
- The wall courses show in battle only once the battleView line from `docs/requests/paths-art-battleview.md` lands. It now also asks battleView to pass `this.mySide`.

### Verdict

PASS. The two nits can land with the battleView request or the battle-frame follow-up.
