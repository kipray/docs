import { expect, test } from '@playwright/test'
import { documents, fetchPath, fetchText } from './support'

for (const method of ['GET', 'HEAD']) {
  test(`${method} /healthz disables caching`, async ({ request }) => {
    const response = await fetchPath(request, '/healthz', 200, method)
    expect(response.headers()['cache-control']).toBe('no-store')
    expect((await response.text()).trim()).toBe(method === 'GET' ? 'ok' : '')
  })
}

test('the homepage contains the reading entry and guides before hydration', async ({ request }) => {
  const html = await fetchText(request, '/')
  expect(html).toContain('<title>Kipray Docs</title>')
  expect(html).toMatch(/<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bhref="\/")/)
  expect(html).toMatch(/<h1\b[^>]*>\s*\S[\s\S]*?<\/h1>/)
  expect(html).toMatch(/<a\b[^>]*\bhref="\/docs"/)
  expect(html).toContain('id="guides"')
})

for (const { path, title, markdown, original, htmlMarker } of documents) {
  test(`${path} serves the prerendered article and metadata`, async ({ request }) => {
    const response = await fetchPath(request, path)
    const headers = response.headers()
    // Cloudflare can strip ETags from HTML served out of its edge cache.
    if (!process.env.TEST_ORIGIN || headers['cf-cache-status'] !== 'HIT') {
      expect(headers.etag, `Expected a prerendered page at ${path}`).toBeTruthy()
    }
    const html = await response.text()
    expect(html).toContain(`<title>${title} · Kipray Docs</title>`)
    expect(html).toMatch(/<article[^>]*>[\s\S]+<h2 id="/)
    expect(html).toContain(`rel="canonical" href="${path}"`)
    expect(html).toContain(`rel="alternate" type="text/markdown" href="${markdown}"`)
    expect(html).toContain('Copy Markdown')
    if (original) expect(html).toContain(`href="${original}"`)
    if (htmlMarker) expect(html).toContain(htmlMarker)
  })
}

test('the introduction links to every document', async ({ request }) => {
  const html = await fetchText(request, '/docs')
  for (const { path } of documents) expect(html).toContain(`href="${path}"`)
})

test('the stylesheet, scripts and diagram have the expected media types and content', async ({ request }) => {
  async function checkAsset(path: string, type: RegExp) {
    const response = await fetchPath(request, path)
    expect(response.headers()['content-type'], path).toMatch(type)
    expect((await response.body()).length, path).toBeGreaterThan(0)
  }

  const html = await fetchText(request, '/docs')
  const styles = new Set(Array.from(html.matchAll(/href="(\/assets\/[^"]+\.css)"/g), match => match[1]))
  const scripts = new Set(Array.from(html.matchAll(/(?:href|src)="(\/assets\/[^"]+\.js)"/g), match => match[1]))
  expect(styles.size, 'Missing stylesheets').toBeGreaterThan(0)
  expect(scripts.size, 'Missing client scripts').toBeGreaterThan(0)
  await Promise.all([
    ...Array.from(styles, path => checkAsset(path, /text\/css/)),
    ...Array.from(scripts, path => checkAsset(path, /javascript/)),
    checkAsset('/shared-core.svg', /image\/svg\+xml/),
  ])
})

test('an unknown document returns the rendered 404 page', async ({ request }) => {
  const response = await fetchPath(request, '/docs/not-a-document', 404)
  expect(await response.text()).toContain('Page not found')
})
