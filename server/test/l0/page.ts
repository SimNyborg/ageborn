/** The L0 page bundle: the verifier and the recorder in a browser (`l0.ts` loads it into each engine). */
import { engine } from '../../shared/engine';
import { checkRuns, recordRuns, type RecordedRun, type RecordOptions } from './runs';

(globalThis as unknown as { L0: unknown }).L0 = {
  contentHash: engine.content.hash,
  simVersion: engine.simVersion,
  record: (n: number, o: RecordOptions) => recordRuns(engine, n, o),
  check: (runs: RecordedRun[]) => checkRuns(engine, runs),
};
