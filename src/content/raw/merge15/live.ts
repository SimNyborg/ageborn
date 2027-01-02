/**
 * Item 15's release switch on its own (MERGE15 push 58, BP-3): the switch-on is a one-line edit in this file, and
 * `src/content/index.ts` reads it from here. Splitting it off did not take the merge's tables out of the content
 * chunk: the bundler keeps `raw/merge15` for its top-level tables, and moving them needs more work (push 58's report).
 *
 * False until the switch-on commit (item 15 6.3a step 2), then true. While it is false the live game plays eight ages
 * and `contentFor({ merge15: true })` is item 15's measuring build. Once true, the live content is merged in
 * `src/content/index.ts`, and every merged build still applies the merge in `buildTables` (`raw` stays the unmerged
 * table set); `contentFor({ unmerged: true })` names the eight-age content.
 */
export const MERGE15_LIVE = false;
