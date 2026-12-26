/**
 * The backdrop's cloud strips in a real WebGL renderer (POLISH-PERF D13, its review's FIX 1): a family's strip that is
 * destroyed while the backdrop's cached batch still lists it must not be bound on the next draw. The dev page
 * `?dev=1#cloudprobe` plays the minimal case (halves Medieval | Industrial with both strips in one batch, then the left
 * half to Industrial with nothing else in the backdrop changed); the Node tests cannot draw, so this is where it shows.
 */
import { expect, test } from '@playwright/test';

interface ProbeResult {
  error: string | null;
  before: string[];
  after: string[];
}

test('a released cloud strip is never drawn from a cached batch', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./?dev=1#cloudprobe');
  await page.waitForSelector('body[data-cloudprobe=ready]', { timeout: 60_000 });
  const run = (o: { unmarked?: boolean }): Promise<ProbeResult> => page.evaluate((x) => (window as unknown as { __cloudProbe: { run(o: unknown): Promise<ProbeResult> } }).__cloudProbe.run(x), o);
  const r = await run({});
  // both families' strips were drawn, the tower set's went, and the draws after it threw nothing
  expect(r.before).toEqual(['bank', 'tower']);
  expect(r.after).toEqual(['bank']);
  expect(r.error).toBeNull();
  // The same case with the backdrop's mark undone (the code before the fix) reached the bug when this test was written
  // (Pixi 8.21: "Cannot read properties of null (reading 'addressModeU')"). If it stops throwing, Pixi no longer keeps
  // such batches and the case above proves less: noted, not failed.
  const control = await run({ unmarked: true });
  if (control.error === null) test.info().annotations.push({ type: 'note', description: 'the unmarked control no longer throws: the cached-batch case may not be reached any more' });
  expect(errors).toEqual([]);
});
