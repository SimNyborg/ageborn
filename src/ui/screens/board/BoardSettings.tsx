/**
 * Settings › Leaderboard (queue item 41, design 5.7, 5.8, 6.2): the call sign (Change), the board code (Show,
 * Copy, Enter a code), What the leaderboard holds, Leave the leaderboard (one confirm) and the privacy text.
 * Shown only while the leaderboard is switched on.
 */
import { useState } from 'preact/hooks';
import { BOARD_CONTACT } from '@/content';
import { Button } from '../../components/Button';
import type { Translate } from '../../components/kit';
import { CopyIcon, CrownIcon, EyeIcon, InfoIcon, PencilIcon, TrashIcon, UploadIcon } from '../../components/icons';
import { Panel } from '../../components/Layout';
import { Modal } from '../../components/Modal';
import { formatInt } from '../../components/format';
import { useUi } from '../context';
import { JoinSheet } from './JoinSheet';
import { SignPlate } from './LeaderboardScreen';
import { signText } from './model';
import type { BoardMyData, BoardUi } from './types';

type Dialog = null | 'rename' | 'age' | 'enter' | 'data' | 'leave' | 'privacy';

/** Marks where the contact address would stand, so its sentence can be found in any locale's wording. */
const NO_CONTACT = '\u0000contact\u0000';

/**
 * The privacy text's paragraphs. While the owner has not named the contact address (`BOARD_CONTACT` is null),
 * the sentence that would name it is left out rather than shown with an empty or raw placeholder; the rest of
 * the text is unchanged. A release cannot switch the leaderboard on in that state (tests/integrity/boardContact).
 */
export function privacyParagraphs(t: Translate, contact: string | null): string[] {
  if (contact) return t('ui.board.privacyText', { contact }).split('\n');
  return t('ui.board.privacyText', { contact: NO_CONTACT })
    .split('\n')
    .map((line) =>
      line
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => !sentence.includes(NO_CONTACT))
        .join(' '),
    )
    .filter((line) => line.trim() !== '');
}

