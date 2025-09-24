'use client'

import * as React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface CategorySelectProps {
    value: string[]
    onChange: (categories: string[]) => void
    availableCategories: string[]
    onAddCategory?: (category: string) => void
    label?: string
    placeholder?: string
    className?: string
}

export function CategorySelect({
    value = [],
    onChange,
    availableCategories = [],
    onAddCategory,
    label,
    placeholder = "Sélectionner des catégories",
    className
}: CategorySelectProps) {
    const [newCategory, setNewCategory] = useState('')
    const [isAddingNew, setIsAddingNew] = useState(false)

    const handleAddCategory = () => {
        if (newCategory.trim() && !value.includes(newCategory.trim()) && !availableCategories.includes(newCategory.trim())) {
            const category = newCategory.trim()
            onChange([...value, category])
            if (onAddCategory) {
                onAddCategory(category)
            }
            setNewCategory('')
            setIsAddingNew(false)
        }
    }

    const handleRemoveCategory = (categoryToRemove: string) => {
        onChange(value.filter(cat => cat !== categoryToRemove))
    }

    const handleToggleCategory = (category: string) => {
        if (value.includes(category)) {
            handleRemoveCategory(category)
        } else {
            onChange([...value, category])
        }
    }

    return (
        <div className={cn("space-y-2", className)}>
            {label && (
                <Label className="text-sm font-medium">
                    {label}
                </Label>
            )}

            {/* Catégories sélectionnées */}
            {value.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {value.map((category) => (
                        <Badge
                            key={category}
                            variant="default"
                            className="flex items-center gap-1"
                        >
                            {category}
                            <button
                                type="button"
                                onClick={() => handleRemoveCategory(category)}
                                className="ml-1 hover:bg-red-500 hover:text-white rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            {/* Ajouter une nouvelle catégorie */}
            <div className="space-y-2">
                {!isAddingNew ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsAddingNew(true)}
                        className="w-full"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter une nouvelle catégorie
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Input
                            placeholder="Nom de la catégorie"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                            className="flex-1"
                        />
                        <Button
                            type="button"
                            onClick={handleAddCategory}
                            disabled={!newCategory.trim()}
                            size="sm"
                        >
                            Ajouter
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setIsAddingNew(false)
                                setNewCategory('')
                            }}
                            size="sm"
                        >
                            Annuler
                        </Button>
                    </div>
                )}
            </div>

            {/* Catégories disponibles */}
            {availableCategories.length > 0 && (
                <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Catégories disponibles</Label>
                    <div className="flex flex-wrap gap-2">
                        {availableCategories
                            .filter(cat => !value.includes(cat))
                            .map((category) => (
                                <Badge
                                    key={category}
                                    variant="outline"
                                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                                    onClick={() => handleToggleCategory(category)}
                                >
                                    {category}
                                </Badge>
                            ))}
                    </div>
                </div>
            )}
        </div>
    )
}
