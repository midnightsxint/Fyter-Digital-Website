#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null ; then
  echo "Install Node.js 24 LTS from nodejs.org and reopen this launcher."
  read -r -p 'Press Return to close.' answer
  exit 1
fi
node preview.mjs "$@" || { read -r -p 'Press Return to close.' answer; exit 1; }
