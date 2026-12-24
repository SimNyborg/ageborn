/**
 * The four Durable Object classes and the bindings-backed `Directory` (Cloudflare-only; the cores hold the logic).
 */
import { DurableObject } from 'cloudflare:workers';
import { AccountsCore } from './accounts';
import type { AccountsApi, DayApi, Directory, SeasonApi, VerifierApi } from './api';
import { DayBoardCore } from './dayBoard';
import { boardMode, limits, sliceTicks, type BoardVars } from './env';
import { HIDDEN } from './moderation';
import type { Difficulty } from './points';
import { SeasonCore } from './season';
import { CountingStore, type Store } from './store';
import { VerifierCore } from './verifier';
import { VERSIONS } from './versions';
import { VERIFIERS } from './rules';

export interface Env extends BoardVars {
  ACCOUNTS: DurableObjectNamespace<AccountsDO>;
  VERIFIER: DurableObjectNamespace<VerifierDO>;
  DAY: DurableObjectNamespace<DayBoardDO>;
  SEASON: DurableObjectNamespace<SeasonDO>;
}

/** Adds the object's name to every call (an object does not know its own name). */
function keyed<T extends object>(stub: unknown, key: string): T {
  return new Proxy({} as T, {
    get: (_t, m: string | symbol) =>
      typeof m !== 'string' || m === 'then'
        ? undefined
        : (i: object = {}) =>
            (stub as Record<string, (x: object) => Promise<unknown>>)[m]?.({
              ...i,
              key,
            }),
  });
}

function hashOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

export function directory(env: Env): Directory {
  return {
    accounts: () => env.ACCOUNTS.get(env.ACCOUNTS.idFromName('accounts')) as unknown as AccountsApi,
    day: (date: string, d: Difficulty) => keyed<DayApi>(env.DAY.get(env.DAY.idFromName(`${date}:${d}`)), `${date}:${d}`),
    season: (key: string) => keyed<SeasonApi>(env.SEASON.get(env.SEASON.idFromName(key)), key),
    verifier: (attempt: string) => env.VERIFIER.get(env.VERIFIER.idFromName(`v${hashOf(attempt) % VERIFIERS}`)) as unknown as VerifierApi,
  };
}

const store = (ctx: DurableObjectState): CountingStore => new CountingStore(ctx.storage as unknown as Store);

export class AccountsDO extends DurableObject<Env> {
  private readonly core: AccountsCore;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.core = new AccountsCore(store(ctx), { now: () => Date.now(), mode: boardMode(env), limits: limits(env) }, directory(env));
  }
  join(i: Parameters<AccountsCore['join']>[0]) {
    return this.core.join(i);
  }
  sign(i: Parameters<AccountsCore['sign']>[0]) {
    return this.core.sign(i);
  }
  leave(i: Parameters<AccountsCore['leave']>[0]) {
    return this.core.leave(i);
  }
  me(i: Parameters<AccountsCore['me']>[0]) {
    return this.core.me(i);
  }
  start(i: Parameters<AccountsCore['start']>[0]) {
    return this.core.start(i);
  }
  claimEnd(i: Parameters<AccountsCore['claimEnd']>[0]) {
    return this.core.claimEnd(i);
  }
  recordEnd(i: Parameters<AccountsCore['recordEnd']>[0]) {
    return this.core.recordEnd(i);
  }
  attemptState(i: Parameters<AccountsCore['attemptState']>[0]) {
    return this.core.attemptState(i);
  }
  report(u: Parameters<AccountsCore['report']>[0]) {
    return this.core.report(u);
  }
  state() {
    return this.core.state();
  }
  hide(i: Parameters<AccountsCore['hide']>[0]) {
    return this.core.hide(i);
  }
  async alarm() {
    await this.core.alarm();
  }
}

export class DayBoardDO extends DurableObject<Env> {
  private readonly core: DayBoardCore;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const dir = directory(env);
    this.core = new DayBoardCore(store(ctx), { now: () => Date.now(), mode: boardMode(env), hidden: HIDDEN }, dir.accounts, dir.season);
  }
  submit(i: Parameters<DayBoardCore['submit']>[0]) {
    return this.core.submit(i);
  }
  wouldPlace(i: Parameters<DayBoardCore['wouldPlace']>[0]) {
    return this.core.wouldPlace(i);
  }
  view(i: Parameters<DayBoardCore['view']>[0]) {
    return this.core.view(i);
  }
  row(i: Parameters<DayBoardCore['row']>[0]) {
    return this.core.row(i);
  }
  remove(i: Parameters<DayBoardCore['remove']>[0]) {
    return this.core.remove(i);
  }
  rename(i: Parameters<DayBoardCore['rename']>[0]) {
    return this.core.rename(i);
  }
  async alarm() {
    await this.core.alarm();
  }
}

export class SeasonDO extends DurableObject<Env> {
  private readonly core: SeasonCore;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const dir = directory(env);
    this.core = new SeasonCore(store(ctx), { now: () => Date.now(), mode: boardMode(env), hidden: HIDDEN }, dir.accounts, dir.season);
  }
  feed(i: Parameters<SeasonCore['feed']>[0]) {
    return this.core.feed(i);
  }
  view(i: Parameters<SeasonCore['view']>[0]) {
    return this.core.view(i);
  }
  row(i: Parameters<SeasonCore['row']>[0]) {
    return this.core.row(i);
  }
  remove(i: Parameters<SeasonCore['remove']>[0]) {
    return this.core.remove(i);
  }
  rename(i: Parameters<SeasonCore['rename']>[0]) {
    return this.core.rename(i);
  }
  archive(i?: Parameters<SeasonCore['archive']>[0]) {
    return this.core.archive(i);
  }
  async alarm() {
    await this.core.alarm();
  }
}

export class VerifierDO extends DurableObject<Env> {
  private readonly core: VerifierCore;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const dir = directory(env);
    this.core = new VerifierCore(
      store(ctx),
      {
        now: () => Date.now(),
        perf: () => performance.now(),
        versions: VERSIONS,
        sliceTicks: sliceTicks(env),
      },
      dir.accounts,
      dir.day,
    );
  }
  check(i: Parameters<VerifierCore['check']>[0]) {
    return this.core.check(i);
  }
  enqueue(i: Parameters<VerifierCore['enqueue']>[0]) {
    return this.core.enqueue(i);
  }
  async alarm() {
    await this.core.alarm();
  }
}
