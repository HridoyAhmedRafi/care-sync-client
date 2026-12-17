"use client"

import { Button } from "@/components/ui/button"
import { Eye, EyeOff, LockKeyhole } from "lucide-react"
import { useState } from "react"
import { TextField, type TextFieldProps } from "./text-field"

type PasswordFieldProps = Omit<TextFieldProps, "type" | "icon" | "rightSlot">

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      icon={LockKeyhole}
      rightSlot={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-8 rounded-lg text-muted-foreground hover:text-primary-strong"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      }
    />
  )
}
