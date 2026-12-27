# Security Policy

**Bible Truth Told With Wonder** is engineered on a local-first, zero-cloud-telemetry, fail-closed architecture.

---

## Security Architecture & Enforced Controls

| Boundary | Enforcement Mechanism | Source |
| :--- | :--- | :--- |
| **Origin Isolation** | Fellowship server validates `Origin` against an explicit allowlist (`127.0.0.1`, `localhost`, `capacitor://localhost`, `https://localhost`, official web origins) and returns `403` for untrusted websites. | `functions/src/server.ts` |
| **Private-LAN Transport Guard** | Plaintext `http://` is permitted **only** for loopback (`127.0.0.1`, `localhost`, `::1`), `.local` mDNS hosts, and private RFC-1918 / CGNAT mesh subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `100.64.0.0/10`). Plaintext `http://` to any public IP or domain is hard-blocked in both TypeScript (`validateNodeUrl`) and native Android Java (`TabletBridgePlugin.isAllowedLanOrHttps`), and HTTP redirects are disabled (`setInstanceFollowRedirects(false)`). | `src/brainNetwork.ts`, `android/.../TabletBridgePlugin.java` |
| **WebView Hardening** | Capacitor runs under `androidScheme: "https"` with `allowMixedContent: false`. Print preview WebViews run with JavaScript, file access, content access, and external navigation disabled. | `capacitor.config.json`, `TabletBridgePlugin.java` |
| **Optional LAN Pairing Token** | Setting `FELLOWSHIP_LAN_TOKEN` requires all non-loopback private LAN callers to supply a matching `X-Fellowship-Token` header verified via constant-time `crypto.timingSafeEqual`. Proxy headers (`cf-connecting-ip`, `x-forwarded-for`) are never treated as trusted local LAN traffic. | `functions/src/server.ts` |
| **Credential Hygiene** | Embedded credentials in node URLs (`http://user:pass@host`) are rejected by `validateNodeUrl`. CI enforces XORAS Sentry and Gitleaks secret scanning on every commit. | `src/brainNetwork.ts`, `.github/workflows/build.yml` |
| **XSS-Safe Printable Reports** | All dynamic text, titles, citations, node names, and Notary hashes rendered into printable HTML reports pass through strict HTML entity escaping (`esc()`) before DOM/WebView loading. | `src/reportPrint.ts` |
| **Epistemic & Ledger Integrity** | Every Fellowship turn is audited by deterministic guards (G1 Canon, G2 85-Source Library Whitelist, G3 Scholarly Status, Lightcone Chronology, Verbatim Quote Guard) and sealed into an append-only SQLite SHA-256 hash chain protected by SQL `BEFORE UPDATE` and `BEFORE DELETE` abort triggers. | `functions/src/guards/`, `functions/src/server.ts` |
| **Local Audio Privacy** | Desktop speech synthesis (Kokoro ONNX), microphone transcription (`whisper.cpp`), and Android offline `TextToSpeech` run locally; no microphone audio is uploaded to third-party cloud speech APIs. | `src/voice.ts`, `functions/src/speech.ts`, `TabletBridgePlugin.java` |

---

## Supported Versions

Security fixes are maintained on the latest `main` branch and unified release tags (`v1.x`).

## Reporting a Vulnerability

If you discover a security boundary bypass, origin leak, citation guard escape, or secret exposure:

1. **Do not** open a public issue with exploit details.
2. Contact the repository owner directly via private channel or GitHub Security Advisories (`aoxendine3/bible-truth-told-with-wonder`).
3. Include reproduction steps, affected platform (macOS, Windows, Android, iOS, or Web), and expected vs. observed behavior.
