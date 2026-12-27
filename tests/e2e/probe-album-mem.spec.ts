/**
 * TEMPORARY probe (album-crash): the Card Album's memory, step by step, in the page's content process (WebKit's web
 * process or a Chromium renderer, from /proc) and in the page (portrait cache, images, data URL bytes in the DOM).
 * Removed before the fix is handed in.
 */
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

function ownWeb(): { pid: string; comm: string }[] {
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
  const below = (pid: string): boolean => {
    for (let p = parent.get(pid), n = 0; p !== undefined && p !== '0' && n < 32; p = parent.get(p), n++) if (p === me) return true;
    return false;
  };
  const out: { pid: string; comm: string }[] = [];
  for (const pid of parent.keys()) {
    if (!below(pid)) continue;
    try {
      const comm = fs.readFileSync(`/proc/${pid}/comm`, 'utf8').trim();
      const web = /WebProces/.test(comm) || (/chrome|headless_shell/.test(comm) && fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').includes('--type=renderer'));
      if (web) out.push({ pid, comm });
    } catch {
      /* gone */
    }
  }
  return out;
}

function rssOf(pid: string): { rss: number; anon: number; pid: string } {
  const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
  return { pid, rss: Number(/VmRSS:\s+(\d+)/.exec(st)?.[1] ?? 0) / 1024, anon: Number(/RssAnon:\s+(\d+)/.exec(st)?.[1] ?? 0) / 1024 };
}

function top(): { rss: number; anon: number; pid: string } | null {
  let t: { rss: number; anon: number; pid: string } | null = null;
  try {
    for (const p of ownWeb()) {
      try {
        const m = rssOf(p.pid);
        if (!t || m.rss > t.rss) t = m;
      } catch {
        /* gone */
      }
    }
  } catch {
    /* no /proc */
  }
  return t;
}

function smaps(pid: string): string {
  const kb: Record<string, number> = { heap: 0, arena: 0, big: 0, anon: 0, shmem: 0, file: 0 };
  let arenas = 0;
  let bigs = 0;
  let cur: { aligned: boolean; name: string; size: number; rss: number } | null = null;
  const done = (): void => {
    if (!cur || cur.rss === 0) return;
    const n = cur.name;
    if (n === '[heap]') kb['heap']! += cur.rss;
    else if (/^\/memfd:|^\/dev\/shm|SYSV|^\[anon_shmem/.test(n)) kb['shmem']! += cur.rss;
    else if (n === '' && cur.aligned) {
      kb['arena']! += cur.rss;
      arenas++;
    } else if (n === '' && cur.size >= 8 * 1024) {
      kb['big']! += cur.rss;
      bigs++;
    } else if (n === '' || n.startsWith('[')) kb['anon']! += cur.rss;
    else kb['file']! += cur.rss;
  };
  try {
    for (const line of fs.readFileSync(`/proc/${pid}/smaps`, 'utf8').split('\n')) {
      const head = /^([0-9a-f]+)-[0-9a-f]+ \S+ \S+ \S+ \d+\s*(.*)$/.exec(line);
      if (head) {
        done();
        cur = { aligned: parseInt((head[1] ?? '1').slice(-7), 16) % 0x4000000 === 0, name: (head[2] ?? '').trim(), size: 0, rss: 0 };
        continue;
      }
      const f = /^(Size|Rss):\s+(\d+) kB/.exec(line);
      if (f && cur) cur[f[1] === 'Size' ? 'size' : 'rss'] = Number(f[2]);
    }
    done();
    const threads = /Threads:\s+(\d+)/.exec(fs.readFileSync(`/proc/${pid}/status`, 'utf8'))?.[1] ?? '?';
    const m = (k: string): number => Math.round((kb[k] ?? 0) / 1024);
    return `heap ${m('heap')}, arenas ${arenas} (${m('arena')}), big ${bigs} (${m('big')}), anon ${m('anon')}, shmem ${m('shmem')}, file ${m('file')}, thr ${threads}`;
  } catch {
    return 'smaps n/a';
  }
}

async function pageFacts(page: Page): Promise<string> {
  return page
    .evaluate(() => {
      const imgs = Array.from(document.images);
      let dataBytes = 0;
      let data = 0;
      let blob = 0;
      let decodedPx = 0;
      const sizes = new Map<number, number>();
      for (const im of imgs) {
        const s = im.currentSrc || im.src;
        if (s.startsWith('data:')) {
          data++;
          dataBytes += s.length;
        } else if (s.startsWith('blob:')) blob++;
        if (im.complete && im.naturalWidth > 0) {
          decodedPx += im.naturalWidth * im.naturalHeight;
          sizes.set(im.naturalWidth, (sizes.get(im.naturalWidth) ?? 0) + 1);
        }
      }
      const dev = (window as unknown as { __agebornDev?: { memory?: () => { total?: number; portraits?: { bytes?: number; peak?: number; evictions?: number } } } }).__agebornDev;
      const mem = dev?.memory?.();
      const p = mem?.portraits;
      const tiles = document.querySelectorAll('.dex-tile').length;
      const sz = [...sizes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w, n]) => `${w}px x${n}`).join(' ');
      return `imgs ${imgs.length} (data ${data}, ${(dataBytes / 1e6).toFixed(1)} MB; blob ${blob}; decoded ${((decodedPx * 4) / 1e6).toFixed(1)} MB; ${sz}); tiles ${tiles}; canvases ${document.querySelectorAll('canvas').length}; portraitCache ${p ? `${((p.bytes ?? 0) / 1e6).toFixed(1)} MB (peak ${((p.peak ?? 0) / 1e6).toFixed(1)}, evict ${p.evictions ?? 0})` : 'n/a'}; images total ${((mem?.total ?? 0) / 1e6).toFixed(1)} MB`;
    })
    .catch((e: unknown) => `page n/a: ${String(e).split('\n')[0]}`);
}

