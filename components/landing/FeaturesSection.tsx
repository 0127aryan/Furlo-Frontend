'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'

type PlatformTab = 'yard' | 'packs' | 'qa' | 'pawprint'

const tabs: { id: PlatformTab; label: string }[] = [
  { id: 'yard', label: 'The Yard' },
  { id: 'packs', label: 'Packs' },
  { id: 'qa', label: 'QA Hub' },
  { id: 'pawprint', label: 'My Paw Print' },
]

const rockyPhoto =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC-drczo_KA2IF4nnXjb5pKq-YNwON9R7UDcMF8QelqP0Wmr2cWBFnfv3md7xz0a1Csrs05rjwu1SRKM2jy10aX5ZHbZRuD5vfDILAWoY44XlZg1PgsKzbPQNjedv6ido-T9icwGSclHylHb6kWSEptz4tKIcWMvNP1T_4huK-YR9PjqbnYtmiLnPoEB3-3E8gb5sbNgwnw10i98HubWEnED2EmOMpKnsldqT7u044vc1BLOY8uhKmhaw'

const simbaAvatar =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAb2a7v9VnuHF3ej526exgZy4BArCzHeAA-8knw5KRxL1-MgAvsMsMnL9bzUkCgt_Ahk5t0UAvBXfRyAc8EVW95fI_ad2wwlMVsg2SuJ82x6ycUP37sH8HHMmh1_Gm5AsTMZl9zS47hYKA7T2fQb0GtkBtoqUI1RXNX81YHxyWwQxMvdwD_rDYfjQRKyv3NI_XRYh8ciOPrlEtpQXi9U33UmflItRy_ymbruJor4gV7yePLeGsL_WUQ9g'

const tabContent: Record<
  PlatformTab,
  {
    badge: string
    title: string
    description: string
    cta: string
    href: string
  }
> = {
  yard: {
    badge: 'Neighborhood Pulse',
    title: 'Find your breed, find your people.',
    description:
      'The Yard is your localized neighborhood feed. Discuss vet recommendations, organize playdates, or just share a cute tail-wagging video with nearby dog and cat parents.',
    cta: 'Sniff The Yard',
    href: '/feed',
  },
  packs: {
    badge: 'Breed Circles',
    title: "Your breed's local crew, always active.",
    description:
      "Curated circles by breed, neighborhood, and energy levels. Connect directly with parents who understand your breed's quirks — from Juhu Beach playdates to Bandra groomer tips.",
    cta: 'Join a Pack',
    href: '/packs',
  },
  qa: {
    badge: 'Crowdsourced Wisdom',
    title: 'Real answers from real pet parents.',
    description:
      'Skip the generic search engines. Ask about food allergies, behavioral quirks, or emergency clinic recommendations and get fast replies from the community — often with verified vet input.',
    cta: 'Ask the Hub',
    href: '/qa',
  },
  pawprint: {
    badge: 'Pet Passport',
    title: 'Your pet gets their own identity.',
    description:
      'Every pet on Furlo holds a distinguished Paw Print passport. Record habits, health milestones, quirks, and play preferences so the pack always knows who they are.',
    cta: 'Create a Paw Print',
    href: '/join',
  },
}

function YardPreview() {
  return (
    <div className="space-y-3.5">
      <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EDE8E1] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#E8843A]/15 flex items-center justify-center text-[#E8843A] shrink-0">
            <span className="material-symbols-outlined text-[22px]">calendar_month</span>
          </div>
          <div className="min-w-0">
            <h4 className="text-sm text-[#163328] font-bold truncate">Cubbon Park Meetup</h4>
            <p className="text-xs text-[#727974] truncate">14 retrievers &amp; indies · 4 PM</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#c9ead9] text-[#163328] text-xs font-bold shrink-0">
          In 2 hrs
        </span>
      </div>

      <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EDE8E1]">
        <div className="flex items-center gap-3 mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rockyPhoto}
            alt="Rocky"
            className="w-10 h-10 rounded-full object-cover ring-1 ring-[#EDE8E1]"
          />
          <div>
            <h4 className="text-sm text-[#163328] font-bold">Rocky&apos;s Dad</h4>
            <p className="text-xs text-[#727974]">Indiranagar · 12m ago</p>
          </div>
        </div>
        <p className="text-sm text-[#163328] mb-3 leading-relaxed">
          Just taught Rocky to fetch high balls at the park. Who else is free this weekend? 🎾
        </p>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2ECE3] text-[#163328] text-xs font-semibold border border-[#EDE8E1]">
            <span>🍖</span> 86 Treats
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2ECE3] text-[#163328] text-xs font-semibold border border-[#EDE8E1]">
            <span className="material-symbols-outlined text-[14px]">chat_bubble</span> 12 Barks
          </span>
        </div>
      </div>
    </div>
  )
}

