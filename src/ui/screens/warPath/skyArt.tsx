/**
 * Shared sky art for the Home diorama and the War Path (UI art audit #3, #5, #7): cumulus clouds with
 * lit tops and flat shaded undersides, and two-tone mountain ranges with snow caps and an atmospheric
 * fade toward the sky. Pure SVG fragments; decorative (`aria-hidden` through the parent SVG).
 */
import type { ComponentChildren } from 'preact';
import { ink, light, mix, shade } from '../../components/tone';

const blob = (cx: number, cy: number, r: number): string => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Cloud silhouettes (about 100 wide, flat base at y 0), picked by `kind`. */
const CLOUDS: readonly (readonly [number, number, number][])[] = [
  [
    [-30, -9, 13],
    [-12, -19, 18],
    [10, -21, 16],
    [28, -11, 12],
  ],
  [
    [-22, -10, 12],
    [-4, -20, 17],
    [18, -13, 13],
  ],
  [
    [-36, -8, 10],
    [-20, -16, 14],
    [0, -24, 18],
    [20, -17, 14],
    [36, -9, 10],
  ],
  // a long, low bank that drags its tail
  [
    [-42, -5, 7],
    [-27, -9, 11],
    [-8, -14, 16],
    [12, -9, 10],
    [25, -11, 11],
    [42, -5, 7],
  ],
  // a lopsided tower, still building
  [
    [-20, -8, 11],
    [-4, -19, 16],
    [5, -30, 14],
    [19, -13, 12],
  ],
];

let cloudN = 0;

/** A crescent along the upper-left rim of a puff (the sun-lit edge), as a filled path. */
function crescent(cx: number, cy: number, r: number): string {
  const pt = (a: number, rr: number, oy = 0) => `${(cx + Math.cos((a * Math.PI) / 180) * rr).toFixed(1)} ${(cy + oy + Math.sin((a * Math.PI) / 180) * rr).toFixed(1)}`;
  const R = r * 0.9;
  const ri = r * 0.7;
  return `M${pt(196, R)}A${R} ${R} 0 0 1 ${pt(330, R)}A${ri} ${ri} 0 0 0 ${pt(206, ri, r * 0.16)}Z`;
}

/**
 * A cumulus cloud (UI art audit §2.1, review fix): puffs over a rounded base, the shaded underside
 * first (cloud shadow mixed with the sky) with a soft feathered rim, the lit body lifted over it so a
 * curved shadow crescent stays along the bottom, then sun-lit crescents on the crowns of the tallest
 * puffs. No outline (a soft edge, per the art sheet), so it sits behind the outlined layers.
 */
export function Cumulus(p: { kind?: number; sky: string; tint?: string; opacity?: number }): ComponentChildren {
  const parts = CLOUDS[(p.kind ?? 0) % CLOUDS.length]!;
  const body = p.tint ?? '#f4f1ea';
  const under = mix('#a9a6b0', p.sky, 0.38);
  const mid = mix(body, under, 0.35);
  const id = `cu${(cloudN = (cloudN + 1) % 1e9)}`;
  const x0 = Math.min(...parts.map(([x, , r]) => x - r));
  const x1 = Math.max(...parts.map(([x, , r]) => x + r));
  const cx = (x0 + x1) / 2;
  const base = (lift: number, k: number): string => {
    const rx = ((x1 - x0) / 2) * k;
    return `M${cx - rx} ${-3 - lift}a${rx} 5 0 1 0 ${2 * rx} 0a${rx} 5 0 1 0 ${-2 * rx} 0Z`;
  };
  const all = parts.map(([x, y, r]) => blob(x, y, r)).join('') + base(0, 1);
  const lit = parts.map(([x, y, r]) => blob(x - r * 0.04, y - 4.2, r * 0.95)).join('') + base(4.2, 0.9);
  const tops = [...parts].sort((a, b) => a[1] - a[2] - (b[1] - b[2])).slice(0, 2);
  return (
    <g opacity={p.opacity ?? 1}>
      <clipPath id={id}>
        <path d="M-80 -80H80V3.4H-80Z" />
      </clipPath>
      <g clip-path={`url(#${id})`}>
        <path d={all} fill={under} />
        <path d={lit} fill={mid} />
        <path d={parts.map(([x, y, r]) => blob(x - r * 0.05, y - 5.4, r * 0.93)).join('') + base(5.4, 0.86)} fill={body} />
        {tops.map(([x, y, r], i) => (
          <path key={i} d={crescent(x - r * 0.05, y - 5.4, r * 0.93)} fill="#fff" opacity={i ? 0.6 : 0.9} />
        ))}
      </g>
    </g>
  );
}

