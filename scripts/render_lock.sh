#!/usr/bin/env bash
# One render at a time on this PC (32 GB RAM, 8 GB GPU), shared by both Claude accounts.
# Usage: bash scripts/render_lock.sh <command...>    e.g. bash scripts/render_lock.sh bash out/bell/final_r1/render_chunks.sh
# Waits while another render holds the lock, then runs the command and releases the lock when it ends.
# Run it in the background: the wait can be long.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
L1="$ROOT/out/.render.lock"; L2="$ROOT/out/.render.lock2"
# RENDER_LOCK_SLOTS=2 (small previews only, ~3 GB GPU each): take slot 1 or slot 2, so two previews run at once.
# Default (full renders, the other account): slot 1 only, and wait until slot 2 is free too (never beside a preview).
SLOTS="${RENDER_LOCK_SLOTS:-1}"
[ $# -gt 0 ] || { echo "usage: bash scripts/render_lock.sh <command...>"; exit 2; }
mkdir -p "$ROOT/out"
me_wp=$(cat /proc/$$/winpid 2>/dev/null || echo $$)
who="$(basename "${CLAUDE_CONFIG_DIR:-.claude}")"
last=""
stale() {  # $1 = a lock dir: remove it if its holder is gone; returns 0 if it was removed
  local wp; wp=$(sed -n 's/^winpid=//p' "$1/owner" 2>/dev/null)
  if [ -n "$wp" ] && ! tasklist //FI "PID eq $wp" 2>/dev/null | grep -qw "$wp"; then echo "render_lock: removing stale lock $1 (PID $wp gone)"; rm -rf "$1"; return 0; fi
  [ -z "$wp" ] && [ -d "$1" ] && sleep 2 && [ ! -f "$1/owner" ] && { rm -rf "$1"; return 0; }
  return 1
}
take() {  # try to take a slot -> sets L
  if mkdir "$L1" 2>/dev/null; then
    if [ "$SLOTS" = 1 ] && [ -d "$L2" ] && ! stale "$L2"; then rm -rf "$L1"; return 1; fi   # a full render never runs beside a preview
    L="$L1"; return 0
  fi
  if [ "$SLOTS" = 2 ] && mkdir "$L2" 2>/dev/null; then
    if ! grep -q '^slots=2' "$L1/owner" 2>/dev/null && [ -d "$L1" ]; then rm -rf "$L2"; return 1; fi   # slot 1 holds a full render: wait
    L="$L2"; return 0
  fi
  return 1
}
while ! take; do
  L="$L1"; stale "$L1" && continue; [ "$SLOTS" = 2 ] && [ -d "$L2" ] && stale "$L2" && continue
  # shortcut: liveness = the holder's bash PID; a holder killed with taskkill /F leaves its child render running unseen
  info=$(tr '\n' ' ' < "$L/owner" 2>/dev/null)
  [ "$info" != "$last" ] && { echo "render_lock: waiting, render running -> $info"; last="$info"; }
  sleep 20
done
trap 'rm -rf "$L"' EXIT
printf 'account=%s\nwinpid=%s\nslots=%s\nstarted=%s\ncmd=%s\n' "$who" "$me_wp" "$SLOTS" "$(date '+%F %T')" "$*" > "$L/owner"
echo "render_lock: acquired ($who) $(date +%T)"
"$@"
