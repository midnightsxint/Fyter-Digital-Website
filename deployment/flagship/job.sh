#!/bin/sh
set -eu
umask 077
export PATH=/usr/bin
case "$1" in
  monitor|expire|backup) ;;
  prune) test "${FYTER_PRUNE_APPROVED:-false}" = true ;;
  worker) test -n "${CREDENTIALS_DIRECTORY:-}" ;;
  *) exit 64 ;;
esac
exec /usr/bin/node reconcile.js "$1"
