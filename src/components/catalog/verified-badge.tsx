import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import { BadgeCheck } from "lucide-react"

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Badge variant="success" className={cn("gap-1", className)}>
      <BadgeCheck />
      Verified
    </Badge>
  )
}
