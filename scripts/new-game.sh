#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Start an entry: a copy of games/starter under another name.
#
#   make new-game GAME=my-game
set -euo pipefail
cd "$(dirname "$0")/.."
name=${1:-}
if ! [[ $name =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "usage: make new-game GAME=lowercase-with-dashes"
  exit 2
fi
dir=games/$name
if [ -e "$dir" ]; then
  echo "new-game: $dir is already there"
  exit 1
fi
cp -r games/starter "$dir"
sed -i 's/"kind": "starter"/"kind": "entry"/' "$dir/game.json"
# Blanks for the spec's name, so that the comment box stays square.
sed -i "s/\\. Spec: specs\\/implemented\\/starter-game/.$(printf '%37s' '')/" "$dir"/*.cbl
echo "new-game: $dir is a copy of the starter. Put your title and GitHub"
echo "name in $dir/game.json, then run make play. make games GAME=$name"
echo "says whether it is ready for the gallery."
