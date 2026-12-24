#!/bin/bash
# names used but never defined, in every script of the working tree (or of the folder given)
cd /home/claude/lint; rm -rf js; cp -r "${1:-/home/claude/games}/wayfarer/js" js; rm -f js/three*.js js/gltf/*; npx eslint js 2>&1 | grep -v "^$"
