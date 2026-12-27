# Avoiding the AI-slop look (rules from 2026-12-27)

Asked by the owner on 2026-12-27: research the signs of AI design, AI content and AI slop, and avoid them from now
on. Sources are search-result summaries (articles were blocked by this session's network); many are vendor blogs,
so numbers are indicative only.

## What the research says viewers and platforms read as AI slop

- **Account behaviour** is the strongest signal: no human present, a stock-sounding AI voiceover, and a firehose of
  near-identical uploads from one template (slopdetector.org, emergent.sh, Kapwing AI Slop Report). TikTok's 2026
  policy reportedly targets repeated use of the same AI template and content without original narration.
- **AI voices**: listeners spot fake audio about 71 % of the time (Fraunhofer-linked study, 2026); trust drops once
  people notice or are told a voice is AI (Vocal Image, Animoto 2026: 36 % trust the brand less). No study isolates
  the effect on Reels watch time.
- **Meta rule (hard requirement):** realistic AI-generated audio, explicitly including an AI voiceover on a Reel,
  must carry the "AI info" label. Since 2026-12-02 unlabeled realistic AI content can lose recommendation
  eligibility, and repeat offenders can lose it profile-wide. Labeled content is not down-ranked for being AI.
- **AI writing tells**: em dashes, stock openers ("Have you ever..."), "it's not X, it's Y", lists of three, UI-style
  emoji used as bullets or end markers, exaggerated praise, the same phrasing repeated. No single tell proves AI;
  stacking them does (Pangram, Tom's Guide, Bloomberg).
- **AI design tells**: the same skeleton everywhere, literal default colours, every element with equal emphasis,
  garbled secondary text, "average good-looking" sameness (Venngage, UX Planet).
- **Game devlogs**: real gameplay under every line, sincerity over polish, a visible human process (NPR, indie
  devlog guides, itch.io comments praising voices that "don't seem AI").

## Where our account showed these signs (audit 2026-12-27)

1. Realistic AI voice (Steve, then Annika) on every Reel without the AI label. **Fixed:** tools/ig.py now sets
   `is_ai_generated=true` on every Reel container (tested: the API validates the field).
2. One template for every video: same badge, "Option A / Option B", "A OR B? COMMENT BELOW", "FOLLOW THE DEVLOG"
   card; batch 1 was ten near-identical dilemmas, two a day.
3. Scripted fake emotion in the voice ([laughs softly], [teasing]) laughing at nothing.
4. Captions from one formula: "Devlog #N:", an emoji, "run on the game's own simulation", 👇, the same hashtag
   block. **Fixed** for DV43-DV57 on 12-27 (rewritten by hand, varied, no 👇, no stock phrase).
5. No human trace: an "I" narrator but nothing that shows a real person making the game.

## Rules from now on

1. Every Reel with an AI voice carries the AI label (automatic in ig.py). Stories without voice do not need it.
2. Voice scripts read like a person talking: plain, short, specific. No fake laughs or emotion tags that add sound
   effects ([laughs], [laughs softly], [teasing], [excited] used for fake reactions). Light direction for pace is
   fine. An honest aside now and then ("I expected the opposite", "my first script was wrong").
3. No fixed template. Rotate at least three openings (question card, straight into the fight, a failed attempt
   first) and at least three endings (result on screen, a follow-up question, a quick look at the next test). Never
   two Reels in a row with the same layout. Drop the fixed "FOLLOW THE DEVLOG" card from most videos.
4. Show real process regularly: the dev tools, a number being changed and the result, an old version next to the new,
   a real bug. Never fake one.
5. Captions: written fresh each time, specific to the fight, at most one emoji, no 👇, no em dashes, no stock
   phrase repeated across posts, 3 varied hashtags.
6. Only real game footage and real sim results. No AI images, AI video or AI music. Original or licensed audio only.
7. At most one Reel a day. Quality over volume.
8. On-screen text: short, one focal point per screen, the game's own UI style; avoid big gradient text on every beat.
