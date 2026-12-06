---
name: cartoon-short-prone-and-guns
description: "How lying-down characters, gun firing and slow-motion bullet shots must be staged in the cartoon shorts (learned on the sniper short)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: fb608b74-4e35-43f0-9480-dc0292ef9eff
  modified: 2026-11-03T06:51:03.515Z
---

Lying (prone) characters: never shoot them from the front. A bean head seen head-on over a body reads as a bust or snowman, whatever the shoulders and arms look like. Show them in PROFILE. Squash the torso about 0.7x and put the knees on the snow with the shins and boots up in the air, so the whole body fits a 9:16 frame and the boots show. Use padded sleeve bands with an elbow planted in the snow (thin grey sticks on snow read as hoses) and a long contact shadow. Keep the camera about 3 m away and to his side, so nobody's head stacks on top of his.

Gun firing (reference 15 grammar): keep the whole body in frame. Draw the rifle thick: wood about 22 units, steel 10, a muzzle crown. Fire on the word with a muzzle star, a wavy flame tongue with a glow and a dark-red rim, a 25° recoil kick, and smoke that lingers about 30 f. Keep the mouth shut through the kick, because an open mouth reads as a yawn.

Slow-motion bullet: 2 f mix to a lit 3D barrel seen diagonally, with the bullet lingering 3 f in the flame. Then ride beside it at ~0.22 m/f for ~19 f, starting wide and pushing in, with a warm streak (white disappears on snow). A 2 f whip takes the lens ABOVE and behind it, looking down the path at 70° fov, so the bullet points up the frame at the target (ref 15 f56). Straight behind, it reads as a coin. Chase at its speed, brake 1 m short, then ease back. Hit bursts: no thin ring or radial dashes, which read as a scope reticle.

**Why:** on 2026-11-03 the user said the front-view lying pose "still looks weird" and the gun shots were "still bad", and asked for a ref-style slow-mo bullet. The Opus verifier took 4 rounds to get prone readability from 4 to passing.

**How to apply:** use `prone()` side view in finn.ts and the hook code (bulletCam in story.ts, fxFlame/fxBullet in finn.ts) of the sniper build as the template. See [[cartoon-short-acting]], [[cartoon-short-quality-gate]].
