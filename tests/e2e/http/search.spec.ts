import { expect, test, type APIRequestContext } from '@playwright/test'
import { documents, fetchPath, fetchText } from './support'

type SearchHit = { url: string; content: string }

async function search(request: APIRequestContext, query: string): Promise<SearchHit[]> {
  const response = await fetchPath(request, `/api/search?query=${encodeURIComponent(query)}`)
  const hits: SearchHit[] = await response.json()
  const pages = new Map<string, string>()
  for (const { url } of hits) {
    const [path, anchor] = url.split('#')
    expect(
      documents.some(doc => doc.path === path),
      `Unknown search result: ${url}`,
    ).toBe(true)
    if (!anchor) continue
    if (!pages.has(path)) pages.set(path, await fetchText(request, path))
    expect(pages.get(path), `Missing anchor: ${url}`).toContain(`id="${anchor}"`)
  }
  return hits
}

test('function and type searches link to the example and the generated type table', async ({ request }) => {
  const examples = await search(request, 'formatDate')
  expect(examples.map(hit => hit.url)).toContain('/docs/first-milestone#example')
  const fields = await search(request, 'one-based')
  expect(fields.map(hit => hit.url)).toContainEqual(expect.stringMatching(/^\/docs\/shared-core#type-table-/))
})

for (const [query, target] of [
  ['toISOString', '/docs/first-milestone#example'],
  ['frozen-lockfile', '/docs/docs-workflow#start-the-site'],
  ['check:cloudflare', '/docs/docs-workflow#code-tab-cloudflare'],
  ['SourceLocation', '/docs/shared-core#example-result'],
  ['console.log', '/docs/shared-core#example-result'],
]) {
  test(`searching for "${query}" returns one matching code example`, async ({ request }) => {
    const hits = await search(request, query)
    const matches = hits.filter(hit => hit.content.includes(query))
    expect(matches.map(hit => hit.url)).toEqual([target])
  })
}

test('a query with no matches returns an empty array', async ({ request }) => {
  expect(await search(request, 'zzzzzzzzzz')).toEqual([])
})
