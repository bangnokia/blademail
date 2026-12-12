# Desktop distribution

## Moving to 2.x

The upgrade from 1.x is manual and free. Use the instructions in `apps/desktop/CHANGELOG.md`. 1.1.0 registered Tauri's updater without calling it. Earlier Tauri clients expect different packages, signatures and manifests. No Tauri bridge or `latest.json` is published. Do **not** point the external `lab.daudau.cc/api/update/blade-mail/...` route at MyGo. Keep the old route isolated; return 204 when no compatible Tauri update exists.

Keep `com.blademail.app`, `Blade Mail`, and `blademail` stable. The desktop reads the legacy `license.txt` JSON store. Some 1.x builds did not save verified keys. Customers can enter their original key under Preferences → About. The old in-memory inbox cannot be migrated.

The site selects installers by filename from the latest public GitHub release. If the release is older than 2.0, incomplete or unavailable, the download button opens the official release page instead. Neither the website nor the app can see drafts. The purchase link still points to Gumroad.

## Staging a release

1. Keep the original MyGo Ed25519 key pair backed up outside the working tree. Repository Actions uses `MYGO_UPDATER_PRIVATE_KEY` (secret) and `MYGO_UPDATER_PUBLIC_KEY` (variable). Never replace them for an ordinary release. These are not Apple, Windows or Tauri signing credentials.
2. Update `apps/desktop/mygo.json`, `apps/desktop/package.json` and add a `## X.Y.Z` section to `apps/desktop/CHANGELOG.md`. Use a new stable version. Merge into main. Normal pushes only run checks.
3. From main run `gh workflow run build.yml --ref main -f version=X.Y.Z`. The macOS job builds all three targets, including a universal ad-hoc macOS bundle, Windows x64 NSIS installer and Linux x64 packages. It verifies archive signatures and metadata, generates SHA256SUMS and creates an unpublished draft targeting the workflow commit. It does not overwrite a published release. Do not run again for a version with an existing draft.
4. Review the draft in GitHub. Test on actual machines: fresh install and manual upgrade, old license re-entry, SMTP capture, persistence and restart. Check SHA256SUMS. Verify future in-app updates with two versions and a staging feed before relying on that path. Never test a production rollout by publishing a dummy latest release.
5. Only after review, publish the draft as the latest stable release using its exact `vX.Y.Z` tag. Verify each `releases/latest/download/update-<target>.json` and each installer link. The website needs a separate Pages deployment from the monorepo. Notify existing customers of the manual upgrade after publication.

## Local fallback (macOS)

Install `makensis` via Homebrew. From `apps/desktop` run `pnpm generate && pnpm build:web`. Supply the two MyGo variables from secure storage only for `node release.mjs build`. It replaces the ignored `build/` directory and temporarily adds signing configuration to `mygo.json`. Check the working tree after an interruption. `node release.mjs verify` only needs the public key and regenerates `build/release/` from the existing outputs. Run `shasum -a 256 -c SHA256SUMS` inside that directory. To stage instead of using Actions, from a clean, pushed commit run:

```sh
version=$(node -p 'require("./mygo.json").version')
gh release create "v$version" --draft --target "$(git rev-parse HEAD)" \
  --title "Blade Mail $version" --notes-file build/notes.md build/release/*
```

The update archives are signed by Blade Mail, not by the OS vendor. macOS builds are not notarized; Windows builds have no Authenticode signature. Only writable installations can self-update. For Linux use the per-user installation (`install.sh` beside the Linux archive); system DEB/RPM users update manually via the package manager.
