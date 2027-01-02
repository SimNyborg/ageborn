/**
 * Settings (A9 #15): Master / Music / SFX / UI volume, one switch for both voices (the narrator, queue item 39, and the
 * announcer, P7) with their Voice volume;
 * graphics preset; reduce motion; shake;
 * hitstop; damage numbers; colourblind preset; language (EN in v1, DA in v1.1); default speed; save
 * export (code and file), import and reset; the odds overview; About (with "All opponents in this
 * version are AI.", A7.1; no slogans, owner request 2026-10-07); For parents (A15.6); break reminder,
 * quick reveal and vibration (A15.6 safe defaults); credits; event log export (A8). A gentle backup
 * reminder shows when the last export is more than 5 days old (B8). Changes apply at once. Toggles
 * carry a hint only where the name alone does not say what they do.
 *
 * Over a live match (queue item 34; `SettingsLiveContext`): the battle runs on underneath, so a sticky
 * "Match running · Back to battle" bar stays at the top, and Import and Reset wait until the match is over
 * (orchestrator decision 4, review O S3). Mute opponents is the default for every match; the emote wheel and
 * the live menu mute one opponent for that match only (decision 5, like Clash Royale).
 */
import './settings.css';
import type { Bus, Settings } from '@/contracts';
import { DEPTH_B_LIVE } from '@/core';
import { useContext, useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { Pill } from '../../components/Chips';
import { Segmented, Slider, Toggle } from '../../components/Controls';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  InfoIcon,
  ProfileIcon,
  RobotIcon,
  ScrollIcon,
  SpeakerIcon,
  TrashIcon,
  UploadIcon,
} from '../../components/icons';
import { Panel, ScreenFrame } from '../../components/Layout';
import { Modal } from '../../components/Modal';
import { OddsSheet } from '../../components/OddsSheet';
import { oddsModel } from '../../components/oddsModel';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { arenaOf } from '../model/progress';
import { isTesterProfile } from '../model/tester';
import { BoardSettings } from '../board/BoardSettings';
import { boardShown } from '../board/model';
import { founderCloseDate, founderOf, founderShown } from '../founder/lazy';
import { SettingsLiveContext, type SettingsLiveMatch } from './liveMatch';

const BUSES: { bus: Bus; key: string }[] = [
  { bus: 'master', key: 'ui.settings.volume.master' },
  { bus: 'music', key: 'ui.settings.volume.music' },
  { bus: 'sfx', key: 'ui.settings.volume.sfx' },
  { bus: 'ui', key: 'ui.settings.volume.ui' },
];

/** The bus of both voices, the narrator's (queue item 39) and the announcer's (P7): its slider shows while they are on. */
const VOICE: { bus: Bus; key: string } = { bus: 'voice', key: 'ui.settings.volume.voice' };

/** B8: remind to back up when the last export is older than this. */
export const BACKUP_REMINDER_MS = 5 * 24 * 3600 * 1000;

export function needsBackup(lastExportAt: number | null, createdAt: number, now: number): boolean {
  return now - (lastExportAt ?? createdAt) > BACKUP_REMINDER_MS;
}

/**
 * Edge scroll moves the camera when a mouse nears the screen edge, so its toggle shows only with a fine
 * pointer that hovers (item 61: Settings shows only rows that do something on this device). Unknown: shown.
 */
