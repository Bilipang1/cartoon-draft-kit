---
name: blender-cartoon-look-skill
description: "Every Blender step on any cartoon short, any project: load the blender-cartoon-look skill first and pass its look_check gate; skip only when the user says \"don't use the blender cartoon look skill\""
metadata:
  type: feedback
---

2026-11-19 the user: "i want those skills to be strictly followed irrespective of the project unless i specifically say
dont use the blender cartoon look skill". Skill = `~/.claude/skills/blender-cartoon-look/` (SKILL.md rules + look_check.py
gate vs ref_stats.json from the Cart / Samurai / Railroads refs). Blender look rules live there now, not in per-short scripts
(exception to [[cartoon-skill-grows]], which keeps the three.js craft rules in CORE).

**Why:** the heist Blender film read claymation / plastic although CORE §6 and the Ghost fixes existed: each short copied the
previous short's scripts (gb_* -> bb_* -> hb_*), the Ghost character recipe dropped out, and my own BLENDER_LIST.md asked for
gloss everywhere. Nothing checked the look before the film render.

Scope (user, same day): "this skill will be used for future projects" = the heist keeps film_r1 in its old look; do not port the heist scripts or re-render it.

**How to apply:** first Blender call of a session = Skill `blender-cartoon-look`; walk its §2-§6 against the short's code;
run look_check.py on comped stills before any full-film render. Approved Blender look changes get edited into that SKILL.md
(on the user's yes).

2026-11-20 split (user: "rebuilding props will use the installed skill and texturing and coloring will use this one we
created, no contradiction"): BUILD (modeling, geometry, UVs, rigging, geometry QA) = the installed blender-* skills;
LOOK (texture, colour, material values, light, grade) = blender-cartoon-look. Its SKILL.md "Who owns what" table is the
rule. Same day added: cl_lib.py (hx() colours + toon_metal recipe), color_lint.py and subject_check.py gates (§2a, §2b, §7), and the house library (§2c): new videos have no per-prop ref, so the user's APPROVED props are the reference per material (house/house.json; brass + copper from sniper r10). Add to it only on the user's approval.

Related: [[blender-mcp-setup]], [[blender-after-video]], [[load-cartoon-skill-first]].


Index note (moved from MEMORY.md 2026-12-01): EVERY Blender step, any project: load blender-cartoon-look + pass its gates first; it owns texture/colour/look, installed blender-* skills own building props
