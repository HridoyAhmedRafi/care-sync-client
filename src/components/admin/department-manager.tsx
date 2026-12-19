"use client"

import { DepartmentIcon, DEPARTMENT_ICON_OPTIONS } from "@/components/catalog/department-icon"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { SelectField } from "@/components/shared/select-field"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError, apiFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { Department } from "@/types/catalog"
import { cn } from "cn"
import {
  LayoutGrid,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Stethoscope,
  Trash2,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

interface DepartmentFormState {
  name: string
  slug: string
  description: string
  icon: string
  isActive: boolean
}

const EMPTY_FORM: DepartmentFormState = {
  name: "",
  slug: "",
  description: "",
  icon: "stethoscope",
  isActive: true,
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function DepartmentManagerSkeleton() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2" role="status" aria-label="Loading departments">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="min-w-0 space-y-4 rounded-3xl border border-border/70 bg-card p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <Skeleton className="size-12 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-28 max-w-full" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DepartmentManager() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loadedKey, setLoadedKey] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const loading = loadedKey !== reloadKey

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState<DepartmentFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    let active = true
    apiFetch<{ departments: Department[] }>("/admin/departments?status=all")
      .then((data) => {
        if (!active) return
        setDepartments(data.departments)
        setError(null)
        setLoadedKey(reloadKey)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load departments."
        )
        setLoadedKey(reloadKey)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const refresh = useCallback(() => {
    setReloadKey((value) => value + 1)
  }, [])

  const handleRetry = () => {
    setError(null)
    refresh()
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (department: Department) => {
    setEditing(department)
    setForm({
      name: department.name,
      slug: department.slug,
      description: department.description,
      icon: department.icon,
      isActive: department.isActive,
    })
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async () => {
    const name = form.name.trim()
    const slug = form.slug.trim().toLowerCase()
    const description = form.description.trim()

    if (name.length < 2) {
      setFormError("Department name must be at least 2 characters.")
      return
    }
    if (slug.length > 0 && !SLUG_PATTERN.test(slug)) {
      setFormError(
        "Slug may contain lowercase letters, numbers and single hyphens only."
      )
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await apiFetch<{ department: Department }>(
          `/admin/departments/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name,
              slug: slug || editing.slug,
              description,
              icon: form.icon,
              isActive: form.isActive,
            }),
          }
        )
        toast.success("Department updated", {
          description: `${name} was saved successfully.`,
        })
      } else {
        await apiFetch<{ department: Department }>("/admin/departments", {
          method: "POST",
          body: JSON.stringify({
            name,
            ...(slug ? { slug } : {}),
            description,
            icon: form.icon,
            isActive: form.isActive,
          }),
        })
        toast.success("Department created", {
          description: `${name} is now available in the department catalog.`,
        })
      }
      setFormOpen(false)
      setEditing(null)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Please check your connection and try again."
      setFormError(message)
      toast.error(
        editing ? "Could not update department" : "Could not create department",
        { description: message }
      )
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (department: Department) => {
    setTogglingId(department.id)
    try {
      await apiFetch<{ department: Department }>(
        `/admin/departments/${department.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !department.isActive }),
        }
      )
      toast.success(
        department.isActive ? "Department deactivated" : "Department activated",
        {
          description: department.isActive
            ? `${department.name} is hidden from public discovery until reactivated.`
            : `${department.name} is now visible in public discovery.`,
        }
      )
      refresh()
    } catch (err) {
      toast.error("Could not update department status", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please check your connection and try again.",
      })
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      await apiFetch(`/admin/departments/${deleteTarget.id}`, {
        method: "DELETE",
      })
      toast.success("Department deleted", {
        description: `${deleteTarget.name} was removed from the catalog.`,
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Please check your connection and try again."
      toast.error("Could not delete department", { description: message })
      setDeleteTarget(null)
    } finally {
      setDeleteBusy(false)
    }
  }

  const activeCount = departments.filter((department) => department.isActive).length

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Manage the clinical departments shown in public discovery. Deactivate a
            department to hide it without breaking existing provider references.
          </p>
          {!loading && !error ? (
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              {departments.length} department{departments.length === 1 ? "" : "s"} total ·{" "}
              {activeCount} active
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
            <RefreshCw className={cn(loading && "animate-spin")} />
            Refresh
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus />
            New department
          </Button>
        </div>
      </div>

      {error ? (
        <ErrorState
          title="Unable to load departments"
          message={error}
          onRetry={handleRetry}
        />
      ) : loading ? (
        <DepartmentManagerSkeleton />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No departments yet"
          description="Create your first department so operators can categorize their provider profiles and patients can browse care by specialty."
          action={
            <Button onClick={openCreate}>
              <Plus />
              Create department
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {departments.map((department) => (
            <Card key={department.id} className="rounded-3xl">
              <CardHeader className="gap-3">
                <div className="flex items-start gap-3.5">
                  <span
                    className={cn(
                      "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-soft",
                      department.isActive
                        ? "bg-gradient-to-br from-primary-soft to-accent text-primary-strong"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <DepartmentIcon icon={department.icon} className="size-5.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">{department.name}</CardTitle>
                      <Badge variant={department.isActive ? "success" : "secondary"}>
                        {department.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      /{department.slug}
                    </p>
                    <CardDescription className="mt-2 text-sm leading-relaxed">
                      {department.description || "No description provided."}
                    </CardDescription>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>Created {formatDate(department.createdAt)}</span>
                  <span>Updated {formatDate(department.updatedAt)}</span>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-border/60 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(department)}
                  >
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleToggleActive(department)}
                    disabled={togglingId === department.id}
                  >
                    {togglingId === department.id ? (
                      <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                    ) : (
                      <Power />
                    )}
                    {department.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(department)}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!saving) {
            setFormOpen(open)
            if (!open) setEditing(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong">
              {editing ? <Pencil className="size-5" /> : <Plus className="size-5" />}
            </span>
            <DialogTitle>
              {editing ? "Edit department" : "Create department"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update how this department appears across the catalog and public discovery."
                : "Add a clinical department so providers can select it and patients can browse it."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="department-name">Name</Label>
              <Input
                id="department-name"
                value={form.name}
                onChange={(event) => {
                  setForm((current) => ({ ...current, name: event.target.value }))
                  if (formError) setFormError(null)
                }}
                placeholder="e.g. Ophthalmology"
                maxLength={80}
                disabled={saving}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department-slug">Slug</Label>
              <Input
                id="department-slug"
                value={form.slug}
                onChange={(event) => {
                  setForm((current) => ({ ...current, slug: event.target.value }))
                  if (formError) setFormError(null)
                }}
                placeholder="Auto-generated from name if left blank"
                maxLength={60}
                disabled={saving}
                className="font-mono text-sm"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Lowercase letters, numbers and hyphens only. Used in directory filter links
                like <span className="font-mono">/doctors?department=slug</span>.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department-description">Description</Label>
              <Textarea
                id="department-description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Short summary of the conditions and care this department covers."
                maxLength={600}
                disabled={saving}
              />
            </div>

            <SelectField
              id="department-icon"
              label="Icon"
              icon={Stethoscope}
              value={form.icon}
              onChange={(event) =>
                setForm((current) => ({ ...current, icon: event.target.value }))
              }
              options={DEPARTMENT_ICON_OPTIONS}
              disabled={saving}
            />

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isActive: event.target.checked,
                  }))
                }
                disabled={saving}
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  Active in public discovery
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  Active departments appear on the homepage, department browser and filter
                  dropdowns, and can be selected by operators.
                </span>
              </span>
            </label>

            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-2.5 text-sm font-medium text-destructive"
              >
                {formError}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleSubmit()} disabled={saving}>
              {saving ? (
                <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
              ) : null}
              {saving
                ? "Saving..."
                : editing
                  ? "Save changes"
                  : "Create department"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null)
        }}
        title="Delete this department?"
        description={
          deleteTarget
            ? `${deleteTarget.name} will be permanently removed. This is blocked if any provider profile references it — deactivate the department instead to keep it hidden.`
            : ""
        }
        confirmLabel="Delete department"
        variant="destructive"
        icon={Trash2}
        loading={deleteBusy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
