---
name: cartoon-short-look-pass
description: How "better textures / soft glow / cinematic lighting" was done on the cartoon shorts (r15) without breaking the reference look
metadata:
  type: project
---
On 2026-11-04 the user asked for better textures "on everything", "ray tracing soft glow" and cinematic lighting on Cat Army, motion untouched. Built in catarmy r15 (out/catarmy/LOG.md round 15):
- shade.ts twoTone: a world-space painted detail layer (value noise on a vWPos varying), a violet contact ramp on walls near the ground, sky light by height.
- Second soft bloom (makeGlow), brazier halos + floor pools, Phong specular on gold/bronze keys only.

**Why:** the skill's lighting study says the reference has no SSAO or grime, so "ray tracing" is approximated by contact ramps, bounce and glow, never a dark AO wash.

**How to apply:**
- Lit albedo sits in the Neutral tone-map shoulder, so detail needs about 2x amplitude in sunlight or it is invisible.
- Darkening sand reads as mud: vary floors in hue only.
- Keep shading terms normal-independent where thin ledges meet faces.
- Compare before/after from the SAME render scale (2K video vs 0.5 stills differ in ink).
See [[cartoon-short-quality-gate]].
