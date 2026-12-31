import { Tabs } from '@base-ui/react/tabs'
import Monitor from 'lucide-react/icons/monitor'
import Terminal from 'lucide-react/icons/terminal'

const tabClass =
  '-mx-2 flex h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent px-2 text-sm font-[550] text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-fd-ring aria-selected:border-current aria-selected:text-fd-primary'
const panelClass =
  'rounded-b-xl px-[18px] py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fd-ring'
const lineClass = 'block text-sm leading-[1.9] wrap-anywhere whitespace-pre-wrap max-sm:text-[0.8125rem]'

export function LookupExample() {
  return (
    <Tabs.Root defaultValue="terminal" className="not-prose overflow-hidden rounded-xl border border-fd-border">
      <Tabs.List
        aria-label="Example result by client"
        className="flex gap-5 border-b border-fd-border bg-fd-card px-[18px]"
      >
        <Tabs.Tab value="terminal" className={tabClass}>
          <Terminal size={16} />
          Terminal
        </Tabs.Tab>
        <Tabs.Tab value="desktop" className={tabClass}>
          <Monitor size={16} />
          Desktop
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="terminal" className={panelClass}>
        <code className={`${lineClass} ps-[2ch] -indent-[2ch]`}>
          <span className="text-fd-muted-foreground">&gt; </span>Where is{' '}
          <b className="font-semibold text-fd-foreground">formatDate</b> defined?
        </code>
        <code className={`${lineClass} text-fd-primary`}>src/date.ts:1</code>
      </Tabs.Panel>
      <Tabs.Panel value="desktop" className={panelClass}>
        <code className={lineClass}>src/date.ts</code>
        <code className={`${lineClass} ps-[2ch] -indent-[2ch]`}>
          <span className="text-fd-muted-foreground">1 </span>export function{' '}
          <b className="font-semibold text-fd-foreground">formatDate</b>(date: Date) {'{'}
        </code>
      </Tabs.Panel>
    </Tabs.Root>
  )
}
