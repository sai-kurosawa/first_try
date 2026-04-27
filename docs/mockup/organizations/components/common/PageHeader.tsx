'use client'

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PageHeaderProps {
  title: string
  actionLabel?: string
  actionHref?: string
  actionOnClick?: () => void
  className?: string
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  actionLabel,
  actionHref,
  actionOnClick,
  className,
}) => {
  const actionButton = actionLabel && (
    actionHref ? (
      <Link href={actionHref}>
        <Button className="flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          {actionLabel}
        </Button>
      </Link>
    ) : actionOnClick ? (
      <Button onClick={actionOnClick} className="flex items-center">
        <Plus className="h-4 w-4 mr-2" />
        {actionLabel}
      </Button>
    ) : null
  )

  return (
    <div className={cn("flex items-center justify-between", className)}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      </div>
      {actionButton}
    </div>
  )
}

