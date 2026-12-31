import { createFileRoute } from '@tanstack/react-router'
import { documents } from '@/lib/llms'

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(`${documents.index()}\n\n[All pages](/llms-full.txt)\n`, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
    },
  },
})
