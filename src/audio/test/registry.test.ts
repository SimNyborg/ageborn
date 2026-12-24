/**
 * The sound registry covers every sound the game names (F1-AUDIO, docs/signatures/PLAN.md 10.3 item 3; DESIGN
 * A18.17.10): no drop switches on with a silent or unknown cue.
 *
 * - Every `sfx` (and skin `sfxOverrides`) in the compiled content, anywhere in it: units, their attacks and abilities,
 *   turrets, powers, forts and skins, for the live content and for every signature drop (`contentFor`), drop 1 first.
 * - Every sound the view's feel rules name: each rule's `sound` and `sounds`, the per-sound gaps, and the sounds in
 *   `tuning` (the War Cries by age, the Hardened clink), placeholders (`$hitSound`) aside.
 * - Drop 1's beats play their own cues, not the stand-ins that meant something else (review 9b item 1), and each cue
 *   has a recorded file, not only its ZzFX fallback.
 *
 * The service drops an unknown id without a sound (`dropped.unknown`), so a typo here would be a silent tell in play.
 */
import { content } from '@/content';
import { contentFor, LATEST_SIGNATURE_DROP } from '@/content/drops';
import { describe, expect, it } from 'vitest';
import feel from '../../render/feel.config.json';
import { sfxFiles } from '../files';
import { RECORDED_SFX_FILES } from '../recorded.gen';
import { SIGNATURE_SOUND_IDS, sounds } from '../sounds';

interface Ref {
  where: string;
  id: string;
}

/** Every `sfx`/`sfxOverrides` string under `v`, with its path. */
function contentRefs(v: unknown, where: string, out: Ref[] = []): Ref[] {
  if (Array.isArray(v)) {
    v.forEach((x, i) => contentRefs(x, `${where}[${i}]`, out));
    return out;
  }
  if (v === null || typeof v !== 'object') return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if ((k === 'sfx' || k === 'sfxOverrides') && x !== undefined && x !== null) {
      if (typeof x === 'string') out.push({ where: `${where}.${k}`, id: x });
      else for (const [slot, id] of Object.entries(x as Record<string, unknown>)) if (typeof id === 'string') out.push({ where: `${where}.${k}.${slot}`, id });
    } else contentRefs(x, `${where}.${k}`, out);
  }
  return out;
}

/** Every sound id the feel config names: keys `sound`/`sounds` and any `...Sound`/`...Sounds` (a string, a list or a map). */
function feelRefs(v: unknown, where: string, out: Ref[] = []): Ref[] {
  if (Array.isArray(v)) {
    v.forEach((x, i) => feelRefs(x, `${where}[${i}]`, out));
    return out;
  }
  if (v === null || typeof v !== 'object') return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    const path = `${where}.${k}`;
    if (/^sounds?$|Sounds?$/.test(k)) {
      const ids = typeof x === 'string' ? [x] : Array.isArray(x) ? x : x && typeof x === 'object' ? Object.values(x) : [];
      for (const id of ids) if (typeof id === 'string' && !id.startsWith('$')) out.push({ where: path, id });
    } else feelRefs(x, path, out);
  }
  return out;
}

const missing = (refs: readonly Ref[]): string[] => refs.filter((r) => !Object.hasOwn(sounds, r.id)).map((r) => `${r.where} = ${r.id}`);

