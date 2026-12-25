/**
 * The leaderboard Worker "ageborn-board" (item 41 design 5.1, 5.2): routes only; the state lives in the objects.
 */
import { BoardApp } from './app';
import { directory, type Env } from './do';
import { appConfig } from './env';
import { VERSIONS } from './versions';

export { AccountsDO, DayBoardDO, SeasonDO, VerifierDO } from './do';

let app: { env: Env; app: BoardApp } | null = null;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (!app || app.env !== env) {
      const config = appConfig(env);
      app = {
        env,
        app: new BoardApp({
          dir: directory(env),
          config,
          versions: VERSIONS,
          now: () => Date.now(),
          random: () => crypto.getRandomValues(new Uint32Array(1))[0]! / 0x1_0000_0000,
        }),
      };
    }
    return app.app.fetch(req);
  },
} satisfies ExportedHandler<Env>;
