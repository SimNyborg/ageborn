/**
 * The founder looks' contact sheet (queue item 35, design item35 6.3 "Seen in its set"; ai-tells rule 2): the
 * Cornerstone Frame beside the Codex and service frames it must belong with, at 16, 24, 32, 44, 54, 104 and 150 px,
 * and the Cave Wall banner beside the eight arena banners at the sizes they are shown (a Customize tile, Profile's
 * backer, VS), each on a dark and a light panel; then the Founders' Wall pieces (the hand marks and the card).
 *
 * `?dev=1#founder` (desktop) or `?dev=1#founder/844x390`; `/rm` adds Reduce motion, `/still` freezes the live
 * frames for review screenshots. Dev pages are exempt from the i18n rule.
 */
import { content as liveContent, founderPreview } from '@/content';
import { i18n } from '@/i18n';
import type { AvatarSpec } from '@/contracts';
import { Avatar } from '@/ui/components/Avatar';
import { BannerArt, FRAME_COLORS, TitleRibbon } from '@/ui/components/avatar/ProfileArt';
import { UiKitContext, type UiKit } from '@/ui/components/kit';
import { RankSeat } from '@/ui/components/ranks/RankBadge';
import { badgeForRank } from '@/ui/components/ranks/rankBadgeArt';
import { FounderWall } from '@/ui/screens/founder/FounderWall';
import { installFounderUi } from '@/ui/screens/founder/lazy';
import { FOUNDER_UI } from '@/ui/screens/founder/pack';
import { createArtProvider } from '@/visuals';
import '@/ui/theme.css';
import '@/ui/motion.css';
import { useMemo } from 'preact/hooks';

const SHEET_CSS = '.fd-sheet-backer{position:absolute;inset:0;width:100%;height:100%}';

export const title = 'Founder: Cornerstone Frame, Cave Wall banner, the wall (item 35)';

const art = createArtProvider({ quality: 'high' });
const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);
const content = founderPreview(liveContent);
// R4 follow-up D14: the founder looks ship with the founder screens' pack; this sheet installs it as the app would
installFounderUi(FOUNDER_UI);

function parse(): { width: number | null; rm: boolean; still: boolean } {
  const parts = decodeURIComponent(window.location.hash.replace(/^#/, '')).split('/');
  const vp = parts.find((x) => /^\d+x\d+$/.test(x));
  return { width: vp ? Number(vp.split('x')[0]) : null, rm: parts.includes('rm'), still: parts.includes('still') };
}

const LOOKS: AvatarSpec[] = [
  { seed: 4821, parts: {} },
  { seed: 457, parts: { hat: 1 } },
  { seed: 9001, parts: { hat: 4 } },
  { seed: 1312, parts: {} },
  { seed: 77, parts: { hat: 2 } },
];

const small = { fontSize: '11px', color: '#a39d91', fontWeight: 700, letterSpacing: '0.04em' } as const;
const h2 = { font: '700 16px var(--ui-font-display, sans-serif)', color: '#f4ecd8', margin: '18px 0 8px' } as const;
const PANELS = [
  { name: 'dark', bg: 'var(--ui-surface-1, #1f2533)', fg: '#f4ecd8' },
  { name: 'light', bg: '#efe6d2', fg: '#2a2419' },
] as const;

/** The frames it sits beside: the two Stone Age frames first (bark, tusk), then one of each kind. */
const NEIGHBOURS = ['bark', 'bone', 'tusk', 'crest', 'chrome'];

function FrameRow(p: { id: string; i: number; panel: (typeof PANELS)[number] }) {
  const look = LOOKS[p.i % LOOKS.length]!;
  const badge = p.id === 'tusk' || p.id === 'cornerstone' ? badgeForRank(2) : p.id === 'crest' ? badgeForRank(6) : null;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', padding: '8px 10px', background: p.panel.bg, borderTop: '1px solid #2e3444' }} data-testid={`frame-${p.id}-${p.panel.name}`}>
      <div style={{ width: '92px', flex: 'none', alignSelf: 'center', color: p.panel.fg, fontWeight: 700, fontSize: '13px' }}>{p.id === 'cornerstone' ? 'Cornerstone' : p.id}</div>
      <Avatar spec={look} size={16} ring={p.id} />
      <Avatar spec={look} size={24} ring={p.id} />
      <Avatar spec={look} size={32} ring={p.id} />
      <RankSeat size={44} badge={badge}>
        <Avatar spec={look} size={44} ring={p.id} />
      </RankSeat>
      <Avatar spec={look} size={54} crop="head" ring={p.id} frameColor={FRAME_COLORS[p.id] ?? FRAME_COLORS.none} />
      <RankSeat size={104} badge={badge}>
        <Avatar spec={look} size={104} crop="bust" ring={p.id} />
      </RankSeat>
      <Avatar spec={look} size={150} crop="bust" ring={p.id} frameColor="var(--ui-team-me)" />
    </div>
  );
}

function Banners(p: { panel: (typeof PANELS)[number] }) {
  const ids = ['cave_wall', ...liveContent.cosmetics.banners.map((b) => b.id)];
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', padding: '10px', background: p.panel.bg, flexWrap: 'wrap' }} data-testid={`banners-${p.panel.name}`}>
      {ids.map((id) => (
        <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <BannerArt id={id} width={40} />
          <span style={{ ...small, color: p.panel.fg }}>{id}</span>
        </div>
      ))}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
        <BannerArt id="cave_wall" width={120} />
        <span style={{ position: 'relative', display: 'inline-block', width: '186px', height: '210px', overflow: 'hidden' }}>
          <span style={{ position: 'absolute', inset: '0 0 0 0', display: 'block' }}>
            <BannerArt id="cave_wall" backer class="fd-sheet-backer" />
          </span>
          <span style={{ position: 'absolute', left: '18px', top: '20px' }}>
            <Avatar spec={LOOKS[1]!} size={150} crop="bust" ring="cornerstone" frameColor="var(--ui-team-me)" />
          </span>
        </span>
      </div>
    </div>
  );
}

