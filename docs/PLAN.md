# Living content plan

Updated by every daily run (and when the owner gives direction). The daily run reads
`python3 tools/analyze.py`, updates this file, and picks the day's posts from it. Keep it short:
what we believe, how sure we are, and what we post next because of it.

## How the mix is chosen

- **Exploit about 60%:** post more of the content type with the best evidence (see Beliefs).
- **Explore about 40%:** test the open questions, one main variable at a time.
- A belief moves from "signal" to "confirmed" only with at least 3 grid posts per variant older than
  24 h. A confirmed winner gets more slots; a confirmed loser is dropped or reworked, never repeated
  unchanged.
- Main signals, in order: reach (is Instagram showing it to new people), watch % (does it hold
  them), shares and saves (would they send it on), comments. Followers per day from `GET /me`.
- Owner direction overrides the numbers (see Owner notes).

## Beliefs (as of 2026-11-18, 41 Reels older than 12 h; medians)

What drives traction, strongest evidence first. "Confirmed" needs n >= 3 per variant.

| # | Belief | Evidence | Status |
|---|---|---|---|
| T1 | A question in the first second wins: a dilemma, a test or "A or B?" | question/dilemma hooks reach 176, skip 58 %, watch 54 % (n=6) vs all devlogs 144 / 65 % / 30 % (n=21); DV18 dilemma 44 % skip, the best of all posts | confirmed: the default format |
| T2 | Voice: Steve held viewers better than Annika so far | 2026-12-11, dilemmas older than 24 h: Steve DV16-DV18 reach 209, skip 53 %, watch 52 %, 2 comments each (n=3); Annika DV20/DV23/DV24 reach 141, skip 60 %, watch 25 %, 0 comments (n=3). Confounds: December vs November, DV24 had the wrong narration | mixed: DV26 (174, 40 % skip, 1 share) and DV27 (293 at 10 h, 46 % skip) are the best Annika posts; both ask the question in the first 2-3 s and run 23-24 s, where DV20-DV25 took 4-8 s to get there. The start may matter more than the voice |
| T3 | Development across the ages (art, animation) works | DV19 one soldier, eight ages: 619 reach at 26 h (twice the old record, DV3 303), 40.5 % skip (the lowest ever), 48 % watch, 16 likes, 4 comments, 1 save | strong signal (n=1): make the next two age showcases soon |
| T4 | A story with a twist can break out | DV3 plot twist 303 reach, still the best post | signal (n=1 at that level; other story devlogs 150) |
| T5 | Explanations and "here is a problem" hooks underperform | problem hooks reach 122, skip 68 % (n=3); DV4 and DV10 held only 15 % | confirmed: always turn a problem into a question or a dilemma |
| T6 | Before/after is middling | reach 132, skip 68 % (n=4) | confirmed weak: use only with a plainly bad before, inside a question |
| T7 | Capsule reveals and votes reach least | reach 95 (n=5), R5 44, R10 66 | confirmed loser: dropped |
| T8 | Music-only Reels lose people at once | classic 81 % skip (n=7), music duels 69 % (n=9) | confirmed loser: every Reel is narrated |
| T9 | Reach is up, likes and follows are down | November reach 147 vs October 137, but likes 4 vs 13 per post; followers +13 a week in October, +4 a week in November | new: viewers now come from outside the followers and do not convert. Needs a reason to follow (a series) |
| T10 | Gaps cost more than any format choice | 9 days without posts in two weeks (restarts, approvals, credits); followers flat in those weeks | signal: steady posting is the biggest lever |
| T11 | Shares and saves have not started | 1 share or save on a few posts, none in November except DV19's save | stalled: no format has shown share pull yet |
| T12 | Posting time inside the windows does not matter; a very late post does | evening vs midday within 5 %; DV11 at 21:55 local reached 43 | keep the windows |
| T13 | Some dilemmas break out far past the ~110 wall, and it is not the twist alone | batch 1 (DV28-DV37, n=9 older than 12 h): seven at 109-192, but DV33 (chariot, both win) 736 and DV34 (tank, plain dilemma) 1011 with 72 % watch, both posted Saturday 12-19; DV27 helicopter 417 | open: weekend timing or vehicle-vs-infantry? Batch 2 tests both (weekend slots DV42/43, DV49/50, DV56/57; vehicles DV48, DV50, DV56) |

## Current mix (from 2026-11-18; owner notes 11-01, 11-10 and 11-12 set the direction)

- **Exploit (about 60 %): the developer dilemma.** Annika v4 (owner note 12-02) in one take, no subtitles, 20-33 s. The question is on
  screen and in the voice from the first second; option A and option B shown honestly on the sim; end on "A or B?".
  Topics come from development across the ages (feel, art, animation, design choices), rotating the age each time.
- **Explore (about 40 %):**
  1. Age showcases in the DV19 style (one thing across all eight ages: soldiers, heavies, bases, backdrops, deaths).
     Need two more before T3 can be confirmed.
  2. A series hook for follows (T9): close a dilemma with "result in the next devlog", then post a short follow-up
     that shows which option won the vote and what changed in the game. Measure followers on those days.
  3. A twist story (T4) once a week at most, only when the sim gives a real twist.
