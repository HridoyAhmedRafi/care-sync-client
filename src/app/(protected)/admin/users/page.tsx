"use client"

import { AdminUsers } from "@/components/admin/admin-users"
import { PageHeader } from "@/components/shared/page-header"
import { UserCog } from "lucide-react"

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="User management"
        description="Search platform accounts, review account roles and statuses, and update role assignments."
        icon={UserCog}
      />
      <AdminUsers />
    </div>
  )
}
