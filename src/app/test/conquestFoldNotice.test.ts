/**
 * Release review F5: an R3 save (v17, Conquest stars on Kettle and Moss) loads in this build through the real store
 * and boot, gets the Conquest fold's Home notice once, and never again after it is closed. The save stays v18: the
 * notice is an optional field (`SaveDoc.foldNotice`), so no migration is involved.
 */
import { signal } from '@preact/signals';
import { describe, expect, it } from 'vitest';
import type { SaveDoc } from '@/contracts';
import { FixedClock } from '@/contracts/fakes/clock';
import { LocalSaveStore, MemoryStorage, SAVE_VERSION, SLOT_KEYS, decodeSlot, encodeEnvelope, migrate, validateSaveDoc, type Timers } from '@/save';
import r3 from '@/save/test/fixtures/v17.json';
import { createRouter } from '@/ui/router';
import { boot } from '../boot';
import { buildServices, DEFAULT_CHOICE, type Services } from '../services';
import { createUiServices, isMetaRules, type UiFlow } from '../uiServices';

const NOW = Date.UTC(2026, 11, 27, 12);

/** Timers that never fire on their own: the test flushes the store. */
const still: Timers = { set: () => 0, clear: () => undefined };

const noFlow: UiFlow = {
  begin: () => undefined,
  resume: () => undefined,
  retreat: () => undefined,
  quitSkirmish: () => undefined,
  watchReplay: () => undefined,
  openCapsules: () => undefined,
  openWardrobe: () => undefined,
  restart: () => undefined,
};

async function bootOn(storage: MemoryStorage): Promise<{ services: Services; store: LocalSaveStore; save: SaveDoc }> {
  const clock = new FixedClock(NOW);
  const store = new LocalSaveStore({ storage, clock, timers: still });
  const base = await buildServices({ choice: { ...DEFAULT_CHOICE, save: 'memory', audio: 'fake', art: 'fake' }, clock });
  const services: Services = { ...base, saveStore: store };
  const b = await boot({ search: '', services, idle: () => undefined });
  store.flush();
  if (!b.save) throw new Error('no save');
  return { services, store, save: b.save };
}

function slotDoc(storage: MemoryStorage): { v: number; doc: SaveDoc } | null {
  let best: { v: number; at: number; doc: SaveDoc } | null = null;
  for (const id of ['A', 'B'] as const) {
    const r = decodeSlot(id, storage.getItem(SLOT_KEYS[id]));
    if (!r.ok) continue;
    if (!best || r.envelope.writtenAt >= best.at) best = { v: r.envelope.v, at: r.envelope.writtenAt, doc: JSON.parse(r.envelope.payload) as SaveDoc };
  }
  return best;
}

describe('the Conquest fold notice on an R3 save (release review F5)', () => {
  it('an R3 save loads, shows the notice once, and never again once closed; the save stays at the live version', async () => {
    const storage = new MemoryStorage();
    const doc = JSON.parse(JSON.stringify(r3)) as { v: number; conquest: SaveDoc['conquest'] };
    expect(doc.v).toBe(17);
    expect(Object.values(doc.conquest.stars).flat().filter(Boolean).length).toBeGreaterThan(0);
    storage.setItem(SLOT_KEYS.A, encodeEnvelope(JSON.stringify(doc), 17, NOW - 86_400_000));

    // First boot of the new build: the tick decides the notice and the store writes it at the live version (v18, then
    // whatever the live chain reaches: MERGE15 push 57)
    const first = await bootOn(storage);
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(18);
    expect(first.save.v).toBe(SAVE_VERSION);
    expect(first.save.foldNotice).toMatchObject({ due: true, explain: true });
    const written = slotDoc(storage)!;
    expect(written.v).toBe(SAVE_VERSION);
    expect(written.doc.foldNotice).toEqual(first.save.foldNotice);
    expect(validateSaveDoc(written.doc).ok).toBe(true);

    // A reload before closing it shows it again (it is due until closed), unchanged
    const again = await bootOn(storage);
    expect(again.save.foldNotice).toEqual(first.save.foldNotice);

    // Home closes it through the services
    if (!isMetaRules(again.services.meta)) throw new Error('real meta expected');
    const sig = signal(again.save);
    const ui = createUiServices({
      services: again.services,
      meta: again.services.meta,
      save: sig,
      router: createRouter({ id: 'home' }),
      flow: noFlow,
      commit: (next, o) => {
        sig.value = next;
        void again.store.save(next, o);
      },
    });
    ui.closeFoldNotice();
    again.store.flush();
    expect(sig.value.foldNotice).toEqual({ due: false, explain: false, chests: [], titles: [] });
    ui.closeFoldNotice(); // closing twice writes nothing new
    expect(sig.value.foldNotice?.due).toBe(false);

    // Every later boot keeps it closed: the explanation never comes back
    for (let i = 0; i < 2; i += 1) {
      const later = await bootOn(storage);
      expect(later.save.v).toBe(SAVE_VERSION);
      expect(later.save.foldNotice).toEqual({ due: false, explain: false, chests: [], titles: [] });
    }
  });

  it('a damaged notice field is dropped, not the save', () => {
    const m = migrate(JSON.parse(JSON.stringify(r3)));
    if (!m.ok) throw new Error(m.reason);
    const v18 = m.doc as SaveDoc;
    expect(validateSaveDoc(v18).ok).toBe(true);
    const bad = validateSaveDoc({ ...v18, foldNotice: { due: 'yes', chests: 3 } });
    expect(bad.ok).toBe(true);
    if (bad.ok) expect(bad.value.foldNotice).toBeUndefined();
    const good = { due: true, explain: true, chests: [{ stars: 9, capsuleId: 'cap_x' }], titles: ['conqueror'] };
    const kept = validateSaveDoc({ ...v18, foldNotice: good });
    expect(kept.ok && kept.value.foldNotice).toEqual(good);
  });
});
