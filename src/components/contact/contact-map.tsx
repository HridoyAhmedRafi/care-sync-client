"use client"

import { AlertCircle, ExternalLink, Loader2, MapPin } from "lucide-react"
import { useEffect, useState } from "react"

const MAP_EMBED_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=90.3375%2C23.7519%2C90.4875%2C23.8687&layer=mapnik&marker=23.8103%2C90.4125"
const MAP_VIEW_URL =
  "https://www.openstreetmap.org/?mlat=23.8103&mlon=90.4125#map=12/23.8103/90.4125"

type MapState = "loading" | "loaded" | "error"

export function ContactMap() {
  const [mapState, setMapState] = useState<MapState>("loading")

  useEffect(() => {
    if (mapState !== "loading") return
    // The iframe can finish loading before hydration attaches onLoad.
    const timer = window.setTimeout(() => {
      setMapState((current) => (current === "loading" ? "loaded" : current))
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [mapState])

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-muted/25">
      <div className="relative h-72 w-full sm:h-80 lg:h-96">
        {mapState === "error" ? (
          <div
            role="alert"
            className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center"
          >
            <AlertCircle className="size-6 text-destructive" />
            <p className="text-sm font-semibold text-foreground">
              The interactive map preview could not be loaded.
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Check your network connection or open the map directly in
              OpenStreetMap using the link below.
            </p>
          </div>
        ) : (
          <>
            {mapState === "loading" ? (
              <div
                aria-live="polite"
                className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/95 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-soft"
              >
                <Loader2 className="size-3.5 animate-spin text-primary" />
                Loading interactive map...
              </div>
            ) : null}
            <iframe
              title="Interactive map showing CareSync's general service area in Dhaka, Bangladesh"
              src={MAP_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              onLoad={() => setMapState("loaded")}
              onError={() => setMapState("error")}
              className="h-full w-full border-0"
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-border/60 bg-card px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-1.5 leading-relaxed">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span>
            Dhaka, Bangladesh — general service-area reference, not a street
            address. Drag the map to pan and use the controls to zoom.
          </span>
        </p>
        <a
          href={MAP_VIEW_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary-strong transition-colors hover:text-primary"
        >
          Open larger map
          <ExternalLink className="size-3.5" />
        </a>
      </div>
    </div>
  )
}
