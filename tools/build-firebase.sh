#!/usr/bin/env bash
# Rebuild js/vendor/firebase.js from tools/firebase-entry.js.
# Run from the repository root: bash tools/build-firebase.sh
set -euo pipefail
work=$(mktemp -d)
cp tools/firebase-entry.js "$work/entry.js"
(cd "$work" && npm init -y >/dev/null && npm i firebase@13.5.1 esbuild --silent)
ver=$(node -p "require('$work/node_modules/firebase/package.json').version")
{
  echo "// Firebase JS SDK $ver (Apache License 2.0, Google LLC): app, auth and"
  echo "// Firestore Lite, bundled by tools/build-firebase.sh. Do not edit by hand."
  (cd "$work" && npx esbuild entry.js --bundle --format=esm --minify --platform=browser --target=es2020 --legal-comments=eof)
} > js/vendor/firebase.js
rm -rf "$work"
echo "Wrote js/vendor/firebase.js (Firebase $ver)"
