import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { StatusBadge } from './status-badge'

test('a service badge uses the selected public monitor', () => {
  const html = renderToStaticMarkup(<StatusBadge service={{ name: 'API', monitorId: 12345678 }} />)
  expect(html).toContain('src="https://status.kipray.com/badge/ur-12345678.svg"')
  expect(html).toContain('alt="Kipray API status"')
})

test('omitting the service selects the overall badge', () => {
  const html = renderToStaticMarkup(<StatusBadge />)
  expect(html).toContain('src="https://status.kipray.com/badge/status.svg"')
  expect(html).toContain('alt="Kipray status"')
})
