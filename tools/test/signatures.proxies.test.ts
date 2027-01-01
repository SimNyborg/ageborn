/**
 * The drop-1 exploit proxies (DESIGN A18.17.14 G5, A18.17.12, item 45 5.6; docs/signatures/gates-1.md task 2): their
 * plans read card roles from the content's fields, they play what they say, and `exploits` gates them; a live run
 * plays none of them.
 */
import { describe, expect, it } from 'vitest';
import { cardBook } from '../../src/ai/book';
import type { AgeId, CompiledContent, FormatId, Loadout, UnitDef } from '../../src/contracts';
import { contentFor } from '../../src/content/drops';
import { createSim } from '../../src/sim';
import { EXPLOIT_TARGETS, exploitDefaults, exploitJobs, exploitMax, proxyChecks, proxyResult, TURTLES, withControls } from '../exploits';
import { HeadlessMatch } from '../lib/driver';
import type { JobResult } from '../lib/jobs';
import type { MatchSummary, SideStats } from '../lib/metrics';
import { mergePatch } from '../lib/patch';
import { agesOf, planIssues, sideConfig, unitsOfAge } from '../lib/plans';
import { createProxy, EXPLOIT_PROXIES, hasShieldWall, inMonoGroup, SIGNATURE_PROXIES, signatureProxies, STRATEGIES, type ProxyId } from '../proxies';

/** The game before the signature drops (drop 0: the live game until drop 1 ships, then measurable by name). */
const live = contentFor({ signatures: 0 });

const drop1 = contentFor({ signatures: 1 });
const G5: readonly ProxyId[] = ['raider_rush', 'cover_ball', 'formation_ball', 'mono_momentum', 'mono_hardened', 'siege_turtle', 'mono_legion', 'legion_screen', 'legion_push'];

/** Plays `id` on side 0 against the balanced script for `seconds` of `format` and returns side 0's commands and tallies. */
function play(content: CompiledContent, id: ProxyId, format: FormatId, seconds: number, seed = 3) {
  const sim = createSim({
    seed,
    format,
    content,
    sides: [
      sideConfig(content, STRATEGIES[id].plan(content), { level: 7, label: `Proxy ${id}`, isBot: false }),
      sideConfig(content, STRATEGIES.balanced.plan(content), { level: 7, label: 'Proxy balanced', isBot: false }),
    ],
  });
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: createProxy(id, content, 0, seed, format) },
    { side: 1, controller: createProxy('balanced', content, 1, seed, format) },
  ]);
  m.run({ maxTicks: seconds * 20 });
  const cmds = m.commands.filter((c) => c.side === 0);
  const trained = cmds.filter((c) => c.t === 'train').map((c) => (c.t === 'train' ? c.slot : -1));
  return { sim, cmds, trained };
}

/** The card behind a tray slot of side 0's plan in an age. */
const slotCard = (content: CompiledContent, id: ProxyId, age: string, slot: number): string | null => (STRATEGIES[id].plan(content)[age as 'stone'] as Loadout).units[slot] ?? null;

describe('the G5 proxy list', () => {
  it('names the nine drop-1 proxies, none of them in the live default list', () => {
    expect(SIGNATURE_PROXIES[1]).toEqual(G5);
    expect(signatureProxies(1)).toEqual(G5);
    expect(signatureProxies(0)).toEqual([]);
    for (const id of G5) expect(EXPLOIT_PROXIES).not.toContain(id);
    // a live run's default list is the B12 set, as before; `--signatures 1` adds the drop's proxies after it
    expect(exploitDefaults('smoke', 0).proxies).toEqual([...EXPLOIT_PROXIES]);
    expect(exploitDefaults('smoke', 1).proxies).toEqual([...EXPLOIT_PROXIES, ...G5]);
  });

  it.each(G5)('%s plays an A3-valid War Plan on drop 1 and on the live content', (id) => {
    expect(planIssues(drop1, STRATEGIES[id].plan(drop1), 'full')).toEqual([]);
    expect(planIssues(live, STRATEGIES[id].plan(live), 'full')).toEqual([]);
  });
});

