import { llms } from 'fumadocs-core/source/llms'
import { markdownUrl, source } from './source'

export const documents = llms(source, {
  renderUrl(node) {
    const page = source.getNodePage(node)
    return page ? markdownUrl(page.slugs) : node.url
  },
  async renderPage(page) {
    const body = await page.data.getText('processed')
    const { title, description, originalUrl } = page.data
    const sections = [`# ${title}`, description, body.trim()]
    if (originalUrl) sections.push(`[View original on GitHub](${originalUrl})`)
    return sections.join('\n\n')
  },
})
