/**
 * Colours of the capsule show (DESIGN A10, A11).
 *
 * Tier colours are never rarity colours, and rarity colours appear in UI only (A10 Rules), which
 * is exactly where this package draws them. Everything here is presentation; nothing feeds rules.
 */
import type { AgeId, PendingAgeId, CapsuleTier, Foil, Rarity } from '@/contracts';

/**
 * Capsule tier key colours (A10 table). Tier colours are fills, glows and gems, never text, and
 * none of them is a rarity colour: the Gold, Platinum and Aeon keys (and their drum ramps below)
 * are at least ΔE2000 12 from every rarity, team and button colour (`test/palette.test.ts`).
 */
export const TIER_COLORS: Readonly<Record<CapsuleTier, number>> = {
  clay: 0x9c6b4a,
  bronze: 0xc27c3a,
  silver: 0xc9d1dc,
  jade: 0x2fbf71,
  // The 2026-09-29 ladder: champagne Gold, ice Platinum, electric-indigo Aeon.
  gold: 0xefe0b0,
  platinum: 0xc4f2ea,
  aeon: 0x5d3dff,
};

/** A drum material ramp: highlight, key, mid-tone and shadow (A10 table). */
export interface TierRamp {
  highlight: number;
  key: number;
  mid: number;
  shadow: number;
}

/**
 * The drum body ramps. Gold, Platinum and Aeon use the reference ramps of DESIGN A10 exactly; the
 * four older tiers are shaded from their keys. Aeon's shadow is the midnight body of the time crystal.
 *
 * Gold reads as polished metal by its contrast, not by a saturated key: a champagne key and
 * specular highlight over a deep old-gold mid-tone (#BCA45A) and a dark bronze-olive shadow
 * (#6B5A2A). The key and mid-tone stay at least ΔE2000 12 from Legendary and every button gold, and
 * the mid-tone at least 12 from the UI parchment (the review round of 2026-09-29: the pale
 * #CDB887 / #8A7A5A ramp read as ivory or bone at phone size).
 */
export const TIER_RAMPS: Readonly<Record<CapsuleTier, TierRamp>> = {
  clay: { highlight: 0xc49272, key: 0x9c6b4a, mid: 0x86593c, shadow: 0x5a3a26 },
  bronze: { highlight: 0xe7a86a, key: 0xc27c3a, mid: 0xa4642a, shadow: 0x6a3f1a },
  silver: { highlight: 0xf4f7fb, key: 0xc9d1dc, mid: 0xa9b3c1, shadow: 0x6f7888 },
  jade: { highlight: 0x8ae8b4, key: 0x2fbf71, mid: 0x21985a, shadow: 0x13603a },
  gold: { highlight: 0xfff6dc, key: 0xefe0b0, mid: 0xbca45a, shadow: 0x6b5a2a },
  platinum: { highlight: 0xf2fffc, key: 0xc4f2ea, mid: 0xa6d4cd, shadow: 0x7e9e99 },
  aeon: { highlight: 0xb8aaff, key: 0x5d3dff, mid: 0x3a2a9e, shadow: 0x241c4a },
};

/**
 * What fills a drum's carved ring grooves: dark shade by default, verdigris for Bronze, lapis enamel
 * for Gold (A10 materials).
 */
export const GROOVE_COLORS: Readonly<Partial<Record<CapsuleTier, number>>> = {
  bronze: 0x4f8f7f,
  gold: 0x2b4c9b,
};

/**
 * The Legendary crest (A10): the Legendary star gem on a dark enamel shield with a white-gold rim.
 * The star has 10.2:1 on its shield (1.36:1 straight on the brass, so it is never drawn without
 * the shield), and the shield has 7.5:1 on the brass band.
 */
export const CREST = { star: 0xf5b82e, shield: 0x1d1405, rim: 0xf4ecd8 } as const;

/** The Aeon crystal's white-gold filigree and its starfield. */
export const AEON_FILIGREE = 0xf4ecd8;

/** A summit gem that has risen but not yet been struck: clear, colourless crystal (never the next tier's colour). */
export const SUMMIT_GEM_UNLIT = 0xdfe3ea;

/** Rarity colours, UI only (A10 Rules). */
export const RARITY_COLORS: Readonly<Record<Rarity, number>> = {
  common: 0xb8c0cc,
  rare: 0x22b8cf,
  // our own amethyst (queue item 55, T-U2), the same as `--ui-epic`
  epic: 0xb066d9,
  legendary: 0xf5b82e,
};

