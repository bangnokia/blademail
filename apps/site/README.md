# blademail.app

Maintain the homepage here, not in the standalone repository. From the monorepo root:

```sh
pnpm dev:site
pnpm --filter @blademail/site typecheck
pnpm build:site
pnpm --filter @blademail/site start
```

For production, authenticate with `pnpm --filter @blademail/site exec wrangler login` and run `pnpm deploy:site` from a clean `main`. This builds and deploys the client and Pages Functions to the existing Cloudflare Pages project `blademail-site` (the project name, not a source folder). Disable automatic deployments from the old repository in Pages settings to avoid overwriting this deployment.

Verify https://blademail.app/ and the platform links after deployment. Downloads use the latest stable public GitHub release, falling back to GitHub's release page when metadata is unavailable.
