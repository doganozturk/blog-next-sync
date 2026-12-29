# Blog

The Blog exports static English and Turkish pages.

Use [package scripts](package.json) for development, lint, tests, browser tests, and the production build. The browser suite checks the built export.

[next.config.ts](next.config.ts) owns static export and MDX configuration. [vercel.json](vercel.json) owns hosting routes. [The sync workflow](../../.github/workflows/sync-blog.yml) publishes reviewed source to the public Blog repository.

Check the built pages before reporting a visual change as complete. A local build does not prove public deployment.

## Browser tests

From the repository root, install dependencies and build the export. Playwright starts a Node.js server on port 8830. Keep that port free and rebuild after changing source or content.

```sh
bun install --frozen-lockfile
cd apps/blog
PLAYWRIGHT_SKIP_BROWSER_GC=1 bun x --no-install playwright install chromium firefox webkit
bun run build
bun run test:browser
```

The install flag keeps older browsers used by other checkouts in the shared cache. On macOS, if Firefox exits with `Could not find profile folder.`, give it a temporary app-data directory for this run.

```sh
(
  profile=$(mktemp -d) || exit 1
  trap 'chmod -RN "$profile" && rm -rf "$profile"' EXIT
  CFFIXED_USER_HOME="$profile" bun run test:browser
)
```

Run `bun run test:browser export.browser.ts --project=chromium --debug` to step through export checks. Open a failed test's trace with `bun x --no-install playwright show-trace test-results/<test-directory>/trace.zip`.

The [CI workflow](../../.github/workflows/ci.yml) passes the built export to `blog-e2e` and runs all three browsers in the official Playwright Docker image matching the installed `@playwright/test` version. Docker is only needed in CI. Download the `blog-browser-failures-<sha>` artifact for screenshots and traces.
