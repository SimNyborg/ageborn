# ECON-MEASURE → tools/lib/patch.ts owner: the pace step in the patch cache key

**From:** ECON-MEASURE (2026-12-28, round 1 review item 6). **To:** the owner of `tools/lib/patch.ts`.
**Status:** open, small.

`patchedGameContent()` caches the patched content under a key built from the drop, merge, Mint, paths switch, bot
option and patch file (`tools/lib/patch.ts:61`). The upgrade-paths overlay now also takes a pace step
(`AGEBORN_UPGRADES_PACE`, read by `upgradesPace()` in `tools/lib/upgrades.ts`), which `withUpgrades` picks up from the
env. Without the pace in the key, a process that changes the env between two `--patch` calls would get the first
call's content back. No tool does that today (the env is set once before any content loads), so no measurement is
wrong, but the key should say everything the content depends on.

Proposed change, one line:

```ts
const key = `${drop}|${merged ? 'm15' : ''}|${mint ? 'mint' : ''}|${paths ? 1 : 0}|${bot ?? ''}|${upgradesPace() ?? ''}|${file}`;
```

with `upgradesPace` imported from `./upgrades`. A test in `tools/test/upgrades.switch.test.ts` could set a patch
file, read the content, set `AGEBORN_UPGRADES_PACE=fullWar`, and expect a different hash.
