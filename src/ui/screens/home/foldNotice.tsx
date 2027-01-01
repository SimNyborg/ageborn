/**
 * The Conquest fold's one-time notice on Home (A18.7.10; release review F5). A returning player who held Conquest
 * stars finds the Conquest card gone; this says where it went: each General's stars, as the outlined gold stars the
 * War Path map shows for carried stars, now on that General's level. A Conqueror chest the first timer tick paid
 * (and the title it gave) is named here too, with the capsule it put in the tray, so nothing turns up without a
 * reason; when the chest is for more stars than the carried ones, the explanation says the stars already won on
 * those levels count too (release review D10). "Go to War Path" is the one primary; the close button, the scrim and Escape close it. Either way it is
 * closed for good (`services.closeFoldNotice`); meta never shows the explanation twice (`save.foldNotice`).
 */
import './foldNotice.css';
import { grantedTier } from '@/content/capsuleTiers';
import { capsuleTierNameKey, titleNameKey } from '@/content/keys';
import { carriedStars, conquerorLevels } from '@/content/conquestFold';
import type { CapsuleTier, ConquestFoldNotice, SaveDoc } from '@/contracts';
import { GeneralPortrait } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { pendingCrests, pendingNameKey, tierCrests, visibleTier } from '../../components/capsuleLook';
import { CapsuleIcon, CrownIcon, StarIcon } from '../../components/icons';
import { Modal } from '../../components/Modal';
import { useBlockingOverlay } from '../../components/overlay';
import { useUi } from '../context';
import type { Content } from '@/content';

/** True when Home has the fold notice to show (meta wrote it at a timer tick and it is not closed yet). */
export function foldNoticeDue(s: Pick<SaveDoc, 'foldNotice'>): boolean {
  const n = s.foldNotice;
  return !!n && n.due && (n.explain || n.chests.length > 0 || n.titles.length > 0);
}

/** Each General whose Conquest stars were carried, in board order, with the count (1-3). */
export function carriedGenerals(s: SaveDoc, content: Content): { general: string; stars: number }[] {
  const carried = carriedStars(s, content);
  return conquerorLevels(content).flatMap((x) => (carried[x.level] ? [{ general: x.general, stars: carried[x.level]! }] : []));
}

/** The chest's capsule as the tray shows it, or the milestone's tier once it has been opened. */
function chestLook(s: SaveDoc, content: Content, chest: ConquestFoldNotice['chests'][number]): { tier: CapsuleTier; crests: number; nameKey: string } {
  const c = s.capsules.pending.find((x) => x.id === chest.capsuleId);
  if (c) return { tier: visibleTier(content.capsules, c), crests: pendingCrests(content.capsules, c), nameKey: pendingNameKey(content.capsules, c) };
  // A retired tier (Jade, Platinum) is named as the live tier it is granted as, like every other reward line.
  const tier = grantedTier(content.capsules, content.generals.conquest.milestones.find((m) => m.stars === chest.stars)?.capsule ?? 'silver');
  return { tier, crests: tierCrests(content.capsules, tier), nameKey: capsuleTierNameKey(tier) };
}

export function FoldNotice(p: { onOpen(): void; onClose(): void }) {
  const { save, content, t } = useUi();
  // Battle is not Home's primary under it, and the unlock moments wait for it (U1, U8).
  useBlockingOverlay(true);
  const s = save.value;
  const n = s.foldNotice;
  if (!n) return null;
  const generals = n.explain ? carriedGenerals(s, content) : [];
  const list = content.generals.list as Record<string, { nameKey: string } | undefined>;
  // Up to all nine Generals stay on one row, down to phone width (smaller faces past five).
  const many = generals.length > 5;
  // A chest for more stars than the faces show counts the stars the player had already won on those levels too:
  // the explanation says so, so "for 9 stars" never reads wrong under six carried ones (release review D10).
  const carried = generals.reduce((sum, g) => sum + g.stars, 0);
  const withWins = n.explain && n.chests.some((c) => c.stars > carried);
  return (
    <Modal
      title={t(n.explain ? 'ui.notice.conquestFold.title' : 'ui.notice.conquestFold.chestTitle')}
      onClose={p.onClose}
      testid="fold-notice"
      tone="gold"
      icon={n.explain ? <StarIcon size={28} /> : <CapsuleIcon tier={chestLook(s, content, n.chests[0] ?? { stars: 9, capsuleId: '' }).tier} size={30} />}
      footer={
        <Button kind="primary" size="lg" testid="fold-notice-open" autofocus onClick={p.onOpen}>
          {t('ui.notice.conquestFold.open')}
        </Button>
      }
    >
      {generals.length > 0 ? (
        <ul class={`fold-notice__generals${many ? ' is-many' : ''}`} data-testid="fold-notice-generals">
          {generals.map((g, i) => {
            const name = t(list[g.general]?.nameKey ?? g.general);
            return (
              <li key={g.general} class="fold-notice__general" style={{ '--i': i }} aria-label={t(g.stars === 1 ? 'ui.notice.conquestFold.carriedOne' : 'ui.notice.conquestFold.carried', { name, n: g.stars })}>
                <span class="fold-notice__face">
                  <GeneralPortrait generalId={g.general} size={many ? 38 : 48} />
                </span>
                <span class="fold-notice__stars" aria-hidden="true">
                  {[1, 2, 3].map((k) => (
                    <i key={k} class={k <= g.stars ? 'is-on' : undefined}>
                      <StarIcon size={many ? 12 : 15} filled={false} />
                    </i>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
      <p class="fold-notice__body" data-testid="fold-notice-body">
        {t(
          n.explain
            ? withWins
              ? 'ui.notice.conquestFold.bodyWithWins'
              : 'ui.notice.conquestFold.body'
            : n.chests.length > 1
              ? 'ui.notice.conquestFold.chestBodyMany'
              : 'ui.notice.conquestFold.chestBody',
        )}
      </p>
      {n.chests.length > 0 || n.titles.length > 0 ? (
        <ul class="fold-notice__rewards" data-testid="fold-notice-rewards">
          {n.chests.map((c, i) => {
            const look = chestLook(s, content, c);
            return (
              <li key={`c${c.stars}`} class="fold-notice__reward" style={{ '--i': i }} data-testid="fold-notice-chest">
                <span class="fold-notice__icon">
                  <CapsuleIcon tier={look.tier} crests={look.crests} size={40} />
                </span>
                <span class="fold-notice__text">
                  <b>{t('ui.notice.conquestFold.chest', { n: c.stars })}</b>
                  <small>{t('ui.notice.conquestFold.inTray', { capsule: t(look.nameKey) })}</small>
                </span>
              </li>
            );
          })}
          {n.titles.map((id, i) => (
            <li key={`t${id}`} class="fold-notice__reward" style={{ '--i': n.chests.length + i }} data-testid="fold-notice-title">
              <span class="fold-notice__icon">
                <CrownIcon size={34} />
              </span>
              <span class="fold-notice__text">
                <b>{t('ui.result.newTitle')}</b>
                <small>{t(titleNameKey(id))}</small>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Modal>
  );
}
