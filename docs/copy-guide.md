# Ageborn copy guide: voice, wording and names

Binding for every player-facing string (`src/i18n/*.json`), store text and voiced line. It comes from the owner's
queue item 55 (no signs of AI-made work): `docs/research/ai-tells.md` (Part 6, COPY-1 to COPY-9) and the audit
`docs/design-history/item55-ai-tells-audit.md` (section 2.3). The Generals and the feats already have the voice we
want; when in doubt, read theirs.

## Voice

- Plain, specific and a little funny, like the Generals. Say what a thing does, not how grand it is.
- One voice everywhere. Do not jump between epic and chatty on one screen.
- An explanation is never longer than the thing it explains. Long rules go behind an info panel.

## Wording

- Buttons are verbs: Play, Upgrade, Open, Equip.
- Sentence case for labels and titles. Caps only for short tags.
- No em dashes (U+2014) in strings. Use a full stop, comma or colon. One quote style.
- Exclamation marks only at a real peak: a victory, a Legendary, a new age. Never on routine toasts.
- No "Please" before instructions, no "Oops", "Awesome", "Great job" or "Let's".
- Never the word "free" (the game sells nothing; the copy test enforces it).
- Banned outside their literal game meaning: unleash, elevate, embark, epic (the rarity is fine), ultimate,
  legendary (the rarity is fine), forge your, testament, realm, tapestry, delve, immerse, seamless, vital role.
- No model sentence shapes: no "not just X, it's Y", no "whether you're A or B", no triplet unless it is a real list
  of three.
- No residue: no "Sure", "Certainly", "As an AI", TODO, lorem ipsum, unresolved placeholders or raw keys.

## Names

- A name comes from a method: the age, the job, the material, a place, a pun or an idiom. Specific nouns beat power
  words.
- Check every new name against the stock pool: Elara, Elias, Mara, Kael, Lyra, Thorne, Voss, Marcus Chen, Elena
  Vasquez; stems such as Aether-, Shadow-, Void-, Ember-, Nexus-, Star-, Nova-, Ion-, Warp-, Tachyon-. At most one
  stock stem per age.
- No generic "adjective + noun" name that ten other games could share ("Shadow Blade", "Storm Caller").

## Card text and flavour

- A card's description says what is its own. No two cards of different ages share one description.
- A flavour line holds one concrete detail, a voice or a joke, or it is cut. Delete test: if the card loses nothing
  without the line, the line goes.

## Glossary (one term per concept)

The Q1 copy pass of item 55 completes this table from the live strings. Until then, use the terms the strings already
use, and never invent a second name for an existing thing.

| Concept | Term |
|---|---|
| A player's set of loadouts, one per age | War Plan |
| The reward containers | Time Capsules (capsules) |
| The single-player map of battles | War Path |

## Danish (v1.1)

No unreviewed machine translation. A native speaker reads every Danish string in the game, in context, before it
ships.
