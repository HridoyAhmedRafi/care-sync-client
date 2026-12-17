"use client"

import { Button } from "@/components/ui/button"
import type { PaginationMeta } from "@/types/catalog"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  disabled?: boolean
  className?: string
}

function getPageNumbers(current: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1])
  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b)

  const result: Array<number | "ellipsis"> = []
  for (const page of sorted) {
    const previous = result[result.length - 1]
    if (typeof previous === "number" && page - previous > 1) {
      result.push("ellipsis")
    }
    result.push(page)
  }
  return result
}

export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
  className,
}: PaginationProps) {
  const { total, page, pageSize, totalPages } = pagination
  if (total === 0 || totalPages <= 1) return null

  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  const pages = getPageNumbers(page, totalPages)

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-4 py-3 sm:flex-row ${className ?? ""}`}
    >
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{start}</span>–
        <span className="font-semibold text-foreground">{end}</span> of{" "}
        <span className="font-semibold text-foreground">{total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>

        {pages.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-xs font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              variant={item === page ? "default" : "outline"}
              size="icon-sm"
              onClick={() => onPageChange(item)}
              disabled={disabled}
              aria-current={item === page ? "page" : undefined}
              aria-label={`Page ${item}`}
            >
              {item}
            </Button>
          )
        )}

        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </div>
    </nav>
  )
}
