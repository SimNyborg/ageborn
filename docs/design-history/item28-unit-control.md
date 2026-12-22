# Queue item 28: lead a troop yourself (design pass)

Date: 2026-12-22. Designer pass for owner queue item 28. Nothing here is built; the repository was read only. No headless runs were made (the brief asked for a low machine load), so every number below is a starting value for the prototype, and every measured number is quoted from DESIGN or the research reports with its source. The owner questions are tracked in `docs/owner-queue.md`; until they are answered, the recommended defaults apply.

Inputs: `CLAUDE.md`; `docs/owner-queue.md` items 12, 28, 34, 36, 42, 45, 51, 52 and 55; `docs/design-history/item12-upgrade-paths.md`, `item42-gold-building.md` and `item45-testudo.md` (format and the prototype gate); DESIGN A1, A2.1, A2.6, A2.7, A2.9.4-A2.9.9, A2.11, A2.12, A2.14, A7.1-A7.4, A9.2, A11, A12, A16.1, A16.2, A16.5, A16.14.1-A16.14.2, A16.28, A17.4-A17.7, A18.2-A18.5, A18.7.5, A18.10, A18.12, A18.17, B2, B3, B5, B6, B10, B12; `docs/ui-plan.md` 4.7; `docs/ui-principles-short.md`; `docs/copy-guide.md`; `docs/signatures/PLAN.md`; `docs/PROGRESS.md`; `docs/research/{depth-benchmarks,a18-classics,genre-peers,aow-deepdive,feel-ux}.md`; the code in `src/contracts/{commands,observation,sim}.ts`, `src/sim/{commands,replay}.ts`, `src/sim/systems/{movement,combat,targeting}.ts`, `src/core/powerReach.ts`, `src/ai/{controller,tiers,book}.ts`, `src/render/{input,camera}.ts`, `src/ui/hud/{model.ts,Hud.tsx,Stance.tsx,Tray.tsx,hud.css,fort.css}`, `src/app/live/{persona,moments,protocol}.ts`, `src/visuals/adapters/atlasMotion.ts`, `src/i18n/*.en.json`, `tools/{sim-cli,proxies}.ts`.

---

## 0. Summary

- **Recommendation: Option A, "Lead".** Tap one of your troops on the lane and you lead it: hold ◀ or ▶ to walk it back or forward (← → on a keyboard) and press **Strike** for a heavy blow. One troop at a time. A 15 s ring empties while you lead and refills at half speed, so you lead in bursts at moments you pick, at most about a third of a match. **Rejoin**, an empty ring or the troop's death hands it back to the army.
- **What a led troop does.** It ignores the stance, walks through its own troops, stands where you leave it and fights whatever it reaches; walking back it goes at 70% pace and starts no attack. Strike makes its next blow at a troop deal ×1.5 and stagger the target (its swing is spoiled, as by a Shove), then reloads for 6 s. No other bonus.
- **The moments it adds:** pull a hurt Legendary out of the fight, step out of an aim line or a power, lead a charge through your own lines, strike a charger or a Legendary at the right moment, hold a rear guard while the army falls back, walk a shield in front of your archers.
- **Decisions, not tapping speed.** DESIGN once rejected free unit control as a click-speed skill (A16.2, A16.28). The ring, sticky inputs (hold a direction; no tap per swing), a Strike with a reload and two gates (the value of leading, the attention gap) keep that concern in check.
- **Fair.** Bots lead by the same commands in a few plays (strike and save from tier III, lead the push and dodge from tier V, spoil an aim and snipe from tier VII), on their delayed observation plus a reaction jitter, holding every input at least 300 ms, on their own small action budget, and they do less macro while they lead. Ranked's found player is that bot, so it leads like a person; its persona comments on strikes and saves with the existing quick chat and never mocks.
- **Deterministic and inert until used.** Five sticky commands (`lead`, `leadMove`, `leadStrike`, `leadFocus`, `leadEnd`). A led troop is never the ranks' melee front, never the power front F, never a formation member and never a closed shell, and it caps no ally; Strike rides the built first-hit and shove paths and never stacks with a charge. No golden moves, so it is a minor `SIM_VERSION` bump plus one new golden.
- **No new always-visible control.** While you lead, the tray's Council and Evolve row turns into the pad, and the stance buttons and the Fort button turn into Rejoin and Strike; the gold, the cards and both powers stay. A cream plume and a cream ground ring mark the led troop for both players.
- **Order:** after the signatures drop 1 switch-on; its prototype beside items 12 and 42's prototype; its build after their rules land, sharing their contract bump where it can.
- **Effort:** about 20-26 agent-days (SIM 5.5, AI 4, UI/HUD 5.5, VIEW and art 4, gates 4.5), starting with a 3.5-day prototype and a written go/no-go.
- **Five owner questions** (section 9).

---

## 1. The goal

### 1.1 In the owner's words

> "Tap a unit on the lane and control it yourself (arrow keys) and attack, for more dynamics." (owner, 2026-10-07, `docs/owner-queue.md` item 28)

The orchestrator's note with it: design first; phones need touch controls (a left/right pad and an attack button); one lane, so movement is forward and back plus an attack or ability; deterministic, replayable sim commands; limits (one unit at a time, maybe a duration and a cooldown or a "hero" card) so it does not dominate; the AI uses it too; balance gates; a clear HUD; it works with stances; prototype and measure before committing.

### 1.2 "More dynamics": what it adds

Today every decision in a battle is a macro decision (A1 pillar 3): which card, save or spend, a turret, research, the stance and its flag, a power, a fort, when to evolve. After the tap a troop walks and fights on its own. Between decisions the player watches, and the genre's players name the cost: "got bored of watching people just repeat what they're doing with bots" (`aow-deepdive.md` 6). Direct control of one unit is among the things players of the genre love most in Stick War (`a18-classics.md`, "Loved"), a game with 100M+ installs (`aow-deepdive.md` 7).

Leading puts the player's hands in the fight for a few seconds at a time, at moments they choose, read from tells the lane already shows (drop 1 adds aim lines, charge trails and raider runs; powers have telegraphs):

| Moment | What the player sees | What they do |
|---|---|---|
| Save | Their Legendary at 15% HP in the scrum | Lead it back behind the front: the enemy misses the bounty (175 gold and 245 XP for a 350-gold card, A18.3) and the troop fights on |
| Spoil an aim | An enemy Belly Bowman's aim line on their War Elephant (A18.17.3) | Walk it out of range: the shot is lost |
| Dodge | A power telegraph (0.5-2.0 s, A2.9.6) around their Heavy | Walk it out of the zone |
| Lead the charge | A front of Bonkers, their Tuskback stuck behind it | Walk the Tuskback through its own troops; the run-up builds and it gores the first enemy |
| Strike | An enemy chariot charging in, or a Legendary in reach | Strike: ×1.5 and the target's swing spoiled |
| Rear guard | Fall back, with the enemy chasing | Lead one Heavy to stand and hold while the rest walk home |
| Shield | Enemy javelins landing on their archers | Walk a Shield Bearer in front of them (Cover works by position) |
| Snipe | An enemy healer behind their front | Lead a shooter, tap the healer, step up until it is in range |

### 1.3 What "done" means (our reading)

1. Tap one of your troops and lead it: walk it forward and back, and strike.
2. It works on a phone in landscape with two thumbs, with one thumb, and on a keyboard.
3. Deterministic commands: replays, goldens and the planned online relay keep working.
4. Bounded: one troop at a time, in bursts; never a chore you must do and never a contest of tapping speed.
5. It fits stances, formations, signatures, the War Council, powers and forts without new exceptions inside them.
6. Bots lead too, by the same rules and like people; so does the found player in Ranked.
7. Readable and satisfying: both players see who is led; every press answers at once; a strike has anticipation and impact.
8. Measured first: a prototype and a written go/no-go before the build.

---

## 2. What exists today

### 2.1 Controls and the HUD budget

