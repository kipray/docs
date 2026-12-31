import { createFileRoute, notFound, useRouter } from '@tanstack/react-router'
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page'
import { use, useEffect } from 'react'
import { CopyMarkdown } from '@/components/copy-markdown'
import { DocumentFooter } from '@/components/document-footer'
import { mdxComponents } from '@/components/mdx'
import { docsClient } from '@/lib/source'

export const Route = createFileRoute('/_docs/docs/$')({
  loader: async ({ location, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise
    const doc = loaderData?.pages[location.pathname.replace(/\/$/, '')]
    if (!doc) throw notFound()
    const page = docsClient.getPage(doc.path)
    if (!page) throw notFound()
    await page.preload()
    return doc
  },
  head: ({ loaderData }) => ({
    links: loaderData
      ? [
          { rel: 'canonical', href: loaderData.url },
          { rel: 'alternate', type: 'text/markdown', href: loaderData.markdown },
        ]
      : [],
    meta: loaderData
      ? [{ title: `${loaderData.title} · Kipray Docs` }, { name: 'description', content: loaderData.description }]
      : [],
  }),
  component: DocumentPage,
})

// Only activate closed widgets. A search can target the same anchor again
// after the reader has collapsed the row or switched tabs.
function revealAnchor(hash: string) {
  if (!hash) return
  const target = document.getElementById(hash)
  if (hash.startsWith('code-tab-') && target?.matches('[role="tab"][aria-selected="false"]')) {
    target.click()
  } else if (hash.startsWith('type-table-')) {
    target?.querySelector<HTMLButtonElement>(':scope > button[aria-expanded="false"]')?.click()
  }
}

function DocumentPage() {
  const { path, url, title, description, markdown, originalUrl } = Route.useLoaderData()
  const router = useRouter()
  useEffect(() => {
    // Wait for hydration before activating a tab. TypeTable handles its own initial hash.
    const hash = window.location.hash.slice(1)
    if (hash.startsWith('code-tab-')) revealAnchor(hash)
    return router.subscribe('onRendered', ({ pathChanged, toLocation }) => {
      if (!pathChanged) revealAnchor(toLocation.hash)
    })
  }, [router, path])
  const page = docsClient.getPage(path)
  if (!page) throw notFound()
  const { toc } = use(page.load())
  const MDX = page.body

  return (
    <DocsPage toc={toc} tableOfContent={{ single: true }} breadcrumb={{ enabled: false }} footer={{ enabled: false }}>
      <div className="@container flex items-center justify-between gap-2.5">
        <DocsTitle className="@max-[32rem]:text-[clamp(1.375rem,7.8cqi,1.875rem)] @max-[32rem]:leading-tight @max-[32rem]:tracking-tight">
          {title}
        </DocsTitle>
        <CopyMarkdown key={markdown} url={markdown} />
      </div>
      <DocsDescription>{description}</DocsDescription>
      <DocsBody>
        <MDX components={mdxComponents} />
      </DocsBody>
      <DocumentFooter url={url} originalUrl={originalUrl} />
    </DocsPage>
  )
}
