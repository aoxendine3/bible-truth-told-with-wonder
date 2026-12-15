# Bible Truth Told With Wonder — Desktop & Mobile Packaging (`PRIVATE BACKEND`)

> **Module Role:** Self-contained desktop installers with embedded Node.js runtime so end users need zero Node/Python setup on their machine.

## Targets

- **macOS (`packaging/macos/build_mac.sh` + `dock_host.py`):** Embeds Node.js runtime, compiled `functions/lib/`, and Vite `dist/` inside `Bible Truth Told With Wonder.app`, verifies checksum, and emits `dist-desktop/BibleTruthToldWithWonder-<version>.dmg` + `.sha256`.
- **Windows (`packaging/windows/BibleTruthToldWithWonder.iss` + `launch.cmd`):** Bundles portable `node.exe` + Fellowship server + UI into `BibleTruthToldWithWonder-Setup-<version>.exe`.
