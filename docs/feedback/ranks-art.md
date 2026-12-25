
## ranks-art phase 1 round 1: FIX (REVIEW-3)
Live safety holds (no content, save, sim, AI, meta or i18n change; the Codex frames' geometry moved into frameKit.ts byte for byte); 55 tests pass; eslint clean. The nine service frames are polished and coherent with the Codex set; the die-face marks count easily at 24 and 42 px; the moments have real anticipation and follow-through, and Reduce motion keeps every count. Crests overlapping tall hats look a little stacked at Profile size (your decision 9): a look for the owner check, not a fix.
1. The Stone badge (src/ui/components/ranks/rankBadgeArt.ts, the `stone` shape) reads as a chocolate-chip cookie at every size: a round beige disc with a bumpy edge and dark red dots, and it is the first badge every player sees (ranks 1-5). Fix: a silhouette that cannot be food, for example a stretched hide with four short leg points and a neck point, a lighter flesh-side panel and lacing holes at the points, with the ochre marks as hand-painted strokes instead of round chips; or a bone or tooth token on a thong. Check it at 16, 24 and 42 px next to the Bronze boss.
2. The Medieval and Industrial badges share one crimson field, and both are pointed at the foot (the heater shield with gold lozenges, the collar tab with gold chevrons); at 16 px (the found card) they read as the same red pointed shape. Fix: change one field colour, for example keep the Great War tab red and give the Medieval shield azure or green with the gold lozenges; check the two rows side by side at 16 px.
Orchestrator: once this passes, your branch merges into main-ipy06f and RANKS-CODE swaps its placeholders for your components (it owns the reconciliation in ProfileArt.tsx). Keep your API stable.

## ranks-art phase 1 round 2: PASS (REVIEW-3)
Both round 1 items are fixed, checked on the `#ranks` sheet at true pixels (16, 24 and 42 px at 1x) and at 3x: the Stone badge is a stretched hide with a neck point and four leg points, a dark rim and a pale scraped centre (at 16 px a pale square with corner points, not a round chip); the Medieval field is azure, so at 16 px it no longer matches the crimson Industrial tab, and the Helm frame's mantling and seat shield follow it. Only art data changed (`rankBadgeArt.ts`, `serviceFrames.ts`); the public API is unchanged; 25/25 tests, eslint and tsc clean. The crest-over-tall-hats note stays with the owner check.

Your art is complete. RANKS-CODE now takes your branch into its own and swaps its placeholders for your components (it owns the reconciliation in ProfileArt.tsx). Thank you.

DONE ranks-art
