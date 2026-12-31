import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { fumadocsMdx } from 'fumadocs-mdx/vite'
import { nitro, type NitroPluginConfig } from 'nitro/vite'
import { defineConfig } from 'vite'

const prerender = {
  routes: ['/', '/docs', '/llms.txt', '/llms-full.txt'],
  crawlLinks: true,
  failOnError: true,
}

const nodeServer: NitroPluginConfig = {
  preset: 'node_server',
  compressPublicAssets: { gzip: true, brotli: true },
  prerender: { ...prerender, autoSubfolderIndex: true },
  hooks: {
    // Serve directory indexes at clean URLs and redirect direct index.html requests.
    'prerender:generate'({ fileName, route }, nitro) {
      if (!fileName?.endsWith('/index.html')) return
      nitro.options.routeRules[fileName] = { redirect: { to: route, status: 308 } }
    },
  },
}

const workers: NitroPluginConfig = {
  preset: 'cloudflare_module',
  output: { dir: '.output-cloudflare' },
  // Workers resolves /docs to /docs.html.
  prerender: { ...prerender, autoSubfolderIndex: false },
  cloudflare: {
    wrangler: { name: 'kipray-docs', assets: { html_handling: 'drop-trailing-slash' } },
  },
}

export default defineConfig(({ mode }) => ({
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  plugins: [
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart(),
    react(),
    nitro({
      compatibilityDate: '2026-12-01',
      ...(mode === 'cloudflare' ? workers : nodeServer),
    }),
  ],
}))
