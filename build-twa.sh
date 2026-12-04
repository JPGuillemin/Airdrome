#!/usr/bin/env bash
#
# Rebuild the Airdrome TWA APK/AAB.
#
# The TWA is a thin Android shell around the hosted PWA
# (https://jpguillemin.github.io/Airdrome/). Rebuilding the APK does not
# deploy web changes: run ./build.sh and deploy dist/ for that.
#
# Usage:
#   ./build-twa.sh
#   ./build-twa.sh --skip-validation
#   ./build-twa.sh --skip-signing
#   ./build-twa.sh --install
#   ./build-twa.sh --no-version-sync
#
# Signing:
#   Bubblewrap prompts for the keystore and key passwords. To run
#   non-interactively, export both:
#     BUBBLEWRAP_KEYSTORE_PASSWORD=...
#     BUBBLEWRAP_KEY_PASSWORD=...
#
set -euo pipefail

if [ "$(id -u)" -eq 0 ]; then
  echo "Refusing to run build-twa.sh as root: it would leave root-owned files." >&2
  echo "Run it as your normal user." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Load local signing passwords when present (written by
# regenerate-twa-keystore.sh).
if [ -f "$SCRIPT_DIR/.twa-signing.env" ]; then
  # shellcheck disable=SC1091
  . "$SCRIPT_DIR/.twa-signing.env"
fi

source VERSION

TWA_DIR="$SCRIPT_DIR/android-twa"
MANIFEST="$TWA_DIR/twa-manifest.json"
GRADLE_FILE="$TWA_DIR/app/build.gradle"
CHECKSUM_FILE="$TWA_DIR/manifest-checksum.txt"

SKIP_VALIDATION=0
SKIP_SIGNING=0
INSTALL_AFTER_BUILD=0
SYNC_VERSION=1

for arg in "$@"; do
  case "$arg" in
    --skip-validation) SKIP_VALIDATION=1 ;;
    --skip-signing) SKIP_SIGNING=1 ;;
    --install) INSTALL_AFTER_BUILD=1 ;;
    --no-version-sync) SYNC_VERSION=0 ;;
    -h|--help)
      sed -n '2,21p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

if [ ! -f "$MANIFEST" ]; then
  echo "Missing $MANIFEST" >&2
  echo "Generate the TWA project with Bubblewrap first." >&2
  exit 1
fi

if [ ! -f "$GRADLE_FILE" ]; then
  echo "Missing $GRADLE_FILE" >&2
  exit 1
fi

if [ "$SYNC_VERSION" = 1 ]; then
  echo "==> Syncing TWA version to $VERSION ($VERSION_CODE)"

  node - "$MANIFEST" "$VERSION" "$VERSION_CODE" <<'NODE'
const fs = require('node:fs')

const file = process.argv[2]
const version = process.argv[3]
const versionCode = Number(process.argv[4])

const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
manifest.appVersion = version
manifest.appVersionCode = versionCode

fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n')
NODE

  sed -i -E \
    -e "s/versionCode [0-9]+/versionCode $VERSION_CODE/" \
    -e "s/versionName \"[^\"]*\"/versionName \"$VERSION\"/" \
    "$GRADLE_FILE"

  # Keep Bubblewrap from asking to regenerate the Android project.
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

const manifest = process.argv[2]
const checksum = process.argv[3]
const data = fs.readFileSync(manifest)

fs.writeFileSync(checksum, crypto.createHash('sha1').update(data).digest('hex'))
NODE
  fi
else
  echo "==> Keeping existing TWA version"
fi

if command -v bubblewrap >/dev/null 2>&1; then
  BUBBLEWRAP=(bubblewrap)
else
  BUBBLEWRAP=(npx --yes @bubblewrap/cli)
fi

BUILD_ARGS=()

if [ "$SKIP_VALIDATION" = 1 ]; then
  BUILD_ARGS+=(--skipPwaValidation)
fi

if [ "$SKIP_SIGNING" = 1 ]; then
  BUILD_ARGS+=(--skipSigning)
fi

echo "==> Building TWA"
(cd "$TWA_DIR" && "${BUBBLEWRAP[@]}" build "${BUILD_ARGS[@]}")

if [ "$SKIP_SIGNING" = 1 ]; then
  APK="$TWA_DIR/app-release-unsigned-aligned.apk"
  AAB="$TWA_DIR/app/build/outputs/bundle/release/app-release.aab"
else
  APK="$TWA_DIR/app-release-signed.apk"
  AAB="$TWA_DIR/app-release-bundle.aab"
fi

if [ ! -f "$APK" ]; then
  echo "Expected APK not found: $APK" >&2
  exit 1
fi

mkdir -p "$SCRIPT_DIR/artifacts"

if [ "$SKIP_SIGNING" = 1 ]; then
  APK_NAME="airdrome-${VERSION}-unsigned.apk"
  AAB_NAME="airdrome-${VERSION}-unsigned.aab"
else
  APK_NAME="airdrome-${VERSION}.apk"
  AAB_NAME="airdrome-${VERSION}.aab"
fi

APK_TARGET="$SCRIPT_DIR/artifacts/$APK_NAME"
cp "$APK" "$APK_TARGET"
echo "==> APK: $APK_TARGET"

if [ -f "$AAB" ]; then
  AAB_TARGET="$SCRIPT_DIR/artifacts/$AAB_NAME"
  cp "$AAB" "$AAB_TARGET"
  echo "==> AAB: $AAB_TARGET"
fi

if [ "$INSTALL_AFTER_BUILD" = 1 ]; then
  if [ "$SKIP_SIGNING" = 1 ]; then
    echo "Cannot install an unsigned APK; rebuild without --skip-signing." >&2
    exit 1
  fi

  echo "==> Installing on connected device"
  (cd "$TWA_DIR" && "${BUBBLEWRAP[@]}" install)
fi
