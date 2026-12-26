/**
 * The one-time ladder card (DESIGN B8 step 4, A15.13): "Five capsule tiers" since item 55 P1 retired Jade and
 * Platinum (it said "Two new capsule tiers" for the 2026-09-29 ladder, whose text named both). Shown at the
 * top of the Capsules tab and in the odds panel while `flags['notice.capsuleLadder']` is set (meta sets it
 * when P1 changed something for this save: a Jade or Platinum capsule in the tray or the bag). No timer, no expiry, no badge; closing it (Capsules tab) clears the flag. `legacy` is the
 * number of skill Aeons granted again to this save (0 hides that line).
 */
import type { CapsuleTier } from '@/contracts';
import { IconButton } from './Button';
import { CapsuleIcon, CloseIcon } from './icons';
import { useKit } from './kit';

export function LadderNotice(p: { tiers: readonly { tier: CapsuleTier; crests: number }[]; legacy?: number; onClose?: () => void }) {
  const { t } = useKit();
  const legacy = p.legacy ?? 0;
  return (
    <section class="cap-notice ui-rm-own" data-testid="capsule-ladder-notice" aria-labelledby="cap-notice-title">
      <header class="cap-notice__head">
        <span class="cap-notice__icons" aria-hidden="true">
          {p.tiers.map((x) => (
            <CapsuleIcon key={x.tier} tier={x.tier} crests={x.crests} size={36} />
          ))}
        </span>
        <b id="cap-notice-title" class="cap-notice__title">
          {t('campaign.notice.tiers.title')}
        </b>
        {p.onClose ? (
          <IconButton icon={<CloseIcon size={22} />} label={t('ui.common.close')} kind="tertiary" onClick={p.onClose} testid="capsule-ladder-notice-close" />
        ) : null}
      </header>
      <p class="cap-notice__body">{t('campaign.notice.tiers.body')}</p>
      {legacy > 0 ? (
        <p class="cap-notice__body is-legacy" data-testid="capsule-ladder-legacy">
          {legacy === 1 ? t('ui.notice.capsuleLadder.legacyOne') : t('ui.notice.capsuleLadder.legacy', { n: legacy })}
        </p>
      ) : null}
    </section>
  );
}
