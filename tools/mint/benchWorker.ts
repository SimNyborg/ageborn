/** Worker-thread entry for the Mint's B3 bench (`bench.ts`): records and times one battle in this fresh isolate. */
import { parentPort, workerData } from 'node:worker_threads';
import { content } from '../../src/content';
import { mintContentFor } from '../../src/content/mint';
import { mintBenchBattle, type MintBenchTask } from './bench';

const port = parentPort;
if (!port) throw new Error('tools/mint/benchWorker.ts must run in a worker thread');
const { task } = workerData as { task: MintBenchTask };
try {
  port.postMessage({ row: mintBenchBattle(task, content, task.id === 'mint' ? mintContentFor() : content) });
} catch (e) {
  port.postMessage({ error: e instanceof Error ? (e.stack ?? e.message) : String(e) });
}
