"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { ApprovalStatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ApiClientError, apiFetch } from "@/lib/api"
import type { ApprovalStatus, UserProfile } from "@/types/auth"
import { cn } from "cn"
import {
  CheckCircle2,
  Clock3,
  Inbox,
  RefreshCw,
  UserCheck,
  UserX,
  UsersRound,
  XCircle,
} from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

type FilterStatus = ApprovalStatus | "all"

const FILTERS: FilterStatus[] = ["pending", "approved", "rejected", "all"]

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

interface PendingAction {
  operator: UserProfile
  decision: "approve" | "reject"
}

export function OperatorApprovals() {
  const [status, setStatus] = useState<FilterStatus>("pending")
  const [operators, setOperators] = useState<UserProfile[]>([])
  const [loadedKey, setLoadedKey] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [confirmAction, setConfirmAction] = useState<PendingAction | null>(null)
  const [busy, setBusy] = useState(false)

  const loading = loadedKey !== reloadKey

  useEffect(() => {
    let active = true
    apiFetch<{ operators: UserProfile[] }>("/admin/operators?status=all")
      .then((data) => {
        if (!active) return
        setOperators(data.operators)
        setError(null)
        setErrorStatus(null)
        setLoadedKey(reloadKey)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiClientError) {
          setError(err.message)
          setErrorStatus(err.status)
        } else {
          setError("Unable to load operator applications.")
          setErrorStatus(null)
        }
        setLoadedKey(reloadKey)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const counts = {
    pending: operators.filter((operator) => operator.approvalStatus === "pending").length,
    approved: operators.filter((operator) => operator.approvalStatus === "approved").length,
    rejected: operators.filter((operator) => operator.approvalStatus === "rejected").length,
    all: operators.length,
  }

  const filtered =
    status === "all"
      ? operators
      : operators.filter((operator) => operator.approvalStatus === status)

  const handleRetry = () => {
    setError(null)
    setErrorStatus(null)
    setReloadKey((value) => value + 1)
  }

  const handleConfirm = async () => {
    if (!confirmAction) return
    const { operator, decision } = confirmAction
    setBusy(true)
    try {
      await apiFetch(`/admin/operators/${operator.id}/${decision}`, { method: "PATCH" })
      toast.success(
        decision === "approve" ? "Operator account approved" : "Operator account rejected",
        {
          description:
            decision === "approve"
              ? `${operator.name} now has operator dashboard access. Any provider profile was synced.`
              : `${operator.name} will remain blocked from operator features. Any provider profile was marked rejected.`,
        }
      )
      setConfirmAction(null)
      setReloadKey((value) => value + 1)
    } catch (err) {
      toast.error("Could not update operator account", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please check your connection and try again.",
      })
    } finally {
      setBusy(false)
    }
  }

  const summary: Array<{
    key: FilterStatus
    label: string
    hint: string
    count: number
    icon: typeof Clock3
    tone: "warning" | "success" | "destructive" | "primary"
  }> = [
    {
      key: "pending",
      label: "Pending review",
      hint: "Awaiting admin decision",
      count: counts.pending,
      icon: Clock3,
      tone: "warning",
    },
    {
      key: "approved",
      label: "Approved",
      hint: "Verified providers",
      count: counts.approved,
      icon: CheckCircle2,
      tone: "success",
    },
    {
      key: "rejected",
      label: "Rejected",
      hint: "Access restricted",
      count: counts.rejected,
      icon: XCircle,
      tone: "destructive",
    },
    {
      key: "all",
      label: "All applications",
      hint: "Every operator account",
      count: counts.all,
      icon: UsersRound,
      tone: "primary",
    },
  ]

  const actionButtons = (operator: UserProfile, fullWidth = false) => (
    <>
      <Button
        size="sm"
        className={cn(fullWidth && "w-full")}
        disabled={operator.approvalStatus === "approved"}
        onClick={() => setConfirmAction({ operator, decision: "approve" })}
      >
        <UserCheck />
        Approve
      </Button>
      <Button
        size="sm"
        variant="destructive"
        className={cn(fullWidth && "w-full")}
        disabled={operator.approvalStatus === "rejected"}
        onClick={() => setConfirmAction({ operator, decision: "reject" })}
      >
        <UserX />
        Reject
      </Button>
    </>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Account-level review for Doctor / Clinic sign-ups. Approving or rejecting an
          account also syncs any provider profile it owns.
        </p>
        <Button variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
          <RefreshCw className={cn(loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState
          title={
            errorStatus === 403 ? "Administrator access required" : "Unable to load applications"
          }
          message={error}
          onRetry={handleRetry}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summary.map((item) => {
              const Icon = item.icon
              const active = status === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatus(item.key)}
                  aria-pressed={active}
                  className={cn(
                    "group rounded-2xl border bg-card p-4 text-left transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                    active
                      ? "border-primary/45 shadow-soft ring-2 ring-primary/25"
                      : "border-border/70 hover:border-primary/30 hover:shadow-soft"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-xl transition-colors",
                        item.tone === "warning" && "bg-warning/15 text-warning",
                        item.tone === "success" && "bg-success/12 text-success",
                        item.tone === "destructive" && "bg-destructive/10 text-destructive",
                        item.tone === "primary" && "bg-primary-soft text-primary-strong"
                      )}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    {loading ? (
                      <Skeleton className="h-8 w-10" />
                    ) : (
                      <span className="text-2xl font-extrabold tracking-tight text-foreground">
                        {item.count}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-bold text-foreground">{item.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p>
                </button>
              )
            })}
          </div>

          <Card className="overflow-hidden rounded-3xl">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  {status === "all"
                    ? "All operator applications"
                    : status === "pending"
                      ? "Pending applications"
                      : status === "approved"
                        ? "Approved providers"
                        : "Rejected applications"}
                </CardTitle>
                <CardDescription>
                  {loading
                    ? "Loading applications..."
                    : `Showing ${filtered.length} of ${operators.length} application${operators.length === 1 ? "" : "s"}.`}
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-border/60 bg-muted/40 p-1">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatus(filter)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                      status === filter
                        ? "bg-card text-primary-strong shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {filter}
                    <span className="ml-1.5 text-[10px] font-bold text-muted-foreground">
                      {counts[filter]}
                    </span>
                  </button>
                ))}
              </div>
            </CardHeader>

            {loading ? (
              <div className="space-y-3 border-t border-border/60 p-5">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="flex items-center gap-4">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-56 max-w-full" />
                    </div>
                    <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
                    <Skeleton className="hidden h-8 w-36 rounded-lg md:block" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="border-t border-border/60 p-5">
                <EmptyState
                  icon={Inbox}
                  title={
                    status === "all"
                      ? "No operator applications yet"
                      : `No ${status} applications`
                  }
                  description={
                    status === "pending"
                      ? "You're all caught up — new Doctor / Clinic applications will appear here."
                      : "Try another filter to see applications in a different state."
                  }
                  action={
                    status !== "all" ? (
                      <Button variant="outline" size="sm" onClick={() => setStatus("all")}>
                        View all applications
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <>
                <div className="hidden border-t border-border/60 md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Applicant</TableHead>
                        <TableHead>Applied</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((operator) => (
                        <TableRow key={operator.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="size-9">
                                {operator.image ? (
                                  <AvatarImage src={operator.image} alt={operator.name} />
                                ) : null}
                                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
                                  {getInitials(operator.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-foreground">
                                  {operator.name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {operator.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(operator.createdAt)}
                          </TableCell>
                          <TableCell>
                            <ApprovalStatusBadge status={operator.approvalStatus} />
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              {actionButtons(operator)}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="grid gap-3 border-t border-border/60 p-4 md:hidden">
                  {filtered.map((operator) => (
                    <div
                      key={operator.id}
                      className="rounded-2xl border border-border/70 bg-card p-4 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="size-10">
                          {operator.image ? (
                            <AvatarImage src={operator.image} alt={operator.name} />
                          ) : null}
                          <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-xs font-bold text-white dark:text-brand-deep">
                            {getInitials(operator.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-foreground">
                            {operator.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {operator.email}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <ApprovalStatusBadge status={operator.approvalStatus} />
                            <span className="text-[11px] text-muted-foreground">
                              Applied {formatDate(operator.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        {actionButtons(operator, true)}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirmAction(null)
        }}
        title={
          confirmAction?.decision === "approve"
            ? "Approve this operator account?"
            : "Reject this operator application?"
        }
        description={
          confirmAction
            ? confirmAction.decision === "approve"
              ? `${confirmAction.operator.name} (${confirmAction.operator.email}) will be able to access restricted operator features immediately. Any provider profile they own will also be marked approved and active.`
              : `${confirmAction.operator.name} (${confirmAction.operator.email}) will be blocked from restricted operator features. Any provider profile they own will be marked rejected.`
            : ""
        }
        confirmLabel={
          confirmAction?.decision === "approve" ? "Approve account" : "Reject application"
        }
        variant={confirmAction?.decision === "reject" ? "destructive" : "default"}
        icon={confirmAction?.decision === "approve" ? UserCheck : UserX}
        loading={busy}
        onConfirm={() => void handleConfirm()}
      />
    </div>
  )
}
