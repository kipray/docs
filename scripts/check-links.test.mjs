import { expect, test } from 'vitest'
import { checkLinks } from './check-links.mjs'

function validate(content) {
  return checkLinks([
    {
      path: 'docs/index.mdx',
      url: '/docs',
      markdown: '/llms/index.md',
      content,
      toc: [{ url: '#intro' }],
      structuredData: { contents: [] },
    },
    {
      path: 'docs/core.mdx',
      url: '/docs/core',
      markdown: '/llms/core.md',
      content: '',
      toc: [{ url: '#example' }],
      structuredData: { contents: [{ heading: 'type-table-line' }, { heading: 'code-tab-node' }] },
    },
  ])
}

test('local fragments, relative files and generated table anchors resolve', async () => {
  expect(
    await validate(`
[Intro](#intro) [Example](./core.mdx#example) [Row](/docs/core#type-table-line)

<Link href="/docs/core#code-tab-node">Node</Link>

<Card href="./core.mdx#type-table-line" />
`),
  ).toEqual([])
})

test('missing fragments and unmapped documents fail validation', async () => {
  const results = await validate(`
[Missing](#missing) [File](./missing.mdx) [Wrong page](./core.mdx#intro)

<Card href="#example" />
`)
  expect(results).toHaveLength(1)
  expect(results[0].errors.map(error => error.url).sort()).toEqual([
    './core.mdx#intro',
    './missing.mdx',
    '/docs#example',
    '/docs#missing',
  ])
})

test('homepage and query-only links resolve against the right page', async () => {
  expect(await validate('[Guides](/#guides) [Intro](?ref=docs#intro)')).toEqual([])
})

test.each(['/#missing', '?ref=docs#missing'])('rejects an invalid fragment in %s', async href => {
  expect(await validate(`[Broken](${href})`)).toMatchObject([{ errors: [{ reason: 'invalid-fragment' }] }])
})

test.each(['a', 'Link', 'Card'])('checks literal hrefs on <%s> elements', async tag => {
  const results = await validate(`<${tag} href="/docs/missing">Broken</${tag}>`)
  expect(results).toMatchObject([{ errors: [{ url: '/docs/missing', reason: 'not-found' }] }])
})

test('checks referenced links without mistaking image definitions for pages', async () => {
  const results = await validate(`
[page]: /docs/missing

[Missing][page] ![Diagram][image]

[image]: /shared-core.svg
`)
  expect(results).toMatchObject([{ errors: [{ url: '/docs/missing' }] }])
})
