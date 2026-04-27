'use client'

import * as React from "react"
import MasterPage from '@/components/layout/MasterPage'
import { cn } from '@/lib/utils'

export interface LoadingSpinnerProps {
  message?: string
  className?: string
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "読み込み中...",
  className,
}) => {
  return (
    <MasterPage>
      <div className={cn("flex items-center justify-center h-64", className)}>
        <p className="text-gray-500">{message}</p>
      </div>
    </MasterPage>
  )
}

