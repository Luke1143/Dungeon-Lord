#!/usr/bin/env bash
# Runs the browser tests in a row; exits non-zero when one fails. Screenshots only with "shots" as argument.
# Needs Node and Playwright with Chromium (in the cloud sessions both are installed globally).
cd "$(dirname "$0")"
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
status=0
for f in ../*.js ../game/*.js; do node --check "$f" || { echo "FAIL syntax $f"; status=1; }; done       # every script must parse (a comment once swallowed the code after it)
for t in comments load-order smoke work save determinism ludus emoji agent banner bridge places rooms prison motion; do node "$t.js" || status=1; done
if [ "$1" = "shots" ]; then node shots.js "${@:2}" || status=1; node ludus-walk.js || status=1; fi
exit $status
