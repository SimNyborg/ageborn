# Music briefs: one cue per age (item 55 audit 2, P7 step 4)

AUDIO, 2026-12-25. The owner's decision (P4, relayed 2026-12-25): every age gets its own music. Spread the cues over two
months at the default 4 takes inside the ElevenLabs cap. `music.shogun` goes first, as the gate, then the most-heard
ages: Stone, Bronze, Medieval.

These are the briefs for the seven battle cues besides the Samurai Age. The Samurai Age's cue is already briefed in
`docs/design-history/item15-samurai-age.md` section 8, and each brief here follows that format. The Future brief is
the merged age of `item15-merge-future-cosmic.md` section 3.2: one theme in three colours, and `music.cosmic` retires.

## The rules every cue shares

- **The theme is the Ageborn motif (AUD-3).** "Dawn March" (`tools/audio/music/theme.py`) opens every cue's A section
  on the age's lead instrument, in the age's key, and comes back as the B section's answer. It is the motif the
  stingers, fanfares and capsule already quote.
  - If a take does not carry the motif's opening (the first two bars' rise and the return to the tonic), the cue is
    built as stems plus a fixed lead: the generated bed with the motif played over it by our own recorded or curated
    instrument (5.7 step 4).
- **Keys: the evolve chain with the Samurai Age in place.** Each own evolve lifts the music: +2, +2, +1, +1, +1, +1,
  +1 semitones (A13). With the Samurai Age after Medieval and the Future as the eighth age, the cues sit in:

  | Age | Key |
  |---|---|
  | Stone | C |
  | Bronze | D |
  | Medieval | E |
  | Samurai | F |
  | Gunpowder | F# |
  | Industrial | G |
  | Modern | G# |
  | Future | A |

  The next age's fanfare bridges each evolve, in place of `musicEngine.ts`'s same-bar cross-fade. The fanfare is cut
  from that age's own cue session, in its key, so the bars need not line up and the cues need not share a form.
- **Form: one through-composed loop of about 100-120 s, with a development.** The loop is an A, B and C, not one
  phrase repeated (AUD-2). There is one built-in rest per loop, and the material is new for at least 60 s before
  anything repeats.
  - Each take is generated at 120 s and looped on whole bars (`music_loop.py`, `master_music.py`), as the menu cue was.
  - The intensity and Overdrive layers are dropped. The siege heartbeat stays, as a separate stem in the cue's
    tempo and key: one low drum or pulse of the age (ruling of 2026-12-15).
- **Mix: arranged for space (AA-13).** The cue is mastered near -21 LUFS and under -1.5 dBTP, so it sits 6-8 LU under
  the hits and is still heard in a fight. That means few instruments at once, a clear lead in the 1-3 kHz band, and the
  low end left to the battle's impacts: no wall of low strings or drums.
  - The phone check (`measure.py`) asks the music to lose no more than 4 LU on the phone model.
- **Prompt rules (X-1, AUD-1).**
  - Name every instrument by what it physically is, never by a culture or genre label.
  - Banned in every prompt: epic, cinematic, trailer, heroic, orchestral hybrid, ancient, mystical, "battle music",
    "game soundtrack", and any artist or film name.
  - No voices of any kind, unless a brief below asks for a wordless one.
  - Curation is by ear against the "not used" list of each brief, plus the measured checks of the menu cue: the
    loop's seam, the true peak, the loudness range, the phone gap.
- **The gate.** `music.shogun` is generated first. It goes back to back with Medieval and Gunpowder (Samurai brief
  10.1 rule 2) before any other cue is generated. Then Stone, Bronze and Medieval follow in this month's batch; the
  others follow in January.
- **Cost.** About 600 credits per 80-s take (the menu revision, 2026-12-25), so about 900 per 120-s take and 3,600 per
  cue at 4 takes.
  - December: the gate and three ages, about 14,400 (10,125 spent before them).
  - January: Gunpowder, Industrial, Modern and Future, about 14,400.

## Stone (`music.stone`, C)

- **The idea in sound: the first band.** Hands on skins and bone on wood, around a fire in the open, before music had
  rules. Everything is struck, blown or shaken by hand; nothing is tuned to a scale but the flute.
- **The motif:** on a bone or wooden end-blown flute with a breathy, woody tone. Long notes and phrase ends land on C
  and G, and a second flute answers it in the lower octave, a beat late (heterophony, not harmony).
