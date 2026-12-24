#!/bin/sh
# Xcode runs this at every build: it copies the game from the repository into the app, and points three.js at the copy
# in ios/three, so that the app needs no network. By hand: sh ios/copy-game.sh some/folder
set -eu
cd "$(dirname "$0")/.."
OUT="${1:-${TARGET_BUILD_DIR:-}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:-}/game}"
case "$OUT" in //game) echo "error: say where to copy the game to"; exit 1;; esac
rm -rf "$OUT"; mkdir -p "$OUT/icons"
cp ./*.js manifest.webmanifest "$OUT/"; rm "$OUT/sw.js" # offline saving is for the website only
cp -R menu fonts beasts one-promise "$OUT/"; cp icons/logo-*.png "$OUT/icons/"
cp -R ios/three "$OUT/three"
sed 's#https://cdn\.jsdelivr\.net/npm/three@0\.170\.0/#./three/#g' index.html > "$OUT/index.html"
if grep -l 'https\{0,1\}://cdn\.' "$OUT"/*.html "$OUT"/*.js; then
  echo "error: the files above still load something from the network. Did the three.js version change? Update ios/three and this script"; exit 1
fi
