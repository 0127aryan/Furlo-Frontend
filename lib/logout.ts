import { apiFetch } from '@/lib/api'
import { beginIntentionalLogout } from '@/lib/loggedOutPrompt'
import { resetAnalyticsUser } from '@/lib/posthog'
import { clearSessionTokens } from '@/lib/session'
import { unregisterWebPushToken } from '@/lib/webPushNotifications'
import { useAuthStore } from '@/store/useAuthStore'

const LOGOUT_WAIT_MS = 2500
const POST_LOGOUT_KEY = 'furlo_post_logout'

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(undefined), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      () => {
        clearTimeout(timer)
        resolve(undefined)
      },
    )
  })
}

export function consumePostLogoutFlag() {
  if (typeof window === 'undefined') return false
  try {
    const flagged = sessionStorage.getItem(POST_LOGOUT_KEY) === '1'
    if (flagged) sessionStorage.removeItem(POST_LOGOUT_KEY)
    return flagged
  } catch {
    return false
  }
}

export async function logoutToHome() {
  beginIntentionalLogout()
  useAuthStore.getState().clearAuth()
  clearSessionTokens()
  resetAnalyticsUser()

  try {
    sessionStorage.setItem(POST_LOGOUT_KEY, '1')
  } catch {
    // Ignore storage failures; home still loads after redirect.
  }

  // Push cleanup can hang on the service worker; never block leaving the app.
  void withTimeout(unregisterWebPushToken(), LOGOUT_WAIT_MS)

  await withTimeout(apiFetch('/auth/logout', { method: 'POST' }), LOGOUT_WAIT_MS)

  window.location.replace('/')
}
