# Kipray documentation

This site presents the [Kipray](https://github.com/kipray/kipray) design documents in English. Kipray is still in design. The terminal and desktop examples illustrate proposed behavior.

TanStack Start renders the pages on the server. Fumadocs supplies MDX, navigation and full-text search. Base UI powers the client comparison tabs. Vite and Nitro build the same application for Node.js and Cloudflare Workers.

## Develop

Use Node.js 24 LTS and pnpm. The `packageManager` field in [package.json](package.json) pins pnpm to 11.1.1. If you use Corepack, run `corepack enable pnpm` once. Then run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open [the homepage](http://localhost:3000/) or go directly to [the introduction](http://localhost:3000/docs). Press ⌘K or Ctrl+K to search the text, code examples, and commands. Selecting a result inside a command tab or type table opens the matching tab or field. The search endpoint at `/api/search` uses the local documents and requires no separate service.

## Lint and format

Run `pnpm run lint` for Oxlint and `pnpm run fmt:check` for Oxfmt. To apply fixes, run `pnpm run lint:fix` followed by `pnpm run fmt`, then review the diff.

Oxfmt preserves code blocks in Markdown and MDX. Both tools skip the generated route tree and project metadata under `.impeccable/`. pnpm manages the lockfile.

## Git hooks

A local `pnpm install --frozen-lockfile` installs Lefthook. The `pre-commit` hook runs Oxlint and Oxfmt on files selected for commit without rewriting or staging them. The `commit-msg` hook runs Commitlint with the Conventional Commits preset. Use a type, an optional scope and a short description, for example `docs(search): explain how to find a symbol`.

To check a message before committing, run the following command.

```sh
echo "docs(search): explain how to find a symbol" | pnpm exec commitlint
```

Run `pnpm run hooks:install` to restore the hooks if installation scripts were disabled. CI and Docker builds skip hook installation.

## Read or copy Markdown

Choose **Copy Markdown** beside the page title to copy a clean text version. If your browser blocks clipboard access, choose **Open Markdown** to copy the text manually. If the download fails, choose **Retry copy**. The [document index](http://localhost:3000/llms.txt) lists each Markdown URL, including `/llms/index.md` and `/llms/first-milestone.md`. Each document under `/docs` also advertises its Markdown version with a `rel="alternate"` link. [All pages](http://localhost:3000/llms-full.txt) combines the same text in sidebar order. The exports preserve the file trees, source code, Mermaid diagrams and math as text. Generated TypeScript tables become Markdown tables.

## Edit the documentation

Update the MDX files in [content/docs](content/docs). Add new pages to [meta.json](content/docs/meta.json) to place them in the sidebar. TanStack Router regenerates `src/routeTree.gen.ts` when the dev server or build runs.

These pages are maintained here as snapshots. Changes to the upstream design documents need to be reflected here manually. Set `originalUrl` in the frontmatter to link to the original GitHub file in both the page footer and Markdown exports.

| Page                                                | Upstream source                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [First milestone](content/docs/first-milestone.mdx) | [Acceptance criteria](https://github.com/kipray/kipray/blob/canary/docs/first-milestone.md) |
| [Architecture](content/docs/architecture.mdx)       | [Project architecture](https://github.com/kipray/kipray/blob/canary/ARCHITECTURE.md)        |
| [Shared agent core](content/docs/shared-core.mdx)   | [ADR 0001](https://github.com/kipray/kipray/blob/canary/docs/adr/0001-shared-agent-core.md) |

### Fumadocs authoring

[The workflow guide](content/docs/docs-workflow.mdx) shows the edit and preview cycle. Give every page a title and description. Use `status: Proposed` or `status: Accepted` to show the corresponding badge in navigation. Leave status out for general documentation.

The [MDX configuration](source.config.ts) extends the Fumadocs preset. It keeps GitHub Flavored Markdown, heading links, the table of contents, image handling and code highlighting. [Shared components](src/components/mdx.tsx) include cards, callouts, accordions, tabs, steps, file trees, type tables and zoomable images.

| Feature                        | How to use it                                                                                                                                                                             | Example                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Included source and type hints | Use `<include meta="twoslash">../examples/date.ts</include>` or add `twoslash` to a TypeScript fence. Hover or tap a name to inspect its type.                                            | [First milestone](content/docs/first-milestone.mdx) |
| File tree                      | Paste an indented tree into a `files` fence.                                                                                                                                              | [First milestone](content/docs/first-milestone.mdx) |
| Diagrams                       | Use a `mermaid` fence with a leading `%%` description. The build renders a zoomable SVG using the syntax supported by [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid). | [Architecture](content/docs/architecture.mdx)       |
| Type tables                    | Point `<auto-type-table>` at an exported interface using `path` and `name`. JSDoc comments supply searchable field descriptions.                                                          | [Shared agent core](content/docs/shared-core.mdx)   |
| TypeScript and JavaScript      | Add `ts2js` to a TypeScript fence to generate both tabs from one snippet.                                                                                                                 | [Shared agent core](content/docs/shared-core.mdx)   |
| Math                           | Wrap inline TeX in `$` or use `$$` on separate lines for display math. KaTeX runs at build time.                                                                                          | [Shared agent core](content/docs/shared-core.mdx)   |
| Steps and callouts             | Number consecutive headings, for example `### 1. Start the site`. Wrap notes in `:::note[Title]` and a closing `:::`.                                                                     | [Docs workflow](content/docs/docs-workflow.mdx)     |
| Command tabs                   | Use `bash` fences for pnpm commands. Label adjacent fences with `tab="Docker"` and similar values to switch between runtimes.                                                             | [Docs workflow](content/docs/docs-workflow.mdx)     |

Run `pnpm run check:links` to check local Markdown links, literal `href` values on MDX links and cards, and anchors for headings, type table rows and code tabs. Both production builds run this check first. External URLs are skipped. Commit changes to dependencies together with the updated `pnpm-lock.yaml`.

## Status badges

The homepage and every article use [DocsStatusBadge](src/components/status-badge.tsx) in the footer. It links to [Kipray Status](https://status.kipray.com/) in a new tab and shows only the Docs monitor. The browser loads the SVG directly, so the documentation site needs no API key.

For another service, add its monitor ID to the status Worker's public list and render `<StatusBadge service={{ name: 'API', monitorId: 12345678 }} />` with the actual name and ID. Use `<StatusBadge />` to show the combined status of all public services.

## Build behavior

Nitro prerenders the homepage, the documents linked from `/docs`, `/llms.txt` and `/llms-full.txt`. A failed render stops the build. Cloudflare serves clean URLs from HTML files, while Node serves directory indexes. The navigation includes document metadata so moving between pages loads the selected MDX bundle without a separate metadata request. Search, individual Markdown exports and the health endpoint run on demand.

## Run a production build

```sh
pnpm run typecheck
pnpm run build
pnpm start
```

The Node server runs from `.output/server/index.mjs` and listens on port 3000 by default. Set `HOST` and `PORT` to change the binding. Keep the entire `.output` directory together so the server can serve the client assets.

## Deploy with Docker

```sh
docker build -t kipray-docs .
docker run --rm -p 127.0.0.1:3000:3000 kipray-docs
```

The multi-stage build installs dependencies, builds the site and checks types. The final image runs as the unprivileged `node` user and contains only Node.js and the Nitro output on top of Debian slim. The example binds the host port to loopback. Route traffic to container port 3000 when deploying behind a proxy.

## Deploy to Cloudflare Workers

Build the Worker, run Wrangler’s dry run and start a local preview.

```sh
pnpm run build:cloudflare
pnpm run check:cloudflare
pnpm run preview:cloudflare
```

Open [the local Worker](http://localhost:8787/). The Worker uses the `cloudflare_module` preset in [vite.config.ts](vite.config.ts). Nitro writes the Worker entry and static asset binding to `.output-cloudflare/server/wrangler.json`. This build leaves the Node output intact.

To publish to the intended Cloudflare account, authenticate with Wrangler, verify the account and run the deploy script. This creates or updates the Worker named `kipray-docs`. Change the name in [vite.config.ts](vite.config.ts) before deploying if needed.

```sh
pnpm exec wrangler login
pnpm exec wrangler whoami
pnpm run deploy:cloudflare
```

For CI, supply `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` through the runner's secret store. Run `pnpm install --frozen-lockfile` and `pnpm run deploy:cloudflare`. The deploy script builds the Worker before publishing.

## Run tests

Run `pnpm test` for a single Vitest run or `pnpm run test:watch` while editing. These tests exercise the link checker and compare the homepage and search shortcuts with the actual MDX titles and URLs. They need no running server or production build.

### Verify either target

`GET /healthz` returns `ok` with caching disabled. The Docker image uses this endpoint for its health check. Load balancers can use `HEAD /healthz` as well.

Run the full [Playwright suite](tests/e2e) against a production build. Playwright starts the Node server on port 4320 and stops it after the tests.

```sh
pnpm exec playwright install chromium --only-shell
pnpm run build
pnpm run test:e2e
```

You can also run either group separately.

- `pnpm run test:smoke` runs the [HTTP checks](tests/e2e/http) without a browser installation. They cover server-rendered pages, health checks, navigation, assets, Markdown exports, search results and anchors, and 404 responses.
- `pnpm run test:browser` runs the [Chromium checks](tests/e2e/browser). They cover navigation, keyboard and mobile search, clipboard recovery, code examples, type tables and the image viewer.

Set `TEST_ORIGIN` on any of these commands to use an existing server. With a container or local Worker running, open a second terminal and run the matching command.

```sh
# Node.js or Docker
TEST_ORIGIN=http://127.0.0.1:3000 pnpm run test:e2e
# Local Worker
TEST_ORIGIN=http://127.0.0.1:8787 pnpm run test:e2e
```