test.describe.configure({ timeout: 900_000 });

/** CSS overrides that switch one album feature off, to see what each costs in the content process. */
const VARIANTS: Record<string, string> = {
  base: '',
  'no-anim': '.dex-tile, .dex-tile * { animation: none !important; transition: none !important }',
  'no-filter': '.dex *, .dex *::before, .dex *::after { filter: none !important }',
  'no-img': '.dex img { display: none !important }',
  'all-off': '.dex-tile, .dex-tile * { animation: none !important; transition: none !important } .dex *, .dex *::before, .dex *::after { filter: none !important } .dex img { display: none !important }',
};

function sampler(name: string): { stop: () => void; peak: () => number } {
  const samples: string[] = [];
  let peak = 0;
  const t0 = Date.now();
  const timer = setInterval(() => {
    const t = top();
    if (!t) return;
    peak = Math.max(peak, t.rss);
    samples.push(`${((Date.now() - t0) / 1000).toFixed(1)}s ${Math.round(t.rss)}/${Math.round(t.anon)}`);
    if (samples.length > 40) samples.shift();
  }, 250);
  return {
    peak: () => peak,
    stop: () => {
      clearInterval(timer);
      console.log(`[albummem] ${name} end; peak ${Math.round(peak)} MB; last samples: ${samples.slice(-6).join(', ')}`);
    },
  };
}

async function logStep(page: Page, name: string, step: string, peak: number): Promise<void> {
  const t = top();
  console.log(`[albummem] ${name} ${step}: content ${t ? `${Math.round(t.rss)} MB (anon ${Math.round(t.anon)}) peak ${Math.round(peak)}; ${smaps(t.pid)}` : 'n/a'}; ${await pageFacts(page)}`);
}

async function openAlbum(page: Page): Promise<void> {
  await page.getByTestId('tab-progress').click();
  await page.getByTestId('progress-album').click();
  await expect(page.getByTestId('dex')).toBeVisible();
}

async function goHome(page: Page): Promise<void> {
  const back = page.getByRole('button', { name: 'Back' }).first();
  if (await back.isVisible()) await back.click();
  await page.getByTestId('tab-battle').first().click();
  await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
}

for (const [variant, css] of Object.entries(VARIANTS)) {
  test(`album memory probe variant ${variant}`, async ({ page }) => {
    const name = `${test.info().project.name} ${variant} r${test.info().repeatEachIndex}`;
    if (css) await page.addInitScript((c: string) => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = c; document.head.appendChild(st); }), css);
    page.on('crash', () => console.log(`[albummem] ${name} CRASH`));
    const s = sampler(name);
    try {
      await page.setViewportSize({ width: 844, height: 390 });
      await pastOnboarding(page);
      await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(3_000);
      await logStep(page, name, 'home', s.peak());
      await openAlbum(page);
      await page.waitForTimeout(4_000);
      await logStep(page, name, 'album open +4s', s.peak());
      const ages = await page.locator('[data-dex-chip]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['dexChip']!));
      for (const age of [...ages, ...[...ages].reverse()]) {
        await page.getByTestId(`dex-chip-${age}`).click({ timeout: 30_000 });
        await page.waitForTimeout(1_500);
      }
      await logStep(page, name, 'jumps there and back', s.peak());
      await goHome(page);
      await page.waitForTimeout(4_000);
      await logStep(page, name, 'home again +4s', s.peak());
    } finally {
      s.stop();
    }
  });
}

test('album memory probe visits', async ({ page }) => {
  const name = `${test.info().project.name} visits r${test.info().repeatEachIndex}`;
  page.on('crash', () => console.log(`[albummem] ${name} CRASH`));
  const s = sampler(name);
  try {
    await page.setViewportSize({ width: 844, height: 390 });
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(3_000);
    await logStep(page, name, 'home', s.peak());
    for (let v = 1; v <= 8; v++) {
      await openAlbum(page);
      await page.waitForTimeout(1_500);
      for (const age of ['industrial', 'bronze', 'future', 'medieval']) {
        await page.getByTestId(`dex-chip-${age}`).click({ timeout: 30_000 });
        await page.waitForTimeout(1_200);
      }
      await logStep(page, name, `visit ${v} in album`, s.peak());
      await goHome(page);
      await page.getByTestId('tab-customize').first().click();
      await page.waitForTimeout(2_500);
      await goHome(page);
      await page.waitForTimeout(2_000);
      await logStep(page, name, `visit ${v} home after customize`, s.peak());
    }
  } finally {
    s.stop();
  }
});
