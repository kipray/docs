import { renderMermaidSVG } from 'beautiful-mermaid'
import {
  rehypeCodeDefaultOptions,
  remarkDirectiveAdmonition,
  remarkMdxFiles,
  remarkMdxMermaid,
  remarkSteps,
} from 'fumadocs-core/mdx-plugins'
import { remarkBlockId } from 'fumadocs-core/mdx-plugins/remark-block-id'
import { remarkTypeScriptToJavaScript } from 'fumadocs-core/mdx-plugins/remark-ts2js'
import { defineConfig } from 'fumadocs-mdx/config'
import { transformerTwoslash } from 'fumadocs-twoslash'
import { createFileSystemTypesCache } from 'fumadocs-twoslash/cache-fs'
import { remarkAutoTypeTable } from 'fumadocs-typescript'
import type { Root } from 'mdast'
import rehypeKatex from 'rehype-katex'
import remarkDirective from 'remark-directive'
import remarkMath from 'remark-math'
import { visit } from 'unist-util-visit'

// Index authored examples once, before ts2js generates a second copy.
function indexExamples() {
  return (tree: Root) => {
    const tabIds = new Map<string, string>()
    const usedIds = new Set<string>()
    visit(tree, node => {
      // The preset emits triggers before panels. Inactive panels aren't mounted,
      // so link to their always-visible trigger instead of the enclosing heading.
      if (node.type === 'mdxJsxFlowElement' && node.name === 'CodeBlockTabsTrigger') {
        const value = node.attributes.find(a => a.type === 'mdxJsxAttribute' && a.name === 'value')
        if (value?.type !== 'mdxJsxAttribute' || typeof value.value !== 'string') return
        const base = 'code-tab-' + value.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        let id = base
        for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`
        usedIds.add(id)
        node.attributes.push({ type: 'mdxJsxAttribute', name: 'id', value: id })
        tabIds.set(value.value, id)
      }
      if (node.type !== 'code') return
      node.data ??= {}
      const heading = node.data.tab ? tabIds.get(node.data.tab) : undefined
      node.data.structuredData ??= { contents: [{ heading, content: node.value }] }
    })
  }
}

// Compile diagrams once. Only the SVG travels to the browser and Worker.
// A leading Mermaid comment supplies the image description.
function renderDiagrams() {
  return (tree: Root) => {
    visit(tree, 'mdxJsxFlowElement', node => {
      if (node.name !== 'Mermaid') return
      const chart = node.attributes.find(attr => attr.type === 'mdxJsxAttribute' && attr.name === 'chart')
      if (chart?.type !== 'mdxJsxAttribute' || typeof chart.value !== 'string') return
      const alt = chart.value.match(/^%%\s*(.+)/)?.[1] ?? 'Mermaid diagram'
      const svg = renderMermaidSVG(chart.value, {
        bg: '#f5f5f5',
        fg: '#171717',
        accent: '#525252',
        line: '#737373',
        padding: 20,
      }).replace(/@import\s+url\([^)]+\);/g, '')
      node.name = 'ImageZoom'
      node.attributes = [
        { type: 'mdxJsxAttribute', name: 'alt', value: alt },
        { type: 'mdxJsxAttribute', name: 'className', value: 'mermaid-diagram' },
        {
          type: 'mdxJsxAttribute',
          name: 'src',
          value: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
        },
      ]
    })
  }
}

export default defineConfig({
  mdxOptions: {
    remarkNpmOptions: { persist: { id: 'package-manager' } },
    // Keep raw JSX for custom widgets out of search snippets.
    remarkStructureOptions: { types: ['heading', 'paragraph', 'blockquote', 'table'] },
    remarkPlugins: [
      remarkDirective,
      remarkDirectiveAdmonition,
      remarkSteps,
      remarkMdxFiles,
      remarkMdxMermaid,
      renderDiagrams,
      remarkMath,
      indexExamples,
      remarkTypeScriptToJavaScript,
      remarkAutoTypeTable,
      remarkBlockId,
    ],
    // Display equations become language-math fences. Render them before highlighting.
    rehypePlugins: defaults => [rehypeKatex, ...defaults],
    rehypeCodeOptions: {
      transformers: [
        ...(rehypeCodeDefaultOptions.transformers ?? []),
        transformerTwoslash({
          typesCache: createFileSystemTypesCache({ dir: 'node_modules/.cache/twoslash' }),
          twoslashOptions: { compilerOptions: { strict: true, target: 'es2022' } },
        }),
        {
          name: 'accessible-light-red',
          root(hast) {
            visit(hast, 'element', node => {
              if (typeof node.properties?.style === 'string') {
                node.properties.style = node.properties.style.replace(/#d73a49/gi, '#bb283e')
              }
            })
          },
        },
      ],
    },
  },
})
