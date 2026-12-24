/** The Worker's configuration from its vars (board.wrangler.toml) and its one secret, ATTEMPT_KEY (design 6.6). */
import type { AppConfig } from './app';
import { DEFAULT_LIMITS, type BoardMode, type Limits } from './budget';

export interface BoardVars {
  BOARD_MODE?: string;
  ALLOWED_ORIGINS?: string;
  VERIFY_MODE?: string;
  SLICE_TICKS?: string;
  SAMPLE_ONE_IN?: string;
  BOARD_SHARE_BP?: string;
  LIMIT_DO_REQUESTS?: string;
  LIMIT_ROWS_READ?: string;
  LIMIT_ROWS_WRITTEN?: string;
  LIMIT_GB_SECONDS?: string;
  IP_PER_MINUTE?: string;
  /** "1" only for `wrangler dev` in tests: lets `?now=` move the clock. Never in a deployed Worker. */
  DEV?: string;
  ATTEMPT_KEY?: string;
}

const int = (v: string | undefined, d: number): number => {
  const n = Number(v);
  return v !== undefined && Number.isInteger(n) && n >= 0 ? n : d;
};

export function boardMode(v: BoardVars): BoardMode {
  // anything but an exact "open" or "readonly" is off (fail closed)
  return v.BOARD_MODE === 'open' || v.BOARD_MODE === 'readonly' ? v.BOARD_MODE : 'off';
}

export function limits(v: BoardVars): Limits {
  return {
    ...DEFAULT_LIMITS,
    shareBp: Math.min(10_000, int(v.BOARD_SHARE_BP, DEFAULT_LIMITS.shareBp)),
    doRequests: int(v.LIMIT_DO_REQUESTS, DEFAULT_LIMITS.doRequests),
    rowsRead: int(v.LIMIT_ROWS_READ, DEFAULT_LIMITS.rowsRead),
    rowsWritten: int(v.LIMIT_ROWS_WRITTEN, DEFAULT_LIMITS.rowsWritten),
    gbSeconds: int(v.LIMIT_GB_SECONDS, DEFAULT_LIMITS.gbSeconds),
  };
}

export function appConfig(v: BoardVars): AppConfig {
  const key = v.ATTEMPT_KEY && v.ATTEMPT_KEY.length >= 32 ? v.ATTEMPT_KEY : null;
  return {
    origins: (v.ALLOWED_ORIGINS ?? 'https://simnyborg.github.io')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    attemptKey: key,
    verifyMode: v.VERIFY_MODE === 'sliced' ? 'sliced' : 'whole',
    sampleOneIn: Math.max(1, int(v.SAMPLE_ONE_IN, 20)),
    ipPerMinute: Math.max(1, int(v.IP_PER_MINUTE, 60)),
    dev: v.DEV === '1',
  };
}

export function sliceTicks(v: BoardVars): number {
  return Math.max(1, int(v.SLICE_TICKS, 150));
}
