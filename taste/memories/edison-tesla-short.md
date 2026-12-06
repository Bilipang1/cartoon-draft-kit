---
name: edison-tesla-short
description: "Edison vs Tesla electric-chair cartoon short: ALL takes A-L blocked (F-L overnight 2026-11-13; 2 Opus verifier rounds + fixes done 2026-11-13, J skull face fixed in engine 2026-11-13 (partial xray < 1 keeps the face, engine_check 0 %); chunk comps EdisonF..EdisonL, out/edison/LOG.md); earlier: takes A-C blocked, take D blocked 2026-11-13 (EdisonD comp) awaiting notes; storyboard v2 APPROVED 2026-11-12, preview in Remotion Studio (no renders); heart model CC-BY (Rudy); heads approved, user assets (2 rounds, 24 textures) in, world v13 (out/edison/world_v13, hall pass) sent 2026-11-12, awaiting notes; bulb model is CC-BY (credit White_sniper)"
metadata:
  type: project
---

Script `cartoon-voice/edison-tesla-script-10.md` (final). Code `cartoon-short/src/videos/edison/` (comps Edison,
EdisonCast, EdisonTurn), log `cartoon-short/out/edison/LOG.md`, sheet `out/edison/cast_v6.png`, user photo refs in
`out/edison/realrefs/`. Outfits TESLA / EDISON / BANKER / guard1890 / convict / witness live in `src/engine/toon.ts`,
with new opt-in fields (part, stripes, kepi, pillbox, bowler, wing, bow, chain, neat, patch, build tall);
engine_check 0 % changed.

**Why:** the user asked for the characters while the script was final; sheets come before animating.
Tesla's redesigned head (Outfit.face, curls) APPROVED 2026-11-12; Edison's head APPROVED too (cast_v9). Gooning sheet v3 (out/edison/goon_v3.png, comp EdisonGoon) built 2026-11-12, awaiting verdict.

Props + world (set.ts/props.ts, tour comp EdisonWorld) built; User called the v7 props "super basic"; props v2 rebuilt (bevels, turned parts, hardware, clean grain), world v9 sent after verifier round 2 (no rounds left). Then the user dropped 7 asset zips (Poly Haven plaster/floors/stage planks/satin/pocket watch + a CC-BY Sketchfab bulb by White_sniper: CREDIT IT in the description); wired via src/videos/edison/assets.tsx, placements mine, world v10 sent. Round 2: 17 more Poly Haven textures on every remaining surface (assets.tsx TEX2 + phLam metric uvs), world v12 sent. User adds textures on request: list real names from api.polyhaven.com.

**How to apply:** wait for their notes on the world sheet (and the goon sheet v3). Edison keeps white hair (user decision 2026-11-12, from their photo; real 1890
Edison had dark hair). One Opus verifier round left for this sheet. Props and the world come only when asked.
Related: [[cartoon-short-sheets-first]], [[only-act-when-asked]].


2026-11-12: VO (with music) in, whispered to out/edison/vo_words.json; the recorded VO beats script v12. The user asked ME to write the shot plan (they miss things writing it): storyboard v1 = out/edison/plan/storyboard.html, artifact https://claude.ai/artifact/Ttvks1tBjD9Ux5rtL8vpRW. Their per-take notes/edits/OK flags live in its db (`takes/<A..L>`, timed notes `tnotes`): read with ArtifactData before re-planning. Next after approval: block the takes and let them scrub in Remotion Studio (no renders unless asked).

