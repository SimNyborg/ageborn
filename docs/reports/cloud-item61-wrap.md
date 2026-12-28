# Cloud report: item 61 wrap-up (ITEM61-WRAP)

Branch `item61-wrap`, from `origin/main-ipy06f` at `4acc4b59`. The job: finish what the merged item 61 packages (P2,
P3a, P3b, P4, P5, P6) left: requests to files no package owned, review nits, retired strings, DESIGN and ui-plan text,
and a before/after index for the owner. P1's area (battle HUD, Pause, first-battle onboarding) is not touched.

Measuring: the "before" build is `4acc4b59` served with `vite preview` on port 8462, the "after" build this branch on
8463; shots at 844x390, 1280x720 and 667x375 with Playwright (gallery routes, dev toolbar hidden), counts with
`tests/e2e/controls.ts`.

## Part 1: requests

| Request | Done |
|---|---|
| `i61-p2-shell-wins.md` | `shellTabs` passes `wins: unlockWins(save)`. The next locked tab reads "1/2 wins" in `home-unlock` (shot checked at 844x390). Unit assertion in `warPathModel.test.ts`. |
| `i61-p2-result-next.md` | P3b had not taken it (`router.go({ id: 'modeSelect' })` was still there). `nextBattle()` without a request now resets to Home only; the `ResultInfo.request` comment in `router.ts` says so. Unit test in `simple-result.test.tsx`. |
| `item61-p4-skin-options-tile.md` | Each owned skin option's button carries `data-tile`. Card detail at 1280x720: 6 chrome before, 4 after (Back, More stats, Craft copy, Upgrade; the two skins are tiles). `simple-army.spec.ts` now caps Card detail at 4 on both sizes. |
| `i61-p6-edgefade.md` | `useStripFade(selected, pick, resizeKey)` is exported from `components/Tabs.tsx` and runs both `Tabs` and General's part strip; the local `useEdgeFade` is deleted. `Tabs` gains the wheel-to-sideways scroll General had. The stacked small button is a `stacked` prop on `Button` (`.ui-btn--stack` in `theme.css`); Shuffle and Undo use it. Measured: Shuffle is 52x54 (face 52x43) at 844x390 and 1280x720 and 46x54 at 667x375 on both builds, and the shots match. |

Each request has a "Done" line at its top. Checks: typecheck, lint, `vitest src/ui tests/integrity` (123 files,
1,524 passed), e2e `simple-army`, `simple-customize`, `customize` (34 passed).
