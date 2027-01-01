import { expect, test, type Page } from '@playwright/test'

const statusPage = 'https://status.kipray.com/'
const docsBadge = `${statusPage}badge/ur-805234135.svg`

// Keep the documentation tests independent of the production status service.
test.beforeEach(async ({ page }) => {
  await page.route(docsBadge, route =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="99" height="20"><text y="14">status · down</text></svg>',
    }),
  )
})

async function openDocument(page: Page, url: string) {
  await page.goto(url)
  // A prerendered page is visible before the client can handle input.
  await expect(page.getByRole('button', { name: 'Copy Markdown' })).toBeEnabled()
}

test('the homepage links to the introduction and the four featured guides', async ({ page }) => {
  await page.goto('/')
  const title = page.getByRole('heading', { name: 'Kipray Docs', level: 1 })
  await expect(title).toBeVisible()
  await page.getByRole('link', { name: 'Read the docs' }).click()
  await expect(page).toHaveTitle('Introduction · Kipray Docs')
  await page.getByRole('link', { name: 'Kipray Docs', exact: true }).click()
  await expect(title).toBeVisible()
  const guides = page.getByRole('navigation', { name: 'Guides and decisions' })
  await expect(guides.getByRole('link')).toHaveCount(4)
  await guides.getByRole('link', { name: /^Shared agent core/ }).click()
  await expect(page).toHaveTitle('Shared agent core · Kipray Docs')
})

test.describe('homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } })

  test('only exposes navigation that works before hydration', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Open Search' })).toBeHidden()
    const status = page.locator('footer').getByRole('link', { name: 'Kipray Docs status' })
    await expect(status).toHaveAttribute('href', statusPage)
    await expect(status.getByRole('img')).toHaveAttribute('src', docsBadge)
    await page.getByRole('link', { name: 'Read the docs' }).click()
    await expect(page).toHaveTitle('Introduction · Kipray Docs')
  })
})

test('mobile homepage search opens the requested section', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Read the docs' })).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.getByRole('button', { name: 'Open Search' }).click()
  await page.getByRole('combobox', { name: 'Search' }).fill('formatDate')
  await page.getByRole('option', { name: /Import the function/ }).click()
  await expect(page).toHaveURL(/\/docs\/first-milestone#example$/)
  await expect(page.locator('#example')).toBeInViewport()
})

test('navigating between documents needs no server function or full reload', async ({ page }) => {
  await openDocument(page, '/docs')
  const roundTrips: string[] = []
  page.on('request', request => {
    if (request.isNavigationRequest() || new URL(request.url()).pathname.startsWith('/_serverFn/')) {
      roundTrips.push(request.url())
    }
  })
  await page.getByRole('link', { name: 'Architecture', exact: true }).click()
  await expect(page).toHaveTitle('Architecture · Kipray Docs')
  await expect(page.locator('link[rel=alternate]')).toHaveAttribute('href', '/llms/architecture.md')
  await page.getByRole('link', { name: 'Introduction', exact: true }).click()
  await expect(page).toHaveTitle('Introduction · Kipray Docs')
  expect(roundTrips).toEqual([])
})

