#!/bin/zsh
# FMC_SRC=<fmc checkout> make.sh : renders in the scratch folder -> assets -> calibre.bin -> preview sheet
H=${0:a:h};R=${RENDERS:-/tmp/calibre};export NODE_NO_WARNINGS=1
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python $H/post.py -- $R $H/assets 2 2>&1 | grep -E "Error|line" 
node $H/build.mjs && node $H/../preview.mjs $H/../../../../bin/calibre.bin $R/prev "main 10:09:36 battery=72" "main 7:05 steps=640 battery=100" "main 12:30 battery=45 steps=0" "main 23:58 steps=12840 battery=9 hr=128" "main 1:11 is24h=0" "main 3:47:15 battery=30" "aod 10:09" "aod 7:05" "$@"