- **Instruments:**
  - a large frame drum played with the hand (the weight);
  - a log drum, two pitches;
  - clacking bone or stick pairs;
  - a seed-pod shaker;
  - the bone flute;
  - a mouth bow or jaw harp for the bass drone, one note.
  - **Not used:** didgeridoo (a living culture's sacred instrument and the stock "tribal" cue), taiko-style drum
    walls, throat singing, chanting or voices, rainstick sweeps, any synth pad, anything Hollywood "jungle".
- **Against the neighbours:** Bronze has strings and reed pipes; Stone has no plucked string and no reed. Its rhythm is
  loose, its swing handmade and slightly behind the beat.
- **Structure:**
  - A: drums alone for 4 bars, then the flute states the motif.
  - B: the log drum takes the melody's rhythm and the flutes answer each other across the stereo field.
  - C: the band drops to one frame drum and the drone, and the motif comes back slower, then the band rejoins.
  - Siege heartbeat: the large frame drum, one stroke a beat.
- **Cues:** `music.stone`; `evolve_fanfare_stone`, which is the cue's motif on two flutes over three frame-drum strokes
  (it bridges into Bronze).
- **Starting prompt:** "Instrumental, 96 BPM, in C. A large hand-struck frame drum, a two-pitch log drum, clacking bone
  sticks and a seed shaker play a loose, handmade groove. A breathy end-blown wooden flute plays a simple melody that a
  second flute echoes an octave lower; a single mouth-bow drone underneath. Sparse and open-air, no chanting, no synth."

## Bronze (`music.bronze`, D)

- **The idea in sound: the palace and the harbour.** Bronze Age kings, heroes and monsters, with music for a feast
  hall: plucked strings, reed pipes, and bronze that rings.
- **The motif:** on a double reed pipe (the aulos the Bronze wave already uses), its two pipes a drone and a melody.
  It is answered by a plucked lyre playing the motif's last bar.
- **Instruments:**
  - lyre (plucked, bright, no strumming);
  - double reed pipe;
  - frame drum with jingles;
  - small bronze cymbals struck together (crotales);
  - a large bronze bowl or bell struck once per phrase (the age's ring);
  - a low barrel drum for the heartbeat.
  - **Not used:** harp glissandi, choirs and "ancient Greek" chanting, the sitar, the oud's maqam runs (another
    region's music), war horns (Stone and Medieval have horns), the gong.
- **Against the neighbours:** Stone has no strings and no metal; Bronze's identity is the reed pipe's buzz and the
  bronze ring. Medieval's lute strums chords, while Bronze's lyre only plucks lines.
- **Structure:**
  - A: lyre ostinato, then the reed pipe's motif over the drone.
  - B: the motif moves to the lyre, and the pipe plays a counter-line.
  - C: the dance. Drum and crotales double time, the pipe's motif in short phrases, the bronze bell on each phrase end.
  - Siege heartbeat: the low barrel drum.
- **Cues:** `music.bronze`; `evolve_fanfare_bronze`, which is the reed pipe's motif over a crotale roll and the bronze
  bell.
- **Starting prompt:** "Instrumental, 104 BPM, in D. A bright plucked lyre plays a repeating figure; a buzzing double
  reed pipe with a drone plays the melody; a jingling frame drum and small bronze cymbals keep a dance rhythm; a large
  bronze bowl rings once at the end of each phrase. Lively, light, a feast in a stone hall, no choir, no harp
  glissando."

## Medieval (`music.medieval`, E)

- **The idea in sound: the tourney field.** Banners, knights and a crowd on a field, with town musicians, not a
  cathedral: loud outdoor instruments for an open sky.
- **The motif:** on a shawm (a loud double-reed folk oboe) with a buzzing bite. A second, lower shawm and a slide
  trumpet answer.
- **Instruments:**
  - shawms (high and low);
  - a slide trumpet or natural trumpet;
  - a hurdy-gurdy for the drone and a rhythmic buzz;
  - a tabor (a small rope drum played with one stick) for the pulse;
  - a lute strumming chords;
  - one big kettle drum for weight.
  - **Not used:** Gregorian chant and choirs, church organ, harps, "Celtic" tin whistle reels, the bagpipe (that is
    Gunpowder's Bagpiper), fiddle jigs.
- **Against the neighbours:** the Samurai Age's flute and biwa are sparse and dry; Medieval is loud and reedy. Bronze's
  reed pipe is a single buzzing line over a drone; Medieval's shawms play in two parts with the hurdy-gurdy's
  rhythmic buzz.
- **Structure:**
  - A: tabor and hurdy-gurdy, then the high shawm's motif.
  - B: the slide trumpet takes the motif, and the low shawm plays a counter-line.
  - C: the lute and tabor alone (the rest), then all of them on the motif with the kettle drum on the downbeats.
  - Siege heartbeat: the kettle drum.
- **Cues:** `music.medieval`; `evolve_fanfare_medieval`, which is the slide trumpet's motif over a tabor roll.
- **Starting prompt:** "Instrumental, 108 BPM, in E. Two loud double-reed shawms play a bright melody in two parts over
  a hurdy-gurdy drone with a rhythmic buzz; a small rope drum played with one stick keeps a marching pulse; a lute
  strums chords; a slide trumpet answers each phrase; one kettle drum on the downbeats. An outdoor festival band on a
  field, no choir, no organ."

## Gunpowder (`music.gunpowder`, F#)

- **The idea in sound: the regiment on parade.** Powder and drill, red coats and pipes: the age when armies marched to
  music.
- **The motif:** on a fife (a high wooden transverse flute), crisp and dry. A massed fife section answers in unison.
- **Instruments:**
  - fifes;
  - field snare drums playing rudiments (the age's pulse);
  - a bass drum;
  - a natural horn;
  - a harpsichord-like plucked keyboard for the harmony in the B section (the officers' tent).
  - **Not used:** bagpipe beds (the Bagpiper has its own sound), modern brass band, orchestral strings, timpani rolls
    under everything.
- **Against the neighbours:**
  - Medieval's reeds buzz; Gunpowder's fife is a clean, high flute over drum rudiments.
  - The Samurai Age's shime plays spaced strokes, while Gunpowder's snare plays continuous rudiments, by design.
  - Industrial's brass band has a tuba bass and Gunpowder has none.
- **Structure:**
  - A: snare cadence alone, then fifes on the motif.
  - B: the plucked keyboard and the natural horn, in a quieter tent scene.
  - C: drums only (the rest), then fifes and drums return in full.
  - Siege heartbeat: the bass drum.
- **Cues:** `music.gunpowder`; `evolve_fanfare_gunpowder`, which is the fife's motif over a snare roll and one bass
  drum stroke.
- **Starting prompt:** "Instrumental, 112 BPM, in F sharp. High wooden fifes play a crisp marching melody in unison
  over field snare drums playing rudiments and a bass drum; a natural horn answers; in a quieter middle part a plucked
  harpsichord plays the harmony. A regiment's drill music, dry and outdoor, no bagpipes, no strings."

## Industrial (`music.industrial`, G)

- **The idea in sound: the works band.** Iron, steam and the colliery brass band: a factory town playing in the bandstand
  while the machines keep time.
- **The motif:** on a cornet (the Bandmaster already plays one), warm and round. A euphonium answers.
- **Instruments:**
  - cornet, euphonium, tuba (the bass);
  - a snare drum with brushes;
  - real machine percussion: an anvil, a steam hiss on the offbeat, a piston's chuff as the shaker, a ratchet;
  - a small barrel organ or calliope for one section.
  - **Not used:** orchestral brass "heroic" swells, synths, electric guitar, steampunk "clockwork" music-box clichés.
- **Against the neighbours:** Gunpowder has fifes and no tuba; Modern has synth bass and big-band stabs. Industrial is
  the only age whose percussion is machines.
- **Structure:**
  - A: the machine groove (anvil, chuff, steam), then the cornet's motif.
  - B: the euphonium takes the motif, over the tuba's walking bass.
  - C: the calliope's bright, slightly off-tune variation (the fairground at the works' gate), then the full band.
  - Siege heartbeat: a steam hammer's thud, one a beat.
- **Cues:** `music.industrial`; `evolve_fanfare_industrial`, which is the cornet's motif with a steam whistle on its
  last note.
- **Starting prompt:** "Instrumental, 100 BPM, in G. A brass band (a warm cornet lead, euphonium and tuba bass) plays a
  sturdy tune over a groove of real machine sounds: an anvil, a steam hiss on the offbeat, a piston's chuff and a
  ratchet, with a brushed snare; in one section a calliope plays a bright variation. A factory town's bandstand, no
  synth, no orchestra."

## Modern (`music.modern`, G#)

- **The idea in sound: the newsreel.** Tanks, radios and propellers in mid-century colour: big-band brass and a
  driving rhythm section, cut like a newsreel.
- **The motif:** on a muted trumpet (the A section), then the full trumpet section (the C section).
- **Instruments:**
  - trumpets, trombones, saxophones in sections (stabs and riffs);
  - an upright bass;
  - a drum kit with brushes and a snare backbeat;
  - a vibraphone;
  - a short-wave radio texture as the age's colour (a burst of static between sections, never a voice).
  - **Not used:** rock guitar, a modern trailer "braam", synth pads, orchestral strings, a war-film snare-and-strings
    bed.
- **Against the neighbours:** Industrial's band is brass only, with machine percussion. Modern swings, with reeds,
  vibraphone and a backbeat. The Future is synthetic.
- **Structure:**
  - A: bass and brushes, then the muted trumpet's motif.
  - B: saxophone riffs and the vibraphone answer.
  - C: the radio-static break (the rest), then the full band in stabs on the motif.
  - Siege heartbeat: the kick drum, four on the floor.
- **Cues:** `music.modern`; `evolve_fanfare_modern`, which is the trumpet section's motif with a brass stab.
- **Starting prompt:** "Instrumental, 120 BPM, in G sharp. A swinging big band: a muted trumpet plays the melody over
  upright bass and brushed drums, saxophones answer with riffs, a vibraphone adds colour, and the full brass section
  plays short stabs in the last part; a short burst of radio static between sections. Mid-century and bright, no
  rock guitar, no synth."

## Future, merged with Cosmic (`music.future`, A)

- **The idea in sound: the future as it was promised** (item 15 section 3.2). The World's Fair future of the dome city,
  the rocket with fins and the friendly Moon. It is one theme in three colours, one for each crew: the City, the
  Fleet and the Moon.
- **The motif:** in the A section on a theremin-like lead (the Fleet's colour) over the City's arpeggiated
  synthesisers. In the C section it moves to a wordless choir pad with bell arpeggios (the Moon's colour). The motif is
  played in full, never chopped into a riff.
- **Instruments:**
  - analogue-style synthesisers: an arpeggiated sequence (the City), a round sub bass;
  - a theremin-like gliding lead (the Fleet);
  - a wordless choir pad, vowels only (the Moon);
  - glassy bell arpeggios (a celesta-like or vibraphone-like synth);
  - an electronic drum machine with a soft sidechain pump.
  - **Not used:**
    - dubstep wobble and trailer braams;
    - "space ambient" drones without a tune;
    - choirs singing words;
    - stock "sci-fi" laser zaps in the music (the effects have them);
    - the Cosmic cue's formant-saw choir as a pad under everything.
- **Against the neighbours:** Modern is acoustic big band; the Future is the only synthetic cue. Its brightness and the
  theremin's glide carry the age from the first bar (audio-10).
- **Structure:**
  - A, the City: the arpeggio, then the theremin's motif.
  - B, the Fleet: a driving section, the theremin and a synth brass answer.
  - C, the Moon: the drums drop out (the rest), the choir pad and bells carry the motif slowly, then the City's
    arpeggio returns under it.
  - Siege heartbeat: the sub bass's pulse.
  - Over the Moon scenes the C section's colour may lead (item 15's note that `music.cosmic` becomes the Moon colour),
    if the engine can start the loop at C. Otherwise the one loop serves all three.
- **Cues:** `music.future`; `evolve_fanfare_future`, which is the theremin's motif over a rising arpeggio and one
  choir chord. `evolve_fanfare_cosmic` and `music.cosmic` retire.
- **Starting prompt:** "Instrumental, 116 BPM, in A. A bright arpeggiated analogue synthesiser sequence and a round sub
  bass under a gliding theremin-like lead that plays a clear melody; a soft electronic beat with a gentle pump; in a
  quieter part, a wordless choir pad singing vowels and glassy bell arpeggios carry the melody slowly before the
  arpeggio returns. Optimistic, mid-century world's-fair future, no wobble bass, no braams."

## The order and what each step checks

1. `music.shogun`, the gate. Four takes; the back-to-back listen with Medieval and Gunpowder; the owner's ear.
2. Stone, Bronze, Medieval. One approval for the three, four takes each. Each is mastered, looped and put on the
   listening page beside the cue it replaces.
3. January: Gunpowder, Industrial, Modern, the Future.
4. With each cue, its evolve fanfare, cut from the cue's own session (the same takes, no extra generation where the
   motif's statement can be cut cleanly; otherwise one short generation in the same prompt and key).
5. The engine: the fanfare bridge (`musicEngine.ts`) and the menu pool (`music.ts`), once two or more new cues exist.
