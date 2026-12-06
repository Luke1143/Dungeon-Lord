#!/usr/bin/env bash
# Runs the browser tests in a row; exits non-zero when one fails. Screenshots only with "shots" as argument.
# Needs Node and Playwright with Chromium (in the cloud sessions both are installed globally); ESLint comes with `npm ci` (done here when missing).
cd "$(dirname "$0")"
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
[ -d ../node_modules ] || (cd .. && npm ci --silent) || echo "npm ci failed: ESLint and tests/load-order.js need the dev dependencies"       # a fresh checkout: ESLint, its parser, Playwright
status=0
node ../tools/stamp.js       # the version stamps of the page's files (index.html), so a browser never mixes old and new files
(cd .. && npx --no-install eslint .) && echo "ok   eslint" || { echo "FAIL eslint (npx eslint . shows where)"; status=1; }
for f in ../*.js ../game/*.js; do node --check "$f" || { echo "FAIL syntax $f"; status=1; }; done       # every script must parse (a comment once swallowed the code after it)
for t in comments load-order start smoke workshop items work save determinism headless desires hostility pastimes beasts ludus emoji agent banner bridge places rooms prison motion creature-docs docs; do node "$t.js" || status=1; done
if [ "$1" = "shots" ]; then node shots.js "${@:2}" || status=1; node ludus-walk.js || status=1; fi
exit $status
