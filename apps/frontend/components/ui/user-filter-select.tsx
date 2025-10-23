'use client'

import * as React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Search, ChevronDown, Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { fetchAPI } from "@/lib/api-request-utils"

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
}

interface UserFilterSelectProps {
    value: string[]
    onChange: (userIds: string[]) => void
    placeholder?: string
    label?: string
    className?: string
}

export function UserFilterSelect({
    value = [],
    onChange,
    placeholder = "Filtrer par utilisateur",
    label,
    className
}: UserFilterSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [users, setUsers] = useState<User[]>([])
    const [filteredUsers, setFilteredUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(false)

    // Charger les utilisateurs
    useEffect(() => {
        const fetchUsers = async () => {
            setIsLoading(true)
            try {
                const response = await fetchAPI('/assets/users?limit=1000')
                const data = await response.json()
                setUsers(data.data || [])
            } catch (error) {
                console.error('Erreur lors du chargement des utilisateurs:', error)
            } finally {
                setIsLoading(false)
            }
        }

        if (isOpen) {
            fetchUsers()
        }
    }, [isOpen])

    // Filtrer les utilisateurs
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredUsers(users)
        } else {
            const filtered = users.filter(user =>
                `${user.firstname} ${user.lastname}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
            )
            setFilteredUsers(filtered)
        }
    }, [searchTerm, users])

    const handleToggle = () => {
        setIsOpen(!isOpen)
        if (!isOpen) {
            setSearchTerm('')
        }
    }

    const handleSelect = (userId: string) => {
        if (value.includes(userId)) {
            onChange(value.filter(id => id !== userId))
        } else {
            onChange([...value, userId])
        }
    }

    const handleRemove = (userId: string) => {
        onChange(value.filter(id => id !== userId))
    }

    const selectedUsers = users.filter(user => value.includes(user._id))

    return (
        <div className={cn("relative", className)}>
            {label && (
                <Label className="text-sm font-medium">
                    {label}
                </Label>
            )}

            <Button
                type="button"
                variant="outline"
                className={cn(
                    "w-full justify-between text-left font-normal",
                    selectedUsers.length === 0 && "text-muted-foreground"
                )}
                onClick={handleToggle}
            >
                <span className="truncate">
                    {selectedUsers.length === 0 ? placeholder :
                        selectedUsers.length === 1 ? `${selectedUsers[0].firstname} ${selectedUsers[0].lastname}` :
                            `${selectedUsers.length} utilisateur(s) sélectionné(s)`}
                </span>
                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isOpen && "rotate-180")} />
            </Button>

            {/* Utilisateurs sélectionnés */}
            {selectedUsers.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {selectedUsers.map((user) => (
                        <Badge
                            key={user._id}
                            variant="secondary"
                            className="flex items-center gap-1"
                        >
                            {user.firstname} {user.lastname}
                            <button
                                type="button"
                                onClick={() => handleRemove(user._id)}
                                className="ml-1 hover:bg-red-500 hover:text-white rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg">
                    <div className="p-2 border-b">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher un utilisateur..."
                                className="pl-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="max-h-60 overflow-auto">
                        {isLoading ? (
                            <div className="p-3 text-sm text-muted-foreground text-center">
                                Chargement...
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="p-3 text-sm text-muted-foreground text-center">
                                Aucun utilisateur trouvé
                            </div>
                        ) : (
                            filteredUsers.map((user) => (
                                <button
                                    key={user._id}
                                    type="button"
                                    className={cn(
                                        "w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center justify-between",
                                        value.includes(user._id) && "bg-accent text-accent-foreground"
                                    )}
                                    onClick={() => handleSelect(user._id)}
                                >
                                    <span>{user.firstname} {user.lastname}</span>
                                    {value.includes(user._id) && (
                                        <Check className="h-4 w-4" />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