type Rng = { next(): number };

/**
 * A mountain range on `base`: peaks with a lit left face and a shaded right face split by a jagged
 * ridge line, optional snow caps, in `color` faded `fade` of the way toward the sky.
 */
export function Mountains(p: { rng: Rng; w: number; base: number; amp: number; step: number; color: string; sky: string; fade: number; snow?: boolean; bottom: number }): ComponentChildren {
  const c = mix(p.color, p.sky, p.fade);
  const lit = mix(c, '#ffffff', 0.12);
  const dark = mix(c, '#000000', 0.18);
  const snowLit = mix('#f4f6fa', p.sky, p.fade * 0.6);
  const snowDark = mix('#c9d3e2', p.sky, p.fade * 0.6);
  const out: ComponentChildren[] = [];
  out.push(<rect key="fill" x="0" y={p.base - 1} width={p.w} height={p.bottom - p.base + 1} fill={dark} />);
  for (let x = -p.step * 0.5, i = 0; x < p.w + p.step; x += p.step * (0.7 + p.rng.next() * 0.6), i++) {
    const h = p.amp * (0.5 + p.rng.next() * 0.5);
    const hw = h * (0.95 + p.rng.next() * 0.5);
    const top = p.base - h;
    const rx = x + hw * 0.12;
    const j1 = top + h * 0.3;
    const j2 = top + h * 0.62;
    const ridge = `L${(rx + hw * 0.05).toFixed(1)} ${j1.toFixed(1)} L${(rx - hw * 0.04).toFixed(1)} ${j2.toFixed(1)} L${(rx + hw * 0.08).toFixed(1)} ${p.base}`;
    out.push(
      <g key={i}>
        <path d={`M${(x - hw).toFixed(1)} ${p.base} L${x.toFixed(1)} ${top.toFixed(1)} ${ridge} Z`} fill={lit} />
        <path d={`M${x.toFixed(1)} ${top.toFixed(1)} L${(x + hw).toFixed(1)} ${p.base} L${(rx + hw * 0.08).toFixed(1)} ${p.base} L${(rx - hw * 0.04).toFixed(1)} ${j2.toFixed(1)} L${(rx + hw * 0.05).toFixed(1)} ${j1.toFixed(1)} Z`} fill={dark} />
        {p.snow && h > p.amp * 0.62 ? (
          <>
            <path d={`M${x.toFixed(1)} ${top.toFixed(1)} L${(x - hw * 0.3).toFixed(1)} ${(top + h * 0.3).toFixed(1)} L${(x - hw * 0.16).toFixed(1)} ${(top + h * 0.24).toFixed(1)} L${(x - hw * 0.06).toFixed(1)} ${(top + h * 0.34).toFixed(1)} L${(rx + hw * 0.03).toFixed(1)} ${(top + h * 0.26).toFixed(1)}Z`} fill={snowLit} />
            <path d={`M${x.toFixed(1)} ${top.toFixed(1)} L${(rx + hw * 0.03).toFixed(1)} ${(top + h * 0.26).toFixed(1)} L${(x + hw * 0.14).toFixed(1)} ${(top + h * 0.33).toFixed(1)} L${(x + hw * 0.3).toFixed(1)} ${(top + h * 0.29).toFixed(1)}Z`} fill={snowDark} />
          </>
        ) : null}
      </g>,
    );
  }
  return <g>{out}</g>;
}

// ---------------------------------------------------------------------------------------------
// Birds (UI art audit #5): a real bird with body, head, beak, tail and wings in 6 frames
// ---------------------------------------------------------------------------------------------

export type BirdKind = 'crow' | 'gull' | 'pigeon' | 'drone' | 'manta';

