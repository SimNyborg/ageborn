/**
 * TEMPORARY probe (album-crash): does WebKit's content process crash when the page makes and drops many small 2D
 * canvases the way the portraits do (a fresh canvas pair per full-size portrait, drawn, encoded with toDataURL, then
 * left to the garbage collector), next to the page's WebGL canvas? Runs in the open Card Album. Variants: `gpu` (the
 * default 2D context, as the portraits use today), `cpu` (`willReadFrequently`, a CPU-backed context), `reuse` (one
 * scratch canvas pair for every portrait). Removed before the fix is handed in.
 */
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { pastOnboarding } from './helpers';

/** The largest WebKit web process or Chromium renderer below this worker (MB resident, anon), or ''. */
function content(): string {
  const parent = new Map<string, string>();
  for (const pid of fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
    try {
      const st = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
      parent.set(pid, st.slice(st.lastIndexOf(')') + 2).split(' ')[1] ?? '');
    } catch {
      /* gone */
    }
  }
  const me = String(process.pid);
  let best = { rss: 0, anon: 0 };
  for (const pid of parent.keys()) {
    let below = false;
    for (let p = parent.get(pid), n = 0; p !== undefined && p !== '0' && n < 32; p = parent.get(p), n++) if (p === me) below = true;
    if (!below) continue;
    try {
      const comm = fs.readFileSync(`/proc/${pid}/comm`, 'utf8').trim();
      const web = /WebProces/.test(comm) || (/chrome|headless_shell/.test(comm) && fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').includes('--type=renderer'));
      if (!web) continue;
      const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
      const rss = Number(/VmRSS:\s+(\d+)/.exec(st)?.[1] ?? 0) / 1024;
      if (rss > best.rss) best = { rss, anon: Number(/RssAnon:\s+(\d+)/.exec(st)?.[1] ?? 0) / 1024 };
    } catch {
      /* gone */
    }
  }
  return `${Math.round(best.rss)}/${Math.round(best.anon)} MB`;
}

test.describe.configure({ timeout: 300_000 });

for (const variant of ['gpu', 'cpu', 'reuse'] as const) {
  test(`canvas stress ${variant}`, async ({ page }) => {
    const name = `${test.info().project.name} ${variant} r${test.info().repeatEachIndex}`;
    let crashed = false;
    page.on('crash', () => {
      crashed = true;
      console.log(`[stress] ${name} CRASH`);
    });
    await page.setViewportSize({ width: 844, height: 390 });
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('tab-progress').click();
    await page.getByTestId('progress-album').click();
    await expect(page.getByTestId('dex')).toBeVisible();
    await page.waitForTimeout(3_000);
    const t0 = Date.now();
    let done = 0;
    for (let round = 0; round < 30 && !crashed; round++) {
      const r = await page
        .evaluate(async (v: string) => {
          const w = window as unknown as { __keep?: string[]; __scratch?: [HTMLCanvasElement, CanvasRenderingContext2D, HTMLCanvasElement, CanvasRenderingContext2D] };
          const src = Array.from(document.images).find((im) => im.complete && im.naturalWidth > 0) ?? null;
          const opts = v === 'cpu' ? { willReadFrequently: true } : undefined;
          const pair = (): [HTMLCanvasElement, CanvasRenderingContext2D, HTMLCanvasElement, CanvasRenderingContext2D] => {
            const a = document.createElement('canvas');
            const b = document.createElement('canvas');
            return [a, a.getContext('2d', opts)!, b, b.getContext('2d', opts)!];
          };
          let n = 0;
          for (let i = 0; i < 40; i++) {
            const size = 128 + 16 * (i % 4);
            const p = v === 'reuse' ? (w.__scratch ??= pair()) : pair();
            const [main, ctx, team, tc] = p;
            main.width = main.height = size;
            team.width = team.height = size;
            tc.fillStyle = '#3366ff';
            if (src) tc.drawImage(src, 0, 0, size, size);
            tc.globalCompositeOperation = 'multiply';
            tc.fillRect(0, 0, size, size);
            ctx.fillStyle = '#884422';
            ctx.fillRect(0, 0, size, size);
            ctx.drawImage(team, 0, 0);
            if (src) ctx.drawImage(src, 8, 8, size - 16, size - 16);
            const url = main.toDataURL('image/png');
            (w.__keep ??= []).push(url);
            if (w.__keep.length > 50) w.__keep.shift();
            n++;
          }
          // garbage, so the collector runs and finalizes the dropped canvases
          let junk: unknown[] = [];
          for (let k = 0; k < 40; k++) junk.push(new Array(65536).fill(k));
          junk = [];
          await new Promise((res) => requestAnimationFrame(() => res(null)));
          return n + junk.length;
        }, variant)
        .catch((e: unknown) => {
          console.log(`[stress] ${name} round ${round} failed: ${String(e).split('\n')[0]}`);
          return -1;
        });
      if (r < 0) break;
      done += r;
      if (round % 5 === 4) console.log(`[stress] ${name} round ${round + 1}: content ${content()}`);
      // a chip jump between rounds, as the album's own work in between
      await page
        .getByTestId(`dex-chip-${['industrial', 'bronze', 'future', 'stone'][round % 4]}`)
        .click({ timeout: 20_000 })
        .catch(() => undefined);
    }
    console.log(`[stress] ${name}: ${done} portraits-like drawings in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${crashed ? 'CRASHED' : 'no crash'}`);
    expect(crashed).toBe(false);
  });
}
