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
import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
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
import { GROUP_OF, GROUP_SEGMENTS, lastSegment, leavesOf, SegmentContext, type CustomizeGroup } from './groups';
import { BackdropTabIcon, BattlefieldTabIcon, EmotesGroupIcon, FlagsTabIcon, QuoteTabIcon, SlotIcon, SmileTabIcon, StatueTabIcon } from './icons';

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
  const [tab, setTabState] = useState<CustomizeTab>(p.route.tab === 'look' ? 'general' : (p.route.tab ?? 'general'));
  const group = GROUP_OF[tab];
  // Every segment shown is remembered for its group for the session (groups.ts `lastSegment`).
  const setTab = (v: CustomizeTab) => {
    if (GROUP_SEGMENTS[GROUP_OF[v]]) lastSegment[GROUP_OF[v]] = v;
    setTabState(v);
  };
  // The first segment shown (a deep link) is remembered too, in an effect rather than during render (P6 r2 N2).
  useEffect(() => {
    if (GROUP_SEGMENTS[group]) lastSegment[group] = tab;
  }, [tab]);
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
    // a group opens on the first segment with NEW items, else on its last segment this session, else on its first
    const leaves = leavesOf(g);
    setTab(leaves.find(hasFresh) ?? lastSegment[g] ?? leaves[0]!);
  };
  // The segment row: rendered once into a node the screen owns, which the panel's MockLayout hosts (groups.ts).
  const [slot] = useState<HTMLElement | null>(() => {
    if (typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.setAttribute('class', 'cust-seg');
    el.setAttribute('data-testid', 'cust-seg');
    return el;
  });
  // A keyboard change of segment moves focus with it: the new panel's layout takes the row's node in, and the
  // focused tab keeps focus (a node that moves loses it, so it is put back).
  const segFocus = useRef(false);
  const pickSegment = (v: CustomizeTab) => {
    segFocus.current = !!slot && slot.contains(document.activeElement);
    setTab(v);
  };
  useLayoutEffect(() => {
    if (!segFocus.current) return;
    segFocus.current = false;
    document.getElementById(`cust-seg-tab-${tab}`)?.focus();
  }, [tab]);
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
    { value: 'battlefield', label: t('ui.customize.groupBattlefield'), icon: <BattlefieldTabIcon size={20} />, testid: 'group-battlefield', badge: groupDot('battlefield') },
    { value: 'emotes', label: t('ui.customize.groupEmotes'), icon: <EmotesGroupIcon size={20} />, testid: 'group-emotes', badge: groupDot('emotes') },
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
  const segRow =
    segments && slot
      ? createPortal(
          <Tabs
            label={groups.find((g) => g.value === group)!.label}
            value={tab}
            onChange={pickSegment}
            idPrefix="cust-seg"
            testid={`cust-seg-${group}`}
            items={segments.map((v) => ({ value: v, label: SEG[v]!.label, icon: SEG[v]!.icon, testid: `tab-${v}`, badge: segDot(v) }))}
          />,
          slot,
        )
      : null;
  const body =
    tab === 'general' ? (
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
      // A tab root (no Back) may fold its head band into the group row on short phones (customize.css, SHORT-PHONES).
      class={router.showsBack.value ? undefined : 'cust-root'}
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
            {segRow}
            <SegmentContext.Provider value={segments && slot ? { slot, tab } : null}>{body}</SegmentContext.Provider>
          </div>
        </FreshContext.Provider>
      </div>
    </ScreenFrame>
  );
}
