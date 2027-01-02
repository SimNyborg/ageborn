/**
 * WAR-PATH-WALLS part 3's siege-wave script: the siege troop per age, the plan, and the stance rule (hold until the
 * wave is worth 1.5 times the enemy troops in their half and holds a siege troop, then charge until it is gone).
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation } from '../../src/contracts';
import { content } from '../../src/content';
import { SiegeWaveDriver, siegePlan, siegeTroop, WAVE_FLAG } from '../signatures/siegeWave';

describe('siegeTroop and siegePlan', () => {
  it('takes the age\'s siege troop, the Gunpowder Age its artillery, and puts it in the first empty slot', () => {
    expect(siegeTroop(content, 'medieval')?.role).toBe('siege');
    expect(siegeTroop(content, 'gunpowder')?.role).toBe('artillery');
    const plan = siegePlan(content);
    expect(plan['medieval']?.units).toContain(siegeTroop(content, 'medieval')?.id);
    expect(plan['gunpowder']?.units).toContain(siegeTroop(content, 'gunpowder')?.id);
  });
});

describe('SiegeWaveDriver', () => {
  const ram = siegeTroop(content, 'medieval')!.id;
  const inner: BotController = { snapshotDelayTicks: 6, onTick: (): Command[] => [{ t: 'stance', side: 0, mode: 'charge' }] };
  type U = Observation['units'][number];
  const unit = (id: number, side: 0 | 1, card: string, p: number): U => ({ id, side, card, level: 1, p, hp: 10, maxHp: 10, shield: 0, air: false, summoned: false }) as U;
  const obs = (tick: number, units: U[], stance: 'hold' | 'charge' = 'hold'): Observation => ({ tick, side: 0, units, me: { stance, holdP: WAVE_FLAG } }) as unknown as Observation;
  const stances = (cs: Command[]) => cs.filter((c) => c.t === 'stance');

  it('drops the script\'s own stance orders and holds without a siege troop, however big the army', () => {
    const d = new SiegeWaveDriver(inner, content);
    const out = d.onTick(obs(10, [unit(1, 0, 'footman', 400), unit(2, 0, 'destrier_knight', 400), unit(9, 1, 'footman', 1_300_000)]));
    expect(stances(out)).toEqual([]);
    expect(d.stats.charges).toBe(0);
  });

  it('charges when the wave has a siege troop and 1.5 times the value in front, and holds again once it is gone', () => {
    const d = new SiegeWaveDriver(inner, content);
    const mine = [unit(1, 0, ram, 400), unit(2, 0, 'destrier_knight', 400)];
    expect(stances(d.onTick(obs(10, [...mine, unit(9, 1, 'footman', 1_300_000)])))).toEqual([{ t: 'stance', side: 0, mode: 'charge' }]);
    expect(d.stats.charges).toBe(1);
    // the wave dies: back to Hold at the flag
    expect(stances(d.onTick(obs(80, [unit(9, 1, 'footman', 1_300_000)], 'charge')))).toEqual([{ t: 'stance', side: 0, mode: 'hold', holdP: WAVE_FLAG }]);
  });

  it('holds while an enemy stands in its own half', () => {
    const d = new SiegeWaveDriver(inner, content);
    d.onTick(obs(10, [unit(1, 0, ram, 400), unit(2, 0, 'destrier_knight', 400), unit(9, 1, 'footman', 600_000)]));
    expect(d.stats.charges).toBe(0);
  });
});
