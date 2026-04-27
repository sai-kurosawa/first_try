'use client'

import * as React from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface StoreSelectorProps {
  label?: string
  selectedStores: string[]
  availableStores: string[]
  onChange: (stores: string[]) => void
  className?: string
}

export const StoreSelector: React.FC<StoreSelectorProps> = ({
  label = "所属店舗",
  selectedStores,
  availableStores,
  onChange,
  className,
}) => {
  const handleToggle = (store: string) => {
    if (selectedStores.includes(store)) {
      onChange(selectedStores.filter(s => s !== store))
    } else {
      onChange([...selectedStores, store])
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && <Label>{label}</Label>}
      <div className="grid grid-cols-3 gap-2">
        {availableStores.map((store) => {
          const isSelected = selectedStores.includes(store)
          return (
            <button
              key={store}
              type="button"
              onClick={() => handleToggle(store)}
              className={cn(
                "relative flex items-center justify-center px-2 py-2 rounded-md border-2 transition-all duration-200",
                isSelected
                  ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
              )}
            >
              <span className="text-xs font-medium">{store}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

