# Mirrors cartoon-short/public into a separate VideoHub film folder as HARD LINKS (no extra disk, same drive E:).
# Why: VideoHub's /live/ server only serves real paths inside the film folder (util.isInside on the realpath), so a junction to
# public/ is refused (403). Hard-linked files have no target to resolve, so they pass. Re-run after adding or replacing a public
# file (an editor that rewrites a file breaks its link; the old copy then stays until this runs).
# usage: python -I scripts/live_mirror.py <film folder>     (e.g. ../VideoHub/films/gta-heist)
import os, sys

src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
dst = os.path.join(sys.argv[1], "pub")  # not "public": VideoHub caches realpaths per path string, and the old junction paths stay refused
if os.path.isjunction(dst):
    os.rmdir(dst)  # removes the link only, never the target's files
made = kept = 0
for root, _, files in os.walk(src):
    out = os.path.join(dst, os.path.relpath(root, src))
    os.makedirs(out, exist_ok=True)
    for n in files:
        a, b = os.path.join(root, n), os.path.join(out, n)
        if os.path.exists(b):
            if os.path.samefile(a, b):
                kept += 1
                continue
            os.remove(b)  # a stale copy in the film folder (its source was replaced): relink
        os.link(a, b)
        made += 1
print(f"linked {made}, already linked {kept} -> {dst}")
