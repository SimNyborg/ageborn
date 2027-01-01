# Request (LEVEL-STEP → the orchestrator and the owner of the phase B switch-on): an owner preview of phase B

**From:** LEVEL-STEP, 2027-01-01. **Status:** sketch only; the orchestrator said yes in principle and asked that nothing
is built until the phase B switch-on is prepared (`docs/feedback/level-step.md`, READY 0e92a5f0).

## The problem
`DEPTH_B_LIVE` (`src/core/depthB.ts`) is a plain constant read by `ai`, `content` and `meta`. Those layers are pure
(DESIGN B2/B3): no DOM, no URL, so the dev URL switches (`sigSwitch.ts`, `mintSwitch.ts`, `pathsSwitch.ts`) cannot reach
it, and the owner has no way to try phase B on a phone before the switch-on.

## The sketch
A build constant, as `__AGEBORN_OWNER_PREVIEW__` already is (`vite.config.ts` line ~111, `src/app/devSwitches.ts`):

```ts
// src/core/depthB.ts
declare const __AGEBORN_DEPTH_B_PREVIEW__: boolean;
export const DEPTH_B_LIVE: boolean = __AGEBORN_DEPTH_B_PREVIEW__; // false in the live build, the dev server and tests
```

`vite.config.ts` defines `__AGEBORN_DEPTH_B_PREVIEW__` as `true` only for the owner preview build (`--mode preview`,
served at `/ageborn/preview/`), and `vitest.config.ts` defines it as `false`, as it does for the preview flag.

- **Determinism holds:** the value is fixed at build time, so every module of one build sees the same switch; replays,
  seeds and the sim stay pure. The live build inlines `false` and its output is unchanged (check: the live bundle's
  hash before and after).
- **Content hash:** `economy.levelStepBp` follows the switch, so the preview build's content hash differs from live.
  Saves and replays made on the preview must stay on the preview origin path (the preview already keeps its own
  storage, `ownerPreviewStorage.ts`).
- **Scope, the cost the orchestrator named:** everyone who opens the preview plays the whole of phase B (AI tiers,
  floor, +3% level step, the level step), next to features that have their own URL flag. Alternative if that is too
  broad: a second preview mode (`--mode preview-depth-b`, its own path such as `/ageborn/preview-b/`).
- **Tests to add with it:** the constant is `false` in the test build; a build check that the live bundle contains no
  phase B branch text that only the switch reaches (as the preview-chunk tests do).
