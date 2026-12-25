/**
 * The L0 CPU probe (item 41 design 8.1, criterion 2), for one run on the owner's account before L1 goes live. It
 * answers the one question local measurements cannot: how much CPU one Durable Object request may use on Workers Free
 * (the docs say 30 s in one place and 10 ms in another). A request runs `checks` board checks of a run with no player
 * input (the opponent wins in about 2,400 ticks: about 0.06 s of CPU in Node) in one Durable Object request and
 * answers `ok`; when the limit is lower, Cloudflare ends the request with "exceeded CPU" instead. A real run is 2-5
 * times longer (L0: 0.25-0.5 s mean, 1.3 s at most).
 *
 *   GET /?checks=1   about 0.06 s: ok rules out a 10 ms limit
 *   GET /?checks=8   about 0.5 s: ok means a mean Warlord check fits in one request (branch 1)
 *   GET /?spin=5     a 5 ms loop: a 10 ms limit passes this and fails checks=1
 *
 * Deploy only by hand, only for the probe, then delete it: `npx wrangler deploy -c probe.wrangler.toml`, the calls
 * above, `npx wrangler delete -c probe.wrangler.toml`. It holds no data and no secret.
 */
import { DurableObject } from 'cloudflare:workers';
import { version } from '../shared/engine';

interface Env {
  PROBE: DurableObjectNamespace<ProbeDO>;
}

export class ProbeDO extends DurableObject<Env> {
  run(checks: number, spinMs: number): { ok: true; checks: number; ticks: number; spinMs: number } {
    let ticks = 0;
    for (let i = 0; i < checks; i += 1) {
      const c = version.check(version.setup('2027-01-10', 'warlord', 1000 + i), []);
      c.run();
      ticks += c.result().ticks;
    }
    // a deterministic spin calibrated in Node: about 1 ms per 150k iterations of this loop (Node 22, warm)
    let x = 0;
    for (let i = 0; i < spinMs * 150_000; i += 1) x = (x * 31 + i) | 0;
    return { ok: true, checks, ticks, spinMs: x === 0.5 ? -1 : spinMs };
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const checks = Math.min(8, Math.max(0, Number(url.searchParams.get('checks') ?? '1') | 0));
    const spin = Math.min(1000, Math.max(0, Number(url.searchParams.get('spin') ?? '0') | 0));
    try {
      const r = await env.PROBE.get(env.PROBE.idFromName('probe')).run(checks, spin);
      return Response.json(r);
    } catch (e) {
      return Response.json({ ok: false, error: String((e as Error)?.message ?? e) }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
