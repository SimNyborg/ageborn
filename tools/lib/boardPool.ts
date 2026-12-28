/**
 * Plays leaderboard jobs in process or on a `worker_threads` pool (the L0 tools: `boardSweep.ts`, `boardDaily.ts`).
 * Jobs go out in small batches; results come back in job order, so a run is the same whatever the worker count.
 */
import { Worker } from 'node:worker_threads';
import { playBoardJob, type BoardJob, type BoardJobResult } from './boardPlay';

type Message = { type: 'ready' } | { type: 'results'; results: BoardJobResult[] } | { type: 'error'; error: string };

/** Jobs per message: big enough to keep the threads busy, small enough for an even finish. */
const BATCH = 8;

export async function runBoardJobs(jobs: readonly BoardJob[], workers: number, onProgress?: (done: number, total: number) => void): Promise<BoardJobResult[]> {
  const results = new Array<BoardJobResult | undefined>(jobs.length);
  const indexOf = new Map<number, number>(jobs.map((j, i) => [j.id, i]));
  if (indexOf.size !== jobs.length) throw new Error('boardPool: job ids must be unique');
  let done = 0;
  const put = (r: BoardJobResult): void => {
    const i = indexOf.get(r.id);
    if (i === undefined) throw new Error(`boardPool: unknown job ${r.id}`);
    results[i] = r;
    done += 1;
    onProgress?.(done, jobs.length);
  };
  if (workers <= 1) {
    for (const j of jobs) put(playBoardJob(j));
  } else {
    const entry = new URL('./boardWorker.ts', import.meta.url).href;
    const boot = new URL('./worker-boot.mjs', import.meta.url);
    let next = 0;
    const pool: Worker[] = [];
    try {
      await new Promise<void>((resolve, reject) => {
        let live = Math.min(workers, Math.ceil(jobs.length / BATCH));
        if (live === 0) resolve();
        const feed = (w: Worker): void => {
          if (next >= jobs.length) {
            live -= 1;
            void w.terminate();
            if (live === 0) resolve();
            return;
          }
          w.postMessage(jobs.slice(next, next + BATCH));
          next += BATCH;
        };
        for (let i = 0; i < live; i += 1) {
          const w = new Worker(boot, { workerData: { entry } });
          pool.push(w);
          w.on('message', (m: Message) => {
            try {
              if (m.type === 'ready') feed(w);
              else if (m.type === 'results') {
                for (const r of m.results) put(r);
                feed(w);
              } else reject(new Error(`boardPool: worker failed: ${m.error}`));
            } catch (e) {
              reject(e instanceof Error ? e : new Error(String(e)));
            }
          });
          w.on('error', reject);
        }
      });
    } finally {
      await Promise.all(pool.map((w) => w.terminate()));
    }
  }
  const missing = results.findIndex((r) => r === undefined);
  if (missing >= 0) throw new Error(`boardPool: job ${missing} returned no result`);
  return results as BoardJobResult[];
}
