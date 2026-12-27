/**
 * Customize (owner feedback 2026-09-28, DESIGN A18.9.4): one place for how your army, your base and
 * your profile look.
 *
 * - Troops: every unit and turret skin (owned ones equip at once; locked ones show their rarity and
 *   the Dust price when craftable), the same tiles as the Collection's Skins tab.
 * - Bases: the base skins per age in one grid (the collection's models and the A5.8 troop-system base
 *   skin, Crystal Spire), with the live diorama and a Damage toggle.
 * - Backdrops: the scene of each age and one sky for every age (PLAN 2b), with the live diorama.
 * - Flags: the base flag and the national flag (only ever the player's own pick).
 * - Decorations: three fixed spots on the base.
 * - Emotes and Quotes: the battle wheel (fixed lines only; no text chat).
 * - General (first tab, owner request 2026-10-07): the avatar creator plus frame, banner and title as
 *   picture tiles ("Banner & title" moved here).
 *
 * Item 61 (finding 10): the eight collections sit in four groups, so the top row fits a phone: General,
 * Troops, Battlefield (a segment row: Bases, Backdrops, Flags, Decorations) and Emotes (Emotes, Quotes).
 * The `CustomizeTab` ids are unchanged, so every deep link ("Try it on", the Collection's flag button)
 * lands on its segment inside its group.
 *
 * Base tabs show a live mock-up of the base; every collection shows "12/40 found". Everything shown
 * exists in the content; nothing here can be bought (A15 red lines). Items that arrived from a capsule,
 * a crate or a reward wear a NEW pip until seen, and their group and segment a dot (save v15, `fresh.ts`).
 */
import './customize.css';
import type { SkinDef } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { Pill } from '../../components/Chips';
import { BrushIcon, CastleIcon } from '../../components/icons';
import { ScreenFrame } from '../../components/Layout';
import { Tabs } from '../../components/Tabs';
import type { CustomizeTab, RouteOf } from '../../router';
import { SkinTile } from '../collection/CollectionScreen';
import { useUi } from '../context';
import { ALL_COLLECTIONS, progressOf } from '../model/cosmetics';
import { GeneralPanel } from './GeneralPanel';
import { BackdropsPanel, BasesPanel, DecorationsPanel, EmotesPanel, FlagsPanel, QuotesPanel } from './CollectionPanels';
import { AGE_PAGED, FreshContext, freshKeys, TAB_COLLECTIONS } from './fresh';
import { GROUP_OF, GROUP_SEGMENTS, leavesOf, SegmentContext, type CustomizeGroup } from './groups';
import { BackdropTabIcon, FlagsTabIcon, QuoteTabIcon, SlotIcon, SmileTabIcon, StatueTabIcon } from './icons';

const isBaseSkin = (k: SkinDef): boolean => k.target.startsWith('base.');

/** Owned skins first, then the rest in content order. */
function ownedFirst(list: SkinDef[], owned: readonly string[]): SkinDef[] {
  return [...list.filter((k) => owned.includes(k.id)), ...list.filter((k) => !owned.includes(k.id))];
}

function SkinGrid(p: { skins: SkinDef[]; testid: string }) {
  const { save, t } = useUi();
  const owned = save.value.skins.owned;
  const have = p.skins.filter((k) => owned.includes(k.id)).length;
  return (
    <>
      <p class="cust-count" data-testid={`${p.testid}-count`}>
        {t('ui.customize.owned', { n: have, max: p.skins.length })}
      </p>
      {have === 0 ? <p class="cust-hint">{t('ui.customize.howToGet')}</p> : null}
      <div class="col-skins cust-skins" data-testid={p.testid}>
        {ownedFirst(p.skins, owned).map((k) => (
          <SkinTile key={k.id} skin={k} />
        ))}
      </div>
    </>
  );
}

