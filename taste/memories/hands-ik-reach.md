---
name: hands-ik-reach
description: "blender-short hands off props = plain IK aimed at the 3D spot; fix = skill/characters/ik.py reach() (lens-ray onto the hand's plane); motions.py stays read-only"
metadata:
  type: project
---

2026-11-29, user: "hand placements are most of the time ours stay off ... IK FK". Cause: drawn arms bend only in the
card's flat plane; films/cannon/kit.py grip aimed the wrist at the 3D spot, so through the lens the hand sat beside the
thing. Fix: `skill/characters/ik.py` `reach(card, side, target, f0, f1, at=)` keys an empty per frame where the lens ray
to the spot crosses the hand's plane; reports miss_px (reachable frames) + far (out-of-reach frames). Test
films/_iktest/iktest.py: old 15.5 px, new 0.0 px. Gotchas: a hand drawing's origin sits at the HEAD (use its bbox
centre); cartoon arms reach only ~0.41 m, so two-hand grips need the thing in front of the body (far = restage).
motions.py is ReadOnly on disk on purpose: new motion work goes in new modules (ik.py, ik_legs.py).
2026-11-29 4 test agents running: A real hand moments (films/_iktest/real), B planted feet + action stance
(ik_legs.py, films/_iktest/legs), C 3D-world camera (films/_camtest), D materials (films/cannon/out/matpolish).
Related: [[borrow-pieces-keep-our-system]], [[blender-motions-locked-characters-free]].

User 2026-11-29 right after: "why is the hands flat 2d? it should not be, it should be able to move in the 3d space, and
also the hand went inside the body". RULE: limbs swing in REAL 3D (IK at the true spot, lock only the twist so the ribbon
faces the lens, pole for elbow/knee, hand drawing kept facing the lens), hand in front of / behind the body by real
depth, never through the torso. The flat-plane projection is NOT the fix. Agents A + B told.

User 2026-11-29 next: "the arms should be able to stretch squeeze etc, as well as the legs and the entire body, the
character should not have a rigid body but like soft mesh kind which you can bend twist like do anything you want".
RULE: characters are SOFT: stretchy/squashy limbs (width kept), curved rubber-hose limbs (B-Bones), body that squashes,
stretches, bends and twists (lattice on spine control bones). Being built in skill/characters/soft.py (agent B).
2026-11-29 results (all test-only, nothing in skill rules yet): soft.py works (squash, bend, twist <=40 deg, lean,
stretch; ik.reach stretches to 1.6x then slides, near= for tubes); barrel s12 grip now lands. Open: swing = bow-legged
squat, pole reads as 2 pieces behind the body, twist 75 deg slides hat; s13 slap needs restaging. Camera test
films/_camtest (s14) direction good, f39 behind-breech + 40 % grass + edge cut open. Materials films/cannon/out/matpolish:
iron sheen + wood grain good, rim chips noisy. Awaiting user verdicts.
2026-11-29 motion matrix (films/_iktest/matrix/out/FAULTS.md, 14 faults): flat cards break from a HIGH lens (squash to
56 %, hats over faces) and from BEHIND (dark hole for the back of the head, gestures hidden / mirrored wrong); turn on the
spot slides feet 8.6 cm/f; crouch blend sinks feet + jerks; dead holds; standing foot floats 1.5-3 cm (_walk_path 2 %
long legs); knee snap on first walk frame; walk-turn-walk foot slide; walks toward/away barely read; ik.reach ease jumps
14-18 cm (ease too short); turn clamped to +-180. Clean: steady walks, reach hold, wave, turn_hand, talk, soft landing.
Rammer fists read as a crescent behind the pole: use near= (grip on the near surface). Big decision pending: 3D heads/bodies.
2026-11-29 later: hats3d.py works (3D helmet/fedora/bowler/cap + Sam Browne belt, rides hat bone + soft spine; call
after soft.add); camera test r2 (films/_camtest) fixes bucket + edge cut, grass ~30 %, over-the-shoulder shows the boss's
FACE because cards always face the lens. Asked the user: rebuild heads + bodies as real 3D in the drawn style? (pending)


Index note (moved from MEMORY.md 2026-12-01): hands off props fixed by skill/characters/ik.py reach(); motions.py read-only; 4 test agents 2026-11-29
