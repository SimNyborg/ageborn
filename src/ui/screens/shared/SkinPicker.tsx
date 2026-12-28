/**
 * Skin picker for one card or base (A9 #9 "skin picker per card", A9 #11 skin carousel, A5.8):
 * the default look plus every skin for the target. An owned skin is one button that equips on tap
 * (owner request 2026-10-07: no Equip pill; a stamp, the tile pops, a toast with Undo), and only the
 * equipped one says "Equipped". Unowned ones show their rarity and, when craftable, the Dust price
 * (A6.6). Crate-only skins (Crystal Spire) say so.
 */
import './shared.css';
import { rarityNameKey, skinLookKey, skinNameKey } from '@/content/keys';
import type { CardId, SkinId } from '@/contracts';
import { Button } from '../../components/Button';
import { useCollect } from '../../components/collect';
import { CardArt } from '../../components/CardTile';
import { formatInt } from '../../components/format';
import { CheckIcon, DustIcon, LockIcon, RARITY_COLOR } from '../../components/icons';
import { Modal } from '../../components/Modal';
import { useUi } from '../context';
import { cardDef, cardGlyph, skinsFor } from '../model/cards';
import { reasonKey } from '../model/reasons';

export function SkinOptions(p: { card: CardId; compact?: boolean }) {
  const { save, content, t, locale, services, toasts, sound } = useUi();
  const collect = useCollect();
  const s = save.value;
  const def = cardDef(content, p.card);
  if (!def) return null;
  const skins = skinsFor(content, p.card);
  const equipped = s.skins.equipped[p.card] ?? null;
  const options: { id: SkinId | null }[] = [{ id: null }, ...skins.map((k) => ({ id: k.id }))];
  return (
    <ul class={`skins${p.compact ? ' skins--compact' : ''}`} data-testid="skin-options">
      {options.map(({ id }) => {
        const skin = id ? content.skins[id]! : null;
        const owned = id === null || s.skins.owned.includes(id);
        const on = equipped === id;
        const price = skin && skin.craftable ? content.rarities.skins[skin.rarity].craftDust : null;
        const name = id ? t(skinNameKey(id)) : t('ui.skins.default');
        const face = (
          <>
            <span class="skins__art">
              <CardArt card={p.card} age={def.age} glyph={cardGlyph(def)} size={p.compact ? 72 : 96} skin={id} silhouette={!owned} />
              {!owned ? (
                <span class="skins__lock">
                  <LockIcon size={24} />
                </span>
              ) : on ? (
                <span class="skins__check" aria-hidden="true">
                  <CheckIcon size={16} />
                </span>
              ) : null}
            </span>
            <span class="skins__name">{name}</span>
            {skin ? (
              <span class="skins__rarity" data-tag="">
                {t(rarityNameKey(skin.rarity))}
              </span>
            ) : null}
            {skin && !p.compact ? <span class="skins__look">{t(skinLookKey(skin.id))}</span> : null}
          </>
        );
        const equip = () => {
          if (on) return;
          services.equipSkin(p.card, id);
          sound?.('ui_stamp');
          toasts.show(t('cosmetic.ui.equippedName', { name }), { tone: 'good', undo: () => services.equipSkin(p.card, equipped) });
        };
        return (
          <li
            key={id ?? 'default'}
            class={`skins__item${on ? ' is-on' : ''}${owned ? ' is-owned' : ' is-locked'}`}
            style={{ '--frame': skin ? RARITY_COLOR[skin.rarity] : '#8a86ab' }}
            data-testid={`skin-${id ?? 'default'}`}
          >
            {owned ? (
              <button
                type="button"
                class="skins__hit"
                data-tile=""
                aria-pressed={on}
                aria-label={`${name}. ${on ? t('ui.skins.equipped') : t('ui.skins.equip')}`}
                data-testid={`equip-${id ?? 'default'}`}
                onClick={equip}
              >
                {face}
              </button>
            ) : (
              face
            )}
            {on ? (
              <span class="skins__equipped">{t('ui.skins.equipped')}</span>
            ) : owned ? null : price !== null ? (
              <Button
                size="sm"
                kind="secondary"
                icon={<DustIcon size={18} />}
                testid={`craft-${id}`}
                inert={s.currencies.dust < price}
                onClick={(e) => {
                  const before = save.peek().currencies.dust;
                  const r = services.craft(id!);
                  toasts.show(r.ok ? t('ui.skins.crafted') : t(reasonKey(r.reason)), { tone: r.ok ? 'good' : 'bad' });
                  // Queue item 48: the Dust leaves the counter for the skin it became.
                  const after = save.peek().currencies.dust;
                  const tile = (e.currentTarget as Element | null)?.closest('li');
                  if (r.ok && tile && after < before) collect({ kind: 'dust', mode: 'spend', amount: before - after, from: tile, total: after });
                }}
              >
                {formatInt(price, locale)}
              </Button>
            ) : (
              <span class="skins__crateOnly">{t('ui.skins.notCraftable')}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SkinPicker(p: { card: CardId; onClose: () => void }) {
  const { content, t } = useUi();
  const def = cardDef(content, p.card);
  return (
    <Modal title={t('ui.skins.title', { name: def ? t(def.nameKey) : p.card })} onClose={p.onClose} size="lg" testid="skin-picker">
      <SkinOptions card={p.card} />
    </Modal>
  );
}
