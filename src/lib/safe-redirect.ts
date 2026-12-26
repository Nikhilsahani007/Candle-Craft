/** Only ever send people to a path on this site, never to another website. */
export function safeRedirect(target: unknown, fallback = '/account'): string {
  if (typeof target !== 'string' || !target.startsWith('/')) return fallback
  try {
    const base = 'http://site.invalid'
    const url = new URL(target, base)
    return url.origin === base ? url.pathname + url.search : fallback
  } catch {
    return fallback
  }
}
