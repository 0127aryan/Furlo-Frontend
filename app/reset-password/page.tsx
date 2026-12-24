'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { persistSession } from '@/lib/persistSession'
import { clearSessionTokens } from '@/lib/session'

type ResetState = 'verifying' | 'form' | 'success' | 'error'

const recoverSessionByToken = new Map<
  string,
  Promise<{ access_token?: string; refresh_token?: string } | undefined>
>()

function recoverSessionOnce(tokenHash: string) {
  const existing = recoverSessionByToken.get(tokenHash)
  if (existing) return existing

  const pending = apiFetch<{ session?: { access_token?: string; refresh_token?: string } }>(
    '/auth/recover-session',
    {
      method: 'POST',
      json: { token_hash: tokenHash, type: 'recovery' },
      skipAuth: true,
    },
  )
    .then((res) => res.session)
    .catch((err) => {
      recoverSessionByToken.delete(tokenHash)
      throw err
    })

  recoverSessionByToken.set(tokenHash, pending)
  return pending
}

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const [state, setState] = useState<ResetState>('verifying')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function recover() {
      const tokenHash = searchParams.get('token_hash')
      const type = searchParams.get('type')
      const errorParam = searchParams.get('error')
      const errorDescription = searchParams.get('error_description')

      if (errorParam || errorDescription) {
        if (!cancelled) {
          setState('error')
          setError(errorDescription || errorParam || 'This reset link is invalid or has expired.')
        }
        return
      }

      try {
        if (tokenHash && type === 'recovery') {
          const session = await recoverSessionOnce(tokenHash)
          await persistSession(session)
          if (!cancelled) setState('form')
          return
        }

        if (typeof window !== 'undefined' && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1))
          const accessToken = hashParams.get('access_token')
          const refreshToken = hashParams.get('refresh_token')
          const hashType = hashParams.get('type')
          if (accessToken && hashType === 'recovery') {
            await persistSession({
              access_token: accessToken,
              refresh_token: refreshToken || undefined,
            })
            if (!cancelled) setState('form')
            return
          }
        }

        throw new Error('This reset link is missing or invalid. Request a new one.')
      } catch (err: any) {
        if (!cancelled) {
          setState('error')
          setError(err.message || 'This reset link is invalid or has expired.')
        }
      }
    }

    recover()
    return () => {
      cancelled = true
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        json: { password },
      })
      clearSessionTokens()
      setState('success')
    } catch (err: any) {
      setError(err.message || 'Could not update your password. Request a new reset link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8"
      style={{ background: '#fef9f3', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div
          className="absolute top-[8%] right-[4%] w-64 h-64 rounded-full"
          style={{ background: '#ffb688', filter: 'blur(100px)', opacity: 0.3 }}
        />
        <div
          className="absolute bottom-[18%] left-[8%] w-80 h-80 rounded-full"
          style={{ background: '#adcebe', filter: 'blur(120px)', opacity: 0.3 }}
        />
      </div>

      <main
        className="w-full max-w-[420px] rounded-[16px] border border-[#dbc1b3] p-6 md:p-8 relative overflow-hidden"
        style={{
          background: '#fef9f3',
          boxShadow: '0 8px 32px rgba(28,35,41,0.08)',
        }}
      >
        {state === 'verifying' && (
          <div className="flex flex-col items-center text-center gap-4 py-6">
            <span
              className="material-symbols-outlined text-[32px] text-[#974900]"
              style={{ animation: 'spin 1.5s linear infinite' }}
            >
              progress_activity
            </span>
            <h1 className="text-[22px] font-bold text-[#1d1b18]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Checking your reset link…
            </h1>
            <p className="text-[15px] text-[#554338]">Hold tight while we fetch a fresh Paw-sword form.</p>
          </div>
        )}

        {state === 'form' && (
          <div className="flex flex-col items-center w-full">
            <div className="rounded-full p-4 mb-5" style={{ background: '#c9ead9' }}>
              <span
                className="material-symbols-outlined text-[48px]"
                style={{ color: '#2D4A3E', fontVariationSettings: "'FILL' 1" }}
              >
                pets
              </span>
            </div>
            <div className="text-center mb-8">
              <h1
                className="text-[22px] font-bold text-[#1d1b18] mb-2"
                style={{ fontFamily: 'Outfit, sans-serif' }}
              >
                Choose a new Paw-sword
              </h1>
              <p className="text-[15px] text-[#554338] leading-relaxed">
                Enter a new password for your Furlo account. You&apos;ll sign in with it next.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="w-full space-y-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="new-password" className="text-[12px] font-medium text-[#476558] ml-1">
                  New Paw-sword
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                    className="w-full h-12 px-4 pr-12 border border-[#dbc1b3] rounded-lg text-[16px] text-[#1d1b18] outline-none"
                    style={{ background: '#fff' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#dbc1b3] hover:text-[#974900]"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="confirm-password" className="text-[12px] font-medium text-[#476558] ml-1">
                  Confirm Paw-sword
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  required
                  minLength={6}
                  className="w-full h-12 px-4 border border-[#dbc1b3] rounded-lg text-[16px] text-[#1d1b18] outline-none"
                  style={{ background: '#fff' }}
                />
              </div>

              {error && (
                <p className="text-[13px] text-[#b42318] text-center leading-relaxed">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full h-[52px] rounded-full flex items-center justify-center text-[18px] font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: '#E8843A', fontFamily: 'Outfit, sans-serif' }}
              >
                {loading ? 'Saving…' : 'Update Paw-sword'}
              </button>
            </form>
          </div>
        )}

        {state === 'success' && (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#ecfdf5] border border-[#a7f3d0]">
              <span
                className="material-symbols-outlined text-[36px] text-[#059669]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h1 className="text-[22px] font-bold text-[#1d1b18]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Paw-sword updated
            </h1>
            <p className="text-[15px] text-[#554338] leading-relaxed">
              Your new password is ready. Sign in to get back to the Pack.
            </p>
            <Link
              href="/join?mode=signin"
              className="mt-2 w-full py-3 rounded-full text-[15px] font-semibold text-white text-center"
              style={{ background: '#E8843A', fontFamily: 'Outfit, sans-serif' }}
            >
              Sign in
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#fef2f2] border border-[#fca5a5]">
              <span
                className="material-symbols-outlined text-[36px] text-[#dc2626]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                link_off
              </span>
            </div>
            <h1 className="text-[22px] font-bold text-[#1d1b18]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Reset link expired
            </h1>
            <p className="text-[15px] text-[#554338] leading-relaxed">
              {error || 'This reset link is no longer valid or has already been used.'}
            </p>
            <Link
              href="/forgot-password"
              className="mt-2 w-full py-3 rounded-full text-[15px] font-semibold text-white text-center"
              style={{ background: '#974900', fontFamily: 'Outfit, sans-serif' }}
            >
              Request a new link
            </Link>
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fef9f3] text-[#887366] font-medium text-[14px]">
          Checking your reset link…
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  )
}
