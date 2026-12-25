# REV55-WORLD: review of FIX55-WORLD (item 55 audit 2, package 5.1, P1 WORLD)

Independent review of branch `fix55-world` against section 5.1 of `docs/design-history/item55-audit-2.md` and the
rules in 5.0. Sections are added newest last.

## fix55-world round 1: FIX

Reviewed commit: `36e9670f593b4698a7ed20b5290b8f70db9fafb0` (report section "Round 1", commit 36cb60b2).

### How I checked

- **Trial merge** onto current `origin/main-ipy06f` (e08ca62a, which already holds fix55-opponents) in a scratch
  worktree: clean, no conflicts. Nothing was pushed from it.
- **Static checks on the merge:** `npm run typecheck` clean, `npm run lint` clean.
- **Tests on the merge:** the whole vitest suite once (it includes the goldens and `tests/integrity`): 526 files
  passed, 1 skipped; 10,732 tests passed, 3 skipped, 0 failed (474 s, no timeouts).
- **Sim untouched:** the diff touches no file under `src/sim`, `src/ai`, `src/core`, `src/meta` or `src/content`,
  and no `package.json` or lockfile. `SIM_VERSION` is still `10.0.0`. 36 seeded bot-vs-bot matches (`tools/sim-cli.ts
  match`, seeds 1-12 across short, standard and full, each live and with `--signatures 1` and `--signatures 2`) give
  the same hash on the merge as on `main-ipy06f` (36 of 36), and the same as on the branch base b4be0cc0.
- **Captures** at 844x390 and 1280x720 on the merge and on `main-ipy06f`, side by side, through the dev capture page
  (`?dev=1#capture`): the Future and Moon seam on Tar Pits (the audit's F-01 view), Stone classic and Glacier Valley,
  Sabre Savanna with bots on (units against the verge), Bronze City Siege, Modern classic and Desert Airbase, Misty
  Moor, Skyway, Spire City (Future classic), Basalt Moon, Ringed Giant, Nebula Shipyard on Frostfang, and Medieval
  classic, Zeppelin Docks and Windmill Polder for the clouds. The walkout on the capsule bench
  (`?dev=1&bare=1&autotap=perfect#capsuleBench/legendary-first`), 40 frames at each size. No page errors.
- **Code read:** `ageGround.ts`, the backdrop view's ground and verge layers, `provider.beginMatch` and `sceneLease`,
  `walkout.ts`, `main.tsx`, `diorama.ts`, `ground.ts`, `sky.ts`.
- **Copy:** the diff adds no player-facing string and no i18n key. AI-tells pass (`ai-tells.md` Part 8) on every
  changed surface; its findings are FIX 1 and 2 and the nits.

### What holds

- **art-1, the ground (S1): fixed.** Each half stands on its age's ground and the two cross-fade at the seam
  (`r1-ground-seam-main-then-branch-844.jpg`: main above, the branch below; the Future city no longer stands on Tar
  Pits soil and the Moon base stands on its basalt dust). `AGE_GROUND` lives in `src/visuals/ageGround.ts`;
  `SCENE_GROUND` keeps the airbase on its apron and the shipyard on its deck, and the verge rule by ground kind is
  sound (no tar on a quay, no snow on a deck: the Frostfang shipyard is clean on the branch and snowy on main). The
  Tar Pits pools and bones moved to the back verge, behind the units' feet (`r1-tar-verge-units-844.jpg`).
  `beginMatch` keeps the opening looks' grounds and the arena's verge strip, and `release` keeps the grounds of the
  kept scenes. The builder's memory runs stay inside the 600 MB budget (I did not rerun the memory spec).
- **`main.tsx`:** the one line reads `controller.save.peek()` inside `createView`, so each battle takes the arena from
  the live save, with the boot arena as fallback.
- **art-11, the walkout: done.** The Legendary drops onto its own age's scene (Stone classic for the Mammoth
  Matriarch) from a stone plinth with a rarity inlay, under a shade that keeps the banners readable
  (`r1-walkout-844.jpg`, `r1-walkout-1280.jpg`). The scene loads during the plan beats and the painted strip stays
  as the fallback. Passing `arena: 'none'` instead of `AGE_GROUND[age]` is right now that the ground follows the age.
