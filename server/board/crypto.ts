/**
 * Secrets, ids and tokens (item 41 design 4.6, 5.7). WebCrypto only (the Workers runtime and Node 22 both have it).
 */

/** The spike's room-code alphabet: 31 letters and digits, no 0/O or 1/I/L. */
export const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** 25 characters: about 124 bits. */
export const SECRET_LEN = 25;

const SECRET_RE = new RegExp(`^[${ALPHABET}]{${SECRET_LEN}}$`);

export function validSecret(s: unknown): s is string {
  return typeof s === 'string' && SECRET_RE.test(s);
}

function randomBytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

export function hex(b: Uint8Array | ArrayBuffer): string {
  return Array.from(b instanceof Uint8Array ? b : new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}

/** A random id of `bytes` bytes, hex. Public ids are 8 bytes (64 bits), attempt ids 16. */
export function randomId(bytes: number): string {
  return hex(randomBytes(bytes));
}

/** A uniform random integer in [0, n). */
export function randomBelow(n: number): number {
  const limit = 0x1_0000_0000 - (0x1_0000_0000 % n);
  for (;;) {
    const v = new Uint32Array(1);
    crypto.getRandomValues(v);
    if ((v[0] as number) < limit) return (v[0] as number) % n;
  }
}

/** A secret as the server stores it: SHA-256, hex. */
export async function sha256Hex(s: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}

/**
 * A row id (4.4): what a public board row carries instead of the public id, `sha256(publicId + ':' + board)` cut to
 * 16 hex digits. The owner's device knows its public id and can find its own row; nobody else can get the public id
 * (the key to "around you") from a row.
 */
export async function rowId(publicId: string, board: string): Promise<string> {
  return (await sha256Hex(`${publicId}:${board}`)).slice(0, 16);
}

function b64url(b: Uint8Array): string {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(s: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

/** What a run's token binds (4.6): the attempt, the account, the date, the difficulty, the nonce, the start, the version. */
export interface AttemptClaims {
  a: string;
  p: string;
  d: string;
  f: string;
  n: number;
  s: number;
  v: string;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function signToken(secret: string, c: AttemptClaims): Promise<string> {
  const body = new TextEncoder().encode(JSON.stringify(c));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(secret), body));
  return `${b64url(body)}.${b64url(sig)}`;
}

/** The token's claims if its signature is the server's, else null. Constant-time (WebCrypto's verify). */
export async function verifyToken(secret: string, token: unknown): Promise<AttemptClaims | null> {
  if (typeof token !== 'string' || token.length > 600) return null;
  const [p, s, extra] = token.split('.');
  if (p === undefined || s === undefined || extra !== undefined) return null;
  const body = unb64url(p);
  const sig = unb64url(s);
  if (!body || !sig) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret), sig, body);
  if (!ok) return null;
  try {
    const c = JSON.parse(new TextDecoder().decode(body)) as AttemptClaims;
    if (
      typeof c.a !== 'string' ||
      typeof c.p !== 'string' ||
      typeof c.d !== 'string' ||
      typeof c.f !== 'string' ||
      typeof c.n !== 'number' ||
      typeof c.s !== 'number' ||
      typeof c.v !== 'string'
    )
      return null;
    return c;
  } catch {
    return null;
  }
}
