'use client'

import * as React from "react"
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface FormPageHeaderProps {
  title?: string
  backHref: string
  className?: string
}

export const FormPageHeader: React.FC<FormPageHeaderProps> = ({
  title,
  backHref,
  className,
}) => {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <div className="flex items-center">
        <Link href={backHref} className="mr-4">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        {title && <h1 className="text-2xl font-bold text-gray-900">{title}</h1>}
      </div>
    </div>
  )
}

