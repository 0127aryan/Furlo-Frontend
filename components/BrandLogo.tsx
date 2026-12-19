import Image from 'next/image'
import Link from 'next/link'

type BrandLogoProps = {
  /** Pixel size of the mark */
  size?: number
  /** Show the “furlo” wordmark beside the mark */
  showWordmark?: boolean
  href?: string | null
  className?: string
  wordmarkClassName?: string
  /** Wordmark color override */
  wordmarkColor?: string
  priority?: boolean
}

/**
 * Official Furlo paw-print mark (+ optional wordmark).
 */
export function BrandLogo({
  size = 32,
  showWordmark = true,
  href = '/',
  className = '',
  wordmarkClassName = '',
  wordmarkColor = '#163328',
  priority = false,
}: BrandLogoProps) {
  const mark = (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <Image
        src="/logo.png"
        alt="Furlo"
        width={size}
        height={size}
        priority={priority}
        className="rounded-full object-contain"
        style={{ width: size, height: size }}
      />
      {showWordmark ? (
        <span
          className={`font-bold tracking-tight lowercase ${wordmarkClassName}`}
          style={{
            fontFamily: 'Outfit, sans-serif',
            color: wordmarkColor,
            fontSize: Math.max(18, Math.round(size * 0.72)),
            lineHeight: 1,
          }}
        >
          furlo
        </span>
      ) : null}
    </span>
  )

  if (!href) return mark

  return (
    <Link href={href} className="inline-flex items-center shrink-0 group">
      {mark}
    </Link>
  )
}