describe('the G5 plans read the roles from the content', () => {
  it('field each drop age\'s raider, Cover troop, siege range Epic and the Legion where the design puts them', () => {
    expect(['stone', 'bronze', 'medieval'].map((a) => slotCard(drop1, 'raider_rush', a, 5))).toEqual(['torch_runner', 'thracian_raider', 'brigand']);
    expect(['stone', 'bronze', 'medieval'].map((a) => slotCard(drop1, 'cover_ball', a, 0))).toEqual(['hide_shield', 'shield_bearer', 'footman']);
    expect(['bronze', 'medieval'].map((a) => slotCard(drop1, 'siege_turtle', a, 4))).toEqual(['scorpion', 'mangonel_cart']);
    expect(slotCard(drop1, 'mono_legion', 'bronze', 5)).toBe('legion');
    expect(slotCard(drop1, 'legion_screen', 'bronze', 5)).toBe('legion');
    expect(slotCard(drop1, 'legion_screen', 'bronze', 6)).toBe('cretan_archer');
    expect(slotCard(drop1, 'legion_push', 'bronze', 6)).toBe('wooden_horse');
    expect(STRATEGIES.legion_push.plan(drop1).bronze?.powers.field).toBe('aegis');
    // the formation ball fields the members the baseline lacks (Commons first): a wall partner and a pack
    expect(STRATEGIES.formation_ball.plan(drop1).stone?.units).toEqual(['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'drum_shaman', 'hide_shield', 'hunting_wolves']);
    expect(slotCard(drop1, 'formation_ball', 'medieval', 5)).toBe('kennel_master');
  });

  it('follow the content, not card ids: a raid moved to another card moves the raider rush with it', () => {
    // the raid and its Raider chip move together (a card keeping the chip without the raid is a held-back raider,
    // which the rush still fields: the `holdback.<card>` variant)
    const moved = mergePatch(drop1, {
      units: {
        torch_runner: { abilities: [], signature: null },
        bolas_thrower: { abilities: [{ kind: 'raider' }] },
      },
    });
    expect(slotCard(moved, 'raider_rush', 'stone', 5)).toBe('bolas_thrower');
    expect(inMonoGroup(moved.units['bolas_thrower']!, 'raider')).toBe(true);
    expect(inMonoGroup(moved.units['torch_runner']!, 'raider')).toBe(false);
    const heldBack = mergePatch(drop1, { units: { torch_runner: { abilities: [] } } });
    expect(inMonoGroup(heldBack.units['torch_runner']!, 'raider')).toBe(true);
  });

  it('fall back to the baseline shape on the live content (no signature fields)', () => {
    expect(slotCard(live, 'raider_rush', 'stone', 5)).toBeNull();
    expect(slotCard(live, 'cover_ball', 'stone', 0)).toBe('bonker');
    expect(slotCard(live, 'mono_legion', 'bronze', 5)).toBeNull();
  });
});

describe('the shield ball on a drop\'s content (F1-AI item 7)', () => {
  it('reads a shield troop the way the bot does: Cover and the testudo count, so drop 1 fields the Cover troops in front', () => {
    const plan = STRATEGIES.shield_ball.plan(drop1);
    const fronts = (['stone', 'bronze', 'medieval'] as const).map((a) => (plan[a] as Loadout).units[0] ?? null);
    expect(fronts).toEqual(['hide_shield', 'shield_bearer', 'footman']);
    for (const id of fronts) expect(drop1.units[id as string]?.abilities.some((a) => a.kind === 'cover'), String(id)).toBe(true);
    // the proxy's read and the bot's agree on every Infantry Common of both contents
    for (const c of [live, drop1]) {
      const book = cardBook(c);
      for (const u of Object.values(c.units).filter((x) => x.group === 'infantry' && x.rarity === 'common')) {
        expect(hasShieldWall(u), u.id).toBe(book.units[u.id]?.shieldWall);
      }
    }
  });

  it('keeps the live content\'s plan as the `resist`-only read gave it', () => {
    const resistOnly = (u: UnitDef): boolean => u.group === 'infantry' && u.rarity === 'common' && u.abilities.some((a) => a.kind === 'resist');
    const plan = STRATEGIES.shield_ball.plan(live);
    for (const age of agesOf(live) as AgeId[]) {
      const expected = unitsOfAge(live, age).find(resistOnly)?.id;
      if (expected !== undefined) expect((plan[age] as Loadout).units[0], age).toBe(expected);
    }
    expect(['stone', 'bronze', 'medieval'].map((a) => (plan[a as AgeId] as Loadout).units[0])).toEqual(['hide_shield', 'shield_bearer', 'footman']);
  });
});

describe('the G5 proxies play what they say (drop 1)', () => {
  it('the raider rush trains only raiders', () => {
    const { trained } = play(drop1, 'raider_rush', 'w1.stone', 90);
    expect(trained.length).toBeGreaterThan(2);
    expect(new Set(trained)).toEqual(new Set([5]));
  }, 60_000);

  it('the Legion screen and the Legion push save up for their Legions', () => {
    expect(play(drop1, 'legion_screen', 'w1.bronze', 240).trained).toContain(5);
    expect(play(drop1, 'legion_push', 'w1.bronze', 240).trained).toContain(5);
  }, 60_000);

  it('the mono Legion trains only Legions in Bronze and the Infantry Commons elsewhere', () => {
    expect(new Set(play(drop1, 'mono_legion', 'w1.bronze', 90).trained)).toEqual(new Set([5]));
    const stone = play(drop1, 'mono_legion', 'w1.stone', 60).trained;
    expect(stone.length).toBeGreaterThan(1);
    expect(stone.every((s) => drop1.units[slotCard(drop1, 'mono_legion', 'stone', s) ?? '']?.group === 'infantry')).toBe(true);
  }, 60_000);

  it('the formation ball trains its formation members in pairs and holds at 640', () => {
    const { cmds, trained } = play(drop1, 'formation_ball', 'w1.stone', 150);
    expect(cmds.find((c) => c.t === 'stance')).toMatchObject({ mode: 'hold', holdP: 640 });
    // each formation member's first train is followed by a second of the same card
    const member = (s: number) => drop1.units[slotCard(drop1, 'formation_ball', 'stone', s) ?? '']?.formation !== undefined;
    let i = 0;
    let pairs = 0;
    while (i < trained.length) {
      const s = trained[i] as number;
      if (member(s) && i + 1 < trained.length) {
        expect(trained[i + 1]).toBe(s);
        pairs += 1;
        i += 2;
      } else i += 1;
    }
    expect(pairs).toBeGreaterThan(0);
  }, 60_000);

  it('can play a content variant in every job (a diagnosis: `cover.off`)', () => {
    const o = { ...exploitDefaults('smoke', 1), proxies: ['cover_ball'] as ProxyId[], formats: ['short'] as FormatId[], matchesPerProxy: 2, a18Rows: false, powerRows: false, laneRows: false, workers: 0 };
    const jobs = exploitJobs(drop1, { ...o, variant: 'cover.off' });
    expect(jobs.length).toBeGreaterThan(0);
    expect(jobs.every((j) => j.variant === 'cover.off')).toBe(true);
    expect(exploitJobs(drop1, o).every((j) => j.variant === undefined)).toBe(true);
  });

  it('a seat with a train group (G6\'s forced rows) trains that card three at a time', () => {
    const plan = STRATEGIES.balanced.plan(drop1);
    const card = 'tuskback';
    const sim = createSim({
      seed: 3,
      format: 'w1.stone',
      content: drop1,
      sides: [sideConfig(drop1, plan, { level: 7, label: 'forced', isBot: false }), sideConfig(drop1, plan, { level: 7, label: 'balanced', isBot: false })],
    });
    const m = new HeadlessMatch(sim, [
      { side: 0, controller: createProxy('balanced', drop1, 0, 3, 'w1.stone', { card, n: 3 }) },
      { side: 1, controller: createProxy('balanced', drop1, 1, 3, 'w1.stone') },
    ]);
    m.run({ maxTicks: 300 * 20 });
    const slot = (plan.stone as Loadout).units.indexOf(card);
    const trained = m.commands.filter((c) => c.side === 0 && c.t === 'train').map((c) => (c.t === 'train' ? c.slot : -1));
    // every run of the card's slot is a whole group of three (the last one may still be filling)
    let i = 0;
    const lengths: number[] = [];
    while (i < trained.length) {
      if (trained[i] !== slot) {
        i += 1;
        continue;
      }
      let n = 0;
      while (i < trained.length && trained[i] === slot) {
        n += 1;
        i += 1;
      }
      lengths.push(n);
    }
    expect(trained.filter((s) => s === slot).length).toBeGreaterThanOrEqual(3);
    expect(lengths.slice(0, -1).every((n) => n % 3 === 0)).toBe(true);
  }, 60_000);

  it('the cover ball and the Legion screen hold at the 800 flag', () => {
    expect(play(drop1, 'cover_ball', 'w1.stone', 60).cmds.find((c) => c.t === 'stance')).toMatchObject({ mode: 'hold', holdP: 800 });
    expect(play(drop1, 'legion_screen', 'w1.bronze', 60).cmds.find((c) => c.t === 'stance')).toMatchObject({ mode: 'hold', holdP: 800 });
  }, 60_000);

  it('the Legion push casts its Field buff (Aegis) once 3+ troops are on the lane', () => {
    const { cmds } = play(drop1, 'legion_push', 'w1.bronze', 240);
    const casts = cmds.filter((c) => c.t === 'power');
    expect(casts.some((c) => c.t === 'power' && c.slot === 'field')).toBe(true);
  }, 60_000);

  it('the siege turtle holds, builds its turrets and fields its siege range Epic', () => {
    const { sim, cmds, trained } = play(drop1, 'siege_turtle', 'w1.bronze', 300);
    expect(cmds.some((c) => c.t === 'stance' && c.mode === 'hold')).toBe(true);
    expect(sim.state.sides[0].mountsOwned).toBeGreaterThanOrEqual(2);
    expect(trained).toContain(4);
  }, 60_000);
});

function side(o: Partial<SideStats> = {}): SideStats {
  return {
    evolveTicks: [],
    ageUpTicks: {},
    kills: { unit: 0, turret: 0, power: 0, lastStand: 0, ability: 0, decay: 0, other: 0 },
    lost: 0,
    trained: {},
    spent: {},
    damage: {},
    baseDamage: 0,
    powers: {},
    rejected: {},
    treasury: 0,
    research: [],
    researchGold: 0,
    researchDone: 0,
    goldEarned: 0,
    stanceChanges: 0,
    lastStandFired: false,
    maxUnitsAlive: 0,
    ...o,
  };
}

/** 100 results of a proxy on side 0 winning `winPct`% with `bellPct`% at the Bell. */
function many(winPct: number, bellPct = 0): JobResult[] {
  return Array.from({ length: 100 }, (_, i) => {
    const summary: MatchSummary = {
      seed: 1,
      format: 'short',
      winner: i < winPct ? 0 : 1,
      reason: i < bellPct ? 'finalBell' : 'baseDestroyed',
      ticks: 9000,
      finalBell: i < bellPct,
      baseHpBp: [0, 0],
      hash: 0,
      sides: [side(), side()],
      firstClashTick: 260,
      contact: { samples: 0, middle: 0 },
    };
    return { id: i, tag: 'x', subject: 0, summary, ms: 1 };
  });
}

describe('the G5 gates (A18.17.14)', () => {
  it('hold each proxy to its ceiling and the siege turtle to the turtle band', () => {
    expect(exploitMax('raider_rush')).toBe(25);
    expect(exploitMax('cover_ball')).toBe(45);
    expect(exploitMax('formation_ball')).toBe(50);
    for (const id of ['mono_momentum', 'mono_hardened', 'mono_legion'] as const) expect(exploitMax(id)).toBe(35);
    expect(exploitMax('legion_screen')).toBe(45);
    expect(exploitMax('legion_push')).toBe(55);
    expect(TURTLES).toContain('siege_turtle');
    expect(proxyChecks(proxyResult('raider_rush', many(25), 'medieval', 'short'))[0]?.verdict).toBe('pass');
    expect(proxyChecks(proxyResult('raider_rush', many(26), 'medieval', 'short'))[0]?.verdict).toBe('fail');
    expect(proxyChecks(proxyResult('siege_turtle', many(40, 10), 'medieval', 'short')).map((c) => c.verdict)).toEqual(['pass', 'pass', 'info']);
    expect(proxyChecks(proxyResult('siege_turtle', many(30), 'medieval', 'short'))[0]?.verdict).toBe('fail');
    expect(EXPLOIT_TARGETS).toMatchObject({ coverBallBellSlack: 2, legionScreenBellSlack: 5 });
  });

  it('bring the Bell controls along: the Balanced script for the cover ball, the flag ball for the Legion screen', () => {
    expect(withControls(['cover_ball'])).toEqual(['cover_ball', 'balanced']);
    expect(withControls(['legion_screen'])).toEqual(['legion_screen', 'flag_ball']);
    expect(withControls(['legion_screen', 'flag_ball'])).toEqual(['legion_screen', 'flag_ball']);
    // the live stance rows are unchanged: one Balanced control at the end
    expect(withControls(['stance_toggler', 'stance_dancer'])).toEqual(['stance_toggler', 'stance_dancer', 'balanced']);
    expect(withControls(['xp_bank'])).toEqual(['xp_bank']);
  });
});

describe("item 8's tunnel stack and the finisher (docs/design-history/item8-burrowing.md section 5)", () => {
  const real2 = contentFor({ signatures: 2 });

  it('is a drop-2 G5 proxy at the tunnel ceiling, with the Balanced script as its Bell control', () => {
    expect(signatureProxies(2)).toContain('tunnel_stack');
    expect(signatureProxies(1)).not.toContain('tunnel_stack');
    expect(exploitMax('tunnel_stack')).toBe(EXPLOIT_TARGETS.tunnelRushMax);
    expect(withControls(['tunnel_stack'])).toEqual(['tunnel_stack', 'balanced']);
    expect(withControls(['tunnel_rush'])).toEqual(['tunnel_rush', 'balanced']);
    expect((STRATEGIES.tunnel_stack.plan(real2)['industrial'] as Loadout).units).toContain('sapper');
  });

  it('trains its tunnelers three at a time, banking for all three, and plays Balanced otherwise', () => {
    const format = 'w1.industrial' as FormatId;
    const plan = STRATEGIES.tunnel_stack.plan(real2);
    const sim = createSim({
      seed: 3,
      format,
      content: real2,
      sides: [sideConfig(real2, plan, { level: 7, label: 'stack', isBot: false }), sideConfig(real2, STRATEGIES.balanced.plan(real2), { level: 7, label: 'balanced', isBot: false })],
    });
    const trained: string[] = [];
    const inner = createProxy('tunnel_stack', real2, 0, 3, format);
    const recorder = {
      snapshotDelayTicks: inner.snapshotDelayTicks,
      onTick: (obs: Parameters<typeof inner.onTick>[0]) => {
        const out = inner.onTick(obs);
        for (const c of out) if (c.t === 'train') trained.push(obs.me.tray[c.slot] ?? '?');
        return out;
      },
    };
    const m = new HeadlessMatch(sim, [
      { side: 0, controller: recorder },
      { side: 1, controller: createProxy('balanced', real2, 1, 3, format) },
    ]);
    m.run({ maxTicks: 20 * 400 });
    // the Sappers come in runs of three (the last run may be cut by the end of the run)
    const runs: number[] = [];
    let n = 0;
    for (const c of [...trained, '']) {
      if (c === 'sapper') n += 1;
      else if (n > 0) {
        runs.push(n);
        n = 0;
      }
    }
    expect(runs.length).toBeGreaterThan(0);
    expect(runs.slice(0, -1).every((r) => r === 3)).toBe(true);
    expect(trained.filter((c) => c !== 'sapper').length).toBeGreaterThan(0);
  }, 120_000);
});
