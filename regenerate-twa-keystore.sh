#!/usr/bin/env bash
#
# Regenerate the Airdrome TWA signing keystore.
#
# WARNING: this changes the app signing identity. Existing installations
# signed with the old key must be uninstalled before installing the new APK,
# and the Digital Asset Links fingerprint must be redeployed.
#
# Usage:
#   ./regenerate-twa-keystore.sh
#
# The script prompts for the keystore password (used for the key as well).
# It backs up the old keystore, regenerates it, updates twa-manifest.json,
# both assetlinks.json files, and writes .twa-signing.env for build-twa.sh.
#
# Non-interactive:
#   BUBBLEWRAP_KEYSTORE_PASSWORD=... BUBBLEWRAP_KEY_PASSWORD=... ./regenerate-twa-keystore.sh
#
set -euo pipefail

if [ "$(id -u)" -eq 0 ]; then
  echo "Refusing to run regenerate-twa-keystore.sh as root." >&2
  echo "Run it as your normal user." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

TWA_DIR="$SCRIPT_DIR/android-twa"
KEYSTORE="$TWA_DIR/android.keystore"
MANIFEST="$TWA_DIR/twa-manifest.json"
CHECKSUM_FILE="$TWA_DIR/manifest-checksum.txt"
ASSETLINKS_TWA="$TWA_DIR/assetlinks.json"
ASSETLINKS_PUBLIC="$SCRIPT_DIR/public/.well-known/assetlinks.json"
SIGNING_ENV="$SCRIPT_DIR/.twa-signing.env"

ALIAS="android"
DNAME="CN=Airdrome, OU=Airdrome, O=Airdrome, C=FR"
VALIDITY_DAYS=10000
KEY_SIZE=2048

if [ ! -d "$TWA_DIR" ]; then
  echo "Missing $TWA_DIR. Generate the TWA project first." >&2
  exit 1
fi

find_keytool() {
  if command -v keytool >/dev/null 2>&1; then
    command -v keytool
    return 0
  fi

  local candidate

  for candidate in \
    "$HOME/.bubblewrap/jdk/jdk-21"*/bin/keytool \
    "$HOME/.bubblewrap/jdk/jdk-17"*/bin/keytool \
    /usr/lib/jvm/java-21-openjdk*/bin/keytool \
    /usr/lib/jvm/java-17-openjdk*/bin/keytool; do
    if [ -x "$candidate" ]; then
      printf '%s\n' "$candidate"
      return 0
    fi
  done

  return 1
}

if ! KEYTOOL="$(find_keytool)"; then
  echo "No keytool found. Install a JDK or set up Bubblewrap first." >&2
  exit 1
fi

if [ -z "${BUBBLEWRAP_KEYSTORE_PASSWORD:-}" ]; then
  read -r -s -p "New keystore password: " BUBBLEWRAP_KEYSTORE_PASSWORD
  echo
fi

if [ -z "${BUBBLEWRAP_KEY_PASSWORD:-}" ]; then
  read -r -s -p "Confirm password: " CONFIRM_PASSWORD
  echo

  if [ "$BUBBLEWRAP_KEYSTORE_PASSWORD" != "$CONFIRM_PASSWORD" ]; then
    echo "Passwords do not match." >&2
    exit 1
  fi

  BUBBLEWRAP_KEY_PASSWORD="$BUBBLEWRAP_KEYSTORE_PASSWORD"
fi

if [ "${#BUBBLEWRAP_KEYSTORE_PASSWORD}" -lt 6 ]; then
  echo "The keystore password must be at least 6 characters." >&2
  exit 1
fi

if [ -f "$KEYSTORE" ]; then
  BACKUP="$KEYSTORE.bak-$(date +%Y%m%d-%H%M%S)"
  cp -p "$KEYSTORE" "$BACKUP"
  echo "==> Backed up old keystore to $BACKUP"
fi

rm -f "$KEYSTORE"

