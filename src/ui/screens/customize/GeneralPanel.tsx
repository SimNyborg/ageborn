/**
 * Customize › General (owner request 2026-10-07, "Make your General", AUDIT §6.6): the player designs
 * a cartoon General and picks the profile frame, banner and title, all as picture tiles.
 *
 * - Left: the live preview (blinks and breathes) on the chosen banner, with the name and title ribbon.
 * - Right: slot tabs (icon over a short label, item 61), a colour row for tinted slots and a grid of
 *   tiles. An owned part shows on the General and equips at once (U14: Undo, shown after a change,
 *   puts the last look back). A locked wearable shows its rarity and how it is earned; tapping it
 *   tries it on in the preview only. No price and no buy (owner request 2026-10-07: no "never sold"
 *   slogan either). Shuffle keeps its word on the stage.
 * - The same panel opens from Profile's pencil (a cross-tab jump; Back returns to Profile, U4).
 */
import './general.css';
import { bannerNameKey, frameNameKey, rarityNameKey, titleNameKey } from '@/content/keys';
import type { AvatarPartDef, Content } from '@/content/types';
import type { AvatarSlot, AvatarTint, CardId } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { accessoryCrop, AvatarLookView, loadWearableArt, randomStarterLook, resolveLook, type AvatarCrop, type ResolvedLook } from '../../components/Avatar';
import { BannerArt, FRAME_COLORS, TitleRibbon, titleTier } from '../../components/avatar/ProfileArt';
import { founderSpecial, isFounderTitle } from '../founder/lazy';
import { TINTS } from '../../components/avatar/palette';
import { Button } from '../../components/Button';
import { CardArt } from '../../components/CardTile';
import { CheckIcon, LockIcon, RARITY_COLOR, RarityGem, RefreshIcon, UndoIcon } from '../../components/icons';
import { reducedMotion } from '../../components/motion';
import { useUi } from '../context';
import { cardTile, isOwned } from '../model/cards';
import { findItem, sourceText } from '../model/cosmetics';
import { SlotIcon } from './icons';
import { isCosmeticReleased } from '@/content/release';
import { rankLabel, rankProgress, ranksOn, serviceFrames } from '../model/ranks';
import { RankSeat } from '../../components/ranks/RankBadge';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';

export type GeneralTab = AvatarSlot | 'frame' | 'banner' | 'title' | 'portrait';

const LOOK_TABS: AvatarSlot[] = ['face', 'hair', 'eyes', 'brows', 'nose', 'mouth', 'facialHair', 'headwear', 'top', 'accessory', 'background'];
const PROFILE_TABS: GeneralTab[] = ['frame', 'banner', 'title', 'portrait'];

/** How a slot's tiles are cropped: features up close, hair and hats as heads, tops and backdrops as busts. */
const TILE_CROP: Record<AvatarSlot, AvatarCrop> = {
  face: 'head',
  eyes: 'face',
  brows: 'face',
  nose: 'face',
  mouth: 'face',
  hair: 'head',
  facialHair: 'head',
  headwear: 'head',
  top: 'bust',
  accessory: 'bust',
  background: 'bust',
};

const TINT_OF: Partial<Record<AvatarSlot, AvatarTint>> = { face: 'skin', hair: 'hair', brows: 'hair', facialHair: 'hair', eyes: 'eyes', top: 'cloth' };

const withPart = (l: ResolvedLook, slot: AvatarSlot, id: string): ResolvedLook => ({ ...l, parts: { ...l.parts, [slot]: id } });

/**
 * What a creator tile draws (AUDIT §6.6): the player's General wearing the part, with whatever would
 * hide it taken off, so tiles in one row differ only in that part. Face shapes go on a bald, beardless,
 * hatless head; features lose the hat and glasses; hair loses the hat; a mouth loses the beard.
 */
