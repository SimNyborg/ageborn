/**
 * A War Path level's lesson reaches its General (AI-3's request, docs/requests/sig3-ai-teach-lesson.md): the spec and the
 * bot's profile carry `teaches`. Only drop 3's rules read it, so every live level plays as before, and the level that
 * teaches the Dive shows one.
 */
import { describe, expect, it } from 'vitest';
import { createBot, runHeadless } from '@/ai';
import { content as live, type Content } from '@/content';
import { contentFor } from '@/content/drops';
import type { BotProfile, SaveDoc } from '@/contracts';
import { FixedClock } from '@/contracts/fakes/clock';
import { fakeSaveDoc } from '@/contracts/fakes/saveStore';
import { meta } from '@/meta';
import { createSim } from '@/sim';
import { botProfileFor, matchSetupFor } from '../matchSetup';

const clock = new FixedClock();
const drop3 = contentFor({ signatures: 3 });

const setup = (save: SaveDoc, level: string, c: Content) => {
  const opponent = meta.pickOpponent(save, 'warPath', c, clock, { warPath: { level, difficulty: 'normal' } });
  const s = matchSetupFor(save, opponent, 'warPath', c);
  if (s.brain.kind !== 'general') throw new Error('expected a General');
  return { opponent, config: s.config, profile: s.brain.profile };
};

const withoutLesson = (p: BotProfile): BotProfile => ({ ...p, openings: p.openings.filter((o) => !o.startsWith('rule:teach:')) });

describe('a teaching level and its bot', () => {
  it('every level passes its own lesson on, and a level without one passes none', () => {
    const save = fakeSaveDoc({ matchesPlayed: 40 });
    for (const c of [live, drop3]) {
      const levels = Object.values(c.warPath.levels);
      expect(levels.some((l) => l.teaches)).toBe(true);
      for (const l of levels) {
        const opponent = meta.pickOpponent(save, 'warPath', c, clock, { warPath: { level: l.id, difficulty: 'normal' } });
        expect(opponent.teaches ?? null, l.id).toBe(l.teaches);
        const tokens = botProfileFor(opponent, c, save, 'warPath').openings.filter((o) => o.startsWith('rule:teach:'));
        expect(tokens, l.id).toEqual(l.teaches ? [`rule:teach:${l.teaches}`] : []);
      }
    }
  });

  it('every live level with a lesson plays tick for tick as without it', { timeout: 240_000 }, () => {
    const save = fakeSaveDoc({ matchesPlayed: 40 });
    const taught = Object.values(live.warPath.levels).filter((l) => l.teaches);
    expect(taught.map((l) => l.id)).toContain('wp.stone.l01');
    for (const l of taught) {
      const m = setup(save, l.id, live);
      // 90 s of war: both sides have opened, traded and evolved by then
      const play = (p: BotProfile): { hash: number; commands: number } => {
        const sim = createSim(m.config);
        let commands = 0;
        const counted = createBot(p, 1, m.config.seed, live);
        const onTick = counted.onTick.bind(counted);
        counted.onTick = (obs) => {
          const out = onTick(obs);
          commands += out.length;
          return out;
        };
        runHeadless(sim, [
          { side: 0, controller: createBot(withoutLesson(botProfileFor(m.opponent, live, save, 'skirmish')), 0, m.config.seed, live) },
          { side: 1, controller: counted },
        ], { maxTicks: 1800 });
        return { hash: sim.hash(), commands };
      };
      const taughtRun = play(m.profile);
      expect(taughtRun, l.id).toEqual(play(withoutLesson(m.profile)));
      expect(taughtRun.commands, `${l.id}: its General does something`).toBeGreaterThan(0);
    }
  });

  it('the level that teaches the Dive shows one in most matches against an army of its age (drop 3)', { timeout: 240_000 }, () => {
    const save = fakeSaveDoc({ matchesPlayed: 40 });
    const m = setup(save, 'wp.modern.l02', drop3);
    expect(m.opponent.teaches).toBe('dive');
    // a player who has come this far: another General's army of the same window, at the level's card level
    const foe = Object.values(drop3.warPath.levels).find((l) => l.format === m.opponent.format && l.general !== m.opponent.generalId && l.region === 'modern');
    if (!foe) throw new Error('no other General plays this window');
    const army = meta.pickOpponent(save, 'warPath', drop3, clock, { warPath: { level: foe.id, difficulty: 'normal' } });
    const player = withoutLesson(botProfileFor(army, drop3, save, 'warPath'));
    const seeds = [91_001, 91_002, 91_003, 91_004, 91_005, 91_006];
    const withDive = seeds.filter((seed) => {
      const sim = createSim({ ...m.config, seed, sides: [army.side, m.config.sides[1]] });
      let dives = 0;
      runHeadless(sim, [
        { side: 0, controller: createBot(player, 0, seed, drop3) },
        { side: 1, controller: createBot(m.profile, 1, seed, drop3) },
      ], { maxTicks: 14_400, onEvents: (events) => { for (const e of events) if (e.e === 'dive' && e.phase === 'telegraph') dives += 1; } });
      return dives > 0;
    });
    expect(withDive.length, `dives in ${withDive.length} of ${seeds.length}`).toBeGreaterThan(seeds.length / 2);
  });
});
