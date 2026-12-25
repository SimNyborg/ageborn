/**
 * The leaderboard's switch (queue item 41, design 5.10). The board is on only when the build names the board
 * server's address (`VITE_BOARD_URL`, public configuration set in the Pages workflow once the server is live) and
 * the platform allows outside requests (`PlatformAdapter.features.board`, false on portals that block them). With
 * no address there is no Leaderboard anywhere and the Daily is exactly as it always was.
 *
 * Dev builds also take `?boardUrl=http://127.0.0.1:5063` to point at a local `wrangler dev` (never in production).
 */
import type { PlatformAdapter } from '@/contracts';

export interface BoardSwitchInput {
  /** `import.meta.env.VITE_BOARD_URL`. */
  env?: string | undefined;
  /** `location.search`. */
  search?: string;
  dev: boolean;
  platform?: Pick<PlatformAdapter, 'features'> | null;
}

/** An http(s) address without a trailing slash, or null. */
function cleanUrl(raw: string | null | undefined): string | null {
  const s = (raw ?? '').trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.search || u.hash) return null;
    return `${u.origin}${u.pathname}`.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

/** The board server's address when the leaderboard is on, else null. */
export function boardUrl(o: BoardSwitchInput): string | null {
  if (o.platform?.features.board === false) return null;
  if (o.dev && o.search) {
    const fromQuery = cleanUrl(new URLSearchParams(o.search).get('boardUrl'));
    if (fromQuery) return fromQuery;
  }
  const url = cleanUrl(o.env);
  // a production build only ever talks to an https address
  if (url && !o.dev && new URL(url).protocol !== 'https:') return null;
  return url;
}

/** The switch as the browser build reads it. */
export function boardUrlFromBuild(platform: Pick<PlatformAdapter, 'features'> | null): string | null {
  const env = (import.meta.env as Record<string, string | undefined>)['VITE_BOARD_URL'];
  const search = typeof location === 'undefined' ? '' : location.search;
  return boardUrl({ env, search, dev: import.meta.env.DEV, platform });
}