export function BoardSettings(p: { board: BoardUi }) {
  const { t, toasts, locale, router } = useUi();
  const board = p.board;
  const st = board.state.value;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [showCode, setShowCode] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<BoardMyData | null>(null);
  const code = st.joined ? board.code() : null;
  const date = (ms: number) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));

  const close = () => {
    setDialog(null);
    setError(null);
    setBusy(false);
  };

  async function copyCode() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      toasts.show(t('ui.board.code.copied'), { tone: 'good' });
    } catch {
      setShowCode(true);
    }
  }

  async function openData() {
    setDialog('data');
    setBusy(true);
    const r = await board.myData();
    setBusy(false);
    if (r.ok) setData(r.data);
    else setError(r.reason === 'offline' ? t('ui.board.leave.offline') : t('ui.board.joinError'));
  }

  async function enter() {
    setBusy(true);
    setError(null);
    const r = await board.enterCode(input);
    setBusy(false);
    if (r.ok) {
      close();
      toasts.show(t('ui.board.code.moved'), { tone: 'good' });
    } else if (r.reason === 'age') setDialog(board.state.peek().ageOk === false ? null : 'age');
    else setError(r.reason === 'badCode' ? t('ui.board.code.bad') : r.reason === 'offline' ? t('ui.board.joinOffline') : t('ui.board.joinError'));
  }

  async function leave() {
    setBusy(true);
    const r = await board.leave();
    setBusy(false);
    if (r.ok) {
      close();
      setShowCode(false);
      toasts.show(t('ui.board.leave.done'));
    } else setError(r.reason === 'offline' ? t('ui.board.leave.offline') : t('ui.board.joinError'));
  }

  return (
    <Panel title={t('ui.board.settingsTitle')} icon={<CrownIcon size={24} />} testid="set-board" labelledBy="set-board-t">
      {st.joined ? (
        <>
          <div class="set-board__sign">
            <SignPlate sign={st.joined.sign} size="md" />
            <Button kind="secondary" size="sm" icon={<PencilIcon size={18} />} testid="board-rename" onClick={() => setDialog('rename')}>
              {t('ui.board.callSignChange')}
            </Button>
          </div>
          <div class="set-board__code">
            <span class="set-board__label">{t('ui.board.code')}</span>
            <code class={`set-board__value${showCode ? '' : ' is-hidden'}`} data-testid="board-code" aria-label={showCode ? undefined : t('ui.board.code')}>
              {showCode && code ? code : '•••••-•••••-•••••-•••••-•••••'}
            </code>
            <p class="set-note">{t('ui.board.code.body')}</p>
          </div>
          <div class="set-buttons">
            <Button kind="secondary" size="sm" icon={<EyeIcon size={18} />} testid="board-code-show" onClick={() => setShowCode(!showCode)}>
              {showCode ? t('ui.board.code.hide') : t('ui.board.code.show')}
            </Button>
            <Button kind="secondary" size="sm" icon={<CopyIcon size={18} />} testid="board-code-copy" onClick={() => void copyCode()}>
              {t('ui.board.code.copy')}
            </Button>
            <Button kind="secondary" size="sm" icon={<InfoIcon size={18} />} testid="board-mydata" onClick={() => void openData()}>
              {t('ui.board.myData')}
            </Button>
            <Button kind="destructive" size="sm" icon={<TrashIcon size={18} />} testid="board-leave" onClick={() => setDialog('leave')}>
              {t('ui.board.leave')}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p class="set-note">{st.ageOk === false ? t('ui.board.join.under13') : t('ui.board.notJoinedSettings')}</p>
          <div class="set-buttons">
            {st.ageOk === false ? null : (
              <Button kind="secondary" size="sm" icon={<CrownIcon size={18} />} testid="board-settings-open" onClick={() => router.go({ id: 'leaderboard' })}>
                {t('ui.board.title')}
              </Button>
            )}
            {/* design 5.8: under 13 there is no place to move here; with no answer yet the birth year comes first */}
            {st.ageOk === false ? null : (
              <Button kind="secondary" size="sm" icon={<UploadIcon size={18} />} testid="board-code-enter" onClick={() => setDialog(st.ageOk ? 'enter' : 'age')}>
                {t('ui.board.code.enter')}
              </Button>
            )}
          </div>
        </>
      )}
      <div class="set-buttons">
        <Button kind="tertiary" size="sm" testid="board-privacy" onClick={() => setDialog('privacy')}>
          {t('ui.board.privacy')}
        </Button>
      </div>

      {dialog === 'rename' ? <JoinSheet board={board} rename onClose={close} /> : null}
      {dialog === 'age' ? <JoinSheet board={board} onClose={close} ageThen={() => setDialog('enter')} /> : null}
      {dialog === 'enter' ? (
        <Modal
          title={t('ui.board.code.enter')}
          size="sm"
          onClose={close}
          testid="board-enter-modal"
          footer={
            <Button kind="progress" icon={<UploadIcon size={20} />} testid="board-enter-go" loading={busy} disabled={input.replace(/[^A-Za-z0-9]/g, '').length < 25} reason={t('ui.board.code.enterHint')} onClick={() => void enter()}>
              {t('ui.board.code.go')}
            </Button>
          }
        >
          <p class="set-note">{t('ui.board.code.enterHint')}</p>
          <input
            class="ui-input set-board__input"
            value={input}
            maxLength={40}
            autocomplete="off"
            autocapitalize="characters"
            spellcheck={false}
            aria-label={t('ui.board.code')}
            data-testid="board-enter-input"
            onInput={(e) => setInput((e.currentTarget as HTMLInputElement).value)}
          />
          {error ? (
            <p class="set-board__error" role="alert">
              {error}
            </p>
          ) : null}
        </Modal>
      ) : null}
      {dialog === 'data' ? (
        <Modal title={t('ui.board.myData')} size="md" onClose={close} testid="board-data-modal" icon={<InfoIcon size={26} />}>
          {busy ? <p class="set-note">{t('ui.board.loading')}</p> : null}
          {error ? <p class="set-board__error">{error}</p> : null}
          {data ? (
            <ul class="set-about" data-testid="board-data">
              <li>{t('ui.board.myData.sign', { sign: signText(data.sign, t) })}</li>
              <li>{t('ui.board.myData.joined', { date: date(data.joinedAt) })}</li>
              {data.lastRunAt ? <li>{t('ui.board.myData.lastRun', { date: date(data.lastRunAt) })}</li> : null}
              <li>{t('ui.board.myData.runs', { n: formatInt(data.runs.length, locale) })}</li>
              <li>{t('ui.board.myData.rows', { n: formatInt(data.rows, locale) })}</li>
              <li>{t('ui.board.myData.none')}</li>
            </ul>
          ) : null}
        </Modal>
      ) : null}
      {dialog === 'leave' ? (
        <Modal
          title={t('ui.board.leave')}
          tone="danger"
          size="sm"
          onClose={close}
          testid="board-leave-modal"
          footer={
            <>
              <Button kind="secondary" autofocus onClick={close}>
                {t('ui.common.cancel')}
              </Button>
              <Button kind="destructive" testid="board-leave-yes" loading={busy} onClick={() => void leave()}>
                {t('ui.board.leave.go')}
              </Button>
            </>
          }
        >
          <p>{t('ui.board.leave.confirm')}</p>
          {error ? (
            <p class="set-board__error" role="alert">
              {error}
            </p>
          ) : null}
        </Modal>
      ) : null}
      {dialog === 'privacy' ? (
        <Modal title={t('ui.board.privacy')} size="lg" onClose={close} testid="board-privacy-modal">
          <div class="set-board__privacy" data-scroll="">
            {privacyParagraphs(t, BOARD_CONTACT).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </Modal>
      ) : null}
    </Panel>
  );
}
