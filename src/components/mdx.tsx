import * as twoslash from 'fumadocs-twoslash/ui'
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion'
import { File, Files, Folder } from 'fumadocs-ui/components/files'
import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { Step, Steps } from 'fumadocs-ui/components/steps'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { TypeTable } from 'fumadocs-ui/components/type-table'
import components from 'fumadocs-ui/mdx'
import type { ComponentProps } from 'react'
import { LookupExample } from './lookup-example'
import { copyComponents } from './mdx-copy'

function DocumentImage(props: ComponentProps<typeof ImageZoom>) {
  const zoomInProps =
    props.className === 'mermaid-diagram' ? { className: props.className, ...props.zoomInProps } : props.zoomInProps
  return <ImageZoom {...props} zoomInProps={zoomInProps} />
}

export const mdxComponents = {
  ...components,
  ...copyComponents,
  ...twoslash,
  Accordion,
  Accordions,
  File,
  Files,
  Folder,
  ImageZoom: DocumentImage,
  img: ImageZoom,
  Step,
  Steps,
  Tab,
  Tabs,
  TypeTable,
  LookupExample,
}
