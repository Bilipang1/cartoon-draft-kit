---
name: cartoon-short-one-move-per-scene
description: "Cartoon shorts: one continuous camera move per scene (fly to far places like ref 13, whip pans), ref 15 shot grammar for projectiles, ref 04 seated pose, no empty mid-move frames"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 32b770fe-1f32-49f1-950e-956e42a59206
  modified: 2026-11-04T13:26:11.964Z
---

On 2026-11-04 the user reviewed Cat Army r10 and asked for:
- "a single camera movement" from one beat to the next in the same scene, "like the railroad scene where the camera moves to the far place"
- "too many transitions instead of single continuous camera movements in every scene"

Round 11 cut the takes from 29 to 15. Dissolves are now used only between places or times.

**Why:** the user reads a dissolve inside one place as a cut. They want the camera to travel between beats instead.

**How to apply:**
- Plan one take per scene and join its beats with flights (ref 13), crane swoops or whip pans (ref2 whips: about 9 f of blur).
- Watch for frames with no subject partway through a move:
  - An orbit over empty ground between two groups shows nothing. Use a whip pan there instead.
  - A fly that converges on its look point too early fills the frame with a wall. Add a high intermediate key.
  - A lens directly above a roof sees only that roof.
- Check bastions and towers on the sight line before picking an end framing.
- **Projectiles follow ref 15's gun shot.** The shooter is seen whole at full draw. The lens takes off after the projectile on the loose, rides beside it, then whips above and behind so it points up the frame at the target.
- **Seated characters follow ref 04.** The card sits on the seat's front edge, the shins hang long and the knees stay together, with no footstool hiding the feet.
- **Never let an extra teleport.** Interpolate any position change over 10-12 f with steps.

- r12 (2026-11-04): a projectile lands at the END of the clause that names it, and its flight is slow enough to follow (~40 f), not on a mid-sentence word. Then the camera moves on to the next subject (a whip pan between places is fine).
- Hold a character's beat until its sentence is done before cutting to the next action. The user flagged the pharaoh cutting to the gate too fast.
- A follow on a running character keeps the whole body in frame and never lets them run past the lens. When the next framing is wider, pull back along the same side so they stay centred.
- Never turn 180° with a glide (the look sweeps over empty sand). Use a whip pan.
- Land a fly on a building front-on, level and centred, with every tall prop (obelisks) whole or entirely out of frame.
- Never look straight down onto a gate lintel.
- Card props such as a drawn bow must stay inside the 600-wide card canvas, or they get clipped.

- r13 (user: moves must flow like the railroad fly to a far place): use story.ts `fly()` + ZoomBlurEffect. The destination is visible small on the horizon from the FIRST frame of the flight (aerial behind the subject, not a steep top-down), one dolly with a late speed peak and streaks, a hard brake into the landing. Never chain 18-f keys for a flight (speed dips). Hold the hero beat (the army) longest; the landing holds ~10 f.
- Gates: never a low lens under the lintel (a brick box with tiny soldiers). Brake 8 m outside the mouth with the lintel above frame and the column filling it.

- r14: a hero aerial (the 20,000) needs a low lens (~10 m) and a slow drift of ~30 f so the bodies read; land flights level and front-on on the subject (never top-down onto a walkway, never merlon domes in the foreground). Dialogue between two = a 3/4 two-shot with the speaker facing the lens, nobody in the gap between them, background heavily blurred (cInf ~20).

See [[cartoon-short-takes-not-shots]], [[cartoon-short-pacing-3d]] and [[cartoon-short-prone-and-guns]].
