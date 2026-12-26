/**
 * The War Path region backdrops (ui-plan 4.1, 3.7): one landscape per age, drawn as layered SVG so
 * the map looks finished before the art track paints `ui.warpath.region.<ageId>.*` (the CSS-only
 * fallback 3.7 asks for). Two layers per region:
 *
 * - **Far** (parallax, slower): the sky with its light, two hazy ridges and the age's skyline
 *   landmark (a smoking volcano, a temple over the sea, a castle, a star fort with tall ships,
 *   factories, a city, spires, a ringed planet).
 * - **Ground** (moves with the road): the ground plane with soft patches and props of the age
 *   placed beside the road, never on it (trees, huts, columns, windmills, chimneys, pylons,
 *   crystals), each with a contact shadow and a top-left highlight (one light, 3.7).
 *
 * Deterministic per age (cosmetic RNG), decorative only (`aria-hidden`). Ambient life (smoke,
 * turning blades, twinkles, flickers) is CSS animation that the reduce-motion rules still.
 */
import type { AgeId } from '@/contracts';
import type { PendingAgeId } from '@/contracts/ids';
import { fnv1a32, mulberry32 } from '@/core';
import { SHOGUN } from '@/content/ages';
import type { ComponentChildren } from 'preact';
import { GroundDetail, Hills, SetPieces, Water } from './regionScenery';
import { Cumulus, Mountains } from './skyArt';
import { mix, shade } from '../../components/tone';
import { SvgPennant } from '../../components/SvgPennant';
import { bones, boulder, broadleaf, cannon, chimney, column, cottage, crates, crystal, cypress, dome, dryingRack, Grove, hay, type KitProp, lamp, mast, minka, palm, pine, pylon, sandbags, shroom, tent, whiteHouse, windmill, barrels, block } from './propKit';

export interface RegionTheme {
  skyTop: string;
  skyBottom: string;
  /** The low sun or glow. */
  sun: string;
  far1: string;
  far2: string;
  groundTop: string;
  groundBottom: string;
  /** Lighter and darker ground patches. */
  patchLight: string;
  patchDark: string;
  /** Foliage or prop body colour and its lit side. */
  body: string;
  lit: string;
  /** Accent (roofs, flags, glows). */
  accent: string;
  /** Road bed and its edge. */
  road: string;
  roadEdge: string;
}

