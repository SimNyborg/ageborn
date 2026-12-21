# Request from Track WORLD-D (world wave D): two English strings that no longer match the art

World wave D replaced two looks that the strings still describe (`src/i18n` is not WORLD-D's to edit):

1. **Cosmic's classic scene name** (`src/i18n/scenes.en.json`, `classic.cosmic.name`): "Crystal Moon Base". The scene is
   no longer a crystal field (the brief: "Cosmic gets a landscape of its own instead of the stock crystal field"): it is
   a moon of columnar basalt (mesas whose cliffs are six-sided columns, cryo-geysers, the outpost and its landing pad).
   Proposed: **"Basalt Moon"**.
2. **The Void Rampart's description** (`src/i18n/content.en.json`, `void_rampart.desc`): "A rampart of dark crystal. ..."
   The wall is now five void-metal armour plates under star-white caps (the crystal monoliths were the stock purple
   crystal look). Proposed: **"A rampart of void-metal plates. It stops enemy ground units in front of your turrets
   until they break it. Heavies break walls twice as fast; it crumbles after a minute."** (only the first sentence
   changes).

Danish strings (v1.1) do not exist yet. No code or layout depends on either string's length beyond what it has now.

## Resolution (2026-12-15)

Approved by the orchestrator; made by WORLD-D in its own commit, after a check against `docs/copy-guide.md`:

1. `src/i18n/scenes.en.json`, `classic.cosmic.name`: **"Basalt Moon"** (a material and a place, specific nouns; no
   stock stem). The one test that pinned the old name, `src/ui/screens/test/customize.test.tsx` ("switches the age the
   preview and the scene list show"), expects the new one.
2. `src/i18n/content.en.json`, `void_rampart.desc`: the first sentence is **"A rampart of dark metal plates."** (in place
   of the proposed "void-metal plates": the guide lists Void- among the stock stems, and "armour" would echo the
   Armored trait; the other walls' first sentences name what they are built of in the same plain way). The rest of the
   description is unchanged.

No other string changed.
