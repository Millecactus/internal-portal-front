'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { User } from '@/types/work-contract';

interface UserSearchSelectProps {
    users: User[];
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    label?: string;
    disabled?: boolean;
    required?: boolean;
    className?: string;
}

export function UserSearchSelect({
    users,
    value,
    onValueChange,
    placeholder = "Sélectionner un employé",
    label,
    disabled = false,
    required = false,
    className
}: UserSearchSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState<User[]>(users);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Filtrer les utilisateurs en fonction du terme de recherche
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredUsers(users);
        } else {
            const filtered = users.filter(user =>
                `${user.firstname} ${user.lastname}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.lastname.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredUsers(filtered);
        }
    }, [searchTerm, users]);

    // Fermer le dropdown quand on clique à l'extérieur
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Gérer l'ouverture/fermeture du dropdown
    const handleToggle = () => {
        if (disabled) return;
        setIsOpen(!isOpen);
        if (!isOpen) {
            // Focus sur l'input de recherche quand on ouvre
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        } else {
            setSearchTerm('');
        }
    };

    // Gérer la sélection d'un utilisateur
    const handleSelect = (userId: string) => {
        onValueChange(userId);
        setIsOpen(false);
        setSearchTerm('');
    };

    // Obtenir l'utilisateur sélectionné
    const selectedUser = users.find(user => user._id === value);

    return (
        <div className={cn("relative", className)} ref={dropdownRef}>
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
                    {selectedUser ? `${selectedUser.firstname} ${selectedUser.lastname}` : placeholder}
                </span>
                <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isOpen && "rotate-180")} />
            </Button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg">
                    <div className="p-2 border-b">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                ref={inputRef}
                                placeholder="Rechercher un employé..."
                                className="pl-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="max-h-60 overflow-auto">
                        {filteredUsers.length === 0 ? (
                            <div className="p-3 text-sm text-muted-foreground text-center">
                                Aucun employé trouvé
                            </div>
                        ) : (
                            filteredUsers.map((user) => (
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
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
