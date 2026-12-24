/**
 * Moderation by commit (item 41 design 4.6, 5.7): deployed like any change, no admin route and no admin secret.
 *
 * - `HIDDEN`: public ids hidden from every board (a cheater; a failed random check under the sliced fallback hides an
 *   account at run time as well).
 * - `RETIRED_PAIRS`: word pairs that can no longer be picked ("a:b" word ids); existing holders keep theirs until they
 *   change it, unless the call sign is also listed in `DELETE`.
 * - `DELETE`: call signs whose account is deleted at the next daily sweep (a parent wrote in without the code).
 */
export const HIDDEN: ReadonlySet<string> = new Set<string>([]);
export const RETIRED_PAIRS: ReadonlySet<string> = new Set<string>([]);
export const DELETE: readonly { a: string; b: string; n: number }[] = [];