export const REGION_THEMES: Readonly<Record<AgeId | PendingAgeId, RegionTheme>> = {
  stone: {
    skyTop: '#2c3550', skyBottom: '#d9955a', sun: '#ffc27a', far1: '#6b5a66', far2: '#4a3f4c',
    groundTop: '#5f6b3a', groundBottom: '#2c351d', patchLight: '#7a8646', patchDark: '#3e4826',
    body: '#2f4a2a', lit: '#5d7f3f', accent: '#c8733a', road: '#b89a6a', roadEdge: '#5a4630',
  },
  bronze: {
    skyTop: '#27456e', skyBottom: '#e8c07e', sun: '#fff0b8', far1: '#7c8fa0', far2: '#5b6f80',
    groundTop: '#a99b56', groundBottom: '#565024', patchLight: '#c6b86c', patchDark: '#7a7038',
    body: '#56683a', lit: '#8fa25a', accent: '#e9e1cc', road: '#d8c79a', roadEdge: '#6f5d38',
  },
  medieval: {
    skyTop: '#2b3f5c', skyBottom: '#a9c0c6', sun: '#fff3c9', far1: '#5b7486', far2: '#415b68',
    groundTop: '#4f7a3a', groundBottom: '#233c1c', patchLight: '#6e9a4a', patchDark: '#35592a',
    body: '#2c4d25', lit: '#5f8d3e', accent: '#b8453a', road: '#b69c72', roadEdge: '#5a4631',
  },
  gunpowder: {
    skyTop: '#23385a', skyBottom: '#e3a066', sun: '#ffd49a', far1: '#5e7483', far2: '#3f5664',
    groundTop: '#6f7a44', groundBottom: '#343a20', patchLight: '#8c954f', patchDark: '#4d5530',
    body: '#3d5530', lit: '#6f8a45', accent: '#e6dcc2', road: '#c1a57a', roadEdge: '#5e4a33',
  },
  industrial: {
    skyTop: '#2a2a33', skyBottom: '#b98d62', sun: '#ffbe6e', far1: '#5c5652', far2: '#403c3a',
    groundTop: '#5b5842', groundBottom: '#2a2820', patchLight: '#716c50', patchDark: '#3f3c2e',
    body: '#5a3e32', lit: '#8b5e45', accent: '#d7823b', road: '#8c8272', roadEdge: '#3c362e',
  },
  modern: {
    skyTop: '#1d2436', skyBottom: '#6e7f8f', sun: '#e6eef2', far1: '#465463', far2: '#323d49',
    groundTop: '#4d5642', groundBottom: '#252a22', patchLight: '#646e55', patchDark: '#373e30',
    body: '#434b52', lit: '#6c7780', accent: '#e05a3c', road: '#7b7d78', roadEdge: '#34362f',
  },
  future: {
    skyTop: '#0f1630', skyBottom: '#3c5a8c', sun: '#9fd8ff', far1: '#2c3f66', far2: '#1f2d4c',
    groundTop: '#2d4050', groundBottom: '#121b26', patchLight: '#3c5566', patchDark: '#1d2b37',
    body: '#34506a', lit: '#6fa8c8', accent: '#5ff2ff', road: '#8aa3b5', roadEdge: '#23364a',
  },
  cosmic: {
    skyTop: '#07061a', skyBottom: '#3a2466', sun: '#d8b8ff', far1: '#34245a', far2: '#241a44',
    groundTop: '#3b2d5a', groundBottom: '#150f28', patchLight: '#4d3b72', patchDark: '#271d42',
    body: '#4a3a7c', lit: '#9d7cf0', accent: '#f5b82e', road: '#a497c8', roadEdge: '#2a2048',
  },
  // Samurai (item15-samurai-age.md 6.1, 6.12): a hazy late-summer dusk, cedar and pine greens, rice-green ground,
  // muted lacquer red for roofs and banners
  shogun: {
    skyTop: '#2a3a52', skyBottom: '#d8b98a', sun: '#fff1d0', far1: '#5f6f7c', far2: '#44525e',
    groundTop: '#5f7a42', groundBottom: '#26361e', patchLight: '#7c9a52', patchDark: '#3a5228',
    body: '#2f4a38', lit: '#5d8156', accent: '#8f4a3e', road: '#b49e7c', roadEdge: '#56463a',
  },
};

type Rng = ReturnType<typeof mulberry32>;

/** A smooth ridge path from seeded heights, closed to `bottom`. */
function ridge(rng: Rng, w: number, base: number, amp: number, step: number, bottom: number): string {
  const pts: [number, number][] = [];
  for (let x = -step; x <= w + step; x += step) pts.push([x, base - rng.next() * amp]);
  let d = `M${pts[0]![0]} ${bottom} L${pts[0]![0]} ${pts[0]![1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    d += ` Q${x0} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1]!;
  return `${d} L${last[0]} ${last[1].toFixed(1)} L${last[0]} ${bottom} Z`;
}


// ---------------------------------------------------------------------------------------------
// Far skylines (one landmark per age)
// ---------------------------------------------------------------------------------------------

function Smoke(p: { x: number; y: number; s: number; color: string; n?: number }) {
  return (
    <g class="wp-smoke" transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
      {Array.from({ length: p.n ?? 4 }, (_, i) => (
        <circle key={i} class="wp-smoke__puff" cx="0" cy="0" r={10 + i * 3} fill={p.color} style={{ animationDelay: `${-i * 1.1}s` }} />
      ))}
    </g>
  );
}

/** How far each age's landmark rises above the horizon at scale 1 (px), to keep it under the top bar. */
const LANDMARK_H: Readonly<Record<AgeId | PendingAgeId, number>> = { stone: 150, bronze: 92, medieval: 184, gunpowder: 74, industrial: 150, modern: 184, future: 174, cosmic: 150, shogun: 150 };

