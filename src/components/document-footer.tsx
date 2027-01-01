import Link from 'fumadocs-core/link'
import type { Item } from 'fumadocs-core/page-tree'
import { resolveLinkItems } from 'fumadocs-ui/layouts/shared'
import { useFooterItems } from 'fumadocs-ui/utils/use-footer-items'
import ArrowLeft from 'lucide-react/icons/arrow-left'
import ArrowRight from 'lucide-react/icons/arrow-right'
import ArrowUpRight from 'lucide-react/icons/arrow-up-right'
import { DocsStatusBadge } from './status-badge'

function OriginalLink({ url }: { url: string }) {
  const [github] = resolveLinkItems({ githubUrl: url })
  return (
    <div className="mb-4 flex items-center gap-4 after:h-px after:flex-1 after:bg-fd-border">
      <Link
        href={url}
        className="inline-flex min-h-10 items-center gap-2 rounded-md text-[0.84375rem] font-medium text-fd-muted-foreground transition-colors hover:text-fd-primary focus-visible:text-fd-primary @max-[34rem]:min-h-11 [&_svg:first-child]:size-4 [&_svg:last-child]:-ms-1"
      >
        {github?.type === 'icon' && github.icon}
        View original on GitHub
        <ArrowUpRight aria-hidden="true" size={14} />
      </Link>
    </div>
  )
}

function PageLink({ page, next = false }: { page: Item; next?: boolean }) {
  const Arrow = next ? ArrowRight : ArrowLeft
  return (
    <Link
      href={page.url}
      rel={next ? 'next' : 'prev'}
      className={`flex flex-col gap-1.5 rounded-[10px] border border-fd-border px-[18px] py-3.5 transition-colors hover:bg-fd-accent/50 focus-visible:bg-fd-accent/50 @max-[34rem]:gap-[3px] @max-[34rem]:px-4 @max-[34rem]:py-3 ${next ? 'items-end text-end' : 'items-start'}`}
    >
      <span
        className={`flex items-center gap-[7px] text-[0.8125rem] text-fd-muted-foreground ${next ? 'flex-row-reverse' : ''}`}
      >
        <Arrow aria-hidden="true" size={15} />
        {next ? 'Next' : 'Previous'}
      </span>
      <span
        className={`flex flex-wrap items-center gap-[7px] text-[0.9375rem] font-[580] tracking-[-0.012em] [&_[data-status]]:font-medium [&_[data-status]]:tracking-normal ${next ? 'justify-end' : ''}`}
      >
        {page.name}
      </span>
    </Link>
  )
}

export function DocumentFooter({ url, originalUrl }: { url: string; originalUrl?: string }) {
  const pages = useFooterItems()
  const index = pages.findIndex(page => page.url === url)
  const previous = pages[index - 1]
  const next = index >= 0 ? pages[index + 1] : undefined

  return (
    <footer className="@container mt-4">
      {originalUrl && <OriginalLink url={originalUrl} />}
      {(previous || next) && (
        <nav
          aria-label="Document navigation"
          className="grid auto-cols-fr grid-flow-col gap-3.5 @max-[34rem]:grid-flow-row @max-[34rem]:gap-2.5"
        >
          {previous && <PageLink page={previous} />}
          {next && <PageLink page={next} next />}
        </nav>
      )}
      <DocsStatusBadge />
    </footer>
  )
}
