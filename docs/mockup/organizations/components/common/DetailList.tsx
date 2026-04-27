'use client'

import * as React from "react"
import { cn } from "@/lib/utils"

export interface DetailListProps {
  children: React.ReactNode
  className?: string
}

export const DetailList: React.FC<DetailListProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn("space-y-1", className)}>
      {children}
    </div>
  )
}

export interface DetailListItemProps {
  children: React.ReactNode
  className?: string
}

export const DetailListItem: React.FC<DetailListItemProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn("", className)}>
      {children}
    </div>
  )
}

