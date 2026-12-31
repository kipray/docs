import { expect, test } from 'vitest'
import { guides } from './navigation'
import { source } from './source'

test.each(guides)('$title links to the matching document', ({ title, url }) => {
  const page = source.getPages().find(page => page.url === url)
  expect(page?.data.title).toBe(title)
})
