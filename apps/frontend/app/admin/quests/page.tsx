'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, X, Check } from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import { AuthGuard } from "@/components/auth-guard"
import { PERMISSIONS } from "@/lib/roles-utils"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { fetchAPI } from "@/lib/api-request-utils"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Image from 'next/image'
import { Pagination, PaginationData } from "@/components/ui/pagination"
import { Search, Filter, ArrowUpDown } from "lucide-react"

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
    avatar?: string
}

interface Group {
    _id: string
    name: string
    description?: string
}

interface Badge {
    _id: string
    name: string
    description: string
    imageUrl: string
}

interface Quest {
    _id: string
    name: string
    description: string
    startDate?: string
    endDate?: string
    xpReward: number
    badgeReward?: string
    status: 'draft' | 'open' | 'closed'
    lootboxHour?: number
    assignedUsers?: string[]
    assignedGroups?: string[]
}

interface QuestResponse {
    data: Quest[]
    pagination: PaginationData
}

interface BadgeResponse {
    data: Badge[]
    pagination: PaginationData
}

export default function AdminQuestsPage() {
    const [quests, setQuests] = React.useState<Quest[]>([])
    const [badges, setBadges] = React.useState<Badge[]>([])
    const [users, setUsers] = React.useState<User[]>([])
    const [groups, setGroups] = React.useState<Group[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isCompleteOpen, setIsCompleteOpen] = React.useState(false)
    const [selectedQuest, setSelectedQuest] = React.useState<Quest | null>(null)
    const [selectedUsers, setSelectedUsers] = React.useState<User[]>([])
    const [selectedGroups, setSelectedGroups] = React.useState<Group[]>([])
    const [pagination, setPagination] = React.useState<PaginationData>({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 50,
        hasNextPage: false,
        hasPreviousPage: false
    })
    const [filters, setFilters] = React.useState({
        search: '',
        status: 'all' as 'all' | 'draft' | 'open' | 'closed',
        sortBy: 'updatedAt' as 'updatedAt' | 'startDate' | 'endDate' | 'xpReward' | 'name',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newQuest, setNewQuest] = React.useState({
        name: '',
        description: '',
        status: 'open' as 'draft' | 'open' | 'closed',
        xpReward: 1,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        badgeReward: undefined as string | undefined
    })
    const [selectedBadge, setSelectedBadge] = React.useState<Badge | null>(null)
    const [openBadgeSearch, setOpenBadgeSearch] = React.useState(false)
    const [editBadgeSearch, setEditBadgeSearch] = React.useState(false)
    const [openUserSearch, setOpenUserSearch] = React.useState(false)
    const [openGroupSearch, setOpenGroupSearch] = React.useState(false)
    const [editGroupSearch, setEditGroupSearch] = React.useState(false)

    React.useEffect(() => {
        const fetchQuests = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status !== 'all' && { status: filters.status }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/levelling-admin/quests?${queryParams.toString()}`)
                const data: QuestResponse = await response.json()
                setQuests(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des quêtes:', error)
            }
        }

        const fetchBadges = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/badges')
                const data: BadgeResponse = await response.json()
                setBadges(data.data)
            } catch (error) {
                console.error('Erreur lors de la récupération des badges:', error)
            }
        }

        const fetchUsers = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/autocomplete-users')
                const data = await response.json()
                setUsers(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des utilisateurs:', error)
            }
        }

        const fetchGroups = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/autocomplete-groups')
                const data = await response.json()
                setGroups(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des groupes:', error)
            }
        }

        fetchQuests()
        fetchBadges()
        fetchUsers()
        fetchGroups()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    React.useEffect(() => {
        if (selectedQuest?.badgeReward) {
            const badge = badges.find(b => b._id === selectedQuest.badgeReward)
            if (badge) {
                setSelectedBadge(badge)
            }
        } else {
            setSelectedBadge(null)
        }
    }, [selectedQuest, badges])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/levelling-admin/quests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...newQuest,
                    assignedUsers: selectedUsers.map(user => user._id),
                    assignedGroups: selectedGroups.map(group => group._id)
                }),
            })
            if (response.ok) {
                const data = await response.json()
                setQuests([data, ...quests])
                setIsOpen(false)
                setNewQuest({
                    name: '',
                    description: '',
                    status: 'open',
                    xpReward: 1,
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0],
                    badgeReward: undefined
                })
                setSelectedUsers([])
                setSelectedGroups([])
            }
        } catch (error) {
            console.error('Erreur lors de la création de la quête:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedQuest) return

        try {
            const response = await fetchAPI(`/levelling-admin/quests/${selectedQuest._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...selectedQuest,
                    assignedUsers: selectedUsers.map(user => user._id),
                    assignedGroups: selectedGroups.map(group => group._id)
                }),
            })
            if (response.ok) {
                const data = await response.json()
                setQuests(quests.map(quest => quest._id === data._id ? data : quest))
                setIsEditOpen(false)
                setSelectedQuest(null)
                setSelectedUsers([])
                setSelectedGroups([])
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la quête:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedQuest) return

        try {
            const response = await fetchAPI(`/levelling-admin/quests/${selectedQuest._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setQuests(quests.filter(quest => quest._id !== selectedQuest._id))
                setIsDeleteOpen(false)
                setSelectedQuest(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de la quête:', error)
        }
    }

    const handleCompleteQuest = async () => {
        if (!selectedQuest) return

        try {
            const response = await fetchAPI('/levelling-admin/complete-quest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    questId: selectedQuest._id,
                    userIds: selectedUsers.map(user => user._id)
                }),
            })
            if (response.ok) {
                setIsCompleteOpen(false)
                setSelectedUsers([])
                setSelectedQuest(null)
            }
        } catch (error) {
            console.error('Erreur lors de la complétion de la quête:', error)
        }
    }

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, currentPage: newPage }))
    }

    const handleItemsPerPageChange = (value: string) => {
        setPagination(prev => ({
            ...prev,
            itemsPerPage: parseInt(value),
            currentPage: 1 // Reset to first page when changing items per page
        }))
    }

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
        setPagination(prev => ({ ...prev, currentPage: 1 }))
    }

    const handleAssignUsers = async (questId: string, userIds: string[]) => {
        try {
            const response = await fetchAPI(`/levelling-admin/quests/${questId}/assign-users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userIds }),
            })
            if (response.ok) {
                setQuests(quests.map(quest =>
                    quest._id === questId
                        ? { ...quest, assignedUsers: [...(quest.assignedUsers || []), ...userIds] }
                        : quest
                ))
            }
        } catch (error) {
            console.error('Erreur lors de l\'assignation des utilisateurs:', error)
        }
    }

    const handleAssignGroups = async (questId: string, groupIds: string[]) => {
        try {
            const response = await fetchAPI(`/levelling-admin/quests/${questId}/assign-groups`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ groupIds }),
            })
            if (response.ok) {
                setQuests(quests.map(quest =>
                    quest._id === questId
                        ? { ...quest, assignedGroups: [...(quest.assignedGroups || []), ...groupIds] }
                        : quest
                ))
            }
        } catch (error) {
            console.error('Erreur lors de l\'assignation des groupes:', error)
        }
    }

    const handleUnassignUsers = async (questId: string, userIds: string[]) => {
        try {
            const response = await fetchAPI(`/levelling-admin/quests/${questId}/assign-users`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userIds }),
            })
            if (response.ok) {
                setQuests(quests.map(quest =>
                    quest._id === questId
                        ? { ...quest, assignedUsers: (quest.assignedUsers || []).filter(id => !userIds.includes(id)) }
                        : quest
                ))
            }
        } catch (error) {
            console.error('Erreur lors de la désassignation des utilisateurs:', error)
        }
    }

    const handleUnassignGroups = async (questId: string, groupIds: string[]) => {
        try {
            const response = await fetchAPI(`/levelling-admin/quests/${questId}/assign-groups`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ groupIds }),
            })
            if (response.ok) {
                setQuests(quests.map(quest =>
                    quest._id === questId
                        ? { ...quest, assignedGroups: (quest.assignedGroups || []).filter(id => !groupIds.includes(id)) }
                        : quest
                ))
            }
        } catch (error) {
            console.error('Erreur lors de la désassignation des groupes:', error)
        }
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_QUEST_ACCESS]}>
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des quêtes", href: "/admin/quests" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des quêtes</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvelle quête
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Créer une nouvelle quête</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer une nouvelle quête.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Nom</Label>
                                                    <Input
                                                        id="name"
                                                        value={newQuest.name}
                                                        onChange={(e) => setNewQuest({ ...newQuest, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newQuest.description}
                                                        onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="xpReward">XP</Label>
                                                    <Input
                                                        id="xpReward"
                                                        type="number"
                                                        min={1}
                                                        value={newQuest.xpReward}
                                                        onChange={(e) => setNewQuest({ ...newQuest, xpReward: Math.max(1, parseInt(e.target.value) || 1) })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Badge</Label>
                                                    {selectedBadge ? (
                                                        <div className="flex items-center gap-2 p-2 border rounded-md">
                                                            <Image
                                                                src={selectedBadge.imageUrl || "/badge.png"}
                                                                alt={selectedBadge.name}
                                                                width={24}
                                                                height={24}
                                                                className="rounded-full object-cover"
                                                                unoptimized={!!selectedBadge.imageUrl}
                                                            />
                                                            <span className="flex-1">{selectedBadge.name}</span>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => {
                                                                    setSelectedBadge(null)
                                                                    setNewQuest({ ...newQuest, badgeReward: undefined })
                                                                }}
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Popover open={openBadgeSearch} onOpenChange={setOpenBadgeSearch}>
                                                            <PopoverTrigger asChild>
                                                                <Button variant="outline" className="w-full justify-start">
                                                                    <Plus className="mr-2 h-4 w-4" />
                                                                    Ajouter un badge
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-[400px] p-0">
                                                                <Command>
                                                                    <CommandInput placeholder="Rechercher un badge..." />
                                                                    <CommandEmpty>Aucun badge trouvé.</CommandEmpty>
                                                                    <CommandGroup>
                                                                        {badges.map((badge) => (
                                                                            <CommandItem
                                                                                key={badge._id}
                                                                                onSelect={() => {
                                                                                    setSelectedBadge(badge)
                                                                                    setNewQuest({ ...newQuest, badgeReward: badge._id })
                                                                                    setOpenBadgeSearch(false)
                                                                                }}
                                                                            >
                                                                                <div className="flex items-center gap-2">
                                                                                    <Image
                                                                                        src={badge.imageUrl || "/badge.png"}
                                                                                        alt={badge.name}
                                                                                        width={24}
                                                                                        height={24}
                                                                                        className="rounded-full object-cover"
                                                                                        unoptimized={!!badge.imageUrl}
                                                                                    />
                                                                                    <span>{badge.name}</span>
                                                                                </div>
                                                                            </CommandItem>
                                                                        ))}
                                                                    </CommandGroup>
                                                                </Command>
                                                            </PopoverContent>
                                                        </Popover>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="status">Statut</Label>
                                                    <Select
                                                        value={newQuest.status}
                                                        onValueChange={(value) => setNewQuest({ ...newQuest, status: value as Quest['status'] })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un statut" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="draft">Brouillon</SelectItem>
                                                            <SelectItem value="open">Ouverte</SelectItem>
                                                            <SelectItem value="closed">Fermée</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="startDate">Date de début</Label>
                                                    <Input
                                                        id="startDate"
                                                        type="date"
                                                        value={newQuest.startDate}
                                                        onChange={(e) => setNewQuest({ ...newQuest, startDate: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="endDate">Date de fin</Label>
                                                    <Input
                                                        id="endDate"
                                                        type="date"
                                                        value={newQuest.endDate}
                                                        onChange={(e) => setNewQuest({ ...newQuest, endDate: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Utilisateurs assignés</Label>
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {selectedUsers.map((user) => (
                                                            <div key={user._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                <Avatar className="h-4 w-4">
                                                                    <AvatarImage src={user.avatar} />
                                                                    <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                </Avatar>
                                                                <span className="text-sm">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-4 w-4 ml-1"
                                                                    onClick={() => setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))}
                                                                >
                                                                    <X className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                        <PopoverTrigger asChild>
                                                            <Button variant="outline" className="w-full justify-start">
                                                                <Plus className="mr-2 h-4 w-4" />
                                                                Ajouter un utilisateur
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[400px] p-0">
                                                            <Command>
                                                                <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                <CommandGroup>
                                                                    {users
                                                                        .filter(user => !selectedUsers.some(selected => selected._id === user._id))
                                                                        .map((user) => (
                                                                            <CommandItem
                                                                                key={user._id}
                                                                                onSelect={() => {
                                                                                    setSelectedUsers([...selectedUsers, user])
                                                                                    setOpenUserSearch(false)
                                                                                }}
                                                                            >
                                                                                <div className="flex items-center gap-2">
                                                                                    <Avatar className="h-6 w-6">
                                                                                        <AvatarImage src={user.avatar} />
                                                                                        <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                    </Avatar>
                                                                                    <div className="flex flex-col">
                                                                                        <span>{user.firstname + " " + user.lastname || 'Utilisateur'}</span>
                                                                                        <span className="text-xs text-muted-foreground">{user.email || ''}</span>
                                                                                    </div>
                                                                                </div>
                                                                            </CommandItem>
                                                                        ))}
                                                                </CommandGroup>
                                                            </Command>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Groupes assignés</Label>
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {selectedGroups.map((group) => (
                                                            <div key={group._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                <span className="text-sm">{group.name}</span>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-4 w-4 ml-1"
                                                                    onClick={() => setSelectedGroups(selectedGroups.filter(g => g._id !== group._id))}
                                                                >
                                                                    <X className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <Popover open={openGroupSearch} onOpenChange={setOpenGroupSearch}>
                                                        <PopoverTrigger asChild>
                                                            <Button variant="outline" className="w-full justify-start">
                                                                <Plus className="mr-2 h-4 w-4" />
                                                                Ajouter un groupe
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[400px] p-0">
                                                            <Command>
                                                                <CommandInput placeholder="Rechercher un groupe..." />
                                                                <CommandEmpty>Aucun groupe trouvé.</CommandEmpty>
                                                                <CommandGroup>
                                                                    {groups
                                                                        .filter(group => !selectedGroups.some(selected => selected._id === group._id))
                                                                        .map((group) => (
                                                                            <CommandItem
                                                                                key={group._id}
                                                                                onSelect={() => {
                                                                                    setSelectedGroups([...selectedGroups, group])
                                                                                    setOpenGroupSearch(false)
                                                                                }}
                                                                            >
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="flex flex-col">
                                                                                        <span>{group.name}</span>
                                                                                        {group.description && (
                                                                                            <span className="text-xs text-muted-foreground">{group.description}</span>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                            </CommandItem>
                                                                        ))}
                                                                </CommandGroup>
                                                            </Command>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                                <div className="flex justify-end gap-2">
                                                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                                                        Annuler
                                                    </Button>
                                                    <Button type="submit">
                                                        Créer
                                                    </Button>
                                                </div>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-4 mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="relative flex-1">
                                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    placeholder="Rechercher une quête..."
                                                    value={filters.search}
                                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
                                            <Select
                                                value={filters.status}
                                                onValueChange={(value) => handleFilterChange('status', value)}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Filtrer par statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                                    <SelectItem value="draft">Brouillon</SelectItem>
                                                    <SelectItem value="open">Ouverte</SelectItem>
                                                    <SelectItem value="closed">Fermée</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                                onValueChange={(value) => {
                                                    const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
                                                    setFilters(prev => ({ ...prev, sortBy, sortOrder }))
                                                }}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <ArrowUpDown className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Trier par" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="updatedAt-desc">Modifié le (récent)</SelectItem>
                                                    <SelectItem value="updatedAt-asc">Modifié le (ancien)</SelectItem>
                                                    <SelectItem value="startDate-desc">Date de début (récent)</SelectItem>
                                                    <SelectItem value="startDate-asc">Date de début (ancien)</SelectItem>
                                                    <SelectItem value="endDate-desc">Date de fin (récent)</SelectItem>
                                                    <SelectItem value="endDate-asc">Date de fin (ancien)</SelectItem>
                                                    <SelectItem value="xpReward-desc">XP (décroissant)</SelectItem>
                                                    <SelectItem value="xpReward-asc">XP (croissant)</SelectItem>
                                                    <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>XP</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Date de début</TableHead>
                                                <TableHead>Date de fin</TableHead>
                                                <TableHead>Assignations</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {quests.map((quest) => (
                                                <TableRow key={quest._id}>
                                                    <TableCell className="font-medium">{quest.name}</TableCell>
                                                    <TableCell>{quest.description}</TableCell>
                                                    <TableCell>{quest.xpReward}</TableCell>
                                                    <TableCell>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${quest.status === "open" ? "bg-green-100 text-green-800" :
                                                            quest.status === "closed" ? "bg-red-100 text-red-800" :
                                                                "bg-yellow-100 text-yellow-800"
                                                            }`}>
                                                            {quest.status === "open" ? "Ouverte" :
                                                                quest.status === "closed" ? "Fermée" : "Brouillon"}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>{quest.startDate ? new Date(quest.startDate).toLocaleDateString() : '-'}</TableCell>
                                                    <TableCell>{quest.endDate ? new Date(quest.endDate).toLocaleDateString() : '-'}</TableCell>
                                                    <TableCell>
                                                        {(!quest.assignedUsers?.length && !quest.assignedGroups?.length) ? (
                                                            <span className="text-muted-foreground">Tous</span>
                                                        ) : (
                                                            <div className="flex flex-col gap-1">
                                                                {quest.assignedUsers && quest.assignedUsers.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {quest.assignedUsers.map(userId => {
                                                                            const user = users.find(u => u._id === userId)
                                                                            return user ? (
                                                                                <div key={userId} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                    <Avatar className="h-4 w-4">
                                                                                        <AvatarImage src={user.avatar} />
                                                                                        <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                    </Avatar>
                                                                                    <span className="text-xs">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                                </div>
                                                                            ) : null
                                                                        })}
                                                                    </div>
                                                                )}
                                                                {quest.assignedGroups && quest.assignedGroups.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {quest.assignedGroups.map(groupId => {
                                                                            const group = groups.find(g => g._id === groupId)
                                                                            return group ? (
                                                                                <div key={groupId} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                    <span className="text-xs">{group.name}</span>
                                                                                </div>
                                                                            ) : null
                                                                        })}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Dialog open={isEditOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedQuest(quest)
                                                                    setSelectedUsers(users.filter(user => quest.assignedUsers?.includes(user._id)))
                                                                    setSelectedGroups(groups.filter(group => quest.assignedGroups?.includes(group._id)))
                                                                } else {
                                                                    setSelectedQuest(null)
                                                                    setSelectedUsers([])
                                                                    setSelectedGroups([])
                                                                }
                                                                setIsEditOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Modifier la quête</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations de la quête.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-name">Nom</Label>
                                                                            <Input
                                                                                id="edit-name"
                                                                                value={selectedQuest?.name || ''}
                                                                                onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, name: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-description">Description</Label>
                                                                            <Textarea
                                                                                id="edit-description"
                                                                                value={selectedQuest?.description || ''}
                                                                                onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, description: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-xpReward">XP</Label>
                                                                            <Input
                                                                                id="edit-xpReward"
                                                                                type="number"
                                                                                min={1}
                                                                                value={selectedQuest?.xpReward || 1}
                                                                                onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, xpReward: Math.max(1, parseInt(e.target.value) || 1) } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Badge</Label>
                                                                            {selectedBadge ? (
                                                                                <div className="flex items-center gap-2 p-2 border rounded-md">
                                                                                    <Image
                                                                                        src={selectedBadge.imageUrl || "/badge.png"}
                                                                                        alt={selectedBadge.name}
                                                                                        width={24}
                                                                                        height={24}
                                                                                        className="rounded-full object-cover"
                                                                                        unoptimized={!!selectedBadge.imageUrl}
                                                                                    />
                                                                                    <span className="flex-1">{selectedBadge.name}</span>
                                                                                    <Button
                                                                                        variant="ghost"
                                                                                        size="icon"
                                                                                        onClick={() => {
                                                                                            setSelectedBadge(null)
                                                                                            setSelectedQuest(selectedQuest ? { ...selectedQuest, badgeReward: undefined } : null)
                                                                                        }}
                                                                                    >
                                                                                        <X className="h-4 w-4" />
                                                                                    </Button>
                                                                                </div>
                                                                            ) : (
                                                                                <Popover open={editBadgeSearch} onOpenChange={setEditBadgeSearch}>
                                                                                    <PopoverTrigger asChild>
                                                                                        <Button variant="outline" className="w-full justify-start">
                                                                                            <Plus className="mr-2 h-4 w-4" />
                                                                                            Ajouter un badge
                                                                                        </Button>
                                                                                    </PopoverTrigger>
                                                                                    <PopoverContent className="w-[400px] p-0">
                                                                                        <Command>
                                                                                            <CommandInput placeholder="Rechercher un badge..." />
                                                                                            <CommandEmpty>Aucun badge trouvé.</CommandEmpty>
                                                                                            <CommandGroup>
                                                                                                {badges.map((badge) => (
                                                                                                    <CommandItem
                                                                                                        key={badge._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedBadge(badge)
                                                                                                            setSelectedQuest(selectedQuest ? { ...selectedQuest, badgeReward: badge._id } : null)
                                                                                                            setEditBadgeSearch(false)
                                                                                                        }}
                                                                                                    >
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <Image
                                                                                                                src={badge.imageUrl || "/badge.png"}
                                                                                                                alt={badge.name}
                                                                                                                width={24}
                                                                                                                height={24}
                                                                                                                className="rounded-full object-cover"
                                                                                                                unoptimized={!!badge.imageUrl}
                                                                                                            />
                                                                                                            <span>{badge.name}</span>
                                                                                                        </div>
                                                                                                    </CommandItem>
                                                                                                ))}
                                                                                            </CommandGroup>
                                                                                        </Command>
                                                                                    </PopoverContent>
                                                                                </Popover>
                                                                            )}
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-status">Statut</Label>
                                                                            <Select
                                                                                value={selectedQuest?.status || 'open'}
                                                                                onValueChange={(value) => setSelectedQuest(selectedQuest ? { ...selectedQuest, status: value as Quest['status'] } : null)}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner un statut" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value="draft">Brouillon</SelectItem>
                                                                                    <SelectItem value="open">Ouverte</SelectItem>
                                                                                    <SelectItem value="closed">Fermée</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-startDate">Date de début</Label>
                                                                            <Input
                                                                                id="edit-startDate"
                                                                                type="date"
                                                                                value={selectedQuest?.startDate ? new Date(selectedQuest.startDate).toISOString().split('T')[0] : ''}
                                                                                onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, startDate: e.target.value } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-endDate">Date de fin</Label>
                                                                            <Input
                                                                                id="edit-endDate"
                                                                                type="date"
                                                                                value={selectedQuest?.endDate ? new Date(selectedQuest.endDate).toISOString().split('T')[0] : ''}
                                                                                onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, endDate: e.target.value } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Utilisateurs assignés</Label>
                                                                            <div className="flex flex-wrap gap-2 mb-2">
                                                                                {selectedUsers.map((user) => (
                                                                                    <div key={user._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                        <Avatar className="h-4 w-4">
                                                                                            <AvatarImage src={user.avatar} />
                                                                                            <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                        </Avatar>
                                                                                        <span className="text-sm">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                                        <Button
                                                                                            variant="ghost"
                                                                                            size="icon"
                                                                                            className="h-4 w-4 ml-1"
                                                                                            onClick={() => setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))}
                                                                                        >
                                                                                            <X className="h-3 w-3" />
                                                                                        </Button>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                            <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                                                <PopoverTrigger asChild>
                                                                                    <Button variant="outline" className="w-full justify-start">
                                                                                        <Plus className="mr-2 h-4 w-4" />
                                                                                        Ajouter un utilisateur
                                                                                    </Button>
                                                                                </PopoverTrigger>
                                                                                <PopoverContent className="w-[400px] p-0">
                                                                                    <Command>
                                                                                        <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                        <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                        <CommandGroup>
                                                                                            {users
                                                                                                .filter(user => !selectedUsers.some(selected => selected._id === user._id))
                                                                                                .map((user) => (
                                                                                                    <CommandItem
                                                                                                        key={user._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedUsers([...selectedUsers, user])
                                                                                                            setOpenUserSearch(false)
                                                                                                        }}
                                                                                                    >
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <Avatar className="h-6 w-6">
                                                                                                                <AvatarImage src={user.avatar} />
                                                                                                                <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                                            </Avatar>
                                                                                                            <div className="flex flex-col">
                                                                                                                <span>{user.firstname + " " + user.lastname || 'Utilisateur'}</span>
                                                                                                                <span className="text-xs text-muted-foreground">{user.email || ''}</span>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </CommandItem>
                                                                                                ))}
                                                                                        </CommandGroup>
                                                                                    </Command>
                                                                                </PopoverContent>
                                                                            </Popover>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Groupes assignés</Label>
                                                                            <div className="flex flex-wrap gap-2 mb-2">
                                                                                {selectedGroups.map((group) => (
                                                                                    <div key={group._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                        <span className="text-sm">{group.name}</span>
                                                                                        <Button
                                                                                            variant="ghost"
                                                                                            size="icon"
                                                                                            className="h-4 w-4 ml-1"
                                                                                            onClick={() => setSelectedGroups(selectedGroups.filter(g => g._id !== group._id))}
                                                                                        >
                                                                                            <X className="h-3 w-3" />
                                                                                        </Button>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                            <Popover open={openGroupSearch} onOpenChange={setOpenGroupSearch}>
                                                                                <PopoverTrigger asChild>
                                                                                    <Button variant="outline" className="w-full justify-start">
                                                                                        <Plus className="mr-2 h-4 w-4" />
                                                                                        Ajouter un groupe
                                                                                    </Button>
                                                                                </PopoverTrigger>
                                                                                <PopoverContent className="w-[400px] p-0">
                                                                                    <Command>
                                                                                        <CommandInput placeholder="Rechercher un groupe..." />
                                                                                        <CommandEmpty>Aucun groupe trouvé.</CommandEmpty>
                                                                                        <CommandGroup>
                                                                                            {groups
                                                                                                .filter(group => !selectedGroups.some(selected => selected._id === group._id))
                                                                                                .map((group) => (
                                                                                                    <CommandItem
                                                                                                        key={group._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedGroups([...selectedGroups, group])
                                                                                                            setOpenGroupSearch(false)
                                                                                                        }}
                                                                                                    >
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <div className="flex flex-col">
                                                                                                                <span>{group.name}</span>
                                                                                                                {group.description && (
                                                                                                                    <span className="text-xs text-muted-foreground">{group.description}</span>
                                                                                                                )}
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </CommandItem>
                                                                                                ))}
                                                                                        </CommandGroup>
                                                                                    </Command>
                                                                                </PopoverContent>
                                                                            </Popover>
                                                                        </div>
                                                                        <div className="flex justify-end gap-2">
                                                                            <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                                                                                Annuler
                                                                            </Button>
                                                                            <Button type="submit">
                                                                                Enregistrer
                                                                            </Button>
                                                                        </div>
                                                                    </form>
                                                                </DialogContent>
                                                            </Dialog>
                                                            <Dialog open={isDeleteOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedQuest(quest)
                                                                } else {
                                                                    setSelectedQuest(null)
                                                                }
                                                                setIsDeleteOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Supprimer la quête</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer cette quête ? Cette action est irréversible.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <DialogFooter>
                                                                        <Button type="button" variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                                                            Annuler
                                                                        </Button>
                                                                        <Button type="button" variant="destructive" onClick={handleDelete}>
                                                                            Supprimer
                                                                        </Button>
                                                                    </DialogFooter>
                                                                </DialogContent>
                                                            </Dialog>
                                                            <Dialog open={isCompleteOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedQuest(quest)
                                                                } else {
                                                                    setSelectedUsers([])
                                                                }
                                                                setIsCompleteOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Check className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Compléter la quête</DialogTitle>
                                                                        <DialogDescription>
                                                                            Sélectionnez les utilisateurs qui ont complété cette quête.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <div className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label>Utilisateurs</Label>
                                                                            <div className="flex flex-wrap gap-2 mb-2">
                                                                                {selectedUsers.map((user) => (
                                                                                    <div key={user._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                        <Avatar className="h-4 w-4">
                                                                                            <AvatarImage src={user.avatar} />
                                                                                            <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                        </Avatar>
                                                                                        <span className="text-sm">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                                        <Button
                                                                                            variant="ghost"
                                                                                            size="icon"
                                                                                            className="h-4 w-4 ml-1"
                                                                                            onClick={() => setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))}
                                                                                        >
                                                                                            <X className="h-3 w-3" />
                                                                                        </Button>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                            <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                                                <PopoverTrigger asChild>
                                                                                    <Button variant="outline" className="w-full justify-start">
                                                                                        <Plus className="mr-2 h-4 w-4" />
                                                                                        Ajouter un utilisateur
                                                                                    </Button>
                                                                                </PopoverTrigger>
                                                                                <PopoverContent className="w-[400px] p-0">
                                                                                    <Command>
                                                                                        <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                        <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                        <CommandGroup>
                                                                                            {users
                                                                                                .filter(user => !selectedUsers.some(selected => selected._id === user._id))
                                                                                                .map((user) => (
                                                                                                    <CommandItem
                                                                                                        key={user._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedUsers([...selectedUsers, user])
                                                                                                            setOpenUserSearch(false)
                                                                                                        }}
                                                                                                    >
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <Avatar className="h-6 w-6">
                                                                                                                <AvatarImage src={user.avatar} />
                                                                                                                <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                                            </Avatar>
                                                                                                            <div className="flex flex-col">
                                                                                                                <span>{user.firstname + " " + user.lastname || 'Utilisateur'}</span>
                                                                                                                <span className="text-xs text-muted-foreground">{user.email || ''}</span>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </CommandItem>
                                                                                                ))}
                                                                                        </CommandGroup>
                                                                                    </Command>
                                                                                </PopoverContent>
                                                                            </Popover>
                                                                        </div>
                                                                    </div>
                                                                    <DialogFooter>
                                                                        <Button type="button" variant="outline" onClick={() => setIsCompleteOpen(false)}>
                                                                            Annuler
                                                                        </Button>
                                                                        <Button type="button" onClick={handleCompleteQuest} disabled={selectedUsers.length === 0}>
                                                                            Valider la quête
                                                                        </Button>
                                                                    </DialogFooter>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                    <Pagination
                                        pagination={pagination}
                                        onPageChange={handlePageChange}
                                        onItemsPerPageChange={handleItemsPerPageChange}
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        </div>
    )
} 