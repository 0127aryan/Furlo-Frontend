'use client'

import Link from 'next/link'

export function CTASection() {
  return (
    <section className="w-full bg-[#163328] text-white py-20 lg:py-28 relative overflow-hidden flex flex-col items-center justify-center text-center">
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.07] select-none text-[#FAF7F2]">
        <svg
          className="ambient-paw-dark-1 absolute top-12 left-10 w-40 h-40"
          fill="currentColor"
          viewBox="0 0 48 48"
        >
          <path d="M24 20C19.5817 20 16 23.5817 16 28C16 33.5 20.5 39 24 41C27.5 39 32 33.5 32 28C32 23.5817 28.4183 20 24 20Z" />
          <ellipse cx="14" cy="17" rx="4" ry="5.5" />
          <ellipse cx="20.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="27.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="34" cy="17" rx="4" ry="5.5" />
        </svg>
        <svg
          className="ambient-paw-dark-2 absolute bottom-10 right-16 w-48 h-48"
          fill="currentColor"
          viewBox="0 0 48 48"
        >
          <path d="M24 20C19.5817 20 16 23.5817 16 28C16 33.5 20.5 39 24 41C27.5 39 32 33.5 32 28C32 23.5817 28.4183 20 24 20Z" />
          <ellipse cx="14" cy="17" rx="4" ry="5.5" />
          <ellipse cx="20.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="27.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="34" cy="17" rx="4" ry="5.5" />
        </svg>
        <svg
          className="ambient-paw-dark-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56"
          fill="currentColor"
          viewBox="0 0 48 48"
        >
          <path d="M24 20C19.5817 20 16 23.5817 16 28C16 33.5 20.5 39 24 41C27.5 39 32 33.5 32 28C32 23.5817 28.4183 20 24 20Z" />
          <ellipse cx="14" cy="17" rx="4" ry="5.5" />
          <ellipse cx="20.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="27.5" cy="11.5" rx="3.8" ry="5.2" />
          <ellipse cx="34" cy="17" rx="4" ry="5.5" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 lg:px-8 flex flex-col items-center justify-center text-center">
        <h2
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-tight scroll-reveal"
          style={{ fontFamily: 'Outfit, sans-serif' }}
        >
          A home your pet actually deserves.
        </h2>
        <p
          className="mt-4 text-base lg:text-lg text-[#c9ead9]/80 max-w-xl mx-auto leading-relaxed scroll-reveal"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Join thousands of loving pet parents cultivating healthy, joyful, and connected companion lives across India.
        </p>

        <div className="mt-10 flex items-center justify-center scroll-reveal">
          <Link
            href="/join"
            className="btn-press inline-flex items-center justify-center gap-2.5 bg-[#E8843A] hover:bg-[#d9752c] text-white text-sm font-bold rounded-full px-9 py-4 shadow-md transition-all"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            <span>Join the Pack</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