echo "==> Generating new keystore"
"$KEYTOOL" -genkeypair -v \
  -keystore "$KEYSTORE" \
  -alias "$ALIAS" \
  -keyalg RSA \
  -keysize "$KEY_SIZE" \
  -validity "$VALIDITY_DAYS" \
  -storepass "$BUBBLEWRAP_KEYSTORE_PASSWORD" \
  -keypass "$BUBBLEWRAP_KEY_PASSWORD" \
  -dname "$DNAME"

FINGERPRINT="$("$KEYTOOL" -list -v \
  -keystore "$KEYSTORE" \
  -alias "$ALIAS" \
  -storepass "$BUBBLEWRAP_KEYSTORE_PASSWORD" |
  sed -n 's/^[[:space:]]*SHA256: //p' |
  head -n 1 |
  tr -d '[:space:]')"

FINGERPRINT_HEX="$(printf '%s' "$FINGERPRINT" | tr -d ':' | tr '[:lower:]' '[:upper:]')"

if [ "${#FINGERPRINT_HEX}" -ne 64 ]; then
  echo "Could not read the SHA-256 fingerprint from the new keystore." >&2
  exit 1
fi

FINGERPRINT_FORMATTED="$(printf '%s' "$FINGERPRINT_HEX" | sed 's/../&:/g; s/:$//')"

echo "==> SHA-256 fingerprint: $FINGERPRINT_FORMATTED"

node - "$MANIFEST" "$FINGERPRINT_FORMATTED" "$ALIAS" <<'NODE'
const fs = require('node:fs')

const [manifestFile, fingerprint, alias] = process.argv.slice(2)
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'))

manifest.signingKey = manifest.signingKey || {}
manifest.signingKey.path = 'android.keystore'
manifest.signingKey.alias = alias
manifest.fingerprints = [{ name: alias, value: fingerprint }]

fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n')
NODE

if command -v sha1sum >/dev/null 2>&1; then
  CHECKSUM="$(sha1sum "$MANIFEST" | awk '{print $1}')"
  printf '%s' "$CHECKSUM" > "$CHECKSUM_FILE"
elif command -v shasum >/dev/null 2>&1; then
  CHECKSUM="$(shasum -a 1 "$MANIFEST" | awk '{print $1}')"
  printf '%s' "$CHECKSUM" > "$CHECKSUM_FILE"
else
  node - "$MANIFEST" "$CHECKSUM_FILE" <<'NODE'
const fs = require('node:fs')
const crypto = require('node:crypto')

const [manifest, checksum] = process.argv.slice(2)
const data = fs.readFileSync(manifest)

fs.writeFileSync(checksum, crypto.createHash('sha1').update(data).digest('hex'))
NODE
fi

node - "$ASSETLINKS_TWA" "$ASSETLINKS_PUBLIC" "$FINGERPRINT_FORMATTED" <<'NODE'
const fs = require('node:fs')

const [twaFile, publicFile, fingerprint] = process.argv.slice(2)

for (const file of [twaFile, publicFile]) {
  const entries = JSON.parse(fs.readFileSync(file, 'utf8'))

  for (const entry of entries) {
    if (entry.target) {
      entry.target.sha256_cert_fingerprints = [fingerprint]
    }
  }

  fs.writeFileSync(file, JSON.stringify(entries, null, 2) + '\n')
}
NODE

umask 077

{
  printf 'export BUBBLEWRAP_KEYSTORE_PASSWORD=%q\n' "$BUBBLEWRAP_KEYSTORE_PASSWORD"
  printf 'export BUBBLEWRAP_KEY_PASSWORD=%q\n' "$BUBBLEWRAP_KEY_PASSWORD"
} > "$SIGNING_ENV"

chmod 600 "$SIGNING_ENV"

echo "==> Wrote signing passwords to $SIGNING_ENV"
echo "==> Updated $MANIFEST"
echo "==> Updated $ASSETLINKS_TWA"
echo "==> Updated $ASSETLINKS_PUBLIC"
echo
echo "Next steps:"
echo "  1. Deploy public/.well-known/assetlinks.json to the PWA host."
echo "  2. Uninstall the old TWA from devices signed with the previous key."
echo "  3. Run ./build-twa.sh to build and sign the new APK."