/** Foil sheen colours: the sweep band and the lasting tint of a foiled card. */
export const FOIL_COLORS: Readonly<Record<Exclude<Foil, 'none'>, number>> = {
  bronze: 0xe0a060,
  silver: 0xe8eef7,
  holo: 0xffffff,
};

/** Holo sweeps through these hues. */
export const HOLO_BANDS: readonly number[] = [0xff5f8f, 0xffc94d, 0x7dff9a, 0x4dd8ff, 0xb57bff];

/** Large-area and accent colours of each age (A11 age palettes), for walkout backdrops and glyphs. */
export const AGE_COLORS: Readonly<Record<AgeId | PendingAgeId, { sky: number; ground: number; accent: number; light: number }>> = {
  stone: { sky: 0x8c7b68, ground: 0x6e8b3d, accent: 0xc98a3d, light: 0xede3c8 },
  medieval: { sky: 0x6b7682, ground: 0x8e2a4a, accent: 0xd4a437, light: 0xe8dfc8 },
  gunpowder: { sky: 0x2e5e4e, ground: 0x4a3b2e, accent: 0xc9a227, light: 0xefe6cf },
  modern: { sky: 0x62664a, ground: 0x3a3f45, accent: 0xb0306a, light: 0xb8a67a },
  future: { sky: 0x23262e, ground: 0x3af0b4, accent: 0x29e3f5, light: 0xf03aa8 },
  // A17.12
  bronze: { sky: 0xcdbe9e, ground: 0x4f8f7f, accent: 0xb8863b, light: 0x6a5566 },
  industrial: { sky: 0x5b6168, ground: 0x2b2a2e, accent: 0xb06a3b, light: 0xdcd6c8 },
  cosmic: { sky: 0x1e1830, ground: 0x8e44c8, accent: 0x3fe0b0, light: 0xf2f0ff },
  // Samurai (item15-samurai-age.md 6.1): faded indigo-grey, aged cedar, gold leaf, plaster white
  shogun: { sky: 0x4a4e58, ground: 0x6e5644, accent: 0xc9a54a, light: 0xece7db },
};

/**
 * The capsule room: the game's dark slate (`--ui-bg`), lit warm from above by the spotlight, so the tier and rarity
 * colours carry the colour (queue item 55, T-U3: no violet stage).
 */
export const ROOM = {
  bgInner: 0x343c4a,
  bgOuter: 0x0a0c10,
  stone: 0x7d6e60,
  stoneDark: 0x4f453c,
  stoneLight: 0xa8998a,
  brass: 0xc9a227,
  brassDark: 0x7a5f18,
  brassLight: 0xf4dc8a,
  ink: 0x151a22,
  parchment: 0xf4ecd8,
  amber: 0xf5a524,
  dust: 0xb8a58c,
  newStamp: 0xff6a3d,
  ready: 0x4ade80,
} as const;

/**
 * A lit ring gem (A10): the face is the tier's own key colour, with a lighter and a darker cel facet
 * and a dark rim from the tier's shadow, so each ring reads in its own colour on every drum (no white
 * core or white stroke that would wash the light tiers out).
 */
export function ringGemColors(tier: CapsuleTier): { face: number; light: number; dark: number; rim: number } {
  const key = TIER_COLORS[tier];
  const r = TIER_RAMPS[tier];
  return { face: key, light: mixColor(key, r.highlight, 0.55), dark: mixColor(key, r.shadow, 0.6), rim: shade(r.shadow, -0.45) };
}

/** Colour as a CSS hex string, for DOM styles. */
export function cssHex(color: number): string {
  return `#${(color & 0xffffff).toString(16).padStart(6, '0')}`;
}

/** Linear blend of two RGB colours; `t` in [0, 1]. */
export function mixColor(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const ch = (shift: number): number => {
    const x = (a >> shift) & 0xff;
    const y = (b >> shift) & 0xff;
    return Math.round(x + (y - x) * k) & 0xff;
  };
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** Darkens (negative) or lightens (positive) a colour by `amount` in [-1, 1]. */
export function shade(color: number, amount: number): number {
  return amount >= 0 ? mixColor(color, 0xffffff, amount) : mixColor(color, 0x000000, -amount);
}