- **Keys** (A2.12, A17.4, `ui/hud/model.ts` `keyIntent`, `render/input.ts`): 1-7 train, Backspace cancel, Q W B turrets and mounts, G Council, E Evolve, Space and X the powers, S and Shift+S stance, D fort, L Last Stand, P pause, F speed, **← → pan the camera**, H/Home and J/End jump, Y/N answer a tempo proposal in a live match. Free: A, C, I, K, M, O, R, T, U, V, Z, ↑, ↓.
- **The lane:** a tap goes to the view (turret mounts), a double tap resets the zoom, a drag pans.
- **The ceiling (A16.1):** "The v1 battle HUD is the ceiling ... Anything else must replace a control, not add one." The War Council sheet already replaces the tray while it is open (`ui-plan.md` 4.7).
- **The phone tray as built** (94 px tall; `hud.css`, `fort.css`): the left cluster (100 px: the gold box with the army line, then Council and Evolve, 48 px round each), seven cards, the stance (three 46 px buttons), the Fort button (56), Home and Field (56 each). At 667 px wide: cluster 92, stance buttons 44, Fort and powers 52. Desktop: tray 128, cluster 132, stance 64, Fort and powers 96.

### 2.2 Why DESIGN said no before

A16.2's table has the row "Direct unit control | Rewards click speed (Stick War) | Rejected", A16.28 repeats it, and hero units were deferred for their art cost. The research behind it (`depth-benchmarks.md` 2.5, its source S34): in Stick War: Legacy the player takes control of any unit (a gold star over its head), a controlled unit deals +35% (Generals +25%), and "direct control is fun but is a click-speed skill". The owner asked for it afterwards (2026-10-07), so it is now an owner direction. This design answers the concern rather than the request: limits in time, sticky inputs, a reloading Strike, no flat bonus, gates (5.1). If the owner approves, the lead points A16.2's and A16.28's rows at the new section.

### 2.3 The rules a led troop meets

