#!/bin/bash
# tools/setup.sh [webkit]  : gets a fresh workspace ready, builds the game and runs the engine tests. Needs Node 22 or newer
# With "webkit" it also installs Safari's engine for the WebKit checks
set -e
cd "$(dirname "$0")/.."
npm install --no-audit --no-fund
# The browser checks need Playwright and Google Chrome. Claude's workspace has both; elsewhere Playwright is installed here
if [ -d /opt/npm-tools/node_modules/playwright ]; then ln -sfn /opt/npm-tools/node_modules/playwright node_modules/playwright; else npm install --no-save --no-audit --no-fund playwright; fi
[ -x /usr/bin/google-chrome ] || echo "There is no /usr/bin/google-chrome here. The browser checks expect it (executablePath in tools/*.mjs)."
if [ "$1" = webkit ]; then apt-get update -qq; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends webkit2gtk-driver xvfb >/dev/null; which WebKitWebDriver Xvfb; fi
mkdir -p shots/cmp
node tools/build.mjs --dev
npm test 2>&1 | grep -E "^# (tests|pass|fail)|^ℹ (tests|pass|fail)|^not ok|✖" | head -20
