import { LoadingState } from "@/components/shared/loading-state"
import { AdminConsole } from "@/components/admin/admin-console"
import { Suspense } from "react"

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <LoadingState message="Loading admin console..." />
        </div>
      }
    >
      <AdminConsole />
    </Suspense>
  )
}
