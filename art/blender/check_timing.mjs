#!/usr/bin/env node
/* global process, console */
/**
 * Timing guard for re-rendered unit sheets (art director plan 2026-09-30, tool T7).
 *
 * Compares every clip's `durationMs` and the attack `impactAt` in src/visuals/unitSheets.gen.ts
 * with the same file at a git ref (default HEAD) and fails on any change: the sim owns timing,
 * so new art may add or remove frames but never change a clip's length or its impact point.
 *
 * It also reads every unit sheet JSON (core and extras) and fails when an attack clip's impact step
 * (`impactStep`, else `impactFrame` mapped through `sequence`) does not start at `impactAt`, or when
 * `holdStep` / `holdLoop` are not steps before the impact (review B2, 2026-10-02: `impactFrame` is a
 * unique-frame index, so it is only a step when `sequence` plays the frames in order).
 *
 * Motion library v2 (owner item 57, ageborn_art/timing_tables.json): a clip that names a table in its sheet meta
 * (`timing: "<kind>.<name>"`, `tempo`) must follow it exactly: every step is round(ms * tempo) with the tempo inside the
 * table's range (attacks: tempo 1, the impact step and the hold step of the table); an idle plays the table's sequence
 * and loops (so does a `ready` loop, C6); a death names its contact step, puts the dust poof on it, hides the unit at its end, keeps its largest
 * turn between two steps under the table's limit (no strobe), says when the body meets the ground (`groundAtMs`, the
 * contact step's start, which the runtime's landing beat reads) and, on a fall table (a flyer), fits the steps before
 * the fall to the runtime's beat in the air and those up to the contact to its drop (moves.flyer_fall_ms, by the sheet's
 * heightLu), writing `fallFromMs`.
 * Only such a clip may change its idle, hit or die length against the ref; an attack's durationMs and impactAt never
 * change.
 *
 *   node art/blender/check_timing.mjs            # against HEAD
 *   node art/blender/check_timing.mjs <ref>      # against another commit or branch
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = 'src/visuals/unitSheets.gen.ts';
const ref = process.argv[2] ?? 'HEAD';

function parse(text) {
  const out = new Map();
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(\{.*\}),\s*$/);
    if (!m) continue;
    const row = JSON.parse(m[1]);
    out.set(row.slug, row);
  }
  return out;
}

const TABLES = JSON.parse(readFileSync(path.join(ROOT, 'art/blender/ageborn_art/timing_tables.json'), 'utf8'));
const UNITS = path.join(ROOT, 'public/art/units');
const ROUND = (ms, tempo) => Math.floor(ms * tempo + 0.5);
/**
 * The runtime's fall of a dead flyer (motion-runtime C11, `flyerFall` in src/visuals/adapters/atlasCombat.ts), as
 * moves.flyer_fall_ms has it: a beat of 60 + 0.45 x the height, a drop of 430 + 2.4 x the height (ms), the height
 * clamped to 20-220 lu. Returns [fallFromMs, groundAtMs].
 */
