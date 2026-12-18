#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v node > /dev/null && node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"; then
  exec node tools/jugar.mjs "$@"
fi
if [ "$(uname -s)" = Darwin ]; then
  exec open Almeria.html
fi
exec xdg-open Almeria.html