const TILE_STRIP: Partial<Record<AvatarSlot, Partial<Record<AvatarSlot, string>>>> = {
  face: { hair: 'hair_bald', facialHair: 'beard_none', headwear: 'hat_none', accessory: 'acc_none' },
  eyes: { headwear: 'hat_none', accessory: 'acc_none' },
  brows: { headwear: 'hat_none', accessory: 'acc_none' },
  nose: { headwear: 'hat_none', accessory: 'acc_none' },
  mouth: { headwear: 'hat_none', facialHair: 'beard_none', accessory: 'acc_none' },
  hair: { headwear: 'hat_none' },
  facialHair: { headwear: 'hat_none', accessory: 'acc_none' },
  accessory: { headwear: 'hat_none' },
};
const tileLook = (l: ResolvedLook, slot: AvatarSlot, id: string): ResolvedLook => ({ ...l, parts: { ...l.parts, ...TILE_STRIP[slot], [slot]: id } });

function avatarTables(content: Content): Content['cosmetics']['avatar'] | null {
  return (content.cosmetics as Partial<Content['cosmetics']> | null)?.avatar ?? null;
}

/** The General creator and profile look (Customize › General). */
export function GeneralPanel(p: { initialTab?: GeneralTab }) {
  const { save, content, t, services, sound } = useUi();
  const s = save.value;
  const tables = avatarTables(content);
  const [tab, setTab] = useState<GeneralTab>(p.initialTab ?? 'face');
  const [trying, setTrying] = useState<string | null>(null);
  const [history, setHistory] = useState<ResolvedLook[]>([]);
  const [pop, setPop] = useState(0);
  useEffect(() => {
    void loadWearableArt();
  }, []);
  const current = resolveLook(s.profile.avatar);
  const owned = new Set(s.cosmetics.owned);
  const parts = tables?.parts ?? [];
  const tryPart = trying ? parts.find((x) => x.id === trying) : undefined;
  const preview = tryPart ? withPart(current, tryPart.slot, tryPart.id) : current;
  const ownsPart = (x: AvatarPartDef) => x.rarity === 'starter' || owned.has(`avatar.${x.id}`);
  const wear = parts.filter((x) => x.rarity !== 'starter');
  const wearOwned = wear.filter(ownsPart).length;

  const apply = (look: ResolvedLook['parts'], tints?: Partial<ResolvedLook['tints']>) => {
    setHistory((h) => [...h, current].slice(-20));
    const r = services.equipCosmetic({ slot: 'avatar', look, ...(tints ? { tints } : {}) });
    if (r.ok) {
      setPop((n) => n + 1);
      sound?.('ui_pop');
    } else sound?.('ui_deny');
  };
  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    services.equipCosmetic({ slot: 'avatar', look: last.parts, tints: last.tints });
    setPop((n) => n + 1);
    sound?.('ui_toggle');
  };
  const shuffle = () => {
    const next = randomStarterLook((Math.random() * 0x7fffffff) | 0);
    // Shuffle rerolls starter parts only: earned wearables stay on.
    const keep: ResolvedLook['parts'] = {};
    for (const [slot, id] of Object.entries(current.parts) as [AvatarSlot, string][]) {
      const def = parts.find((x) => x.id === id);
      if (def && def.rarity !== 'starter') keep[slot] = id;
    }
    setTrying(null);
    apply({ ...next.parts, ...keep }, next.tints);
  };

  const { strip, fade } = useEdgeFade(tab);

  const frame = s.profile.frame;
  const rank = ranksOn(content) ? rankProgress(s, content).rank : null;
  const avatar = (
    <AvatarLookView
      look={preview}
      size={220}
      crop="bust"
      pop={pop}
      ring={frame}
      frameColor={FRAME_COLORS[frame] ?? FRAME_COLORS.none}
      class="gen-stage__avatar"
      testid="gen-preview"
      label={s.profile.name}
    />
  );
  const tryItem = tryPart ? findItem(content, `avatar.${tryPart.id}`) : undefined;
  return (
    <div class="gen" data-testid="cust-general">
      <div class="gen-stage">
        <div class="gen-stage__hero">
          <BannerArt id={s.profile.banner} backer class="gen-stage__banner" />
          <div class="gen-stage__plate">
            {rank ? (
              // Queue item 9: the badge sits in the frame's seat here too, as on every avatar of 44 px or more (6.1).
              <RankSeat size={220} badge={badgeForRank(rank.index)} label={rankLabel(t, content, rank)} class="gen-stage__seat" testid="gen-preview-rank">
                {avatar}
              </RankSeat>
            ) : (
              avatar
            )}
            {tryPart ? (
              <span class="gen-stage__trying" style={{ '--rar': RARITY_COLOR[tryPart.rarity as 'common'] }} data-testid="gen-trying">
                {t('avatar.ui.tryingOn')}
              </span>
            ) : null}
          </div>
          <div class="gen-stage__id">
            <b class="gen-stage__name">{s.profile.name}</b>
            {s.profile.title ? <TitleRibbon text={t(titleNameKey(s.profile.title))} tier={isFounderTitle(content, s.profile.title) ? 'ochre' : titleTier(content.cosmetics.titles.find((x) => x.id === s.profile.title))} /> : null}
          </div>
        </div>
        {tryPart && tryItem ? (
          <p class="gen-stage__source" data-testid="gen-source">
            <b>{t(tryPart.nameKey)}</b> · {t(rarityNameKey(tryItem.rarity))}
            <br />
            {sourceText(t, tryItem)}
          </p>
        ) : (
          <p class="gen-stage__found" data-testid="gen-found">
            {t('avatar.ui.wardrobe')}: {t('avatar.ui.wardrobeFound', { n: wearOwned, total: wear.length })}
          </p>
        )}
        <div class="gen-stage__tools">
          {/* Item 61: Undo shows once there is something to undo; both keep their word (U9). */}
          {history.length > 0 ? (
            <Button kind="secondary" size="s" icon={<UndoIcon size={20} />} onClick={undo} class="gen-tool gen-undo" testid="gen-undo">
              {t('avatar.ui.undo')}
            </Button>
          ) : (
            <span />
          )}
          <Button kind="secondary" size="s" icon={<RefreshIcon size={20} />} onClick={shuffle} class="gen-tool" testid="gen-shuffle">
            {t('avatar.ui.shuffle')}
          </Button>
        </div>
      </div>
      <div class="gen-edit">
        <div ref={strip} class="gen-tabs" role="tablist" aria-label={t('avatar.ui.look')} data-testid="gen-tabs" data-fade-start={fade.start ? '' : undefined} data-fade-end={fade.end ? '' : undefined}>
          {[...LOOK_TABS, ...PROFILE_TABS].map((x) => (
            <button
              key={x}
              type="button"
              role="tab"
              aria-selected={tab === x}
              class={`gen-tab${tab === x ? ' is-on' : ''}${PROFILE_TABS.includes(x) && x === 'frame' ? ' gen-tab--split' : ''}`}
              data-testid={`gen-tab-${x}`}
              onClick={() => {
                setTab(x);
                setTrying(null);
                sound?.('ui_tab');
              }}
            >
              <SlotIcon slot={x} size={22} />
              <span>{t(`avatar.slot.${x}`)}</span>
            </button>
          ))}
        </div>
        {tab === 'frame' ? (
          <FrameGrid look={current} />
        ) : tab === 'banner' ? (
          <BannerGrid />
        ) : tab === 'title' ? (
          <TitleGrid />
        ) : tab === 'portrait' ? (
          <PortraitGrid look={current} />
        ) : (
          <PartGrid
            slot={tab}
            look={current}
            parts={parts.filter((x) => x.slot === tab)}
            owns={ownsPart}
            trying={trying}
            onPick={(x) => {
              if (!ownsPart(x)) {
                setTrying(trying === x.id ? null : x.id);
                sound?.('ui_toggle');
                return;
              }
              setTrying(null);
              if (current.parts[x.slot] !== x.id) apply({ [x.slot]: x.id });
            }}
            onTint={(tint, n) => apply({}, { [tint]: n })}
          />
        )}
      </div>
    </div>
  );
}

