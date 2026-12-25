/**
 * The ranks' contact sheet (queue item 9, design 6.10 "Seen in its set"; ai-tells rule 2): the nine
 * service frames and the eight Codex frames at every size they are shown (Home 32, the found card 44,
 * a Customize tile 54, Profile 104, the Result 132, VS 150 on its team plate and banner), every badge of
 * the forty ranks at 16, 24 and 42 px, the rating glyph beside the trophy cup, and the moments (the
 * promotion stamp, rank 40, the call-up).
 *
 * `?dev=1#ranks` (desktop) or `?dev=1#ranks/844x390` (the phone's width); `/rm` adds Reduce motion,
 * `/still` freezes the live frames for review screenshots. Dev pages are exempt from the i18n rule.
 */
import { content } from '@/content';
import { i18n } from '@/i18n';
import type { AvatarSpec } from '@/contracts';
import { Avatar } from '@/ui/components/Avatar';
import { BannerArt, FRAME_COLORS } from '@/ui/components/avatar/ProfileArt';
import { SERVICE_FRAME_IDS } from '@/ui/components/avatar/serviceFrames';
import { TrophyIcon } from '@/ui/components/icons';
import { UiKitContext, type UiKit } from '@/ui/components/kit';
import { FrameSwap, RankBadge, RankSeat } from '@/ui/components/ranks/RankBadge';
import { ARMY_ORDER, badgeForRank, type BadgeSpec, type RankGrade } from '@/ui/components/ranks/rankBadgeArt';
import { RatingGlyph } from '@/ui/components/ranks/RatingGlyph';
import { createArtProvider } from '@/visuals';
import '@/ui/theme.css';
import '@/ui/motion.css';
import { useMemo, useState } from 'preact/hooks';

export const title = 'Ranks: service frames, badges, rating glyph (item 9 / 1)';

const art = createArtProvider({ quality: 'high' });
const t = (k: string, p?: Record<string, string | number>) => i18n.t(k, p);

