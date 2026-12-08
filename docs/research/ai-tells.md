# Signs of AI-made games: a catalogue of tells

Research for owner queue item 55 (2026-12-08): "research 'signs of AI graphic design' and 'signs of AI game design', go
through the game, remove the signs, and avoid them in the future." Item 53 is the same complaint about the music: it
"sounds very bad and AI-like".

How to use this document:

- **Part 0** is the short version.
- **Part 1** is the case file: games that players or reviewers called out as AI-made, and what gave them away.
- **Parts 2-7** are the catalogue by area: causes that cut across areas (X), art (ART), UI and layout (UI), copy and
  naming (COPY), game design (GD), audio and music (AUD). Every tell has an ID so audits, briefs and reviews can cite it
  ("ART-6, COPY-5"). Each tell gives what it is, why players read it as AI, how to spot it (a concrete check), how to
  avoid it (a concrete rule), and its confidence and sources.
- **Part 8** is the shortest set of "avoid" rules for the standing guides: `CLAUDE.md`, `docs/ui-principles-short.md`,
  the art README, the copy guide, and the strict reviewer's rubric.
- **Part 9** lists the sources.
- The audit of Ageborn against this catalogue is `docs/design-history/item55-ai-tells-audit.md`.

**Labels.** *Measured*: a study, survey or count. *Consensus*: several independent sources agree. *Opinion*: one
practitioner or critic, or several who agree without data. *Inference*: our own reasoning from the sources; no source
says it about games. Confidence is high, medium or low.

**Research note.** Written 2026-12-08. This environment's network policy blocks direct page fetches from most hosts
(wikipedia.org, arxiv.org, dev.to, github.com and the game press), so every source was read through search-result
extracts, as `docs/research/ui-principles.md` did. Every claim names the source it comes from. Where extracts disagreed
(sample sizes, dates, percentages) the text says so. Sources are from 2024-2026 except where a standard or a classic
essay is older, which the text marks.

---

## 0. The short version

1. **Tells are signals, not proof.** Wikipedia's AI-cleanup editors, the most cited guide to AI writing, say every sign
   also appears in human work and only a combination means much. The same holds for images and music.
2. **Players hunt for tells and over-detect.** Human-made work gets accused: FragPunk's splash art with a missing finger,
   the indie RPG Shrine's Legacy, a Blender artist's dreamy animation. So the *look* matters whatever made an asset. We
   avoid the look, not only the tool.
3. **The stigma is measurable.** A Game Oracle analysis of 9,879 Steam games of 2025 found that games disclosing AI got
   about 53% fewer reviews after controls, and among games with at least 100 reviews a lower median positive share
   (84.6% against 88.3%) [P2]. 55% of game professionals
   in GDC's 2026 survey see generative AI as harmful to the industry. The Indie Game Awards took two awards back from
   Clair Obscur over AI placeholder textures.
