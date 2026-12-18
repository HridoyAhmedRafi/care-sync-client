import { Card, CardContent } from "@/components/ui/card"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

type MetricTone = "default" | "success" | "warning" | "info" | "violet" | "destructive"

const TONE_CLASSES: Record<MetricTone, string> = {
  default: "bg-primary-soft text-primary-strong",
  success: "bg-success/12 text-success",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/12 text-info",
  violet: "bg-chart-5/15 text-chart-5",
  destructive: "bg-destructive/10 text-destructive",
}

interface MetricCardProps {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
  tone?: MetricTone
  className?: string
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
  className,
}: MetricCardProps) {
  return (
    <Card className={cn("rounded-3xl", className)}>
      <CardContent className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {label}
          </p>
          <span
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className="size-4.5" />
          </span>
        </div>
        <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.65rem]">
          {value}
        </p>
        {hint ? (
          <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}
