# Cartoon short: CORE rules (live since 2026-11-11, user-approved)

HARD GATE: read this whole file before planning a short. It holds the current rules only, each stated once in its
latest form. Where anything else (SKILL.md, LESSONS.md, memories/, a reference report) disagrees, THIS wins.

HOW THIS FILE CHANGES (user rule 2026-11-11):
- Edit in place, never append. A new lesson replaces or merges into the rule it touches; a reversed rule is deleted.
- Nothing goes in or out without the user's yes. At the end of a round, show the user the exact line(s) you want to
  add or change. Only fixes the user approved in playback qualify; never my own workarounds or checker rules.
- Round notes go in that short's `out/<name>/LOG.md`. Code/engine gotchas go in SKILL.md "Gotchas".
- `LESSONS.md` and every file in `memories/` are LIVE rules too (the full detail: measurements, recipes, the why).
  Read them all before planning and follow them; CORE only wins where it says something different.

## 1. How we work
- Quality bar, highest first: the reference videos (except the war one and the Olympic one), then the user's approved Harald, Weinsberg and Pudding shorts; Cat Army ranks below those.
- The shot plan is the user's. Plan a shot only when the user is unsure, left it unspecified or tells you to,
  and mark it as yours for their verdict. The user's storyboard and camera words are the spec. Keep every camera direction literally and add nothing they
  didn't ask for. If a checker rule fights a shot they asked for, the rule is wrong, not the shot. Before any
  re-plan, re-read their ORIGINAL shot notes (often only in the session transcript). When a line is ambiguous, pick
  the reading that shows the speaker's face and both people in the conversation.
- Study all 22 refs at 30 fps for the area being built and write measured numbers; never rely on report files or one
  matched ref. Refs 01/06/21/22 = Segment Zero; 02-05, 07-17 = rickclip3000; 13 = the railroad video (walks + flights);
  18-20 look like rickclip3000 (`cartoon-voice/refs-18-20-analysis.md`); 21 = Sniper (cuts on objects, calm holds),
  22 = Train Sand (one moving camera, 4 hard cuts in 62 s).
- New shorts import the one shared engine `src/engine/` (approved Harald, motion study and Weinsberg fixes) and use its camera + cast
  systems, even for a test run. Never copy or edit engine files inside a short; engine changes need the user's yes.
  One agent builds the short; the only sub-agent is the Opus verifier at HIGH effort (never max).
- Order (pipeline v2, see SKILL.md): VO → places list + shot table → cast sheet + turn sheet (user approval) → world built properly (layout, scale,
  architecture, main furniture, textures; reuse sets that fit) → live animatic inside that
  world (camera, staging, key poses, stand-in HAND props only, VO line on screen, VideoHub live, no render) → user
  approval, approved shots locked → section builds that never change camera / timing / staging.
- On a Blender-finish short, three.js is the blockout: fix only what you check in VideoHub live (placement, scale,
  what is on screen for each line, camera, timing, acting) and keep just enough light to read. Notes on looks
  (materials, light quality, grade, liquid, cloth, dust, physics, set dressing) go on `out/<name>/BLENDER_LIST.md`,
  not into three.js. Printed or painted content (posters, notes) is built now; it goes to Blender as image textures.
  Detailed props (guns, cars, machines) may stay real-size placeholders in three.js (true footprint, height, pivot and
  moving parts, named `ph_<name>`), each on BLENDER_LIST.md for the Blender rebuild.
- One scene per clip, then wait for notes. Change only the shot the user flagged; if unclear, ask which one before
  spending more.
- Before sending anything: tsc → lens check on every frame (NEAR / EMPTY) → render → frame grid of the WHOLE rendered
  clip plus side-by-sides against ref frames → Opus HIGH verifier → fix every HIGH/MED; at most 2 verifier
  rounds per clip unless the user asks for more, then send. Sound exists before any preview. Judge playback, never stills.

