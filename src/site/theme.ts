/**
 * Page theme, stored on the root element as data-theme.
 *
 * Light is the default and the state the site opens in. That is a deliberate
 * choice rather than a system-preference read: someone arriving from a link
 * should see the same page everyone else describes, and a marketing page that
 * changes identity depending on an OS setting is harder to talk about. The
 * preference is remembered once it has actually been expressed.
 */
export type Theme = 'light' | 'dark'

const KEY = 'alter-theme'

export function readTheme(): Theme {
  if (typeof localStorage === 'undefined') return 'light'
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    // Private browsing can refuse storage entirely; the default still holds.
    return 'light'
  }
}

export function applyTheme(t: Theme): void {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', t)
  // Drives the browser chrome on mobile, which otherwise stays the colour it
  // was told about at load and looks wrong against the page.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', t === 'dark' ? '#121212' : '#ffffff')
}

export function storeTheme(t: Theme): void {
  try { localStorage.setItem(KEY, t) } catch { /* nothing to do */ }
}
