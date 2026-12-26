/**
 * The Founders' Wall's third hand (queue item 35, design item35 5.2 "The skin pick"): a sheet with every released Rare
 * skin of the Wardrobe pool the save does not own, each on its troop. Tapping a tile selects it; the primary takes it,
 * and it is owned and worn on that troop at once (changeable in Customize as usual). "Pick later" keeps the choice
 * open on the Profile card for ever. When every pool skin is owned, the hand pays its Dust instead and says so.
 */
import { useState } from 'preact/hooks';
import { skinNameKey } from '@/content/keys';
import type { AgeId, SkinId } from '@/contracts';
import { Button } from '../../components/Button';
import { CardArt } from '../../components/CardTile';
import { formatInt } from '../../components/format';
import { Sheet } from '../../components/Modal';
import { useUi } from '../context';
import { cardDef, cardGlyph } from '../model/cards';
import { founderSkinChoices } from '../model/founder';

export function FounderSkinPick(p: { onClose: () => void }) {
  const { save, content, t, locale, services, toasts, sound } = useUi();
  const s = save.value;
  const choices = founderSkinChoices(s, content);
  const [sel, setSel] = useState<SkinId | null>(choices[0] ?? null);
  const dust = content.founder.allOwnedDust;

  const take = () => {
    const r = services.pickFounderSkin(choices.length > 0 ? sel : null);
    if (!r.ok) {
      toasts.show(t('founder.pick.failed'), { tone: 'bad' });
      return;
    }
    sound?.('ui_stamp');
    toasts.show(choices.length > 0 && sel ? t('cosmetic.ui.equippedName', { name: t(skinNameKey(sel)) }) : t('founder.pick.tookDust', { dust: formatInt(dust, locale) }), { tone: 'good' });
    p.onClose();
  };

  const primary =
    choices.length > 0 ? (
      <Button kind="primary" size="l" primary disabled={!sel} testid="founder-pick-take" onClick={take}>
        {sel ? t('founder.pick.take', { name: t(skinNameKey(sel)) }) : t('founder.pick.title')}
      </Button>
    ) : (
      <Button kind="primary" size="l" primary testid="founder-pick-dust" onClick={take}>
        {t('founder.pick.takeDust', { dust: formatInt(dust, locale) })}
      </Button>
    );

  return (
    <Sheet
      title={t('founder.pick.title')}
      onClose={p.onClose}
      testid="founder-pick"
      actions={{
        primary,
        tertiary: (
          <Button kind="tertiary" size="m" testid="founder-pick-later" onClick={p.onClose}>
            {t('founder.pick.later')}
          </Button>
        ),
      }}
    >
      <p class="fd-info">{choices.length > 0 ? t('founder.pick.body') : t('founder.pick.allOwned', { dust: formatInt(dust, locale) })}</p>
      {choices.length > 0 ? (
        <div class="fd-pick" role="listbox" aria-label={t('founder.pick.title')} data-testid="founder-pick-list" data-stagger="">
          {choices.map((id) => {
            const skin = content.skins[id]!;
            const target = cardDef(content, skin.target);
            const baseAge = skin.target.startsWith('base.') ? (skin.target.slice(5) as AgeId) : null;
            const name = t(skinNameKey(id));
            return (
              <button
                key={id}
                type="button"
                role="option"
                class="fd-pick__tile"
                aria-pressed={sel === id ? 'true' : 'false'}
                aria-selected={sel === id}
                data-testid={`founder-pick-${id}`}
                onClick={() => {
                  setSel(id);
                  sound?.('ui_toggle');
                }}
              >
                <CardArt card={skin.target} age={target?.age ?? baseAge ?? 'stone'} glyph={target ? cardGlyph(target) : 'heavy'} size={84} skin={id} />
                <span class="fd-pick__name">{name}</span>
                <span class="fd-pick__troop">{target ? t(target.nameKey) : skin.target}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </Sheet>
  );
}
