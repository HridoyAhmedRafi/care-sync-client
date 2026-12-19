"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { Pagination } from "@/components/shared/pagination"
import { PaymentStatusBadge } from "@/components/shared/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { fetchAdminTransaction, fetchAdminTransactions } from "@/lib/payments"
import type { PaginationMeta } from "@/types/catalog"
import type { PaymentStatusFilter, Transaction } from "@/types/payments"
import { cn } from "cn"
import {
  CreditCard,
  Eye,
  Inbox,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react"
import { useEffect, useState } from "react"

const PAGE_SIZE = 10

const STATUS_FILTERS: Array<{ value: PaymentStatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "expired", label: "Expired" },
]

function AdminTransactionsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-3xl border border-border/70 bg-card p-5"
      role="status"
      aria-label="Loading transactions"
    >
      <Skeleton className="h-5 w-52" />
      <div className="overflow-x-auto">
        <div className="min-w-[1040px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[1.1fr_1fr_1.2fr_1fr_0.8fr_0.8fr_0.5fr] items-center gap-3"
            >
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-8 w-16 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
      <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 text-sm font-semibold break-words text-foreground",
          mono && "font-mono text-xs"
        )}
      >
        {value}
      </p>
    </div>
  )
}

export function AdminTransactions() {
  const [status, setStatus] = useState<PaymentStatusFilter>("all")
  const [search, setSearch] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [debouncedQ, setDebouncedQ] = useState("")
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search.trim()
      setDebouncedQ((current) => (current === next ? current : next))
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search])

  const requestKey = `${status}|${from}|${to}|${debouncedQ}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchAdminTransactions({
      status,
      q: debouncedQ || undefined,
      from: from || undefined,
      to: to || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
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
            : "Unable to load platform transactions."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [status, from, to, debouncedQ, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const hasActiveFilters =
    status !== "all" ||
    Boolean(from) ||
    Boolean(to) ||
    Boolean(search) ||
    Boolean(debouncedQ)

  const clearFilters = () => {
    setStatus("all")
    setSearch("")
    setFrom("")
    setTo("")
    setDebouncedQ("")
    setPage(1)
  }

  const [detailId, setDetailId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Transaction | null>(null)
  const [detailLoadedKey, setDetailLoadedKey] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const detailLoading = Boolean(detailId) && detailLoadedKey !== detailId

  useEffect(() => {
    if (!detailId) return
    let active = true
    fetchAdminTransaction(detailId)
      .then((data) => {
        if (!active) return
        setDetail(data)
        setDetailError(null)
        setDetailLoadedKey(detailId)
      })
      .catch((err) => {
        if (!active) return
        setDetail(null)
        setDetailError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load transaction."
        )
        setDetailLoadedKey(detailId)
      })
    return () => {
      active = false
    }
  }, [detailId])

  const openDetail = (id: string) => {
    setDetail(null)
    setDetailError(null)
    setDetailId(id)
  }

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <CreditCard className="size-4.5 text-primary" />
                Transaction audit
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Inspect every Stripe payment attempt across the platform. Search by
                transaction or appointment reference, filter by status or date range,
                and review Stripe references. Records are read-only and always reflect
                verified Stripe state.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <div className="space-y-1.5">
              <Label htmlFor="admin-txn-search">Search</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="admin-txn-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Transaction, appointment, session or intent ID"
                  className="pl-10.5"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-txn-status">Status</Label>
              <Select
                id="admin-txn-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as PaymentStatusFilter)
                  setPage(1)
                }}
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-txn-from">From</Label>
              <Input
                id="admin-txn-from"
                type="date"
                value={from}
                onChange={(event) => {
                  setFrom(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-txn-to">To</Label>
              <Input
                id="admin-txn-to"
                type="date"
                value={to}
                onChange={(event) => {
                  setTo(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading transactions..."
              : `${pagination.total} transaction${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <AdminTransactionsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load transactions"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No transactions match these filters"
          description="Adjust the status, date range or search query to inspect other payment attempts."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[1040px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Appointment</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <p className="font-mono text-xs font-bold tracking-wide text-primary-strong">
                          {transaction.code}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-mono text-xs font-semibold text-foreground">
                          {transaction.appointmentCode}
                        </p>
                      </TableCell>
                      <TableCell>
                        {transaction.patient ? (
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-foreground">
                              {transaction.patient.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {transaction.patient.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Unavailable
                          </span>
                        )}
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
                      <TableCell>
                        <PaymentStatusBadge status={transaction.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDateTime(transaction.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDetail(transaction.id)}
                        >
                          <Eye />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => {
              setPage(nextPage)
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            disabled={loading}
          />
        </>
      )}

      <Dialog
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null)
            setDetail(null)
            setDetailError(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {detailLoading ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Spinner className="size-6" />
              <p className="text-sm text-muted-foreground">
                Loading transaction details...
              </p>
            </div>
          ) : detailError ? (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Unable to load transaction</DialogTitle>
                <DialogDescription>{detailError}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailId(null)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : detail ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <PaymentStatusBadge status={detail.status} />
                  <Badge variant="outline" className="font-mono font-semibold">
                    {detail.code}
                  </Badge>
                </div>
                <DialogTitle className="text-xl">
                  Transaction audit details
                </DialogTitle>
                <DialogDescription>
                  Created {formatDateTime(detail.createdAt)} ·{" "}
                  {formatPaymentAmount(detail.amount, detail.currency)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  <Lock className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  Transaction records are read-only and synchronized from verified
                  Stripe events. Administrators cannot manually mark a payment as
                  successful.
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow
                    label="Transaction ID"
                    value={detail.id}
                    mono
                  />
                  <DetailRow
                    label="Appointment"
                    value={`${detail.appointmentCode} · ${detail.appointmentId}`}
                    mono
                  />
                  <DetailRow
                    label="Patient"
                    value={
                      detail.patient
                        ? `${detail.patient.name} (${detail.patient.email}) · ${detail.patientId}`
                        : detail.patientId
                    }
                  />
                  <DetailRow
                    label="Provider"
                    value={`${detail.providerName} · ${detail.providerId}`}
                  />
                  <DetailRow
                    label="Amount"
                    value={`${formatPaymentAmount(detail.amount, detail.currency)} (${detail.amountCents} ${detail.currency.toUpperCase()} cents)`}
                  />
                  <DetailRow
                    label="Payment deadline"
                    value={formatDateTime(detail.paymentDeadline)}
                  />
                  <DetailRow
                    label="Created at"
                    value={formatDateTime(detail.createdAt)}
                  />
                  <DetailRow
                    label="Paid at"
                    value={
                      detail.paidAt ? formatDateTime(detail.paidAt) : "Not paid"
                    }
                  />
                  <DetailRow
                    label="Failed at"
                    value={
                      detail.failedAt
                        ? formatDateTime(detail.failedAt)
                        : "Not failed"
                    }
                  />
                  <DetailRow
                    label="Expired at"
                    value={
                      detail.expiredAt
                        ? formatDateTime(detail.expiredAt)
                        : "Not expired"
                    }
                  />
                  <DetailRow
                    label="Stripe Checkout Session"
                    value={detail.stripeCheckoutSessionId ?? "—"}
                    mono
                  />
                  <DetailRow
                    label="Stripe Payment Intent"
                    value={detail.stripePaymentIntentId ?? "—"}
                    mono
                  />
                  <DetailRow
                    label="Latest Stripe event"
                    value={detail.stripeEventId ?? "—"}
                    mono
                  />
                  <DetailRow
                    label="Failure reason"
                    value={detail.failureReason ?? "—"}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailId(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
