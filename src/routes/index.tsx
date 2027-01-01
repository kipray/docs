import { createFileRoute, useHydrated } from '@tanstack/react-router'
import Link from 'fumadocs-core/link'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import ArrowRight from 'lucide-react/icons/arrow-right'
import ChevronRight from 'lucide-react/icons/chevron-right'
import { DocsStatusBadge } from '@/components/status-badge'
import { guides, layoutOptions } from '@/lib/navigation'

const introduction = 'Kipray is a proposed coding agent for the terminal and desktop. Both clients will share one core.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ name: 'description', content: introduction }],
    links: [{ rel: 'canonical', href: '/' }],
  }),
  component: Home,
})

function Home() {
  const hydrated = useHydrated()
  return (
    <HomeLayout
      {...layoutOptions}
      data-hydrating={hydrated ? undefined : ''}
      className="[--fd-layout-width:66rem] data-hydrating:[&_header_button]:invisible"
    >
      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-12">
        <section className="grid items-center gap-8 py-12 md:grid-cols-[5fr_6fr] md:py-20 lg:py-24">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl lg:text-6xl">Kipray Docs</h1>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-fd-muted-foreground lg:text-lg">
              {introduction}
            </p>
            <Link
              href="/docs"
              className="group mt-6 inline-flex min-h-11 items-center gap-3 rounded-lg bg-fd-primary px-5 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
            >
              Read the docs
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          </div>
          <img
            src="/shared-core.svg"
            width="800"
            height="224"
            alt="The terminal and desktop app connect to the same Kipray core"
            className="mx-auto w-full max-w-xl mask-x-from-87% dark:brightness-90"
          />
        </section>
        <nav aria-labelledby="guides">
          <h2 id="guides" className="mb-4 text-xl font-semibold tracking-tight">
            Guides and decisions
          </h2>
          <ul className="divide-y border-y">
            {guides.map(({ title, url, icon: Icon, summary }) => (
              <li key={url}>
                <Link
                  href={url}
                  className="group -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-3.5 gap-y-1 rounded-lg px-3 py-5 transition-colors hover:bg-fd-muted/60 focus-visible:bg-fd-muted/60 md:grid-cols-[auto_14rem_1fr_auto]"
                >
                  <Icon size={18} aria-hidden="true" className="text-fd-muted-foreground" />
                  <span className="font-medium">{title}</span>
                  <span className="text-sm leading-relaxed text-fd-muted-foreground max-md:col-start-2 max-md:row-start-2">
                    {summary}
                  </span>
                  <ChevronRight
                    size={16}
                    aria-hidden="true"
                    className="text-fd-muted-foreground group-hover:text-fd-foreground"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <footer>
          <DocsStatusBadge />
        </footer>
      </div>
    </HomeLayout>
  )
}
