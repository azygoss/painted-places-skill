#!/bin/bash
# new-project.sh <folder>: a working project with engine, tools and the five finished places. Never overwrites an existing scene folder.
set -e; s="$(cd "$(dirname "$0")/.." && pwd)"; d="${1:?usage: new-project.sh <folder>}"
[ -e "$d/scenes" ] && { echo "$d already has scenes, nothing copied"; exit 1; }
mkdir -p "$d"; cp -r "$s/assets/project/." "$d/"; mkdir -p "$d/out"; echo "ready: cd $d && node tools/stills.mjs out/s _template 1,3.5,7 1080"
