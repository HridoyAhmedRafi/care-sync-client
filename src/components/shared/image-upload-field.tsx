"use client"

import { Spinner } from "@/components/shared/loading-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { IMAGE_UPLOAD_ACCEPT, validateImageFile } from "@/lib/image-upload"
import { cn } from "cn"
import { AlertCircle, ImagePlus, RefreshCw, Trash2 } from "lucide-react"
import { useRef, useState, type ChangeEvent, type ReactNode } from "react"

export interface ImageUploadFieldProps {
  id: string
  label: string
  required?: boolean
  value: string | null
  fallback: ReactNode
  onSelectFile: (file: File) => void | Promise<void>
  onRemove?: () => void
  disabled?: boolean
  uploading?: boolean
  error?: string | null
  hint?: ReactNode
  previewAlt?: string
  shape?: "circle" | "rounded"
  size?: "sm" | "md"
  uploadLabel?: string
  replaceLabel?: string
  removeLabel?: string
  className?: string
}

export function ImageUploadField({
  id,
  label,
  required,
  value,
  fallback,
  onSelectFile,
  onRemove,
  disabled,
  uploading,
  error,
  hint,
  previewAlt,
  shape = "circle",
  size = "md",
  uploadLabel = "Upload image",
  replaceLabel = "Replace image",
  removeLabel = "Remove image",
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const inputId = `${id}-file`
  const displayError = fileError ?? error ?? null
  const busy = Boolean(disabled || uploading)
  const hasImage = Boolean(value && value.trim().length > 0)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const validationError = validateImageFile(file)
    if (validationError) {
      setFileError(validationError)
      return
    }
    setFileError(null)
    void onSelectFile(file)
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={inputId}>
        {label}
        {required ? " *" : ""}
      </Label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <Avatar
          className={cn(
            "shrink-0 text-base",
            size === "sm" ? "size-14" : "size-16",
            shape === "rounded" && "rounded-2xl after:rounded-2xl"
          )}
        >
          {hasImage && value ? (
            <AvatarImage key={value} src={value} alt={previewAlt ?? label} />
          ) : null}
          <AvatarFallback
            className={cn(
              "bg-gradient-to-br from-brand-teal to-primary-strong font-bold text-white dark:text-brand-deep",
              shape === "rounded" && "rounded-2xl"
            )}
          >
            {fallback}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={IMAGE_UPLOAD_ACCEPT}
            className="sr-only"
            onChange={handleFileChange}
            disabled={busy}
            aria-describedby={
              displayError ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {uploading ? (
                <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
              ) : hasImage ? (
                <RefreshCw />
              ) : (
                <ImagePlus />
              )}
              {uploading
                ? "Uploading..."
                : hasImage
                  ? replaceLabel
                  : uploadLabel}
            </Button>
            {hasImage && onRemove ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRemove}
                disabled={busy}
              >
                <Trash2 />
                {removeLabel}
              </Button>
            ) : null}
          </div>

          {displayError ? (
            <p
              id={`${id}-error`}
              role="alert"
              className="flex items-start gap-1.5 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              {displayError}
            </p>
          ) : hint ? (
            <p
              id={`${id}-hint`}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              {hint}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