- **Dropped:** capsule reveals, music-only Reels, pure explanations. Battle-led videos at most one every second day.
- **2026-12-22 to 2027-01-10: batch 2 overrides the per-day rule below:** one Reel a day, four pillars rotated (dilemma, twist, how many?, age showcase), Stories on ten days; see docs/content-plan-2026-12.md and docs/batch-schedule.md.
- Per day: 2 grid Reels and 1 Story when narration is available. When it is not, post nothing rather than an
  unnarrated Reel (owner notes 10-26 and 11-09), and say so in the evening status.

## Next decisions

- Voice (T2): Annika trails Steve on every measure (n=3 each). Owner decides: keep Annika, a calmer Annika
  script (less flirt, faster start), or back to Steve. Until then Annika as the owner asked.
- T3 is now mixed: DV19 (soldiers, 630) vs DV22 (heavies, 113, 64 % skip). One more age showcase with a stronger
  subject (bases or deaths) before T3 is confirmed or dropped.
- T11 share test running: DV25 (giants or soldiers, Industrial) ends on "send this to the friend who always picks
  the giants" instead of "A or B?". Compare shares with DV20-DV24 (all 0).
- T9 check after 3 series posts: do followers per posting day rise above +2? If not, try a different reason to
  follow (a weekly "you decided" round-up).
- Every narrated edit now fails to render if it points at another Reel's narration (DV24 went out with DV23's
  voice on 12-09; found 12-10).

## Owner notes (direction that overrides the numbers)

- 2026-12-02: from now on the narrator is a lightly flirty, interesting female voice (replaces Steve). Picked
  ElevenLabs "Annika - Warm, Witty & Conversational" (j08RBkJwvXYv5AZ961JE), with teasing/playful tags in the
  script; the explicit "girlfriend" voices were too intimate for a game account.

- 2026-11-12: fewer battle videos; more development of graphics, animation and fun-making design choices, rotating the ages.

- 2026-11-10: no subtitles in Reels; more developer-dilemma videos (two concrete options, viewers pick A or B).

- 2026-11-01: most videos must be developer videos; duels are the exception (at most 3 a week).

- 2026-10-14: 2 Reels a day to start; go to 3 only when reach holds and the queue is 2 days ahead.
- 2026-10-16: a daily Story; devlogs with strong storytelling where viewers feel they help build the
  game; drop "nothing for sale" messaging, focus on the game and its development; capsule videos
  are interesting, make them very satisfying.

- 2026-10-18: devlogs are story first: fun and important game-dev problems matter more than exactly
  what happened (keep no fake numbers as facts and no fake community decisions).

- 2026-10-19: no AI-voice line in captions; keep captions about the game and fewer precautions in general.

- 2026-10-27: before/after Reels must show a clearly bad "before" and a clearly good "after" (RUNBOOK, Content
  direction); a current version with features switched off is not bad enough.

- 2026-10-26: only narrated Reels from now on. The music-only Reels (duels) were too loud and abrupt, so viewers got
  a fright and scrolled away (their skip is 67-74 % against 55-67 % for narrated devlogs). Every Reel gets a voice;
  music stays low with a soft fade-in, and nothing loud on the first frame.

- 2026-10-22: the account's direction is now the indie game developer angle: viewers get insight into real
  development questions and see the game improve over time (before/after). Battle-only Reels become the
  exception; when a duel goes out, frame it as development (a balance test, a new unit, a fix).

- 2026-10-20: the no-growth-hacks rule is removed (docs/BRIEF.md rule 2); the API still cannot follow or cold-DM,
  and risky tactics go to the owner first.

## Change log

- 2026-10-17: plan created from the first 7 Reels (B1-B5).
- 2026-10-17: R9 (Aeon capsule) early numbers strengthen B1 and B2. Today: R7 and R8 (first short-hook
  duels, the format test); next capsule Reel scheduled for 2026-10-18 to keep the every-other-day rule.
  Queued for 2026-10-18: R10 "10 capsules at once" (capsule, 18 s) and R11 "1 Land Dreadnought vs 6
  Riveters" (third short-hook duel, completes n=3 for the format test). First devlog planned for Monday.
- 2026-10-17 evening: R7 (short duel) 51 % watch strengthens B2; new B6 (reach ceiling about 120). No change to the
  mix yet: the format test needs R8 and R11 older than 24 h (Monday review). Still 0 shares and 0 comments.
- 2026-10-18: bandit built (owner question 2026-10-17). It ranks short duels and capsules first and wants a
  devlog tried; classic battle Reels are dropped from the mix (4 posts, lowest score). Today R10 (capsule) +
  R11 (duel); Monday: first devlog + a duel.
- 2026-10-18 evening: devlog #2 (33 s) reached 108 in 8.5 h with 20 % watch, i.e. about 6.6 s watched on
  average: the most seconds of any post (short duels about 3-4 s, R9 about 5 s). Watch % favours short videos,
  so compare average seconds watched too. Reach ceiling (B6) holds: every post 105-130. Still 0 comments,
  0 shares, 0 saves; followers 107.
- 2026-10-19 weekly review: short-hook is the default for battles (watch 40 % vs 27 %, same reach); classic
  dropped; bandit now scores watch share and seconds watched together (devlogs were under-scored); week 2
  tests shareability. Queue for 2026-10-20: R12 and R13 (duels).
