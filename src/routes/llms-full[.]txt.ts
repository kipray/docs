import { createFileRoute } from '@tanstack/react-router'
import { documents } from '@/lib/llms'

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () =>
        new Response(`${await documents.full()}\n`, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
    },
  },
})
