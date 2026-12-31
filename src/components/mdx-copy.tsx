import { Dialog } from '@base-ui/react/dialog'
import { CodeBlock, Pre, type CodeBlockProps } from 'fumadocs-ui/components/codeblock'
import { buttonVariants } from 'fumadocs-ui/components/ui/button'
import Check from 'lucide-react/icons/check'
import Clipboard from 'lucide-react/icons/clipboard'
import CopyCheck from 'lucide-react/icons/copy-check'
import Link from 'lucide-react/icons/link'
import { useEffect, useRef, useState, type HTMLAttributes } from 'react'

function CopyButton({ anchor, getText }: { anchor?: boolean; getText: () => string | undefined }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState<string>()
  const trigger = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const Icon = anchor ? (copied ? CopyCheck : Link) : copied ? Check : Clipboard

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    const text = getText()
    if (text === undefined) return
    setCopied(false)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setManual(text)
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-live="polite"
        data-checked={copied || undefined}
        className={buttonVariants({
          size: 'icon-xs',
          variant: anchor ? 'ghost' : undefined,
          className: anchor
            ? 'not-prose shrink-0 text-fd-muted-foreground opacity-0 transition-opacity group-hover/heading:opacity-100 focus-visible:opacity-100'
            : 'hover:text-fd-accent-foreground data-checked:text-fd-accent-foreground',
        })}
        onClick={copy}
      >
        <Icon />
        <span className="sr-only">
          {copied ? 'Copied' : 'Copy'} {anchor ? 'Anchor Link' : 'Text'}
        </span>
      </button>
      {manual !== undefined && (
        <Dialog.Root
          defaultOpen
          onOpenChangeComplete={open => {
            if (!open) setManual(undefined)
          }}
        >
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-fd-overlay" />
            <Dialog.Popup
              initialFocus={field}
              finalFocus={trigger}
              className="fixed start-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[min(32rem,90vw)] -translate-1/2 flex-col overflow-y-auto rounded-xl border bg-fd-popover p-5 text-sm text-fd-popover-foreground"
            >
              <Dialog.Title className="text-base font-semibold">Copy manually</Dialog.Title>
              <Dialog.Description className="mt-1 text-fd-muted-foreground">
                Clipboard unavailable. Select and copy the text below.
              </Dialog.Description>
              <textarea
                ref={field}
                aria-label={anchor ? 'Anchor link' : 'Code'}
                className="my-4 max-h-[40dvh] w-full shrink-0 resize-none rounded-md border bg-fd-background p-3 font-mono text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
                readOnly
                rows={anchor ? 2 : 6}
                value={manual}
                onFocus={event => event.currentTarget.select()}
              />
              <Dialog.Close className={buttonVariants({ variant: 'secondary', className: 'self-end px-4' })}>
                Close
              </Dialog.Close>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  )
}

function Code({ children, ...props }: CodeBlockProps) {
  const pre = useRef<HTMLPreElement>(null)
  function getText() {
    const clone = pre.current?.cloneNode(true)
    if (!(clone instanceof HTMLPreElement)) return
    // Preserve Fumadocs' treatment of placeholders and ignored annotations.
    clone.querySelectorAll('.nd-copy-ignore').forEach(node => node.replaceWith('\n'))
    return clone.textContent ?? ''
  }
  return (
    <CodeBlock
      {...props}
      Actions={({ className, children }) =>
        children && (
          <div className={className}>
            <CopyButton getText={getText} />
          </div>
        )
      }
    >
      <Pre ref={pre}>{children}</Pre>
    </CodeBlock>
  )
}

function heading(Tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6') {
  return function Heading({ id, children, className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) {
    if (!id)
      return (
        <Tag {...props} className={className}>
          {children}
        </Tag>
      )
    return (
      <Tag {...props} id={id} className={`group/heading flex scroll-m-28 flex-row items-center gap-1 ${className}`}>
        <a data-card="" href={`#${id}`}>
          {children}
        </a>
        <CopyButton anchor getText={() => new URL(`#${id}`, location.href).href} />
      </Tag>
    )
  }
}

export const copyComponents = {
  pre: Code,
  h1: heading('h1'),
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),
  h5: heading('h5'),
  h6: heading('h6'),
}
