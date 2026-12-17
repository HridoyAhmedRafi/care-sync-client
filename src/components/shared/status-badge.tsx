import { Badge } from "@/components/ui/badge"
import type { ApprovalStatus, Role } from "@/types/auth"
import type { VerificationStatus } from "@/types/catalog"
import {
  Ban,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  Stethoscope,
  UserRound,
  XCircle,
} from "lucide-react"

export function VerificationStatusBadge({
  status,
  className,
}: {
  status: VerificationStatus
  className?: string
}) {
  if (status === "approved") {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 />
        Approved
      </Badge>
    )
  }

  if (status === "rejected") {
    return (
      <Badge variant="destructive" className={className}>
        <XCircle />
        Rejected
      </Badge>
    )
  }

  if (status === "suspended") {
    return (
      <Badge variant="secondary" className={className}>
        <Ban />
        Suspended
      </Badge>
    )
  }

  return (
    <Badge variant="warning" className={className}>
      <Clock3 />
      Pending review
    </Badge>
  )
}

export function ApprovalStatusBadge({
  status,
  className,
}: {
  status: ApprovalStatus
  className?: string
}) {
  if (status === "approved") {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 />
        Approved
      </Badge>
    )
  }

  if (status === "rejected") {
    return (
      <Badge variant="destructive" className={className}>
        <XCircle />
        Rejected
      </Badge>
    )
  }

  return (
    <Badge variant="warning" className={className}>
      <Clock3 />
      Pending review
    </Badge>
  )
}

const roleConfig: Record<
  Role,
  { label: string; variant: "brand" | "info" | "secondary"; icon: typeof ShieldCheck }
> = {
  admin: { label: "Administrator", variant: "brand", icon: ShieldCheck },
  operator: { label: "Doctor / Clinic", variant: "info", icon: Stethoscope },
  user: { label: "Patient", variant: "secondary", icon: UserRound },
}

export function RoleBadge({
  role,
  className,
}: {
  role: Role
  className?: string
}) {
  const config = roleConfig[role] ?? roleConfig.user
  const Icon = config.icon
  return (
    <Badge variant={config.variant} className={className}>
      <Icon />
      {config.label}
    </Badge>
  )
}
