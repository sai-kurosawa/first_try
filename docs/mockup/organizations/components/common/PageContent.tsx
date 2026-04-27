'use client'

import * as React from "react"
import { cn } from "@/lib/utils"

export interface PageContentProps {
  children: React.ReactNode
  className?: string
}

export const PageContent: React.FC<PageContentProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn("space-y-6", className)}>
      {children}
    </div>
  )
}

