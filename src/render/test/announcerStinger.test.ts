/**
 * The announcer at the result (P7, docs/requests/p7-announcer-hooks.md): the battle view says "Victory!" or "Defeat."
 * where it plays the result's stinger (on the collapse's stinger beat, or at once when no base falls), only where the
 * audio service says the announcer is on (`announcerOn`: the release switch and the English-only guard). A draw has no
 * stinger and says nothing. Reduce motion keeps the line: it is sound, not motion.
 */
import type { SimEvent } from '@/contracts';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim } from '@/contracts/fakes/sim';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView, type BattleViewOptions } from '../battleView';
import type { LabelFactory } from '../feel/numbers';
import { FixedStepClock } from '../loop';

const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (s) => (root.label = s), setStyle: () => {} };
};

/** A fake audio service with a spy announcer (the real one is `WebAudioService.announcerOn` / `announce`). */
class AnnouncingAudio extends FakeAudio {
  readonly said: { line: string; afterStinger: boolean }[] = [];
  constructor(private readonly on: boolean) {
    super();
  }
  announcerOn(line: string): boolean {
    return this.on && line.length > 0;
  }
  announce(line: string): boolean {
    // the line goes with the stinger: it was asked for in the same action, after the cue
    const afterStinger = this.calls.some((c) => c.method === 'music.setCue' && (c.cue === 'stinger.victory' || c.cue === 'stinger.defeat'));
    this.said.push({ line, afterStinger });
    return true;
  }
}

const destroyed = (winner: 0 | 1): SimEvent[] => [
  { tick: 3, e: 'baseDamaged', side: winner === 0 ? 1 : 0, sourceId: 1, damage: 1_000_000, hp: 0, maxHp: 1_000_000 },
  { tick: 3, e: 'matchEnded', result: { winner, reason: 'baseDestroyed', tick: 3, baseHpBp: winner === 0 ? [10_000, 0] : [0, 10_000] } },
];
const finalBell = (winner: 0 | 1 | null): SimEvent[] => [{ tick: 3, e: 'matchEnded', result: { winner, reason: 'finalBell', tick: 3, baseHpBp: [6_000, 4_000] } }];

/** Plays a match's end for 5 s at 60 fps. */
function runEnd(events: SimEvent[], on: boolean, o: Partial<BattleViewOptions> = {}) {
  const sim = new FakeSim({ events });
  const audio = new AnnouncingAudio(on);
  const view = new BattleView({ sim, art: new FakeArtProvider(), audio, labelFactory: labels, ...o });
  view.resize(844, 390);
  const clock = new FixedStepClock();
  for (let frame = 0; frame < 300; frame++) {
    clock.add(1000 / 60, 1, view.simFrozen);
    while (!view.simFrozen && !sim.done && clock.consume()) view.onEvents(sim.step([]));
    view.render(clock.alpha, 1000 / 60);
  }
  return audio;
}

describe('the announcer at the result stinger (P7)', () => {
  it('says "Victory!" with the stinger when your base stands and theirs falls', () => {
    const audio = runEnd(destroyed(0), true);
    expect(audio.said).toEqual([{ line: 'victory', afterStinger: true }]);
  });

  it('says "Defeat." with the stinger when your base falls', () => {
    const audio = runEnd(destroyed(1), true);
    expect(audio.said).toEqual([{ line: 'defeat', afterStinger: true }]);
  });

  it('says the result at once when the match ends without a collapse; a draw says nothing', () => {
    expect(runEnd(finalBell(0), true).said).toEqual([{ line: 'victory', afterStinger: true }]);
    expect(runEnd(finalBell(1), true).said).toEqual([{ line: 'defeat', afterStinger: true }]);
    expect(runEnd(finalBell(null), true).said).toEqual([]);
  });

  it('Reduce motion and Lite keep the line', () => {
    expect(runEnd(destroyed(0), true, { settings: { reduceMotion: true } }).said.map((s) => s.line)).toEqual(['victory']);
    expect(runEnd(destroyed(1), true, { settings: { graphics: 'lite' } }).said.map((s) => s.line)).toEqual(['defeat']);
  });

  it('never calls announce while the announcer is off', () => {
    for (const events of [destroyed(0), destroyed(1), finalBell(0), finalBell(1)]) expect(runEnd(events, false).said).toEqual([]);
  });
});