4. **In games, the art tells players name most** are broken anatomy (fingers, faces), objects that could not work (a
   rifle with two misaligned barrels), and, above all, **one asset that looks unlike the rest of the game** (Anno 117's
   loading screen, Doomscroll's monsters).
5. **The UI tells share one cause: convergence on the average of the training data.** Anthropic says so of its own
   model. The visible result is measured on Show HN pages: three or six identical icon cards (20.1% of sites), glass
   panels (17.1%), purple buttons (10.7%), plus Inter or system fonts, emoji used as icons, and uppercase pill badges.
6. **Copy tells:** chatbot residue ("Sure, here's a revised version", found in The Alters), inflated significance ("stands
   as a testament"), "not X but Y" constructions, triplets, em dashes, and a recycled name pool (Elias Thorne, Elara).
7. **Game design is the least studied area.** What exists says AI-assisted ideas are fine one by one but converge as a
   group (Doshi and Hauser 2024, measured), and generated detail lacks intention. The tells players name: the genre
   default with nothing of its own, content that differs only by numbers, and games that are finished in minutes.
8. **Audio:** listeners cannot reliably tell AI music by ear (97% failed in Deezer's Ipsos survey), but the tells
   reviewers name are loops without development, no lead line or theme, generic production and flat text-to-speech
   prosody. Isaac's AI music was found through file metadata. The owner's "AI-like" reading of our stock General MIDI
   music is the same reaction to generic timbre, loops and loudness.
9. **Ageborn's position.** Ageborn is built by AI agents in a public repository, and nothing about that is hidden or
   should be. The goal of item 55 is taste and intention, not concealment: the tells are what unattended work looks
   like, so a game made with care should not have them.

---

## 1. Case file: games called out as AI-made, and what gave them away

| Game (when) | What was called out | What gave it away | Outcome | Sources |
|---|---|---|---|---|
| Call of Duty: Black Ops 6 (2024-25) | A "zombie Santa" loading screen and calling cards | Six fingers on a hand | Activision added an AI disclosure on Steam | Notebookcheck [G1a], VGC [G1b] |
| Call of Duty: Black Ops 7 (Nov 2025) | Calling cards | Six-fingered hands, faces drifting off-model, "too synthetic" backgrounds, a Studio Ghibli-like look | Refund requests; Activision said its process is "led by" its artists but would not say whether the cards were AI | PC Gamer [G1c], VGC [G1b], Engadget [G1d] |
| Anno 117: Pax Romana (Nov 2025) | A banquet loading screen | Deformed bodies, smeared faces, joints that do not match, stray lines, and a look unlike the rest of the game's art | Ubisoft: a placeholder that "slipped through our review process"; replaced | VGC [G2a], Kotaku [G2b], PC Gamer [G2c] |
| Clair Obscur: Expedition 33 (Apr-Dec 2025) | Newspaper-like textures | Spotted days after launch; patched as a "placeholder texture" | The Indie Game Awards rescinded Game of the Year and Debut Game | PC Gamer [G3a], Engadget [G3b] |
| The Alters (Jun 2025) | Background text, translations | In-game text containing "Sure, here's a revised version"; stiff translations in several languages | 11 bit studios apologised for not disclosing, removed the text | Push Square [G4a], PC Gamer [G4b], Engadget [G4c] |
| Arc Raiders (Oct 2025-2026) | Text-to-speech voice lines | Flat intonation, odd stress, a "robot edge" | Eurogamer gave 2/5 partly for it; Embark re-recorded many lines with actors ("a real professional actor is better than AI") | Inverse [G5a], PC Gamer [G5b], Kotaku [G5c] |
| Battlefield 6 (Dec 2025) | Stickers in a paid bundle | A rifle with two stacked barrels out of line, "nonsense" near the scope, a stubby trigger finger, a scope lens that is not round; a bat with extra bones, an eagle's warped talon | EA said it was investigating; players cited an earlier "no generative AI" promise | PC Gamer [G6a], Kotaku [G6b], GamesRadar [G6c] |
| Crimson Desert (Mar 2026) | Paintings and murals in the world | Smudged faces, wrong anatomy, repeated stereotyped faces | Pearl Abyss apologised, began an audit, promised replacements; "we should have clearly disclosed our use of AI" | PC Gamer [G7a], VGC [G7b] |
| FragPunk (Mar 2025) | Splash art and store assets | A missing finger on one character | Disputed: Dot Esports doubts the splash art was AI (the team has 3D models of every character). An example of a human error read as AI | Notebookcheck [G8a], Dot Esports [G8b] |
| Apex Legends trailer images | Promo stills | Belt buckles that melt, garbled patterns and textures, unnatural hands | No response at the time | Inverse [G9] |
| 1666: Amsterdam prologue (2025) | Assets in a released prologue | Players found AI-made assets | Apology, human-made replacements promised | Kotaku [G10] |
| Doomscroll (browser game made with ChatGPT) | The whole game | Monsters that "look like they belong to a different game than the player character" | PC Gamer: "a way of erasing the vulnerability of whatever it makes" | PC Gamer [G11] |
| Ghost Hunters remake (Oliver Twins, 2025) | AI-made visuals | Faces change between scenes, eyes contort and melt; finished in minutes with no reason to return | The developers accepted the flaws | Time Extension [G12] |
| The Binding of Isaac: Repentance+ (Nov 2026) | Music in a GTA-parody run | Players extracted the files and found embedded Suno metadata, one dated weeks before the update | Review-bombed to about 9% positive; the music was removed on 21 November | Kotaku [G13a], Dexerto [G13b], KeenGamer [G13c] |
| Steam capsules and Next Fest demos (2024-2026) | Store art and whole demos | Capsule art with "that tell-tale uncanny AI sheen"; screenshots that show a very different game from the capsule | Palworld's publishing lead said AI capsules were "an immediate turn off" | PC Gamer [P3a], GamesRadar [P3b], r/gamedev [P4] |

**What the cases have in common.**

1. **Anatomy and faces** (Black Ops 6 and 7, Anno 117, Crimson Desert, FragPunk, Ghost Hunters): hands are counted,
   faces compared between scenes.
2. **Objects that could not work** (Battlefield 6, Apex): players follow barrels, straps and buckles.
3. **One asset unlike its neighbours** (Anno 117, Doomscroll, capsules against the game): a mismatch in style or quality
   is noticed even by players who cannot name a technical flaw.
4. **Residue** (The Alters' chatbot text, Isaac's Suno metadata, Clair Obscur's "placeholder texture"): players datamine.
   Most cases were placeholders that "slipped through".
5. **Voice prosody** (Arc Raiders): flat stress is heard at once.
6. **Shallowness** (Ghost Hunters, Doomscroll): surface without depth.
7. **Disclosure.** Undisclosed use drew more anger than disclosed use in almost every case (The Alters, Crimson Desert,
   Isaac, Battlefield 6). Steam asks developers to disclose generative AI content on the store page [P9]; itch.io requires a
   disclosure for assets and tags pages "AI Generated" or "No AI" [P5a] [P5b].

**Context (measured).** About one in five Steam releases of 2025 disclosed generative AI (7,818 titles, 7% of the
library, per Totally Human's analysis of Steam's API) [P1a] [P1b], and later counts put October 2026 near half [P1c]. On
itch.io, 7.5% of listed projects carry the "AI Generated" tag, and new pages per day doubled over two months (August to
October) while downloads and purchases did not [P5c]. Originality.ai's detector flags 68% of English Steam descriptions of October 2026 as likely AI,
up from 40% a year earlier; the detector is probabilistic [P8a] [P8b].

**False positives (consensus).** Kotaku and Creative Bloq report dozens of developers on r/IndieDev and r/gamedev
accused of AI use they did not make, and "AI slop" used as an insult without evidence [P6a] [P6b]. Shrine's Legacy
asked players to stop leaving reviews that falsely accused it [P6c]. A Blender artist had to post viewport shots after
his work was called AI for its "dreamy visuals and subtle slow-motion" [P6d]. Pragmata's developers deliberately painted
"AI-like" errors by hand to borrow the uncanny feel, which shows how recognisable the look has become [G14].

---

## 2. Causes that cut across every area (X)

These explain why the specific tells in Parts 3-7 appear. Each is a check on its own.

### X-1. Convergence on the average

- **What:** the output is the most probable version of its kind: the median dashboard, the median fantasy name, the
  median battle theme. It is fluent and authorless.
- **Why players read it as AI:** they have seen the median many times. Anthropic's own article says its model drifts to
  "on distribution" output, which users call the "AI slop" aesthetic [S4]. UX Collective (2026): "AI design isn't ugly,
  it's fluent, and that's the problem" [S10]; Canatselis calls it "design with no author" [S9].
- **Check:** describe the thing in one sentence. Would the sentence fit ten other games unchanged?
- **Rule:** every asset, string and system must have a reason specific to Ageborn; if it would fit ten other games, redo
  it.
- **Confidence:** high. *Measured* for writing (Doshi and Hauser [D1]: AI-assisted stories were more similar to each
  other) and web UI (Krebs [S5]; Shin et al. [S6]); *consensus* for design generally.

### X-2. Uniform attention: no focal point, no hierarchy

- **What:** the same density of detail, contrast and emphasis everywhere. Everything is sharp, everything is a card,
  everything glows a little.
- **Why players read it as AI:** a human artist spends effort where it matters; a generator spreads it evenly. ACM
  Interactions (2025): generated content "loses intentional details", and much added detail has "no deeper reasoning
  behind it" [A5]. Guides to AI sprites flag art that is "overly busy or over-rendered, without a clear focal point" [A3].
- **Check:** blur or squint test. Does the eye land first on what matters (the face, the weapon, the team mark, the
  primary button)?
- **Rule:** spend detail and contrast at the focal points; leave rest areas quiet.
- **Confidence:** medium (*consensus* among practitioners; no measurement).

### X-3. Drift across a set

- **What:** each piece is fine, the set is not: outline weights, light direction, palette, perspective, stroke width,
  tone of voice or loudness vary from item to item.
- **Why players read it as AI:** each generation is independent, so sets drift. This is the trigger in Anno 117 and
  Doomscroll (Part 1). Icon vendors say the same of AI icon sets: "individual icons look fine; the set looks
  inconsistent" [A4b], with stroke widths that vary even after editing [A4a].
- **Check:** a contact sheet of the whole set side by side at game scale (troops, icons, portraits, strings of one
  feature read in sequence, cues played back to back).
- **Rule:** one written spec with numbers per set; nothing ships without being seen next to its neighbours.
- **Confidence:** high (*consensus* plus the case file).

### X-4. Locally plausible, globally wrong

- **What:** every small patch looks right, the whole does not add up: a hand with six fingers, a strap that ends in
  air, a staircase to nowhere, a rule that contradicts another screen.
- **Why players read it as AI:** the Northwestern taxonomy of AI image artifacts (Kamali et al. 2024; CHI 2025) names
  anatomical, functional, physics and sociocultural implausibilities next to stylistic ones [A1]. Players follow the
  object to see whether it could work (Battlefield 6).
- **Check:** for each object or rule, follow it end to end: how is it held, attached, built, used?
- **Rule:** model function, not appearance: things must be able to work.
- **Confidence:** high (*measured* taxonomy, case file).

### X-5. Residue

- **What:** traces of the process left in the product: chatbot text, placeholders, prompt-named files, generator
  metadata, raw keys, debug labels.
- **Why players read it as AI:** it is proof, not a hint (The Alters, Isaac, Clair Obscur, Anno 117).
- **Check:** a sweep of strings, files and metadata before every release.
- **Rule:** placeholders are tagged in data, and a test fails the build if one reaches a release.
- **Confidence:** high.

### X-6. Volume over intent

- **What:** many variants, few differences that matter: 10,000 unique bowls of oatmeal.
- **Why players read it as AI:** procedural generation's best-known idiom, Kate Compton's "10,000 bowls of oatmeal":
  mathematically unique is not perceptually unique, and players only see "a lot of oatmeal" [D4]. (Compton's essay dates
  from about 2016; its standing as the field's idiom is documented in a 2023 paper [D4b].)
- **Check:** describe each item in five words without numbers; duplicates in the descriptions are oatmeal.
- **Rule:** fewer items, each perceptually and tactically distinct.
- **Confidence:** high (*consensus* in procedural generation).

---

## 3. Art: sprites, 3D renders, icons, backdrops (ART)

### ART-1. Plastic sheen

- **What:** waxy, airbrushed, evenly smooth surfaces with soft glossy highlights; hide, cloth, wood and metal all read
  as the same smooth stuff in different colours.
- **Why:** the first "stylistic artifact" people name: "waxy skin" in the Northwestern study [A1]; capsule art with
  "that tell-tale uncanny AI sheen" [P3a]; the "uncanny, yellow, smoothed-over look" one outlet saw in The Velvet Sundown's promo images (the extract did not name
  the outlet) [M5].
- **Check:** at game scale and in greyscale, can you name each part's material from value and texture alone? Measure
  the flat share of the interior.
- **Rule:** every material has its own breakup and highlight shape (rough materials matte and broken, metal a small
  sharp highlight and edge wear); no global soft gloss.
- **Confidence:** high for illustration; medium for stylised 3D (*inference* by analogy).

### ART-2. Anatomy and count errors

- **What:** wrong finger counts, fused or melted joints, faces that change between frames or skins, eyes that drift,
  parts merging into each other.
- **Why:** the oldest and most cited tell; it drove Black Ops 6 and 7, Anno 117, Crimson Desert and Ghost Hunters, and a
  human mistake in FragPunk was read as AI (Part 1).
- **Check:** x3 crops of hands, feet, faces and grips at rest and in every clip; count fingers; compare a face across
  clips and skins.
- **Rule:** hands simple and countable by design and the same across the cast; grips visibly close; nothing fuses
  unless by design; faces stay on-model in every clip and skin.
- **Confidence:** high.

### ART-3. Objects that could not work

- **What:** a gun with two barrels out of line, a strap that stops, a scope that is not round, buckles that melt, a
  wheel without an axle, a door above the ground, a tower that could not stand.
- **Why:** Kamali et al.'s "functional implausibilities" [A1]; Battlefield 6's sticker [G6a]; Apex's buckles [G9];
  sprite guides note straps and wires that "stop abruptly or merge into other objects" [A3].
- **Check:** for each prop: how is it held, how does it attach, how was it built? Follow every strap, rope and chain to
  both ends.
- **Rule:** every strap has two attached ends, every weapon one plausible mechanism, every building a load path and
  reachable doors.
- **Confidence:** high.

### ART-4. Melted, blobby 3D and baked light

- **What:** forms without clear planes, asymmetric mush, lighting painted into the textures so it does not match the
  scene, assets that look right from one angle only.
- **Why:** 3D artist Liz Edwards (via Game Developer and Creative Bloq): AI models usually have baked-in lighting,
  textures projected from a 2D image, and blend into "featureless blobs" [A2a] [A2b]; All3DP's tests: "impressive from
  one angle and wrong from another" [A2c].
- **Check:** silhouette and primary planes readable at 32-62 px; the light direction on every asset matches the scene's
  key light.
- **Rule:** one key-light direction for every asset of a scene; clear primary, secondary and tertiary shapes; no
  smoothing that removes planes.
- **Confidence:** medium (*consensus* of practitioners; Edwards warns that photogrammetry shares these traits).

### ART-5. Uniform micro-detail

- **What:** the same density of small detail everywhere, ornament that means nothing, noise standing in for design.
- **Why:** see X-2 [A5] [A3].
- **Check:** blur test; mark the three places the eye should go first and check that detail and contrast concentrate
  there.
- **Rule:** a detail budget per item, spent on the focal points; every detail answers "what is it for?"
- **Confidence:** medium.

### ART-6. Style drift: one asset from a different game

- **What:** an item, family or screen whose outline, light, palette, detail level, perspective or rendering tier differs
  from its neighbours; icons with different stroke weights and corner radii; portraits in one style, units in another.
- **Why:** the single strongest game-specific trigger (Anno 117, Doomscroll, capsule against game) [G2a] [G11] [P3a];
  AI icon sets drift in stroke and optical size [A4a] [A4b].
- **Check:** contact sheets per set at game scale (troops of an age, turrets, bases, icons at 24 and 48 px in one row,
  portraits, backdrops of every age side by side).
- **Rule:** one numeric style spec per set (outline, light, palette, radius, stroke) and a contact-sheet check for
  every new or changed asset.
- **Confidence:** high.

### ART-7. Pseudo-text and fake symbols

- **What:** lettering that resembles letters, runes and emblems that mean nothing, gibberish on signs and banners.
- **Why:** garbled text is a classic image-model tell [A3] [A6].
- **Check:** every glyph in art is either real text set by the UI through i18n, or a symbol from a designed set.
- **Rule:** no text baked into art; symbols come from a designed library (team emblems, age marks).
- **Confidence:** high for image models.

### ART-8. Decorative glow and gradients

- **What:** everything glows; soft radial gradients behind objects; "aurora" backdrops; bloom and lens flare as
  decoration; teal-orange or purple-teal colour schemes.
- **Why:** practitioners list "the aurora borealis glow thing going on in the background" [S8b] and purple gradients
  [S4] among AI tells; glow is cheap emphasis without hierarchy (X-2).
- **Check:** count glowing elements per screen; each must belong to an event or a defined object (a power, a Legendary
  aura, a ready state).
- **Rule:** glow is a signal, rare and earned; designed shading is the default.
- **Confidence:** medium (*opinion* consensus).

### ART-9. Backdrops that do not add up

- **What:** contradictions of perspective, scale and architecture; repeated identical props; clutter or an impossibly
  clean emptiness.
- **Why:** Anno 117's complaints included disfigured faces and stray lines in the background [G2b]; models keep less
  spatial consistency across a wide canvas [A7]; Pragmata's developers found that odd shapes make players hunt for a
  meaning that is not there [G14].
- **Check:** one horizon, one light, consistent scale between layers; repeats and tiling seams at 1280 px; layers
  separate by value.
- **Rule:** designed layer composition (far is lighter and lower in contrast), no identical props repeated in one view,
  one light per scene.
- **Confidence:** medium.

### ART-10. A borrowed house style

- **What:** art that looks like a famous studio's style or like the generic "AI fantasy" look (painterly, dramatic rim
  light, teal-orange, bokeh), rather than the game's own.
- **Why:** Black Ops 7's Ghibli-like cards were read as AI on style alone; Engadget notes the style is no proof [G1d].
- **Check:** can the game's style be described in one sentence that fits no other game?
- **Rule:** our own style rules (A11) applied the same way everywhere; references are real materials and our own
  sketches, never "in the style of" a studio or artist.
- **Confidence:** medium.

### ART-11. Key art unlike the game

- **What:** logo, loading screen or store art in a different style or quality from the game itself.
- **Why:** PC Gamer: "an audacious disjuncture between capsule art and the game you actually get" [P3a].
- **Check:** put the loading screen and logo next to a battle screenshot.
- **Rule:** key art is built from in-game assets or made to the in-game style.
- **Confidence:** medium.

---

## 4. UI and layout (UI)

### UI-1. The indigo and violet default

- **What:** indigo or violet primary buttons, purple-blue gradients, purple on white.
- **Why:** *measured*: 10.7% of scored Show HN sites used purple call-to-action buttons [S5]. Anthropic names "purple
  gradients on white backgrounds" as the clichéd scheme to avoid [S4]. Tailwind's co-founder joked in August 2025 that
  his indigo-500 default "caused every AI-generated interface on Earth to turn indigo" (quoted with slightly different
  wording in secondary sources) [S7]. In games, PC Gamer noticed a week's 54 new idle games sharing "a roughly similar
  shade of blue" and "not pleasant UIs" [S12].
- **Check:** list the hue of every primary button and panel background; flag 240-290° (indigo, violet) and two-hue
  gradient buttons.
- **Rule:** colours come from the game's world and from roles (Ageborn: gold = go, green = spend or progress, slate =
  neutral, red = destructive); no violet unless it is an age's own colour; no gradient fills on functional buttons
  beyond a designed bevel.
- **Confidence:** high for the web; medium for games.

### UI-2. Glass and glow panels

- **What:** frosted translucent panels, background blur, glowing borders.
- **Why:** *measured*: glass panels on 17.1% of scored Show HN sites [S5]; listed by Krebs and the Fountain Institute
  [S8a].
- **Check:** search the CSS for `backdrop-filter`, translucent white or black panel fills, and coloured glow shadows.
- **Rule:** panels are opaque and made of a game material (wood, parchment, metal) or flat tokens; blur only for a modal
  scrim.
- **Confidence:** high for the web.

### UI-3. Emoji as icons, and icons on everything

- **What:** emoji used as icons, bullets or navigation; an icon on every block in a rotating rainbow; outline icons from
  one library next to filled emoji.
- **Why:** the Fountain Institute lists emoji as icons, bullets and navigation items as a sign of AI generation [S8a];
  Krebs scores "sidebars or navs with emoji icons" [S5].
- **Check:** search strings and markup for emoji code points; count icons per screen; confirm every icon comes from one
  drawn set.
- **Rule:** one drawn icon set in the game's style; icons only where they carry meaning (currency, class, action);
  emoji never as UI icons. (Player emotes are content, drawn as art.)
- **Confidence:** high.

### UI-4. Pill and badge overload

- **What:** uppercase pill badges above titles, NEW and HOT chips, status dots on everything, rainbow tags.
- **Why:** *measured*: a capsule badge above the title on 4.7% of scored sites [S5]; "status dots on nearly every
  element" [S8a].
- **Check:** count badges per screen; a badge that changes no decision is noise.
- **Rule:** badges only for states the player acts on (ready, new, locked); at most two on Home (Ageborn U15).
- **Confidence:** medium-high.

### UI-5. Gradient, neon and glowing text

- **What:** text filled with a gradient, neon colours, soft glow behind letters.
- **Why:** anti-slop lists and the Fountain Institute's "overuse of neon colors" [S8a].
- **Check:** search for `background-clip: text` and coloured `text-shadow` glows.
- **Rule:** solid text, with one designed outline or shadow treatment for display text.
- **Confidence:** medium (*opinion*).

### UI-6. Identical card grids

- **What:** rows of identical rounded cards with an icon on top; every panel the same radius, shadow and size,
  whatever its importance.
- **Why:** *measured*: three or six identical icon cards under the title on 20.1% of scored sites [S5]; anti-slop guides
  recommend varying radius and elevation by hierarchy [S9].
- **Check:** does the most important thing on the screen look the most important? Are all panels the same radius and
  shadow?
- **Rule:** hierarchy through size, material and position; one hero element per screen.
- **Confidence:** high for the web; medium for games.

### UI-7. Default fonts and timid type

- **What:** Inter, Roboto, Arial, Open Sans or the system stack; one weight; web-sized text; no display face.
- **Why:** Anthropic lists "Inter, Roboto, Arial, system fonts" as overused [S4]; Canatselis calls changing the font "the
  single highest-leverage move against slop" [S9]; OpenAI's game UI skill lists "default font stacks without intent"
  as an anti-pattern for game menus [S11].
- **Check:** the computed `font-family` on every screen; do titles, numbers and buttons have a face that fits the game?
- **Rule:** a chosen display face for titles, numbers and buttons plus a readable text face, under a free licence (OFL),
  served locally.
- **Confidence:** high.

### UI-8. All-caps micro labels

- **What:** small uppercase labels with wide letter-spacing above every section, uppercase kickers above headings.
- **Why:** Krebs scores "all-caps headings and section labels" and "an uppercase badge above the hero heading" [S5].
- **Check:** count uppercase labels per screen.
- **Rule:** sentence case for UI labels; capitals only for a few short display words by design.
- **Confidence:** medium.

### UI-9. App chrome instead of a game

- **What:** sidebars, dashboards, tables, admin-panel cards, default checkboxes, selects and scrollbars, forms that
  look like a browser.
- **Why:** OpenAI's game UI skill: menus should "feel native to the game world, not like a SaaS admin panel", and it
  lists "generic app dashboard layouts" and "flat placeholder styling with no theme" [S11]; an itch.io commenter said a
  game "looks more like a default template for web UI" [S13].
- **Check:** screenshot each screen with the game art hidden: does it read as a web app?
- **Rule:** menus belong to the world: framed panels, physical-looking controls, game components; no default form
  controls.
- **Confidence:** medium.

### UI-10. Even, symmetric sameness

- **What:** everything centred and evenly spaced; every block the same size; accent colours rotating per block with no
  logic.
- **Why:** the Fountain Institute: "every block gets an icon in a rotating palette of colors with no clear logic" [S8a];
  anti-slop catalogues list centred heroes and symmetric card grids [S9].
- **Check:** is every colour assigned by role? Is spacing grouped by meaning (proximity) or uniform?
- **Rule:** colour by meaning only; group by proximity; place the primary action where the thumb is.
- **Confidence:** medium.

### UI-11. Motion with no job, or none at all

- **What:** no animation, or every element fading and sliding the same way at the same speed, or decorative loops.
- **Why:** summaries of Anthropic's skill list "minimal animations" with Inter and purple gradients as the slop look
  [S4]; a uniform tween is the motion form of X-1.
- **Check:** does each animation have a job (feedback, continuity, attention, state, celebration)? Do event classes
  get different motion?
- **Rule:** the motion catalogue in `docs/ui-plan.md` Part 5; nothing moves without a job.
- **Confidence:** low-medium (*opinion*).

---

## 5. Copy and naming: card names, flavour text, UI strings, store text (COPY)

### COPY-1. Residue

- **What:** chatbot preambles and sign-offs ("Sure, here's", "Certainly", "I hope this helps"), "As an AI", lorem
  ipsum, TODO, unresolved placeholders, raw i18n keys.
- **Why:** it is proof: The Alters [G4a]; Originality.ai found "AI residue" such as "Certainly, here..." in Steam
  descriptions [P8a]; Wikipedia's guide lists text addressed to the user [C1].
- **Check:** search all strings for those phrases, `{`, `TODO`, `lorem` and key-shaped values.
- **Rule:** a string lint in the test suite fails on residue.
- **Confidence:** high.

### COPY-2. Inflated significance and marketing verbs

- **What:** "stands as a testament", "plays a vital role", "unleash", "elevate", "embark", "forge your legacy",
  "epic", "ultimate", "legendary" (outside rarity), "immerse yourself", "seamless", "realm", "tapestry", "delve".
- **Why:** Wikipedia's guide flags grandiose language ("stands as a testament", "plays a vital role", "underscores its
  importance") [C1] [C2]; Kobak et al. measured the excess of words such as "delves", "showcasing" and "underscores"
  after ChatGPT (Science Advances 2025) [C3]. Word lists are weak alone: Originality.ai found many popular list words
  are not distinctive [C4], and the guide says "this list is not a ban on certain words" [C2].
- **Check:** a banned-word search over strings and docs; read the line aloud: would a person say it?
- **Rule:** plain verbs (Play, Upgrade, Open); claim only what the thing does; no superlatives.
- **Confidence:** medium (*consensus* that it is a sign; weak alone).

### COPY-3. The model's sentence shapes

- **What:** "not just X, it's Y" (negative parallelism); triplets in every list ("fast, fierce, and fearless");
  "whether you're A or B"; a colon before a reveal.
- **Why:** both are named in Wikipedia's guide; write-ups describe the rule of three as harmless once and a tell when
  every list has three entries [C1] [C5].
- **Check:** search for "not just", "isn't just", "not only", "whether you"; count triplets per screen.
- **Rule:** one point per sentence; a list only when it is a real list.
- **Confidence:** medium.

### COPY-4. Em dashes and other typographic tics

- **What:** em dashes in UI strings and short copy; Title Case Everywhere; scattered bold; mixed quote styles.
- **Why:** Wikipedia's guide: LLMs use em dashes more often than non-professional human writing of the same genre, often
  where a person would use a comma or colon [C1]. OpenAI's CEO announced in November 2025 that ChatGPT would finally obey
  an instruction to avoid them, and press noted that some writers now avoid the dash to escape suspicion [C6]. Weak
  alone.
- **Check:** search strings for U+2014 (em dash) and U+2013 (en dash); check the case style of labels.
- **Rule:** no em dashes in UI strings (a full stop, comma or colon instead); sentence case for labels; one quote style.
- **Confidence:** low-medium alone; cheap to avoid.

### COPY-5. The recycled name pool

- **What:** Elias Thorne, Elara (Voss), Mara, Kael, Lyra, Marcus Chen, Elena Vasquez; stems such as Aether-, Shadow-,
  Void-, Ember-, Nexus-; clockmakers and lighthouse keepers; generic "adjective + noun" names ("Shadow Blade", "Storm
  Caller").
- **Why:** *measured*: in about 20,000 stories sampled from ChatGPT, Claude, Gemini and an Allen Institute model, the
  same eleven words, including Elias, Mara and Elara, recurred in 88% (reported by 404 Media, Vice and Gizmodo) [C7a]
  [C7b] [C7c]; an essay traced "Elara Voss" to no book before 2023 [C7d]; a blogger found Claude repeating "Elena
  Vasquez" and "Marcus Chen" [C7e]. The cause is not settled.
- **Check:** compare every name against the pool above; flag adjective-noun names that ten games could share.
- **Rule:** names come from a method: tied to the age, the job, the material, a place, a pun or an idiom; specific nouns
  over generic power words.
- **Confidence:** medium-high.

### COPY-6. Flavour text that says nothing

- **What:** generic imagery ("ancient power", "the fury of the storm"), a line that repeats the card name, no concrete
  detail, no joke, no voice.
- **Why:** reviewers of AI lyrics name "a lack of metaphor and simile ... no clear theme" and ideas that repeat instead of
  building [M2]; flavour text earns its place by telling the world's history to players who read it [C8]; Firmament's
  players called its lore weak and under-realised (the AI use reported there was in narration audio; whether the text
  was AI-written is not established) [C9].
- **Check:** delete the line: does the card lose anything? Does it hold one concrete, specific detail?
- **Rule:** every flavour line carries a specific detail, a voice or a joke, or it is cut.
- **Confidence:** medium (*opinion* consensus).

### COPY-7. Chirpy, hedging or over-polite microcopy

- **What:** an exclamation mark on every screen, "Oops!", "Awesome!", "Let's get started!", emoji on every success,
  "Please" before each instruction, praise for trivial actions.
- **Why:** Apollo's UX writing guide: "every screen ends in an exclamation point; every success state has an emoji;
  every empty state has a joke. Users stop reading any of it" [C10a]; "friendly tone is not the same as credible tone"
  [C10b]; friendly AI copy "ships filler, not help" [C10c]; one writing guide lists "Please" before every instruction as
  "AI-flavored" [C10d].
- **Check:** count "!" per screen; search for "Oops", "Awesome", "Great job", "Let's".
- **Rule:** direct copy; exclamation marks only at real peaks (victory, a Legendary); buttons are verbs.
- **Confidence:** medium (*opinion*).

### COPY-8. Tone and term drift

- **What:** one thing with several names across screens; a register that jumps between epic and chatty; explanations
  longer than the thing they explain.
- **Why:** the copy form of X-3 (*inference*).
- **Check:** a glossary: one term per concept; read all strings of one feature in order.
- **Rule:** a glossary in the copy guide, and one voice.
- **Confidence:** low-medium (*inference*).

### COPY-9. Machine translation

- **What:** stiff, literal translations in the wrong register.
- **Why:** players of The Alters caught poor Portuguese, Russian, German and Korean subtitles at once [G4b].
- **Check:** a native speaker reads every string in context.
- **Rule:** no unreviewed machine translation; the Danish pass is read by a native speaker in the game.
- **Confidence:** high.

---

## 6. Game design: systems, economy, content, difficulty, onboarding, story (GD)

This is the least researched area: there is no study of mechanics generated by LLMs against a human baseline (a search
found none). The tells below come from ideation studies, critics and the case file, and several are our inference;
each says which.

### GD-1. The genre average

- **What:** every system is the genre's default (here: Clash Royale's), and there is nothing a player could name as
  this game's own. "X, but with Y."
- **Why:** *measured* for ideation: AI-assisted stories were rated better one by one but were more similar to each other
  [D1]; ChatGPT gave different users less distinct ideas than a non-AI tool [D2]; in an Aalto thesis, game design
  students rated GPT-4o's game ideas above other models' in novelty and value, yet those ideas were less diverse [D3]. Necrosoft's
  Brandon Sheffield expects AI to make games "more generic in style and design" (*opinion*) [D5]. Clash Royale clones
  failed when they gave no reason to switch [D9].
- **Check:** write the hook in one sentence without naming another game; list what no other game in the genre does.
- **Rule:** a short list of signature mechanics that only Ageborn has; protect them and cut defaults that do not serve
  them.
- **Confidence:** medium.

### GD-2. Systems bloat

- **What:** many systems, modes and screens, each thin; features that exist because the genre has them; systems that
  do not feed each other.
- **Why:** a vague brief gets "filled with the most generic material the model can produce" [D6]; a long checklist of
  genre features is what an average looks like (*inference*).
- **Check:** for each system: what decision does it give the player, how often, and which other system does it feed?
- **Rule:** fewer, deeper systems; every system creates decisions and connects to another.
- **Confidence:** low-medium (*inference* and *opinion*).

### GD-3. Currency and resource sprawl

- **What:** many currencies and tokens with unclear relations; a new token per mode or event.
- **Why:** many players "don't even notice a currency exists" until it blocks them, and early players can be
  "overwhelmed by too many icons and numbers"; currency sprawl is called a side effect of "me-too game design" [D7a]
  [D7b]; developers advise two or three currencies with clear purposes [D7c] (*opinion* consensus).
- **Check:** count currencies; list every source and sink; can a new player say what each is for in one sentence?
- **Rule:** two or three currencies with distinct jobs; new modes reuse them.
- **Confidence:** medium.

### GD-4. Stat soup

- **What:** upgrades that add small percentages; many abstract stats; numbers that never change how a unit plays.
- **Why:** Larian chose big item effects "because small stat changes are not cool" [D8a]; Josh Bycer warns against
  mixing major and trivial upgrades [D8b]; explicit effects ("reload 20% faster") read better than abstract stats.
- **Check:** list every upgrade: does it change behaviour or add x%? Can the player see it in battle?
- **Rule:** upgrades change what happens (a new effect, a visible breakpoint), in fewer and bigger steps.
- **Confidence:** medium.

### GD-5. Look-alike content

- **What:** many cards, units or skins that are unique in their numbers but not in role, silhouette or sound.
- **Why:** X-6 (the oatmeal problem) [D4]; the owner said the same in item 51 ("all the units must be more unique").
- **Check:** describe each card's role in five words without numbers; sort by description; check silhouettes and sounds
  side by side.
- **Rule:** every item distinct in role and perception; cut or merge the rest.
- **Confidence:** high.

### GD-6. Meaningless choices

- **What:** options that never change the outcome, or with an obvious best pick; cosmetic toggles dressed as strategy.
- **Why:** generated detail "with no deeper reasoning behind it" [A5] (*inference* for game design).
- **Check:** for each choice, find a situation where each option is best; the headless sim can show dominant picks.
- **Rule:** every choice has a counter-case; remove dominant options.
- **Confidence:** low-medium.

### GD-7. Flat difficulty and opponents without character

- **What:** no authored curve; AI opponents that all act alike; spikes made of numbers rather than new problems.
- **Why:** *inference* (no source ties it to AI-made games); it is the difficulty form of X-1 and X-6.
- **Check:** plot win rates across the progression with the sim; does each new opponent pose a new problem?
- **Rule:** an authored curve in which each step teaches something; opponents with readable personalities.
- **Confidence:** low.

### GD-8. Onboarding that tells instead of shows

- **What:** text walls, generic encouragement, every system introduced at once, tooltips that repeat the button label.
- **Why:** *inference* from COPY-7 and our own UI research (`docs/research/ui-principles.md`, progressive disclosure).
- **Check:** words per tutorial step; systems introduced in the first ten minutes.
- **Rule:** teach by doing, one thing at a time, in few words.
- **Confidence:** low-medium.

### GD-9. Generic premise, lore and dialogue

- **What:** "an ancient evil awakens", a chosen hero, epic stakes; names from the LLM pool; lines that could appear in
  any game.
- **Why:** critics found AI NPC dialogue "stiff, robotic, and hollow" (CES 2025 demos) and that "nothing shatters
  immersion quicker than crappy chatbot dialogue" [C11a] [C11b] [C11c]; COPY-5.
- **Check:** does each line refer to something specific to this game?
- **Rule:** specific, small and funny where possible, tied to our ages and mechanics.
- **Confidence:** medium.

### GD-10. Surface without depth

- **What:** lots of wrapping, a thin core; the game is "finished" in minutes; the 30th match plays like the first.
- **Why:** Ghost Hunters can be "finished in a matter of minutes" with "no incentive to return" [G12]; Al Sweigart's
  vibe-coded games experiment: "none of them are close to commercial quality" [D10b]; Boing Boing on AI-made indie
  ideas: "the games were not good" [D10a].
- **Check:** compare match 1 and match 30: what has the player learned, what can they now do that they could not?
- **Rule:** depth in the core loop before more wrapping.
- **Confidence:** medium.

### GD-11. Process residue in design

- **What:** placeholders shipped, half-wired features, empty screens listed in menus, content left unbalanced.
- **Why:** almost every case in Part 1 was a placeholder that "slipped through".
- **Check:** a release sweep for placeholder tiers, fallback art, dummy data and dead buttons.
- **Rule:** placeholders tagged in data; a test fails a release that contains one.
- **Confidence:** high.

---

## 7. Audio and music (AUD)

**Context.** Listening alone is unreliable: in Deezer's Ipsos survey, 97% of respondents could not tell fully
AI-generated tracks from human ones [M4b]; Deezer reported 44% of daily uploads as AI-generated in April 2026 [M4a]. The
AP's guide warns that old identifiers "such as vocals having a distinctive reverb" no longer hold [M1]. The tells below
are what critics and reviewers name, not forensics.

### AUD-1. Stock General MIDI timbre

- **What:** General MIDI soundfont instruments (thin strings, toy brass, static piano), fixed velocities, quantised
  timing.
- **Why:** the owner's own reading (item 53). GM fixes which instrument plays, but timbre and fidelity depend on the
  synthesizer [M6]; stock music already has a reputation as "generic, forgettable, cheesy" [M3]. That listeners hear
  stock timbre as "AI-like" is our *inference* from the owner's reaction.
- **Check:** listen for identical attacks on repeated notes; read the MIDI velocities and the timing spread.
- **Rule:** recorded instrument samples or curated generated stems instead of GM; a performance with velocity, timing and
  articulation variation.
- **Confidence:** medium.

### AUD-2. Loops without development

- **What:** four-bar loops stacked; no bridge, no key change, no dynamic shape; the same at minute two as at second ten.
- **Why:** an industry reviewer of AI tracks: "five separate four bar loops that all fit together ... no interesting lead
  lines" [M3]; Engadget: AI tracks "typically lack any dynamic shifts, key changes, interesting bridges" [M2].
- **Check:** map each cue's sections; count distinct sections and dynamic changes.
- **Rule:** contrasting sections, a lead line, a dynamic arc; in battle, layers that follow the game state.
- **Confidence:** medium.

### AUD-3. No theme you could hum

- **What:** pads and arpeggios without a melody.
- **Why:** "no interesting lead lines" [M3]; no "memorable bridges" [M2].
- **Check:** can a listener hum the main theme after one play?
- **Rule:** a main-theme motif, reused across the ages, the stingers and the capsule music.
- **Confidence:** medium.

### AUD-4. Mush

- **What:** dense mid-range, everything playing at once, smeared transients; metallic hiss in the highs.
- **Why:** generic production is named in reviews [M3]; the claims about spectral artifacts specific to Suno and Udio
  come from a promotional post without sources, so treat them as unverified [M2].
- **Check:** a spectrogram and crest factor; does the music mask the effects' range?
- **Rule:** arrange for space; equalise the music under the effects.
- **Confidence:** low-medium.

### AUD-5. Loudness

- **What:** music as loud as the effects or louder; squashed dynamics; every cue at the same level.
- **Why:** the owner's complaint (item 53). Platform targets for the whole mix: -24 LKFS (±2) for home consoles in
  Sony's ASWG-R001 as a 2026 summary reports it, -23 LUFS in a 2013 GANG recommendation, and -16 LUFS for mobile and
  handheld in the IESD mix reference levels [M7a] [M7b] (older standards, still the reference). Music sits below the effects inside that mix (our item 53 plan: about -21
  LUFS for music cues).
- **Check:** integrated LUFS and true peak per cue, and in a recorded battle mix; the music-to-effects balance.
- **Rule:** levels by role: music under effects and voice; keep dynamic range.
- **Confidence:** medium (standards; the music level is our plan).

### AUD-6. Text-to-speech prosody

- **What:** flat intonation, stress on the wrong word, a "robot edge", identical delivery of repeated lines.
- **Why:** Arc Raiders [G5a] [G5b] [G5c].
- **Check:** stress on the right word, breath, a change of emotion; A/B against a human read.
- **Rule:** few voiced lines; wordless vocal sounds where possible; designed voices curated by ear; re-do any line that
  is flat.
- **Confidence:** high.

### AUD-7. Repetition without variation

- **What:** the same sample on every hit or tap; no pitch or volume variation; one sound for many different events.
- **Why:** standard game-audio practice is several variants per frequent sound, small random pitch shifts and
  shuffle-style selection, because exact repeats fatigue the ear [M8a] [M8b] (*consensus*); that exact repetition reads
  as machine-made is our *inference*.
- **Check:** trigger an event ten times: are there at least three variants or a pitch spread?
- **Rule:** three or more variants for frequent sounds, a small pitch range, distinct sounds per event class.
- **Confidence:** medium.

### AUD-8. Residue in files

- **What:** generator metadata, prompt-like file names.
- **Why:** Isaac's music was found through embedded Suno metadata [G13b].
- **Check:** read the metadata tags of shipped audio and images.
- **Rule:** honest disclosure first; tidy metadata as hygiene, never to hide a tool's use.
- **Confidence:** high.

---

## 8. The avoid rules for the standing guides

The shortest set that covers the catalogue. Each rule names the tells it covers.

**For `CLAUDE.md` (every track):**

1. **Specific, not average.** Every asset, name, string, sound and system must have a reason that belongs to Ageborn. If
   it would fit ten other games unchanged, redo it. (X-1, GD-1, COPY-5)
2. **Seen in its set before it ships.** Nothing ships until it has been checked at game scale next to its neighbours:
   contact sheets for art, a row for icons, strings of a feature read in order, cues played back to back. (X-3, ART-6)
3. **No residue.** Placeholders are tagged in data and a test blocks them from a release; a string lint fails on chatbot
   residue, raw keys and unresolved placeholders. Disclosure stays honest. (X-5, COPY-1, GD-11, AUD-8)

**For the art README and `docs/art-style.md`:**

4. **One measured look.** Outline, light direction, palette and detail density follow the numbers in the style spec for
   every item and every tier. (ART-6, ART-10, ART-11)
5. **Detail with a purpose; materials that read.** Detail concentrates at focal points, rest areas stay quiet, and every
   material reads in greyscale at game scale. (ART-1, ART-5, X-2)
6. **Things must work.** Hands countable, grips closed, faces on-model in every clip, straps attached at both ends,
   buildings buildable, no baked text or invented glyphs. Glow and gradients are signals, not decoration. (ART-2, ART-3,
   ART-7, ART-8, ART-9)

**For `docs/ui-principles-short.md`:**

7. **No web defaults.** No Inter, Roboto or system stack as the display face, no indigo or violet buttons, no glass
   panels, no emoji as icons, no gradient text, no uppercase pill kickers, no default form controls. (UI-1 to UI-9)
8. **Hierarchy, not grids.** The important thing looks important; colour only by meaning; every animation has a job.
   (UI-6, UI-10, UI-11)

**For the copy guide:**

9. **Plain and specific.** Buttons are verbs; sentence case; no em dashes; an exclamation mark only at a real peak; none
   of "unleash, elevate, embark, epic, ultimate, forge your, testament, realm"; no "not just X, it's Y"; a triplet only
   when there are three things. One term per concept. (COPY-2, -3, -4, -7, -8)
10. **Names and flavour by method.** Names tie to the age, job, material or a joke and are checked against the LLM name
    pool; a flavour line holds one concrete detail or is cut; translations are read by a native speaker. (COPY-5, -6,
    -9, GD-9)

**For design reviews:**

11. **Distinct or cut; upgrades change play.** Every card, mode, currency and upgrade must be distinct in role and
    perception; upgrades add behaviours and visible breakpoints, not percentages; protect the mechanics only Ageborn
    has. (GD-1 to GD-6, GD-10)

**For audio:**

12. **Music with a theme, under the effects.** A melody players can hum, sections that develop, real instrument timbres,
    music mixed under effects and voice, variants for frequent sounds, few voiced lines curated by ear. (AUD-1 to AUD-7)

**For the strict reviewer's rubric:** an "AI tells" pass that asks the twelve rules as yes/no questions per item, and
cites the tell IDs of every "no".

---

## 9. Sources

All read through search-result extracts on 2026-12-08 (see the research note). Grouped by the IDs used above.

**General, UI and layout**
- [S4] Anthropic, "Improving frontend design through Skills" (2025-11-12): https://claude.com/blog/improving-frontend-design-through-skills (also https://claude.com/resources/articles/improving-frontend-design-through-skills)
- [S5] Adrian Krebs, "Scoring Show HN submissions for AI design patterns" (2026): https://adriankrebs.ch/blog/design-slop/ ; GIGAZINE's report (2026-04-23): https://www.gigazine.net/gsc_news/en/20260423-design-slop . The extracts give different sample sizes (500, about 1,400 and 1,590 pages); the percentages quoted are GIGAZINE's.
- [S6] Shin et al., "Interrogating Design Homogenization in Web Vibe Coding", arXiv 2603.13036 (2026-03-13): https://arxiv.org/abs/2603.13036
- [S7] Adam Wathan's indigo apology (X, 2025-08-07), as quoted by AIBase: https://news.aibase.com/news/20365 ; and DEV Community: https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p
- [S8a] The Fountain Institute, "7 Signs a UI Has Been Vibe Coded (And How to Avoid Them)": https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui
- [S8b] Jeff Humble, "7 Tells that a UI is AI-Generated": https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated
- [S9] Kosta Canatselis, "Spot the slop: a UI designer's guide to fixing AI defaults" (2026-07-23): https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- [S10] UX Collective, "AI design isn't ugly, it's fluent, and that's the problem" (2026-06-08): https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c
- [S11] OpenAI plugins, game-studio "game-ui-frontend" skill (registry mirror): https://tessl.io/registry/skills/github/openai/plugins/game-ui-frontend
- [S12] PC Gamer, "Steam Week in Review: 54 idle games released on Steam last week, and many look eerily similar": https://pcgamer.com/gaming-industry/steam-week-in-review-54-idle-games-released-on-steam-last-week-and-many-look-eerily-similar
- [S13] itch.io forum comment on a game that "looks more like a default template for web UI" (from search extracts; the thread was not identified, so treat as anecdote)

**Art**
- [A1] Kamali, Nakamura, Chatzimparmpas, Hullman, Groh, "How to Distinguish AI-Generated Images from Authentic Photographs", arXiv 2406.08651 (2024): https://arxiv.org/abs/2406.08651 ; CHI 2025 version: https://www.hullmanlab.northwestern.edu/assets/papers/2025-photorealism.pdf ; Kellogg Insight: https://insight.kellogg.northwestern.edu/article/are-we-any-good-at-spotting-ai-fakes
- [A2a] Game Developer, "How devs can spot AI-generated 3D models" (Liz Edwards): https://gamedeveloper.com/art/how-devs-can-spot-ai-generated-3d-models
- [A2b] Creative Bloq, "This is how to spot AI-generated 3D models": https://creativebloq.com/ai/this-is-how-to-spot-ai-generated-3d-models
- [A2c] All3DP, AI 3D model generators tested: https://all3dp.com/2/ai-generated-3d-model-best-tools/
- [A3] "The grid never lies: how to spot AI in pixel art and digital sprites" (a low-authority aggregator; used only for tells that other sources share): https://discover.oreateai.com/discover/the-grid-never-lies-how-to-spot-ai-in-pixel-art-and-digital-sprites
- [A4a] Icons8, SVG icon AI generators test: https://blog.icons8.com/articles/svg-icon-ai-generators-test
- [A4b] Recraft, "How to create custom icons" (a vendor): https://www.recraft.ai/blog/how-to-create-custom-icons
- [A5] ACM Interactions, "The Inhuman Element: Lessons on Play and Creativity from the Rise of Generative AI" (March-April 2025): https://interactions.acm.org/archive/view/march-april-2025/the-inhuman-element-lessons-on-play-and-creativity-from-the-rise-of-generative-ai
- [A6] Lovart, "How to detect AI-generated design": https://www.lovart.ai/ja/blog/how-to-detect-ai-generated-content-design
- [A7] Pencil help centre, common errors in image generation: https://intercom.help/trypencil/en/articles/11359154-what-common-errors-should-i-look-out-for-in-image-generation

**Copy**
- [C1] Wikipedia, "Signs of AI writing" (WikiProject AI Cleanup; an advice page, not policy): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing , read through FlowingData: https://flowingdata.com/2025/10/20/signs-of-ai-writing-on-wikipedia/ and Beutler Ink: https://www.beutlerink.com/blog/how-to-spot-ai-writing
- [C2] TechCrunch, "The best guide to spotting AI writing comes from Wikipedia" (2025-11-20): https://techcrunch.com/2025/11/20/the-best-guide-to-spotting-ai-writing-comes-from-wikipedia/ ; Lit Hub: https://lithub.com/heres-a-handy-guide-to-help-you-spot-ai-writing/
- [C3] Kobak et al., "Delving into LLM-assisted writing in biomedical publications through excess vocabulary", Science Advances 11(27), 2025, doi 10.1126/sciadv.adt3813; arXiv: https://arxiv.org/abs/2406.07016
- [C4] Originality.ai, most common ChatGPT words and phrases: https://originality.ai/pt/blog/can-humans-detect-chatgpt
- [C5] Beutler Ink (as C1)
- [C6] TechCrunch, "OpenAI says it's fixed ChatGPT's em dash problem" (2025-11-14): https://www.techcrunch.com/2025/11/14/openai-says-its-fixed-chatgpts-em-dash-problem/ ; Gizmodo: https://gizmodo.com/chatgpt-achieves-a-new-level-of-intelligence-not-using-the-em-dash-2000686253
- [C7a] 404 Media, Elias Thorne: https://404media.co/elias-thorne-chatbots-llms-chatgpt-lighthouse-keeper-story/
- [C7b] Vice, "The strange case of Elias Thorne": https://www.vice.com/en/article/the-strange-case-of-elias-thorne-the-imaginary-man-ai-chatbots-are-obsessed-with/
- [C7c] Gizmodo: https://gizmodo.com/why-do-chatbots-keep-telling-stories-about-someone-named-elias-thorne-2000770629
- [C7d] "Dr. Elara Voss: LLMs' own Jungian archetypal memory?" (essay on a Harvard-hosted feed): https://tagteam.harvard.edu/hub_feeds/2029/feed_items/15265164/content
- [C7e] Name diversity in LLMs (blog): https://www.seehuhn.de/blog/ai-names/ ; Hugging Face experiment: https://huggingface.co/blog/ChuckMcSneed/name-diversity-in-llms-experiment
- [C8] PC Gamer, "The art of flavour text": https://pcgamer.com/the-art-of-flavour-text
- [C9] Techdirt on Firmament's lore: https://www.techdirt.com/tag/firmament/
- [C10a] Apollo GraphQL, UX writing style guide: https://www.apollographql.com/docs/ux-writing-style-guide
- [C10b] Tanya Donska, "Say the thing: clarity over politeness in UX": https://dev.to/tanya-donska/say-the-thing-clarity-over-politeness-in-ux-1g8
- [C10c] Adam Marsden, "Stop shipping friendly AI copy": https://dev.to/adam/stop-shipping-friendly-ai-copy-590e
- [C10d] nqui writing guideline: https://cdn.jsdelivr.net/npm/@nqlib/nqui@0.6.3/docs/nqui-skills/WRITING.md
- [C11a] Engadget, "NVIDIA's AI NPCs are a nightmare": https://www.engadget.com/gaming/pc/nvidias-ai-npcs-are-a-nightmare-140313701.html
- [C11b] Laptop Mag on Nvidia's AI NPCs: https://www.laptopmag.com/laptops/gaming-laptops-pcs/nvidia-ai-npc-gaming-chatbot-
- [C11c] PC Gamer on Seeds: https://www.pcgamer.com/games/sim/mmo-life-sim-seeds-ai-powered-avatars-prove-once-again-that-nothing-shatters-immersion-quicker-than-crappy-chatbot-dialogue/

**Game design**
- [D1] Doshi and Hauser, "Generative AI enhances individual creativity but reduces the collective diversity of novel content", Science Advances 10(28), 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC11244532 ; NPR: https://www.npr.org/2024/07/12/nx-s1-5033988/research-ai-chatbots-creativity-writing
- [D2] "Homogenization effects of large language models on human creative ideation" (ACM Creativity and Cognition 2024): https://mkremins.github.io/publications/Homogenization_C&C2024.pdf ; arXiv 2402.01536: https://arxiv.org/abs/2402.01536
- [D3] Aalto University thesis on LLM-generated game ideas (2025): https://aaltodoc.aalto.fi/items/3ff60fea-ec10-48e3-aa1b-790925befb70
- [D4] Kate Compton's "10,000 bowls of oatmeal" (2016), via Game Developer, "Practical procedural generation for everyone": https://gamedeveloper.com/design/practical-procedural-generation-for-everyone- ; FlowingData's pointer to her generator essay: https://flowingdata.com/2016/08/04/building-a-generator-for-stuff/
- [D4b] "Why Oatmeal is Cheap: Kolmogorov Complexity and Procedural Generation", arXiv 2305.02131 (2023): https://arxiv.org/abs/2305.02131
- [D5] "AI Will Change Games, but Not in the Way CEOs Think" (Brandon Sheffield and others): https://www.aol.com/articles/ai-change-games-not-way-153000582.html
- [D6] Hacker Noon, "Making Playable Things (Part 1): The Problem With AI-Generated Games Isn't the AI": https://hackernoon.com/making-playable-things-part-1-the-problem-with-ai-generated-games-isnt-the-ai
- [D7a] Pocketgamer.biz Mobile Mavens, "Is the rise of engagement-focused in-game currencies confusing players?": https://www.pocketgamer.biz/mobile-mavens/59105/is-the-rise-of-engagement-focused-in-game-currencies-confusing-player/
- [D7b] Pocketgamer.biz, Edd Coates, "Currency confusion reduces player trust": https://www.pocketgamer.biz/comment-and-opinion/78654/currency-confusion-reduces-player-trust-f2p-edd-coates/
- [D7c] DEV Community, in-game economy design for mobile RPGs: https://dev.to/raiden_studio/how-to-design-a-robust-in-game-economy-for-mobile-rpgs-or-strategy-games-2925
- [D8a] Game Developer, "Baldur's Gate 3's item balancing went big because small stat changes are not cool": https://gamedeveloper.com/design/baldur-s-gate-3-s-item-balancing-went-big-because-small-stat-changes-are-not-cool-
- [D8b] Josh Bycer, "How to power up players with upgrades": https://gamedeveloper.com/design/how-to-power-up-players-with-upgrades
- [D9] Pocketgamer.biz, "Why does Clash Royale have no worthy competition?": https://www.pocketgamer.biz/why-does-clash-royale-have-no-worthy-competition ; Game Developer, "Fast following Clash Royale: the case of Star Wars Force Arena": https://www.gamedeveloper.com/design/fast-following-clash-royale-the-case-of-star-wars-force-arena
- [D10a] Boing Boing, "'Terrible games' made with AI" (2026-10-12): https://boingboing.net/2026/10/12/terrible-games-made-with-ai.html
- [D10b] Al Sweigart, "Vibe Coded Games Experiments" (2026-07-16): https://inventwithpython.com/blog/vibe-arcade.html

**Audio**
- [M1] AP, "One Tech Tip: can you tell if that song is AI-generated?" (2025-07-31), via NBC: https://www.nbcnewyork.com/news/national-international/ai-generated-song-things-to-check/6355745/
- [M2] Engadget, "AI music can be difficult to detect, but there are some telltale signs": https://engadget.com/2308062/ai-music-difficult-to-detect-telltale-signs
- [M3] LBB Online, "Brave new sound: we asked music pros to review AI-generated songs": https://lbbonline.com/news/brave-new-sound-we-asked-music-pros-to-review-ai-generated-songs
- [M4a] TechCrunch, "Deezer says 44% of songs uploaded to its platform daily are AI-generated" (2026-04-20): https://www.techcrunch.com/2026/04/20/deezer-says-44-of-songs-uploaded-to-its-platform-daily-are-ai-generated/
- [M4b] Music Business Worldwide, Deezer and Ipsos survey (97% could not tell): https://www.musicbusinessworldwide.com/50000-ai-tracks-flood-deezer-daily-as-study-shows-97-of-listeners-cant-tell-the-difference-between-human-made-vs-fully-ai-generate
- [M5] The Velvet Sundown: Berklee explainer: https://www.berklee.edu/berklee-now/news/velvet-sundown-ai-band-controversy ; MusicRadar: https://www.musicradar.com/music-tech/theres-not-a-shred-of-evidence-on-the-internet-that-this-band-has-ever-existed-this-apparently-ai-generated-artist-is-racking-up-hundreds-of-thousands-of-spotify-streams
- [M6] Wikipedia, "General MIDI": https://en.wikipedia.org/wiki/General_MIDI
- [M7a] Designing Sound, "Video games and loudness standards: interview with Sony's Garry Taylor" (2012): https://designingsound.org/2012/07/30/video-games-and-loudness-standards-interview-with-sonys-garry-taylor/ ; a 2026 summary of game loudness targets: https://voxbooster.com/blog/game-loudness-lufs-compliance-statistics-2026/
- [M7b] IESD (GANG), Mix Reference Levels v03.02 (2015): https://www.audiogang.org/wp-content/uploads/2015/04/IESD-Mix-Ref-Levels-v03.02.pdf
- [M8a] Game Developer, "The power of pitch shifting": https://gamedeveloper.com/audio/the-power-of-pitch-shifting
- [M8b] Unity manual, Audio Random Container: https://docs.unity.com/en-us/engine/6000.7/manual/audio/random-container/ui

**Games and platforms**
- [G1a] Notebookcheck, Black Ops 6 loading screens: https://www.notebookcheck.net/Call-of-Duty-Activision-criticized-for-using-AI-artwork-in-Black-Ops-6-loading-screens.929969.0.html
- [G1b] VGC, "'It honestly sucks': fans think Black Ops 7 is filled with generative AI art": https://www.videogameschronicle.com/news/it-honestly-sucks-fans-think-call-of-duty-black-ops-7-is-filled-with-generative-ai-art
- [G1c] PC Gamer, Black Ops 7 Ghibli-style calling cards: https://www.pcgamer.com/games/call-of-duty/call-of-duty-black-ops-7-under-fire-for-using-what-sure-looks-like-ai-generated-studio-ghibli-style-calling-card-art
- [G1d] Engadget, Black Ops 7 AI art assets: https://www.engadget.com/gaming/call-of-duty-black-ops-7-appears-to-feature-ai-generated-art-assets-201746595.html
- [G2a] VGC, Anno 117 placeholder: https://www.videogameschronicle.com/news/ubisoft-says-ai-generated-art-in-anno-117-was-a-placeholder-which-slipped-through-our-review-process
- [G2b] Kotaku, Anno 117 loading screen: https://kotaku.com/anno-117-pax-romana-ai-loading-screen-patch-ubisoft-2000644399
- [G2c] PC Gamer, Anno 117: https://www.pcgamer.com/games/city-builder/ubisoft-touches-up-ai-art-placeholder-that-slipped-into-anno-117-but-fans-are-not-happy-it-was-there-to-begin-with-of-all-the-video-games-not-anno
- [G3a] PC Gamer, Indie Game Awards and Clair Obscur: https://www.pcgamer.com/games/rpg/indie-game-awards-pulls-two-awards-from-clair-obscur-over-generative-ai-use-we-have-a-hard-stance-against-gen-ai-in-videogames
- [G3b] Engadget: https://www.engadget.com/gaming/the-indie-game-awards-snatches-back-two-trophies-from-clair-obscur-over-its-use-of-generative-ai-164730842.html
- [G4a] Push Square, "'Sure, here's a revised version of the text'": https://www.pushsquare.com/news/2025/06/sure-heres-a-revised-version-of-the-text-the-alters-taken-to-task-for-blatant-use-of-generative-ai
- [G4b] PC Gamer, The Alters: https://www.pcgamer.com/games/adventure/spitting-in-the-face-of-your-international-audience-the-alters-caught-using-generative-ai-for-background-text-and-translations-despite-not-disclosing-such-on-steam
- [G4c] Engadget, 11 bit clarifies: https://www.engadget.com/gaming/11-bit-studios-clarifies-its-ai-use-in-the-alters-after-player-outcry-220014181.html
- [G5a] Inverse, Arc Raiders AI voices: https://www.inverse.com/gaming/arc-raiders-ai-voice-controversy-nexon-ceo-every-video-game
- [G5b] PC Gamer, Embark's CEO on re-recording: https://www.pcgamer.com/games/third-person-shooter/embark-ceo-says-a-real-professional-actor-is-better-than-ai-after-the-studio-re-records-some-arc-raiders-dialog-with-real-humans
- [G5c] Kotaku, Arc Raiders replaced AI voices: https://kotaku.com/arc-raiders-replaced-ai-generated-content-human-recorded-dialogue-voices-2000678774
- [G6a] PC Gamer, Battlefield 6 sticker bundle: https://www.pcgamer.com/games/fps/battlefield-6-fans-suspect-ea-used-generative-ai-in-a-cosmetics-pack-for-the-shooter-i-would-literally-prefer-to-have-no-sticker-than-some-low-quality-ai-generated-garbage
- [G6b] Kotaku: https://kotaku.com/battlefield-6-ai-stickers-cosmetics-bundle-2000655167
- [G6c] GamesRadar: https://www.gamesradar.com/games/battlefield/battlefield-6-gets-unwanted-call-of-duty-black-ops-6-comparison-as-ai-accusations-fly-against-hollow-and-low-effort-new-artwork
- [G7a] PC Gamer, Crimson Desert apology: https://www.pcgamer.com/games/rpg/crimson-desert-team-apologizes-after-players-find-ai-art-in-the-game-our-intention-has-always-been-for-any-such-assets-to-be-replaced
- [G7b] VGC: https://www.videogameschronicle.com/news/crimson-desert-developer-apologizes-for-accidental-inclusion-of-ai-art-promises-comprehensive-audit
- [G8a] Notebookcheck, FragPunk: https://www.notebookcheck.net/New-hit-FPS-FragPunk-comes-under-fire-for-using-AI-art-with-no-Steam-disclosure.976414.0.html
- [G8b] Dot Esports, "Does FragPunk use AI art?": https://dotesports.com/fragpunk/news/does-fragpunk-use-ai-art
- [G9] Inverse, Magic: The Gathering and Apex Legends: https://inverse.com/gaming/ai-art-magic-the-gathering-apex-legends
- [G10] Kotaku, 1666: Amsterdam apology: https://kotaku.com/1666-amsterdam-apology-ai-assets-panache-genai-2000705525
- [G11] PC Gamer, "The deflating realization that a neat little game was AI all along": https://www.pcgamer.com/software/ai/the-deflating-realization-that-a-neat-little-game-was-ai-all-along
- [G12] Time Extension, Ghost Hunters: https://www.timeextension.com/features/features/if-the-oliver-twins-ghost-hunters-is-the-future-of-genai-gaming-then-we-have-nothing-to-worry-about
- [G13a] Kotaku, Binding of Isaac AI music: https://kotaku.com/binding-of-isaac-update-review-bombed-over-ai-generated-music-in-gta-6-mode-woke-up-to-a-sh-t-show-obviously-i-had-no-idea-2000759213
- [G13b] Dexerto: https://www.dexerto.com/gaming/binding-of-isaac-fans-review-bomb-dlc-after-discovering-gta-6-mode-songs-are-ai-3430318/
- [G13c] KeenGamer: https://www.keengamer.com/articles/news/the-binding-of-isaac-removes-ai-generated-music-from-its-gta-parody/
- [G14] PC Gamer, Pragmata's human-made "AI slop": https://www.pcgamer.com/games/action/pragmatas-devs-created-human-made-ai-slop-to-mimic-the-uncanny-feel-of-llm-art
- [P1a] Tom's Hardware, 1 in 5 Steam games of 2025 disclose generative AI: https://www.tomshardware.com/video-games/pc-gaming/1-in-5-steam-games-released-in-2025-use-generative-ai-up-nearly-700-percent-year-on-year-7-818-titles-disclose-genai-asset-usage-7-percent-of-entire-steam-library
- [P1b] PC Gamer, the Steam Labs analysis: https://www.pcgamer.com/software/ai/the-boffin-behind-valves-steam-labs-says-the-number-of-steam-releases-featuring-genai-in-2025-is-1-in-5-with-7-percent-of-all-games-on-there-now-incorporating-it-weve-octupled-last-years-figure
- [P1c] Dexerto, almost half of new Steam games disclose AI: https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933
- [P2] PC Gamer, Game Oracle's AI stigma analysis: https://www.pcgamer.com/software/ai/data-analyst-finds-ai-stigma-on-steam-can-reduce-the-number-of-reviews-a-game-gets-by-around-53-percent-and-the-reviews-it-does-get-are-more-negative/ ; TechPowerUp: https://www.techpowerup.com/350230/games-made-with-gen-ai-suffer-up-to-53-worse-sales-on-steam . The 53% is a reduction in review counts after controls, used as a proxy for sales.
- [P3a] PC Gamer, "Spammy, AI-generated capsule art is a pox": https://www.pcgamer.com/gaming-industry/steam-week-in-review-spammy-ai-generated-capsule-art-is-a-pox-and-it-makes-browsing-steam-less-fun/
- [P3b] GamesRadar, Palworld's publishing lead on AI capsules: https://www.gamesradar.com/games/there-are-a-zillion-demos-in-this-steam-next-fest-palworld-lead-says-and-i-dont-feel-very-compelled-to-check-out-any-that-feature-ai-art
- [P4] r/gamedev, "There are too many AI-generated capsule images" (2024-10-15): https://www.reddit.com/r/gamedev/comments/1g3uq6w/there_are_too_many_aigenerated_capsule_images/ (read through a mirror)
- [P5a] PC Gamer, itch.io disclosure for asset creators: https://pcgamer.com/software/platforms/indie-distribution-platform-itch-io-now-requires-asset-creators-to-disclose-the-use-of-generative-ai-in-their-work
- [P5b] Game Developer: https://gamedeveloper.com/production/itch-wants-asset-creators-to-disclose-when-they-ve-used-generative-ai
- [P5c] PC Gamer, itch.io page volume: https://www.pcgamer.com/gaming-industry/game-development/its-not-just-steam-new-game-pages-created-per-day-on-itch-io-has-doubled-in-the-last-two-months-with-ai-slop-the-likely-culprit/
- [P6a] Creative Bloq, "'AI slop' has become a harmful insult": https://creativebloq.com/ai/ai-slop-has-become-a-harmful-insult-hurled-around-with-no-evidence-game-developers-claim
- [P6b] Creative Bloq, "How should game developers respond to AI art accusations?": https://www.creativebloq.com/3d/video-game-design/how-should-game-developers-respond-to-ai-art-accusations
- [P6c] Outlook Respawn, Shrine's Legacy: https://respawn.outlookindia.com/amp/story/gaming/gaming-news/shrines-legacy-devs-deny-ai-slop-chatgpt-rumors
- [P6d] Creative Bloq, "Blender artist has to prove their work isn't AI": https://www.creativebloq.com/art/digital-art/blender-artist-has-to-prove-their-work-isnt-ai
- [P7] GDC 2026 State of the Game Industry (55% negative, November 2026 update), via 80.lv: https://80.lv/articles/gdc-2026-survey-55-of-developers-consider-ai-s-impact-on-games-negative/ ; PC Gamer: https://pcgamer.com/software/ai/40-percent-of-game-developers-use-generative-ai-according-to-a-new-report-but-more-than-half-reckon-the-technology-has-a-negative-impact-on-the-games-industry
- [P8a] Originality.ai, game slop study: https://originality.ai/blog/game-slop-study
- [P8b] PC Guide: https://www.pcguide.com/news/steam-game-slop-study-reveals-68-of-game-descriptions-are-likely-ai-as-of-october-2026/
- [P9] Kotaku, Steam Next Fest February 2026 and generative AI disclosures: https://kotaku.com/steam-next-fest-feb-2026-gen-ai-art-demos-2000673280
