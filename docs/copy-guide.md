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
- Exclamation marks only at a real peak: a victory, a Legendary, NEW, a new age or arena, the comic hit words, chat
  and emotes, the Generals' own lines. Never on routine toasts or hints ("Reward claimed", "Copied", "Opponent
  found"). `tests/integrity/copyLint.test.ts` holds the list of the peaks.
- In card text, a count of units a rule picks is a word ("the two most hurt allies", "three enemies"; the content
  tests check them) and a measure is digits with its unit ("every 8 s", "20% less", "range 100").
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
- At most one card name with "Star" and one with "Void" in an age (the copy lint counts them). The late ages follow the
  early ages' method: a job ("Deckhand", "Projectionist", "Beacon Keeper"), a material ("Lens Ranger", "Goo
  Mortar"), a joke ("Queue Jumper", "Can Opener", "Laser Pointer") or the period's own future-talk ("Space Cadet",
  "Ray Gun", "Drop Pods").
- A card name fits the battle tray: two lines at 11 px in a 39 px name box (about 6 letters a line; one word may break
  with a hyphen), a pixel under the tightest tray's (seven troops, both powers and the Fort button) on the smallest
  screens that show names: 40 px on a notched 812 x 375 and at 800 x 360; 844 x 390 gives 43 px. A longer name gets a short tray name
  (`hud.trayName.<id>`), shown only where the full name cannot fit: the card's own words with one dropped ("Ram",
  "Saboteur") or cut to a shorter word it begins with ("Elk Chief", "Longbow", "Belly Bow"), never an abbreviation, and
  never one another card of its age is called. The tray shows all names or none, so
  `src/ui/hud/test/trayNames.test.ts` fails on any name that would switch every deck's names off on a notched iPhone,
  at 844 x 390 or at 1280 x 720.
- Check a new name with a web search for games, brands and films that use it; the report lists what was checked.

## Card text and flavour

- A card's description says what is its own. No two cards of different ages share one description, and none are
  near-copies (a word overlap of 0.9 or more; the copy lint keeps a shrinking allowlist of today's pairs). Where cards
  share a rule, the rule's template is followed by one detail of the card's own: "Prays loudly and bandages quietly."
- A flavour line holds one concrete detail, a voice or a joke, or it is cut. Delete test: if the card loses nothing
  without the line, the line goes.

## Age names

One pattern for all eight: "Stone Age", "Bronze Age", "Medieval Age", "Gunpowder Age", "Industrial Age", "Modern Age",
"Future Age", "Cosmic Age"; short forms drop "Age" ("Bronze"). An age's theme (Hellas, the muskets, the Great War)
belongs in its flavour line (`age.<id>.flavour`), never in its name.

## Keyword templates (card text)

One sentence shape per rule, so the same rule never reads two ways. The keyword leads with a colon; the numbers are
the card's own.

| Rule | Template |
|---|---|
| Blunt | "Blunt: deals less damage to armored targets." |
| Air | "Hits ground and air." / "Cannot hit air." (a fort trap: "never hits air") |
| Charge | "Charge: the first hit of each fight deals double damage and knocks the target back." |
| Brace | "Brace: immune to knockback and charge bonuses." |
| Anti-heavy | "deals triple damage to armored and mech targets and goes for them first" |
| Guard | "takes 25% less damage from attacks with range 100 or more (not powers)" |
| Heal | "Heals the two most hurt allies nearby for N HP per second in all." (a machine "repairs"), plus one detail of its own |
| Support | "Support. <rule sentence>. <one detail of its own>. Stays behind the front line." |
| Summoner | "Summoner: <verb> a <summon> every N s at no gold cost (up to N at a time). <Summons> use no population, pay no bounty and always march." |
| Squad | "Squad ×N: one card trains N <troops>. Each is weak alone; splash and sweeps hit them all." |
| Long range | "Long range: <lobs> ... from far behind the front, splashing a small area where the target stood. Cannot hit units closer than 90, or air. Half damage to bases." |
| Raider | "Raider on a <mount>: ... Anything that blocks it wins." |
| A stun on Legendaries | "... (Legendaries half as long)" |
| Mint | "Mint: pays 25 gold every 10 s, ten times, then closes. Breaking it pays the enemy 75 gold." (after the card's one-line flavour, word for word) |
| A signature hint in battle | "<Keyword>: <what it does>. <its answer>." ("Tortoise: arrows glance off; melee breaks it.") |

## Glossary (one term per concept)

Use these terms, and never invent a second name for an existing thing.

| Concept | Term |
|---|---|
| A player's set of loadouts, one per age | War Plan |
| The reward containers | Time Capsules (capsules); a tier before "Capsule": Clay, Bronze, Silver, Gold, Aeon. Jade and Platinum retired in R4: only the five-tiers card and the odds sheet's line for a bag that still holds their slots name them |
| Where a capsule came from | Sundial Capsule, Supply Capsule, Starter Capsule (the onboarding's set capsules), Trophy Road Capsule, Age Capsule, Codex Capsule, Conquest Capsule, War Path Capsule; the tray's source line says it in full ("From the Sundial", "From the Clay meter") |
| The Clay meter's capsule | Clay Capsule: the meter always makes a Clay-tier capsule, so the tier's name is its name (never "Clay Meter Capsule"); its source line says "From the Clay meter". If the meter ever pays another tier, it needs its own name |
| The single-player map of battles | War Path |
| Ranked play against players | Ranked |
| The trophy ladder against an AI | Ladder ("the Ladder vs AI" where Ranked could be meant) |
| A battle that moves trophies (Ranked and the Ladder) | Trophy battle |
| A short war against a General of your chosen difficulty | Quick Battle |
| A war you set up yourself | Skirmish |
| The Generals' board | Conquest: folded into the War Path in R4 (no card of its own); say where it went, never offer it |
| The nine Generals' levels on the War Path and what they pay | Conqueror levels; their stars, own or carried from Conquest, are Conqueror stars on the Conqueror track; its milestones are Conqueror chests (the title Conqueror comes with the last) |
| The day's shared war | Daily Challenge |
| The board of Daily results (real players who joined) | Leaderboard |
| The Daily run that counts for it | leaderboard run (any other Daily run is practice) |
| A player's public name there: two preset words and a number | call sign |
| The code that moves a call sign to another device | board code |
| An AI opponent | General (always labelled AI) |
| The road of trophy rewards | Trophy Road |
| The collection's level from upgrades | Codex Level |
| The currencies | Amber (upgrades), Dust (crafting), gold (in battle only) |
| Going up an age in battle | Evolve; the result is "a new age" |
| A card's strength step | level ("Lv" on a tile) |
| Duplicates needed for an upgrade | copies |
| Making a card or look from Dust | Craft |
| The army-wide order | Stance: Back, Hold, Charge |
| Research during a battle | War Council |
| The base's last trick | Last Stand |
| The late phases of a war | Overdrive, Siege, Final Bell |
| A one-shot ability card | Age Power; a Home power or a Field power |
| A building in front of the base | fort: a wall, a tower, a camp or a trap |
| A gun on the base and its place | turret, on a mount |
| A troop's or base's other look | skin |
| Every other collectable look | cosmetic (banner, title, frame, flag, emote, quote, backdrop, decoration) |
| A card's shiny finish | foil (Bronze foil, Silver foil, Holo) |
| The class matchups | Strong vs, Weak vs |
| The class that beats Heavies | Anti-heavy |

## Danish (v1.1)

No unreviewed machine translation. A native speaker reads every Danish string in the game, in context, before it
ships.
