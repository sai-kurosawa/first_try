'use client'

import * as React from "react"
import { cn } from "@/lib/utils"

export interface DetailContainerProps {
  children: React.ReactNode
  className?: string
}

export const DetailContainer: React.FC<DetailContainerProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn("space-y-6", className)}>
      {children}
    </div>
  )
}

