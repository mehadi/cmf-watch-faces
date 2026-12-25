#!/bin/zsh
# run.sh ss samples layer...   renders into the scratch folder
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python ${0:a:h}/scene.py -- ${RENDERS:-/tmp/calibre} "$@" 2>&1 | grep -E "Error|error|line|RENDER|BUILD|\^|Warn" | tail -30