- **art-3, the moor hawthorn: done.** At 844x390 the trunk shows above the troop band and the crown is about 2:1,
  swept leeward; on main it was a horizontal caterpillar.
- **art-9, props: done.** Troy has ridge tents and a beached black ship in place of the yurt; the Stone hide tents
  have bound tops; the Modern planes have a narrower crown.
- **art-6, the Future skies: done.** Spire City is a clear daylight sky with a white, warm-bellied cumulus behind the
  arch; Skyway has saucer towers and the monorail at mid height. Ringed Giant (art-5) has a blue-grey void and a warm
  banded planet; the builder's reason for tans in place of saturated amber (the A11 team-colour rule) is sound.
- **Basalt Moon** keeps its void and violet, with the walkway and lander at the column's foot; the report's reason for
  the foot rather than the top holds.

### FIX

1. **S2. art-9: the cloud sets do not reach the clouds the audit named.** The audit's tell (F-09) is that "the same
   3D cloud masses recur in Medieval classic, Zeppelin Docks, Windmill Polder and Future classic". Those masses are
   painted into each scene's sky by the Blender sky scripts. The branch adds four runtime cloud sets in `sky.ts`
   instead, and those do not show in a battle: the report itself measures them above the frame at 16:9, and the
   scenes in question set `"clouds": 0.0` in their sky hints (`medieval.py:66`, `industrial.py:1580`, `gunpowder.py:1298`), so the runtime
   clouds are faded out over them anyway. The report's reason ("every shipped scene paints its own clouds") does not
   hold for the look: Medieval classic, Zeppelin Docks and Windmill Polder still show the same grey-bellied heap with
   the same lobes (`r1-cloud-masses-844.jpg`; Future classic now differs, thanks to the art-6 sky). **Fix:** give the
   painted skies the family sets the branch already defines for the runtime: towering cumulus for Medieval and
   Gunpowder, long flat banks for Industrial and Modern, and lenses for the Future, each family with two or three forms
   of its own. In practice that means new `sp.heap` shapes and parameters in `skies.py`, or in the scene scripts that
   paint these skies. Re-render the affected scenes and show those four plus one more per family side by side at
   844x390. The runtime sets can stay.
2. **S2. art-5: Nebula Shipyard still shares Basalt Moon's sky key.** The audit's tell is "one violet sky key used
   three times". On the branch, Ringed Giant has its own key, but the shipyard's void is the Moon's violet: sampled
   (55,39,84) against the Moon's (61,53,95), unchanged from main (`r1-cosmic-skies-844.jpg`: the Moon, the shipyard
   and Ringed Giant, top to bottom). The sodium lamps and the warmed deck are right, but the brief asks for "a hangar
   under warm sodium light", and at 844x390 the frame still reads as the Moon's sky over a warm floor. **Fix:** give
   the shipyard its own sky in `cosmic.py`, keeping the A11 colour rule. One way is a near-black, warm-neutral void,
   with a sodium haze rising off the deck behind the gantry, and the nebula smear dropped or cooled to grey. Another
   way is to roof the gantry so that it frames a lit hangar. Show the three Cosmic scenes side by side again (V5).

### Nits (optional)

- The Tar Pits pools at the verge are matte dark ovals at a nearly even spacing, about four per phone frame. At
  844x390 they still read as holes in the grass more than as tar. A wet highlight like the one the old pools had, and
  less regular spacing, would make them read as tar.
- The brief names "a capture test" for the contact sheet; the branch ships a hand-run tool (`tools/art/groundSheet.mjs`).
  Also, the committed `ground-sheet.jpg` predates art-6: its Future tile shows the old lilac Spire City. Regenerate it
  on the final tree before the owner looks at V2.
- `backdropPreview.ts` `groundLayer()` paints `stone_trail` for every age's code-painted stand-in. `AGE_GROUND[age]`
  would match the new rule while the strips load.
- In the walkout, the Legendary ends its victory pose on the plinth's back rim, half off the stone. Either land the
  pose in the middle of the plinth or step it clearly onto the ground beside it.
- The report's walkout captures are crops (990x720 and 554x390), not full frames.
