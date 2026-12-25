#!/usr/bin/env bash
# Private local exercise. Run with bash from a checkout or the isolated deployment bundle.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
scratch=$(mktemp -d "${TMPDIR:-/tmp}/alder-assurance.XXXXXXXX")
operator=
cleanup(){
  if [[ -n "$operator" ]]; then kill "$operator" 2>/dev/null || true; fi
  rm -rf -- "$scratch"
}
trap cleanup EXIT
export ALDER_HOME="$scratch/primary"
export ALDER_TLS_KEY="$scratch/server.key" ALDER_TLS_CERT="$scratch/server.crt" ALDER_PORT=0
openssl req -x509 -newkey rsa:3072 -nodes -sha256 -subj '/CN=Alder Training' -addext 'subjectAltName=IP:127.0.0.1' -days 1 -keyout "$ALDER_TLS_KEY" -out "$ALDER_TLS_CERT" 2>"$scratch/keylog"
# Only forward the URL, never retain generated credentials in a log.
node pilot/start.mjs > >(sed -nu '/^Alder Crossing training only/s/.* · //p' >"$scratch/site") &
operator=$!
for attempt in {1..120}; do [[ -s "$scratch/site" ]] && break; sleep .1; done
url=$(cat "$scratch/site")
[[ "$url" =~ ^https://127\.0\.0\.1:[0-9]+$ ]]
ALDER_PORT="${url##*:}" node deployment/health.mjs
curl --proto '=https' --cacert "$ALDER_TLS_CERT" -fsS "$url/" | grep 'Town hall, online' >/dev/null
curl --proto '=https' --cacert "$ALDER_TLS_CERT" -fsS "$url/staff/login" | grep 'Sign in' >/dev/null
kill "$operator"; wait "$operator" || true; operator=
node pilot/start.mjs backup "$scratch/snapshot"
# Recipient private key exists here for this synthetic recovery test only.
openssl req -x509 -newkey rsa:3072 -nodes -subj '/CN=Offline exercise custodian' -days 1 -keyout "$scratch/custodian.key" -out "$scratch/recipient.crt" 2>>"$scratch/keylog"
openssl cms -encrypt -binary -aes-256-gcm -outform DER -in "$scratch/snapshot/town.sqlite" -out "$scratch/snapshot.cms" "$scratch/recipient.crt"
mkdir "$scratch/verified"
if openssl cms -decrypt -binary -inform DER -in "$scratch/snapshot.cms" -inkey "$ALDER_TLS_KEY" -out "$scratch/rejected" 2>/dev/null; then exit 1; fi
openssl cms -decrypt -binary -inform DER -in "$scratch/snapshot.cms" -inkey "$scratch/custodian.key" -out "$scratch/verified/town.sqlite"
cmp "$scratch/verified/town.sqlite" "$scratch/snapshot/town.sqlite"
cp "$scratch/snapshot/sha256" "$scratch/verified/"
export ALDER_HOME="$scratch/recovered"
node pilot/start.mjs restore "$scratch/verified"
node pilot/start.mjs check
echo 'PASS · trusted loopback TLS, encrypted recipient copy, wrong key refused, byte comparison, isolated restore'
