'use client'

import * as React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, ChevronDown, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { fetchAPI } from "@/lib/api-request-utils"

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
}

interface SimpleUserSelectProps {
    value?: string
    onValueChange: (value: string | undefined) => void
    placeholder?: string
    label?: string
    disabled?: boolean
    required?: boolean
    className?: string
    preselectedUser?: {
        _id: string
        firstname: string
        lastname: string
        email: string
    }
}

export function SimpleUserSelect({
    value,
    onValueChange,
    placeholder = "Sélectionner un utilisateur",
    label,
    disabled = false,
    required = false,
    className,
    preselectedUser
}: SimpleUserSelectProps) {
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
                // Utiliser la nouvelle route /assets/users avec une limite élevée
                const response = await fetchAPI('/assets/users?limit=1000')
                const data = await response.json()
                const fetchedUsers = data.data || []

                // Si on a un utilisateur pré-sélectionné et qu'il n'est pas dans la liste, l'ajouter
                if (preselectedUser && !fetchedUsers.find((user: User) => user._id === preselectedUser._id)) {
                    fetchedUsers.unshift(preselectedUser)
                }

                setUsers(fetchedUsers)
            } catch (error) {
                console.error('Erreur lors du chargement des utilisateurs:', error)
            } finally {
                setIsLoading(false)
            }
        }

        if (isOpen) {
            fetchUsers()
        }
    }, [isOpen, value])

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
        if (disabled) return
        setIsOpen(!isOpen)
        if (!isOpen) {
            setSearchTerm('')
        }
    }

    const handleSelect = (userId: string) => {
        onValueChange(userId)
        setIsOpen(false)
        setSearchTerm('')
    }

    const handleClear = () => {
        onValueChange(undefined)
    }

    const selectedUser = users.find(user => user._id === value)


    return (
        <div className={cn("relative", className)}>
            {label && (
                <Label className="text-sm font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            )}

            <Button
                type="button"
                variant="outline"
                className={cn(
                    "w-full justify-between text-left font-normal",
                    !selectedUser && "text-muted-foreground",
                    disabled && "cursor-not-allowed opacity-50"
                )}
                onClick={handleToggle}
                disabled={disabled}
            >
                <span className="truncate">
                    {selectedUser ? `${selectedUser.firstname} ${selectedUser.lastname}` :
                        preselectedUser && value === preselectedUser._id ? `${preselectedUser.firstname} ${preselectedUser.lastname}` :
                            placeholder}
                </span>
                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isOpen && "rotate-180")} />
            </Button>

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
                            <>
                                {selectedUser && (
                                    <button
                                        type="button"
                                        className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center justify-between text-muted-foreground"
                                        onClick={handleClear}
                                    >
                                        <span>Aucun utilisateur</span>
                                    </button>
                                )}
                                {filteredUsers.map((user) => (
                                    <button
                                        key={user._id}
                                        type="button"
                                        className={cn(
                                            "w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center justify-between",
                                            value === user._id && "bg-accent text-accent-foreground"
                                        )}
                                        onClick={() => handleSelect(user._id)}
                                    >
                                        <span>{user.firstname} {user.lastname}</span>
                                        {value === user._id && (
                                            <Check className="h-4 w-4" />
                                        )}
                                    </button>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
