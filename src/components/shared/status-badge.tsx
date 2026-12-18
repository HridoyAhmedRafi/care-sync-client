import { Badge } from "@/components/ui/badge"
import type { ApprovalStatus, Role } from "@/types/auth"
import type { AppointmentStatus, SlotStatus } from "@/types/appointments"
import type { PaymentStatus } from "@/types/payments"
import type { VerificationStatus } from "@/types/catalog"
import {
  Activity,
  Ban,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  ShieldCheck,
  Stethoscope,
  TimerOff,
  UserRound,
  UserX,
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

export function SlotStatusBadge({
  status,
  className,
}: {
  status: SlotStatus
  className?: string
}) {
  if (status === "available") {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 />
        Available
      </Badge>
    )
  }
  if (status === "booked") {
    return (
      <Badge variant="info" className={className}>
        <CalendarCheck />
        Booked
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className={className}>
      <Ban />
      Blocked
    </Badge>
  )
}

export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus
  className?: string
}) {
  if (status === "pending") {
    return (
      <Badge variant="warning" className={className}>
        <Clock3 />
        Pending
      </Badge>
    )
  }
  if (status === "confirmed") {
    return (
      <Badge variant="info" className={className}>
        <CalendarCheck />
        Confirmed
      </Badge>
    )
  }
  if (status === "in-progress") {
    return (
      <Badge variant="brand" className={className}>
        <Activity />
        In progress
      </Badge>
    )
  }
  if (status === "completed") {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 />
        Completed
      </Badge>
    )
  }
  if (status === "cancelled") {
    return (
      <Badge variant="destructive" className={className}>
        <XCircle />
        Cancelled
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className={className}>
      <UserX />
      No-show
    </Badge>
  )
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus
  className?: string
}) {
  if (status === "paid") {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 />
        Paid
      </Badge>
    )
  }
  if (status === "failed") {
    return (
      <Badge variant="destructive" className={className}>
        <XCircle />
        Failed
      </Badge>
    )
  }
  if (status === "expired") {
    return (
      <Badge variant="secondary" className={className}>
        <TimerOff />
        Expired
      </Badge>
    )
  }
  return (
    <Badge variant="warning" className={className}>
      <CreditCard />
      Unpaid
    </Badge>
  )
}
