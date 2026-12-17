"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "cn"
import { AlertCircle, type LucideIcon } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"

export interface TextFieldProps extends Omit<ComponentProps<typeof Input>, "id"> {
  id: string
  label: string
  icon?: LucideIcon
  error?: string
  hint?: string
  rightSlot?: ReactNode
  labelAction?: ReactNode
}

export function TextField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  rightSlot,
  labelAction,
  className,
  ...props
}: TextFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 transition-colors",
              error ? "text-destructive/80" : "text-muted-foreground/75"
            )}
          />
        ) : null}
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            Icon && "pl-10.5",
            rightSlot && "pr-12",
            error && "border-destructive/60 focus-visible:border-destructive focus-visible:ring-destructive/12",
            className
          )}
          {...props}
        />
        {rightSlot ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            {rightSlot}
          </div>
        ) : null}
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