function flyerFallMs(heightLu) {
  const size = Math.max(20, Math.min(220, heightLu));
  const beat = 60 + 0.45 * size;
  const drop = Math.max(160, 430 + 2.4 * size);
  return [ROUND(beat, 1), ROUND(beat + drop, 1)];
}
/** Steps scaled to sum to `total` (each rounded, the last takes the remainder), as moves._fit. */
function fit(ms, total) {
  const k = total / ms.reduce((a, b) => a + b, 0);
  const out = ms.slice(0, -1).map((v) => ROUND(v, k));
  return [...out, total - out.reduce((a, b) => a + b, 0)];
}
/** Every sheet's clips by file (`<age>/<file>`), and the core sheets' clips by slug (the gen file's key). */
const sheetClips = new Map();
const sheetHeight = new Map();
const coreBySlug = new Map();
for (const age of readdirSync(UNITS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  for (const file of readdirSync(path.join(UNITS, age)).filter((f) => f.endsWith('.json'))) {
    const clips = JSON.parse(readFileSync(path.join(UNITS, age, file), 'utf8')).meta?.ageborn?.clips ?? {};
    sheetClips.set(`${age}/${file}`, clips);
    sheetHeight.set(`${age}/${file}`, JSON.parse(readFileSync(path.join(UNITS, age, file), 'utf8')).meta?.ageborn?.heightLu);
    if (!/\.(hd|x|sig\d*)\./.test(file) && !file.endsWith('.hd.json')) coreBySlug.set(file.replace(/\.json$/, ''), clips);
  }
}
/** The clip kind a table kind may time: idle, hit, die, ready (C6's guard loop), or any attack clip. */
const KIND_OF = (clip) => (/^attack/.test(clip) ? 'attack' : clip);
/** Checks one clip against the table it names; returns the error strings. */
function checkTable(where, name, c, heightLu) {
  const errs = [];
  const tag = String(c.timing);
  const dot = tag.indexOf('.');
  const kind = tag.slice(0, dot);
  const t = TABLES[kind]?.[tag.slice(dot + 1)];
  if (!t) return [`${where} ${name}: timing ${tag} names no table`];
  if (kind !== KIND_OF(name)) errs.push(`${where} ${name}: timing ${tag} is a ${kind} table`);
  const [lo, hi] = t.tempo ?? [1, 1];
  const tempo = c.tempo;
  if (!(Number.isFinite(tempo) && tempo >= lo - 1e-9 && tempo <= hi + 1e-9)) errs.push(`${where} ${name}: tempo ${tempo} outside ${lo}-${hi}`);
  let want = t.ms.map((ms) => ROUND(ms, tempo));
  if (kind === 'die' && t.fallFrom !== undefined) {
    if (!Number.isFinite(heightLu)) return [`${where} ${name}: a fall table needs the sheet's heightLu`];
    const [beat, ground] = flyerFallMs(heightLu);
    want = [...fit(t.ms.slice(0, t.fallFrom), beat), ...fit(t.ms.slice(t.fallFrom, t.contact), ground - beat), ...want.slice(t.contact)];
  }
  if (JSON.stringify(c.durationsMs) !== JSON.stringify(want)) errs.push(`${where} ${name}: durationsMs ${JSON.stringify(c.durationsMs)} != ${tag} at ${tempo} ${JSON.stringify(want)}`);
  const total = want.reduce((a, b) => a + b, 0);
  if (c.durationMs !== total) errs.push(`${where} ${name}: durationMs ${c.durationMs} != ${total}`);
  const start = (step) => want.slice(0, step).reduce((a, b) => a + b, 0);
  if (kind === 'idle' || kind === 'ready') {
    if (JSON.stringify(c.sequence) !== JSON.stringify(t.sequence)) errs.push(`${where} ${name}: sequence differs from ${tag}`);
    if (c.loop !== true) errs.push(`${where} ${name}: an ${kind} table clip must loop`);
  }
  if (kind === 'attack') {
    if (c.impactStep !== t.impact) errs.push(`${where} ${name}: impactStep ${c.impactStep} != ${tag} impact ${t.impact}`);
    if (c.holdStep !== undefined && c.holdStep !== t.hold) errs.push(`${where} ${name}: holdStep ${c.holdStep} != ${tag} hold ${t.hold}`);
  }
  if (kind === 'die') {
    if (c.contactStep !== t.contact) errs.push(`${where} ${name}: contactStep ${c.contactStep} != ${tag} contact ${t.contact}`);
    if (!(Number.isFinite(c.maxTurnDeg) && c.maxTurnDeg <= t.maxTurnDeg)) errs.push(`${where} ${name}: maxTurnDeg ${c.maxTurnDeg} over ${t.maxTurnDeg} (strobe)`);
    const poof = (c.fx ?? []).find((f) => f.id === 'fx.dust_poof');
    if (!poof || poof.atMs !== start(t.contact)) errs.push(`${where} ${name}: the dust poof must start on the contact step (${start(t.contact)} ms), not ${poof?.atMs}`);
    if (c.hideUnitAtMs !== undefined && c.hideUnitAtMs !== total) errs.push(`${where} ${name}: hideUnitAtMs ${c.hideUnitAtMs} != ${total}`);
    if (c.groundAtMs !== start(t.contact)) errs.push(`${where} ${name}: groundAtMs ${c.groundAtMs} != the contact step's start ${start(t.contact)}`);
    if (t.fallFrom !== undefined && (c.fallFromStep !== t.fallFrom || c.fallFromMs !== start(t.fallFrom))) errs.push(`${where} ${name}: fallFromStep/fallFromMs must be ${t.fallFrom}/${start(t.fallFrom)}`);
  }
  return errs;
}

const now = parse(readFileSync(path.join(ROOT, FILE), 'utf8'));
const before = parse(execFileSync('git', ['show', `${ref}:${FILE}`], { cwd: ROOT, encoding: 'utf8' }));
const errors = [];
for (const [slug, old] of before) {
  const cur = now.get(slug);
  if (!cur) {
    errors.push(`${slug}: missing`);
    continue;
  }
  for (const [clip, c] of Object.entries(old.clips)) {
    // ANIM_SPEC 2.0 rule 1: the walk has no fixed length (it follows from the gait, and the runtime
    // plays it at the sim's measured speed), so only a missing walk clip is an error
    if (clip === 'walk' && cur.clips.walk) continue;
    const n = cur.clips[clip];
    if (!n) {
      errors.push(`${slug}.${clip}: clip missing`);
      continue;
    }
    // v2 (item 57): an idle, hit or die clip that follows a timing table may change its length (checkTable holds it
    // to the table); the sim never reads those lengths. An attack never changes.
    const tagged = coreBySlug.get(slug)?.[clip]?.timing;
    const free = tagged !== undefined && ['idle', 'hit', 'die'].includes(clip) && String(tagged).startsWith(`${clip}.`);
    if (n.durationMs !== c.durationMs && !free) errors.push(`${slug}.${clip}: durationMs ${c.durationMs} -> ${n.durationMs}`);
    if (c.impactAt !== undefined && n.impactAt !== c.impactAt) errors.push(`${slug}.${clip}: impactAt ${c.impactAt} -> ${n.impactAt}`);
  }
}
// ANIM_SPEC 2.0/P5: attack variants share A's contract (same length and impact point, so the same
// pre-impact sum), checked on every unit, old or new.
for (const [slug, cur] of now) {
  const a = cur.clips.attack;
  if (!a) continue;
  for (const v of ['attack_b', 'attack_c']) {
    const c = cur.clips[v];
    if (!c) continue;
    if (c.durationMs !== a.durationMs) errors.push(`${slug}.${v}: durationMs ${c.durationMs} differs from attack ${a.durationMs}`);
    if (c.impactAt !== a.impactAt) errors.push(`${slug}.${v}: impactAt ${c.impactAt} differs from attack ${a.impactAt}`);
  }
}
// v2 timing tables: every clip that names one follows it (core, extras and pose sheets, every skin)
let tabled = 0;
for (const [where, clips] of sheetClips) {
  for (const [name, c] of Object.entries(clips)) {
    if (c.timing === undefined) continue;
    tabled++;
    errors.push(...checkTable(where, name, c, sheetHeight.get(where)));
  }
}
// Sheet meta: the impact step must start exactly at impactAt (the moment the runtime warps onto the sim hit)
let sheets = 0;
for (const age of readdirSync(UNITS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  for (const file of readdirSync(path.join(UNITS, age)).filter((f) => f.endsWith('.json'))) {
    const clips = JSON.parse(readFileSync(path.join(UNITS, age, file), 'utf8')).meta?.ageborn?.clips ?? {};
    sheets++;
    for (const [name, c] of Object.entries(clips)) {
      if (c.impactAt === undefined || !Array.isArray(c.durationsMs)) continue;
      const d = c.durationsMs;
      const total = d.reduce((a, b) => a + b, 0);
      const seq = Array.isArray(c.sequence) ? c.sequence : null;
      const where = `${age}/${file} ${name}`;
      let step = c.impactStep;
      if (step === undefined && c.impactFrame !== undefined) step = seq ? seq.indexOf(c.impactFrame) : c.impactFrame;
      if (step === undefined) continue;
      if (!Number.isInteger(step) || step <= 0 || step >= d.length) {
        errors.push(`${where}: impact step ${step} out of range (impactFrame ${c.impactFrame})`);
        continue;
      }
      if (c.impactStep !== undefined && c.impactFrame !== undefined && seq && seq[c.impactStep] !== c.impactFrame) errors.push(`${where}: impactStep ${c.impactStep} plays frame ${seq[c.impactStep]}, not impactFrame ${c.impactFrame}`);
      const pre = d.slice(0, step).reduce((a, b) => a + b, 0);
      if (Math.abs(pre - c.impactAt * total) > 0.5) errors.push(`${where}: the impact step ${step} starts at ${pre} ms, impactAt says ${(c.impactAt * total).toFixed(1)} ms`);
      if (c.holdStep !== undefined && !(Number.isInteger(c.holdStep) && c.holdStep >= 0 && c.holdStep < step)) errors.push(`${where}: holdStep ${c.holdStep} is not a step before the impact step ${step}`);
      if (c.holdLoop !== undefined && !(Array.isArray(c.holdLoop) && c.holdLoop.length === 2 && c.holdLoop.every((s) => Number.isInteger(s) && s >= 0 && s < step))) errors.push(`${where}: holdLoop ${JSON.stringify(c.holdLoop)} must be two steps before the impact step ${step}`);
    }
  }
}
// Aim data (queue item 44's art part; W0 COMMON C2): `aimDeg`, `release` and `omni` well formed on attack clips only, and
// every aimed variant (`<clip>_up45`, `_up70`, `_down`, in the extras sheet) naming its base with `aimOf` and keeping the
// base clip's timing exactly. Which clips must carry aim data comes from the content: tests/integrity/aimData.test.ts.
// (The Firing Line's kneeling shot `kneel_shot`, signatures drop 2, is a shot clip with aimed variants too.)
const AIMED = /^(attack(?:_b|_c|_alt)?|kneel_shot)_(up45|up70|down)$/;
let aimed = 0;
let aimClips = 0;
for (const age of readdirSync(UNITS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const files = readdirSync(path.join(UNITS, age)).filter((f) => f.endsWith('.json'));
  for (const core of files.filter((f) => !f.includes('.x.') && !f.endsWith('.x.json'))) {
    const stem = core.replace(/\.json$/, '');
    const hd = stem.endsWith('.hd') ? '.hd' : '';
    const base = hd ? stem.slice(0, -3) : stem;
    // the extras sheet and (ART-2) the drop-only pose sheets `<slug>.sig<N>.x`, which hold the kneeling shot's variants
    const extras = files.filter((f) => f === `${base}.x${hd}.json` || (f.startsWith(`${base}.sig`) && new RegExp(`^\\.sig\\d*\\.x${hd ? '\\.hd' : ''}\\.json$`).test(f.slice(base.length))));
    const read = (f) => JSON.parse(readFileSync(path.join(UNITS, age, f), 'utf8')).meta?.ageborn?.clips ?? {};
    const coreClips = read(core);
    const byFile = extras.map((f) => [`${age}/${f}`, read(f)]);
    const xClips = Object.assign({}, ...byFile.map(([, c]) => c));
    for (const [where, clips] of [[`${age}/${core}`, coreClips], ...byFile]) {
      for (const [name, c] of Object.entries(clips)) {
        const at = `${where} ${name}`;
        const variant = AIMED.exec(name);
        if (variant && where.endsWith(core)) errors.push(`${at}: an aimed variant belongs in the extras sheet`);
        if (c.aimDeg === undefined && c.release === undefined && c.omni === undefined && c.aimOf === undefined) continue;
        aimClips++;
        if (!/^(attack|kneel_shot)/.test(name) || c.impactAt === undefined) errors.push(`${at}: aim keys on a clip that is not an attack`);
        if (c.aimDeg !== undefined && !(Number.isFinite(c.aimDeg) && Math.abs(c.aimDeg) <= 180)) errors.push(`${at}: aimDeg ${c.aimDeg}`);
        if (c.aimDeg !== undefined && c.omni !== undefined) errors.push(`${at}: aimDeg and omni together`);
        if (c.omni !== undefined && c.omni !== true) errors.push(`${at}: omni ${c.omni}`);
        if (c.release !== undefined) {
          const r = c.release;
          if (!Number.isInteger(r?.frame) || r.frame < 0 || r.frame >= c.frames) errors.push(`${at}: release frame ${r?.frame} not a unique frame`);
          if (!Array.isArray(r?.atLu) || r.atLu.length !== 2 || !r.atLu.every(Number.isFinite) || (r.atLu[0] === 0 && r.atLu[1] === 0)) errors.push(`${at}: release atLu ${JSON.stringify(r?.atLu)}`);
        }
        if (!variant) {
          if (c.aimOf !== undefined) errors.push(`${at}: aimOf on a clip that is not an aimed variant`);
          continue;
        }
        aimed++;
        const base = coreClips[variant[1]] ?? xClips[variant[1]];
        if (c.aimOf !== variant[1] || !base) {
          errors.push(`${at}: aimOf ${c.aimOf}, base ${variant[1]} ${base ? 'present' : 'missing'}`);
          continue;
        }
        for (const k of ['frames', 'durationMs', 'impactAt', 'impactStep', 'holdStep']) if (c[k] !== base[k]) errors.push(`${at}: ${k} ${c[k]} != ${variant[1]}'s ${base[k]}`);
        for (const k of ['durationsMs', 'holdLoop']) if (JSON.stringify(c[k]) !== JSON.stringify(base[k])) errors.push(`${at}: ${k} differs from ${variant[1]}'s`);
        if ((c.sequence ?? []).length !== (base.sequence ?? []).length) errors.push(`${at}: sequence length differs from ${variant[1]}'s`);
        if (c.aimDeg === undefined) errors.push(`${at}: an aimed variant without aimDeg`);
      }
    }
  }
}
if (errors.length) {
  console.error(`timing changed against ${ref}:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`timing unchanged against ${ref} (${before.size} units); impact steps agree with impactAt in ${sheets} sheets; aim data well formed on ${aimClips} clips (${aimed} aimed variants keep their base timing); ${tabled} clips follow the v2 timing tables`);
