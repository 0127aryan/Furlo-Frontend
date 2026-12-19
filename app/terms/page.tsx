import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'
import { MobileInfoHeader } from '@/components/nav/MobileInfoHeader'
import { TermsDocument } from '@/components/legal/TermsDocument'

export const metadata = {
  title: 'Terms of Service | Furlo',
  description: 'Terms of Service and Community Guidelines for the Furlo pet network.',
}

export default function TermsOfServicePage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#fef9f3', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      <div className="hidden md:block">
        <Navbar />
      </div>
      <MobileInfoHeader title="Terms" />

      <main className="flex-1 py-12 md:py-20 px-4 md:px-6 max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="mb-12">
          <span
            className="text-[12px] font-bold uppercase tracking-widest block mb-2"
            style={{ color: '#974900' }}
          >
            Legal &amp; Compliance
          </span>
          <h1
            className="text-4xl md:text-5xl font-bold text-[#2D4A3E] leading-tight mb-4"
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            Terms of Service
          </h1>
          <div className="flex items-center gap-4 text-[14px] text-[#887366] flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">gavel</span>
              Effective Date: Nov 2026
            </span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#dbc1b3]" />
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#fef3c7] text-[#92400e]">
              Version 1.1
            </span>
          </div>
          <div className="h-px bg-[#dbc1b3]/40 mt-8" />
        </div>

        <TermsDocument />
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  )
}
