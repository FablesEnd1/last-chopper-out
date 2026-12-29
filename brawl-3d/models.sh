#!/bin/sh
# sculpts the fighters again after a change to people.js or cast.js: ./models.sh [names]
cd "$(dirname "$0")" && npx esbuild src/mkmodels.js --bundle --format=iife --outfile=out/mkmodels.js --log-level=warning && node models.js "$@"
