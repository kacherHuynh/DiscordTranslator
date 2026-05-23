#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/.."

node -e "JSON.parse(require('fs').readFileSync('manifest.json', 'utf8')); console.log('manifest.json valid JSON')"
for file in background.js content-config.js content-ui.js content.js popup.js shortcuts.js; do
  node --check "$file"
done

echo "verification passed"
