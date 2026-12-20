'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  hideLoggedOutPrompt,
  loginHref,
  shouldPromptLogin,
  subscribeLoggedOutPrompt,
} from '@/lib/loggedOutPrompt'

export function LoggedOutModal({ ready = true }: { ready?: boolean }) {
  const pathname = usePathname() || ''
  const router = useRouter()
  const [open, setOpen] = useState(false)

  useEffect(() => subscribeLoggedOutPrompt(setOpen), [])

  useEffect(() => {
    if (!shouldPromptLogin(pathname)) hideLoggedOutPrompt()
  }, [pathname])

  if (!ready || !open || !shouldPromptLogin(pathname)) return null

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center p-4"
      style={{ background: 'rgba(1,30,20,0.45)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logged-out-title"
    >
      <div className="w-full max-w-sm rounded-3xl border border-[#EDE8E1] bg-[#FEF9F3] p-6 shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFDBC7] text-[#974900]">
          <span className="material-symbols-outlined text-[26px]">lock</span>
        </div>
        <h2
          id="logged-out-title"
          className="text-center text-[22px] font-bold text-[#011E14]"
          style={{ fontFamily: 'Outfit, sans-serif' }}
        >
          Logged out
        </h2>
        <p className="mt-2 text-center text-[14px] leading-relaxed text-[#424844]">
          You are logged out. Please log in again to continue.
        </p>
        <button
          type="button"
          onClick={() => {
            hideLoggedOutPrompt()
            router.push(loginHref(pathname))
          }}
          className="mt-5 flex w-full items-center justify-center rounded-full bg-[#E8843A] px-5 py-3 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-[#974900]"
        >
          Log in
        </button>
      </div>
    </div>
  )
}
