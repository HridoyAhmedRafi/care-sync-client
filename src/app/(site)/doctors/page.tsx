import { CatalogDirectory } from "@/components/catalog/catalog-directory"
import { LoadingState } from "@/components/shared/loading-state"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Find a doctor",
  description:
    "Search verified CareSync doctors by department, location and consultation fee.",
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <LoadingState message="Loading doctor directory..." />
        </div>
      }
    >
      <CatalogDirectory kind="doctor" />
    </Suspense>
  )
}