## 2. Hook (first 3 s)
- 1-3 characters, knee- or waist-up, ONE readable action kept going through the whole line, in a place, camera
  already moving. Then one move onto the reaction (laughers' hands empty). Never a crowd with no subject.
- Frame 0 shows the subject and the hero prop clear of everything.

## 3. Camera
- One camera is the default (ref 22: 4 hard cuts in 62 s): one continuous take per place, a new place reached by
  one of the joins below. Hard cuts only into a POV, a cutaway or a chapter break. No dissolve inside one place.
  8 f dissolves only between places or times. A time skip hides under a solid surface inside a continuous move.
  Never land on a dead hold. Option (ref 22): a steam wipe as the chapter break between repeated steps: the lens
  goes into the engine's steam, the frame turns white for ~13 f, the next step clears out of it (before each hill).
- Joins (Samurai ref, frame by frame): at every join, the thing the eye is already on sits in the same screen spot
  when the next shot starts. Seven ways: the same object carried across (a ball rolls out of one shot into the next;
  ref 21 rides the bullet into the next place), something that stays put through a long move (the moon), a dissolve
  with the hero in the same spot, a push into an object, an explosion that fills the frame, a falling spark that
  leads the eye to the next subject, a printed picture that becomes the place (ref 21: the newspaper drawing turns
  into the 3D farm). Every join in a shot table names its anchor and its screen spot.
- Whips are not the default and never the way between places. Option only where the camera must turn fast: at most
  one per scene, never out of a beat the narration is still on. A subject behind the lens = backward fly-over, not a
  180° swing.
- Ref 21/22 moves (measured 2026-11-20), named in the shot table by their `src/engine/moves.ts` names: mechanismFollow,
  rideBeside (y 0.4), passBy, topDown, toolPov, macro, factProp + rackFocus, timeDrift, calm.
  - Mechanism follow: from the person doing the act, the lens slides along the object's path (the sand pipe from the
    dome down to the wheel) and lands on a close-up where it acts (ref 22 0-4 s).
  - Ride-along: the lens travels beside a moving subject at its speed and height (wheel or knee level), the subject
    stays put on screen while the world streams past (ref 22 24-28 s: pan ~1 px/f, parallax ~44 px/f).
  - Pass-by: low lens on the subject's path, the subject comes at it and passes (ref 22 16-19 s, 35-38 s).
  - Straight-down aerial with a slow pull-back (~0.1 %/f) to lay out a race or route (ref 22 20-24 s).
  - Tool POV: through iron sights or a scope circle, push in while aiming (ref 21 4-6 s, up to ~1.4 %/f).
  - Hero macro: the hero object big in slow motion with its effect (spinning wheel + sparks, a falling casing
    tracked as it drops) on the beat that explains it (ref 22 45-49 s, ref 21 0-4 s).
  - Fact prop in the foreground, focus pulled to the subject behind it (thermometer, ref 21 22-24 s).
  - Time passing in one move: drift along a growing line of objects while the sky goes day → sunset → night
    (ref 21 34-38 s).
  - Calm holds (ref 21: moving 68 % of frames, 19 holds of 0.3-2 s): a framed gag or reaction may sit on a slow
    creep (≤ ~0.1 %/f); the energy comes from the joins, not from swinging the lens.
- The camera always travels through depth (crane, fly-over, truck past a near prop), never only pushes in.
  New picture every 1.5-2 s inside the move. At least one aerial (35-70° down) and one ground lens (0.2-0.5 m) per beat.
- Pace: one quick leg per beat (18-36 f) with real changes of height and side, starting ON the word that names the
  new subject, landing ~1 s later, then ~20 f on the subject with only a slow creep. No dead stop over ~10 f.
  Long floaty glides read as slow. Hold a character's beat until its sentence ends.
- Speed: glides ≤ ~60 px/f, cranes ≤ ~90, a drop onto a hero ≤ ~130. Light motion blur, never on a framed talker.
- Not too zoomed in: fov 50-54, subjects 5-7 m out, a card ≥ 2.4 m from the lens unless it is a framed face.
  Light blur: cInf ≤ 2 on people, 0 on wides and cranes.
- Interiors have a roof: keep every lens under the ceiling height (Pudding store: 4.5 m fine, 6.2 m rendered solid grey).
- The camera has its own path, never keyed to an actor (look ahead of the subject). The look target is always a
  subject. The lens never passes through a card or prop and stays ≥ 1 m from cards. One side of a walking line per take.
