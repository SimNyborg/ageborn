# Track HD report: the world HD tier (owner approved 2026-12-08)

- **Branch:** `hd` in `S/wt-hd`, from `main-ipy06f` b74a86e. **Look reference:** `AGEBORN_LOOK_REF=b74a86e`.
- **Brief:** `docs/art-round/hd-1.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/hd/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Done (uncommitted at the time of writing, then WIP-committed):** the pipeline (`render_hd.py`, `look_world.check_hd`,
  `render_world.install` installs the HD pair with every new render), the runtime's world atlas, turret and base views,
  the collapse's mask sheet, the atlas wiring, the memory kind `worldHd`, the tests (`src/visuals/test/worldHd.test.ts`).
- **Waiting:** the orchestrator's yes for the provider.ts diff (asked 21:08 UTC: the governor counts the world HD sheets,
  decorations load their HD sheets, `sheetPlan().worldHd`).
- **Running:** the memory e2e "before" on b74a86e (`S/hd/bin/e2e_lock.sh` -> `S/hd/bin/run-mem.sh before 8182`, log
  `S/hd/logs/e2e-before.log` and `S/hd/logs/mem-before-*.log`), queued behind RUNTIME's quiet lock.
- **Next:** install the 65 HD sheets proven from earlier renders (`render_hd.py from`), render the other 39 items
  (`render_hd.py render` through `blender_run.sh HD`), regenerate `worldHdSheets.gen.ts`, measure after, captures.

## Tools (scratch)

- `S/hd/bin/build.sh <tree> <dist>`, `serve.sh start NAME:PORT | stop NAME` (ports 8182-8184, stopped by PID),
  `e2e_lock.sh` (as RUNTIME's: waits for no capture, quiet or e2e lock), `run-mem.sh NAME PORT` (the memory spec,
  Chromium, DPR 2), `inventory.py` (world sheets and earlier renders whose 1x equals the installed one).
- `S/hd/tools/*.py`: probes behind the HD check's design (team and colour at native density, game scale, halved).
