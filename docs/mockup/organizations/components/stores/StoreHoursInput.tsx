'use client'

import * as React from "react"
import { FormInputField } from '@/components/common/FormField'
import { cn } from '@/lib/utils'

export interface StoreHours {
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
  saturday: string
  sunday: string
  holiday: string
}

export interface StoreHoursInputProps {
  hours: StoreHours
  onChange: (day: keyof StoreHours, value: string) => void
  className?: string
}

export const StoreHoursInput: React.FC<StoreHoursInputProps> = ({
  hours,
  onChange,
  className,
}) => {
  const days: Array<{ key: keyof StoreHours; label: string }> = [
    { key: 'monday', label: '月曜日' },
    { key: 'tuesday', label: '火曜日' },
    { key: 'wednesday', label: '水曜日' },
    { key: 'thursday', label: '木曜日' },
    { key: 'friday', label: '金曜日' },
    { key: 'saturday', label: '土曜日' },
    { key: 'sunday', label: '日曜日' },
    { key: 'holiday', label: '祝日' },
  ]

  return (
    <div className={cn("grid grid-cols-2 gap-4", className)}>
      {days.map(({ key, label }) => (
        <FormInputField
          key={key}
          label={label}
          name={key}
          value={hours[key]}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder="9:00-21:00 または 定休日"
        />
      ))}
    </div>
  )
}