export function CustomizeScreen(p: { route: RouteOf<'customize'> }) {
  const { save, content, t, router, services } = useUi();
  const s = save.value;
  // "Banner & title" moved into General (owner request 2026-10-07); the old tab id opens General.
  const [tab, setTab] = useState<CustomizeTab>(p.route.tab === 'look' ? 'general' : (p.route.tab ?? 'general'));
  const group = GROUP_OF[tab];
  // The segment each group showed last on this visit, so a group opens where the player left it.
  const [last, setLast] = useState<Partial<Record<CustomizeGroup, CustomizeTab>>>({});
  // NEW until seen (save v15): the cards keep this visit's pips, and opening a tab marks its items seen;
  // base skins and scenes are marked by their panel, one age page at a time (`AGE_PAGED`, review 3b)
  const [fresh] = useState<ReadonlySet<string>>(() => new Set(s.cosmetics.fresh ?? []));
  useEffect(() => {
    const keys = freshKeys(save.peek(), content, (TAB_COLLECTIONS[tab] ?? []).filter((c) => !AGE_PAGED.includes(c)));
    if (keys.length > 0) services.markCosmeticsSeen(keys);
  }, [tab]);
  const hasFresh = (v: CustomizeTab) => freshKeys(s, content, TAB_COLLECTIONS[v] ?? []).length > 0;
  const newDot = (testid: string) => <i class="cust-newdot" role="img" aria-label={t('cosmetic.ui.newItems')} data-testid={testid} />;
  // A group wears the dot while any of its segments holds NEW items; the segment that holds them wears it too.
  const groupDot = (g: CustomizeGroup) => (leavesOf(g).some(hasFresh) ? newDot(`group-new-${g}`) : undefined);
  const segDot = (v: CustomizeTab) => (hasFresh(v) ? newDot(`tab-new-${v}`) : undefined);
  const pickGroup = (g: CustomizeGroup) => {
    if (g === group) return;
    setLast((m) => ({ ...m, [group]: tab }));
    // a group opens on its last segment this visit, else on the first segment with NEW items, else its first
    const leaves = leavesOf(g);
    setTab(last[g] ?? leaves.find(hasFresh) ?? leaves[0]!);
  };
  const all = content.order.skins.map((id) => content.skins[id]!);
  const troops = all.filter((k) => !isBaseSkin(k));
  // "N/M found" over every skin and every cosmetic collection
  const skinsOwned = all.filter((k) => s.skins.owned.includes(k.id)).length;
  const cos = ALL_COLLECTIONS.map((c) => progressOf(s, content, c));
  const owned = skinsOwned + cos.reduce((n, g) => n + g.owned, 0);
  const total = all.length + cos.reduce((n, g) => n + g.total, 0);
  const groups = [
    { value: 'general', label: t('avatar.ui.general'), icon: <SlotIcon slot="face" size={20} />, testid: 'group-general', badge: groupDot('general') },
    { value: 'troops', label: t('ui.customize.troops'), icon: <BrushIcon size={20} />, testid: 'group-troops' },
    { value: 'battlefield', label: t('ui.customize.groupBattlefield'), icon: <CastleIcon size={20} />, testid: 'group-battlefield', badge: groupDot('battlefield') },
    { value: 'emotes', label: t('ui.customize.groupEmotes'), icon: <SmileTabIcon size={20} />, testid: 'group-emotes', badge: groupDot('emotes') },
  ] as const;
  // the segments reuse the collections' own names and tab icons
  const SEG: Readonly<Partial<Record<CustomizeTab, { label: string; icon: ComponentChildren }>>> = {
    bases: { label: t('ui.customize.bases'), icon: <CastleIcon size={18} /> },
    backdrops: { label: t('cosmetic.ui.tab.backdrops'), icon: <BackdropTabIcon size={18} /> },
    flags: { label: t('cosmetic.ui.tab.flags'), icon: <FlagsTabIcon size={18} /> },
    decorations: { label: t('cosmetic.ui.tab.decorations'), icon: <StatueTabIcon size={18} /> },
    emotes: { label: t('ui.customize.emotes'), icon: <SmileTabIcon size={18} /> },
    quotes: { label: t('cosmetic.ui.tab.quotes'), icon: <QuoteTabIcon size={18} /> },
  };
  const segments = GROUP_SEGMENTS[group];
  // the segment row goes to the top of the panel's list column (MockLayout), beside the preview
  const segRow = segments ? (
    <Tabs
      label={groups.find((g) => g.value === group)!.label}
      value={tab}
      onChange={setTab}
      idPrefix="cust-seg"
      testid={`cust-seg-${group}`}
      items={segments.map((v) => ({ value: v, label: SEG[v]!.label, icon: SEG[v]!.icon, testid: `tab-${v}`, badge: segDot(v) }))}
    />
  ) : null;
  const body =
    tab === 'general' || tab === 'look' ? (
      <GeneralPanel {...(p.route.tab === 'look' ? { initialTab: 'banner' as const } : {})} />
    ) : tab === 'troops' ? (
      <SkinGrid skins={troops} testid="cust-troops" />
    ) : tab === 'bases' ? (
      // the troop-system base skin (Crystal Spire) sits in the same grid (PLAN 2f interface 7)
      <BasesPanel />
    ) : tab === 'backdrops' ? (
      <BackdropsPanel />
    ) : tab === 'flags' ? (
      <FlagsPanel />
    ) : tab === 'decorations' ? (
      <DecorationsPanel />
    ) : tab === 'emotes' ? (
      <EmotesPanel />
    ) : (
      <QuotesPanel />
    );
  return (
    <ScreenFrame
      id="customize"
      title={t('ui.nav.customize')}
      onBack={router.showsBack.value ? () => router.back() : undefined}
      subtitle={
        <Pill tone="neutral" icon={<BrushIcon size={16} />} testid="cust-total">
          {t('cosmetic.ui.found', { n: owned, max: total })}
        </Pill>
      }
    >
      <div class="col cust">
        {/* Four groups, each with icon and label (U9); a group of several collections shows them as a segment row. */}
        <Tabs label={t('ui.nav.customize')} value={group} onChange={pickGroup} variant="folder" idPrefix="cust" testid="cust-groups" items={groups} />
        <FreshContext.Provider value={fresh}>
          <div class={`col-panel cust-panel cust-panel--${tab}${segments ? ' cust-panel--seg' : ''}`} role="tabpanel" id="cust-panel" aria-labelledby={`cust-tab-${group}`} key={group}>
            <SegmentContext.Provider value={segRow}>
              {segments ? (
                <div class="cust-body" role="tabpanel" id="cust-seg-panel" aria-labelledby={`cust-seg-tab-${tab}`}>
                  {body}
                </div>
              ) : (
                body
              )}
            </SegmentContext.Provider>
          </div>
        </FreshContext.Provider>
      </div>
    </ScreenFrame>
  );
}