export default function FounderPage() {
  const { width, rm, still } = parse();
  const kit: UiKit = useMemo(() => ({ t, locale: 'en', portrait: art.portrait.bind(art), reduceMotion: rm || still }), [rm, still]);
  return (
    <UiKitContext.Provider value={kit}>
      <div
        class="ui-root"
        data-reduce-motion={rm || still ? 'true' : 'false'}
        style={{ position: 'absolute', inset: 0, overflow: 'auto', background: 'var(--ui-bg, #161b26)', color: '#f4ecd8', fontFamily: 'var(--ui-font-text, sans-serif)' }}
      >
        <style>{SHEET_CSS}</style>
        <div style={{ padding: '12px 16px', maxWidth: width ? `${width}px` : undefined, boxSizing: 'border-box' }} data-testid="founder-sheet">
          <div style={h2}>Cornerstone beside its set: 16, 24, Home 32, found 44, tile 54, Profile 104, VS 150</div>
          {PANELS.map((panel) => (
            <div key={panel.name}>
              <FrameRow id="cornerstone" i={0} panel={panel} />
              {NEIGHBOURS.map((id, i) => (
                <FrameRow key={id} id={id} i={i + 1} panel={panel} />
              ))}
            </div>
          ))}
          <div style={h2}>Cave Wall beside the eight arena banners; then large and as the VS backer</div>
          {PANELS.map((panel) => (
            <Banners key={panel.name} panel={panel} />
          ))}
          <div style={h2}>The Founder title</div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '8px' }}>
            <TitleRibbon text={t('title.founder.name')} tier="ochre" />
            <TitleRibbon text={t('title.recruit.name')} tier="parchment" />
            <TitleRibbon text={t('title.founder.name')} tier="seal" />
          </div>
          <div style={h2}>The Founders' Wall: no hands, one, two, three</div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {[0, 1, 2, 3].map((n) => (
              <FounderWall key={n} hands={n} total={content.founder.hands.length} size="card" />
            ))}
            <FounderWall hands={1} total={3} size="mini" />
          </div>
          <div style={{ height: '40px' }} />
        </div>
      </div>
    </UiKitContext.Provider>
  );
}
