import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import FilePenLine from 'lucide-react/icons/file-pen-line'
import Flag from 'lucide-react/icons/flag'
import Layers from 'lucide-react/icons/layers'
import Workflow from 'lucide-react/icons/workflow'
import { DocsBrand } from '@/components/docs-brand'

export const layoutOptions = {
  nav: { title: <DocsBrand />, url: '/' },
  themeSwitch: { mode: 'light-dark-system' },
  githubUrl: 'https://github.com/kipray/kipray',
} satisfies BaseLayoutProps

// The homepage and empty search dialog offer the same shortcuts.
export const guides = [
  {
    title: 'First milestone',
    url: '/docs/first-milestone',
    icon: Flag,
    summary: 'See how Kipray would locate a TypeScript function.',
  },
  {
    title: 'Architecture',
    url: '/docs/architecture',
    icon: Layers,
    summary: 'Trace a request from either client to the agent core.',
  },
  {
    title: 'Shared agent core',
    url: '/docs/shared-core',
    icon: Workflow,
    summary: 'Learn why the desktop app and CLI share one core.',
  },
  {
    title: 'Docs workflow',
    url: '/docs/docs-workflow',
    icon: FilePenLine,
    summary: 'Edit, preview and test the documentation locally.',
  },
]