test('physical Node index files redirect to the canonical document before hydration', async ({ page }) => {
  test.skip(!!process.env.TEST_ORIGIN, 'The Node build uses directory indexes, Workers uses flat files.')
  const home = await page.request.get('/index.html?from=link', { maxRedirects: 0 })
  expect(home.status()).toBe(308)
  expect(home.headers().location).toBe('/?from=link')
  for (const path of ['/docs', '/docs/architecture']) {
    const alias = `${path}/index.html?from=link`
    const response = await page.request.get(alias, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(`${path}?from=link`)
    await openDocument(page, alias)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', path)
  }
})

test('clipboard denial offers a focused Markdown link and manual code and anchor copying', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.addInitScript(() => {
    const deny = () => Promise.reject(new DOMException('Clipboard blocked', 'NotAllowedError'))
    Object.defineProperty(navigator, 'clipboard', { value: { write: deny, writeText: deny } })
  })
  await openDocument(page, '/docs/first-milestone')
  await page.getByRole('button', { name: 'Copy Markdown' }).press('Enter')
  const link = page.getByRole('link', { name: 'Open Markdown' })
  await expect(link).toHaveAttribute('href', '/llms/first-milestone.md')
  await expect(link).toBeFocused()
  for (const [name, content] of [
    ['Copy Text', /export function formatDate[\s\S]*return date\.toISOString\(\)/],
    ['Copy Anchor Link', /\/docs\/first-milestone#example$/],
  ] as const) {
    const trigger = page.getByRole('button', { name }).first()
    await trigger.press('Enter')
    const text = page.getByRole('dialog', { name: 'Copy manually' }).getByRole('textbox')
    await expect(text).toBeFocused()
    await expect(text).toHaveValue(content)
    expect(
      await text.evaluate((el: HTMLTextAreaElement) => el.selectionStart === 0 && el.selectionEnd === el.value.length),
    ).toBe(true)
    await text.press('Escape')
    await expect(trigger).toBeFocused()
  }
  expect(errors).toEqual([])
})

test('code and anchor actions copy the original text when permitted', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text: string) {
          document.documentElement.dataset.copied = text
        },
      },
    })
  })
  await openDocument(page, '/docs/first-milestone')
  await page.getByRole('button', { name: 'Copy Text' }).click()
  await expect(page.locator('html')).toHaveAttribute(
    'data-copied',
    /export function formatDate[\s\S]*return date\.toISOString\(\)/,
  )
  await page.getByRole('button', { name: 'Copy Anchor Link' }).first().press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-copied', page.url() + '#example')
})

test('light theme keeps the reading surface white and the keyboard ring clear of the tab label', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await openDocument(page, '/docs')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(page.locator('#nd-sidebar')).toHaveCSS('background-color', 'rgb(250, 250, 250)')
  await expect(page.getByRole('button', { name: 'Copy Markdown' })).toHaveCSS('background-color', 'rgb(245, 245, 245)')
  const terminal = page.getByRole('tab', { name: 'Terminal' })
  await terminal.press('ArrowRight')
  const desktop = page.getByRole('tab', { name: 'Desktop' })
  await expect(desktop).toBeFocused()
  await expect(desktop).toHaveCSS('outline-color', 'rgb(115, 115, 115)')
  expect(
    await desktop.evaluate(el => {
      const style = getComputedStyle(el)
      return parseFloat(style.paddingInline) > Math.abs(parseFloat(style.outlineOffset))
    }),
  ).toBe(true)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(18, 18, 18)')
})

test('mobile search opens a matching section and the sidebar still works', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openDocument(page, '/docs')
  await page.getByRole('button', { name: 'Open Search' }).click()
  await page.getByRole('combobox', { name: 'Search' }).fill('formatDate')
  await page.getByRole('option', { name: /Import the function/ }).click()
  await expect(page).toHaveURL(/\/docs\/first-milestone#example$/)
  await expect(page.locator('#example')).toBeInViewport()
  await page.getByRole('button', { name: 'Open Sidebar' }).click()
  await page.getByRole('link', { name: 'Shared agent core Accepted', exact: true }).click()
  await expect(page).toHaveTitle('Shared agent core · Kipray Docs')
})

test('search supports keyboard navigation, focus return and empty results', async ({ page }) => {
  await openDocument(page, '/docs')
  const copy = page.getByRole('button', { name: 'Copy Markdown' })
  await copy.focus()
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox', { name: 'Search' })
  await expect(search).toBeFocused()
  await search.fill('no_such_kipray_page')
  await expect(page.getByText('No results found')).toBeVisible()
  await expect(page.locator('.search-keys')).toBeHidden()
  await search.press('Escape')
  await expect(copy).toBeFocused()
  await page.keyboard.press('Control+k')
  await search.clear()
  await expect(page.getByRole('option', { name: 'First milestone' })).toHaveAttribute('aria-selected', 'true')
  await search.press('ArrowDown')
  await expect(page.getByRole('option', { name: 'Architecture' })).toHaveAttribute('aria-selected', 'true')
  await search.press('Enter')
  await expect(page).toHaveTitle('Architecture · Kipray Docs')
})

test('a missing document offers a direct way back and working search', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 680 })
  const response = await page.goto('/docs/not-a-document')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Back to Kipray Docs' })).toHaveAttribute('href', '/docs')
  await page.getByRole('button', { name: /^Search/ }).click()
  await page.getByRole('option', { name: 'Shared agent core' }).click()
  await expect(page).toHaveTitle('Shared agent core · Kipray Docs')
})

