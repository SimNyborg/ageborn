# Track HD report: the world HD tier (owner approved 2026-12-08)

- **Branch:** `hd` in `S/wt-hd`, from `main-ipy06f` b74a86e. **Look reference:** `AGEBORN_LOOK_REF=b74a86e`.
- **Brief:** `docs/art-round/hd-1.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/hd/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Done:** the pipeline (`render_hd.py`, `look_world.check_hd`, `render_world.install` installs the HD pair with every
  new render); 69 of the 104 world items have a proven, installed HD sheet (24 decorations, the bases of stone, bronze,
  gunpowder, medieval, industrial, modern and cosmic, 14 base skins, 26 turrets); the runtime (world atlas holds and
  landing, turret and base views with the cross-fade and the drop-back, the collapse's mask sheet, the atlas wiring, the
  memory kind `worldHd`, the governor's room `WORLD_HD_ROOM_BYTES` and `unitSheetBudget`); the tests
  (`src/visuals/test/worldHd.test.ts`, 22).
- **Off until the provider opts in:** `AtlasOptions.worldHd` defaults to off. The provider.ts change (pass `worldHd`,
  plan the unit sheets with `unitSheetBudget`, `sheetPlan().worldHd`, decorations' HD sheets, `openStage` in
  `showcaseLease`) waits for the orchestrator's yes (asked 21:08 and 21:45 UTC); the script is
  `S/hd/tools/apply_provider.py`.
- **Running:** the Blender batch for the other 35 items (`S/hd/bin/render-items.sh b1 ...`, log
  `S/hd/logs/render-b1.log`); the "before" memory runs on b74a86e (`S/hd/bin/before-pair.sh`: the memory spec's four wars
  at DPR 2, as they run today with Graphics Auto, then with High forced; logs `S/hd/logs/memhd-before-h*.log`).
- **Next:** the provider change once approved, the "after" build and memory runs, frame time through `quiet.sh`, the
  captures (`tools/art/scenarios/hd-world.json`).

## Tools (scratch)

- `S/hd/bin/build.sh <tree> <dist>`, `serve.sh start NAME:PORT | stop NAME` (ports 8182-8184, stopped by PID),
  `e2e_lock.sh` (as RUNTIME's: waits for no capture, quiet or e2e lock), `run-mem.sh NAME PORT` (the memory spec,
  Chromium, DPR 2), `inventory.py` (world sheets and earlier renders whose 1x equals the installed one).
- `S/hd/tools/*.py`: probes behind the HD check's design (team and colour at native density, game scale, halved).
