import { expect, type APIRequestContext } from '@playwright/test'

// Keep these expectations independent of the application loader, in sidebar order.
export const documents = [
  { path: '/docs', title: 'Introduction', markdown: '/llms/index.md' },
  {
    path: '/docs/first-milestone',
    title: 'First milestone',
    markdown: '/llms/first-milestone.md',
    original: 'https://github.com/kipray/kipray/blob/canary/docs/first-milestone.md',
    htmlMarker: 'twoslash-hover',
    markdownExamples: [/```files[\s\S]*calendar\.ts/, 'export function formatDate'],
  },
  {
    path: '/docs/architecture',
    title: 'Architecture',
    markdown: '/llms/architecture.md',
    original: 'https://github.com/kipray/kipray/blob/canary/ARCHITECTURE.md',
    htmlMarker: 'data:image/svg+xml;base64,',
    markdownExamples: ['```mermaid'],
  },
  {
    path: '/docs/shared-core',
    title: 'Shared agent core',
    markdown: '/llms/shared-core.md',
    original: 'https://github.com/kipray/kipray/blob/canary/docs/adr/0001-shared-agent-core.md',
    htmlMarker: 'class="katex-display"',
    markdownExamples: ['### SourceLocation', 'const match:', '\\text{line} = i + 1'],
  },
  {
    path: '/docs/docs-workflow',
    title: 'Docs workflow',
    markdown: '/llms/docs-workflow.md',
    htmlMarker: 'data-fd-step=',
    markdownExamples: ['pnpm install --frozen-lockfile', 'pnpm run check:cloudflare'],
  },
]

export async function fetchPath(request: APIRequestContext, path: string, status = 200, method = 'GET') {
  const response = await request.fetch(path, { method, maxRedirects: 0, timeout: 10_000 })
  expect(response.status(), `${method} ${path}`).toBe(status)
  return response
}

export async function fetchText(request: APIRequestContext, path: string) {
  const response = await fetchPath(request, path)
  return response.text()
}
