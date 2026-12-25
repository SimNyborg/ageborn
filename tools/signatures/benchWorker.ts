/**
 * Worker-thread entry for G9's bench (`bench.ts`, booted by `../lib/worker-boot.mjs`): records and times one battle
 * in this fresh isolate and posts its row. The contents are built here from the inherited environment
 * (`AGEBORN_SIGNATURES`, and the patch when set): the drop's, and its reference, which `sim-cli bench` times the
 * reference battle on (`referenceContent`: the live content for drop 1, drop n - 1's for a later drop; until
 * 2026-12-24 the worker built the live content, so drop 2's reference battle refused to run), so the JIT sees no
 * other content.
 */
import { parentPort, workerData } from 'node:worker_threads';
import { patchedGameContent } from '../lib/patch';
import { referenceContent, signatureDrop } from '../lib/signatures';
import { benchBattle, type BenchTask } from './bench';

const port = parentPort;
if (!port) throw new Error('tools/signatures/benchWorker.ts must run in a worker thread');
const { task } = workerData as { task: BenchTask };
try {
  port.postMessage({ row: benchBattle(task, referenceContent(signatureDrop()), patchedGameContent()) });
} catch (e) {
  port.postMessage({ error: e instanceof Error ? (e.stack ?? e.message) : String(e) });
}
