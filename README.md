# Blade Mail

Blade Mail captures development emails on `127.0.0.1:1025`. Messages, read state and attachments persist in `inbox.sqlite3` under the MyGo app data directory until deleted. The database is not encrypted. Use test data. The embedded preview blocks remote images by default; external previews and link checks may contact third parties. The optional Postmark spam check sends the entire message.

Use **Send test email** to try the local SMTP server. Set `X-Blade-Project` on outgoing mail to group messages by project. Project filters share a single inbox and are not access controls. **Clear inbox** deletes messages across all projects. Open the command palette with Cmd/Ctrl+K or preferences with Cmd/Ctrl+comma.

- `apps/desktop`: MyGo, Go SMTP/MIME backend and Vue 3 in the system WebView. No Rust toolchain.
- `apps/site`: Remix / Cloudflare Pages, imported from [blademail-site](https://github.com/bangnokia/blademail-site/tree/81b3343897fda02b4f0c95483fbe0bf09e4e6877) without its Git history. Both packages share the root pnpm lockfile.

Use Node 24, pnpm 12.14.0 and Go 1.27.3 or newer. See [MyGo prerequisites](https://mygo.run/docs/getting-started) for platform-specific tools.

```sh
pnpm install --frozen-lockfile
pnpm dev           # desktop, Vite on localhost:4001
pnpm --filter @blademail/desktop seed  # in another terminal
pnpm dev:site      # website
pnpm test          # SMTP, MIME and SQLite tests
pnpm --filter @blademail/desktop test:ui  # Chrome smoke test with mocked IPC
pnpm build         # both apps; or build:desktop / build:site
```

`go tool mygo generate` in `apps/desktop` refreshes `src/mygo.ts` after changing Go bindings. Desktop packages go to `apps/desktop/build/`. For Pages, run `pnpm build:site` from the root and serve `apps/site/build/client`, with Pages Functions from `apps/site/functions` (use `apps/site` as the Pages project root for automatic function discovery).

Read [the upgrade plan](UPDATES.md) before distributing the first MyGo build. Local builds have no update feed.
