#!/bin/sh
# rules only, for tests without a picture
cd "$(dirname "$0")" && npx esbuild src/rules.js --bundle --format=cjs --outfile=out/rules.cjs --log-level=warning
