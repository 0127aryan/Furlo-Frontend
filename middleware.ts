import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Protected route prefixes that require authentication
const PROTECTED_PREFIXES = ['/feed', '/saved', '/onboarding', '/settings', '/notifications', '/admin', '/reports']

// Auth route that should redirect to feed if already logged in
const AUTH_ROUTE = '/join'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check for the session cookie set by our backend API (furlo_session)
  const sessionToken = request.cookies.get('furlo_session')?.value

  // If someone directly accesses legacy /login or /signup, redirect to /join?mode=signin or /feed
  if (pathname === '/login' || pathname === '/signup') {
    if (sessionToken) {
      return NextResponse.redirect(new URL('/feed', request.url))
    }
    const joinUrl = new URL('/join', request.url)
    joinUrl.searchParams.set('mode', 'signin')
    return NextResponse.redirect(joinUrl)
  }

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  const isAuthRoute = pathname === AUTH_ROUTE

  // 1. If accessing a protected route without a valid session token, redirect to /join
  if (isProtected && !sessionToken) {
    const loginUrl = new URL('/join', request.url)
    loginUrl.searchParams.set('mode', 'signin')
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 2. If already logged in and attempting to visit root login/signup pages (excluding onboarding steps), redirect to /feed
  if (isAuthRoute && sessionToken) {
    return NextResponse.redirect(new URL('/feed', request.url))
  }

  return NextResponse.next()
}

// Config to specify on which paths the middleware should execute
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api (internal or proxied API routes)
     * - _next/static (Next.js static files)
     * - _next/image (Next.js image optimization)
     * - favicon.ico, logo.png, and other assets with extensions (e.g. .svg, .jpg, .png)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|logo.png|.*\\..*).*)',
  ],
}
