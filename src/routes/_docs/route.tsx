import { createFileRoute, Outlet } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { useFumadocsLoader } from 'fumadocs-core/source/client'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import { layoutOptions } from '@/lib/navigation'
import { markdownUrl, source } from '@/lib/source'

const getNavigation = createServerFn({ method: 'GET' }).handler(async () => ({
  pageTree: await source.serializePageTree(source.getPageTree()),
  // Share metadata with child loaders. Only the selected MDX body is downloaded.
  pages: Object.fromEntries(
    source.getPages().map(({ path, url, slugs, data }) => [
      url,
      {
        path,
        url,
        markdown: markdownUrl(slugs),
        title: data.title,
        description: data.description,
        originalUrl: data.originalUrl,
      },
    ]),
  ),
}))

export const Route = createFileRoute('/_docs')({
  loader: () => getNavigation(),
  staleTime: Infinity,
  preloadStaleTime: Infinity,
  component: Documentation,
})

function Documentation() {
  const { pageTree } = useFumadocsLoader(Route.useLoaderData())
  return (
    <DocsLayout {...layoutOptions} tree={pageTree}>
      <Outlet />
    </DocsLayout>
  )
}
