#!/bin/bash
# sounds.sh <folder>: makes the files listed in scenes/sounds.txt (name|request|design) with the earshot command
set -e; r="$(cd "$(dirname "$0")/.." && pwd)"; mkdir -p "$1"
while IFS='|' read -r n w s; do [ -n "$n" ] && earshot make "$w" ${s:+--sound "$s"} -o "$1/$n.wav" </dev/null | head -1; done < "$r/scenes/sounds.txt"
