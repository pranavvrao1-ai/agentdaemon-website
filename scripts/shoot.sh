#!/usr/bin/env bash
# Full-page screenshots with the installed Chrome: scripts/shoot.sh <url> <width> <height> <out.png>
C="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
out="$4"; case "$out" in /*) ;; *) out="$PWD/$out";; esac
"$C" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size="$2,$3" \
  --virtual-time-budget=8000 --screenshot="$(cygpath -w "$out" 2>/dev/null || echo "$out")" "$1" 2>/dev/null
