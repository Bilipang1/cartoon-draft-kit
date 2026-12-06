#!/usr/bin/env bash
# HOOK TESTS ONLY (2026-11-24): one quick hook clip at a time beside the paused-proof final render (32 GB RAM, 8 GB GPU), shared by both Claude accounts.
# Usage: bash scripts/render_lock.sh <command...>    e.g. bash scripts/render_lock.sh bash out/bell/final_r1/render_chunks.sh
# Waits while another render holds the lock, then runs the command and releases the lock when it ends.
# Run it in the background: the wait can be long.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
L="$ROOT/out/.hook.lock"
[ $# -gt 0 ] || { echo "usage: bash scripts/render_lock.sh <command...>"; exit 2; }
mkdir -p "$ROOT/out"
me_wp=$(cat /proc/$$/winpid 2>/dev/null || echo $$)
who="$(basename "${CLAUDE_CONFIG_DIR:-.claude}")"
last=""
while ! mkdir "$L" 2>/dev/null; do
  wp=$(sed -n 's/^winpid=//p' "$L/owner" 2>/dev/null)
  # shortcut: liveness = the holder's bash PID; a holder killed with taskkill /F leaves its child render running unseen
  if [ -n "$wp" ] && ! tasklist //FI "PID eq $wp" 2>/dev/null | grep -qw "$wp"; then
    echo "render_lock: removing stale lock (PID $wp gone)"; rm -rf "$L"; continue
  fi
  [ -z "$wp" ] && [ -d "$L" ] && sleep 2 && [ ! -f "$L/owner" ] && { rm -rf "$L"; continue; }  # half-written lock
  info=$(tr '\n' ' ' < "$L/owner" 2>/dev/null)
  [ "$info" != "$last" ] && { echo "render_lock: waiting, render running -> $info"; last="$info"; }
  sleep 20
done
trap 'rm -rf "$L"' EXIT
printf 'account=%s\nwinpid=%s\nstarted=%s\ncmd=%s\n' "$who" "$me_wp" "$(date '+%F %T')" "$*" > "$L/owner"
echo "render_lock: acquired ($who) $(date +%T)"
"$@"
