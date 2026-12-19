import { cn } from "cn"
import Link from "next/link"

interface LogoProps {
  className?: string
  variant?: "dark" | "light"
  showWordmark?: boolean
  size?: "sm" | "md" | "lg"
  href?: string | null
}

const markSizes = {
  sm: "size-8 rounded-[0.6rem]",
  md: "size-9 rounded-xl",
  lg: "size-11 rounded-2xl",
} as const

const wordmarkSizes = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
} as const

export function LogoMark({
  className,
  size = "md",
}: {
  className?: string
  size?: "sm" | "md" | "lg"
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-teal via-primary to-primary-strong text-white shadow-glow dark:text-brand-deep",
        markSizes[size],
        className
      )}
    >
      <span className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="relative size-[68%]"
        aria-hidden="true"
      >
        <path
          d="M4.5 17h5.2l2.3-5.4 3.6 10 2.6-6 1.8 1.4h7.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24.8" cy="9.2" r="1.8" fill="currentColor" opacity="0.9" />
      </svg>
    </span>
  )
}

export function Logo({
  className,
  variant = "dark",
  showWordmark = true,
  size = "md",
  href = "/",
}: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark ? (
        <span
          className={cn(
            "font-heading font-extrabold tracking-tight",
            wordmarkSizes[size],
            variant === "light" ? "text-white" : "text-foreground"
          )}
        >
          Care<span className={variant === "light" ? "text-brand-mint" : "text-primary"}>Sync</span>
        </span>
      ) : null}
    </span>
  )

  if (href === null) return content

  return (
    <Link
      href={href}
      className="inline-flex rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
      aria-label="CareSync home"
    >
      {content}
    </Link>
  )
}
