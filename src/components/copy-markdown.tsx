import { Button } from '@base-ui/react/button'
import { useHydrated } from '@tanstack/react-router'
import { buttonVariants } from 'fumadocs-ui/components/ui/button'
import Check from 'lucide-react/icons/check'
import Copy from 'lucide-react/icons/copy'
import FileText from 'lucide-react/icons/file-text'
import LoaderCircle from 'lucide-react/icons/loader-circle'
import { useEffect, useRef, useState } from 'react'

const labels = {
  idle: { full: 'Copy Markdown', short: 'Copy', icon: Copy },
  copying: { full: 'Copying…', short: 'Copy', icon: LoaderCircle },
  copied: { full: 'Copied Markdown', short: 'Copied', icon: Check },
  retry: { full: 'Retry copy', short: 'Retry', icon: Copy },
  blocked: { full: 'Open Markdown', short: 'Open', icon: FileText },
}

const action = buttonVariants({
  variant: 'secondary',
  size: 'sm',
  className:
    'min-h-[34px] w-38 cursor-pointer gap-2 rounded-lg @max-[32rem]:min-h-10 @max-[32rem]:w-19 @max-[32rem]:gap-[5px] @max-[32rem]:px-1',
})

async function readMarkdown(url: string) {
  const response = await fetch(url)
  if (!response.ok || !response.headers.get('content-type')?.startsWith('text/markdown')) {
    throw new Error('Markdown unavailable')
  }
  return response.text()
}

export function CopyMarkdown({ url }: { url: string }) {
  const hydrated = useHydrated()
  const [state, setState] = useState<keyof typeof labels>('idle')
  const button = useRef<HTMLButtonElement>(null)
  const link = useRef<HTMLAnchorElement>(null)
  const transferFocus = useRef(false)
  const { full, short, icon: Icon } = labels[state]

  useEffect(() => {
    if (state === 'blocked' && transferFocus.current) link.current?.focus({ preventScroll: true })
    if (state !== 'copied') return
    const timer = setTimeout(() => setState('idle'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  function showLink() {
    // Don't take focus back if the reader moved on during the download.
    transferFocus.current = document.activeElement === button.current
    setState('blocked')
  }

  async function copy() {
    const clipboard = navigator.clipboard
    if (!clipboard) return showLink()
    setState('copying')
    const text = readMarkdown(url)
    try {
      // Start the write within the click gesture, even while the request is pending.
      if (clipboard.write && typeof ClipboardItem !== 'undefined') {
        await clipboard.write([new ClipboardItem({ 'text/plain': text })])
      } else {
        await clipboard.writeText(await text)
      }
      setState('copied')
    } catch {
      // A failed download can be retried. A denied write needs a manual alternative.
      await text.then(showLink, () => setState('retry'))
    }
  }

  const label = (
    <>
      <Icon size={14} className={state === 'copying' ? 'motion-safe:animate-spin' : undefined} />
      <span className="@max-[32rem]:hidden">{full}</span>
      <span className="hidden @max-[32rem]:inline" aria-hidden="true">
        {short}
      </span>
    </>
  )
  return (
    <div aria-live="polite" aria-atomic="true" className="shrink-0">
      {state === 'blocked' ? (
        <a ref={link} href={url} className={action} title={full} aria-label={`Copy unavailable. ${full}`}>
          {label}
        </a>
      ) : (
        <Button
          ref={button}
          className={action}
          onClick={copy}
          disabled={!hydrated || state === 'copying'}
          focusableWhenDisabled={state === 'copying'}
          aria-label={full}
          title={full}
        >
          {label}
        </Button>
      )}
    </div>
  )
}
