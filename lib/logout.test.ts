import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}))
vi.mock('@/lib/webPushNotifications', () => ({
  unregisterWebPushToken: vi.fn(),
}))
vi.mock('@/lib/posthog', () => ({
  resetAnalyticsUser: vi.fn(),
}))

import { apiFetch } from '@/lib/api'
import { unregisterWebPushToken } from '@/lib/webPushNotifications'
import { consumePostLogoutFlag, logoutToHome } from './logout'
import { isIntentionalLogout } from './loggedOutPrompt'
import { useAuthStore } from '@/store/useAuthStore'

describe('logoutToHome', () => {
  beforeEach(() => {
    vi.mocked(apiFetch).mockReset()
    vi.mocked(unregisterWebPushToken).mockReset()
    sessionStorage.clear()
    useAuthStore.setState({ user: { id: 'u1' } as never, activePet: null, onboardingData: null })
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { replace: vi.fn(), pathname: '/feed' },
    })
  })

  it('clears local auth, waits for logout, and sends the user home', async () => {
    vi.mocked(unregisterWebPushToken).mockImplementation(() => new Promise(() => {}))
    vi.mocked(apiFetch).mockResolvedValue({ message: 'Logged out successfully.' })

    await logoutToHome()

    expect(useAuthStore.getState().user).toBeNull()
    expect(isIntentionalLogout()).toBe(true)
    expect(apiFetch).toHaveBeenCalledWith('/auth/logout', { method: 'POST' })
    expect(window.location.replace).toHaveBeenCalledWith('/')
    expect(consumePostLogoutFlag()).toBe(true)
  })
})