test('the table of contents tracks a single current section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 })
  await openDocument(page, '/docs/first-milestone')
  const active = page.locator('#nd-toc a[data-active=true]')
  await expect(active).toHaveText(['Example'])
  await page.locator('#nd-toc').getByRole('link', { name: 'Acceptance criteria' }).click()
  await expect(active).toHaveText(['Acceptance criteria'])
})

test('narrow pages keep the copy action next to the title and wrap long examples', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await openDocument(page, '/docs/shared-core')
  await page.evaluate(() => document.fonts.ready)
  const title = await page.getByRole('heading', { level: 1 }).boundingBox()
  const copy = await page.getByRole('button', { name: 'Copy Markdown' }).boundingBox()
  if (!title || !copy) throw new Error('Missing document heading or copy action')
  expect(title.x + title.width).toBeLessThanOrEqual(copy.x)
  expect(title.y).toBeGreaterThanOrEqual(copy.y)
  expect(title.y + title.height).toBeLessThanOrEqual(copy.y + copy.height)
  await openDocument(page, '/docs')
  await page.getByRole('tab', { name: 'Desktop' }).click()
  const example = page.getByRole('tabpanel', { name: 'Desktop' })
  await expect(example).toContainText('formatDate')
  expect(await example.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await openDocument(page, '/docs/docs-workflow')
  await page.getByRole('tab', { name: 'Docker' }).click()
  const commands = page.getByRole('tabpanel', { name: 'Docker' }).locator('pre')
  expect(await commands.evaluate(el => el.scrollWidth <= el.parentElement!.clientWidth)).toBe(true)
})

