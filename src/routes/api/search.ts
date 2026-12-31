import { createFileRoute } from '@tanstack/react-router'
import { createFromSource } from 'fumadocs-core/search/server'
import { source } from '@/lib/source'

const search = createFromSource(source, {
  // Split member access (date.toISOString) and prefer all terms of commands like check:cloudflare.
  language: 'english',
  search: { threshold: 0 },
})

export const Route = createFileRoute('/api/search')({
  server: { handlers: { GET: ({ request }) => search.GET(request) } },
})
