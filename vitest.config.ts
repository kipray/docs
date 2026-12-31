import { fumadocsMdx } from 'fumadocs-mdx/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [fumadocsMdx()],
  test: {
    include: ['scripts/**/*.test.mjs', 'src/**/*.test.{ts,tsx}'],
  },
})
