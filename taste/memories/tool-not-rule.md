---
name: tool-not-rule
description: "when a fix is a step people must remember, build it INTO the tool (the loader/function does it itself), don't just write a rule"
metadata:
  type: feedback
---

2026-12-05, asset library: loaded people came in broken (faces / webbing / puttees slid) because the loader skipped the
pack staging. I wrote "RULE: a loaded person is always placed" -> user: "no not a rule but it needs to be a tool".

**Why:** a written rule depends on the next session remembering it; a tool can't be skipped.
**How to apply:** when a fix is "always do X after Y", put X inside Y's function (e.g. assets_lib.load("person") stages
the person itself; raw only behind an explicit opt-out). Log it in RESOURCE_PACK as the tool's behaviour, not as a rule.
Related: [[fixes-go-into-the-skill]], [[resource-pack]].
