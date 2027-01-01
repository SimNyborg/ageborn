/**
 * Item 58 change 3 step 6, level-step round 1: a found player's level pill with the level step's gap ("Average level
 * 10.0" and "2 above the arena", the widest the game shows) stays at least 8 px clear of the VS emblem and inside the
 * screen at 667x375, 844x340, 844x390 and 1280x720.
 *
 * `DEPTH_B_LIVE` is a build constant and off, so the gap never renders in this build. The spec gives the found player's
 * real pill the markup VsScreen's `FoundLevel` renders with the switch on (`src/ui/screens/vs/levelStepOn.test.tsx`
 * checks that markup), so it measures the real CSS on the real card.
 */
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { width: 667, height: 375 },
  { width: 844, height: 340 },
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
] as const;

for (const vp of VIEWPORTS) {
  test(`the found player's level gap clears the VS emblem at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("./?dev=1&hold=1#screens/vs-player/mid/fill");
    await page.addStyleTag({
      content: "[data-testid=screens-toolbar]{display:none!important}",
    });
    const pill = page.getByTestId("vs-foe-level");
    await pill.waitFor({ state: "visible", timeout: 30_000 });
    await pill.evaluate((el) => {
      el.setAttribute("class", "vs__level vs__level--gap");
      el.innerHTML =
        '<span class="vs__level-n">Average level 10.0</span><span class="vs__gap" data-testid="vs-foe-gap"><span class="vs__gap-sep" aria-hidden="true"> · </span>2 above the arena</span>';
    });
    // the emblem's slam and the cards' pop end by about 1 s
    await page.waitForTimeout(1500);
    const emblem = await page.locator(".vs__emblem").boundingBox();
    const box = await pill.boundingBox();
    expect(emblem).not.toBeNull();
    expect(box).not.toBeNull();
    const clear = box!.x - (emblem!.x + emblem!.width);
    expect(
      clear,
      `pill ${JSON.stringify(box)} emblem ${JSON.stringify(emblem)}`,
    ).toBeGreaterThanOrEqual(8);
    expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width);
    // the pill keeps the level and the gap whole, each on one line at most
    const lines = await pill.evaluate((el) =>
      [...el.children].map((c) =>
        Math.round(
          c.getBoundingClientRect().height /
            parseFloat(getComputedStyle(c).lineHeight || "20"),
        ),
      ),
    );
    expect(lines.every((n) => n <= 1)).toBe(true);
    await page.screenshot({
      path: `test-results/level-step-vs-${vp.width}x${vp.height}.png`,
    });
  });
}
