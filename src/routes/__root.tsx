import { createRootRoute, HeadContent, Outlet, Scripts, useHydrated } from '@tanstack/react-router'
import Link from 'fumadocs-core/link'
import type { SearchProviderProps } from 'fumadocs-ui/contexts/search'
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger'
import { RootProvider } from 'fumadocs-ui/provider/tanstack'
import ArrowLeft from 'lucide-react/icons/arrow-left'
import type { ReactNode } from 'react'
import { DocsBrand } from '@/components/docs-brand'
import { guides } from '@/lib/navigation'
import css from '@/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Kipray Docs' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'stylesheet', href: css },
    ],
  }),
  shellComponent: Document,
  component: Outlet,
  notFoundComponent: NotFound,
})

function NotFound() {
  const hydrated = useHydrated()
  return (
    <main className="mx-auto max-w-lg px-6 pt-[15svh] pb-12">
      <Link href="/" className="inline-flex items-center gap-2">
        <DocsBrand />
      </Link>
      <p className="mt-12 text-sm font-semibold text-fd-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-fd-muted-foreground">This link may be out of date.</p>
      <FullSearchTrigger disabled={!hydrated} className="mt-6 w-full cursor-pointer p-3" />
      <Link
        href="/docs"
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fd-primary hover:underline"
      >
        <ArrowLeft size={16} /> Back to Kipray Docs
      </Link>
    </main>
  )
}

const search: SearchProviderProps = {
  links: guides.map(({ title, url }) => [title, url]),
  options: {
    footer: (
      <div className="search-keys flex items-center gap-[5px] text-xs text-fd-muted-foreground [&_kbd]:rounded-[5px] [&_kbd]:border [&_kbd]:border-fd-border [&_kbd]:bg-fd-background [&_kbd]:px-[5px] [&_kbd]:font-sans [&_kbd:last-child]:ms-3">
        <kbd>↑</kbd>
        <kbd>↓</kbd> Navigate
        <kbd>Enter</kbd> Open
      </div>
    ),
  },
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <RootProvider search={search}>{children}</RootProvider>
        <Scripts />
      </body>
    </html>
  )
}
