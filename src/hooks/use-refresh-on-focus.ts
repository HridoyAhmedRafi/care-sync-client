"use client"

import { useEffect } from "react"

const DEFAULT_MIN_INTERVAL_MS = 1000

/**
 * Refetches data when the browser tab becomes visible or focused again, or
 * when the page is restored from the back/forward cache. The short throttle
 * collapses the paired visibilitychange + focus events into one request.
 */
export function useRefreshOnFocus(
  onRefresh: () => void,
  minIntervalMs: number = DEFAULT_MIN_INTERVAL_MS
) {
  useEffect(() => {
    let lastTriggeredAt = Date.now()

    const trigger = () => {
      if (document.visibilityState !== "visible") return
      const now = Date.now()
      if (now - lastTriggeredAt < minIntervalMs) return
      lastTriggeredAt = now
      onRefresh()
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") trigger()
    }
    const handleFocus = () => trigger()
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) trigger()
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("focus", handleFocus)
    window.addEventListener("pageshow", handlePageShow)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("focus", handleFocus)
      window.removeEventListener("pageshow", handlePageShow)
    }
  }, [onRefresh, minIntervalMs])
}
