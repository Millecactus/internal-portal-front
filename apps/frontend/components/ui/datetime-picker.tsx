"use client"

import * as React from "react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar as CalendarIcon, Clock } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DateTimePickerProps {
    value?: Date
    onChange?: (date: Date | undefined) => void
    placeholder?: string
    label?: string
    required?: boolean
    disabled?: boolean | ((date: Date) => boolean)
    id?: string
    className?: string
}

export function DateTimePicker({
    value,
    onChange,
    placeholder = "Sélectionner une date et heure",
    label,
    required = false,
    disabled = false,
    id,
    className
}: DateTimePickerProps) {
    const [open, setOpen] = React.useState(false)
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(value)
    const [selectedTime, setSelectedTime] = React.useState<string>(
        value ? format(value, "HH:mm") : ""
    )

    // Mettre à jour les états internes quand la valeur externe change
    React.useEffect(() => {
        setSelectedDate(value)
        setSelectedTime(value ? format(value, "HH:mm") : "")
    }, [value])

    const handleDateSelect = (date: Date | undefined) => {
        setSelectedDate(date)
        if (date && selectedTime) {
            // Créer une nouvelle date avec la date sélectionnée et l'heure
            const [hours, minutes] = selectedTime.split(':').map(Number)
            const newDateTime = new Date(date)
            newDateTime.setHours(hours, minutes, 0, 0)
            onChange?.(newDateTime)
        } else if (date) {
            // Si pas d'heure sélectionnée, utiliser l'heure actuelle
            const now = new Date()
            const newDateTime = new Date(date)
            newDateTime.setHours(now.getHours(), now.getMinutes(), 0, 0)
            setSelectedTime(format(newDateTime, "HH:mm"))
            onChange?.(newDateTime)
        } else {
            onChange?.(undefined)
        }
        setOpen(false)
    }

    const handleTimeChange = (time: string) => {
        setSelectedTime(time)
        if (selectedDate && time) {
            const [hours, minutes] = time.split(':').map(Number)
            const newDateTime = new Date(selectedDate)
            newDateTime.setHours(hours, minutes, 0, 0)
            onChange?.(newDateTime)
        }
    }

    const formatDisplayValue = (date: Date) => {
        return format(date, "PPP 'à' HH:mm", { locale: fr })
    }

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            {label && (
                <Label htmlFor={id} className="text-sm font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            )}
            <div className="flex gap-2">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            id={id}
                            variant="outline"
                            className={cn(
                                "flex-1 justify-start text-left font-normal",
                                !selectedDate && "text-muted-foreground",
                                typeof disabled === 'boolean' && disabled && "cursor-not-allowed opacity-50"
                            )}
                            disabled={typeof disabled === 'boolean' ? disabled : false}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {selectedDate ? formatDisplayValue(selectedDate) : <span>{placeholder}</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            disabled={typeof disabled === 'function' ? disabled : (date) => disabled}
                            captionLayout="dropdown"
                            locale={fr}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
                <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Input
                        type="time"
                        value={selectedTime}
                        onChange={(e) => handleTimeChange(e.target.value)}
                        className="w-[100px]"
                        disabled={typeof disabled === 'boolean' ? disabled : false}
                    />
                </div>
            </div>
        </div>
    )
}