- Follow a runner/walker from his front 3/4, centred, whole body in frame, never letting him pass the lens.
- Two-point perspective: level lens + shift. Real tilt only past 35° ("low to high" = real tilt).
- Flights (ref 13): destination visible small from frame 0, one dolly with a late speed peak, streaks only in the
  fly window, hard brake, land level and front-on, hold ~10 f.
- Projectiles (ref 15): shooter whole at full draw → ride beside (~40 f, slow enough to follow) → whip so it points
  up-frame at the target → hit at the END of the clause that names it.
- Shock beats ("Huh?"): move onto the person reacting, never a fast zoom into a face.
- Speed ramps change the picture clock only. The VO stays at 1x.
- A "follows behind" shot the user asks for is fine. Otherwise faces read.

## 4. Framing and staging
- Default wider. Heads 35-45 % from the top. Every frame has a subject and its place. A face fills the frame only
  for a beat. No take under 1.5 s.
- A quiet hold has ONE hero, centred; everything else smaller, calmer, out of its way. A crowd ACTION beat
  (an attack) may stay busy and wide.
- Groups are one block, framed whole (~8 m out, slightly high). In 9:16 people stand side by side across the view,
  never in depth; 2 people beat 3 next to a wall. Pair ~1 m apart with the object in the gap; laughers ~1.2 m, staggered.
