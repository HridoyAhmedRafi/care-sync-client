import { cn } from "cn"

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-5 items-center justify-center",
        className
      )}
      aria-hidden="true"
    >
      <span className="absolute inset-0 rounded-full border-2 border-primary/20" />
      <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
    </span>
  )
}

export function LoadingState({
  message = "Loading...",
  className,
}: {
  message?: string
  className?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl border border-border/60 bg-card/70 px-6 py-14 text-center shadow-soft",
        className
      )}
    >
      <span className="relative inline-flex size-12 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary/20" />
        <span className="relative inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-glow dark:text-brand-deep">
          <Spinner className="size-5 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
        </span>
      </span>
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </div>
  )
}

export function FullPageLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20">
      <LoadingState message={message} className="w-full max-w-sm border-none bg-transparent shadow-none" />
    </div>
  )
}
