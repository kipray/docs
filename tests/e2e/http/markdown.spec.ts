import { expect, test } from '@playwright/test'
import { documents, fetchPath, fetchText } from './support'

test('the Markdown index links to every export', async ({ request }) => {
  const index = await fetchText(request, '/llms.txt')
  expect(index).toMatch(/^# Kipray Docs/)
  expect(index).toContain('[All pages](/llms-full.txt)')
  for (const { title, markdown } of documents) expect(index).toContain(`[${title}](${markdown})`)
})

for (const { title, markdown, original, markdownExamples } of documents) {
  test(`${markdown} preserves examples and attribution without MDX markup`, async ({ request }) => {
    const response = await fetchPath(request, markdown)
    expect(response.headers()['content-type']).toMatch(/text\/markdown/)
    const body = await response.text()
    expect(body.split('\n', 1)[0]).toBe(`# ${title}`)
    expect(body).not.toMatch(
      /<(?:LookupExample|ImageZoom|Files|CodeBlockTabs|auto-type-table|include)\b|className=|data:image\//,
    )
    for (const example of markdownExamples ?? []) expect(body).toMatch(example)
    if (original) expect(body.trimEnd().split('\n').at(-1)).toBe(`[View original on GitHub](${original})`)
  })
}

test('the combined export contains the individual documents in sidebar order', async ({ request }) => {
  const full = await fetchText(request, '/llms-full.txt')
  const sections = await Promise.all(documents.map(({ markdown }) => fetchText(request, markdown)))
  expect(full.trim()).toBe(sections.map(section => section.trim()).join('\n\n'))
})

for (const path of ['/llms/not-a-document.md', '/llms/index', '/llms/.md']) {
  test(`${path} returns 404`, async ({ request }) => {
    await fetchPath(request, path, 404)
  })
}