function Skyline(p: { age: AgeId; w: number; h: number; hz: number; t: RegionTheme; rng: Rng; ceiling?: number | undefined }): ComponentChildren {
  const { w, hz, t, rng } = p;
  const out: ComponentChildren[] = [];
  const spots = Math.max(1, Math.round(w / 700));
  // Below the top bar: a landmark that would reach into it is drawn smaller.
  const room = p.ceiling !== undefined ? (hz - p.ceiling) / LANDMARK_H[p.age] : Infinity;
  for (let k = 0; k < spots; k++) {
    const x = ((k + 0.35 + rng.next() * 0.3) * w) / spots;
    const s = Math.max(0.35, Math.min(1.2, p.h / 420, room));
    const key = `${p.age}-${k}`;
    switch (p.age) {
      case 'stone':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-120 0 L-34 -118 L-18 -112 L-8 -121 L6 -114 L96 0 Z" fill={t.far2} />
            <path d="M-34 -118 L-18 -112 L-8 -121 L6 -114 L-6 -70 L-24 -60 Z" fill={t.far1} opacity=".7" />
            <path d="M-18 -114 q8 -8 20 -2" stroke={t.accent} stroke-width="4" fill="none" opacity=".9" />
            <Smoke x={-8} y={-128} s={1.1} color="#8a7d80" n={5} />
          </g>,
        );
        break;
      case 'bronze':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-150 0 Q-60 -64 20 -56 Q100 -50 150 0 Z" fill={t.far2} />
            <g fill={t.accent} opacity=".92">
              <path d="M-44 -66 L0 -88 L44 -66 Z" />
              <rect x="-42" y="-66" width="84" height="5" />
              {[-36, -22, -8, 6, 20, 34].map((cx) => (
                <rect key={cx} x={cx - 2.5} y="-61" width="5" height="26" />
              ))}
              <rect x="-46" y="-35" width="92" height="5" />
            </g>
            <path d="M-44 -66 L0 -88 L0 -66 Z" fill="#fff" opacity=".25" />
          </g>,
        );
        break;
      case 'medieval':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-160 0 Q-40 -60 60 -52 Q140 -44 170 0 Z" fill={t.far2} />
            <g fill="#5d6776">
              <rect x="-50" y="-96" width="100" height="46" />
              <rect x="-62" y="-122" width="24" height="72" />
              <rect x="38" y="-122" width="24" height="72" />
              <rect x="-14" y="-140" width="28" height="90" />
              <path d="M-66 -122 L-50 -142 L-34 -122 Z M34 -122 L50 -142 L66 -122 Z M-18 -140 L0 -164 L18 -140 Z" fill="#3f4856" />
            </g>
            <path d="M-50 -96 h100 v8 h-100 z" fill="#8792a3" opacity=".6" />
            <path d="M0 -164 v-16" stroke="#3f4856" stroke-width="2.5" />
            {/* the keep's pennant ripples like the lane's cloth (queue item 37) */}
            <SvgPennant x={1} y={-180} w={16} h={10} notch={4} fill={t.accent} fold={shade(t.accent)} phase={1.1} />
          </g>,
        );
        break;
      case SHOGUN:
        // Samurai (6.12, L10): the keep on its battered stone plinth, plaster storeys under dark tile roofs with
        // their gables, a small pale-gold roof fish at the ridge; no banner with characters, no sun behind it
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-150 0 Q-50 -48 40 -44 Q120 -40 160 0 Z" fill={t.far2} />
            <path d="M-46 -40 L-38 -70 H38 L46 -40 Z" fill="#7d7a74" />
            <path d="M-40 -48 H40 M-36 -58 H36" stroke="#66635e" stroke-width="2" />
            <g fill="#e4ded0">
              <rect x="-30" y="-92" width="60" height="22" />
              <rect x="-22" y="-114" width="44" height="18" />
              <rect x="-14" y="-132" width="28" height="14" />
            </g>
            <g fill="#3a3c42">
              <path d="M-40 -90 Q0 -96 40 -90 L34 -98 H-34 Z" />
              <path d="M-31 -112 Q0 -118 31 -112 L25 -119 H-25 Z" />
              <path d="M-22 -130 Q0 -136 22 -130 L16 -138 H-16 Z" />
              <path d="M-10 -98 L0 -106 L10 -98 Z M-7 -119 L0 -125 L7 -119 Z" />
            </g>
            <path d="M-26 -82 h8 M-6 -82 h12 M18 -82 h8 M-14 -105 h8 M6 -105 h8 M-6 -125 h12" stroke="#3a3c42" stroke-width="2.4" />
            <path d="M-16 -138 q-3 -5 -6 -4 M16 -138 q3 -5 6 -4" stroke="#b5a67f" stroke-width="2" fill="none" stroke-linecap="round" />
          </g>,
        );
        break;
      case 'gunpowder':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-110 0 L-80 -26 L-30 -20 L0 -34 L30 -20 L80 -26 L110 0 Z" fill="#6b6a62" />
            <path d="M-80 -26 L-30 -20 L0 -34" stroke="#9b998c" stroke-width="3" fill="none" />
            <g transform="translate(150 -2)">
              <g class="wp-bob">
                <path d="M-40 0 h80 l-12 14 h-56 z" fill="#4a3526" />
                <path d="M-14 0 v-70 M16 0 v-56" stroke="#3b2a1e" stroke-width="3" />
                <path d="M-12 -66 q22 12 0 26 z M-12 -38 q26 10 0 30 z M18 -52 q18 10 0 22 z M18 -28 q20 8 0 22 z" fill={t.accent} />
              </g>
            </g>
          </g>,
        );
        break;
      case 'industrial':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <g fill="#4d3f38">
              <rect x="-110" y="-46" width="90" height="46" />
              <path d="M-110 -46 l15 -14 l15 14 l15 -14 l15 14 l15 -14 l15 14 z" />
              <rect x="-14" y="-62" width="70" height="62" />
              <rect x="-6" y="-120" width="10" height="60" />
              <rect x="22" y="-104" width="10" height="44" />
              <rect x="70" y="-40" width="50" height="40" />
            </g>
            <g fill="#ffbe6e" opacity=".75">
              {[-100, -86, -72, -58, -44].map((cx) => (
                <rect key={cx} x={cx} y="-30" width="6" height="8" />
              ))}
              {[-4, 10, 24, 38].map((cx) => (
                <rect key={cx} x={cx} y="-44" width="6" height="8" />
              ))}
            </g>
            <Smoke x={-1} y={-126} s={1.2} color="#6d6560" n={5} />
            <Smoke x={27} y={-110} s={0.9} color="#7a716a" n={4} />
          </g>,
        );
        break;
      case 'modern':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            {[
              [-130, 40, 70],
              [-86, 34, 110],
              [-48, 46, 84],
              [2, 30, 140],
              [36, 44, 96],
              [84, 36, 70],
              [124, 30, 52],
            ].map(([bx, bw, bh], i) => (
              <g key={i}>
                <rect x={bx} y={-bh!} width={bw} height={bh} fill={i % 2 ? '#39444f' : '#2f3943'} />
                {Array.from({ length: Math.floor(bh! / 16) }, (_, r) => (
                  <rect key={r} x={bx! + 6} y={-bh! + 8 + r * 16} width={bw! - 12} height="3" fill="#f4d28a" opacity={(r + i) % 3 ? 0.18 : 0.55} />
                ))}
              </g>
            ))}
            <path d="M17 -140 v-40" stroke="#2f3943" stroke-width="3" />
            <circle class="wp-blink" cx="17" cy="-181" r="3" fill="#ff4a3a" />
            <path class="wp-beam" d="M-60 -10 L-160 -260 L-120 -260 Z" fill="#fff6d0" opacity=".12" />
          </g>,
        );
        break;
      case 'future':
        out.push(
          <g key={key} transform={`translate(${x} ${hz}) scale(${s})`}>
            <path d="M-120 0 Q-80 -60 -40 0 Z" fill="#284466" />
            <path d="M-20 0 L-6 -170 L8 0 Z" fill="#35577e" />
            <path d="M-6 -170 L8 0 L2 0 Z" fill="#9fd8ff" opacity=".35" />
            <path d="M30 0 L40 -120 L52 0 Z" fill="#2c4a6e" />
            <path d="M70 0 Q110 -70 150 0 Z" fill="#2a4266" />
            <g class="wp-bob">
              <ellipse cx="-6" cy="-110" rx="46" ry="8" fill="none" stroke="#5ff2ff" stroke-width="2.5" opacity=".7" />
            </g>
            <path d="M-110 -30 h60 M60 -40 h80" stroke="#5ff2ff" stroke-width="2" opacity=".5" />
          </g>,
        );
        break;
      case 'cosmic':
        out.push(
          <g key={key} transform={`translate(${x} ${hz - p.h * 0.1}) scale(${s})`}>
            <circle cx="0" cy="-70" r="56" fill="#6b4fb0" />
            <circle cx="-16" cy="-86" r="40" fill="#8d6fd8" opacity=".55" />
            <ellipse cx="0" cy="-70" rx="104" ry="18" fill="none" stroke={t.accent} stroke-width="5" opacity=".75" transform="rotate(-14 0 -70)" />
            <circle cx="120" cy="-130" r="12" fill="#c9b8ff" />
            <circle cx="-150" cy="-40" r="7" fill="#e0d6ff" opacity=".8" />
          </g>,
        );
        break;
    }
  }
  return out;
}

