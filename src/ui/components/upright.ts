/**
 * Item 60: Ageborn is played sideways. While a phone or tablet is held upright one cover asks to turn it: the loading
 * screen's own scene (index.html `#splash`, kept by `src/app/main.tsx` after boot), shown by this media query. The
 * same query pauses what runs under it (a battle against the AI, Home's island). A desktop window that is taller than
 * it is wide only gets the cover while it is narrow, as before.
 *
 * Keep this string equal to the `@media` rule of the upright state in index.html (CSS cannot import it).
 */
export const UPRIGHT_QUERY = '(orientation: portrait) and (max-width: 900px), (orientation: portrait) and (pointer: coarse)';