const BIRD_LOOK: Readonly<Record<BirdKind, { body: string; wing: string; far: string; beak: string; eye: string; glow?: string; rim?: string }>> = {
  crow: { body: '#4a4756', wing: '#3a3846', far: '#2a2934', beak: '#e0a43a', eye: '#f4ecd8', rim: '#a9b4d0' },
  gull: { body: '#f2f1ec', wing: '#c3cad2', far: '#9aa3ad', beak: '#f0b43a', eye: '#2b2a30' },
  pigeon: { body: '#8d93a3', wing: '#a9aebb', far: '#6f7584', beak: '#d8a07a', eye: '#f2c14e' },
  drone: { body: '#5d6c7c', wing: '#9fd0ff', far: '#3f4d5c', beak: '#5ff2ff', eye: '#5ff2ff', glow: '#5ff2ff' },
  manta: { body: '#6b4fb0', wing: '#8d6fd8', far: '#4a3a7c', beak: '#f5b82e', eye: '#fff4d0', glow: '#d8b8ff' },
};

/** The near wing per flap frame: up, mid, down, down-follow, mid (recover); then the glide pose. */
const WING_FRAMES: readonly string[] = [
  'M10.8 8.4Q11.8 2.2 15.4 0.6Q14.8 4.6 14.6 8.6Z',
  'M10.6 8.6Q13 4.8 17.4 4.2Q15.4 7 14.8 9Z',
  'M10.8 9.2Q12.4 13.2 15.6 15.4Q15.2 11.6 14.6 9.4Z',
  'M10.8 9.2Q12.2 12 14.8 13.4Q14.6 11 14.2 9.4Z',
  'M10.6 8.8Q13.2 6.4 17 6.4Q15.2 8.4 14.8 9.2Z',
];
/** Wings drawn 1.4x about the shoulder, so the span reads at Home and War Path sizes (review fix). */
const WING_SCALE = 'translate(12 8.8) scale(1.4) translate(-12 -8.8)';
const WING_GLIDE = 'M10.4 8.6Q14.2 7.4 19.4 7Q15.8 9.6 14.6 9.6Z';
/** The far wing peeks out behind the body on the up-strokes. */
const FAR_FRAMES: readonly (string | null)[] = ['M12 8Q13.4 3 16.6 2.2Q15.6 5.6 15 8.2Z', 'M12 8.2Q14.4 5.4 18 5.2Q16 7.6 15.2 8.6Z', null, null, 'M12 8.4Q14.2 6.8 17.4 6.8Q15.6 8.4 15 8.8Z'];
const BODY = 'M4.8 9.2Q8.8 6.6 14.6 7.6Q17.4 7.2 19.4 8.2Q20.4 8.9 19.4 9.7Q16.8 11.1 12.8 10.9Q8.2 10.9 4.8 9.2Z';
const TAIL = 'M5.6 8.8 1.2 7 2.2 9.2 1.2 11.4 5.6 9.8Z';
const BEAK = 'M19.6 8.3 22.2 8.9 19.6 9.6Z';

function BirdFrame(p: { k: BirdKind; wing: string; far: string | null }) {
  const c = BIRD_LOOK[p.k];
  const o = ink(c.body);
  return (
    <>
      {p.far ? <path d={p.far} transform={WING_SCALE} fill={c.far} stroke={ink(c.far)} stroke-width=".7" stroke-linejoin="round" /> : null}
      <path d={TAIL} fill={c.wing} stroke={ink(c.wing)} stroke-width=".8" stroke-linejoin="round" />
      <path d={BEAK} fill={c.beak} stroke={ink(c.beak)} stroke-width=".7" stroke-linejoin="round" />
      <path d={BODY} fill={c.body} stroke={o} stroke-width=".9" stroke-linejoin="round" />
      <path d="M6.6 9.8Q10 10.6 13 10.6Q16.6 10.6 18.8 9.6Q16.6 10.9 12.8 10.9Q8.6 10.9 6.6 9.8Z" fill={shade(c.body)} />
      <path d="M12 7.7Q15 7.3 17.4 7.6Q15.2 8 12.6 8.4Z" fill={light(c.body)} />
      <circle cx="18.2" cy="8.3" r=".75" fill={c.eye} />
      {c.glow ? <circle cx="18.2" cy="8.3" r="1.8" fill={c.glow} opacity=".35" /> : null}
      {/* a pale rim under the body and along the wing's leading edge, so dark birds read on dark skies */}
      <path d="M6.4 9.9Q10 11.3 13 11.3Q16.6 11.2 18.9 9.9" stroke={c.rim ?? light(c.body, 'gloss')} stroke-width=".55" fill="none" opacity=".85" />
      <g transform={WING_SCALE}>
        <path d={p.wing} fill={c.wing} stroke={ink(c.wing)} stroke-width=".7" stroke-linejoin="round" />
        <path d={p.wing} fill="none" stroke={c.rim ?? light(c.wing, 'gloss')} stroke-width=".45" stroke-dasharray="3.2 40" opacity=".9" />
      </g>
    </>
  );
}