- 2026-10-19 evening: first save ever (devlog #2) and followers 108 (+1). R11 (short duel) 139 reach, a new high.
  R10 (10 capsules, 18 s, a day after the capsule devlog) only 21 reach after 9.6 h, far below the usual
  ~100 by then: possibly a repeat-content penalty (third capsule-opening video in 4 days, same footage style).
  Watch it tomorrow; if it stays low, space capsule videos further apart and vary them more. Devlogs hold
  the most seconds (7.1-7.4 s). Vote on devlog #1: no comments yet.
- 2026-10-19 late: skip rate (first 3 s) now measured. 52-85 % skip on every post; best R9 52 % (cold open
  on the hammer hit) and devlog #1 31 % early; classic 78 %. The first 3 seconds are the main lever: the bandit
  now scores skip too, and every new Reel opens on motion plus a question or problem in frame 0.
- 2026-10-20 evening: R10 (10 capsules) stayed at 39 reach after 34 h, while R12 (duel) reached 110 in 9.5 h and
  devlog #1 148 (a new high). R10 is the third capsule-opening video in four days: treat repeats as penalised and
  keep capsule Reels at least 3 days apart and visibly different (new hook, new framing). The bandit now gives
  devlogs 76 % chance of being best (2 posts, both top scores); devlogs get more slots this week. R13 was held
  back: it showed the Desert Airbase backdrop (never show); R1, R4, R5 and devlog #1 show Glacier Valley
  (told the owner). No Story today (two worker restarts). Queue for 2026-10-21: the indie-dev ask (explore)
  and a new duel; still 0 shares, 0 comments; followers 110 (+3 since Sunday).

- 2026-10-21: beliefs table rewritten (B1 weakened by R10's repeat penalty, B2 confirmed for watch share, new B7
  devlogs best and B8 followers grow on devlog days: 107 to 116). Today IA1 (indie ask) and R13 (re-recorded);
  for 2026-10-22 devlog #3 "the plot twist" (the landship's crew bails out and wins, option B of devlog #1).
- 2026-10-22: first shares (one each on 7 posts) and followers 119 (+12 in 3 days). IA1 (indie ask) 152 reach in 21 h,
  but watch 16 % and skip 71 %: the ask reaches like a devlog but holds poorly; its single share is not yet a signal.
  Duels steady (R12 139, R13 129). No change to the mix: devlog DV3 today, duel R14 tonight; 2026-10-23 a devlog
  and a duel again. The evening status of 2026-10-21 was lost to a worker restart.
- 2026-10-22 evening: best day so far. Followers 120 to 133 (+13), and every post gained reach and engagement today
  (older posts too: DV1 183, IA1 176, R11 163, R13 162). DV3 (plot twist) 150 reach in 10 h with 59 % skip, the
  lowest skip of any devlog. Seven posts now show comments_count > 0, but /comments returns an empty list for all
  of them (probably comments the API may not read, e.g. from private or restricted accounts); check permissions.
  Instagram checkpoint at 18:43 UTC blocked the API for about an hour; R14 went out 72 min late. No mix change.
- 2026-10-22 late: owner direction: indie-dev angle first (insight into development, the game improving). Mix rewritten;
  before/after series planned around game items 34, 37 and 38. R15 (a plain duel) recaptioned as a balance test.
- 2026-10-23 evening: DV3 (plot twist) keeps growing: 296 reach, a new high and the first post past the ~150 ceiling,
  with the lowest skip of any post (55.5 %). DV4 139 reach in 10 h but only 15 % watch: the "simulator" explanation
  holds attention less than a story with a twist. R15 114 reach in 1.4 h (fast start). Followers 137. 29 comments in
  total, still not readable through the API. Lesson for the indie-dev angle: lead with a surprise or a visible
  problem (DV3, BA1), not an explanation. Queue 2026-10-24: BA1 (before/after) and DV5 (item 38 before).
- 2026-10-24 evening: BA1 (before/after) 121 reach in 10 h with 41.8 % watch, the best watch share of any long
  post (33 s; devlogs usually 15-30 %): the before/after format holds viewers. DV5 105 reach in 1.3 h with 53 %
  skip, the lowest early skip so far. DV3 299. Followers 139. DV6 ("a broken Legendary") is held: the owner declined
  its scheduling; three options put to the owner (drop it, soften it, or post as is). Nothing goes out at
  midday 2026-10-25 until he answers. Note: Copenhagen moves to winter time (UTC+1) on 2026-10-25.
- 2026-10-25 evening: DV5 (item 38 before) 187 reach in 26 h, second only to DV3 (299); BA1 129 with 40 % watch.
  BA2 84 reach in 1.5 h. Followers flat at 139 since Saturday. Only one Reel today (midday held for the owner's
  answer on DV6). Weekly review due tomorrow (Monday).
- 2026-10-26 weekly review (docs/weekly-2026-10-26.md): followers 109 to 139; a visible problem or a twist wins
  reach (DV3 299, DV5 188), before/after holds viewers (40-42 %), duels are the safe floor. Week 3 mix: one
  problem-first devlog plus one before/after or balance-test duel a day.
- 2026-10-26 evening: DV7 (base collapse) 127 reach in 9.5 h; R16 78 in 1.5 h with 49.5 % skip, the lowest early
  skip of any duel. BA2 134 with 49 % watch (before/after keeps the best watch share). Followers 140. Queue empty
  apart from DV6 (held); the 2026-10-27 run produces both slots.
- 2026-10-26 late: owner note: only narrated Reels; duel template now has low music (-15 dB, 0.8 s fade-in), no
  opening slam and an optional narration. Duels continue only as narrated balance tests.
- 2026-10-27: no posts (the morning run was delivered 13.5 h late). Followers 144 (+4). DV7 158 reach, R16 152
  with 102 % watch (rewatched). Lesson: keep at least one narrated Reel ready in the queue so a missed run does not
  leave a day empty.
- 2026-10-27 late: owner rule for before/after: the before must be plainly bad (real old version, or a stripped-down
  step 0 with no art, motion, effects or sound), else no before/after.
- 2026-10-28 evening: R17 (first narrated duel, quiet mix) 115 reach in 10 h but 78 % skip, worse than R16's 69 %
  (n=1, the quiet opening may lose the hook; keep watching). DV8 99 reach in 1.6 h. DV7 161, R16 152. Followers 145.
- 2026-10-29 evening: the daily run reached the session only at 15:39 UTC, so no midday Reel. Story (DV9 split) at
  15:39 UTC, DV9 (squares step 0, then the costume) at 18:54 UTC: 88 reach in 2 h with 56.6 % skip, the second
  lowest early skip of any post. DV8 125, R17 118 (77 % skip, narrated duels still skip more than R16). Followers 146.
  R18 (narrated Elk Chieftain balance test, voice from frame 1 as a question) queued as tomorrow's buffer.
- 2026-10-30 morning: Beliefs table refreshed from 36 posts: B7 (devlogs best for reach and skip) and B2 (short
  Reels watched further) confirmed with n=10 per group; B5 (posting time) rejected (141 vs 136); B6 weakened (twists
  break the ceiling). New B9 (a plainly bad before holds the opening, DV9) and B10 (narrated duels skip more, R18
  tests a spoken question from frame 1). Mix unchanged: one balance test (R18, midday) and one problem-first devlog
  (DV10, the soldiers that can't hit air, evening) a day.
- 2026-10-30 evening: R18 (voice asks "Is this elk worth five cavemen?" from frame 1) 113 reach in 9.5 h with 60 %
  skip, the lowest skip of any duel (R17 77 %): every narrated duel now opens on a spoken question (B10). DV10 100
  reach in 1.7 h, 70 % skip (early). DV9 122. Followers 148 (+2).
- 2026-10-31: morning run delayed about 3 h by a worker restart. R19 (narrated balance test, spoken question) midday,
  DV11 (one caveman flips the Elk Chieftain fight, a twist on R18) evening. Beliefs unchanged: DV9 124, DV10 118 in
  13 h (69 % skip), R18 115 with 59.5 % skip (B10 holding). Followers 147.
- 2026-10-31 evening: a worker restart lost the Story and DV11 schedules; DV11 went out late at 20:55 UTC by the
  evening status, no Story today. Lesson: schedule each post the moment it is queued, before any further work.
  R19 posted 11:35 UTC. Followers 150.
- 2026-11-01: owner note: most Reels must be developer videos. Mix changed from "one devlog plus one balance test a
  day" to two developer videos a day, with balance tests at most 3 a week and never on consecutive days.
- 2026-11-01 evening: worker restarts again; R20 went out at 15:21 UTC instead of midday, Story 15:22, DV12 on time
  (19:04). DV12 (round-up: how many soldiers is a Legendary worth) 65 reach in 1.8 h with 51 % skip, the lowest
  early skip of any post. DV11 only 39 reach in 24 h (posted 21:55 local after the restart): a late post may cost
  reach after all, so B5 goes back to open for very late slots. R19 220, the best duel. Followers 151.
- 2026-11-03: worker restarts lost the 2026-11-02 run entirely (no posts that day) and most of 2026-11-03; DV13 (the
  ship whose last strike lands after it dies, found in DV10's event log) went out 18:42 UTC. DV14 (the same fight
  filmed twice, pixel-identical: determinism) is queued and scheduled for 2026-11-04 midday, made a day ahead as a
  buffer against restarts. Rule: keep one scheduled post a day ahead at all times.
- 2026-11-09: owner connected ElevenLabs on a paid plan; narration switches to the owner's chosen voice Steve
  (tested: works, 5.3 s line, downloads allowed). DV14 posted 07:49 UTC after five days without posts (worker
  restarts); DV15 scheduled for the evening.
- 2026-11-09 evening: three Reels after five silent days: DV14 (same fight twice) 144 reach in 13 h with 51 % skip,
  the lowest skip of any post so far; DV15 (riders, old voice by mistake) 117 with 53 %; DV16 (air against air, the
  first post with expressive Steve v4) 111 in 7.5 h, 67.5 % skip but 40 % watch. Followers 155 (+2). Too early to
  judge the new voice; compare DV16 and the next Steve posts with DV13-DV15 over the week.
- 2026-11-10: owner note: no subtitles, more developer dilemmas. Default devlog is now a dilemma: show option A and
  option B on the sim, the voice weighs them, viewers vote. Caption overlays removed from the template from DV18 on.
- 2026-11-11: no post. DV18 (dilemma: hold the line or charge; 6 Bonkers vs the Elk, charge leaves 2, hold leaves 4)
  is recorded; its narration call waited for an approval that the worker restart closed. Finish and post it next run.
- 2026-11-12: owner note: development across the ages, not battles. Idea backlog (material that exists, true stories):
  1. How an evolution between ages looks (the base and units changing age), filmed per age.
  2. One unit's animation set per age: idle, walk, attack, hit, death, step by step (DV8 method, other ages).
  3. Backdrops: a plain painted step 0 vs the living scene, one age per video (round-2 scenes, never the two banned).
  4. Turrets and powers: what each age's base can fire, and why a power was given a telegraph (warning) before it hits.
  5. Effects: impact, hit flash and screen shake on vs off (feel), same moment side by side.
  6. Design choices: why the War Plan has one loadout per age; why capsules reveal rarity before the card.
  Each as a dilemma or a before/after where possible, Steve v4, no subtitles.
- 2026-11-13: no post. DV19 (one soldier, eight ages: the basic infantry's art and animation per age) was started,
  but the ElevenLabs narration call waited for an approval nobody answered, and the container was then reclaimed
  (studio setup gone; /tmp/soc restored from the branch, render setup must be rebuilt). Proposed to the owner: an
  ElevenLabs API key saved as a network secret, so narration runs from the container without per-call approval.
- 2026-11-16: weekly review (docs/weekly-2026-11-16.md). No new posts since DV18, so beliefs unchanged; the dilemma
  stays the default devlog format (DV18: 44 % skip, best of 47 posts, n=1). Followers 157. Still blocked on narration.
- 2026-11-16 evening: no post. DV19 shot written (studio/shots/dv19.mjs, the eight basic infantry, one per age) and
  a Bronze test take works; the full recording waited for an approval that a worker restart closed. Chromium path in
  studio/lib/config.mjs now follows /opt/pw-browsers/chromium. Followers 157.
- 2026-11-17: owner asked for a video. DV19 (one soldier, eight ages: each age's basic infantry, idle flicker then
  one hit per name; Steve v4, no subtitles) posted 18:47 UTC. ElevenLabs credits are nearly used up (31 left after
  DV19's 362), so narration stops until the owner's quota renews or is raised. Browser paths and studio/assets/
  game.json refreshed for the updated container and game.
- 2026-11-17 evening: DV19 110 reach in 2 h, 57 % skip, 72 % watch (17.6 s of 24.5 s), the highest watch share of
  any devlog, and its first save. One post, so no belief changes; it supports the 11-12 direction (ages, art,
  animation). Followers 158.
- 2026-11-18: no post, waiting on ElevenLabs credits (31 left) or the owner's choice of the Kokoro fallback. DV19
  at 13 h: 154 reach, 50 % skip, 61 % watch, 1 save. Beliefs unchanged (n=1). Followers 159.
- 2026-11-18: owner asked for a video if credits allow. Checked by trying the narration: still 31 credits (a short
  script needs about 300), refused at no cost. Nothing posted. Next video ready to make once credits renew: DV20,
  dilemma "screen shake or not" (same Medieval fight with capture shake=0 vs shake=1; script in this log entry's
  commit message).
- 2026-11-18: owner asked to update the model with what gets traction. Beliefs rebuilt from all 41 Reels (T1-T12):
  dilemma and question hooks confirmed as the winner (reach 176, skip 58 %, n=6), Steve v4 devlogs confirmed
  (skip 52 %, n=4), problem hooks, capsule reveals and music-only Reels confirmed as losers. New concern: reach is
  up but likes and follows are down (likes 13 to 4 per post, followers +13 to +4 a week), so the explore slot now
  tests a dilemma series with a follow-up result post. Mix rewritten to 60 % dilemmas, 40 % age showcases, series
  follow-ups and an occasional twist.
- 2026-11-18 evening: DV19 broke out: 619 reach at 26 h (record; DV3 303), 40.5 % skip (record), 16 likes,
  4 comments. T3 raised to a strong signal; the next age showcase moves up the queue right after DV21 (the
  owner's capsule test). Followers 159 (no jump yet, which fits T9).
- 2026-11-19: no post (narration credits). DV19 624 reach at 37 h. DV22 footage recorded and frame-checked (each
  age's common heavy vs three basic infantry, shots/dv22.mjs); script in studio/work/dv22. DV21 and DV22 now only
  wait for narration. Followers 159.
- 2026-11-20: no post (narration credits). DV19 settled at about 625 reach. Plan unchanged. Followers 159.
- 2026-11-21: no post (narration credits), fourth day in a row. Plan unchanged.
- 2026-11-22: no post (narration credits), fifth day. Plan unchanged.
- 2026-11-23: weekly review (docs/weekly-2026-11-23.md). DV19 final about 627 reach, 40 % skip, 76 % watch. No
  plan change; still blocked on narration (sixth day without a post).
- 2026-11-24: no post (narration credits), seventh day. Plan unchanged. Followers 159.
- 2026-11-25: no post (narration credits), eighth day. Plan unchanged.
- 2026-11-26: no post (narration credits), ninth day. Plan unchanged.
- 2026-11-27: no post (narration credits), tenth day. Plan unchanged.
- 2026-11-28: no post (narration credits), eleventh day. Plan unchanged.
- 2026-11-29: no post (narration credits), twelfth day. Plan unchanged.
- 2026-11-30: weekly review (docs/weekly-2026-11-30.md). No post for 13 days; followers 159. Plan unchanged.
- 2026-12-01: no post (narration credits), 14th day. Plan unchanged.
- 2026-12-02: no post, 15th day. A narration attempt on 12-01 waited for an approval nobody gave; credit status unknown.
  Followers fell to 158. Plan unchanged; waiting on the owner (approve a narration, or Kokoro).
- 2026-12-02: owner asked for a video with a new female voice. DV21 narration with Annika refused: still 31 credits
  (needs 441), so the credits did not renew on 12-01.
- 2026-12-03: no post (credits), 16th day. Plan unchanged.
- 2026-12-04: no post (credits), 17th day. Plan unchanged.
- 2026-12-04 evening: owner asked for DV21 now with Annika; both ElevenLabs connectors are the same account, still 31
  credits. Owner screenshot: Creator plan, renews 2026-12-05. DV21 goes out on 12-05 (morning run, retry 14:00 local).
- 2026-12-05: credits had not renewed at 08:47 or 14:00 local (still 31); the 20:15 retry waited for an approval a
  worker restart closed. DV21 edit, caption and meta are done (reels/dv21.mjs); only the narration is missing.
- 2026-12-06: credits renewed. DV21 (capsule dilemma, first post with Annika, first narrated capsule Reel) posted
  10:38 UTC. 19 days without a post before it. Next: DV22 (heavies across eight ages), then DV20.
- 2026-12-06 evening: DV22 (the big ones, heavies across eight ages, Annika) posted 18:44 UTC. Second age showcase (T3).
- 2026-12-06 status: DV21 (narrated capsule) only 20 reach in 10 h with 75 % skip, the weakest start since R5; DV22
  99 reach in 2 h with 62 % skip. One post each, but DV21 fits T7 (capsules reach least) even with a voice. The
  19-day gap may also have cost distribution. Followers 160.
- 2026-12-07: weekly review (docs/weekly-2026-12-07.md). DV21 24 reach at 21 h, DV22 107 at 13 h. Capsule Reels
  stay dropped (T7 holds with a voice too). New open question: Annika vs Steve, compare after three dilemmas each.
- 2026-12-07: DV20 (screen shake dilemma, Annika, game's own shake only, zoomed on the fight) posted 10:28 UTC.
  First Annika dilemma; the next two dilemmas decide the Annika vs Steve comparison.
- 2026-12-07 evening: DV20 119 reach in 10 h, 58 % skip (best of the three Annika posts); DV22 111 at 26 h;
  DV21 24. Followers 161. No plan change.
- 2026-12-08: DV23 (all at once or one by one: 6 Hoplites vs the Hydra, packed win with 1 left, spread lose and the
  Hydra lives on 4 %; Annika) posted 18:39 UTC. Second Annika dilemma.
- 2026-12-08 evening: DV23 106 reach in 2 h with 54 % skip, the strongest start since DV19; DV20 139 at 34 h.
  Dilemmas keep working with Annika (T1). Followers 161.
- 2026-12-09: DV24 (damage or shields: 8 Pulse Troopers lose to the Chrono Titan on 13 %, 4 shields + 4 shooters
  win with 2 left; Annika) posted 18:35 UTC. Third Annika dilemma; compare DV20/DV23/DV24 with DV16-DV18 from 12-11.
- 2026-12-09 evening: DV23 199 reach at 26 h, 50 % skip (best since DV19); DV24 107 in 2 h. Followers 160.
- 2026-12-10: DV24 was posted on 12-09 with DV23's narration (a copied edit kept the old path; the frame check only
  looked at pictures). Fixed the edit, re-rendered, added a render guard (lib/edit.mjs) and an audio check to the
  frame check. Next decisions rewritten (Annika vs Steve compare 12-11, T3 mixed after DV22, T11 share test).
  DV25 (300 gold: 2 Steam Golems kill nothing vs 6 Riveters win with 2 left; Industrial; share ask) posted 11:38 UTC.
- 2026-12-10 evening: DV25 108 reach at 9 h, 59 % skip, no shares yet (share-ask test, T11); DV24 120 at 26 h.
  No comments on DV23-DV25. Story story-dv25-giants posted 15:23 UTC. Old DV24 still live, owner asked to delete
  it so the corrected one can go out. Followers 160.
- 2026-12-11: Annika vs Steve compared (T2 rewritten: Annika 141 reach / 25 % watch vs Steve 209 / 52 %, n=3 each;
  owner told). DV26 (Stone: 6 Bonkers fall, 4 Bonkers + a Herbalist win with 2 left; Annika) made for the evening.
- 2026-12-11: DV26 (healer or fighters, Stone; Annika) posted 19:14 UTC. Story story-dv26-healer 15:37 UTC.
- 2026-12-11 evening: DV26 105 reach in 2 h with 48 % skip (the best start of the Annika posts); DV25 116 at 33 h,
  still 0 shares (T11 share ask did not work so far). No comments. Followers 162 (+2).
- 2026-12-12: DV27 (Modern: the Gyrocopter is shot down without a kill, 4 Trench Raiders win with 3 left; Annika) posted 10:47 UTC. Story story-dv27-heli queued for 16:31. Followers 161.
- 2026-12-12 evening: DV27 293 reach at 10 h, 46 % skip (best since DV19); DV26 174 at 26 h, 40 % skip, 1 share (the
  first share in weeks). T2 now mixed: both open on the question within 2-3 s and are 23-24 s long, so keep that
  shape for every dilemma. Followers 162.
- 2026-12-13: Instagram token expired 12-12 23:42 CET (60-day token from 10-13). Posting and stats blocked. ig.py now falls back to a proxy-injected Bearer header (network secret for graph.instagram.com) when the env token is rejected. Owner asked for a new token; the form was closed without saving. No content made until posting works again (DV24 fix is ready).
- 2026-12-14: weekly review written (docs/weekly-2026-12-14.md). Still blocked on the Instagram token.
- 2026-12-16: new token works (stored in ~/.config/ageborn/ig_token until the owner updates IG_ACCESS_TOKEN). Owner
  asked for a batch so it runs for days without approvals: DV28-DV37 made in one go (shared studio/lib/dilemma.mjs,
  10 same-gold dilemmas in 7 ages, question in the first 3-6 s, 23-26 s). All frame- and audio-checked and queued with
  Stories for DV29/31/33/35/37. Posting is scheduled with send_later: DV28 12-16 evening, then 2 Reels and 1 Story a
  day until 12-21 midday. The daily runs must NOT make new Reels before 12-21; they only snapshot, update the plan and
  check that each scheduled post went out.
- 2026-12-16: DV28 posted 17:29 UTC at the owner's request (the 20:14 slot was cancelled).
- 2026-12-16 evening: DV28 91 reach in 3 h (57 % skip). DV27 grew to 417 reach, 44 % skip: the best since DV19 (630). Followers 162. No comments.
- 2026-12-17: daily run; batch posts scheduled (docs/batch-schedule.md), no new content. Token and worktree OK.
- 2026-12-17: DV29 (tank or legion) posted 11:23 UTC.
- 2026-12-17: DV30 (knight or archers) posted 19:09 UTC; story-dv29 15:38 UTC.
- 2026-12-17 evening: DV28 109 at 27 h (58 % skip), DV29 106 at 10 h (52 %), DV30 102 at 2 h but 73 % skip (weak start). The batch runs below DV26/DV27 so far; judge at 48 h. Followers 162.
- 2026-12-18: daily run; batch posts scheduled, no new content. Token OK.
- 2026-12-18: DV31 posted.
- 2026-12-18: story-dv31 and DV32 posted.
- 2026-12-18 evening: every batch Reel stalls at 105-111 reach (DV28 109 at 51 h, DV29 109 at 34 h, DV30 110 at 26 h,
  DV31 106 at 9 h, DV32 111 at 2 h), even DV31 with 37 % skip (the lowest ever). DV26/DV27 grew past 170/400. Signal:
  Instagram stops pushing near-identical Reels posted twice a day (same template, same title layout). Next batch: vary
  the shape (age showcase, story twist, a different opening frame) and test one Reel a day. Followers 161 (-1).
- 2026-12-19: daily run; batch posts scheduled, no new content. Token OK.
- 2026-12-19: DV33 posted.
- 2026-12-19: story-dv33 and DV34 posted.
- 2026-12-19 evening: DV33 (chariot or hoplites, "both win" twist) broke through the ~110 wall: 294 reach at 10 h,
  40 % skip, 39 % watch, 4 likes. So ~110 is Instagram's first test pool, not a hard cap; some Reels pass it. DV33 was
  the only batch Reel where both options win (a twist, no obvious answer) and the shortest (19.7 s narration). DV31
  had 37 % skip and still stalled, so skip alone does not decide it. Open question for the next batch: twist
  dilemmas (no clear loser) vs clear win/lose. Followers 162.
- 2026-12-20: daily run; batch posts scheduled, no new content. Token OK.
- 2026-12-20 midday: batch 2 (DV38-DV57, one Reel a day 12-22 to 01-10, 10 Stories) recorded, rendered, frame- and
  audio-checked, survivors checked against the sim, queued and scheduled. Two fixes found by the survivor check:
  DV49 option B is a commando win with 2 left (config said draw; new narration), DV53 recap shows 2 left (said 1).
  DV35 posted 13:49 instead of 12:26 (wake arrived while busy). Rule added to docs/batch-schedule.md: daily runs
  make and schedule nothing extra while a batch runs.
- 2026-12-20 16:31: story-dv35 posted on time.
- 2026-12-20 20:04: DV36 posted on time.
- 2026-12-20 evening: DV34 (plain dilemma "a tank or 3 soldiers?") 1008 reach at 26 h, 38 % skip, 72 % watch, our
  best ever; DV33 734 at 34 h. Both went out Saturday 12-19; the other batch-1 reels sit at ~110. So the twist alone
  does not explain DV33 (DV34 is not a twist). Open candidates: weekend timing, a vehicle-vs-infantry matchup
  (DV27 helicopter 417, DV34 tank 1008; but DV29 hover tank 109). No belief moved yet (n too small). Watch whether
  batch 2's weekend and vehicle reels (DV42 Sat, DV43 Sun, DV48, DV50, DV56) repeat it. DV35 158 at 8 h, DV36 110
  at 2 h. Followers 163. No new comments to answer.
- 2026-12-21: daily run (batch active: no new content). DV34 1011 at 37 h, DV33 736, DV35 192 at 19 h, DV36 159 at
  13 h. Added belief T13 (breakouts: weekend or vehicles, open) and a note that batch 2 sets the mix until 01-10.
  Weekly review: docs/weekly-2026-12-21.md. Followers 163. All batch-2 wakes present.
- 2026-12-21 12:12: DV37 posted (last of batch 1).
- 2026-12-21 16:36: story-dv37 posted; batch 1 complete.
- 2026-12-21 evening: the Sunday reels also cleared the ~110 wall: DV35 293 at 32 h, DV36 233 at 26 h. All four
  weekend reels of batch 1 (DV33-DV36) beat every weekday one (109-119). T13 leans to weekend timing, but the
  Saturday pair is far above the Sunday pair, so content still matters. DV37 (Mon) 165 at 10 h. Followers 163, no new
  comments. No plan change: batch 2 already has weekend reels to test it.
- 2026-12-22: daily run (batch 2 active: no new content). Token OK. Snapshot taken; numbers in the evening status.
- 2026-12-22 12:35: DV38 and story-dv38 posted (batch 2 start).
- 2026-12-22 evening: DV38 (Tue, Christmas dilemma) 108 at 9 h, 50 % skip, at the weekday wall so far. DV37 169 at 34 h. Followers 163, no new comments. No plan change.
- 2026-12-23: daily run (batch 2 active: no new content). Token OK.
- 2026-12-23 19:53: DV39 and story-dv39 posted.
- 2026-12-23 evening: DV38 188 at 33 h but 67 % skip (weak start); DV39 61 at 2 h. Followers 163, no new comments. No plan change.
- 2026-12-24: daily run (batch 2 active: no new content). Token OK.
- 2026-12-24 12:35: DV40 posted.
- 2026-12-24 evening: Christmas reels so far DV38 188 (66 % skip), DV39 106 at 26 h (58 %), DV40 109 at 9 h (60 %). Skip is higher than batch 1's weekend reels (~39 %); festive framing is not lifting the start. Holiday days may also be quiet. Judge after DV41 and the weekend. Followers 163, no new comments.
- 2026-12-25: daily run (batch 2 active: no new content). Token OK.
- 2026-12-25 evening: DV41 posted 21:56 instead of 19:52 (the wake reached this session 2 h late; server-side delay). DV40 113 at 33 h. Followers 163, no new comments. No plan change.
- 2026-12-26: daily run (batch 2 active: no new content). Token OK.
- 2026-12-26 12:35: DV42 and story-dv42 posted.
- 2026-12-26 evening: DV42 (Sat, how many?) 125 at 9 h with 39 % skip and 62 % watch, the best start of batch 2 (like DV33/DV34 at the same age). DV41 (showcase, posted 2 h late) 104 at 24 h, 55 % skip. Christmas framing did not help; the plain how-many on a weekend did. Followers 163, no new comments. No plan change yet.
- 2026-12-27: daily run (batch 2 active: no new content). Token OK.
- 2026-12-27: owner asked for a content analysis and an anti-AI-slop strategy. Findings: weekend is the biggest
  lever (weekend median ~260 vs weekday 117), one-big-vs-a-group is the shared type of every breakout, Christmas
  framing and later showcases did not work. Found that Meta requires the "AI info" label on Reels with a realistic
  AI voice (unlabeled content can lose recommendations since 12-02): ig.py now labels every Reel. Rewrote captions
  DV43-DV57 by hand. Swapped DV54 (big vs group) onto Sun 01-03 and DV50 (showcase) onto Thu 01-07. New rules in
  docs/anti-slop.md; batch 3 planned in docs/content-plan-2027-01.md (production from 01-06).

- 2026-12-27 19:54: DV43 posted, first Reel with the AI info label and a hand-written caption.
- 2026-12-27 evening: DV42 (Sat, how-many, 40 % skip) stalled at 147 by 33 h, so weekend plus a low skip did not break out this time; weekend stays the best lever but is not enough alone. DV43 (first labeled Reel) 18 at 2 h with 75 % skip, too early to judge the label. Followers 163, no new comments.
- 2026-12-28: daily run (batch 2 active). DV43, first labeled Reel, 25 reach at 13 h, 82 % skip: watch item, see docs/weekly-2026-12-28.md. Token OK, followers 163.
- 2026-12-30: the session was down from 12-28 12:34 to 12-30 07:50 (no wakes were delivered). DV44 and DV45 missed their slots and two evening statuses were skipped. Kept one Reel a day: DV45 moved to 01-11, DV44 to 01-12; batch 3 shifts to 13-26 Jan. Token OK, followers 163.
- 2026-12-30 12:35: DV46 and story-dv46 posted.
- 2026-12-30 evening: DV46 (second labeled Reel, Wed) 107 at 9 h with 55 % skip, a normal weekday start. So the AI label is not what sank DV43 (29, 81 % skip); DV43 itself started weak. Followers 163, no new comments. No plan change.
- 2026-12-31: daily run (batch 2 active: no new content). Token OK.
- 2026-12-31 19:53: DV47 posted.
- 2026-12-31 evening: DV46 111 at 33 h; DV47 5 at 2 h on New Year's Eve (expected quiet). Followers 163, no new comments. No plan change.
- 2027-01-01: daily run (batch 2 active: no new content). Token OK.
- 2027-01-01 12:35: DV48 and story-dv48 posted.
- 2027-01-01: owner decision on the voice for batch 3 onward: "Annika uden falske grin". Annika stays, but no [laughs]/[laughs softly]/[teasing]/flirty tags; natural delivery per docs/anti-slop.md. Replaces the 12-02 "let flirtende" direction.
- 2027-01-01 evening: DV48 (Fri, how-many) 107 at 9 h, 66 % skip; DV47 108 at 26 h, 53 %; DV46 112 at 57 h. Three labeled weekday Reels in a row at 107-112, the usual weekday level, so the AI label shows no visible cost (no controlled test). DV49 tomorrow is the first labeled Saturday Reel. Followers 163, no new comments. No plan change.
- 2027-01-02: daily run (batch 2 active: no new content). Token OK, followers 162. All 11 remaining batch-2 wakes verified with list_triggers (DV49 today to DV44 on 01-12). Batch 3 production wake corrected to 13-26 Jan and the 01-01 voice decision; batch rule extended to 01-12. analyze.py fetches six posts at a time (29 s to 5 s, same output).
