import { createFileRoute } from '@tanstack/react-router'

function health({ request }: { request: Request }) {
  return new Response(request.method === 'HEAD' ? null : 'ok\n', {
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

export const Route = createFileRoute('/healthz')({
  server: { handlers: { GET: health, HEAD: health } },
})
