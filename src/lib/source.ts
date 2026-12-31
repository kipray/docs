import { loader } from 'fumadocs-core/source'
import { statusBadgesPlugin } from 'fumadocs-core/source/plugins/status-badges'
import { pageSchema } from 'fumadocs-core/source/schema'
import { defineDocs } from 'fumadocs-mdx/macro'
import type { LucideIcon } from 'lucide-react'
import BookOpen from 'lucide-react/icons/book-open'
import FilePenLine from 'lucide-react/icons/file-pen-line'
import Flag from 'lucide-react/icons/flag'
import Layers from 'lucide-react/icons/layers'
import Workflow from 'lucide-react/icons/workflow'
import { createElement } from 'react'
import { z } from 'zod'

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      title: z.string().min(1),
      description: z.string().min(1),
      originalUrl: z.url({ protocol: /^https$/, hostname: /^github\.com$/ }).optional(),
      status: z.enum(['Proposed', 'Accepted']).optional(),
    }),
    postprocess: {
      includeProcessedMarkdown: {
        headingIds: false,
        output: 'string',
        filterElement: node => {
          if (node.type !== 'mdxJsxFlowElement') return true
          if (node.name === 'LookupExample' || node.name === 'ImageZoom') return false
          // Generated nodes such as Files and CodeBlockTabs retain the original code fence.
          if (['Accordions', 'Accordion', 'Tabs', 'Tab', 'Steps', 'Step'].includes(node.name ?? '')) {
            return 'children-only'
          }
          return true
        },
      },
    },
  },
})

export function markdownUrl(slugs: string[]) {
  return `/llms/${slugs.join('/') || 'index'}.md`
}

const icons: Record<string, LucideIcon> = { BookOpen, FilePenLine, Flag, Layers, Workflow }

export const docsClient = docs.client()
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: '/docs',
  plugins: [statusBadgesPlugin()],
  icon: name => (name && icons[name] ? createElement(icons[name]) : undefined),
})
