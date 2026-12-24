#!/bin/sh
# ./shot.sh out.png [scale]
cd "$(dirname "$0")" && node build.mjs && P=$(mktemp -d) && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$P" --enable-logging=stderr --hide-scrollbars --force-device-scale-factor=${2:-1} --window-size=1240,1080 --virtual-time-budget=20000 --screenshot="$1" "file://$PWD/mockup.html" 2>&1 | grep -E 'CONSOLE|written'; rm -rf "$P"
