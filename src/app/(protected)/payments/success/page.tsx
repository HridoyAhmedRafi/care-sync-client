import { LoadingState } from "@/components/shared/loading-state"
import { PaymentResult } from "@/components/payments/payment-result"
import { Suspense } from "react"

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <LoadingState message="Verifying your payment status..." />
        </div>
      }
    >
      <PaymentResult mode="success" />
    </Suspense>
  )
}
