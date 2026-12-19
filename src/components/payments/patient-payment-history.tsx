"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PaymentStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ApiClientError } from "@/lib/api"
import { formatDateTime, formatPaymentAmount } from "@/lib/format"
import {
  downloadPaymentReceipt,
  fetchMyTransactions,
} from "@/lib/payments"
import type { PaginationMeta } from "@/types/catalog"
import type {
  PaymentStatusFilter,
  Transaction,
} from "@/types/payments"
import { cn } from "cn"
import {
  CalendarDays,
  Download,
  ReceiptText,
  RefreshCw,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 6

const PAYMENT_FILTERS: Array<{ value: PaymentStatusFilter; label: string }> = [
  { value: "all", label: "All payment statuses" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "expired", label: "Expired" },
]

export function PatientPaymentHistory() {
  const [status, setStatus] = useState<PaymentStatusFilter>("all")
  const [page, setPage] = useState(1)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const requestKey = `${status}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchMyTransactions({ status, page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (!active) return
        setTransactions(data.transactions)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setTransactions([])
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your payment history."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [status, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const handleDownloadReceipt = async (transaction: Transaction) => {
    setDownloadingId(transaction.id)
    try {
      await downloadPaymentReceipt(transaction.id, transaction.code)
      toast.success("Receipt downloaded", {
        description: `${transaction.code} receipt was saved to your device.`,
      })
    } catch (err) {
      toast.error("Unable to download receipt", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please try again in a moment.",
      })
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payments"
        title="Payment history"
        description="Review every payment attempt for your appointments. Receipts are available once Stripe has verified a payment as successful."
        icon={ReceiptText}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/appointments" />}
            >
              <CalendarDays />
              My appointments
            </Button>
          </>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-end">
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="patient-payment-history-status"
                  className="sr-only"
                >
                  Payment status
                </label>
                <Select
                  id="patient-payment-history-status"
                  value={status}
                  aria-label="Filter payment history by status"
                  onChange={(event) => {
                    setStatus(event.target.value as PaymentStatusFilter)
                    setPage(1)
                  }}
                >
                  {PAYMENT_FILTERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading payment history"
            >
              {[1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to load payment history"
              message={error}
              onRetry={() => {
                setError(null)
                refresh()
              }}
            />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="No payment records yet"
              description="Payment attempts and receipts for your appointments will appear here."
            />
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction</TableHead>
                      <TableHead>Appointment</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Receipt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-bold tracking-wide text-primary-strong">
                            {transaction.code}
                          </p>
                          {transaction.failureReason ? (
                            <p className="mt-0.5 text-[11px] text-destructive">
                              {transaction.failureReason}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold text-foreground">
                            {transaction.appointmentCode}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {transaction.providerName}
                        </TableCell>
                        <TableCell className="text-sm font-semibold text-foreground">
                          {formatPaymentAmount(
                            transaction.amount,
                            transaction.currency
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(
                            transaction.paidAt ?? transaction.createdAt
                          )}
                        </TableCell>
                        <TableCell>
                          <PaymentStatusBadge status={transaction.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {transaction.status === "paid" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void handleDownloadReceipt(transaction)
                              }
                              disabled={downloadingId === transaction.id}
                            >
                              {downloadingId === transaction.id ? (
                                <RefreshCw className="animate-spin" />
                              ) : (
                                <Download />
                              )}
                              Receipt
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) => {
                  setPage(nextPage)
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
                disabled={loading}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
