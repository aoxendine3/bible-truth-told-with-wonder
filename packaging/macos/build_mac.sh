#!/usr/bin/env bash
# Build "Bible Truth Told With Wonder.app" and a drag-to-Applications DMG on macOS.
# Matches Sophia Labs' clean macOS packaging pattern (ad-hoc signed locally; Developer ID + notarization ready).
set -euo pipefail

cd "$(dirname "$0")/../.."
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

VERSION=$(node -p "require('./package.json').version")
APP_NAME="Bible Truth Told With Wonder"
APP_BUNDLE="dist-desktop/${APP_NAME}.app"
DMG_PATH="dist-desktop/BibleTruthToldWithWonder-${VERSION}.dmg"
IDENTITY="${BTWW_SIGN_IDENTITY:--}"

echo "=== 1. Building Frontend PWA & Fellowship Backend (v${VERSION}) ==="
npm run build
npm --prefix functions run build

echo "=== 2. Assembling Self-Contained macOS .app Bundle (Bundled Node.js Runtime) ==="
rm -rf dist-desktop
mkdir -p "${APP_BUNDLE}/Contents/MacOS" "${APP_BUNDLE}/Contents/Resources/app-dist" "${APP_BUNDLE}/Contents/Resources/fellowship-server" "${APP_BUNDLE}/Contents/Resources/bin"

cp -R dist/. "${APP_BUNDLE}/Contents/Resources/app-dist/"
cp -R functions/lib/. "${APP_BUNDLE}/Contents/Resources/fellowship-server/"
cp packaging/macos/icon.icns "${APP_BUNDLE}/Contents/Resources/icon.icns"

# Bundle the local arm64 Node.js runtime + its @rpath libnode dylib directly inside the .app so users need ZERO host Node install!
HOST_NODE="$(readlink -f "$(command -v node)")"
HOST_NODE_LIB="$(dirname "$(dirname "${HOST_NODE}")")/lib"
mkdir -p "${APP_BUNDLE}/Contents/Resources/lib"
cp "${HOST_NODE}" "${APP_BUNDLE}/Contents/Resources/bin/node"
chmod +x "${APP_BUNDLE}/Contents/Resources/bin/node"
if ls "${HOST_NODE_LIB}"/libnode*.dylib >/dev/null 2>&1; then
  cp "${HOST_NODE_LIB}"/libnode*.dylib "${APP_BUNDLE}/Contents/Resources/lib/"
fi

cat > "${APP_BUNDLE}/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleDisplayName</key>
  <string>${APP_NAME}</string>
  <key>CFBundleExecutable</key>
  <string>BibleTruthToldWithWonder</string>
  <key>CFBundleIconFile</key>
  <string>icon.icns</string>
  <key>CFBundleIdentifier</key>
  <string>systems.xoras.bibletruthwonder</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>${APP_NAME}</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>${VERSION}</string>
  <key>CFBundleVersion</key>
  <string>${VERSION}</string>
  <key>LSMinimumSystemVersion</key>
  <string>13.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

cat > "${APP_BUNDLE}/Contents/MacOS/BibleTruthToldWithWonder" <<'LAUNCHER'
#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy ALL_PROXY all_proxy

CONTENTS_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RES_DIR="${CONTENTS_DIR}/Resources"
DATA_DIR="${HOME}/Library/Application Support/Bible Truth Told With Wonder"
mkdir -p "${DATA_DIR}"

NODE_BIN="${RES_DIR}/bin/node"
if [[ ! -x "${NODE_BIN}" ]]; then
  NODE_BIN="$(command -v node || true)"
fi
if [[ -z "${NODE_BIN}" ]]; then
  osascript -e 'display dialog "Embedded Node.js runtime not found." buttons {"OK"} default button 1 with icon caution'
  exit 1
fi

PORT=8790
if lsof -iTCP:${PORT} -sTCP:LISTEN >/dev/null 2>&1; then
  PORT=8791
fi

export PORT
export STATIC_DIR="${RES_DIR}/app-dist"
export DATA_DIR
export ALLOWED_ORIGINS="http://127.0.0.1:${PORT},http://localhost:${PORT}"

"${NODE_BIN}" "${RES_DIR}/fellowship-server/server.js" >>"${DATA_DIR}/fellowship.log" 2>&1 &
SERVER_PID=$!

for _ in $(seq 1 40); do
  if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    break
  fi
  sleep 0.15
done

URL="http://127.0.0.1:${PORT}/"
if [[ -d "/Applications/Google Chrome.app" ]]; then
  open -na "Google Chrome" --args --app="${URL}"
elif [[ -d "/Applications/Brave Browser.app" ]]; then
  open -na "Brave Browser" --args --app="${URL}"
else
  open "${URL}"
fi
LAUNCHER
chmod +x "${APP_BUNDLE}/Contents/MacOS/BibleTruthToldWithWonder"

echo "=== 3. Signing .app Bundle (${IDENTITY}) ==="
codesign --force --deep --sign "${IDENTITY}" "${APP_BUNDLE}"
codesign --verify --deep --strict "${APP_BUNDLE}"

echo "=== 4. Creating Drag-to-Applications DMG ==="
STAGE="$(mktemp -d)"
trap 'rm -rf "${STAGE}"' EXIT
cp -R "${APP_BUNDLE}" "${STAGE}/"
ln -s /Applications "${STAGE}/Applications"
hdiutil create -volname "${APP_NAME}" -srcfolder "${STAGE}" -ov -format UDZO "${DMG_PATH}" >/dev/null
hdiutil verify "${DMG_PATH}" >/dev/null
shasum -a 256 "${DMG_PATH}" | tee "${DMG_PATH}.sha256"
echo "Built and verified ${DMG_PATH}"