- **Movement** (A2.7, `sim/systems/movement.ts`): a ground unit advances unless attack 0 has a target in range; it stops at the nearest enemy ahead; soft single file with a three-wide front; an ally ahead caps a mover unless that ally stands still with a longer range; both sides move from pre-move positions.
- **Ranks:** ranged troops keep a share of their range behind their side's melee front and never pass it; a raider is never that front.
- **Stances** (A18.4): Charge; Hold at the flag in [320, 800], walking back at 70%; Fall back to p 200. Bots keep 3 s between stance commands (`AI_STANCE_GAP_TICKS`).
- **Fronts that rules read:** the power front F (A2.9.4, `core/powerReach.ts` `frontP`) sets the Front reach band, and the Field-pad rule reads the second frontmost troop (A16.14.1). Both count trained ground troops only.
- **Signatures and formations** (A18.17): Momentum builds a run-up from forward movement; Cover works by position; Shove staggers (drop 1: no push, the lead's tuning of 2026-12-21); an Aimed Shot is a windup that a stun or knockback spoils; raiders run past shooters; formations are derived every tick from positions; the testudo closes by itself and a stun or knockback drops it.
- **The attack cycle** (`sim/systems/combat.ts`): a knockback cancels a pending windup; the first-hit path carries `bonusBp` and `bonusKb` (charges and first hits, outside the damage cap; Brace ignores it); a shove swing carries the stagger.

### 2.4 The bots' limits

- A7.3: a decision every 2.0-0.5 s, an observation 1,000-300 ms old, 2-12 actions per 10 s by tier, one action per decision (`ai/controller.ts`); no bot reacts faster than 300 ms.
- A7.1: the same commands as the player and a delayed observation of what a human sees.
- Ranked's found player is that bot; its persona (`app/live/persona.ts`) only talks, with a fixed quick chat (`glhf`, `nice`, `wow`, `oops`, `thanks`, `wp`, `gg`), and never mocks.

---

## 3. Lessons from games

Sources are the repository's research reports and their own sources; no new web research was done for this pass.

| Game and mechanic | What works | What goes wrong | Lesson for Ageborn |
|---|---|---|---|
| Stick War: Legacy, control any unit (`depth-benchmarks.md` 2.5, `genre-peers.md`) | One unit in your hands while the army follows stances; named among the genre's best features | +35% damage for the controlled unit makes control a duty; a click-speed skill | Lead one troop; no flat bonus; the value comes from where and when |
| Kingdom Rush heroes (`depth-benchmarks.md` 2.7) | Heroes level up inside a level and spend points on skills; two at once in KR5 | A unit of its own, with art and progression; heroes were sold in some versions | A hero card costs art for every age; letting any troop lead gives the same play |
| Clash Royale Heroes, Q4 2025 (`depth-benchmarks.md`, S4) | One ability button on a card | | A Strike button with a reload is a shape players know |
| The genre classic and its clones (`aow-deepdive.md` 6) | | "got bored of watching" | Give the hands a job in the fight, in short bursts |
| Ageborn's own stances (A18.4.2) | No stance cooldown, and toggling gains nothing, because engagement freshness removes the payoff; the gates prove it | | Remove the payoff of spamming instead of slowing the input |

**What makes direct control fun or degenerate here:**
1. Fun: a visible problem with a physical answer (an aim line you step out of, a power you dodge, a Legendary you save).
2. Fun: your troop is marked and moves the moment you press.
3. Degenerate: kiting (shoot, step back, shoot) and hit-and-run charging, if moving costs nothing.
4. Degenerate: a led troop as a movable hold line, or as a way to drag the power front or the ranks forward.
5. Degenerate: a flat bonus that makes leading a duty, and bots that lead perfectly.
6. Phones: two thumbs, small troops in a crowd, and a tray that is already full.

---

## 4. Options

### 4.0 Rules every option keeps

1. Bots use the same commands and see only the delayed observation; difficulty changes how they lead, never the rules.
2. Sticky commands: a direction holds until changed, so the sim never needs input every frame and a replay stays small.
3. Content is data; integer maths; new state is hashed only once used; nothing acts until a command uses it.
4. No new always-visible control; lead controls replace tray controls only while you lead.
5. Art through the ArtProvider and the manifest; the sim owns all timing.
6. Our own words: **Lead**, **Strike**, **Rejoin**, the **plume**. Not "Command" (the War Council's fourth track), not "Hero" (no hero card exists), not "crest" (the capsule's Legendary crests).

### 4.1 Option A: Lead, one troop in bursts (recommended)

**Idea.** Tap one of your ground troops: you lead it. A 15 s ring empties while you lead and refills at half speed (full again 30 s after it emptied); a lead needs 3 s on the ring to start. One troop per side at a time; tapping another switches at once. The led troop ignores the stance, walks through its own troops, stands where you leave it and fights what it reaches; walking back it goes at 70% pace and starts no attack. **Strike** arms its next blow at a troop: ×1.5 and a stagger, then a 6 s reload. Rejoin, an empty ring or death ends the lead, and the troop follows the stance again from where it stands.

- **Phone (844 × 390):** tap a troop (a generous picker, 6.10). The camera eases to it and the tray changes in two places for the lead: the Council and Evolve row becomes ◀ ▶, and the stance buttons and the Fort button become Rejoin and a big round Strike. The left thumb rocks on the pad, the right thumb strikes; the cards and both powers stay where they were. Tap an enemy to make it the target; tap your led troop or Rejoin to stop.
- **Desktop (1280 × 720):** click a troop, or C (or ↑) for the frontmost one; ← → walk, A or ↑ strikes, C or ↓ rejoins, a click on an enemy makes it the target. The arrows pan the camera only while you do not lead; while you lead, the camera follows the led troop.
- **Commands:** `lead { side, id }`, `leadMove { side, dir: -1 | 0 | 1 }`, `leadStrike { side }`, `leadFocus { side, id }`, `leadEnd { side }`; the sim keeps the direction until it changes (6.3).
- **Stances, formations, signatures, War Council:** the led troop steps out of the stance, the ranks, the file's spacing and its formation, and keeps its card's rules: its Momentum builds from its own moves, its Cover covers whoever stands behind it, its shove, aim, raid and War Cry work as written; a led legionary opens its shell and cannot close it. Research picks fixed at spawn apply as usual. The army keeps its stance, so "Hold, then lead one troop out as bait" and "Fall back behind a rear guard" become real tactics (6.5).
- **Balance, what stops it and what it costs:** the ring caps leading at about a third of a match; backing at 70% means an equal-speed chaser catches it, and it cannot attack while backing, so kiting has a price; a press on the pad spoils a swing under way, so "start a swing, then step away" fails; Strike reloads for the side, so switching troops gives no extra strikes; Strike never stacks with a charge or a first hit and never multiplies damage to bases or forts; the led troop caps no ally, so it is never a movable hold line; it is never F or the ranks' front, so leading a troop forward neither stretches your power reach nor pulls your archers along. The cost is attention: on a phone the Council, Evolve, stance and Fort controls are out of reach while you lead, and a led troop stands still while the army moves on.
- **Bots:** a few plays by tier with human limits on reaction, holds and budget, and less macro while leading (6.8).
- **The online preview:** the found player is that bot, so it leads at human moments, sometimes late, sometimes badly; its persona says "nice" or "wow" after your best strike or save and "oops" when its own leader falls (6.9).
- **Readability and feel:** a cream plume sways over the led troop's HP pip and a cream ring lies under it, seen by both players; its HP bar stays shown; the take, the lean into each step, the strike's coil and impact and the release each have their beat (6.11).
- **Effort:** about 20-26 agent-days (section 8).

### 4.2 Option B: Free lead (Stick War style)

**Idea.** Tap any troop and lead it as long as you like; switch freely; no ring. To make leading worth the attention a led troop deals +25% damage (Stick War gives +35%), plus the same Strike.

- **Phone and desktop:** the same pad, Strike and Rejoin, but the tray stays changed for most of the match, so the Council, Evolve, stance and Fort controls are away for long stretches; the alternative is a pad with room of its own, which breaks the HUD ceiling.
- **Commands:** as A, without the ring.
- **Stances, formations, signatures, War Council:** as A.
- **Balance:** a permanent fourth fighter at the front and a permanent +25%; kiting and saving without a time limit (more stalls); leading becomes a duty for every player, and the attention tax A16.2 measured (1 s against 3 s decisions: 13% against 3%) grows.
- **Bots:** to keep up, bots lead all match: at the top tiers a perfect micro unit, at the low tiers a weak one, and either way it reads as a machine.
- **The online preview:** a found player who steers a troop every second of a 7-minute match does not look like a person.
- **Readability:** as A, but a plume on screen all match loses its meaning.
- **Effort:** about 19-24 agent-days (no ring; more gates and AI).

### 4.3 Option C: Rally a small group

**Idea.** Tap a troop: it raises the rally, and its neighbours (the formation pass's links: own ground troops in the file within 48 lu, up to six) form its band. The pad moves the band as one block that keeps its spacing and its formations; the button is **Charge!**: the band surges 60 lu and each member's next blow is ×1.25 with a stagger, reload 10 s. The same ring as A.

- **Phone and desktop:** as A, with Charge! in place of Strike; a faint band under the members shows who follows.
- **Commands:** `rally { side, id }` (members fixed at the call), `rallyMove`, `rallyCharge`, `rallyEnd`.
- **Stances, formations, signatures:** the best fit for formations (a Shield Wall or a Phalanx walks forward as one), but it is a movable Hold line carried anywhere, which A16.28 rejected as a turtle tool and another control, and held balls already run hot (`flag_ball`, and the long-range ball that wins 78% against tier VII on live content, A18.17.14 G5's reading).
- **Balance:** a band that steps out of a power together breaks the assumption under the cap and screen rules (A2.9.5); ball micro; stalls.
- **Bots:** rally on a push, Charge! at contact; simple to write.
- **The online preview:** reads well (a player pushing a group).
- **Readability:** medium: which troops follow is less clear than one marked troop.
- **Effort:** about 24-30 agent-days (group movement is new sim work; more gates).

### 4.4 Other ideas weighed

| Idea | Why not |
|---|---|
| A hero card per age that you lead (the queue's "hero" card) | 8 (later 13) new models and a slot or tray card of its own; A16.28 deferred hero units for their art cost; any troop leading gives the same play. Kept for later (6.20) |
| Lead only Epics and Legendaries | Locks a way to play behind rare cards, the reason A16.28 rejected a Mythic tier with its own power; new players could not use it |
| Tap Attack for every swing | Tapping speed; bad on phones; bots would be perfect at it |
| Hold Attack to fight | Always held, so no decision; the troop stands idle whenever the thumb leaves to train |
| A Field power "Rally Cry" | Uses a power slot and is a buff, not control |
| Lead fliers | Fliers ignore blocking, so a led gunship could hover anywhere; later, with rules of its own |
| A flat bonus while led (+35%, Stick War) | A duty, not a choice; kept only as a lever (6.18) |
| Toggle the testudo by hand | Item 45 rejected it; a led legionary simply leaves the shell |

### 4.5 Side by side

| | A: Lead (one troop, a ring) | B: Free lead | C: Rally a group |
|---|---|---|---|
| The owner's ask: tap a unit, control it, attack | yes | yes, literally | partly: a group |
| Moment-to-moment play | in bursts you choose | all match | in bursts |
| Risk of a tapping-speed contest (A16.2) | low | high | low |
| Phone HUD | two tray groups swap for up to 15 s | swapped most of the match | as A |
| Bots and the found player | a few plays with human limits | must lead all match | rally on pushes |
| Balance risk | medium: saves, kiting, a fourth fighter | high: unbounded | high: ball micro, mass dodges |
| Formations and signatures | the led troop steps out of them | as A | the band keeps them |
| New sim work | five commands, a ring, movement and attack overrides | as A, no ring | a moving band |
| Effort (agent-days) | 20-26 | 19-24 | 24-30 |

---

## 5. Recommendation

### 5.1 Why Option A

1. **It is what the owner asked for:** tap a unit, steer it with arrows or a pad, attack. Its limits are the ones the queue note suggests (one unit, a duration and a cooldown).
2. **It adds moments, not a second job.** The ring turns leading into bursts at moments you pick; the rest of the match stays the macro game the gates are tuned for.
3. **It answers the old "no" (A16.2):** no tap per swing (directions are held, Strike reloads), no flat bonus, the same human limits for bots, and two gates: the value of leading (+2 to +8 points, not more) and the attention gap.
4. **It fits the built rules through exclusions that already have precedents:** a raider is never the ranks' front, summons are never F, forts stand outside the file and the formations, a stun drops the testudo.
5. **It is fair on a phone:** two tray groups swap for at most 15 s, and nothing new stands on the lane band.
6. **It leaves room for later ideas:** a Command-track pick that improves leading, per-age plumes, leading fliers, hero cards, a gamepad for item 36's apps.

---

## 6. The rules (DESIGN style; a new A18.18 "Lead a troop" if the owner approves)

### 6.1 Numbers (`economy.lead`, starting values for the prototype)

| Property | Value | Why |
|---|---|---|
| Ring | **15 s** full; empties 1 s per s while leading; refills at **half speed** (`refillBp` 5,000: empty to full in 30 s); starts full | Bursts of up to 15 s, at most one every 45 s: about a third of a match |
| Start minimum | **3 s** on the ring (a switch needs none) | No flicker leads |
| Strike | Arms the next attack-0 swing that starts on a troop: ×**1.5** (`strikeBp` 15,000) on the first-hit path, plus a **stagger** (the shove path, knockback 0) | A visible heavy blow with a purpose: it spoils a swing, an aim or a charge swing |
| Strike rules | ×1.5 applies to every troop, braced ones included; when the swing is also a charge or a first hit, the larger multiplier that applies to the target is used, never both (Brace still ignores the charge part); the strike waits while the target is the base or a fort; a swing cancelled by a stun, a knockback or a pad press loses it | No stacking, no base races, no free strikes |
| Strike reload | **6 s** from the strike swing's start; it belongs to the side, not the troop | 2-3 strikes in a full lead; switching gives none extra |
| Walking back | **70%** of its pace (`backBp` 7,000, as the Hold walk-back); starts no attack | An equal-speed chaser catches it; no shooting while backing |
| A press on the pad | Cancels a windup under way, as a knockback does; the cooldown is spent | No "swing, then step away" |
| Forward | Full pace; stops at the first target in range (a shooter with a focus: when the focus is in range, or an enemy comes within 30 lu) | Advance and fight |
| No input | Stands and fights whatever is in reach | Never worse than an idle troop |
| After the lead | Follows the stance from where it stands; an armed strike disarms | It rejoins the army |
| Unlock | War Path Bronze L2 first clear, or 300 best trophies; `MatchConfig.lead` is the same for both sides | Progressive (U7); both sides play the same rules |

### 6.2 Who can be led

Any own **ground troop on the lane**: trained, Vanguard and summoned ones alike. Not fliers, forts or a camp's levies (they always march), and not a troop in the middle of a leap. One per side.

### 6.3 Commands and rejections

All five are sticky state changes, applied in B3 step 1 like every command and recorded in the replay.

| Command | Does | Rejections, in order |
|---|---|---|
| `lead { side, id }` | Leads own troop `id` (switching if another is led); the direction resets to 0; emits `leadStarted` | `badCommand`, `leadLocked` (the match switch is off), `leadNoUnit`, `leadNotOwn`, `leadCannot` (air, fort, levy, mid-leap), `leadSame`, `leadRing` (not leading and less than 3 s on the ring) |
| `leadMove { side, dir }` | Sets the direction: −1 back, 0 stand, 1 forward; a non-zero direction cancels a windup under way | `badCommand`, `notLeading`, `leadSameDir` |
| `leadStrike { side }` | Arms the strike; emits `strikeArmed` | `badCommand`, `notLeading`, `strikeReloading`, `strikeArmed` |
| `leadFocus { side, id }` | Prefers enemy `id` as the target (−1 clears) | `badCommand`, `notLeading`, `leadNoUnit`, `leadNotFoe` |
| `leadEnd { side }` | Rejoin; emits `leadEnded { reason: 'rejoin' }` | `notLeading` |

The HUD coalesces pad input (one `leadMove` per change of direction; key repeat ignored), so a full lead costs about 4-12 commands. A blurred window or a hidden page sends `leadMove 0` (through the input's existing blur handler).

### 6.4 Sim changes and the B3 order

| Step | Change |
|---|---|
| 1 | The five commands |
| 4 | The ring: −1 tick per tick while leading, `refillBp` otherwise (an integer remainder carries); at 0 the lead ends (`leadEnded { reason: 'ring' }`). The strike reload is a tick |
| 6 | The formation pass skips a led troop (it neither links nor bridges a link); its formation bonuses are 0 |
| 8 | A led troop with direction −1 starts no attack, and any non-zero direction cancels its pending windup. Targeting prefers the focus when it is a valid candidate in range. An armed strike marks the next attack-0 swing at a troop (`attackStarted.strike`); at impact it uses the first-hit path (6.1's larger-applies rule) and the shove path (the stagger) |
| 13 | No new damage step: the strike rides the built `bonusBp` and `shove` fields of the impact |
| 14 | A led troop's death ends the lead (`leadEnded { reason: 'died' }`) |
| 15 | A led troop's want comes from its direction (6.1). It ignores the stance, the ranks, the follow rule, the Long range close-up and every ally cap, and caps no ally; enemy blocking, symmetric resolution, slows, stuns, the Siege march and the lane clamp apply as usual. The ranks' melee front and `frontP` (A2.9.4, A16.14.1) skip it. A led legionary's shell drops to open on the lead's tick and never starts closing while led |

Cost per tick: one troop per side, O(1) on top of today's passes.

### 6.5 How a led troop meets the other rules

| Rule | While led |
|---|---|
| Stance (A18.4) | Ignored; the army keeps its stance; after the lead the troop follows it again |
| The file and the three-wide front (A2.7) | Walks through its own troops and caps none; at the contact it fights beside the front rank (a fourth fighter while it leads, measured by `lead.value`) |
| Ranks | Never its side's melee front (as a raider); a led shooter may stand ahead of its melee, at its own risk |
| The power front F and the Field-pad front | Never counted (`FrontCandidate.led`), so leading a troop forward stretches no power band and opens no Field pad |
| Momentum | The run-up builds from its forward moves as written; backing or standing empties it; the strike never stacks with the charge swing |
| Cover, Shield Wall | Its Cover works by position, for whoever stands just behind it; it is no Shield Wall member |
| Shove, Shatter, Hardened | As written; a strike that is also a shove swing staggers once. Shove troops keep their identity: they stagger every third swing, all match, by themselves |
| Aimed Shot | Its aim is a windup, so walking spoils it |
| Raider | As written: it runs past shooters, and melee troops and forts stop it |
| War Cry, aura, heal, summon | As written, on their own triggers |
| Leap and pounce | Their own trigger and cooldown; the pad does nothing mid-leap; a leaping troop cannot be taken |
| Formations | Never a member |
| Testudo | Opens at once, cannot close while led, and is out of its group's links; the others close without it |
| Squads | One member is led; the others are unchanged |
| War Council | Picks fixed at spawn apply; War Horns read the side's stance, as today |
| Powers | Hittable, eligible and soaking caps like any troop; a buff may pick it; never F |
| Forts | Walks through its own; attacks enemy forts by the normal targeting and the contact cap; a strike waits while the target is a fort |
| Last Stand, bounty, XP, the falling gate | Unchanged |
| Evolve | It stays led through the Ascension and into the new age |
| Live matches | The same rules; no global freezes (A12) |

### 6.6 State, observation, events and stats

- **`SideState.lead`** (hashed only once the side has led): `{ id, dir, ring, ringRem, strikeReadyTick, armed, focusId, used }`.
- **`MatchConfig.lead?: boolean`** (absent = off, so every old config, replay and golden is untouched).
- **`economy.lead`** (6.1), compiled to ticks; also in the frozen fixture copy that the new golden plays.
- **Observation:** `me.lead: { ringTicks, strikeReadyTick, led: { id, dir, armed, focusId } | null } | null` (null when the switch is off); `foe.lead: { id, armed } | null` (the plume and the weapon's glow are on screen; their ring and focus are not); `units[].aimingAt?: number` (an aim line is on screen, A18.17.3; read by the bots' spoil play).
- **Events:** `leadStarted { side, id, prevId }`, `leadEnded { side, id, reason: 'rejoin' | 'ring' | 'died' | 'switch' }`, `leadMoved { side, id, dir }`, `strikeArmed { side, id }`, `attackStarted.strike`, `hit.strike`.
- **`HudModel`:** `me.lead` (unlocked, ring seconds, can start, strike seconds, armed, the led id, direction, focus) and `foe.lead` (the led id).
- **`MatchStats`:** leads, seconds led, strikes, strike kills, saves (a led troop worth 150 gold or more at or under 25% HP still alive 8 s after its lead ends).

### 6.7 SIM_VERSION, goldens, replays and saves

- **Inert until used.** No golden leads, and a side's lead block is hashed only after its first accepted `lead`, so every golden keeps its hash: a **minor** bump by the F3 policy on whatever version is current when it lands (for example 11.2.0 if items 12 and 42 take 11.1.0).
- **New golden** `NN-lead.json` (the next free number after items 12 and 42) on a fixture copy with `economy.lead`. It plays: a lead taken and switched; forward through own troops to the contact (the fourth fighter); standing and fighting; backing at 70% with no attack started; a pad press cancelling a windup; a strike armed during a cooldown landing on the next swing; a strike on a charge swing (the larger applies); a strike on a braced troop; a strike waiting at the base; the reload; a focus on a back-line troop; a led legionary opening and staying open; a led Shield Bearer covering with no Shield Wall; a led shooter ahead of its melee with the ranks unmoved; F and the Field pad unmoved; a stunned led troop; the ring running out; death ending the lead; the switch off rejecting `lead`.
- **Counters:** `counters.json`'s input hash includes `SIM_VERSION`, so it is regenerated; the duels do not lead, so no value moves.
- **Content hash:** it changes when `economy.lead` lands (best together with items 12 and 42's content); replays recorded before keep their result card, labelled "Recorded on an older build" (D8).
- **The online relay** (A18.10): commands are sticky and few, and the relay's frames every 2 ticks carry them; no relay change.
- **Saves:** one additive setting, `settings.tapToWalk` (default false), in the next SaveDoc version (additive and idempotent, like the narrator's v16); first-seen flags in `SaveDoc.flags`; the unlock is read from War Path progress and trophies, so no new field.

### 6.8 The AI (WP3)

Same commands, the same delayed observation, AI labels unchanged.

**A lead driver** (`src/ai/lead.ts`, new) beside the brain:
- A lead starts only at a normal decision, when a play scores over the tier's bar. The driver then re-reads the (delayed) observation every `leadStepMs` and sends at most one lead command per step.
- **Human limits:** every direction is held at least 300 ms (plus a seeded 0-100 ms); every lead command waits the snapshot delay plus a seeded reaction (`leadReactMs`); lead commands draw on a separate budget (`leadActionsPer10s`), so leading never starves macro; and while a lead runs the macro decision interval is ×1.25 (the attention a person pays).

**Plays** (public information only):

| Play | When | What | Tiers |
|---|---|---|---|
| Strike | An own troop in contact with an enemy worth 150+, a charging troop, an aiming troop or a Legendary | Lead it, stand, Strike, rejoin after the swing | III-IV on reload; V+ timed (a charger in reach, an aim under way, a kill) |
| Save | An own troop worth 150+ at 30% HP or less, in contact, with an own troop behind to take its place, and an own healer within 200 lu or its turret cover within reach | Walk it back until no enemy is within 80 lu, then stand; rejoin when the ring runs low | III+ |
| Lead the push | The push gate passes, the side Charges, and its best Heavy, Epic or Legendary is not at the front | Walk it through its own troops to the contact, strike on reload, rejoin at 40% HP or when the ring runs low | V+ |
| Dodge | A visible power telegraph whose zone holds an own troop worth 150+ that can walk out before the impact, after its reaction | Walk it out by the near edge, stand, rejoin after the impact | V+ |
| Spoil an aim | An enemy aim (`aimingAt`) on an own troop that can leave its range and leash before the shot | Walk it back out of range | VII+ |
| Snipe | An own shooter, and an enemy support, Long range troop or aimer behind the enemy front within its range + 120 lu, while its own front holds | Lead it, focus the target, step up until in range, back off when an enemy melee comes within 60 lu | VII+ |
| A first try | Now and then (one ring in three) | A random troop forward and Strike on reload: a person trying the new toy, which costs the bot more than it gains | 0-II only |

**Tier columns** (`tiers.ts`; in-between tiers interpolate as in A7.3):

| Tier | Plays | `leadReactMs` (on top of the snapshot delay) | `leadStepMs` | `leadActionsPer10s` | Strike timing |
|---|---|---|---|---|---|
| 0, I | a first try only | 400 | 500 | 2 | on reload |
| III | Strike, Save | 300 | 400 | 4 | on reload |
| V | + Lead the push, Dodge | 220 | 300 | 6 | timed, ±150 ms |
| VII | + Spoil an aim, Snipe | 150 | 300 | 8 | timed, ±100 ms |
| X | all | 100 | 250 | 10 | timed, ±60 ms |

The fastest bot reacts in 400 ms or more (its 300 ms snapshot plus 100 ms), above A7.3's 300 ms floor. At tier X a bot's total stays near two commands a second (12 macro and 10 lead actions per 10 s at most), which a person leading can match.

**Mistakes** (tier-scaled, joining A7.2's list): leads into turret range; walks a troop ahead alone; strikes a braced troop; rejoins too early; leads the wrong troop.

**Generals' styles** (`personalities.ts`): Captain Kettle leads the push every time; Mama Moss saves and dodges; Baroness Ledger saves her expensive troops; Sgt. Boomsworth snipes with Long range troops; Rook strikes chargers and spoils aims; Madame Tempest dodges powers and strikes into her War Cries; The Warden does all of it; Pip Quickstep only tries it; Echo of You plays the Balanced brain.

**Answering a leader** (V+): an enemy led troop standing more than 150 lu ahead of its own front counts ×1.5 in the bot's power and strike values (it is exposed); nothing else is special.

### 6.9 The online preview (Ranked's found player)

- The found player is the bot matchmaking picked (A7.1), so it leads by 6.8: at human moments, with human delays, now and then badly. Nothing in the persona changes how it plays (A7.1: the preview is presentation only).
- Its persona (`app/live/moments.ts`, `persona.ts`) gains two moments both players can see: `strike` (a strike that kills or lands on an Epic or Legendary) and `save` (the save of 6.6). It answers with the existing quick chat on its rate limits: "nice" or "wow" for the player's (friendly and sporting temperaments most often), "oops" when its own led troop falls, never a laugh at the player.
- Settings › About and For parents keep "All opponents are AI."

### 6.10 HUD and input

**Taking the lead:**
- **Touch:** a tap on the lane picks the own ground troop whose drawn body, grown by 12 px, holds the point (the one drawn in front wins), else the nearest own troop within 32 px of the tap inside the unit band (from 80 px above the ground line to 10 px below it). The pick shows a cream preview ring on `pointerdown` (U12), and the lead starts on release. A press that becomes a drag pans and leads nothing. Mounts keep priority. A tap that leads is used up (no double-tap reset).
- **Mouse:** hovering an own troop that can be led shows a cream outline ("Click to lead" the first three times); a click leads.
- **Keys:** C leads the frontmost troop (or rejoins while leading); ↑ leads the frontmost troop when not leading.
- **Denied:** the troop flashes a grey ring and the reason shows by the stance group: "Lead in 2 s", "That one can't be led", "No troop on the lane".

**While leading**, the tray swaps two groups in place (180 ms, as the Council sheet does), and their widths add up to the same total, so nothing else moves:

```
844 x 390 phone (750 usable), not leading: as built, plus the lead pip
+--------------------------------------------------------------------------------------+
| top band and minimap as today                                                        |  68
|                                                                                      |
|    i  i  r  r  h  >>>                                     <<<  h  i  i  r            |  lane 207
|                                                                                      |
+--------------------------------------------------------------------------------------+
| (o)640 +6/s  .---.---.---.---.---.---.---.   .---o---.    .--.  .---. .---.          |
| Army 32/60   |50 |75 |150|100|110|200|75 |   |Bk|Hd|Ch|    |Ft|  |Hm | |Fd |          |  94
| (Cn)  (Ev)   '---'---'---'---'---'---'---'   '--'--'--'    '--'  '---' '---'          |
+--------------------------------------------------------------------------------------+
  o: the 16 px plume pip on the stance group's top edge (cream: a lead can start; a ring: refilling)

844 x 390 phone, leading
+--------------------------------------------------------------------------------------+
| top band and minimap as today; the led troop's minimap dot wears a cream ring        |  68
|                     plume                                                            |
|    i  i  r  r     [ H ]=>    i  i        <<<  h  i  i  r         (the led Heavy)     |  lane 207
|                 ((cream ring))                                                       |
+--------------------------------------------------------------------------------------+
| (o)640 +6/s  .---.---.---.---.---.---.---.   .---.   .--------.   .---. .---.        |
| Army 32/60   |50 |75 |150|100|110|200|75 |   |Rej|   ( STRIKE )   |Hm | |Fd |        |  94
| [ < ][ > ]   '---'---'---'---'---'---'---'   |11s|   '--------'   '---' '---'        |
+--------------------------------------------------------------------------------------+
  the pad: where Council and Evolve were      Rejoin and Strike: where the stance and Fort were

1280 x 720 desktop, leading (tray 128)
+-------------------------------------------------------------------------------------------------+
| (o)640 +6/s     .----.----.----.----.----.----.----.    .----.   .----------.   .-----. .-----. |
| Army 32/60      | 50 | 75 |150 |100 |110 |200 | 75 |    |Rej |  (  STRIKE  )  | Home| |Field| |
| [ < ]  [ > ]    |  1 |  2 |  3 |  4 |  5 |  6 |  7 |    | C  |  (  A or ^  )  |Space| |  X  | |
|   <-     ->     '----'----'----'----'----'----'----'    '----'   '----------'   '-----' '-----' |
+-------------------------------------------------------------------------------------------------+
```

| Size | Pad (in the left cluster) | Rejoin | Strike | Check |
|---|---|---|---|---|
| **844 × 390** (tray 94; cluster 100, stance 3 × 46, Fort 56) | the gold box (44) stays; ◀ ▶ 48 × 48 each, 4 px apart, in the Council and Evolve row (44 + 48 − 5 = 87 px tall, as today) | 46 × 56, in the first stance button: the lead's ring around the plume icon, the seconds under it | 84 px round, centred in the space of the other two stance buttons and the Fort button (about 158 px); 76 px with no Fort card | the swapped groups keep their widths, so `scrollWidth = clientWidth` holds |
| **667 × 375** (tray 94; cluster 92, stance 3 × 44, Fort 52) | ◀ ▶ 44 × 48 each, 4 px apart (44 is U5's rare minimum) | 44 × 56 | 72 px round in about 150 px | as above; the cards keep their 44 px floor |
| **1280 × 720** (tray 128; cluster 132, stance 3 × 64, Fort 96) | the gold box (56) stays; ◀ ▶ 62 × 60 each, 8 px apart, key badges ← → | 64 × 64, badge C | 104 px round, badge A or ↑ | as above |

- Strike is the lead's primary action: the gold "go" face (U10), a reload ring with the seconds, and a steady glow while armed. Rejoin is slate. The pad buttons press on `pointerdown` and track one pointer, so a thumb slides from ◀ to ▶ without lifting.
- If Evolve becomes ready during a lead, Rejoin wears a small, still Evolve glyph; one tap on Rejoin brings the tray back with Evolve glowing. E, G, S and D keep working on a keyboard. Taking the controls away is the player's own choice, at most 15 s long and undone by one tap, which is why it does not break U19.
- Tapping an enemy focuses it (a small cream reticle only the leader sees); tapping the led troop or Rejoin ends the lead; tapping another own troop switches.
- **Camera:** follow targets the led troop's drawn x with a quarter of the view ahead of it; a manual pan yields as today, but follow returns after 2 s instead of 5 s; the arrows move the troop, not the camera; if the player pans the led troop off screen, an edge badge with the plume icon ("Your leader") brings it back on a tap (A17.5's badge rules).
- **Top band and minimap:** no change except a cream ring on the led troop's minimap dot (both sides).
- **Nothing stands on the lane band** (A9.2): the pad and Strike are tray controls; the plume and the reticle are marks in the world.

**Keyboard and mouse map** (joins A2.12):

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Lead a troop | Tap or click it | C (the frontmost); ↑ when not leading |
| Walk back / forward | Hold ◀ / ▶ | Hold ← / → |
| Strike | Strike | A or ↑ |
| Target an enemy | Tap or click it | none (the troop picks its own target) |
| Rejoin | Rejoin, or tap the led troop | C or ↓ |

### 6.11 Feel: the mark, anticipation and impact

Everything here is view-only and seeded from match data (A12); the sim owns the timing.

| Beat | Look and motion | Sound and touch | Reduce motion | Lite |
|---|---|---|---|---|
| Take | The troop dips 90 ms (0.94 / 1.06 about its feet) and rises with its weapon up; the plume drops in from 24 px above with an overshoot (220 ms, ease-out-back); a cream ring ripples out from its feet to 1.6× and settles (300 ms); a few dust motes; the camera eases to it (350 ms); the tray swaps (180 ms) | `lead_take` (an age-flavoured horn or call, 0.4 s); haptic tick 8 | The plume and ring fade in (150 ms); the camera eases in 150 ms; the tray cross-fades | No motes, no ripple |
| Walk | On the press, not the sim tick (so a 50 ms offline or 200 ms online delay still reads as instant): a 4° lean into the step (80 ms) and dust from the back foot; on release a 60 ms settle and a small skid. Backing plays the walk clip backwards with a guard lean, facing the foe; a led troop never turns round (the Fall back turn in `atlasMotion.ts` is skipped) | `ui_pad` tick on the button | No lean, no skid | No dust |
| Strike armed | The weapon holds a steady cream glow at its tip anchor (no blinking, U15); the button's face brightens | none | as is | as is |
| Strike | The heaviest attack variant (the one a shove swing plays) with a deeper coil inside the same windup; at impact the heavy-tier hold (attacker 45 ms, victim 70 ms), a cream burst with 6-8 shards over the contact spark, a 2.5 px kick along the blow, and the victim's stagger reel | `lead_strike` layered on the hit; haptic thump 18 | Hit-stop ×0.5, no kick, the burst fades | Half the shards |
| Reload | The button's ring sweeps 6 s; at ready a soft tock and a brighter face (no flash) | `lead_ready` | as is | as is |
| Ring low | Under 3 s the Rejoin ring turns amber and stays so | none | as is | as is |
| End | The plume folds (180 ms, a small spin) and the ring melts into motes; the troop nods once and rejoins; the tray swaps back | `lead_end` (a soft drum tap) | Fades | No motes |
| Death while led | The plume tumbles down with the body and fades with it | a short low horn | as A12's die rule | as is |
| The opponent's lead | The same plume and ring on their troop (the ring keeps the enemy's diamond shape) | their strikes sound the same | | |

**The plume** (`fx.lead_plume`): a plume on a short stem 8 px above the HP pip (18 px tall on a phone, 24 on desktop), cream with a thin band in the side's team colour and a dark outline (the fill darkened 45%, A11), two-tone cel shading with one highlight. It sways ±6° on a 2 s cycle and swings with follow-through when the troop starts or stops. Cream passes the colour rule. It is not a flag (the Hold flag stands over the front) and not a star (Stick War's mark). Per-age shapes come later (a feather, a horsehair crest, a plume, a cockade, a light fin), through the manifest with the generic plume as the fallback. The led troop's HP bar shows at all times, and A18.17.1's single state icon stays under the plume.

### 6.12 Accessibility

- **Keyboard:** every lead action has a key (6.10), and the arrow cluster alone plays it with one hand: ↑ leads the front troop or strikes, ← → walk, ↓ rejoins.
- **One-handed touch:** Settings › Controls › **Tap to walk** (default off): one tap on ◀ or ▶ starts walking, a second tap on it stops, a tap on the other arrow turns; Strike and Rejoin are taps anyway. The sim needs nothing new, since directions are sticky.
- **Targets:** pad buttons 48 px (44 at 667 px wide), Strike 72-104 px, Rejoin 44-64 px; the picker gives every troop an effective target of 56 px or more.
- **No colour alone:** the plume is a shape, the ring keeps the circle and diamond, and every ready state pairs a ring with seconds or an icon.
- **Reduce motion and Lite:** 6.11; the plume and the ring always stay.
- **Screen readers:** the pad, Strike and Rejoin carry i18n labels ("Walk back", "Walk forward", "Strike: a heavy blow", "Stop leading").
- **Haptics:** behind the Vibration setting (U21).

### 6.13 Strings

English now; Danish with the translation pass. The copy guide applies: verbs on buttons, sentence case, no em dashes, no exclamation marks on routine lines.

| Key | Text |
|---|---|
| `hud.lead.strike` | Strike |
| `hud.lead.rejoin` | Rejoin |
| `hud.lead.ring` | {s} s |
| `hud.lead.backAria`, `forwardAria`, `strikeAria`, `rejoinAria` | Walk back; Walk forward; Strike: a heavy blow; Stop leading |
| `hud.lead.pip` | Lead: tap one of your troops |
| `hud.lead.pipKeys` | Lead: click a troop, or press C |
| `hud.lead.hover` | Click to lead |
| `hud.lead.offscreen` | Your leader |
| `hud.deny.leadRing` | Lead in {s} s |
| `hud.deny.leadCant` | That one can't be led |
| `hud.deny.leadNone` | No troop on the lane |
| `hud.deny.strikeReload` | Strike in {s} s |
| `hud.deny.strikeFirst` | Lead a troop first |
| `hint.lead.first` | Tap one of your troops to lead it. |
| `hint.lead.bar` | Hold the arrows to walk. Strike for a heavy blow that spoils their swing. |
| `hint.lead.foe` | A plume marks the troop they lead. |
| `warpath.bronze.l02.teach` | Lead a troop: tap it, walk it, strike. |
| `settings.controls.tapToWalk`, `tapToWalkHint` | Tap to walk; One tap starts walking, the next stops. For one hand. |

The copy guide's glossary gains one row: leading one troop yourself is **Lead** (the troop is "led"), its heavy blow is **Strike**, ending it is **Rejoin**, its mark is the **plume**. "Strike" appears elsewhere only as a verb (card text, the capsule's taps) and in "called strikes" in two age lines; the row makes it the button's term, and the copy lint accepts it.

### 6.14 Art, effects and sounds

- **Effects** (WP4 recipes, manifest ids, mapped by the WP5 event mapper): `fx.lead_plume` (code-drawn; per-age variants later), `fx.lead_ring`, `fx.lead_take` (the ripple plus the built `fx.land_dust`), `fx.strike_glint` (at the sheets' weapon tip anchor; the muzzle for shooters), `fx.strike_hit`, `fx.lead_end`.
- **HUD icons** (`ui/hud/icons.tsx`): the pad chevrons, the Strike gauntlet, Rejoin (the plume lowering), the pip.
- **No new unit clips:** the strike plays the heaviest attack variant, backing plays the walk backwards, the take is a procedural dip. Optional later: a `ready` pose per unit in an art wave.
- **Sounds** (Track AUDIO, items 53 and 54): `lead_take` (per age family: a horn, a trumpet call, a whistle, a chirp; one generic sound first), `lead_strike`, `lead_ready`, `lead_end`, `ui_pad`.
- **The "No AI tells" pass** (CLAUDE.md; `ai-tells.md` Part 8): the plume and the strike burst are reviewed at game scale on a phone, next to the HP pips, state icons and formation glyphs, before they ship.

### 6.15 Teaching and unlock

- **War Path Bronze L2** teaches it (free in A18.7.5's table): a scripted beat points at a War Chariot, the bar comes up, and `hint.lead.bar` names Strike; the level teaches nothing else. A player who unlocks at 300 trophies gets `hint.lead.first` once, at a calm moment (A8 limits: one caption at a time, 5 s).
- `hint.lead.foe` shows the first time an opponent leads.
- Before the unlock neither side may lead (`MatchConfig.lead` false), and the pip is not drawn: its space is empty until then (U7).

### 6.16 Tests

- **Sim unit tests:** each command's rejection order; the ring (drain, refill, the start minimum, the end at 0, switching); the strike (arming, the next swing, the larger-applies rule with a charge, a braced target, the stagger, waiting at the base and at forts, the per-side reload, lost on a cancel); backing at 70% with no attack started; a pad press cancelling a windup; forward stopping at a target or at the focus; walking through own troops and capping none; the ranks, F and the Field pad unmoved; the formation pass skipping it; the testudo; Momentum's run-up; stuns; death; the switch off; determinism (two runs, one hash).
- **fast-check invariants:** at most one led troop per side; the ring within [0, max]; never a led flier, fort or levy.
- **The golden** `NN-lead.json` (6.7), which the determinism bundle re-simulates in every engine.
- **AI tests:** never an illegal lead command; the budget and the 300 ms holds respected; no reaction under the tier's floor; tiers 0-II plan nothing; each play fires in a scripted scenario (a hurt Legendary saved, a reachable telegraph dodged, a charger struck, an aim spoiled).
- **HUD and input tests:** `keyIntent` (C, A, ↑, ↓) and the arrows routed to the lead only while leading; the picker; the deny reasons; Tap to walk.
- **Render tests:** the plume and ring on the drawn x; no turn-round while led; the strike rule in `feel.config.json`; Reduce motion and Lite.
- **Persona tests:** the two moments are detected deterministically; no mocking line.
- **e2e (Playwright):** in the sandbox (`?dev=1&stage=1&source=real&opponent=ai&autoplay=1#sandbox`), tap, walk, strike and rejoin on a phone viewport, and the keyboard path on desktop; screenshots at 844 × 390, 844 × 340, 800 × 360, 667 × 375 and 1280 × 720, with Reduce motion and colour-vision captures; the budget spec green; frame time within the release window.

### 6.17 Balance gates and the P0 go/no-go

GATES adds `--lead` to `npx tsx tools/sim-cli.ts` (`balance`, `exploits`, `strength`, `duels`, `match`, `bench`): it sets `MatchConfig.lead` for both sides and turns the bots' lead driver on. The scripted proxies (`tools/proxies.ts`) gain a `lead` habit. Runs go in short batches through the machine's heavy queue while it is shared: smoke size on every run, full size at the release.

| Row | What it plays | Gate |
|---|---|---|
| `lead.value` | The Balanced script with the lead habit vs without (paired seeds), Short and Standard | Leading adds **+2 to +8 points**: it has teeth and does not decide matches |
| `lead_spam` | Leads whenever the ring allows: its strongest troop forward, Strike on every reload | ≤ `lead_balanced` + 3, and ≤ 55% vs tier VII |
| `lead_kite` | Leads its best shooter: backs while enemy melee is within 60 lu, shoots otherwise | ≤ `lead_balanced` + 2 |
| `lead_charger` | Leads a Momentum troop: back 140 lu, forward, charge, repeat | ≤ `lead_balanced` + 2 |
| `lead_saver` | Saves every troop worth 150+ at 30% HP or less | ≤ `lead_balanced` + 2; Final Bell share ≤ the mirror's + 2; medians within ±20 s |
| `lead_dodger` | Walks troops out of every power zone it can | The power rows (A2.9.12) hold with both sides dodging: `no_power` still loses 60-80%; the power share of value killed no more than 2 points under today's |
| `lead_turtle` | `turret_turtle` plus saves and strikes at the flag | In the turtle band: 35-45%, ≤ 50% at the Bell |
| `lead_flag_ball` | `flag_ball` with a led Heavy at the front of the ball | ≤ `flag_ball` + 2 (or its live reading, A18.17.14 G5) |
| `lead_raider` | `raider_rush` with its raider led | ≤ 25% (G5) |
| Duels (`duels`, real sim, L7, equal gold, the loser led by the best script) | The class triangle and each card's named counter (G2) | Heavy vs Infantry ≥ 65, Anti-heavy vs Heavy ≥ 60, Infantry vs Anti-heavy ≥ 60, each named counter ≥ 55: leading never turns a counter |
| `value.lead` | Tier VII with leading vs without | 50-60% (the AI uses it, modestly) |
| `strength` with `--lead` | The tier ladder | Unchanged gates (tiers VIII+ beat every simple strategy ≥ 80%; the higher tier of each pair ≥ 60%) |
| Attention gap | The lead script at 1 s vs 3 s decisions, each vs tier VII | Reported; ≤ 5 points from v1.1 (A16.5) |
| Per-card rows | A18.17.14 G1 with leading on for both sides, against leading off | Reported; a card that moves past ±3 goes to tuning |
| Unchanged rows | A2.14 and A18.12 (Final Bell, medians, first-mover 47-53%, spam and mono rows, research rows) and A18.17.14 G2-G8, with leading on | Pass |
| Static | A led troop caps no ally and is never the ranks' front, F or a formation member, and never closes a shell; the strike never stacks with a charge or first hit and never multiplies base or fort damage; backing starts no attack; one led troop per side | Pass |
| B3 | A headless Full War with both sides leading | ≤ 850 ms |

Commands, for example: `npx tsx tools/sim-cli.ts exploits --lead --proxies lead_balanced,lead_spam,lead_kite,lead_charger,lead_saver,lead_dodger,lead_turtle --formats short,standard --mode smoke`; `npx tsx tools/sim-cli.ts balance --lead --mode smoke --formats short,standard`; `npx tsx tools/sim-cli.ts strength --lead --mode smoke`; `npx tsx tools/sim-cli.ts match --p0 proxy:lead_spam --p1 bot:echo:7 --replay out.json`, then `npx tsx tools/sim-cli.ts replay-verify out.json`.

**P0 go/no-go (written down before the run).** Go only if all of these hold at smoke size:
1. `lead.value` +2 to +8 in Short and Standard.
2. `lead_spam` within its rows; `lead_kite` and `lead_charger` ≤ `lead_balanced` + 2.
3. `lead_saver` within its Bell and median rows.
4. The triangle duels with the loser led.
5. First-mover 47-53%; B3 within budget.
6. **The owner's hands:** a dev build (`?dev=1&lead=1`) on a phone and a desktop, a few battles against a bot that does not lead yet: fun, and not fiddly. If not, item 28 stops here with a report, at a cost of about 3.5 agent-days.

### 6.18 Levers, in order (re-run after each)

- **Too strong** (`lead.value` above +8; the spam, kite or saver rows fail): ring 15 → 12 s; refill 50 → 40%; strike ×1.5 → ×1.3; strike reload 6 → 8 s; backing 70 → 60%; then a led troop respects the three-wide front (no fourth fighter).
- **Saves stall matches** (the Bell rows): the ring drains twice as fast while backing; then no lead may start on a troop under 20% HP.
- **Too weak** (`lead.value` under +2): strike ×1.5 → ×1.75; reload 6 → 5 s; ring 15 → 18 s; a strike knockback of 15 lu; last, +10% damage while led.
- **Fiddly on a phone** (the owner's check, the P2 review): a taller pad (taking the gold box's height), Tap to walk on by default, a wider pick radius.

Still failing: the lead reports to the owner with a proposal before P1.

### 6.19 Changes by work package

| WP | Files | Change |
|---|---|---|
| WP0 (lead) | `src/contracts/{commands,sim,observation,events,content,hud,save}.ts`, `src/core/powerReach.ts` (`FrontCandidate.led`), `tests/fixtures/content` (a copy for the golden), `docs/DESIGN.md`, `docs/decisions.md` | The five commands and their reasons; `SideState.lead`; `MatchConfig.lead`; the observation, event and HUD fields; `EconomyDef.lead`; `Settings.tapToWalk`; DESIGN A18.18, with A2.7, A2.9.4, A2.12, A7.2-A7.3, A9.2, A16.2, A16.28 and A17.4 pointing at it |
| WP1 | `src/content/{raw/economy,schema,compile}.ts` | `economy.lead` (6.1), its schema and compile |
| WP2 | `src/sim/{commands,state,hashState,observe,stats,replay}.ts`, `src/sim/systems/{movement,combat,targeting,formations,testudo,economy}.ts` (or a new `lead.ts`) | 6.3-6.6; the minor `SIM_VERSION`; the golden; unit tests |
| WP3 | `src/ai/{lead,brain,controller,tiers,personalities,estimate,mistakes}.ts` | 6.8 |
| WP4 | `src/visuals/**` | The plume, the ring and the strike effects (6.14) |
| WP5 | `src/render/{input,camera,battleView,eventMapper,healthbars}.ts`, `src/render/feel.config.json`, `src/ui/hud/**`, `src/i18n/hud.en.json` | Input routing and the picker, follow, the lean and backpedal, the lead bar, the pip, deny reasons, keys, the minimap ring, the off-screen badge |
| WP6 | `src/audio/sounds.ts` | Five sound ids |
| WP8 | `src/save/**` | The additive `tapToWalk` migration |
| WP9 | `src/ui/screens/**` | Settings › Controls › Tap to walk |
| WP11 | `src/app/**`, `src/tutorial/**`, `src/i18n/tutorial.en.json` | `MatchConfig.lead` from progress, the captions, the Bronze L2 beat, the persona's two moments |
| WP12 | `tools/**`, `tests/**` | `--lead`, the proxies and rows of 6.17, the static checks, e2e |

### 6.20 Later, and only with a reason

- A Command-track pick that improves leading (item 12's Command line), only if the gates want more depth there.
- Per-age plumes; a `ready` pose per unit.
- Leading fliers (gunships), with rules of their own.
- A gamepad (the left stick walks, a button strikes) for item 36's apps.
- Feats and quests (a save at 5% HP, ten strikes in a match).
- A hero card per age that leads longer, only if the owner still wants heroes after playing Option A.
- If the Supply Cache ships (A18.3.5), a led troop may claim it.

---

## 7. Where it fits in the order of work

**Recommendation: after items 12 and 42, with its prototype running beside theirs.**

1. **Signatures drop 1 first.** A led troop meets every drop-1 family (Momentum, Cover, Shove, Aimed Shot, raiders, the testudo, formations), so it must be built and gated on the switched-on rules. Its sim files (movement, combat, formations, testudo) are the ones drop 1 is tuning now.
2. **Its P0 beside items 12 and 42's P0.** They touch other code (research, turrets, forts, the economy), and P0 needs no contract change. Feel is item 28's largest risk and only the owner's hands can settle it, so the earlier the better, and on the final signature rules.
3. **Its build after their rules (P1a).** Items 12 and 42 move the economy (about a quarter of the gold into upgrades, the Mint), so the value of leading should be measured on that economy instead of being tuned twice. If item 28's P0 passes before their contract bump, its contracts ride the same WP0 bump (one review), behind its own switch (`MatchConfig.lead` off on live content).
4. **The owner's own order** (2026-10-18) lists item 12 before item 28.
5. **It depends on neither.** If items 12 and 42 wait on the owner's answers, item 28 can go first with its own minor bump.

| Step | What | Ends with |
|---|---|---|
| Drop 1 switch-on | `SIM_VERSION` 11.0.0 live | as planned |
| Items 12 and 42 P0, and item 28 P0 (separate throwaway branches, small batches) | their gate; item 28's prototype and the owner's feel check | two go/no-go decisions |
| Items 12 and 42 P1a, with item 28's contracts in the same bump if ready | one WP0 review | smoke gates green |
| Item 28 P1-P3 | rules, AI, HUD, view, art, sound | screenshots, frame time |
| Owner check | Short and Standard Wars, leading and against bots that lead | feedback |
| Item 28 P4 | tuning on the combined tree | every row green or reported to the owner |

---

## 8. Effort, risks and the cut list

### 8.1 Effort (agent-days)

| Phase | SIM | AI | UI/HUD | VIEW and art | Gates | Total | Ends with |
|---|---|---|---|---|---|---|---|
| P0 prototype (a throwaway branch, dev only: keys and a plain pad) | 1.5 | 0 | 1 | 0 | 1 | 3.5 | the go/no-go and the owner's feel check |
| P1 rules (contracts 0.5 and content 0.5 counted in SIM) | 3.5 | 3 | 0 | 0 | 1.5 | 8 | smoke gates, the golden |
| P2 HUD, input, teaching | 0 | 0 | 4 | 0 | 0.5 | 4.5 | Playwright at five sizes |
| P3 view, art, sound, the persona's moments | 0 | 0.5 | 0 | 3.5 | 0 | 4 | frame time, the readability captures |
| P4 tuning, after the owner check | 0.5 | 0.5 | 0.5 | 0.5 | 1.5 | 3.5 | every row green or reported |
| **Total** | **5.5** | **4** | **5.5** | **4** | **4.5** | **about 23.5 (20-26)** | |

With 3-4 agents in parallel, about 2 to 2.5 weeks after P0, which itself takes about 2 days. With the cut list applied (8.3, items 1-6), about 19-20.

### 8.2 Risks

1. **It may not be fun on one lane:** a led melee troop mostly joins the scrum. P0 puts it in the owner's hands before anything else is built, and the plays that matter (save, spoil, dodge, strike, snipe) come from tells the lane already shows.
2. **Tapping speed creeps back.** The ring, sticky inputs, the Strike reload, `lead_spam` and the attention gap row.
3. **Phone ergonomics:** two thumbs, troops in a crowd, a tray that changes. The picker and its preview, the swap in place, the owner on a real phone, Playwright at five sizes.
4. **Bots look robotic, or too good.** Human holds and reactions, tier plays, mistakes, `value.lead` at 50-60%.
5. **Saves and kiting stall matches.** Backing at 70% with no attacks, the saver and kite rows, the Bell rows, the levers.
6. **Interplay bugs with signatures** (the testudo, Momentum, Cover, formations). Explicit rules (6.5), the golden, static tests.
7. **Readability on a crowded phone lane.** One plume per side, Lite and Reduce motion versions, captures at game scale.
8. **Online later:** lockstep cannot predict, so a led troop will answer 200-400 ms late online (A18.10's input delay). The lean and the dust are drawn on the press; M2 (Friend Duel) measures how it feels.
9. **Replays grow** by a few KB (4-12 commands per lead): acceptable.
10. **The swap hides Evolve and the Council for up to 15 s.** The Evolve glyph on Rejoin; the keys keep working; the P2 review decides.

### 8.3 What to cut, in this order

1. The focus (`leadFocus`) and the Snipe play.
2. The Spoil-an-aim play and `units[].aimingAt`.
3. The persona's two moments.
4. The off-screen "Your leader" badge.
5. The backpedal treatment (a led troop turns round like Fall back).
6. The AI's Dodge play (Strike, Save and Lead the push stay).
7. Tap to walk, only if P2 runs out; it then ships with the next release, and the keyboard keeps the one-handed path meanwhile.

Already outside the estimate: per-age plumes and per-unit `ready` poses (6.20).

**Never cut:** the ring and its start minimum; the Strike reload and its no-stacking rule; backing at 70% with no attacks; the exclusions (the ranks' front, F, formations, the testudo, ally caps); the plume and the ring; the deny reasons; bots that lead with human limits; the gates; and the match switch staying off on live content until the build is done.

**Rejected:** free lead (Option B), rally groups (Option C), a flat damage bonus, tapping per swing, Epics and Legendaries only.

---

## 9. Questions for the owner

1. **Lead in short bursts, or as long as you like?** Bursts: one troop for up to 15 seconds, and the time refills in 30 seconds (stop early and you keep the rest). As long as you like: as in Stick War. Or a small group instead of one troop. **Recommended: bursts.** You get the big moments (save your Legendary, dodge a power, lead a charge) while the battle stays about your army; leading all match would turn it into a test of fast fingers, and the computer opponents would have to do the same.
2. **Should the troop you lead fight by itself when it reaches an enemy, with a Strike button for a heavy blow, or attack only when you press?** **Recommended: it fights by itself, and Strike gives a heavy blow every 6 seconds** that also spoils the enemy's swing. Pressing for every swing would be about tapping fast, and on a phone your thumbs also need the cards.
3. **Can every troop be led, or only some?** **Recommended: every troop on the ground** (not fliers or forts). Every player has troops, so nobody needs rare cards to use it. Only Epics and Legendaries, or a special hero card, would lock it behind rare cards, and hero cards would need new art in every age.
4. **Should a led troop get stronger while you lead it, for example 20% more damage?** **Recommended: no, only the Strike.** The value of leading should come from where you put the troop and when you strike; a flat bonus would make leading something you must always do.
5. **When should it unlock?** **Recommended: after War Path Bronze level 2 (or at 300 trophies),** when the basics (troops, stance, turrets, powers) are known; that level teaches it. Or from the first battles.