function PacksPreview() {
  return (
    <div className="space-y-3.5">
      <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EDE8E1]">
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-[#EDE8E1]">
          <div>
            <h4 className="text-sm text-[#163328] font-bold">#RetrieverPack Mumbai</h4>
            <p className="text-xs text-[#727974]">42 members · Very active</p>
          </div>
          <div className="flex items-center -space-x-2">
            <div className="w-7 h-7 rounded-full bg-[#c9ead9] border-2 border-[#FAF7F2]" />
            <div className="w-7 h-7 rounded-full bg-[#E8843A]/40 border-2 border-[#FAF7F2]" />
            <span className="w-7 h-7 rounded-full bg-[#163328] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#FAF7F2]">
              +42
            </span>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="bg-[#F2ECE3]/80 p-3 rounded-xl border border-[#EDE8E1]">
            <p className="text-xs font-bold text-[#163328]">
              &quot;Join the playdate at Juhu Beach this Sunday?&quot;
            </p>
            <p className="text-[11px] text-[#727974] mt-1">Maya &amp; Cooper · 20m ago</p>
          </div>
          <div className="bg-[#F2ECE3]/80 p-3 rounded-xl border border-[#EDE8E1]">
            <p className="text-xs font-bold text-[#163328]">
              &quot;Anyone know a good groomer in Bandra?&quot;
            </p>
            <p className="text-[11px] text-[#727974] mt-1">7 replies from pack guardians</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function QaPreview() {
  return (
    <div className="space-y-3.5">
      <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EDE8E1]">
        <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-[#E8843A] mb-2">
          Question
        </span>
        <p className="text-sm font-bold text-[#163328] leading-snug mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
          &quot;Best hypoallergenic food for a Labrador with skin itching?&quot;
        </p>
        <p className="text-xs text-[#727974]">Bengaluru Lab Pack · 18 replies</p>
      </div>
      <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#EDE8E1]">
        <div className="flex items-center gap-1.5 text-[#15803D] text-xs font-bold mb-2">
          <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          Dr. Priya (Vet)
        </div>
        <p className="text-xs text-[#727974] leading-relaxed mb-3">
          Transition to salmon single-protein kibble or steamed pumpkin &amp; fish, avoiding chicken meal.
        </p>
        <div className="pt-2 border-t border-[#EDE8E1] flex items-center justify-between text-[11px]">
          <span className="text-[#E8843A] font-bold">🐾 Helpful · 48</span>
          <span className="text-[#727974]">Answered in 12 min</span>
        </div>
      </div>
    </div>
  )
}

function PawPrintPreview() {
  return (
    <div className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#EDE8E1]">
      <div className="flex items-center gap-3.5 mb-4">
        <div className="relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={simbaAvatar}
            alt="Simba the Siberian Husky"
            className="w-16 h-16 rounded-xl object-cover ring-2 ring-[#E8843A]/40"
          />
          <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#E8843A] text-white flex items-center justify-center">
            <span className="material-symbols-outlined text-[13px]">pets</span>
          </div>
        </div>
        <div>
          <h4 className="text-base text-[#163328] font-bold" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Simba the Brave
          </h4>
          <p className="text-xs italic text-[#727974]">&quot;I love snow and squeaky chickens.&quot;</p>
          <span className="inline-block mt-1 text-[11px] font-mono text-[#E8843A] font-bold">
            ID: #FL-9042
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#EDE8E1] text-xs">
        <div className="bg-[#F2ECE3] p-2.5 rounded-lg border border-[#EDE8E1]">
          <span className="text-[10px] uppercase font-bold text-[#727974] block tracking-wider mb-0.5">
            Breed
          </span>
          <span className="font-bold text-[#163328]">Siberian Husky</span>
        </div>
        <div className="bg-[#F2ECE3] p-2.5 rounded-lg border border-[#EDE8E1]">
          <span className="text-[10px] uppercase font-bold text-[#727974] block tracking-wider mb-0.5">
            Favorite Toy
          </span>
          <span className="font-bold text-[#163328]">Rubber Bone</span>
        </div>
      </div>
    </div>
  )
}

const previews: Record<PlatformTab, () => ReactNode> = {
  yard: YardPreview,
  packs: PacksPreview,
  qa: QaPreview,
  pawprint: PawPrintPreview,
}

export function FeaturesSection() {
  const [activeTab, setActiveTab] = useState<PlatformTab>('yard')
  const content = tabContent[activeTab]
  const Preview = previews[activeTab]

  return (
    <section
      id="core-platform"
      className="w-full bg-[#F5EFE6]/60 py-20 lg:py-28 border-t border-[#EDE8E1] relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
        <svg
          className="ambient-paw-1 absolute top-12 left-6 w-32 h-32 opacity-12 text-[#163328]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          viewBox="0 0 48 48"
        >
          <path d="M24 22C20 22 17 25 17 29C17 34 21 39 24 41C27 39 31 34 31 29C31 25 28 22 24 22Z" />
          <ellipse cx="15" cy="18" rx="3.5" ry="5" transform="rotate(-15 15 18)" />
          <ellipse cx="21" cy="13" rx="3.2" ry="4.5" />
          <ellipse cx="27" cy="13" rx="3.2" ry="4.5" />
          <ellipse cx="33" cy="18" rx="3.5" ry="5" transform="rotate(15 33 18)" />
        </svg>
        <svg
          className="ambient-paw-3 absolute bottom-16 right-10 w-36 h-36 opacity-12 text-[#E8843A]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          viewBox="0 0 48 48"
        >
          <path d="M24 22C20 22 17 25 17 29C17 34 21 39 24 41C27 39 31 34 31 29C31 25 28 22 24 22Z" />
          <ellipse cx="15" cy="18" rx="3.5" ry="5" />
          <ellipse cx="21" cy="13" rx="3.2" ry="4.5" />
          <ellipse cx="27" cy="13" rx="3.2" ry="4.5" />
          <ellipse cx="33" cy="18" rx="3.5" ry="5" />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 scroll-reveal">
          <span className="inline-block font-body text-xs uppercase tracking-widest text-[#E8843A] font-bold px-3.5 py-1 rounded-full bg-[#E8843A]/10 mb-3 border border-[#E8843A]/20">
            CORE PLATFORM
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#163328] leading-tight"
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            Built around your pet,{' '}
            <span className="text-[#E8843A]">not the other way around.</span>
          </h2>
        </div>

        {/* Segmented tab control */}
        <div className="flex justify-center mb-10 scroll-reveal">
          <div
            className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-full bg-[#FAF7F2] border border-[#EDE8E1] shadow-2xs"
            role="tablist"
            aria-label="Core platform features"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-press px-5 sm:px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#E8843A] text-white shadow-sm'
                      : 'text-[#727974] hover:text-[#163328] hover:bg-[#F2ECE3]'
                  }`}
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab content panel */}
        <div
          key={activeTab}
          className="platform-panel scroll-reveal in-view bg-[#FAF7F2] rounded-[28px] border border-[#EDE8E1] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-2"
        >
          <div className="bg-[#163328] p-6 sm:p-8 lg:p-10 flex flex-col justify-center relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-[#15803D]/20 blur-3xl" />
            <div className="relative z-10">
              <Preview />
            </div>
          </div>

          <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-[#c9ead9] text-[#163328] text-xs font-bold mb-5">
              {content.badge}
            </span>
            <h3
              className="text-2xl sm:text-3xl text-[#163328] font-bold mb-3 leading-tight"
              style={{ fontFamily: 'Outfit, sans-serif' }}
            >
              {content.title}
            </h3>
            <p
              className="text-sm sm:text-base text-[#727974] leading-relaxed mb-8 max-w-md"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {content.description}
            </p>
            <Link
              href={content.href}
              className="group inline-flex items-center gap-2 text-[#E8843A] text-sm font-bold hover:gap-3 transition-all"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {content.cta}
              <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
