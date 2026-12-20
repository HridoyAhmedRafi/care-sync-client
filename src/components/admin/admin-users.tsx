"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { ApprovalStatusBadge, RoleBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { ApiClientError, apiFetch } from "@/lib/api"
import type { Role, UserProfile } from "@/types/auth"
import { cn } from "cn"
import { Inbox, RefreshCw, Search, UserCog } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

type RoleFilter = Role | "all"

const ROLE_FILTERS: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admins" },
  { value: "operator", label: "Operators" },
  { value: "user", label: "Patients" },
]

const ROLE_OPTIONS: Array<{ value: Role; label: string }> = [
  { value: "user", label: "Patient" },
  { value: "operator", label: "Operator" },
  { value: "admin", label: "Administrator" },
]

const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  operator: "Operator",
  user: "Patient",
}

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

interface PendingRoleChange {
  user: UserProfile
  role: Role
}

export function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [query, setQuery] = useState("")
  const [users, setUsers] = useState<UserProfile[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingChange, setPendingChange] = useState<PendingRoleChange | null>(null)
  const [busy, setBusy] = useState(false)

  const requestKey = `${roleFilter}:${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    const queryString = roleFilter === "all" ? "" : `?role=${roleFilter}`
    Promise.all([
      apiFetch<{ users: UserProfile[] }>(`/admin/users${queryString}`),
      apiFetch<{ user: UserProfile }>("/auth/me").catch(() => null),
    ])
      .then(([data, me]) => {
        if (!active) return
        setUsers(data.users)
        if (me?.user?.id) setCurrentUserId(me.user.id)
        setError(null)
        setErrorStatus(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiClientError) {
          setError(err.message)
          setErrorStatus(err.status)
        } else {
          setError("Unable to load platform users.")
          setErrorStatus(null)
        }
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [roleFilter, reloadKey, requestKey])

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = normalizedQuery
    ? users.filter(
        (user) =>
          user.name.toLowerCase().includes(normalizedQuery) ||
          user.email.toLowerCase().includes(normalizedQuery)
      )
    : users

  const handleRetry = () => {
    setError(null)
    setErrorStatus(null)
    setReloadKey((value) => value + 1)
  }

  const handleConfirm = async () => {
    if (!pendingChange) return
    const { user, role } = pendingChange
    setBusy(true)
    try {
      await apiFetch(`/admin/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      })
      toast.success("User role updated", {
        description: `${user.name} is now ${ROLE_LABELS[role] === "Administrator" ? "an" : "a"} ${ROLE_LABELS[role]}.`,
      })
      setPendingChange(null)
      setReloadKey((value) => value + 1)
    } catch (err) {
      toast.error("Could not update user role", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please check your connection and try again.",
      })
    } finally {
      setBusy(false)
    }
  }

  const roleSelect = (user: UserProfile, compact = false) => {
    const isSelf = currentUserId === user.id
    return (
      <Select
        aria-label={`Change role for ${user.name}`}
        value={user.role}
        disabled={isSelf || busy}
        className={cn(compact && "h-10")}
        onChange={(event) => {
          const nextRole = event.target.value as Role
          if (nextRole === user.role) return
          setPendingChange({ user, role: nextRole })
        }}
      >
        {ROLE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Review platform accounts and adjust roles. Role changes are enforced by the
          server and keep account type and operator approval consistent.
        </p>
        <Button variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
          <RefreshCw className={cn(loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState
          title={
            errorStatus === 403 ? "Administrator access required" : "Unable to load users"
          }
          message={error}
          onRetry={handleRetry}
        />
      ) : (
        <Card className="overflow-hidden rounded-3xl">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserCog className="size-4.5 text-primary" />
                User roles
              </CardTitle>
              <CardDescription>
                {loading
                  ? "Loading users..."
                  : `Showing ${filtered.length} of ${users.length} user${users.length === 1 ? "" : "s"}.`}
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or email"
                  aria-label="Search users"
                  className="pl-9 sm:w-60"
                />
              </div>
              <Select
                aria-label="Filter users by role"
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value as RoleFilter)}
                className="sm:w-40"
              >
                {ROLE_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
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
                  <Skeleton className="hidden h-10 w-36 rounded-xl md:block" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border-t border-border/60 p-5">
              <EmptyState
                icon={Inbox}
                title={normalizedQuery ? "No users match this search" : "No users found"}
                description={
                  normalizedQuery
                    ? "Try a different name, email or role filter."
                    : "User accounts will appear here once they are created."
                }
                action={
                  normalizedQuery || roleFilter !== "all" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuery("")
                        setRoleFilter("all")
                      }}
                    >
                      Clear filters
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
                      <TableHead>User</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Current role</TableHead>
                      <TableHead>Account status</TableHead>
                      <TableHead className="text-right">Change role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((user) => {
                      const isSelf = currentUserId === user.id
                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="size-9">
                                {user.image ? (
                                  <AvatarImage src={user.image} alt={user.name} />
                                ) : null}
                                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
                                  {getInitials(user.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="flex items-center gap-2 truncate text-sm font-semibold text-foreground">
                                  {user.name}
                                  {isSelf ? (
                                    <Badge variant="secondary" className="text-[10px]">
                                      You
                                    </Badge>
                                  ) : null}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(user.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap items-center gap-2">
                              <RoleBadge role={user.role} />
                            </div>
                          </TableCell>
                          <TableCell>
                            {user.role === "operator" ? (
                              <ApprovalStatusBadge status={user.approvalStatus} />
                            ) : (
                              <Badge variant="success">Approved</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="ml-auto max-w-44">
                              {roleSelect(user)}
                              {isSelf ? (
                                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                                  You cannot change your own role
                                </p>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 border-t border-border/60 p-4 md:hidden">
                {filtered.map((user) => {
                  const isSelf = currentUserId === user.id
                  return (
                    <div
                      key={user.id}
                      className="rounded-2xl border border-border/70 bg-card p-4 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="size-10">
                          {user.image ? (
                            <AvatarImage src={user.image} alt={user.name} />
                          ) : null}
                          <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-xs font-bold text-white dark:text-brand-deep">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 truncate text-sm font-bold text-foreground">
                            {user.name}
                            {isSelf ? (
                              <Badge variant="secondary" className="text-[10px]">
                                You
                              </Badge>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <RoleBadge role={user.role} />
                            {user.role === "operator" ? (
                              <ApprovalStatusBadge status={user.approvalStatus} />
                            ) : (
                              <Badge variant="success">Approved</Badge>
                            )}
                            <span className="text-[11px] text-muted-foreground">
                              Joined {formatDate(user.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 space-y-1">
                        {roleSelect(user, true)}
                        {isSelf ? (
                          <p className="text-[11px] text-muted-foreground">
                            You cannot change your own role.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(pendingChange)}
        onOpenChange={(open) => {
          if (!open && !busy) setPendingChange(null)
        }}
        title="Change this user's role?"
        description={
          pendingChange
            ? `${pendingChange.user.name} (${pendingChange.user.email}) will be changed from ${ROLE_LABELS[pendingChange.user.role]} to ${ROLE_LABELS[pendingChange.role]}.${
              pendingChange.role === "operator"
                ? " Operator accounts require admin approval before operator tools unlock."
                : ""
            }${
              pendingChange.user.role === "operator" && pendingChange.role !== "operator"
                ? " Any provider profile owned by this account will be marked rejected."
                : ""
            }`
            : ""
        }
        confirmLabel="Update role"
        variant={
          pendingChange?.role === "admin" || pendingChange?.user.role === "admin"
            ? "destructive"
            : "default"
        }
        icon={UserCog}
        loading={busy}
        onConfirm={() => void handleConfirm()}
      />
    </div>
  )
}
