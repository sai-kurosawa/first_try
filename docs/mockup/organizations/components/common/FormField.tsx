'use client'

import * as React from "react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface FormFieldProps {
  label: string
  name: string
  required?: boolean
  error?: string
  className?: string
}

export interface FormInputFieldProps extends FormFieldProps {
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  min?: string | number
  max?: string | number
  disabled?: boolean
}

export interface FormSelectFieldProps extends FormFieldProps {
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
  placeholder?: string
}

export const FormInputField: React.FC<FormInputFieldProps> = ({
  label,
  name,
  required = false,
  error,
  type = "text",
  placeholder,
  value,
  onChange,
  min,
  max,
  disabled = false,
  className,
}) => {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        disabled={disabled}
        className={cn(error && "border-red-500", disabled && "bg-gray-50")}
      />
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export const FormSelectField: React.FC<FormSelectFieldProps> = ({
  label,
  name,
  required = false,
  error,
  value,
  onChange,
  options,
  placeholder,
  className,
}) => {
  return (
    <div className={cn(label ? "space-y-2" : "", className)}>
      {label && (
        <Label htmlFor={name}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      <Select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={cn(error && "border-red-500", !label && "h-10")}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export interface FormTextareaFieldProps extends FormFieldProps {
  rows?: number
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

export const FormTextareaField: React.FC<FormTextareaFieldProps> = ({
  label,
  name,
  required = false,
  error,
  rows = 4,
  placeholder,
  value,
  onChange,
  className,
}) => {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Textarea
        id={name}
        name={name}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(error && "border-red-500")}
      />
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

