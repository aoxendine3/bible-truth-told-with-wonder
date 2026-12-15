# Bible Truth Told With Wonder — Cross-Platform Packaging (`[PRIVATE — BACKEND]`)

> **Module Role:** Produces self-contained, zero-prerequisite desktop installers for **macOS** (`.app` + `.dmg`) and **Windows** (Inno Setup `.exe`), synchronized in lockstep with **Android** (Capacitor 7 `.apk`), **iOS** (Capacitor 7), and **Web PWA** via `scripts/sync_version.mjs`.

---

## 1. Self-Contained Design Guarantees

End users who download the desktop installers **do not need Node.js, npm, Git, or Python installed** on their computer:

1. **Bundled Runtime:** Both installers embed a full Node.js runtime (`Contents/Resources/bin/node` + `lib/libnode*.dylib` on macOS; `bin\node.exe` on Windows).
2. **Bundled Backend + Frontend:** Compiled `functions/lib/` and Vite `dist/` ship inside the installer bundle and are served locally over `127.0.0.1`.
3. **Proxy-Proof Local-First Startup:** Both launchers explicitly unset `HTTP_PROXY`, `HTTPS_PROXY`, and `ALL_PROXY` so corporate/system proxies never hijack loopback API calls.
4. **Port-Collision Self-Healing:** If `127.0.0.1:8790` is already running Fellowship, the launcher reuses the healthy window; if another application holds `8790`, the launcher automatically binds `8791`.
5. **Graceful Offline Mode:** If Ollama (`:11434`) is not installed yet, the Open Bible Codex, 85-source Library, Atlas, Paleography, and Debates work immediately, and Fellowship chat falls back to deterministic guard-assembled Scripture + Library answers.

---

## 2. Platform Build Targets

### macOS (`packaging/macos/build_mac.sh` + `dock_host.py`)
- **Output:** `dist-desktop/BibleTruthToldWithWonder-<version>.dmg` + `.dmg.sha256`
- **Dock & Lifecycle Host (`dock_host.py`):** Uses native AppKit via `ctypes` so the app displays its bespoke open-Bible & star icon (`icon.icns`) in the macOS Dock, reopens the browser window on Dock click, and cleanly terminates the child Node.js backend on `⌘Q`.
- **Build Command:**
  ```bash
  npm run desktop:mac
  ```
- **Verification Performed Automatically by `build_mac.sh`:**
  1. `node scripts/sync_version.mjs` (aligns `package.json`, `Info.plist`, Android `versionName`/`versionCode`, iOS, and Pages).
  2. `codesign --verify --deep --strict` on the `.app` bundle.
  3. `hdiutil verify` checksum validation on the `.dmg`.
  4. Emits `shasum -a 256` manifest (`BibleTruthToldWithWonder-<version>.dmg.sha256`).
- **Signing Note:** Defaults to ad-hoc signing (`BTWW_SIGN_IDENTITY="-"`). For public distribution without Gatekeeper prompts, export `BTWW_SIGN_IDENTITY="Developer ID Application: ..."` and notarize with `xcrun notarytool`.

### Windows 10/11 (`packaging/windows/BibleTruthToldWithWonder.iss` + `launch.cmd`)
- **Output:** `dist-desktop/BibleTruthToldWithWonder-Setup-<version>.exe` + `.exe.sha256`
- **Per-User Install:** Uses `PrivilegesRequired=lowest` (installs under `%LOCALAPPDATA%\Programs\Bible Truth Told With Wonder`, requiring zero administrator UAC prompt).
- **Self-Healing Launcher (`launch.cmd`):**
  - Checks `http://127.0.0.1:8790/api/health` before spawning so repeated clicks never launch duplicate servers.
  - Checks `netstat -ano` and falls back to port `8791` if `8790` is occupied.
  - Polls `/api/health` for up to 8 seconds until `200 OK` before opening the default browser.
- **CI Build:** Executed automatically on `windows-latest` in `.github/workflows/build.yml` using Inno Setup (`iscc`).

### Android & iOS (`android/`, `ios/`)
- **Sync Command:**
  ```bash
  npm run mobile:sync
  ```
- **Android CI Build:** Executed on `ubuntu-latest` with **Java 21 (`temurin`)** via `npx cap sync android && cd android && ./gradlew assembleDebug`, uploading the signed debug APK artifact.

---

## 3. Release Verification Checklist

Before cutting a public release tag (`vX.Y.Z`):
1. Run `npx tsc --noEmit && npm run build && npm --prefix functions test` (`25/25` PASS).
2. Run `xoras-sentry . --secrets-only` (`0` findings) and `gitleaks git --no-banner --redact .` (`0` leaks).
3. Run `npm run desktop:mac` and verify `hdiutil verify` + SHA-256.
4. Push `main` + tag `vX.Y.Z` and confirm all 4 GitHub Actions jobs (`scan-and-test`, `build-macos`, `build-windows`, `build-android`) + `pages-build-deployment` finish green.