test('copy can retry a failed download and uses the current page after navigation', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  // Capture the browser's ClipboardItem without touching the system clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async write([item]: ClipboardItem[]) {
          const text = await (await item.getType('text/plain')).text()
          document.documentElement.dataset.copied = text.split('\n')[0]
        },
      },
    })
  })
  await page.route('**/llms/index.md', route => route.fulfill({ status: 503 }), { times: 1 })
  await openDocument(page, '/docs')
  await page.getByRole('button', { name: 'Copy Markdown' }).press('Enter')
  await expect(page.getByRole('button', { name: 'Retry copy' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-copied', '# Introduction')
  await page.getByRole('link', { name: 'Architecture', exact: true }).click()
  await page.getByRole('button', { name: 'Copy Markdown' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-copied', '# Architecture')
  expect(errors).toEqual([])
})

test('the file tree expands and the example exposes its inferred return type', async ({ page }) => {
  await openDocument(page, '/docs/first-milestone')
  await page.getByRole('button', { name: 'formatDate', exact: true }).hover()
  await expect(page.locator('.fd-twoslash-popover')).toContainText('formatDate(date: Date): string')
  await page.keyboard.press('Escape')
  const folder = page.getByRole('button', { name: 'apps/' })
  const file = page.getByText('calendar.ts', { exact: true })
  await expect(file).toBeVisible()
  await folder.click()
  await expect(file).toBeHidden()
  await folder.click()
  await expect(file).toBeVisible()
})

test('type details and the JavaScript version work on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openDocument(page, '/docs/shared-core')
  await page.getByRole('button', { name: /^path\b/ }).click()
  await expect(page.getByText('File path relative to the root of the active worktree.')).toBeVisible()
  await expect(page.locator('.katex math')).toHaveCount(2)
  await expect(page.getByRole('tabpanel', { name: 'TypeScript' })).toContainText('path: string')
  await page.getByRole('tab', { name: 'JavaScript' }).click()
  const js = page.getByRole('tabpanel', { name: 'JavaScript' })
  await expect(js).toContainText('const match =')
  await expect(js).not.toContainText('path: string')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('the local diagram opens in a keyboard-accessible viewer', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await openDocument(page, '/docs/architecture')
  const diagram = page.getByRole('button', { name: /^The core resolves/ })
  await expect(diagram.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml;base64,/)
  await diagram.scrollIntoViewIfNeeded()
  await diagram.focus()
  await expect(diagram).toBeFocused()
  await page.keyboard.press('Enter')
  const viewer = page.getByRole('dialog', { name: 'Image Viewer' })
  await expect(viewer).toBeVisible()
  const filter = await diagram.locator('img').evaluate(el => getComputedStyle(el).filter)
  expect(filter).toContain('invert')
  await expect(viewer.locator('img')).toHaveCSS('filter', filter)
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
})

test('the docs workflow uses pnpm and switches production commands', async ({ page }) => {
  await openDocument(page, '/docs/docs-workflow')
  await expect(page.getByText('Design status', { exact: true })).toBeVisible()
  await expect(page.getByRole('article')).toContainText('pnpm install --frozen-lockfile')
  await expect(page.getByRole('article')).toContainText('pnpm run dev')
  await expect(page.getByRole('tabpanel', { name: 'Node.js' })).toContainText('pnpm run build')
  await page.getByRole('tab', { name: 'Docker' }).click()
  await expect(page.getByRole('tabpanel', { name: 'Docker' })).toContainText('docker build')
  await page.getByRole('tab', { name: 'Cloudflare' }).click()
  await expect(page.getByRole('tabpanel', { name: 'Cloudflare' })).toContainText('pnpm run check:cloudflare')
})

test('search reveals an inactive command tab on the current page and across documents', async ({ page }) => {
  await openDocument(page, '/docs')
  for (const name of ['Cloudflare', 'Docker']) {
    await page.keyboard.press('Control+k')
    const query = name === 'Cloudflare' ? 'check:cloudflare' : 'docker build'
    await page.getByRole('combobox').fill(query)
    await page.getByRole('option').filter({ hasText: query }).first().click()
    const panel = page.getByRole('tabpanel', { name })
    await expect(panel).toContainText(query)
    await expect(panel).toBeInViewport()
    await expect(page).toHaveURL(/\/docs\/docs-workflow#code-tab-/)
  }
  await page.reload()
  await expect(page.getByRole('tabpanel', { name: 'Docker' })).toBeVisible()
})

test('search opens a type table row from another document and reopens it on the same page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openDocument(page, '/docs')
  const field = page.getByRole('button', { name: /^line\b/ })
  async function searchForLine() {
    await page.getByRole('button', { name: 'Open Search' }).click()
    await page.getByRole('combobox', { name: 'Search' }).fill('one-based')
    await page.getByRole('option', { name: /One-based line number of the function declaration/ }).click()
    await expect(page).toHaveURL(/\/docs\/shared-core#type-table-.+-line$/)
    await expect(field).toHaveAttribute('aria-expanded', 'true')
    await expect(field).toBeInViewport()
    await expect(
      page.getByRole('article').getByText('One-based line number of the function declaration.'),
    ).toBeVisible()
  }
  await searchForLine()
  await field.click()
  await expect(field).toHaveAttribute('aria-expanded', 'false')
  await searchForLine()
})

test('the footer follows the current document and keeps its source separate from navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openDocument(page, '/docs/architecture')
  const footer = page.locator('article footer')
  const source = footer.getByRole('link', { name: 'View original on GitHub' })
  const navigation = footer.getByRole('navigation', { name: 'Document navigation' })
  await expect(source).toHaveAttribute('href', 'https://github.com/kipray/kipray/blob/canary/ARCHITECTURE.md')
  await expect(source).toHaveAttribute('target', '_blank')
  await expect(navigation.getByRole('link', { name: /Previous First milestone/ })).toHaveAttribute(
    'href',
    '/docs/first-milestone',
  )
  await navigation.getByRole('link', { name: /Next Shared agent core/ }).click()
  await expect(source).toHaveAttribute('href', /\/docs\/adr\/0001-shared-agent-core\.md$/)
  await navigation.getByRole('link', { name: /Next Docs workflow/ }).click()
  await expect(page).toHaveTitle('Docs workflow · Kipray Docs')
  await expect(source).toHaveCount(0)
  await expect(navigation.getByRole('link')).toHaveCount(1)
  const status = footer.getByRole('link', { name: 'Kipray Docs status' })
  await expect(status.getByRole('img')).toHaveAttribute('src', docsBadge)
  await expect(status).toHaveAttribute('href', statusPage)
  await expect(status).toHaveAttribute('target', '_blank')
  await status.scrollIntoViewIfNeeded()
  await status.getByRole('img').evaluate((image: HTMLImageElement) => image.decode())
  await expect(status.getByRole('img')).toHaveCSS('height', '20px')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
