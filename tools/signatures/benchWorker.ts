/**
 * Worker-thread entry for G9's bench (`bench.ts`, booted by `../lib/worker-boot.mjs`): records and times one battle
 * in this fresh isolate and posts its row. The contents are built here: the live content, and the drop's from the
 * inherited environment (`AGEBORN_SIGNATURES`, and the patch when set), so the JIT sees no other content.
 */
import { parentPort, workerData } from 'node:worker_threads';
import { content as live } from '../../src/content';
import { patchedGameContent } from '../lib/patch';
import { benchBattle, type BenchTask } from './bench';

const port = parentPort;
if (!port) throw new Error('tools/signatures/benchWorker.ts must run in a worker thread');
const { task } = workerData as { task: BenchTask };
try {
  port.postMessage({ row: benchBattle(task, live, patchedGameContent()) });
} catch (e) {
  port.postMessage({ error: e instanceof Error ? (e.stack ?? e.message) : String(e) });
}
