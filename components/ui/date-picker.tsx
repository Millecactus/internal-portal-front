"use client"

import * as React from "react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
    value?: Date
    onChange?: (date: Date | undefined) => void
    placeholder?: string
    label?: string
    required?: boolean
    disabled?: boolean | ((date: Date) => boolean)
    className?: string
    id?: string
}

export function DatePicker({
    value,
    onChange,
    placeholder = "Sélectionner une date",
    label,
    required = false,
    disabled = false,
    className,
    id
}: DatePickerProps) {
    const [open, setOpen] = React.useState(false)

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            {label && (
                <Label htmlFor={id} className="text-sm font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            )}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        variant="outline"
                        className={cn(
                            "w-full justify-start text-left font-normal",
                            !value && "text-muted-foreground",
                            typeof disabled === 'boolean' && disabled && "cursor-not-allowed opacity-50"
                        )}
                        disabled={typeof disabled === 'boolean' ? disabled : false}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {value ? format(value, "PPP", { locale: fr }) : <span>{placeholder}</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={value}
                        onSelect={(date) => {
                            onChange?.(date)
                            setOpen(false)
                        }}
                        disabled={typeof disabled === 'function' ? disabled : (date) => disabled}
                        captionLayout="dropdown"
                        locale={fr}
                        initialFocus
                    />
                </PopoverContent>
            </Popover>
        </div>
    )
}
