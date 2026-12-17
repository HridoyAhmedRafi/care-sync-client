"use client"

import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { cn } from "cn"
import { AlertCircle, type LucideIcon } from "lucide-react"
import type { ComponentProps } from "react"

export interface SelectOption {
  value: string
  label: string
}

export interface SelectFieldProps extends Omit<ComponentProps<typeof Select>, "id" | "children"> {
  id: string
  label?: string
  icon?: LucideIcon
  error?: string
  hint?: string
  options: SelectOption[]
  placeholder?: string
}

export function SelectField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  options,
  placeholder,
  className,
  ...props
}: SelectFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="space-y-1.5">
      {label ? <Label htmlFor={id}>{label}</Label> : null}
      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground/75"
          />
        ) : null}
        <Select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            Icon && "[&>select]:pl-10.5",
            error &&
              "[&>select]:border-destructive/60 [&>select]:focus-visible:border-destructive [&>select]:focus-visible:ring-destructive/12",
            className
          )}
          {...props}
        >
          {placeholder !== undefined ? (
            <option value="">{placeholder}</option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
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