/**
 * The real birds (crows, gulls, pigeons) seen head-on, as the battle's flocks draw them (art round, world wave A part 2
 * review nit 4; src/visuals/backdrops/silhouettes.ts `bd.bird.f0`-`f5`): the side view read as a fish beside them.
 * Per pose the two arms, the two hands (the tips, a step darker), the leading edges' pale rim, the body with its round
 * head and a small beak, in the same 24-unit frame and order as the side view's strip (wings up in a V, mid stroke,
 * down, down-follow, rising), then the glide. Drones and star-mantas keep their own look (as the battle's do).
 */
interface GullPose {
  arms: string;
  hands: string;
  lead: string;
  body: string;
  beak: string;
}
const GULL_FRAMES: readonly GullPose[] = [
  { arms: 'M11.61 6.58Q10.49 4.92 8.76 3.47L7.36 4.38Q8.79 6.21 9.97 7.96ZM12.39 6.58Q13.51 4.92 15.24 3.47L16.64 4.38Q15.21 6.21 14.03 7.96Z', hands: 'M8.86 3.68Q7.54 1.38 5.8 -0.71Q6.5 2 7.46 4.59ZM15.14 3.68Q16.46 1.38 18.2 -0.71Q17.5 2 16.54 4.59Z', lead: 'M11.61 6.58Q10.49 4.92 8.86 3.68Q7.54 1.38 5.8 -0.71M12.39 6.58Q13.51 4.92 15.14 3.68Q16.46 1.38 18.2 -0.71', body: 'M12 6.34C12.82 6.34 13.49 7.17 13.49 8.2C13.49 9.23 12.82 10.06 12 10.06C11.18 10.06 10.51 9.23 10.51 8.2C10.51 7.17 11.18 6.34 12 6.34ZM12 5.22C12.54 5.22 12.98 5.66 12.98 6.2C12.98 6.74 12.54 7.18 12 7.18C11.46 7.18 11.02 6.74 11.02 6.2C11.02 5.66 11.46 5.22 12 5.22Z', beak: 'M11.61 6.67L12.39 6.67L12 7.55Z' },
  { arms: 'M11.26 6.87Q9.32 5.74 6.89 5.31L6.92 6.98Q8.77 7.75 10.32 8.79ZM12.74 6.87Q14.68 5.74 17.11 5.31L17.08 6.98Q15.23 7.75 13.68 8.79Z', hands: 'M7.1 5.2Q4.62 6.68 2.35 8.57Q4.8 7.84 7.13 6.87ZM16.9 5.2Q19.38 6.68 21.65 8.57Q19.2 7.84 16.87 6.87Z', lead: 'M11.26 6.87Q9.32 5.74 7.1 5.2Q4.62 6.68 2.35 8.57M12.74 6.87Q14.68 5.74 16.9 5.2Q19.38 6.68 21.65 8.57', body: 'M12 6.9C12.82 6.9 13.49 7.73 13.49 8.76C13.49 9.79 12.82 10.62 12 10.62C11.18 10.62 10.51 9.79 10.51 8.76C10.51 7.73 11.18 6.9 12 6.9ZM12 5.78C12.54 5.78 12.98 6.22 12.98 6.76C12.98 7.3 12.54 7.73 12 7.73C11.46 7.73 11.02 7.3 11.02 6.76C11.02 6.22 11.46 5.78 12 5.78Z', beak: 'M11.61 7.22L12.39 7.22L12 8.11Z' },
  { arms: 'M10.36 7.5Q8.35 8.17 6.43 9.58L7.32 11Q9.32 10.07 11.23 9.46ZM13.64 7.5Q15.65 8.17 17.57 9.58L16.68 11Q14.68 10.07 12.77 9.46Z', hands: 'M6.61 9.43Q4.62 11.34 2.92 13.61Q5.3 12.34 7.5 10.85ZM17.39 9.43Q19.38 11.34 21.08 13.61Q18.7 12.34 16.5 10.85Z', lead: 'M10.36 7.5Q8.35 8.17 6.61 9.43Q4.62 11.34 2.92 13.61M13.64 7.5Q15.65 8.17 17.39 9.43Q19.38 11.34 21.08 13.61', body: 'M12 7.55C12.82 7.55 13.49 8.38 13.49 9.41C13.49 10.44 12.82 11.27 12 11.27C11.18 11.27 10.51 10.44 10.51 9.41C10.51 8.38 11.18 7.55 12 7.55ZM12 6.43C12.54 6.43 12.98 6.87 12.98 7.41C12.98 7.95 12.54 8.39 12 8.39C11.46 8.39 11.02 7.95 11.02 7.41C11.02 6.87 11.46 6.43 12 6.43Z', beak: 'M11.61 7.87L12.39 7.87L12 8.76Z' },
  { arms: 'M10.94 6.95Q8.78 6.47 6.35 6.77L6.75 8.39Q8.8 8.57 10.64 9.07ZM13.06 6.95Q15.22 6.47 17.65 6.77L17.25 8.39Q15.2 8.57 13.36 9.07Z', hands: 'M6.54 6.63Q4.32 8.44 2.37 10.62Q4.74 9.55 6.94 8.26ZM17.46 6.63Q19.68 8.44 21.63 10.62Q19.26 9.55 17.06 8.26Z', lead: 'M10.94 6.95Q8.78 6.47 6.54 6.63Q4.32 8.44 2.37 10.62M13.06 6.95Q15.22 6.47 17.46 6.63Q19.68 8.44 21.63 10.62', body: 'M12 7.08C12.82 7.08 13.49 7.92 13.49 8.94C13.49 9.97 12.82 10.8 12 10.8C11.18 10.8 10.51 9.97 10.51 8.94C10.51 7.92 11.18 7.08 12 7.08ZM12 5.97C12.54 5.97 12.98 6.41 12.98 6.94C12.98 7.48 12.54 7.92 12 7.92C11.46 7.92 11.02 7.48 11.02 6.94C11.02 6.41 11.46 5.97 12 5.97Z', beak: 'M11.61 7.41L12.39 7.41L12 8.29Z' },
  { arms: 'M11.33 6.72Q9.59 5.48 7.3 4.77L6.73 6.34Q8.66 7.39 10.26 8.57ZM12.67 6.72Q14.41 5.48 16.7 4.77L17.27 6.34Q15.34 7.39 13.74 8.57Z', hands: 'M7.53 4.81Q4.77 4.51 1.94 4.66Q4.42 5.66 6.96 6.38ZM16.47 4.81Q19.23 4.51 22.06 4.66Q19.58 5.66 17.04 6.38Z', lead: 'M11.33 6.72Q9.59 5.48 7.53 4.81Q4.77 4.51 1.94 4.66M12.67 6.72Q14.41 5.48 16.47 4.81Q19.23 4.51 22.06 4.66', body: 'M12 6.71C12.82 6.71 13.49 7.54 13.49 8.57C13.49 9.6 12.82 10.43 12 10.43C11.18 10.43 10.51 9.6 10.51 8.57C10.51 7.54 11.18 6.71 12 6.71ZM12 5.6C12.54 5.6 12.98 6.03 12.98 6.57C12.98 7.11 12.54 7.55 12 7.55C11.46 7.55 11.02 7.11 11.02 6.57C11.02 6.03 11.46 5.6 12 5.6Z', beak: 'M11.61 7.04L12.39 7.04L12 7.92Z' },
];
const GULL_GLIDE: GullPose = { arms: 'M11.01 6.78Q8.97 6.14 6.56 6.19L6.56 7.86Q8.7 8.25 10.57 8.87ZM12.99 6.78Q15.03 6.14 17.44 6.19L17.44 7.86Q15.3 8.25 13.43 8.87Z', hands: 'M6.79 6.14Q4.1 6.89 1.51 8.1Q4.18 8.09 6.79 7.81ZM17.21 6.14Q19.9 6.89 22.49 8.1Q19.82 8.09 17.21 7.81Z', lead: 'M11.01 6.78Q8.97 6.14 6.79 6.14Q4.1 6.89 1.51 8.1M12.99 6.78Q15.03 6.14 17.21 6.14Q19.9 6.89 22.49 8.1', body: 'M12 6.9C12.82 6.9 13.49 7.73 13.49 8.76C13.49 9.79 12.82 10.62 12 10.62C11.18 10.62 10.51 9.79 10.51 8.76C10.51 7.73 11.18 6.9 12 6.9ZM12 5.78C12.54 5.78 12.98 6.22 12.98 6.76C12.98 7.3 12.54 7.73 12 7.73C11.46 7.73 11.02 7.3 11.02 6.76C11.02 6.22 11.46 5.78 12 5.78Z', beak: 'M11.61 7.22L12.39 7.22L12 8.11Z' };
const GULL_KINDS: ReadonlySet<BirdKind> = new Set<BirdKind>(['crow', 'gull', 'pigeon']);

