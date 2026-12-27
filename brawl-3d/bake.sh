#!/bin/sh
# measures the 3D attacks again and writes src/shapes.js
cd "$(dirname "$0")" && npx esbuild src/bake.js --bundle --format=iife --outfile=out/bake.js --log-level=warning && node bake.js && ./build.sh
