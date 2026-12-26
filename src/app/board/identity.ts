/**
 * The device's leaderboard identity (queue item 41, design 5.7): the secret (the board code) and the row id the
 * server lists a player's rows by. Randomness comes from `crypto.getRandomValues` here in the app layer, never in
 * the pure layers.
 */

/** The spike's room-code alphabet: 31 letters and digits, no 0/O or 1/I/L. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 25;

/** A random byte source (the browser's `crypto.getRandomValues`; tests pass their own). */
export type RandomBytes = (n: number) => Uint8Array;

export const cryptoBytes: RandomBytes = (n) => {
  const b = new Uint8Array(n);
  globalThis.crypto.getRandomValues(b);
  return b;
};

/** 25 characters, about 124 bits; rejection sampling keeps every character equally likely. */
export function newSecret(bytes: RandomBytes = cryptoBytes): string {
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let out = '';
  while (out.length < CODE_LENGTH) {
    for (const x of bytes(32)) {
      if (x >= limit) continue;
      out += CODE_ALPHABET[x % CODE_ALPHABET.length];
      if (out.length === CODE_LENGTH) break;
    }
  }
  return out;
}

/** The board code as the player sees it: five groups of five. */
export function formatCode(secret: string): string {
  return secret.replace(/(.{5})(?=.)/g, '$1 ');
}

/**
 * A typed or pasted board code, or null. Spaces, dashes and case are forgiven, and the letters players confuse
 * (O for 0, I and L for 1) are not in the alphabet, so they make the code invalid rather than a wrong one.
 */
export function parseCode(input: string): string | null {
  const s = input.toUpperCase().replace(/[\s-]+/g, '');
  if (s.length !== CODE_LENGTH) return null;
  for (const ch of s) if (!CODE_ALPHABET.includes(ch)) return null;
  return s;
}

/** The row id of a public id on a board (`date:difficulty` or `yyyy-mm`): `sha256(publicId + ':' + board)`, 16 hex. */
export async function rowId(publicId: string, board: string): Promise<string> {
  const data = new TextEncoder().encode(`${publicId}:${board}`);
  const hash = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', data));
  return Array.from(hash.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}
