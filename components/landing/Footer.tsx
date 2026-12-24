import Link from 'next/link'
import { BrandLogo } from '@/components/BrandLogo'

const roadmapItems = [
  {
    title: 'Direct Messaging',
    description: 'Chat privately with nearby pet parents about playdates, tips, and more.',
    badge: 'In the works',
    badgeStyle: 'bg-[#E8843A]/15 text-[#E8843A] border-[#E8843A]/25',
    icon: 'chat',
  },
  {
    title: 'Pet Health Records',
    description: 'Vaccinations, allergies, and milestones — all in one paw-friendly place.',
    badge: 'In the works',
    badgeStyle: 'bg-[#E8843A]/15 text-[#E8843A] border-[#E8843A]/25',
    icon: 'medical_services',
  },
  {
    title: 'Vet Connect',
    description: 'Book consults and get verified answers from licensed local vets.',
    badge: 'Planned',
    badgeStyle: 'bg-[#F2ECE3] text-[#727974] border-[#EDE8E1]',
    icon: 'stethoscope',
  },
  {
    title: 'Pet Marketplace',
    description: 'Trusted local listings for food, toys, sitters, and secondhand gear.',
    badge: 'Planned',
    badgeStyle: 'bg-[#F2ECE3] text-[#727974] border-[#EDE8E1]',
    icon: 'storefront',
  },
  {
    title: 'Lost & Found',
    description: 'Neighborhood alerts to reunite lost pets with their families fast.',
    badge: 'Planned',
    badgeStyle: 'bg-[#F2ECE3] text-[#727974] border-[#EDE8E1]',
    icon: 'pets',
  },
  {
    title: 'Adoption Hub',
    description: 'Discover rescue partners and give a forever home to a waiting pet.',
    badge: 'Planned',
    badgeStyle: 'bg-[#F2ECE3] text-[#727974] border-[#EDE8E1]',
    icon: 'favorite',
  },
]

export function ComingSoonStrip() {
  return (
    <section
      id="whats-coming"
      className="w-full bg-[#FAF7F2] py-20 lg:py-24 border-t border-[#EDE8E1] relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
        <svg
          className="ambient-paw-1 absolute top-8 right-10 w-32 h-32 opacity-12 text-[#163328]"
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
          className="ambient-paw-3 absolute bottom-6 left-8 w-28 h-28 opacity-12 text-[#E8843A]"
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
        <div className="mb-12 flex flex-col items-center scroll-reveal">
          <span className="inline-block font-body text-[11px] uppercase tracking-widest text-[#E8843A] font-bold px-3 py-1 rounded-full bg-[#E8843A]/10 mb-3 border border-[#E8843A]/20">
            ROADMAP
          </span>
          <h3
            className="text-2xl sm:text-3xl lg:text-[36px] text-[#163328] font-bold text-center"
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            What&apos;s coming next
          </h3>
          <p
            className="text-sm text-[#727974] mt-2 w-full max-w-xl"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', textAlign: 'center' }}
          >
            Features we&apos;re building for the pack — tell us what you want first.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 scroll-reveal">
          {roadmapItems.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-3xl p-6 border border-[#EDE8E1] shadow-2xs hover:shadow-sm transition-shadow duration-150 flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-[#F2ECE3] flex items-center justify-center text-[#E8843A]">
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${item.badgeStyle}`}
                >
                  {item.badge}
                </span>
              </div>
              <h4
                className="text-base font-bold text-[#163328] mb-1.5"
                style={{ fontFamily: 'Outfit, sans-serif' }}
              >
                {item.title}
              </h4>
              <p
                className="text-sm text-[#727974] leading-relaxed"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center scroll-reveal">
          <a
            href="mailto:support@furlopets.in?subject=Feature%20request"
            className="group inline-flex items-center gap-2 text-[#E8843A] text-sm font-bold hover:gap-3 transition-all"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Tell us what to build first
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer style={{ background: '#FAF7F2' }} className="py-16 relative overflow-hidden border-t border-[#EDE8E1]">
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10 mb-12">
          <div>
            <div className="mb-3">
              <BrandLogo size={28} wordmarkColor="#1c2329" wordmarkClassName="text-[22px]" />
            </div>
            <p
              className="text-[14px] leading-relaxed text-[#554338]"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Where pets belong.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/about"
              className="text-[14px] text-[#554338] hover:text-[#E8843A] transition-colors"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              About
            </Link>
            <Link
              href="/privacy"
              className="text-[14px] text-[#554338] hover:text-[#E8843A] transition-colors"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-[14px] text-[#554338] hover:text-[#E8843A] transition-colors"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Terms of Service
            </Link>
            <a
              href="https://www.instagram.com/furlo.pets?igsh=MTZhNmU1dmlrczFzOQ=="
              target="_blank"
              rel="noopener noreferrer"
              className="text-[14px] text-[#554338] hover:text-[#E8843A] transition-colors"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Instagram
            </a>
            <a
              href="mailto:support@furlopets.in"
              className="text-[14px] text-[#554338] hover:text-[#E8843A] transition-colors"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Contact
            </a>
          </nav>
        </div>

        <div className="pt-8 border-t border-[#dbc1b3]/30">
          <p
            className="text-[12px] text-[#887366]"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            © 2026 Furlo. Where Pets Belong.
          </p>
        </div>
      </div>
    </footer>
  )
}
