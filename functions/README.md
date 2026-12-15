# Bible Truth Told With Wonder — Fellowship Backend (`[PRIVATE — BACKEND]`)

> **Module Role:** Local-first, self-contained Node.js + SQLite Fellowship server (`src/server.ts`), 10-specialist deterministic routing (`src/fellowship.ts`), 85-source verified scholarly library (`src/library.json`), 7 deterministic truth/citation/scripture guards (`src/guards/`), and append-only SHA-256 Notary ledger.

---

## 1. Architecture & Request Lifecycle

Every question sent to `POST /api/ask` traverses a strict, fail-closed pipeline before a single byte is returned to the UI:

1. **Input & Rate-Limit Budget (`src/guards/budget.ts`)**
   - Rejects empty, malformed, or oversized payloads.
   - Enforces daily per-client and global request ceilings persisted in SQLite (`meter` table).
2. **Deterministic Routing (`src/fellowship.ts`)**
   - Routes to 1 or more of the 10 scholarly specialists (or honors an explicit `specialist` override from the `FloatingFellowshipBar` or `Library` handoff buttons).
   - Selects model tier via `pickTier(question)` (`main` for concise lookups, `deep` for multi-step theological/comparative reasoning).
3. **Live Scripture & Library Evidence Gathering (`src/sources.ts`, `src/library.json`)**
   - Resolves canonical 66-book / 1,189-chapter Scripture references (`src/guards/scripture.ts`) and matches relevant open-access scholarly references from the 85 verified entries in `src/library.json`.
   - Fails soft when offline without hallucinating verses.
4. **Tiered Local Model Execution (`src/server.ts`)**
   - Connects directly to local Ollama (`OLLAMA_URL`, default `http://127.0.0.1:11434`, `num_ctx: 4096`).
   - Walks the fallback chain (`xoras-golden:latest` → `qwen3:4b` → `phi4-mini` → `llama3.2:1b`).
   - **Zero-Ollama Graceful Degradation:** If no local model is reachable (or `backendMode: "offline"` is chosen in Settings), `offlineAnswer()` deterministically assembles Scripture passages + matching Library sources with zero invention.
5. **Controlled Handoff, Contradiction Stop Rule & Independent Witness (`src/guards/controller.ts`)**
   - **Contradiction Stop Rule:** Flags one-sided certainty on contested scholarly topics and requires balanced presentation.
   - **Independent Validator & Witness:** Even if the primary validator approves, an independent witness pass can reject and trigger a bounded revision while preserving immutable run history.
   - **Bounded Retries:** Terminates cleanly with an honest 5-part rejection package rather than looping indefinitely.
6. **Append-Only Cryptographic Notary Ledger (`src/guards/notary.ts`, SQLite triggers)**
   - Every response is hash-chained (`makeSeal(prevSeal, payload, timestamp)`) and written to `${DATA_DIR}/fellowship.db`.
   - SQLite `BEFORE UPDATE` and `BEFORE DELETE` triggers (`ledger_no_update`, `ledger_no_delete`) abort any tampering attempt at the database engine level.

---

## 2. HTTP Endpoints & CORS Policy

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Reports `{ ok, ollama, agents, guards, library, sealed, tiers }`. Used by macOS `dock_host.py` and Windows `launch.cmd` for readiness polling. |
| `/api/ask` | `POST` | Runs the full Fellowship + Guard + Notary pipeline and returns `{ answer, route, sections, guards, trace, tier, models, retrieved, seal }`. |
| `/api/models/recommended` | `GET` | Returns the recommended local quantized model catalog (`qwen3:4b`, `phi4-mini`, `llama3.2:1b`). |
| `/*` (when `STATIC_DIR` is set) | `GET` | Serves the compiled production Vite PWA (`app-dist/`) directly from the same local origin (`127.0.0.1:8790` or `:8791`). |

- **Loopback & Port-Collision Hardening:** `ORIGINS` allows both `:8790` and `:8791` (`127.0.0.1` and `localhost`), plus `capacitor://localhost`. If port `8790` is occupied by another host process, the desktop launchers automatically bind `:8791` and `src/fellowshipClient.ts` routes to `window.location.origin`.

---

## 3. Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8790` | Local TCP port (`8791` used automatically on port collision). |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Local Ollama endpoint. |
| `DATA_DIR` | `~/.bible-truth-fellowship` | Directory holding `fellowship.db` (overridden by desktop launchers to `~/Library/Application Support/...` or `%LOCALAPPDATA%\...`). |
| `STATIC_DIR` | *(unset)* | Path to built frontend `dist/` when running in self-contained desktop mode. |
| `MODEL_MAIN` / `MODEL_DEEP` | `xoras-golden:latest` / `qwen2.5-coder:14b` | Override primary and deep reasoning model tags. |
| `ALLOWED_ORIGINS` | Loopback + Firebase + Capacitor | Comma-separated CORS allowlist. |

---

## 4. Verification & Development Commands

```bash
# Install dependencies (clean reproducible lockfile)
npm ci

# Compile TypeScript and run all 25 backend, guard, controller & Notary tests
npm test

# Build compiled JS into lib/ (consumed by macOS .app and Windows .exe packagers)
npm run build
```

### Troubleshooting
- **`EADDRINUSE` on `:8790`:** The desktop launchers automatically detect an already-healthy Fellowship server (and reuse it) or fail over to `:8791`. When running manually from CLI, pass `PORT=8791 node lib/server.js`.
- **Ollama offline:** Verify `curl --noproxy '*' http://127.0.0.1:11434/api/tags`. Even when Ollama is stopped, `/api/health` returns `200 OK` (`ollama: false`) and `/api/ask` serves deterministic guard-only answers.
