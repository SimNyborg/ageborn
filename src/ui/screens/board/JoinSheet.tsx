/**
 * Joining the leaderboard (queue item 41, design 5.7): the birth year first (a neutral picker that starts in the
 * same place for everyone; only "13 or older" is kept), then the call sign from two word pickers and Roll (never a
 * text field; the server adds the number), three short lines about what is sent, and Join as the one primary.
 * Under 13 the sheet says so and the board stays readable, with places worked out on the device only.
 *
 * Also used to change the call sign (`rename`), which skips the age step, and to ask only the age step before a
 * board code is entered on this device (`ageThen`, design 5.8: an under-13 player is never listed).
 */
import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { CALL_SIGN_FIRST_BY_AGE, CALL_SIGN_SECOND } from '@/content';
import type { AgeId } from '@/contracts';
import { Button, IconButton } from '../../components/Button';
import { AgeGlyph, CheckIcon, CrownIcon, RefreshIcon } from '../../components/icons';
import { Sheet } from '../../components/Modal';
import { useUi } from '../context';
import { signText } from './model';
import type { BoardUi } from './types';

const FIRSTS: readonly { word: string; age: AgeId }[] = (Object.entries(CALL_SIGN_FIRST_BY_AGE) as [AgeId, readonly string[]][]).flatMap(([age, words]) => words.map((word) => ({ word, age })));

/** Everyone's picker starts here, so it hints at nothing. */
const YEAR_START = 2000;
/** Born this many calendar years ago at least: certainly 13 by now (a year of 13 alone could still be 12). */
const SURE_AGE = 14;

type Step = 'age' | 'under13' | 'sign' | 'done';