/**
 * The part strip (item 61): each side that has more tabs fades out, as the shared Tabs strip does; the selected tab
 * scrolls clear of the fade on every change (review round 1, FIX 4: on a desktop the last slots were out of reach),
 * and a vertical mouse wheel scrolls the strip sideways.
 */
function useEdgeFade(selected: string) {
  const strip = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState<{ start: boolean; end: boolean }>({ start: false, end: false });
  const first = useRef(true);
  useLayoutEffect(() => {
    const box = strip.current;
    if (!box) return;
    const update = () => {
      const max = box.scrollWidth - box.clientWidth;
      const start = max > 1 && box.scrollLeft > 1;
      const end = max > 1 && box.scrollLeft < max - 1;
      setFade((f) => (f.start === start && f.end === end ? f : { start, end }));
    };
    const wheel = (e: WheelEvent) => {
      const max = box.scrollWidth - box.clientWidth;
      if (max <= 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const to = Math.max(0, Math.min(max, box.scrollLeft + e.deltaY));
      if (to === box.scrollLeft) return;
      e.preventDefault();
      box.scrollLeft = to;
    };
    update();
    box.addEventListener('scroll', update, { passive: true });
    box.addEventListener('wheel', wheel, { passive: false });
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
    ro?.observe(box);
    return () => {
      box.removeEventListener('scroll', update);
      box.removeEventListener('wheel', wheel);
      ro?.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    const box = strip.current;
    const on = box?.querySelector<HTMLElement>('.gen-tab.is-on');
    const instant = first.current;
    first.current = false;
    if (!box || !on || box.scrollWidth <= box.clientWidth + 1) return;
    // clear of the 32 px fade with room to spare (44 px, as the shared Tabs)
    const pad = 44;
    const left = on.offsetLeft;
    const right = left + on.offsetWidth;
    let to = box.scrollLeft;
    if (left - pad < box.scrollLeft) to = left - pad;
    else if (right + pad > box.scrollLeft + box.clientWidth) to = right + pad - box.clientWidth;
    to = Math.max(0, Math.min(box.scrollWidth - box.clientWidth, to));
    if (Math.abs(to - box.scrollLeft) < 1) return;
    if (instant || reducedMotion(box) || typeof box.scrollTo !== 'function') box.scrollLeft = to;
    else box.scrollTo({ left: to, behavior: 'smooth' });
  }, [selected]);
  return { strip, fade };
}

function Tile(p: { on: boolean; locked: boolean; trying?: boolean; label: string; rarity?: string; onClick: () => void; testid: string; children: ComponentChildren; wide?: boolean }) {
  return (
    <button
      type="button"
      class={`gen-tile${p.on ? ' is-on' : ''}${p.locked ? ' is-locked' : ''}${p.trying ? ' is-trying' : ''}${p.wide ? ' gen-tile--wide' : ''}`}
      style={p.rarity ? { '--rar': RARITY_COLOR[p.rarity as 'common'] } : undefined}
      aria-pressed={p.on}
      aria-label={p.label}
      title={p.label}
      data-testid={p.testid}
      data-tile=""
      data-rarity={p.rarity}
      onClick={p.onClick}
    >
      <span class="gen-tile__art">{p.children}</span>
      {p.rarity === 'epic' || p.rarity === 'legendary' ? <span class="gen-tile__spark" aria-hidden="true" /> : null}
      {p.rarity ? (
        <span class="gen-tile__gem" aria-hidden="true">
          <RarityGem rarity={p.rarity as 'common'} size={14} />
        </span>
      ) : null}
      {p.on ? (
        <span class="gen-tile__mark" aria-hidden="true">
          <CheckIcon size={14} />
        </span>
      ) : p.locked ? (
        <span class="gen-tile__mark gen-tile__mark--lock" aria-hidden="true">
          <LockIcon size={14} />
        </span>
      ) : null}
    </button>
  );
}

function PartGrid(p: {
  slot: AvatarSlot;
  look: ResolvedLook;
  parts: AvatarPartDef[];
  owns: (x: AvatarPartDef) => boolean;
  trying: string | null;
  onPick: (x: AvatarPartDef) => void;
  onTint: (tint: AvatarTint, n: number) => void;
}) {
  const { t, content } = useUi();
  const tint = TINT_OF[p.slot];
  // Starters first, then owned wearables, then the locked ones (each in content order).
  const sorted = useMemo(() => {
    const st = p.parts.filter((x) => x.rarity === 'starter');
    const ow = p.parts.filter((x) => x.rarity !== 'starter' && p.owns(x));
    const lk = p.parts.filter((x) => x.rarity !== 'starter' && !p.owns(x));
    return [...st, ...ow, ...lk];
  }, [p.parts, p.owns]);
  const crop = TILE_CROP[p.slot];
  return (
    <div class="gen-body">
      {tint ? (
        <div class="gen-swatches" role="radiogroup" aria-label={t(`avatar.tint.${tint}`)} data-testid="gen-swatches">
          {TINTS[tint].map((hex, i) => (
            <button
              key={hex}
              type="button"
              role="radio"
              aria-checked={p.look.tints[tint] === i}
              aria-label={`${t(`avatar.tint.${tint}`)} ${i + 1}`}
              class={`gen-swatch${p.look.tints[tint] === i ? ' is-on' : ''}`}
              style={{ '--sw': hex }}
              data-testid={`gen-swatch-${tint}-${i}`}
              data-tile=""
              onClick={() => {
                if (p.look.tints[tint] !== i) p.onTint(tint, i);
              }}
            />
          ))}
        </div>
      ) : null}
      <div class={`gen-grid gen-grid--${crop}`} data-testid="gen-grid">
        {sorted.map((x) => {
          const have = p.owns(x);
          const item = x.rarity === 'starter' ? undefined : findItem(content, `avatar.${x.id}`);
          const label = `${t(x.nameKey)}${have ? '' : `. ${t('avatar.ui.locked')}: ${item ? sourceText(t, item) : ''}`}`;
          return (
            <Tile
              key={x.id}
              on={p.look.parts[p.slot] === x.id}
              locked={!have}
              trying={p.trying === x.id}
              label={label}
              {...(x.rarity !== 'starter' ? { rarity: x.rarity } : {})}
              onClick={() => p.onPick(x)}
              testid={`gen-part-${x.id}`}
            >
              <AvatarLookView look={tileLook(p.look, p.slot, x.id)} size={72} crop={p.slot === 'accessory' ? accessoryCrop(x.id) : crop} detail="full" />
            </Tile>
          );
        })}
      </div>
    </div>
  );
}

function FrameGrid(p: { look: ResolvedLook }) {
  const { save, content, t, services } = useUi();
  const s = save.value;
  const frames = [{ id: 'none', codexLevel: 0, nameKey: '' }, ...content.cosmetics.frames.flatMap((f) => (f.codexLevel !== undefined ? [{ ...f, codexLevel: f.codexLevel }] : []))];
  // Queue item 9 (behind the ranks switch): the released service frames come first, as their own row.
  const service = ranksOn(content) ? serviceFrames(content).filter(isCosmeticReleased) : [];
  const rankIndex = service.length > 0 ? rankProgress(s, content).rank.index : 0;
  // Queue item 35: the founder frame, its own Special row, only when this save owns it
  const special = founderSpecial(s, content).frame;
  // NEW until seen: the frames a promotion (or a Founders' Wall hand) granted wear a pip for this visit, and leave the list at once.
  const [fresh] = useState<ReadonlySet<string>>(() => new Set((s.cosmetics.fresh ?? []).filter((k) => (service.some((f) => f.id === k) || k === special) && s.cosmetics.owned.includes(k))));
  useEffect(() => {
    if (fresh.size > 0) services.markCosmeticsSeen([...fresh]);
  }, []);
  const tile = (id: string, name: string, locked: boolean, hint: string | null) => (
    <Tile
      key={id}
      on={s.profile.frame === id}
      locked={locked}
      label={locked && hint ? `${name}. ${hint}` : name}
      onClick={() => {
        if (!locked && s.profile.frame !== id) services.setProfile({ frame: id });
      }}
      testid={`frame-${id}`}
    >
      <span class={`gen-frame gen-frame--${id}`} style={{ '--frame': FRAME_COLORS[id] ?? FRAME_COLORS.none }}>
        <AvatarLookView look={p.look} size={54} crop="head" ring={id} frameColor={FRAME_COLORS[id] ?? FRAME_COLORS.none} />
      </span>
      {locked && hint ? (
        <small class="gen-tile__hint" data-tag="" data-clip-check="">
          {hint}
        </small>
      ) : null}
      {fresh.has(id) && !locked ? (
        <span class="gen-tile__new" data-tag="" data-testid={`new-frame-${id}`}>
          {t('cosmetic.ui.new')}
        </span>
      ) : null}
    </Tile>
  );
  const codex = frames.map((f) => {
    const locked = f.codexLevel > s.codexLevel;
    return tile(f.id, f.id === 'none' ? t('avatar.ui.frameNone') : t(frameNameKey(f.id)), locked, locked ? t('avatar.ui.frameLocked', { n: f.codexLevel }) : null);
  });
  if (service.length === 0 && !special) {
    return (
      <div class="gen-body">
        <div class="gen-grid gen-grid--head" data-testid="gen-frames">
          {codex}
        </div>
      </div>
    );
  }
  return (
    <div class="gen-body">
      {special ? (
        <>
          <h3 class="gen-row">{t('founder.customize.row')}</h3>
          <div class="gen-grid gen-grid--head" data-testid="gen-frames-special">
            {tile(special, t(frameNameKey(special)), false, null)}
          </div>
        </>
      ) : null}
      {service.length > 0 ? (
        <>
          <h3 class="gen-row">{t('avatar.ui.frameRowService')}</h3>
          <div class="gen-grid gen-grid--head" data-testid="gen-frames-service">
            {service.map((f) => {
              const rank = content.ranks.list[(f.rank ?? 1) - 1]!;
              const locked = !s.cosmetics.owned.includes(f.id) && rankIndex < rank.index;
              return tile(f.id, t(f.nameKey), locked, locked ? t('ui.rank.locked', { n: rank.index, name: t(rank.nameKey) }) : null);
            })}
          </div>
        </>
      ) : null}
      <h3 class="gen-row">{t('avatar.ui.frameRowCodex')}</h3>
      <div class="gen-grid gen-grid--head" data-testid="gen-frames">
        {codex}
      </div>
    </div>
  );
}

function BannerGrid() {
  const { save, content, t, services } = useUi();
  const s = save.value;
  const c = content.cosmetics;
  const owns = (id: string) => id === c.defaults.banner || s.cosmetics.owned.includes(id);
  // Queue item 35: the founder banner, its own Special row, only when this save owns it
  const special = founderSpecial(s, content).banner;
  const [fresh] = useState(() => special !== null && (s.cosmetics.fresh ?? []).includes(special));
  useEffect(() => {
    if (fresh && special) services.markCosmeticsSeen([special]);
  }, []);
  const specialRow = special ? (
    <>
      <h3 class="gen-row">{t('founder.customize.row')}</h3>
      <div class="gen-grid gen-grid--banner" data-testid="gen-banners-special">
        <Tile on={s.profile.banner === special} locked={false} label={t(bannerNameKey(special))} onClick={() => s.profile.banner !== special && services.setProfile({ banner: special })} testid={`banner-${special}`}>
          <BannerArt id={special} width={40} />
          <small class="gen-tile__hint" data-tag="" data-clip-check="">
            {t(bannerNameKey(special))}
          </small>
          {fresh ? (
            <span class="gen-tile__new" data-tag="" data-testid={`new-banner-${special}`}>
              {t('cosmetic.ui.new')}
            </span>
          ) : null}
        </Tile>
      </div>
    </>
  ) : null;
  return (
    <div class="gen-body">
      {specialRow}
      {special ? <h3 class="gen-row">{t('founder.customize.arenaRow')}</h3> : null}
      <div class="gen-grid gen-grid--banner" data-testid="gen-banners">
        {c.banners.map((b) => {
          const locked = !owns(b.id);
          const name = t(bannerNameKey(b.id));
          return (
            <Tile
              key={b.id}
              on={s.profile.banner === b.id}
              locked={locked}
              label={locked ? `${name}. ${t('avatar.ui.bannerLocked', { n: b.arena })}` : name}
              onClick={() => {
                if (!locked && s.profile.banner !== b.id) services.setProfile({ banner: b.id });
              }}
              testid={`banner-${b.id}`}
            >
              <BannerArt id={b.id} width={40} />
              <small class="gen-tile__hint" data-tag="" data-clip-check="">
                {locked ? t('avatar.ui.bannerLocked', { n: b.arena }) : name}
              </small>
            </Tile>
          );
        })}
      </div>
    </div>
  );
}

function TitleGrid() {
  const { save, content, t, services } = useUi();
  const s = save.value;
  const c = content.cosmetics;
  const owns = (id: string) => id === c.defaults.title || s.cosmetics.owned.includes(id);
  // Queue item 35: the Founder title, first, only when this save owns it
  const special = founderSpecial(s, content).title;
  useEffect(() => {
    if (special && (s.cosmetics.fresh ?? []).includes(special)) services.markCosmeticsSeen([special]);
  }, []);
  return (
    <div class="gen-body">
      <div class="gen-titles" data-testid="gen-titles">
        {special ? (
          <button
            type="button"
            class={`gen-title${s.profile.title === special ? ' is-on' : ''}`}
            aria-pressed={s.profile.title === special}
            aria-label={t(titleNameKey(special))}
            data-testid={`title-${special}`}
            data-tile=""
            onClick={() => {
              if (s.profile.title !== special) services.setProfile({ title: special });
            }}
          >
            <TitleRibbon text={t(titleNameKey(special))} tier="ochre" />
            {s.profile.title === special ? <CheckIcon size={16} /> : null}
          </button>
        ) : null}
        {c.titles.map((x) => {
          const locked = !owns(x.id);
          const on = s.profile.title === x.id;
          return (
            <button
              key={x.id}
              type="button"
              class={`gen-title${on ? ' is-on' : ''}${locked ? ' is-locked' : ''}`}
              aria-pressed={on}
              aria-disabled={locked ? 'true' : undefined}
              aria-label={locked ? `${t(titleNameKey(x.id))}. ${t('avatar.ui.titleLocked')}` : t(titleNameKey(x.id))}
              data-testid={`title-${x.id}`}
              data-tile=""
              onClick={() => {
                if (!locked && !on) services.setProfile({ title: x.id });
              }}
            >
              <TitleRibbon text={t(titleNameKey(x.id))} tier={titleTier(x)} />
              {on ? <CheckIcon size={16} /> : locked ? <LockIcon size={16} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PortraitGrid(p: { look: ResolvedLook }) {
  const { save, content, t, services } = useUi();
  const s = save.value;
  const units = content.order.units.filter((id) => isOwned(s, id as CardId, content)).slice(0, 60);
  return (
    <div class="gen-body">
      <div class="gen-grid gen-grid--head" data-testid="gen-portraits">
        <Tile on={!s.profile.avatar.portraitCard} locked={false} label={t('avatar.ui.general')} onClick={() => services.setProfile({ portraitCard: null })} testid="portrait-face">
          <AvatarLookView look={p.look} size={56} crop="head" />
        </Tile>
        {units.map((id) => {
          const tile = cardTile(s, content, id as CardId, t);
          if (!tile) return null;
          return (
            <Tile key={id} on={s.profile.avatar.portraitCard === id} locked={false} label={tile.name} onClick={() => services.setProfile({ portraitCard: id as CardId })} testid={`portrait-${id}`}>
              <CardArt card={id as CardId} age={tile.age} glyph={tile.glyph} size={56} />
            </Tile>
          );
        })}
      </div>
    </div>
  );
}
