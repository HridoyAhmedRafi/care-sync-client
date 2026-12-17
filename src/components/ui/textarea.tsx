import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 rounded-xl border border-input bg-card/90 px-3.5 py-2.5 text-base text-foreground shadow-2xs transition-all duration-200 outline-none placeholder:text-muted-foreground/65 hover:border-primary/35 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/12 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/12 md:text-sm dark:bg-input/30 dark:disabled:bg-input/60",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