2026-11-12 (later): user notes on v1 (db `takes/*`) -> storyboard v2 on the same artifact (version 2; v1 copy plan/storyboard_v1.html). v2 notes go to db `v2takes/*`, `v2tnotes/*`. Huge rework: 5 new places (square+stage+workshop, night city, corner cell, x-ray science with the user's heart model at public/edison/heart — CC-BY "Human Heart" by Rudy, CREDIT IT, modern room), evil-chair look, real sparks, skeleton shock, kick through wall, zipper close-up. My flagged readings: Harold Brown builds the chair (user wrote "nikola"), TESLA runs out in L (v1 had Edison).
**How to apply:** read `v2takes` before building; build scene by scene starting with A, only after the user's yes on v2 and its orange "My additions".

2026-11-12: user APPROVED storyboard v2 ("yes v2 is approved"; taken as covering its orange "My additions" too). They want a real-time timeline preview instead of renders (renders are slow + eat disk): Remotion Studio via .claude/launch.json "studio" (port 3000), opened in the browser pane. Tesseract can't play our three.js scenes (LOG). Next: block take A for scrubbing in Studio.

2026-11-12 (night): user said "great now do next" (= A accepted) -> take B BLOCKED f148-375 (takeB.ts, comp Edison TOTAL 375,
lip sync wired via voice.ts/mouthData.ts). Engine got opt-in Expr "goon", FrontOpts xray / hairUp (engine_check 0 %) — flagged
to the user as engine changes. Studio is set up on port 3001 (3000 was taken); seek with window.remotion_setFrame(f,'Edison').
Awaiting their notes on B; deviations listed in out/edison/LOG.md.
User on B r1: cluttered / zoomed in / scenes too long; Studio lags, so they want PER-SECTION playback clips (half-size renders
with the VO, out/edison/takeB_r2/render.sh) rather than Studio scrubbing. B r2 restaged the extras (witness, guard, banker, table
moved; affects A's background too) and widened + quickened the camera; sections sent, awaiting notes. Next after notes: take C (square + stage + workshop, new sets).

2026-11-12 (late): take C world + cast built (square.ts, castC.ts, tour shots 11-14). User gave 2 painted skies: sky_15 = day
(on the square), sky_09 = night (for the night city; public/edison/sky/). User wants NO renders: real-time Studio playback,
one chunk comp at a time (EdisonWorldC = tour shots 11-14), Studio config "studio-half" port 3002 with studio-props.json
(dpr 0.5). Other sessions' Studios sit on 3000/3001.
Then the user objected to the tour (no storyboard camera, no VO, idle cast) -> take C BLOCKED from card C (takeC.ts, story
shots 2-3, TOTAL 540, comp EdisonC = f364-540 with VO). C r2 (2026-11-13, user picks): TESLA builds the chair (not Brown),
workshop moved front-right so one left turn = reveal -> crowd faces (crowd faces the stage) -> workshop; 3D trumpet; dummy
seated the take-A way. C r3: the crowd turn dropped (user: useless) — the lens follows Edison down the front steps into the
workshop; he grabs the chair on "helped"@490 and helps through 4 strikes. C r4: longer hold on the dead dummy, then back to
Edison; workshop ~0.8 m further out; real stage stairs (stringers, treads, risers). C r5: beats timed on the REAL VO words
(words.json; the card's frames were off: "kills" is @467, not 448), workshop recentred so the lens looks square in, sign =
Tesla's firm. Awaiting notes on C r5. Always time beats from public/edison/words.json, never the storyboard card's numbers. Next after notes: take D (chamber, banker's contract).

2026-11-12 (later): take A BLOCKED (f0-148) in src/videos/edison (takeA.ts, fxA.ts, cast/story/Bridge/plug); comp "Edison" = take A only (TOTAL 148), VO audio in Bridge.tsx. Awaiting the user's notes from scrubbing it in Studio. The storyboard artifact's db (v2takes) is NOT reachable from the claude-artifacts connector in this session (slug not found); the user approved v2 as written.

2026-11-13: user "good do take D" (C r5 accepted) -> take D BLOCKED f520-682 (takeD.ts, city.ts; TOTAL 682; shot 4 = night
aerial, hides edSquare/edHall). Comp EdisonD = f512-682 with VO; Studio studio-half came up on port 3003 this time.
Awaiting notes on D. Next after notes: take E (dive back down through the same window into the corner cell).
D r2/r3 (2026-11-13, user picks): imagined cutaway (random man zapped, walks out of the chair, memory look) on "whoever walks
out"; banker slap = low-to-high cinematic follow (low CU -> follow-down impact CU -> crane-up zoom out -> text CU); wider +
deeper lenses, chamber unchanged. Shots 3 real / 4 imagined / 5 real / 6 night. Awaiting notes on D r3.
D r4 (2026-11-13): banker holds contract by posed arm; imagined man walks clear of the chair, current runs straight from the
chair along a new line (flow.ts) out the window to the city, which lights up from where the line enters. No cut back to
Tesla. Awaiting notes on D r4. Next after notes: take E.
D r5 (2026-11-13): user hated the r4 zoom-out-then-in on the contract ("senseless camera movements") and the banker clipping
the table. Banker back at z 0.95 (no step), slam on "slaps" f558, one slow arc up over the sheet to its text by "that says".
Lesson: no wide/pull-back filler between two shots of the same object; fill a word gap with one continuous move. Awaiting D r5 notes.
D r6 (2026-11-13): "not high quality, no exaggerations on the environments, no good physics" -> physD.ts (slam jolt/hops/dust,
pendant swing + light surge/flicker, knob sparks), flow.ts real poles + swelling pulse + bouncing wires, city.ts engine
facadeHD houses lit per house by the wave. Lesson: new builds must reuse the engine's approved paint/builders (facadeHD,
roofHD, stoneHD, cobbleHD) from the start, never flat coloured boxes; the world reacts to every story hit. Awaiting D r6 notes.
D r7 (2026-11-13): contract rides the table (+4 mm), banker's hand never pinned to a point on the table top in front of his
card (the table hides it); it goes to the table's far edge. Lesson: a card's hand can only touch props at its own depth.
Awaiting D r7 notes.
2026-11-13: user "D is done now move to the next" -> take E BLOCKED f682-822 (takeE.ts; corner holding cell + stool in set.ts;
TOTAL 822; comp EdisonE = f672-822; Studio studio-half came up on port 3004). Backward dive in through the same window (my
reading, flagged), convict on the stool from f0 (moved in A-D too), goon on "gooning"@762, coffin bubble @790. Awaiting E
notes. Next after notes: take F (dissolve to Edison yanking the lever halfway, anime shake).
E r2 (2026-11-13, user: boring, go forward, "prison at a separate place", seated angle clipped): new deathrow.ts (death house at
z +160, MINE); forward dive through his cell's back window; he walks into the cell toward the lens; calendar, ground lens on
"gooning", crane on the bubble; seated cards side-on (front-on reads as standing on the seat). Chamber corner back to A-D's
approved bench, convict removed from the chamber. Take G (convict answers from the corner) needs re-staging. Awaiting E r2 notes.
E r3 (2026-11-13): user "why can't you just use my given textures" -> new builds use ONLY their Poly Haven maps (assets.tsx
TEX2 / photoMap), never painted stoneHD/roofHD/cobbleHD; seated cards side-on (front-on reads as standing on the seat);
bubble pops before its line and the lens pushes toward it, landing on bubble + head by the word. Awaiting E r3 notes.

2026-11-13 overnight: user "just finish the rest of the video i will go to sleep" -> takes F-L BLOCKED in one pass without
notes (TOTAL 1980): takeF..takeL.ts, castLate.ts, fxLate.ts, boltsLate.ts, modern.ts; Studio chunk comps EdisonF..EdisonL.
My calls flagged in LOG: G's convict answer as a dissolve to the death house; H returns by dissolve (no whip) and I's turn
off the lever is the whip; Edison walks to the guard off screen during G's cutaway; the guard opens the door in L; K's room
+ guy; J's audience. **How to apply:** next session = the user's notes per take (F first); no renders unless asked.

2026-11-13 (day): user "run verifier and fixes" -> 2 Opus HIGH verifier rounds on F-L grids (out/edison/verify1, verify2) + fixes
(LOG.md "verifier rounds 1 + 2"). Verifier budget for F-L is used up. J skull face FIXED 2026-11-13 (toon.ts: skull only at xray >= 1; user said yes). Open:
plus small items listed in LOG. **How to apply:** next = the user's notes from Studio playback per take; no 3rd verifier
round unless asked.

2026-11-13 (later): user "fix all four" -> H back-of-head crane, I witness foreground, L 1912 crane, L stiff run all fixed
(LOG "the 4 open items fixed"); witness now moves unseen twice (MINE, flagged); camcheck PASS 1000-1979. User wants checks
done by seeking the running Studio timeline (window.remotion_setFrame(f,'Edison') + zoom screenshot), not stills/renders.
Studio hot-reload works on 3004 (a high lens with lens shift reads level, don't mistake that for a stale bundle).

2026-11-13 (evening): VideoHub live-preview notes 1-20 fixed in code (LOG "VideoHub notes 1-20"): F-I one continuous shot 8,
guard + convict seated by the right wall as viewers, kick through the right wall, Edison runs out with the bulb in L, C's
workshop whips to the banker, no light chase in D. **How to apply:** the user reviews in VideoHub's live preview (not
Remotion Studio: "use video hub and not remotion studio"); rebuild the bundle with `node scripts/live.mjs edison` after edits;
no renders until asked.

2026-11-13 (night): user round (D after the cheer = crane + window + aerial, no light chase; candle room on THEIR textures +
sky_09; Tesla's feet; Edison hammers in C; stillness/zoom/framing) + 2 Opus verifier rounds in Studio port 3000 (full quality,
no renders) -> fixed (LOG "user round: D after the cheer..."). Engine opt-ins: cardshade FLOOR_SAFE (Edison turns it on),
toon `chair` feet kept inside the card; engine_check 0 %. Verifier budget for this round is used up.
**How to apply:** user reviews in VideoHub live (bundle rebuilt). Studio hot reload keeps the first-built world: reload the
page fully before judging set/city changes. Travelling light in D stays off unless they ask.

2026-11-13 (evening): real SFX (audio/edison_sfx.py: user library (Bili PC)\SFX main\SFX + approved Mixkit/Pixabay downloads in
public/edison/sfx/dl, mix vo_music_sfx.mp3), crude comment-bait subtitle lines (voice.ts LINE_SWAPS, 5 lines in the user's
own wording), final r1 2K rendered + delivered (out/edison/final_r1, VideoHub v2) with D's cheer-to-city slowed.
**How to apply:** re-run edison_sfx.py after any re-time; re-render only touched chunks with final_r1/render_chunks.sh
(delete the chunk + the bundle dir first).

2026-11-13 1 h after posting: 67% stayed (vs Pudding 81.5%), AVD ~35 s on ~66 s (vs Pudding 0:58) = the user's lowest.
My read: open = 3 s of name + plugging on a calm standing shot (no chair/goon/conflict in the swipe window); "goon" gag
repeated 5x by 36.6 s while the story stalls (lever halfway 27 s -> full 41 s); the why-he-lives payoff waits until 47 s,
past the AVD. Asked for the retention curve to confirm the dip point.

2026-11-13: user "its done and uploaded" -> Edison vs Tesla PUBLISHED (final r1, VideoHub status published). Description credits still owed if not added: CC-BY "Human Heart" by Rudy, CC-BY "light bulb" by White_sniper.

2026-11-13 later Studio: 80% stayed, AVD 68% (~45 s of 65.6 s VO). Hook leak fixed itself (80% ~ Pudding 81.5%); body leaks
vs Pudding ~92%. Avg viewer leaves ~45 s, right before the why-he-lives mechanism (47-60 s). My read: 23-47 s = "why isn't he
dead" asked at 33 s, answered 14 s later; lever halfway->full adds no new info; "goon" said 7x. Curve not seen yet.

2026-11-13 later: AVD now 47 s. User: viewers left at the long, boring explainer animation (47-60 s: J x-ray + K, the
modern bedroom with a new guy and the candle macro, which I added myself). It broke CORE.md's existing rule: explain inside
the story world with its own people, no anatomy cutaways, back to the story within ~8 s. My earlier "script middle" read was wrong.
