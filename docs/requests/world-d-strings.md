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
