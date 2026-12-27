#!/bin/sh
# makes game.js out of src
cd "$(dirname "$0")" && for n in main look; do npx esbuild src/$n.js --bundle --minify --format=iife --outfile=out/$n.js --log-level=warning --legal-comments=none || exit 1; done
