type Listener = (open: boolean) => void

let open = false
const listeners = new Set<Listener>()

const PUBLIC_PREFIXES = [
  '/join',
  '/about',
  '/privacy',
  '/terms',
  '/old-privacy-policy',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
]

export function isPublicAuthPath(pathname: string) {
  if (!pathname || pathname === '/') return true
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(`${prefix}?`))
}

export function shouldPromptLogin(pathname: string) {
  return !isPublicAuthPath(pathname)
}

export function subscribeLoggedOutPrompt(listener: Listener) {
  listeners.add(listener)
  listener(open)
  return () => {
    listeners.delete(listener)
  }
}

export function showLoggedOutPrompt() {
  if (typeof window !== 'undefined' && isPublicAuthPath(window.location.pathname)) return
  if (open) return
  open = true
  listeners.forEach((listener) => listener(open))
}

export function hideLoggedOutPrompt() {
  if (!open) return
  open = false
  listeners.forEach((listener) => listener(open))
}

export function loginHref(pathname?: string) {
  const redirect = pathname && shouldPromptLogin(pathname) ? `&redirect=${encodeURIComponent(pathname)}` : ''
  return `/join?mode=signin${redirect}`
}
