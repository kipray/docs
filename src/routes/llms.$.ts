import { createFileRoute } from '@tanstack/react-router'
import { documents } from '@/lib/llms'
import { source } from '@/lib/source'

export const Route = createFileRoute('/llms/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? ''
        const slug = path.endsWith('.md') ? path.slice(0, -3) : ''
        const page = slug && source.getPage(slug === 'index' ? [] : slug.split('/'))
        if (!page) return new Response('Not found\n', { status: 404 })

        return new Response(`${await documents.page(page)}\n`, {
          headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
        })
      },
    },
  },
})
