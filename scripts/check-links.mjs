import { register } from 'fumadocs-mdx/node'
import { printErrors, scanURLs, validateFiles } from 'next-validate-link'
import { visit } from 'unist-util-visit'

function markdownLinks(pageUrl) {
  // Definitions can precede their links and may also be used only by images.
  const references = new Set()
  return {
    remarkPlugins: [
      () => tree => {
        visit(tree, 'linkReference', node => {
          references.add(node.identifier)
        })
      },
    ],
    onNode(node) {
      let href
      if (node.type === 'link' || (node.type === 'definition' && references.has(node.identifier))) {
        href = node.url
      } else if (['a', 'Link', 'Card'].includes(node.name)) {
        href = node.attributes.find(attr => attr.name === 'href')?.value
      }
      if (typeof href !== 'string') return
      // The validator ignores links without a pathname.
      return { hrefs: [/^[#?]/.test(href) ? pageUrl + href : href] }
    },
  }
}

export async function checkLinks(files) {
  const scanned = await scanURLs({
    preset: 'tanstack-start',
    pages: ['', 'api/search', 'healthz', 'llms.txt', 'llms-full.txt'],
    meta: { '/': { hashes: ['guides'] } },
  })
  const urls = new Map()
  for (const { path, url, markdown, toc, structuredData } of files) {
    urls.set(path, url)
    const hashes = new Set(toc.map(entry => entry.url.slice(1)))
    // Type table rows and code tabs are linkable without being in the TOC.
    for (const { heading } of structuredData.contents) {
      if (heading) hashes.add(heading)
    }
    scanned.urls.set(url, { hashes: [...hashes] })
    scanned.urls.set(markdown, {})
  }

  const results = await Promise.all(
    files.map(file =>
      validateFiles([file], {
        scanned,
        checkRelativePaths: 'as-url',
        pathToUrl(path) {
          const url = urls.get(path)
          if (!url) throw new Error('Document not found')
          return url
        },
        markdown: markdownLinks(file.url),
      }),
    ),
  )
  return results.flat()
}

if (import.meta.main) {
  register()
  const { source, markdownUrl } = await import('../src/lib/source.ts')
  const files = await Promise.all(
    source.getPages().map(async page => {
      const { toc, structuredData } = await page.data.load()
      return {
        path: page.absolutePath,
        url: page.url,
        markdown: markdownUrl(page.slugs),
        content: await page.data.getText('raw'),
        toc,
        structuredData,
      }
    }),
  )
  printErrors(await checkLinks(files), true)
}
