# Drop 2 captures (DROP2-STEP4, 4a)

G10's captures of every drop-2 tell on `?dev=1&sig=2&game=1`, in real battles against Captain Kettle, in the dev
build and the production build, at 844 x 390 and 1280 x 720, in normal graphics, Lite and Reduce motion.

## Contact sheets

One sheet per age. Rows are tells, columns are six of the eighteen captured cells for that frame: dev 844 normal,
dev 844 Lite, dev 844 Reduce motion, dev 1280 normal, production 844 normal, production 1280 Reduce motion. Each
cell is a crop around the lane at the camera centre, so the tell fills it; the full frames are not committed.

| Sheet | Age | Rows |
|---|---|---|
| `stone-bronze-medieval.webp` | Stone, Bronze, Medieval (the three showpieces) | Overrun (Mammoth Matriarch), Rampage (Hydra), Burn (Lindworm) |
| `gunpowder.webp` | Gunpowder | Backstep (Voltigeurs), Firing Line (Fusiliers), Square against a charge (Fusiliers), Momentum (Cuirassier) |
| `industrial.webp` | Industrial | Focus (Steam Driller), Tunnel under, Tunnel surfacing at their gate, Tunnel surfacing at your gate, Spotting (Flare Spotter with Trench Mortar), Firing Line (Carbineers), Phalanx (Steam Driller behind Iron Mantlet), Wedge (Steam Golems) |

Coverage against PLAN-2 6.4: Burn, Focus, Backstep, Tunnel (all four stages: mound and trail under, crack and burst
at either gate, the burrowed pip), Overrun, Rampage, Spotting, Firing Line kneel and the Square pose all have a row.
Momentum, Phalanx and Wedge are drop-1 tells on drop-2 troops and were added because drop 2 puts new bodies under
them. War Cry (Grand Marshal), Shield Wall and the Steam Tractor stagger were found by the scan (see
`docs/signatures/video-2.md`) but not put through the 18-cell matrix.

## The matrix

- 15 shots x 2 builds x 2 sizes x 3 modes = 180 frames, device scale 2, Chromium (swiftshader), Playwright clock
  stepped in 33 ms frames so every run is the same. Tree: `main-ipy06f` daea4ebe; five shots re-run on c9cac892 after
  the merge, same ticks.
- **Dev build:** `npm run dev`, `http://localhost:5173/?dev=1&sig=2&game=1`.
- **Production build:** the owner preview build (`npx vite build --mode preview`, served from `dist-preview` at
  `/ageborn/preview/`), the production bundle that honours `sig=2`. The live build ignores `sig=2` by design
  (`src/app/sigSwitch.ts`), so it cannot show a drop-2 tell.
- **Lite:** `settings.graphics = 'lite'`. **Reduce motion:** `settings.reduceMotion = true` and the browser's
  `prefers-reduced-motion: reduce`.
- **Staging:** `controller.quickBattle(format, 'easy')`, then a fixed seed and both decks replaced; side 0 is the dev
  autopilot or a short scripted player (train order, Hold position, Charge tick) where the autopilot never makes the
  beat. The seeds and ticks are in `tools/shots.mjs` (`PICKS`) and in `video-2.md`.

**Determinism:** every beat fell on the same tick in all 12 cells of its shot (both builds, both sizes, all three
modes): Burn 919 (first burn), Overrun 1823, Rampage 1443, Backstep 276, Firing Line 323 (Carbineers 320), Square 837,
Momentum 578, Focus 1110, Tunnel 713 (their gate), 959 (your gate), Spotting 381, Phalanx 1049, Wedge 1125. In the
Lite and Reduce motion columns every tell mark that shows in the normal column shows too; side by side at sheet scale
the three columns differ only in small effects (dust, puffs), so neither mode hides a tell.

## Tools

`tools/` holds the scripts that made the frames, for the next run (they ran from a scratch folder next to the repo
and are not part of the build): `lib.mjs` (open a build, stage a battle, log the beat events), `shots.mjs` (shots and
picks), `scan.mjs` (seed scan for a beat), `capture.mjs` (the matrix), `sheet.py` and `contact.py` (sheets),
`serve.mjs` (static server for `dist-preview`), `details.mjs` and `classes.mjs` (card detail sweep), `wpprobe.mjs`
(War Path tip), `evidence.py` and `evidence2.py` (the review images). Paths inside them point at the scratch folder and localhost ports
of that run.