export function JoinSheet(p: { board: BoardUi; onClose: () => void; rename?: boolean; ageThen?: () => void }) {
  const { t, now } = useUi();
  const st = p.board.state.value;
  const thisYear = new Date(now()).getUTCFullYear();
  const [step, setStep] = useState<Step>(p.rename ? 'sign' : st.ageOk === false ? 'under13' : st.ageOk ? 'sign' : 'age');
  const [year, setYear] = useState<number | null>(null);
  const start = useMemo(() => (p.rename && st.joined ? { a: st.joined.sign.a, b: st.joined.sign.b } : p.board.roll()), []);
  const [a, setA] = useState(start.a);
  const [b, setB] = useState(start.b);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rolls, setRolls] = useState(0);

  const ai = Math.max(0, FIRSTS.findIndex((x) => x.word === a));
  const bi = Math.max(0, CALL_SIGN_SECOND.indexOf(b));
  const age = FIRSTS[ai]!.age;

  async function submit() {
    setBusy(true);
    setError(null);
    const r = p.rename ? await p.board.rename(a, b) : await p.board.join(a, b);
    setBusy(false);
    if (r.ok) setStep('done');
    else setError(r.reason);
  }

  function answerAge() {
    if (year === null) return;
    const ok = thisYear - year >= SURE_AGE;
    p.board.setAge(ok);
    if (ok && p.ageThen) p.ageThen();
    else setStep(ok ? 'sign' : 'under13');
  }

  const title = p.rename ? t('ui.board.callSignChange') : p.ageThen ? t('ui.board.code.enter') : t('ui.board.join');
  let body: ComponentChildren;
  let primary: ComponentChildren;
  if (step === 'age') {
    const y = year ?? YEAR_START;
    body = (
      <div class="lb-join" data-testid="board-join-age">
        <p class="lb-join__q">{t('ui.board.join.age')}</p>
        <div class="lb-year" role="group" aria-label={t('ui.board.join.age')}>
          <IconButton icon={<span class="lb-year__step">−10</span>} label={t('ui.board.year.back10')} kind="secondary" onClick={() => setYear(Math.max(thisYear - 100, y - 10))} />
          <IconButton icon={<span class="lb-year__step">−1</span>} label={t('ui.board.year.back1')} kind="secondary" testid="board-year-down" onClick={() => setYear(Math.max(thisYear - 100, y - 1))} />
          <output class={`lb-year__value ui-num${year === null ? ' is-unset' : ''}`} data-testid="board-year" aria-live="polite">
            {y}
          </output>
          <IconButton icon={<span class="lb-year__step">+1</span>} label={t('ui.board.year.up1')} kind="secondary" testid="board-year-up" onClick={() => setYear(Math.min(thisYear, y + 1))} />
          <IconButton icon={<span class="lb-year__step">+10</span>} label={t('ui.board.year.up10')} kind="secondary" onClick={() => setYear(Math.min(thisYear, y + 10))} />
        </div>
        <p class="lb-join__small">{t('ui.board.join.ageWhy')}</p>
      </div>
    );
    primary = (
      <Button kind="primary" size="l" testid="board-age-next" disabled={year === null} reason={t('ui.board.year.pick')} onClick={answerAge}>
        {t('ui.board.next')}
      </Button>
    );
  } else if (step === 'under13') {
    body = (
      <div class="lb-join" data-testid="board-join-under13">
        <p class="lb-join__q">{t('ui.board.join.under13')}</p>
      </div>
    );
    primary = (
      <Button kind="secondary" size="l" testid="board-under13-ok" onClick={p.onClose}>
        {t('ui.board.ok')}
      </Button>
    );
  } else if (step === 'sign') {
    body = (
      <div class="lb-join" data-testid="board-join-sign">
        <div class="lb-callsign" data-age={age}>
          <div class="lb-callsign__head">
            <span class="lb-callsign__label">{t('ui.board.callSign')}</span>
            <Button
              kind="secondary"
              size="s"
              icon={<RefreshIcon size={18} />}
              testid="board-roll"
              class={`lb-roll${rolls % 2 ? ' is-spun' : ''}`}
              onClick={() => {
                const r = p.board.roll();
                setA(r.a);
                setB(r.b);
                setRolls(rolls + 1);
                setError(null);
              }}
            >
              {t('ui.board.roll')}
            </Button>
          </div>
          <div class="lb-callsign__words">
            <WordPicker
              testid="board-word-a"
              label={t('ui.board.word.first')}
              value={<><span class="lb-sign__emblem" data-age={age}><AgeGlyph age={age} size={20} /></span>{t(`callSign.first.${a}`)}</>}
              onStep={(d) => setA(FIRSTS[(ai + d + FIRSTS.length) % FIRSTS.length]!.word)}
            />
            <WordPicker testid="board-word-b" label={t('ui.board.word.second')} value={t(`callSign.second.${b}`)} onStep={(d) => setB(CALL_SIGN_SECOND[(bi + d + CALL_SIGN_SECOND.length) % CALL_SIGN_SECOND.length]!)} />
          </div>
          {/* the server adds a free number to the pair (a rename gets a new one): said in words, not a "##" stand-in */}
          <p class="lb-callsign__note" data-testid="board-number-note">
            {p.rename ? t('ui.board.numberRename') : t('ui.board.numberLater')}
          </p>
        </div>
        {p.rename ? null : (
          <ul class="lb-join__lines">
            <li>{t('ui.board.join.body')}</li>
            <li>{t('ui.board.join.who')}</li>
            <li>{t('ui.board.join.leave')}</li>
          </ul>
        )}
        {error ? (
          <p class="lb-join__error" role="alert" data-testid="board-join-error">
            {errorText(error, t)}
          </p>
        ) : null}
      </div>
    );
    primary = (
      <Button kind="primary" size="l" icon={<CrownIcon size={22} />} testid="board-join-go" loading={busy} onClick={() => void submit()}>
        {p.rename ? t('ui.board.callSignSave') : t('ui.board.joinGo')}
      </Button>
    );
  } else {
    const sign = p.board.state.value.joined?.sign;
    body = (
      <div class="lb-join lb-join--done" data-testid="board-join-done">
        <div class="lb-stamp" data-age={age}>
          <span class="lb-sign__emblem" data-age={age}>
            <AgeGlyph age={age} size={30} />
          </span>
          <span class="lb-stamp__text">{sign ? signText(sign, t) : signText({ a, b }, t)}</span>
        </div>
        <p class="lb-join__q" role="status">
          <span class="ui-sr">{t('ui.board.joined', { sign: sign ? signText(sign, t) : signText({ a, b }, t) })} </span>
          {p.rename ? t('ui.board.renamed') : p.board.runsOpen() ? t('ui.board.joinedNext') : t('ui.board.opensAt', { unlock: t('army.fortSlot.locked') })}
        </p>
      </div>
    );
    primary = (
      <Button kind="primary" size="l" icon={<CheckIcon size={22} />} testid="board-join-done-ok" onClick={p.onClose}>
        {t('ui.board.done')}
      </Button>
    );
  }
  return (
    <Sheet title={title} onClose={p.onClose} testid="board-join-sheet" actions={{ primary }}>
      {body}
    </Sheet>
  );
}

function WordPicker(p: { label: string; value: ComponentChildren; onStep: (d: number) => void; testid: string }) {
  const { t } = useUi();
  return (
    <div class="lb-word" role="group" aria-label={p.label} data-testid={p.testid}>
      <button type="button" class="lb-word__arrow" aria-label={t('ui.board.word.prev')} onClick={() => p.onStep(-1)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <span class="lb-word__value" aria-live="polite">
        {p.value}
      </span>
      <button type="button" class="lb-word__arrow" aria-label={t('ui.board.word.next')} onClick={() => p.onStep(1)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  );
}

/** A refused join or rename in plain words. */
export function errorText(reason: string, t: (k: string) => string): string {
  switch (reason) {
    case 'taken':
      return t('ui.board.taken');
    case 'offline':
      return t('ui.board.joinOffline');
    case 'joinsFull':
    case 'full':
    case 'off':
      return t('ui.board.joinsFull');
    case 'rateLimited':
      return t('ui.board.tooFast');
    case 'age':
      return t('ui.board.join.under13');
    default:
      return t('ui.board.joinError');
  }
}
