'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { BrandLogo } from '@/components/BrandLogo'

const navLinks = [
  { href: '#core-platform', label: 'Explore' },
  { href: '#whats-coming', label: "What's Coming" },
  { href: '#core-platform', label: 'Sniff Around' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EDE8E1] shadow-2xs'
          : 'bg-[#FAF7F2]/80 backdrop-blur-md border-b border-[#EDE8E1]/60'
      }`}
    >
      <div className="h-20 max-w-[1240px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4">
        <BrandLogo size={32} wordmarkClassName="text-[24px]" priority />

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-semibold text-[#727974] hover:text-[#163328] transition-colors duration-150"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3.5">
          <Link
            href="/join?mode=signin"
            className="hidden sm:inline-block text-xs font-semibold text-[#727974] hover:text-[#163328] transition-colors duration-150 px-3 py-2"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Sign In
          </Link>
          <Link
            href="/join"
            className="btn-press inline-flex items-center justify-center bg-[#E8843A] hover:bg-[#d9752c] text-white text-xs font-bold rounded-full px-5 py-2.5 shadow-2xs transition-all"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Join the Pack
          </Link>
        </div>
      </div>
    </header>
  )
}
