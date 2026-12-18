"use client"

import { cn } from "cn"
import { Star } from "lucide-react"

interface StarRatingDisplayProps {
  value: number
  count?: number
  size?: "sm" | "md" | "lg"
  showValue?: boolean
  className?: string
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "size-3.5",
  md: "size-4.5",
  lg: "size-5",
}

export function StarRatingDisplay({
  value,
  count,
  size = "sm",
  showValue = true,
  className,
}: StarRatingDisplayProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0
  const starClass = SIZE_CLASSES[size]

  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Rated ${safeValue.toFixed(1)} out of 5${typeof count === "number" ? ` from ${count} review${count === 1 ? "" : "s"}` : ""}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.max(0, Math.min(1, safeValue - (star - 1)))
          return (
            <span key={star} className="relative inline-flex">
              <Star
                className={cn(starClass, "text-muted-foreground/35")}
                strokeWidth={1.75}
              />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star
                  className={cn(
                    starClass,
                    "fill-amber-400 text-amber-400 drop-shadow-[0_1px_1px_rgba(245,158,11,0.25)]"
                  )}
                  strokeWidth={1.75}
                />
              </span>
            </span>
          )
        })}
      </span>
      {showValue ? (
        <span className="text-xs font-bold text-foreground">
          {safeValue.toFixed(1)}
          {typeof count === "number" ? (
            <span className="ml-1 font-medium text-muted-foreground">
              ({count})
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}

interface StarRatingInputProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
  className?: string
}

export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  className,
}: StarRatingInputProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Rating out of 5 stars"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-xl transition-all outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
              active
                ? "bg-amber-400/15 text-amber-500"
                : "text-muted-foreground/45 hover:bg-muted hover:text-amber-500"
            )}
          >
            <Star
              className={cn("size-6", active && "fill-amber-400 text-amber-400")}
              strokeWidth={1.75}
            />
          </button>
        )
      })}
    </div>
  )
}
