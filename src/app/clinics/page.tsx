import { CatalogDirectory } from "@/components/catalog/catalog-directory"
import { LoadingState } from "@/components/shared/loading-state"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Verified clinics",
  description:
    "Explore verified CareSync clinics, their specialties and associated doctors.",
}

export default function ClinicsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <LoadingState message="Loading clinic directory..." />
        </div>
      }
    >
      <CatalogDirectory kind="clinic" />
    </Suspense>
  )
}
