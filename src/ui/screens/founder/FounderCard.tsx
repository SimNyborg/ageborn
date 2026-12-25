/**
 * Profile's Founder card (queue item 35, design item35 6.4.3), under the Rank card and shown only to a Founder while
 * the switch is on: the wall with its hands, "Founder since March 2027", the next step or "All three hands are yours.",
 * the skin pick while it waits, and an info button with the rule (4.4) and what Reset progress keeps (7.4).
 */
import { useState } from 'preact/hooks';
import { Button, IconButton } from '../../components/Button';
import { InfoIcon } from '../../components/icons';
import { Panel } from '../../components/Layout';
import { Modal } from '../../components/Modal';
import { useUi } from '../context';
import { founderCloseDate, founderOf, founderSince, founderWallView } from '../model/founder';
import { FounderWall } from './FounderWall';
import { FounderSkinPick } from './FounderSkinPick';

export function FounderCard() {
  const { save, content, t, locale } = useUi();
  const s = save.value;
  const f = founderOf(s, content);
  const [info, setInfo] = useState(false);
  const [pick, setPick] = useState(false);
  if (!f) return null;
  const v = founderWallView(f, content);
  const next = v.hands >= v.total ? t('founder.profile.done') : v.left === 1 ? t('founder.profile.nextOne') : t('founder.profile.next', { n: v.left });
  return (
    <Panel
      class="prof-founder"
      title={t('founder.profile.title')}
      testid="profile-founder"
      labelledBy="prof-founder-title"
      actions={<IconButton kind="tertiary" icon={<InfoIcon size={22} />} label={t('founder.profile.info')} testid="founder-info" onClick={() => setInfo(true)} />}
    >
      <div class="fd-prof">
        <FounderWall class="fd-prof__wall" hands={v.hands} total={v.total} label={t('founder.profile.wallLabel', { n: v.hands, total: v.total })} testid="founder-wall" />
        <b class="fd-prof__since" data-testid="founder-since">
          {t('founder.profile.since', { monthYear: founderSince(f, locale) })}
        </b>
        <span class="fd-prof__next" data-testid="founder-next">
          {next}
        </span>
        {v.skinPending ? (
          <Button kind="primary" size="s" class="fd-prof__act" testid="founder-pick-open" onClick={() => setPick(true)}>
            {t('founder.profile.pick')}
          </Button>
        ) : (
          <span />
        )}
      </div>
      {info ? (
        <Modal title={t('founder.info.title')} size="sm" onClose={() => setInfo(false)} testid="founder-info-modal" icon={<InfoIcon size={28} />}>
          <p class="fd-info">{t('founder.info.body', { date: founderCloseDate(content, locale) })}</p>
          <p class="fd-info">{t('founder.info.keep')}</p>
        </Modal>
      ) : null}
      {pick ? <FounderSkinPick onClose={() => setPick(false)} /> : null}
    </Panel>
  );
}