/** Twinkling stars for the dark skies (Future, Cosmic) and a few for Modern. */
function Stars(p: { w: number; hz: number; rng: Rng; n: number }) {
  return (
    <g>
      {Array.from({ length: p.n }, (_, i) => (
        <circle
          key={i}
          class={i % 3 === 0 ? 'wp-twinkle' : undefined}
          cx={(p.rng.next() * p.w).toFixed(0)}
          cy={(p.rng.next() * p.hz * 0.9).toFixed(0)}
          r={(0.6 + p.rng.next() * 1.4).toFixed(1)}
          fill="#fff"
          opacity={(0.35 + p.rng.next() * 0.6).toFixed(2)}
          style={{ animationDelay: `${-(i % 7) * 0.6}s` }}
        />
      ))}
    </g>
  );
}

/** The far layer of a region: sky, sun glow, ridges and the age's landmark. */
export function RegionFar(p: { age: AgeId; w: number; h: number; horizon: number; ceiling?: number }) {
  const t = REGION_THEMES[p.age];
  const id = `wpf-${p.age}`;
  const rng = mulberry32(fnv1a32(`far:${p.age}`));
  const hz = p.horizon;
  const dark = p.age === 'future' || p.age === 'cosmic';
  return (
    <svg class="wp-art" width={p.w} height={p.h} viewBox={`0 0 ${p.w} ${p.h}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={t.skyTop} />
          <stop offset={(hz / p.h).toFixed(3)} stop-color={t.skyBottom} />
          <stop offset="1" stop-color={t.skyBottom} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stop-color={t.sun} stop-opacity=".85" />
          <stop offset=".35" stop-color={t.sun} stop-opacity=".25" />
          <stop offset="1" stop-color={t.sun} stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width={p.w} height={p.h} fill={`url(#${id}-sky)`} />
      {dark || p.age === 'modern' ? <Stars w={p.w} hz={hz} rng={rng} n={dark ? Math.round(p.w / 14) : Math.round(p.w / 40)} /> : null}
      <circle cx={p.w * 0.62} cy={hz - 10} r={p.h * 0.55} fill={`url(#${id}-sun)`} />
      {dark ? (
        <ellipse cx={p.w * 0.3} cy={hz * 0.45} rx={p.w * 0.25} ry={hz * 0.35} fill={t.accent} opacity=".07" />
      ) : (
        Array.from({ length: Math.max(2, Math.round(p.w / 380)) }, (_, i) => {
          const cx = rng.next() * p.w;
          const cy = hz * (0.25 + rng.next() * 0.45);
          const k = 0.6 + rng.next() * 0.8;
          return (
            <g key={`c${i}`} class="wp-cloud" style={{ animationDuration: `${50 + i * 17}s`, animationDelay: `${-i * 13}s` }}>
              <g transform={`translate(${cx.toFixed(0)} ${cy.toFixed(0)}) scale(${k.toFixed(2)})`}>
                <Cumulus kind={i} sky={t.skyBottom} tint={mix('#f4f1ea', t.sun, 0.18)} opacity={0.82} />
              </g>
            </g>
          );
        })
      )}
      {/* UI art audit #7: a two-tone far range (snow caps where the age has peaks) faded toward the sky, then the nearer ridge */}
      {Mountains({ rng, w: p.w, base: hz + 2, amp: p.h * (p.age === 'stone' || p.age === 'cosmic' || p.age === 'medieval' ? 0.22 : 0.15), step: 110, color: t.far1, sky: t.skyBottom, fade: 0.32, snow: p.age === 'stone' || p.age === 'medieval' || p.age === 'gunpowder', bottom: p.h })}
      {Skyline({ age: p.age, w: p.w, h: p.h, hz: hz + 4, t, rng, ceiling: p.ceiling })}
      <path d={ridge(rng, p.w, hz + 10, p.h * 0.07, 80, p.h)} fill={t.far2} />
      <rect y={hz - 6} width={p.w} height="24" fill={t.skyBottom} opacity=".22" />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Ground props
// ---------------------------------------------------------------------------------------------

/** Each age's trees (grown in groves) and its other props (UI art audit #7: the shared prop kit). */
export const TREES: Readonly<Record<AgeId | PendingAgeId, readonly KitProp[]>> = {
  stone: [pine, pine, broadleaf],
  bronze: [cypress, broadleaf, palm],
  medieval: [broadleaf, broadleaf, pine],
  gunpowder: [broadleaf, pine],
  industrial: [broadleaf, pine],
  modern: [broadleaf, pine],
  future: [crystal, pylon],
  cosmic: [crystal, shroom],
  // Samurai: pines and cedars (6.1)
  shogun: [pine, cypress, pine],
};
const PROPS: Readonly<Record<AgeId | PendingAgeId, readonly KitProp[]>> = {
  stone: [tent, boulder, bones, boulder, tent],
  bronze: [column, whiteHouse, boulder, column, whiteHouse],
  medieval: [cottage, hay, cottage, boulder, hay],
  gunpowder: [windmill, cannon, barrels, cottage, windmill],
  industrial: [chimney, lamp, crates, chimney, barrels],
  modern: [sandbags, mast, block, sandbags, block],
  future: [dome, pylon, dome, crystal],
  cosmic: [crystal, shroom, crystal, boulder],
  // Samurai: the farm village of L1-L3 and its drying racks (6.12)
  shogun: [minka, dryingRack, boulder, minka, dryingRack],
};

/**
 * The ground layer of a region: the ground plane from the horizon down, soft patches, and props
 * placed beside the road (never within `clear` px of it). `roadY(x)` is the road's centre at x in
 * this layer's coordinates.
 */
export function RegionGround(p: { age: AgeId; w: number; h: number; horizon: number; roadY: (x: number) => number; clear: number; bottomClear: number }) {
  const t = REGION_THEMES[p.age];
  const id = `wpg-${p.age}`;
  const rng = mulberry32(fnv1a32(`ground:${p.age}`));
  const hz = p.horizon;
  const patches: ComponentChildren[] = [];
  const nPatches = Math.round(p.w / 90);
  for (let i = 0; i < nPatches; i++) {
    const x = rng.next() * p.w;
    const y = hz + 20 + rng.next() * (p.h - hz - 20);
    const rx = 40 + rng.next() * 90;
    patches.push(<ellipse key={i} cx={x.toFixed(0)} cy={y.toFixed(0)} rx={rx.toFixed(0)} ry={(rx * 0.22).toFixed(0)} fill={i % 2 ? t.patchLight : t.patchDark} opacity=".28" />);
  }
  // Tufts and pebbles give the ground a texture that reads at phone size.
  const tufts: string[] = [];
  const nTufts = Math.round(p.w / 14);
  for (let i = 0; i < nTufts; i++) {
    const x = rng.next() * p.w;
    const y = hz + 16 + rng.next() * (p.h - hz - 16);
    const k = 0.6 + ((y - hz) / Math.max(1, p.h - hz)) * 0.9;
    tufts.push(`M${(x - 3 * k).toFixed(1)} ${y.toFixed(1)} l${(1 * k).toFixed(1)} ${(-5 * k).toFixed(1)} M${x.toFixed(1)} ${y.toFixed(1)} l0 ${(-7 * k).toFixed(1)} M${(x + 3 * k).toFixed(1)} ${y.toFixed(1)} l${(-1 * k).toFixed(1)} ${(-5 * k).toFixed(1)}`);
  }
  // Owner decision 2026-09-30: hills, water and two set pieces per region make the map richer.
  const hillRng = mulberry32(fnv1a32(`hills:${p.age}`));
  const water = Water({ age: p.age, w: p.w, h: p.h, hz, roadY: p.roadY, clear: p.clear, t, rng });
  const pieces = SetPieces({ age: p.age, w: p.w, h: p.h, hz, roadY: p.roadY, clear: p.clear, t, bottomLimit: Math.min(water.blocked.y0 - 6, p.h - p.bottomClear - 10) });
  const inPiece = (x: number, y: number) => pieces.blocked.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);
  const detail = GroundDetail({
    age: p.age,
    w: p.w,
    h: p.h,
    hz,
    roadY: p.roadY,
    clear: p.clear,
    t,
    rng: mulberry32(fnv1a32(`detail:${p.age}`)),
    bottom: Math.min(water.blocked.y0 - 8, p.h - p.bottomClear - 8),
  });
  const blocked = (x: number, y: number) =>
    (x > water.blocked.x0 && x < water.blocked.x1 && y > water.blocked.y0) || inPiece(x, y) || detail.blocked.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);
  const props: { x: number; y: number; s: number; art: ComponentChildren }[] = [];
  const trees = TREES[p.age];
  const list = PROPS[p.age];
  // Clusters, not scatter: groves of 5-8 trees and pairs of the age's props, 1.6-2x the old scale,
  // smaller toward the horizon and a little smaller on short (phone) maps.
  const fit = Math.max(0.85, Math.min(1.15, p.h / 600));
  const top = hz + 30;
  const bottom = p.h - p.bottomClear;
  for (let x = 24; x < p.w - 20; x += 64 + rng.next() * 56) {
    const ry = p.roadY(x);
    const above = rng.next() < 0.5;
    const y = above ? ry - p.clear - 14 - rng.next() * Math.max(10, ry - p.clear - 14 - top) : ry + p.clear + 34 + rng.next() * Math.max(10, bottom - ry - p.clear - 34);
    if (y < top || y > bottom + 30 || blocked(x, y) || blocked(x - 30, y) || blocked(x + 30, y)) continue;
    const depth = (y - hz) / Math.max(1, p.h - hz);
    const s = (0.72 + depth * 0.6) * fit;
    const roll = rng.next();
    if (roll < 0.55) {
      props.push({ x, y, s, art: <Grove t={t} seed={Math.floor(rng.next() * 1e9)} n={5 + Math.floor(rng.next() * 4)} kinds={trees} /> });
    } else {
      const f1 = list[Math.floor(rng.next() * list.length)]!;
      const f2 = list[Math.floor(rng.next() * list.length)]!;
      const v = rng.next();
      props.push({ x: x - 14 * s, y: y - 4, s, art: f1(t, v) });
      if (roll > 0.75) props.push({ x: x + 16 * s, y: y + 3, s: s * 0.92, art: f2(t, 1 - v) });
      else props.push({ x: x + 20 * s, y: y + 2, s: s * 0.9, art: trees[0]!(t, v) });
    }
  }
  for (const it of pieces.items) props.push({ x: it.x, y: it.y, s: it.s, art: it.art });
  props.sort((a, b) => a.y - b.y);
  return (
    <svg class="wp-art" width={p.w} height={p.h} viewBox={`0 0 ${p.w} ${p.h}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset={(hz / p.h).toFixed(3)} stop-color={t.groundTop} />
          <stop offset="1" stop-color={t.groundBottom} />
        </linearGradient>
        <linearGradient id={`${id}-haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={t.skyBottom} stop-opacity=".55" />
          <stop offset="1" stop-color={t.skyBottom} stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d={`M0 ${hz + 14} Q${p.w * 0.25} ${hz + 4} ${p.w * 0.5} ${hz + 12} T${p.w} ${hz + 10} V${p.h} H0 Z`} fill={`url(#${id}-g)`} />
      {Hills({ w: p.w, hz, t, rng: hillRng })}
      {patches}
      {water.art}
      {detail.art}
      <path d={tufts.join(' ')} stroke={t.patchLight} stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".55" />
      <rect y={hz} width={p.w} height="40" fill={`url(#${id}-haze)`} />
      {props.map((q, i) => (
        <g key={i} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${q.s.toFixed(2)})`}>
          {q.art}
        </g>
      ))}
    </svg>
  );
}