function parse(): { width: number | null; rm: boolean; still: boolean } {
  const parts = decodeURIComponent(window.location.hash.replace(/^#/, '')).split('/');
  const vp = parts.find((x) => /^\d+x\d+$/.test(x));
  return { width: vp ? Number(vp.split('x')[0]) : null, rm: parts.includes('rm'), still: parts.includes('still') };
}

/** The army whose frame it is (for the badge on it): the frame of rank 2, 6, 11 ... 36, and 40. */
const FRAME_RANK: Record<string, number> = { tusk: 2, crest: 6, helm: 11, gorget: 16, red_tab: 21, wings: 26, pennant: 31, planet: 36, admiralty: 40 };
const FRAME_NAME: Record<string, string> = {
  tusk: 'Tusk (Stone)',
  crest: 'Crest (Hellas)',
  helm: 'Helm (Medieval)',
  gorget: 'Gorget (Musket)',
  red_tab: 'Red Tab (Great War)',
  wings: 'Wings (Air force)',
  pennant: 'Pennant (Sky navy)',
  planet: 'Planet (Star fleet)',
  admiralty: 'Admiralty (top)',
};
const LOOKS: AvatarSpec[] = [
  { seed: 4821, parts: {} },
  { seed: 457, parts: { hat: 1 } },
  { seed: 9001, parts: { hat: 4 } },
  { seed: 1312, parts: {} },
  { seed: 77, parts: { hat: 2 } },
];

const small = { fontSize: '11px', color: '#a39d91', fontWeight: 700, letterSpacing: '0.04em' } as const;
const h2 = { font: '700 16px var(--ui-font-display, sans-serif)', color: '#f4ecd8', margin: '18px 0 8px' } as const;

function FrameRow(p: { id: string; i: number; service: boolean }) {
  const look = LOOKS[p.i % LOOKS.length]!;
  const badge: BadgeSpec | null = p.service ? badgeForRank(FRAME_RANK[p.id] ?? 1) : null;
  const seat = (size: number, crop?: 'head' | 'bust') => (
    <RankSeat size={size} badge={badge}>
      <Avatar spec={look} size={size} ring={p.id} {...(crop ? { crop } : {})} />
    </RankSeat>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', padding: '8px 0', borderTop: '1px solid #2e3444' }} data-testid={`row-${p.id}`}>
      <div style={{ width: '104px', flex: 'none', alignSelf: 'center' }}>
        <div style={{ color: '#f4ecd8', fontWeight: 700, fontSize: '13px' }}>{FRAME_NAME[p.id] ?? p.id}</div>
        <div style={small}>{p.service ? `rank ${FRAME_RANK[p.id]}` : 'Codex'}</div>
      </div>
      {/* Home: the 32 px avatar wears the frame only */}
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--ui-surface-1, #1f2533)', padding: '4px 8px 4px 4px', borderRadius: '12px' }}>
        <Avatar spec={look} size={32} ring={p.id} />
        <span style={{ color: '#f4ecd8', fontSize: '12px', fontWeight: 700 }}>Chief</span>
      </span>
      {seat(44)}
      <Avatar spec={look} size={54} crop="head" ring={p.id} />
      {seat(104, 'bust')}
      {seat(132, 'bust')}
      <span class="vs__bust" style={{ position: 'relative', display: 'inline-block', padding: '0 18px', background: 'linear-gradient(#3a4a6a, #23304a)', borderRadius: '10px' }}>
        <span style={{ position: 'absolute', left: '50%', top: '-6px', marginLeft: '-93px', opacity: 0.95 }}>
          <BannerArt id="harbor" width={186} backer />
        </span>
        <RankSeat size={150} badge={badge}>
          <Avatar spec={look} size={150} crop="bust" ring={p.id} frameColor="var(--ui-team-me)" />
        </RankSeat>
      </span>
    </div>
  );
}

function BadgeGrid() {
  const rows: { name: string; specs: BadgeSpec[] }[] = ARMY_ORDER.map((army) => ({ name: army, specs: ([1, 2, 3, 4, 5] as RankGrade[]).map((grade) => ({ army, grade })) }));
  rows.push({ name: 'top (40)', specs: [badgeForRank(40)] });
  return (
    <div>
      {rows.map((r) => (
        <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '6px 0', borderTop: '1px solid #2e3444' }}>
          <div style={{ ...small, width: '72px', flex: 'none' }}>{r.name}</div>
          {r.specs.map((b) => (
            <span key={`${b.army}${b.grade}`} style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '6px' }} data-testid={`badge-${b.top ? 'top' : b.army}-${b.grade}`}>
              <RankBadge {...b} size={16} />
              <RankBadge {...b} size={24} />
              <RankBadge {...b} size={42} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Glyphs() {
  return (
    <div style={{ display: 'flex', gap: '28px', alignItems: 'center', flexWrap: 'wrap' }}>
      {[16, 20, 24, 34].map((s) => (
        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#f4ecd8', font: `700 ${Math.max(12, s * 0.7)}px var(--ui-font-display, sans-serif)` }}>
          <TrophyIcon size={s} />
          1,262
          <span style={{ width: '6px' }} />
          <RatingGlyph size={s} />
          1,188
        </span>
      ))}
    </div>
  );
}

function Moments() {
  const [k, setK] = useState(0);
  const btn = { font: '700 13px sans-serif', padding: '6px 12px', borderRadius: '8px', border: '2px solid #1b1330', background: '#f2c14e', cursor: 'pointer' } as const;
  return (
    <div>
      <button type="button" style={btn} onClick={() => setK(k + 1)} data-testid="replay">
        Replay
      </button>
      <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-end', marginTop: '14px', flexWrap: 'wrap' }}>
        <div>
          <div style={small}>Promotion stamp (Knight Banneret, 13)</div>
          <RankSeat size={104} badge={badgeForRank(13)} stamp="rank" stampKey={k}>
            <Avatar spec={LOOKS[1]!} size={104} crop="bust" ring="helm" />
          </RankSeat>
        </div>
        <div>
          <div style={small}>Big stamp, 42 px</div>
          <RankBadge {...badgeForRank(25)} size={84} stamp="rank" stampKey={k} />
        </div>
        <div>
          <div style={small}>Rank 40 (Large)</div>
          <RankSeat size={132} badge={badgeForRank(40)} stamp="grand" stampKey={k}>
            <Avatar spec={LOOKS[2]!} size={132} crop="bust" ring="admiralty" />
          </RankSeat>
        </div>
        <div>
          <div style={small}>Call-up: Hellas to Medieval</div>
          <FrameSwap from="crest" to="helm" size={104} swapKey={k}>
            <Avatar spec={LOOKS[3]!} size={104} crop="bust" frameColor={FRAME_COLORS.helm} />
          </FrameSwap>
        </div>
      </div>
    </div>
  );
}

export default function RanksPage() {
  const { width, rm, still } = parse();
  const kit: UiKit = useMemo(() => ({ t, locale: 'en', portrait: art.portrait.bind(art), reduceMotion: rm || still }), [rm, still]);
  const codex = content.cosmetics.frames.map((f) => f.id).filter((id) => !(SERVICE_FRAME_IDS as readonly string[]).includes(id));
  return (
    <UiKitContext.Provider value={kit}>
      <div
        class="ui-root"
        data-reduce-motion={rm || still ? 'true' : 'false'}
        style={{ position: 'absolute', inset: 0, overflow: 'auto', background: 'var(--ui-bg, #161b26)', color: '#f4ecd8', fontFamily: 'var(--ui-font-text, sans-serif)' }}
      >
        <div style={{ padding: '12px 16px', maxWidth: width ? `${width}px` : undefined, boxSizing: 'border-box' }} data-testid="ranks-sheet">
          <div style={h2}>Service frames (ranks) at game sizes: Home 32, found 44, tile 54, Profile 104, Result 132, VS 150</div>
          {SERVICE_FRAME_IDS.map((id, i) => (
            <FrameRow key={id} id={id} i={i} service />
          ))}
          <div style={h2}>Codex frames (the set they sit beside)</div>
          {codex.map((id, i) => (
            <FrameRow key={id} id={id} i={i + 2} service={false} />
          ))}
          <div style={h2}>Badges: the forty ranks at 16, 24 and 42 px</div>
          <BadgeGrid />
          <div style={h2}>Rating glyph beside the trophy cup</div>
          <Glyphs />
          <div style={h2}>Moments</div>
          <Moments />
          <div style={{ height: '40px' }} />
        </div>
      </div>
    </UiKitContext.Provider>
  );
}
