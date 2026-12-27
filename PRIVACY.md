# Privacy Policy

Effective date: December 26, 2026

Bible Truth Told With Wonder ("the app") is designed to run on your own devices.
This policy explains what data the app handles, where it stays, and the few
cases in which anything leaves your device.

## 1. Summary

- There are no accounts, no advertising, no analytics, and no tracking.
- Your reading place, bookmarks, notes, and settings are stored on your device.
- Questions to the Fellowship are answered by models running on your own
  computer or tablet, or on a computer you choose on your private network.
- We do not operate servers that receive your questions, notes, or audio.

## 2. Data stored on your device

| Data | Where | Notes |
| :--- | :--- | :--- |
| Reading place, text size, bookmarks, preferences | Browser or app local storage | Removed when you clear app data or uninstall. |
| Research notebook entries | App memory and exports you create | Exports are files you save yourself. |
| Brain Network settings, including any optional LAN pairing token | Local storage on the device | Stored in plain text on the device. Use a token meant only for this purpose. |
| Fellowship ledger (`fellowship.db`) | The computer running the Fellowship server | Records each question, answer, the models used, and a hash chain. It is append-only by design; to remove it, delete the data folder (`~/.bible-truth-fellowship` or the app's data folder). |

## 3. Data that can leave your device

1. **Verse lookups.** When a question names a Scripture reference, the Fellowship
   server may request that reference (for example "John 3:16") from
   `bible-api.com`. Only the reference text is sent. If you select Strict Offline
   Guard-Only mode, no lookup is made.
2. **Your own network.** When you configure a Mac, Windows, or other node in
   Settings, your question and its history are sent to that node. Plain `http://`
   is permitted only for loopback, `.local`, and private network addresses;
   other addresses must use `https://`.
3. **Model downloads.** If you install a model through Ollama, the download is
   made by Ollama from its model registry and is governed by their terms.
4. **Voices.** Desktop reading uses the bundled Kokoro voice on your computer.
   Android tablets use the voices installed on the device. A voice labelled
   "network" in Settings may be processed by the voice provider; choose a voice
   labelled "offline" to avoid that.
5. **External links.** Links to YouTube, Stripe, GitHub, and source libraries
   open in your browser and are governed by those sites' policies.

## 4. Microphone

Voice questions are recorded only while you hold or start the microphone. The
recording is sent only to the Fellowship server you configured, where
`whisper.cpp` converts it to text on that computer. Recordings are not kept after
transcription and are never sent to a third-party speech service by the app.
On Android you can revoke the microphone permission at any time.

## 5. Payments

Support payments are handled entirely by Stripe. We receive only what Stripe
shares with sellers, such as name, email address, and amount, and use it only
for receipts and refunds.

## 6. Website

The project pages set no cookies and run no analytics. Pages are served by
GitHub Pages, which may log visitor IP addresses under GitHub's own privacy
statement. The pages do not load third-party fonts or scripts.

## 7. Children

The app is a study tool for general audiences and is not directed to children
under 13. It collects no personal information from anyone.

## 8. Your choices

You can delete all local data by clearing the app's storage or uninstalling it,
and the Fellowship ledger by deleting its data folder. You can switch to Strict
Offline Guard-Only mode to prevent any model or lookup traffic.

## 9. Changes and contact

Material changes will be listed in `CHANGELOG.md` and the effective date above
will be updated. Questions may be raised by opening an issue on the project's
GitHub repository without including personal information.
