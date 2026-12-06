#!/usr/bin/env bash
# Engine regression check (rebuilt 2026-11-12 on the user's word: guard the best videos, not Cat Army).
# Renders 18 frames of Pudding (comp PuddingS12 = the user-approved r7, the only approved short built on src/engine)
# + the 360 turn sheet (EngineTurn: the Harald, Weinsberg and Pudding casts standing + walking, -180..180 deg,
#   lens heights 0/30/60; src/engine/turnCheck.ts)
# on the CURRENT src/engine and compares them pixel by pixel with out/engine/baseline.
# Harald and Weinsberg keep their own frozen code (they don't import src/engine), so engine edits can't change them.
# 0 % changed = the edit changed nothing. Any change must be intended and shown to the user as before/after.
# usage: bash scripts/engine_check.sh            (run from the cartoon-short folder)
#        bash scripts/engine_check.sh --baseline  (re-make the baseline; only after the user approves a look change)
set -e
export REMOTION_TMP='out/remotion-tmp'
FRAMES=30,120,214,260,370,500,650,800,905,960,1050,1197,1300,1470,1550,1650,1760,1860
OUT=out/engine/after; [ "$1" = "--baseline" ] && OUT=out/engine/baseline
rm -rf "$OUT" && mkdir -p "$OUT"
npx tsc --noEmit
BRIDGE_COMP=PuddingS12 BRIDGE_PNG=1 node scripts/bridge-stills.mjs "$OUT/pud_" "$FRAMES" 0.5 2>&1 | grep -E "^still|rror" | grep -v warning || true
BRIDGE_COMP=EngineTurn BRIDGE_PNG=1 node scripts/bridge-stills.mjs "$OUT/turn_" all 1 2>&1 | grep -E "^still|rror" | grep -v warning || true
[ "$1" = "--baseline" ] || python scripts/imgdiff.py out/engine/baseline out/engine/after
