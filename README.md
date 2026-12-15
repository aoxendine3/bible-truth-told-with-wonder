# Bible Truth Told With Wonder (`PRIVATE BACKEND & APP SOURCE REPO`)

> **Repository Role:** **`[PRIVATE — BACKEND, FELLOWSHIP ENGINE & MULTI-PLATFORM SOURCE]`** (`aoxendine3/bible-truth-told-with-wonder-app`)
> - **Local Path:** `~/Developer/bible-truth-told-with-wonder`
> - **Companion Public Storefront & Releases Repo:** `aoxendine3/bible-truth-told-with-wonder` (`~/Developer/bible-truth-told-with-wonder-public`)

A local-first Scripture, archaeology, epigraphy, and apologetics research workbench powered by a 10-specialist fellowship, an **Open Bible Codex** (66 books, 8 public-domain/CC0 translations, side-by-side comparison, concordance search, marginalia, and parchment/scriptorium modes), deterministic citation/scripture guards, and an append-only Notary ledger.

## Cross-Platform Targets (Unified `v1.0.0`)

| Platform | Artifact / Location | Build Command |
| :--- | :--- | :--- |
| **macOS (Apple Silicon, Self-Contained)** | `dist-desktop/BibleTruthToldWithWonder-1.0.0.dmg` (bundles Node.js runtime + Fellowship backend + UI) | `npm run desktop:mac` |
| **Windows 10/11 (Self-Contained)** | `dist-desktop/BibleTruthToldWithWonder-Setup-1.0.0.exe` (bundles `node.exe` + Inno Setup) | Built via `.github/workflows/build.yml` (`build-windows`) |
| **Android (Capacitor 7)** | `android/` (`assembleDebug` / `assembleRelease`, Java 21) | `npm run mobile:sync` + Gradle / CI (`build-android`) |
| **iOS (Capacitor 7)** | `ios/` (`App.xcodeproj`) | `npm run mobile:sync` + Xcode |
| **Web / PWA** | `dist/` & `docs/` (front-facing landing page) | `npm run build` |

## Directory Map

- `src/` — React 19 + TypeScript UI (`App.tsx`, `BibleCodex.tsx`, `bibleService.ts`, `Library.tsx`, `Preferences.tsx`, `TopicalRibbon.tsx`, `FloatingFellowshipBar.tsx`, `fellowshipClient.ts`).
- `functions/` — Self-contained Node.js + SQLite Fellowship server (`:8790`), Ollama tier router (`xoras-golden:latest`, `qwen2.5-coder:14b`, `llama3.2:1b`), and 25 deterministic guard & controller unit tests.
- `packaging/` — Native macOS `.app`/`.dmg` packager (`packaging/macos/`) and Windows Inno Setup installer (`packaging/windows/`).
- `scripts/sync_version.mjs` — Syncs version numbers across macOS, Windows, Android, iOS, and landing page (`npm run version:sync`).

## Verification

```bash
npm run typecheck
npm run build
npm test
npm run mobile:sync
npm run desktop:mac
```

Proprietary. Copyright (c) 2026 Anthony Oxendine / XORAS Systems. All rights reserved.