function GullFrame(p: { k: BirdKind; pose: GullPose }) {
  const c = BIRD_LOOK[p.k];
  return (
    <>
      <path d={p.pose.arms} fill={c.wing} stroke={ink(c.wing)} stroke-width=".6" stroke-linejoin="round" />
      <path d={p.pose.hands} fill={c.far} stroke={ink(c.far)} stroke-width=".6" stroke-linejoin="round" />
      {/* a pale rim along the wings' leading edges, so dark birds read on dark skies */}
      <path d={p.pose.lead} stroke={c.rim ?? light(c.wing, 'gloss')} stroke-width=".45" fill="none" stroke-linecap="round" opacity=".85" />
      <path d={p.pose.body} fill={c.body} stroke={ink(c.body)} stroke-width=".6" stroke-linejoin="round" />
      <path d={p.pose.beak} fill={c.beak} />
    </>
  );
}

/**
 * One bird, flying right: a 5-frame flap strip stepped by CSS (`steps(5)`, 90 ms a frame) that hands
 * over to the glide pose for a second or two every few seconds (motion.css `.ui-bird`). `phase` staggers
 * the flap so a flock never flaps in sync. Reduce motion shows the glide pose only.
 */
export function Bird(p: { kind: BirdKind; size: number; phase?: number; cycle?: number; flip?: boolean }) {
  const delay = `${-(p.phase ?? 0).toFixed(2)}s`;
  const gull = GULL_KINDS.has(p.kind);
  return (
    <svg class={`ui-bird${p.flip ? ' ui-bird--flip' : ''}`} viewBox="0 -4 24 22" width={p.size} height={(p.size * 22) / 24} aria-hidden="true" style={{ '--bird-cycle': `${p.cycle ?? 6}s`, '--bird-delay': delay }}>
      <g class="ui-bird__flap">
        <g class="ui-bird__strip">
          {(gull ? GULL_FRAMES : WING_FRAMES).map((w, i) => (
            <g key={i} transform={`translate(${i * 24} 0)`}>
              {gull ? <GullFrame k={p.kind} pose={GULL_FRAMES[i]!} /> : <BirdFrame k={p.kind} wing={WING_FRAMES[i]!} far={FAR_FRAMES[i] ?? null} />}
            </g>
          ))}
        </g>
      </g>
      <g class="ui-bird__glide">
        {gull ? <GullFrame k={p.kind} pose={GULL_GLIDE} /> : <BirdFrame k={p.kind} wing={WING_GLIDE} far={null} />}
      </g>
    </svg>
  );
}

/** A loose V of birds with staggered flap phases (the flock's path and bank are the caller's CSS). */
export function Flock(p: { kind: BirdKind; n: number; size: number; seed: number }) {
  return (
    <>
      {Array.from({ length: p.n }, (_, i) => {
        const row = Math.ceil(i / 2);
        const side = i % 2 ? -1 : 1;
        const jitter = ((p.seed * (i + 3)) % 7) / 7;
        return (
          <span key={i} class="ui-flock__bird" style={{ left: `${(row * 0.9 + jitter * 0.3) * p.size * -1}px`, top: `${(row * side * 0.42 + jitter * 0.2) * p.size}px` }}>
            <Bird kind={p.kind} size={p.size * (1 - row * 0.06)} phase={(i * 0.13 + jitter * 0.3) % 0.45} cycle={5 + ((i + p.seed) % 4)} />
          </span>
        );
      })}
    </>
  );
}
