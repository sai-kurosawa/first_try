'use client'

import * as React from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface SwitchFieldProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  checkedLabel?: string
  uncheckedLabel?: string
  className?: string
}

export const SwitchField: React.FC<SwitchFieldProps> = ({
  label,
  checked,
  onChange,
  checkedLabel = "アクティブ",
  uncheckedLabel = "非アクティブ",
  className,
}) => {
  return (
    <div className={cn("space-y-2", className)}>
      <Label>{label}</Label>
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={cn(
            "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
            checked ? "bg-blue-600" : "bg-gray-200"
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
              checked ? "translate-x-6" : "translate-x-1"
            )}
          />
        </button>
        <span className="ml-3 text-sm text-gray-700">
          {checked ? checkedLabel : uncheckedLabel}
        </span>
      </div>
    </div>
  )
}