describe('the sound registry covers every sound the game names (F1-AUDIO)', () => {
  it('finds the sounds it checks (the walkers see the content and the rules)', () => {
    const live = contentRefs(content, 'live');
    expect(live.length).toBeGreaterThan(200);
    expect(live.some((r) => r.where.includes('.attacks[') && r.where.endsWith('.sfx'))).toBe(true);
    expect(live.some((r) => r.where.startsWith('live.turrets.'))).toBe(true);
    expect(live.some((r) => r.where.startsWith('live.powers.'))).toBe(true);
    expect(live.some((r) => r.where.startsWith('live.forts.'))).toBe(true);
    expect(contentRefs(contentFor({ signatures: 1 }), 'drop1').some((r) => r.id === 'gladius_thrust')).toBe(true);
    const rules = feelRefs(feel, 'feel');
    expect(rules.some((r) => r.where === 'feel.events.sig.aim.sound')).toBe(true);
    expect(rules.some((r) => r.where === 'feel.tuning.signatures.warCrySounds')).toBe(true);
    expect(rules.some((r) => r.where === 'feel.tuning.signatures.clinkSound')).toBe(true);
  });

  it('every sound of the live content exists', () => {
    expect(missing(contentRefs(content, 'live'))).toEqual([]);
  });

  it('every sound of signatures drop 1 exists (units, attacks, abilities, turrets, powers, forts, skins)', () => {
    expect(missing(contentRefs(contentFor({ signatures: 1 }), 'drop1'))).toEqual([]);
  });

  it('every sound of every later signature drop exists', () => {
    for (let d = 2; d <= LATEST_SIGNATURE_DROP; d++) expect(missing(contentRefs(contentFor({ signatures: d }), `drop${d}`)), `drop ${d}`).toEqual([]);
  });

  it('every sound the feel rules and tuning name exists, and so does every per-sound gap', () => {
    expect(missing(feelRefs(feel, 'feel'))).toEqual([]);
    const gaps = Object.keys(feel.tuning.soundGapMs).map((id) => ({ where: 'feel.tuning.soundGapMs', id }));
    expect(missing(gaps)).toEqual([]);
  });

  it('plays drop 1 beats on their own cues, not the stand-ins (review 9b item 1)', () => {
    const ev = feel.events as unknown as Record<string, { sound?: string }>;
    const beats: Record<string, string> = {
      'sig.charge.start': 'charge_rise',
      'sig.charge.start.stone': 'charge_rise_stone',
      'sig.charge.start.bronze': 'charge_rise_bronze',
      'sig.shove.hit': 'stagger_thud',
      'sig.glance.soft': 'shield_glance',
      'sig.glance.hard': 'shield_glance',
      'sig.glance.legion': 'legion_glance',
      'sig.shatter': 'shield_shatter',
      'sig.aim': 'aim_draw',
      'sig.raid.past': 'raid_dash',
      'sig.plunder': 'plunder_coins',
      'sig.plunder.loss': 'plunder_loss',
      'sig.formed.shieldWall': 'shield_lock',
      'sig.formed.phalanx': 'pike_set',
      'sig.testudo.lock': 'legion_lock',
      'sig.testudo.break': 'legion_break',
    };
    for (const [key, id] of Object.entries(beats)) expect(ev[key]?.sound, key).toBe(id);
    const sig = feel.tuning.signatures;
    expect(sig.warCrySounds).toEqual({ stone: 'warcry_horn', bronze: 'warcry_tune', medieval: 'warcry_fanfare' });
    expect(sig.clinkSound).toBe('armour_clink');
    // a War Cry at most once per 4 s per side, the enemy's 3 dB lower (A13: impacts stay the loudest beat)
    expect(sig.warCryGapMs).toBeGreaterThanOrEqual(4000);
    expect(sig.warCryEnemyDb).toBeLessThanOrEqual(-3);
    // the stand-ins that meant something else stay off these beats: the escalation horn, the Hold button, the power
    // lock, the player's own coin gain, and the criers' own attack notes
    const standIns = new Set(['escalate_horn', 'stance_hold', 'power_lock', 'coin_gain', 'aulos_note', 'trumpet_toot']);
    for (const key of Object.keys(beats)) expect(standIns.has(ev[key]?.sound ?? ''), key).toBe(false);
  });

  it('gives every drop 1 cue a recorded file and a ZzFX fallback', () => {
    for (const id of SIGNATURE_SOUND_IDS) {
      expect(Object.hasOwn(sounds, id), id).toBe(true);
      expect(sfxFiles.entries[id], id).toBe(RECORDED_SFX_FILES[id]);
      expect(sounds[id]!.group, id).toBe('signatures');
    }
  });
});
