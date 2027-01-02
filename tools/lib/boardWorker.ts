/**
 * Worker-thread entry for the leaderboard L0 tools (`boardPool.ts`). Loaded by `worker-boot.mjs` after the tsx loader
 * is registered; plays each board job it receives with the game's content.
 */
import { parentPort } from 'node:worker_threads';
import { playBoardJob, type BoardJob } from './boardPlay';

const port = parentPort;
if (!port) throw new Error('tools/lib/boardWorker.ts must run in a worker thread');

port.on('message', (jobs: BoardJob[]) => {
  try {
    port.postMessage({ type: 'results', results: jobs.map((j) => playBoardJob(j)) });
  } catch (e) {
    port.postMessage({ type: 'error', error: e instanceof Error ? (e.stack ?? e.message) : String(e) });
  }
});
port.postMessage({ type: 'ready' });