- Stage 35-65° off the front axis. Dialogue = 3/4 two-shot, speaker toward the lens, nobody in the gap.
  9:16 is only ~26° wide (at a vertical fov of 46): two people need 11-14° between them as seen from the lens,
  4.5-5.5 m out (5° = one head on the other's face, 26° = both on the frame edges).
- Name the subject on its word ("thousands of soldiers" = the lens over the soldiers on that word).
- Every line has visible action. A static group with the camera drifting past is boring.
- "You see,": the line before it is the peak threat shown big. Default: explain inside the story world with its own
  people and places, 3-8 s per shot, one everyday object for an analogy, back to the story within ~8 s. Options
  (refs 21/22): an analogy cutaway to a separate everyday set (ref 22's kitchen in socks, ≤ 4 s, hard cut back to the
  matching close-up); a see-through view of the hidden mechanism (cyan glass volumes, glowing pipe lines on the real
  3D object); a map as a prop in the scene (on a table, arrows moving, the camera pulls back into the room).
- Payoffs: hold ≥ 1 s with action, landing before the word, then end on a wide. End ~12 f after the last word.
- Nothing story-less in frame: litter belongs to the beat or goes; no foreground blocks near the lens.
- Nobody spawns, teleports or changes place off screen. Exits are shown. Plan who stands where between beats before
  writing camera keys. A beat's action happens standing still.
- Default: text only on in-world signs. No speech bubbles. Option (ref 22): small explainer chips that pop on their
  word and sit on the object they describe ("1 TON", "$0", "GRIP ✗/✓"), a progress map for a repeated challenge
  (hill 1/2/3), an icon popping onto the hero prop (ref 21: magnifier on the scope glint).

## 5. Characters and acting
- Ref proportions: 3.5 heads, slim pill or narrow tunic bodies no wider than the head, cream faces, ink-stick limbs
  with dot hands. Never bell robes, curly sideburns or full beards. Hats leave the whole face showing. Mostly coloured
  clothes with visible real fabric texture (quilt, knit, wool, leather) and readable belts + buckles. Every body has
  the lit-edge highlight strip. Long dresses show legs + shoes and swing with the walk.
- Props drawn big (real size or bigger), in front of the body, at the chest or beside the head, inside the card
  margins. The hero prop is real 3D, shown big on its word, with real physics (on a Blender-finish short a real-size
  placeholder until Blender, §1). Props from the user's sheets are 3D.
  A held phone sits beside the head (0.27-0.29 m off the head centre on the body's right side, y 1.40-1.42), never on the face.
- Faces match the beat. White eyeballs with a darting pupil, blinks with follow-through (user taste beats the refs).
  Real open mouths. Lip sync only on the speaker's own words.
- Acting: head pop + tilt follow-through on expression swaps, anticipation before lifts, overshoot on reaches.
  Startle 3 f. Laugh: the motion-study laugh (held in, burst staggered 2-5 f, then never frozen).
- Motion is 30 fps and smooth in production: every moving part changes a little every frame. No pose jumps between two
  frames, no twitching hands, expression swaps only inside a blink, and run/walk/sit changes hand over at a pose both share.
  Check every shot on an every-frame strip before review. Sheet motion strips only test that an action draws cleanly; a
  shot's motion comes from the storyboard.
- Walks (ref 13): front or 3/4 toward a lens backing away; step phase driven by distance on every moving card, real
  starts and stops, turns over 5-9 f, face where they walk. No side-view runs. The walk cycle stays ≤ 1.4 m/s
  (4.5 m/s in a walk = crossed legs); above ~1.8 m/s use the run cycle.
  A sneak is ~1 m/s on one heading; a stop is a freeze, never a turn.
- Seated (ref 04), kneeling and prone poses are in profile (recipes in LESSONS.md §4). Guns: thick rifle,
  flame + recoil, slow-mo bullet camera (memories/cartoon-short-prone-and-guns.md).
- Turn sheet is a hard gate: every part turns in phase from one turn angle; no per-part clamps or holds.
- Far crowds (> ~14 m) are frozen; near groups react staggered.
- Set-downs lower in place, feet planted, hands on the poles.
- Every object the cast stands on, sits on, touches, walks round or passes within ~1 m of is a row of PLAN.md `## Solids`
  (real size) and in the short's exported `SOLIDS` (same name); run each character through `fit()` (walkers through
  `detour()`) from `src/engine/contact.ts`, so nobody clips into props, seats, beams or gaps. A bugcheck clip on a mesh
  missing from SOLIDS means it was missed: add it.

## 6. World, colour, light
- Sets from real photos of the place and period (saved in `out/<name>/realrefs/`). Densely dressed like refs 07 / 14,
  never bare cubes, placeholders or a world emptier than the template town. Stone reads as big painted blocks
  (0.6-1.3 m), never tiled brick. Trees follow ref 07 (`trees3d.ts`), little foliage.
- Walk the script line by line and build every set state it implies. Option (refs 21/22): show each story step and
  the time passing by changing the world (dry → drizzle → wet leaves, summer → autumn, day → sunset → night) and
  count with objects (helmets as markers growing 4 → 25) instead of text.
- 60-30-10: muted background, saturated characters, one accent (the story object). Yellow ≤ 18 %, blue ≥ 25 %.
- Start from the engine's default look (Harald final). The soft dreamy grade only when the user asks. Sun 3/4 key, el ~24-30 for
  golden. Light the side of the set the scene plays on. Shade violet-blue. Night stays colourful.
- Day sky stays the photo HDRI. Night, dusk, dawn and sunset skies are a painted gradient + cloud cards (ref 21).
- Background never dead: wind on capes and banners, dust under feet, leaves, motes, bobbing carried props.
- Shine is selective and crisp: one hard highlight on metal edges, rims, varnish and glass; cloth, grass, painted wood
  and cards matte. Never a clear coat on everything (reads plastic / lego) and never all-matte (reads flat).
- General style vs the refs (Cart + railroad, measured 2026-11-16; holds for any script, time of day or place — the
  scene's own palette is the script's call):
  - The subject zone stays crisp (refs 1.5-3x sharper there than our Ghost v1): depth blur only on the far
    background, haze only at real distance, never softening the character's surroundings.
  - Highlights keep their colour (ref highlight chroma ~12, ours ~4): a tone map / grade that never washes the
    bright areas to white.
  - Surfaces get contrasty detail with dark crevices (mortar, plank gaps, under beams, between grass blades) so
    things sit on the ground; evenly lit soft texture reads clay / plastic. The user's PBR texture sets are the
    surface colour itself, not a faint overlay on a flat colour.
  - Light frames the subject: the frame edges sit darker than the centre (refs ~0.85 corner / centre brightness).

## 7. Sound and subtitles
- The user brings the music. SFX peaks -19 dBFS, VO -15.3 LUFS. Re-run the sound after any re-time.
- Subtitles only when asked, only on key lines, only on wides, never over a body, starting on the first word.

## 8. Content
- Cartoon-level violence is fine (X eyes, dust), no gore. Animals are drawn 2D, never 3D models.
- No CC-BY-NC assets in the monetised channel; CC-BY needs a credit.
