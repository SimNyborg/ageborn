# Request: rename `services.quitSkirmish` to what it does now (`leaveTraining`)

- **From:** item 61 P1 (Pause: one way out per match; `docs/design-history/item61/simplicity-plan.md`, P1 "Pause").
- **Why:** Quit Skirmish is gone from Pause. The only caller of `UiServices.quitSkirmish` is now Pause's **Leave battle**
  in a training match (mode `tutorial`), which goes back without a result (`controller.quit()`, the onboarding step
  unchanged). The name says Skirmish, so it misleads. P1 does not own `src/ui/screens/services.ts`,
  `src/ui/screens/test/fakeServices.ts` (or wherever the fake lives) and the other callers, so it reused the old
  service and asks for the rename.
- **Change:** rename `quitSkirmish` to `leaveTraining` in the `UiServices` interface and its fakes; update its two
  users, `src/ui/screens/pause/PauseScreen.tsx` (`services.quitSkirmish()` in `onLeave`) and `src/app/metaUi.ts`
  (the service: `router.reset({ id: 'home' }); controller.quit();`), and the test that counts its calls
  (`src/ui/screens/test/interactions.test.tsx`, "a training match leaves by Leave battle"). No behaviour changes.
