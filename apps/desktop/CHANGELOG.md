## 2.0.0

### Free upgrade for existing Blade Mail customers

Blade Mail now has a two-column inbox, local SQLite history, responsive previews, message comparison, and shortcuts for verification codes. Use **Send test email** to check your setup. Messages and attachments now stay on disk until deleted. Use test data; the local database is not encrypted.

### Moving from 1.x

Install this version manually once. Save any important messages before quitting 1.x: its inbox is temporary. Keep your license key from the purchase email. Blade Mail 2 reads the existing license file when available; if needed, re-enter the same key in **Preferences → About**. Do not buy another license. Quit the old app before launching the new one so port 1025 is free.

- **macOS (Apple Silicon and Intel):** Open the DMG, then drag Blade Mail into Applications and replace the old app. This build is ad-hoc signed, not Apple-notarized. If macOS blocks it, verify the download against SHA256SUMS and follow [Apple's instructions](https://support.apple.com/102445) only if you trust its source. Do not run the app from the disk image.
- **Windows x64:** Use the `blademail-setup-…-amd64.exe` installer. It has no publisher certificate. Remove the old installation first if needed, keeping your license key. Do not run both versions together.
- **Linux x64:** Use the Linux `.tar.gz` for a user-writable installation, or install the `.deb` or `.rpm` with your package manager. Retire any old AppImage. System packages should be updated via your package manager.

### Future updates

Version 2 checks GitHub Releases on startup and asks before installing signed updates. The app must be in a writable location. If an update cannot be installed, use the latest installer. The `.json` files and macOS/Windows `.tar.gz` archives are updater assets, not installers.