export function fineMouse(): boolean {
  if (typeof matchMedia !== 'function') return true;
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

type Dialog = null | 'export' | 'import' | 'reset1' | 'reset2' | 'odds' | 'credits' | 'parents';

/** The "For parents" page (A15.6): six plain lines. */
export const PARENT_LINES: readonly string[] = [
  'ui.parents.noMoney',
  'ui.parents.noChat',
  'ui.parents.noData',
  'ui.parents.capsules',
  'ui.parents.breaks',
  'ui.parents.kept',
];

/** The sticky bar over Settings while a live match runs underneath (it never pauses). */
function LiveBar(p: { live: SettingsLiveMatch; t: (key: string, params?: Record<string, string | number>) => string; onBack: () => void }) {
  const { live, t } = p;
  return (
    <div class="set-live" role="status" data-testid="set-live-bar">
      <i class="set-live__dot" aria-hidden="true" />
      <span class="set-live__text">
        <b>{live.running.value ? t('ui.settings.liveRunning') : t('ui.settings.liveOver')}</b>
        <span class="set-live__sub">{t('ui.settings.liveSub', { name: live.foeName, time: live.clock.value })}</span>
      </span>
      <Button kind="primary" size="sm" testid="set-live-back" onClick={p.onBack}>
        {t('ui.settings.backToBattle')}
      </Button>
    </div>
  );
}

export function SettingsScreen(_p: { route: RouteOf<'settings'> }) {
  const { save, content, t, locale, router, services, toasts, now } = useUi();
  const s = save.value;
  const st = s.settings;
  // a live match runs under this screen: the bar, and no Import or Reset until it is over
  const live = useContext(SettingsLiveContext);
  const saveLock = live ? { disabled: true, reason: t('ui.settings.liveSaveReason') } : {};
  const [dialog, setDialog] = useState<Dialog>(null);
  const [code, setCode] = useState('');
  const [importText, setImportText] = useState('');
  const [resetting, setResetting] = useState(false);
  const set = (patch: Partial<Settings>) => services.updateSettings(patch);
  // one switch for both voices; the save field keeps the narrator's name
  const voices = st.narrator !== false;
  const volumeSlider = (b: { bus: Bus; key: string }) => (
    <Slider
      key={b.bus}
      label={t(b.key)}
      value={Math.round(st.volume[b.bus] * 100)}
      min={0}
      max={100}
      step={5}
      format={(v) => t('ui.profile.percent', { n: v })}
      onChange={(v) => set({ volume: { ...st.volume, [b.bus]: v / 100 } })}
      testid={`vol-${b.bus}`}
    />
  );
  const openExport = () => {
    setCode(services.exportCode());
    setDialog('export');
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      toasts.show(t('ui.settings.copied'), { tone: 'good' });
    } catch {
      toasts.show(t('ui.settings.copyFailed'), { tone: 'bad' });
    }
  }

  return (
    <ScreenFrame id="settings" title={t('ui.nav.settings')} onBack={() => router.back()}>
      <div class="set">
        {live ? <LiveBar live={live} t={t} onBack={() => router.back()} /> : null}
        {needsBackup(s.lastExportAt, s.createdAt, now()) ? (
          <div class="set-backup" role="note" data-testid="backup-reminder">
            <DownloadIcon size={26} />
            <span class="ui-grow">{t('ui.settings.backupReminder')}</span>
            <Button kind="secondary" size="sm" onClick={openExport} testid="backup-now">
              {t('ui.settings.backupNow')}
            </Button>
          </div>
        ) : null}
        <div class="set-grid">
          <Panel title={t('ui.settings.audio')} icon={<SpeakerIcon size={24} />} testid="set-audio" labelledBy="set-audio-t">
            {BUSES.map(volumeSlider)}
            <Toggle
              label={t('ui.settings.narrator')}
              hint={t('ui.settings.narratorHint')}
              checked={voices}
              onChange={(on) => set({ narrator: on })}
              testid="set-narrator"
            />
            {voices ? volumeSlider(VOICE) : null}
          </Panel>

          <Panel title={t('ui.settings.game')} icon={<ScrollIcon size={24} />} testid="set-game" labelledBy="set-game-t">
            <div class="set-row">
              <span class="set-row__label">
                {t('ui.settings.defaultSpeed')}
                <small class="set-row__hint">{t('ui.settings.defaultSpeedHint')}</small>
              </span>
              <Segmented
                label={t('ui.settings.defaultSpeed')}
                value={st.defaultSpeed}
                onChange={(defaultSpeed) => set({ defaultSpeed })}
                size="sm"
                testid="set-speed"
                options={([1, 1.5, 2] as const).map((v) => ({ value: v, label: t('ui.speed.x', { n: v }) }))}
              />
            </div>
            <Toggle
              label={t('ui.settings.autoCamera')}
              checked={st.autoCamera !== false}
              onChange={(autoCamera) => set({ autoCamera })}
              testid="set-auto-camera"
            />
            {fineMouse() ? (
              <Toggle
                label={t('ui.settings.edgeScroll')}
                checked={st.edgeScroll !== false}
                onChange={(edgeScroll) => set({ edgeScroll })}
                testid="set-edge-scroll"
              />
            ) : null}
            <Toggle
              label={t('ui.settings.muteEmotes')}
              hint={t('ui.settings.muteEmotesHint')}
              checked={st.mutedEmotes}
              onChange={(mutedEmotes) => set({ mutedEmotes })}
              testid="set-mute-emotes"
            />
            <Toggle
              label={t('ui.settings.quickReveal')}
              hint={t('ui.settings.quickRevealHint')}
              checked={st.quickReveal === true}
              onChange={(quickReveal) => set({ quickReveal })}
              testid="set-quick-reveal"
            />
            <Toggle
              label={t('ui.settings.breakReminder')}
              hint={t('ui.settings.breakReminderHint')}
              checked={st.breakReminder !== false}
              onChange={(breakReminder) => set({ breakReminder })}
              testid="set-break"
            />
            <Toggle label={t('ui.settings.vibrate')} checked={st.vibrate} onChange={(vibrate) => set({ vibrate })} testid="set-vibrate" />
            {/* the graphics rows follow the play rows, after a rule (item 61: one Game panel instead of two) */}
            <hr class="set-rule" aria-hidden="true" />
            <h3 class="set-sub" data-testid="set-graphics-head">
              {t('ui.settings.graphics')}
            </h3>
            <div class="set-row">
              <span>{t('ui.settings.preset')}</span>
              <Segmented
                label={t('ui.settings.preset')}
                value={st.graphics}
                onChange={(graphics) => set({ graphics })}
                size="sm"
                testid="set-preset"
                options={[
                  { value: 'auto', label: t('ui.settings.presetAuto') },
                  { value: 'high', label: t('ui.settings.presetHigh') },
                  { value: 'lite', label: t('ui.settings.presetLite') },
                ]}
              />
            </div>
            <Toggle
              label={t('ui.settings.reduceMotion')}
              checked={st.reduceMotion}
              onChange={(reduceMotion) => set({ reduceMotion })}
              testid="set-reduce-motion"
            />
            <Slider
              label={t('ui.settings.shake')}
              value={Math.round(st.shake * 100)}
              min={0}
              max={100}
              step={10}
              format={(v) => t('ui.profile.percent', { n: v })}
              onChange={(v) => set({ shake: v / 100 })}
              testid="set-shake"
            />
            <Toggle label={t('ui.settings.hitstop')} checked={st.hitstop} onChange={(hitstop) => set({ hitstop })} testid="set-hitstop" />
            <div class="set-row">
              <span>{t('ui.settings.damageNumbers')}</span>
              <Segmented
                label={t('ui.settings.damageNumbers')}
                value={st.damageNumbers}
                onChange={(damageNumbers) => set({ damageNumbers })}
                size="sm"
                testid="set-numbers"
                options={[
                  { value: 'off', label: t('ui.settings.numbersOff') },
                  { value: 'important', label: t('ui.settings.numbersImportant') },
                  { value: 'all', label: t('ui.settings.numbersAll') },
                ]}
              />
            </div>
            <div class="set-row">
              <span>{t('ui.settings.colourblind')}</span>
              <Segmented
                label={t('ui.settings.colourblind')}
                value={st.teamPreset}
                onChange={(teamPreset) => set({ teamPreset })}
                size="sm"
                testid="set-team"
                options={[
                  { value: 'default', label: t('ui.settings.teamDefault') },
                  { value: 'blueYellow', label: t('ui.settings.teamBlueYellow') },
                  { value: 'highContrast', label: t('ui.settings.teamHighContrast') },
                ]}
              />
            </div>
            <div class="set-swatches" aria-hidden="true">
              <i style={{ background: 'var(--ui-team-me)' }} />
              <i style={{ background: 'var(--ui-team-foe)' }} />
            </div>
          </Panel>

          {/* Save, the leaderboard (when on) and About share one column beside Game (item 61). */}
          <div class="set-stack">
            <Panel title={t('ui.settings.save')} icon={<DownloadIcon size={24} />} testid="set-save" labelledBy="set-save-t">
              {isTesterProfile(s) ? (
                <p class="set-tester" data-testid="tester-note">
                  <Pill tone="neutral" testid="tester-chip">
                    {t('tester.chip')}
                  </Pill>
                  <span>{t('tester.chipNote')}</span>
                </p>
              ) : null}
              <p class="set-note">{t('ui.settings.saveLocal')}</p>
              {live ? (
                <p class="set-note set-live-note" data-testid="set-live-note">
                  {t('ui.settings.liveSaveNote')}
                </p>
              ) : null}
              <div class="set-buttons">
                <Button kind="secondary" size="sm" icon={<CopyIcon size={20} />} testid="export-code" onClick={openExport}>
                  {t('ui.settings.exportCode')}
                </Button>
                <Button
                  kind="secondary"
                  size="sm"
                  icon={<DownloadIcon size={20} />}
                  testid="export-file"
                  onClick={() => services.downloadSave()}
                >
                  {t('ui.settings.exportFile')}
                </Button>
                <Button kind="progress" size="sm" icon={<UploadIcon size={20} />} testid="import" {...saveLock} onClick={() => setDialog('import')}>
                  {t('ui.settings.import')}
                </Button>
                <Button kind="destructive" size="sm" icon={<TrashIcon size={20} />} testid="reset" {...saveLock} onClick={() => setDialog('reset1')}>
                  {t('ui.settings.reset')}
                </Button>
              </div>
              <div class="set-buttons">
                <Button kind="secondary" size="sm" testid="export-log" onClick={() => services.exportEventLog()}>
                  {t('ui.settings.exportLog')}
                </Button>
              </div>
            </Panel>

            {/* the leaderboard's panel once it is of use: runs are open, or the player has joined (BOARD-SLOTS-3) */}
            {boardShown(services.board) ? <BoardSettings board={services.board!} /> : null}

            <Panel title={t('ui.settings.about')} icon={<RobotIcon size={24} />} testid="set-about" labelledBy="set-about-t">
              <ul class="set-about">
                <li data-testid="about-ai">{t('ui.ai.allAi')}</li>
                <li>{t('ui.ai.adapts')}</li>
                {/* Item 58 change 3 step 6 (behind DEPTH_B_LIVE): the level step's one line. */}
                {DEPTH_B_LIVE ? <li data-testid="about-level-step">{t('ui.ai.levelStep')}</li> : null}
                <li>{t('ui.settings.offline')}</li>
                {boardShown(services.board) ? <li data-testid="about-board">{t('ui.ai.boardReal')}</li> : null}
                {/* Queue item 35: the founder rule, for everyone, only while the switch is on (design 4.4) */}
                {founderShown(content) ? <li data-testid="about-founder">{t('founder.about', { date: founderCloseDate(content, locale) })}</li> : null}
              </ul>
              <div class="set-buttons">
                {/* Settings has no primary action (bug hunt 2026-10-01 #27): For parents is a secondary like its neighbours. */}
                <Button kind="secondary" size="sm" icon={<ProfileIcon size={20} />} testid="parents" onClick={() => setDialog('parents')}>
                  {t('ui.settings.parents')}
                </Button>
                <Button kind="secondary" size="sm" icon={<InfoIcon size={20} />} testid="odds-overview" onClick={() => setDialog('odds')}>
                  {t('ui.settings.odds')}
                </Button>
                <Button kind="secondary" size="sm" testid="credits" onClick={() => setDialog('credits')}>
                  {t('ui.settings.credits')}
                </Button>
              </div>
            </Panel>
          </div>
        </div>
      </div>

      {dialog === 'export' ? (
        <Modal
          title={t('ui.settings.exportCode')}
          onClose={() => setDialog(null)}
          testid="export-modal"
          footer={
            <Button kind="secondary" icon={<CopyIcon size={20} />} onClick={copy} testid="copy-code">
              {t('ui.settings.copy')}
            </Button>
          }
        >
          <p class="set-note">{t('ui.settings.exportHelp')}</p>
          {/* the save carries the board's secret (design 5.7) */}
          {services.board?.state.value.joined ? (
            <p class="set-note" data-testid="export-board">
              {t('ui.board.exportNote')}
            </p>
          ) : null}
          <textarea class="ui-textarea" readOnly value={code} data-testid="export-text" aria-label={t('ui.settings.exportCode')} />
        </Modal>
      ) : null}
      {dialog === 'import' ? (
        <Modal
          title={t('ui.settings.import')}
          onClose={() => setDialog(null)}
          testid="import-modal"
          footer={
            <Button
              kind="progress"
              icon={<UploadIcon size={20} />}
              disabled={importText.trim().length === 0}
              testid="import-go"
              onClick={() => {
                const r = services.importCode(importText);
                if (r.ok) {
                  toasts.show(t('ui.settings.imported'), { tone: 'good' });
                  setDialog(null);
                  setImportText('');
                } else {
                  // The app passes the save system's message key (B8) when it knows what was wrong.
                  toasts.show(r.reason.startsWith('save.') ? t(r.reason) : t('ui.settings.importFailed'), { tone: 'bad' });
                }
              }}
            >
              {t('ui.settings.import')}
            </Button>
          }
        >
          <p class="set-note">{t('ui.settings.importHelp')}</p>
          <textarea
            class="ui-textarea"
            value={importText}
            data-autofocus=""
            aria-label={t('ui.settings.import')}
            data-testid="import-text"
            onInput={(e) => setImportText((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </Modal>
      ) : null}
      {dialog === 'reset1' ? (
        <Modal
          title={t('ui.settings.resetTitle')}
          tone="danger"
          size="sm"
          onClose={() => setDialog(null)}
          testid="reset-1"
          footer={
            <>
              <Button kind="secondary" autofocus onClick={() => setDialog(null)}>
                {t('ui.common.cancel')}
              </Button>
              <Button kind="destructive" testid="reset-next" onClick={() => setDialog('reset2')}>
                {t('ui.settings.reset')}
              </Button>
            </>
          }
        >
          <p>{t('ui.settings.resetBody')}</p>
        </Modal>
      ) : null}
      {dialog === 'reset2' ? (
        <Modal
          title={t('ui.settings.resetSure')}
          tone="danger"
          size="sm"
          onClose={() => setDialog(null)}
          testid="reset-2"
          footer={
            <>
              <Button kind="secondary" autofocus onClick={() => setDialog(null)}>
                {t('ui.common.cancel')}
              </Button>
              <Button
                kind="destructive"
                testid="reset-yes"
                loading={resetting}
                onClick={() => {
                  // joined: the leaderboard forgets the place first, and the save is wiped only once it has
                  setResetting(true);
                  void services.resetSave({ leaveBoard: !!services.board?.state.peek().joined }).then((r) => {
                    setResetting(false);
                    if (r.ok) setDialog(null);
                    else toasts.show(t(r.reason === 'offline' ? 'ui.board.leave.offline' : 'ui.board.joinError'), { tone: 'bad' });
                  });
                }}
              >
                {t('ui.settings.resetYes')}
              </Button>
            </>
          }
        >
          <p>{t('ui.settings.resetBody2')}</p>
          {founderOf(save.value, content) ? <p data-testid="reset-founder">{t('founder.reset.kept')}</p> : null}
          {services.board?.state.value.joined ? <p data-testid="reset-board">{t('ui.board.resetLeave')}</p> : null}
        </Modal>
      ) : null}
      {dialog === 'odds' ? (
        <Modal title={t('ui.odds.title')} size="lg" onClose={() => setDialog(null)} testid="odds-modal" icon={<InfoIcon size={28} />}>
          <OddsSheet model={oddsModel(content.capsules, content.rarities, s, arenaOf(s, content).randomLegendaries, content.cosmetics.collections)} />
        </Modal>
      ) : null}
      {dialog === 'parents' ? (
        <Modal title={t('ui.settings.parents')} size="md" onClose={() => setDialog(null)} testid="parents-modal" icon={<ProfileIcon size={28} />}>
          <ul class="set-parents">
            {/* with the leaderboard on, "No data leaves this device" is no longer true: its own line replaces it */}
            {(services.board ? PARENT_LINES.map((k) => (k === 'ui.parents.noData' ? 'ui.parents.board' : k)) : PARENT_LINES).map((k) => (
              <li key={k}>
                <CheckIcon size={20} />
                <span>{t(k)}</span>
              </li>
            ))}
          </ul>
        </Modal>
      ) : null}
      {dialog === 'credits' ? (
        <Modal title={t('ui.settings.credits')} size="sm" onClose={() => setDialog(null)} testid="credits-modal">
          <ul class="set-about">
            <li>{t('ui.settings.creditsGame')}</li>
            <li>{t('ui.settings.creditsSound')}</li>
            <li data-testid="credits-voice">{t('ui.settings.creditsVoice')}</li>
            <li data-testid="credits-announcer">{t('ui.settings.creditsAnnouncer')}</li>
            <li>{t('ui.settings.creditsFlags')}</li>
            <li>{t('ui.settings.creditsTech')}</li>
          </ul>
        </Modal>
      ) : null}
    </ScreenFrame>
  );
}
