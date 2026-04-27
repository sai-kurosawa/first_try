'use client'

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Save, X, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ActionButtonsProps {
  onSave?: () => void
  onCancel?: () => void
  onReset?: () => void
  saveLabel?: string
  cancelLabel?: string
  resetLabel?: string
  isLoading?: boolean
  className?: string
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onSave,
  onCancel,
  onReset,
  saveLabel = "保存",
  cancelLabel = "キャンセル",
  resetLabel = "リセット",
  isLoading = false,
  className,
}) => {
  return (
    <div className={cn("flex items-center justify-end gap-2", className)}>
      {onReset && (
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={isLoading}
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          {resetLabel}
        </Button>
      )}
      {onCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          <X className="h-4 w-4 mr-2" />
          {cancelLabel}
        </Button>
      )}
      {onSave && (
        <Button
          type="submit"
          onClick={onSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              保存中...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              {saveLabel}
            </>
          )}
        </Button>
      )}
    </div>
  )
}

