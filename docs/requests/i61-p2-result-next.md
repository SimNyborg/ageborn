**Done (ITEM61-WRAP, 2026-12-28):** P3b had not taken it; `nextBattle()` without a request now resets to Home only (unit test in `simple-result.test.tsx`).

# Request (item 61 P2 → P3b, Result): "Next battle" with no match request should go Home, not to Mode select

**From:** cloud builder ITEM61-P2, 2026-12-27. **To:** P3b (owner of `src/ui/screens/result/**`).

Item 61 P2 turned `modeSelect` into the Skirmish setup alone (the mode cards are gone; Home's Modes panel selects every mode). `ResultScreen.tsx` `nextBattle()` still does this when the Result has no `info.request`:

```ts
if (!req) {
  router.reset({ id: 'home' });
  router.go({ id: 'modeSelect' });
  return;
}
```

That now lands on the Skirmish setup, which is not what "Next battle" means for a match that had no request (a replay or a dev route). Please drop the `router.go` line so it goes Home, where Battle starts the selected mode:

```ts
if (!req) {
  router.reset({ id: 'home' });
  return;
}
```

No string changes. The case is rare in play (every real match carries its request), so this is not urgent, but the old line now points at the wrong screen.
