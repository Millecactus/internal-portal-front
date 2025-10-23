'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, X } from "lucide-react"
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
import { Pagination, PaginationData } from "@/components/ui/pagination"
import { Search, ArrowUpDown } from "lucide-react"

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
    description: string
    users: User[]
    createdAt: string
    updatedAt: string
}

interface GroupResponse {
    data: Group[]
    pagination: PaginationData
}

interface NewGroup {
    name: string
    description: string
    users: User[]
}

export default function AdminGroupsPage() {
    const [groups, setGroups] = React.useState<Group[]>([])
    const [users, setUsers] = React.useState<User[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedGroup, setSelectedGroup] = React.useState<Group | null>(null)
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
        sortBy: 'updatedAt' as 'updatedAt' | 'name',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newGroup, setNewGroup] = React.useState<NewGroup>({
        name: '',
        description: '',
        users: []
    })
    const [openUserSearch, setOpenUserSearch] = React.useState(false)

    React.useEffect(() => {
        const fetchGroups = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/group-admin?${queryParams.toString()}`)
                const data: GroupResponse = await response.json()
                setGroups(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des groupes:', error)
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

        fetchGroups()
        fetchUsers()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const groupToCreate = {
                name: newGroup.name,
                description: newGroup.description,
                users: newGroup.users.map(user => user._id)
            }
            const response = await fetchAPI('/group-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(groupToCreate),
            })
            if (response.ok) {
                const data = await response.json()
                setGroups([data, ...groups])
                setIsOpen(false)
                setNewGroup({
                    name: '',
                    description: '',
                    users: []
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création du groupe:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedGroup) return

        try {
            const groupToUpdate = {
                name: selectedGroup.name,
                description: selectedGroup.description,
                users: selectedGroup.users.map(user => user._id)
            }
            const response = await fetchAPI(`/group-admin/${selectedGroup._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(groupToUpdate),
            })
            if (response.ok) {
                const data = await response.json()
                setGroups(groups.map(group => group._id === data._id ? data : group))
                setIsEditOpen(false)
                setSelectedGroup(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du groupe:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedGroup) return

        try {
            const response = await fetchAPI(`/group-admin/${selectedGroup._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setGroups(groups.filter(group => group._id !== selectedGroup._id))
                setIsDeleteOpen(false)
                setSelectedGroup(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du groupe:', error)
        }
    }

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, currentPage: newPage }))
    }

    const handleItemsPerPageChange = (value: string) => {
        setPagination(prev => ({
            ...prev,
            itemsPerPage: parseInt(value),
            currentPage: 1
        }))
    }

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
        setPagination(prev => ({ ...prev, currentPage: 1 }))
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_GROUPS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des groupes", href: "/admin/groups" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des groupes</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau groupe
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau groupe</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouveau groupe.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Nom</Label>
                                                    <Input
                                                        id="name"
                                                        value={newGroup.name}
                                                        onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newGroup.description}
                                                        onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Membres</Label>
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {newGroup.users.map((user) => (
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
                                                                    onClick={() => setNewGroup({ ...newGroup, users: newGroup.users.filter(u => u._id !== user._id) })}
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
                                                                Ajouter un membre
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[400px] p-0">
                                                            <Command>
                                                                <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                <CommandGroup>
                                                                    {users
                                                                        .filter(user => !newGroup.users.some(member => member._id === user._id))
                                                                        .map((user) => (
                                                                            <CommandItem
                                                                                key={user._id}
                                                                                onSelect={() => {
                                                                                    setNewGroup({ ...newGroup, users: [...newGroup.users, user] })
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
                                                    placeholder="Rechercher un groupe..."
                                                    value={filters.search}
                                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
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
                                                <TableHead>Membres</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {groups.map((group) => (
                                                <TableRow key={group._id}>
                                                    <TableCell className="font-medium">{group.name}</TableCell>
                                                    <TableCell>{group.description}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-2">
                                                            {group.users?.map((user) => (
                                                                <div key={user._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                    <Avatar className="h-4 w-4">
                                                                        <AvatarImage src={user.avatar} />
                                                                        <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                    </Avatar>
                                                                    <span className="text-sm">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Dialog open={isEditOpen && selectedGroup?._id === group._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedGroup(group)
                                                                } else {
                                                                    setSelectedGroup(null)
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
                                                                        <DialogTitle>Modifier le groupe</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations du groupe.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-name">Nom</Label>
                                                                            <Input
                                                                                id="edit-name"
                                                                                value={selectedGroup?.name || ''}
                                                                                onChange={(e) => setSelectedGroup(selectedGroup ? { ...selectedGroup, name: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-description">Description</Label>
                                                                            <Textarea
                                                                                id="edit-description"
                                                                                value={selectedGroup?.description || ''}
                                                                                onChange={(e) => setSelectedGroup(selectedGroup ? { ...selectedGroup, description: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Membres</Label>
                                                                            <div className="flex flex-wrap gap-2 mb-2">
                                                                                {selectedGroup?.users.map((user) => (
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
                                                                                            onClick={() => setSelectedGroup(selectedGroup ? { ...selectedGroup, users: selectedGroup.users.filter(u => u._id !== user._id) } : null)}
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
                                                                                        Ajouter un membre
                                                                                    </Button>
                                                                                </PopoverTrigger>
                                                                                <PopoverContent className="w-[400px] p-0">
                                                                                    <Command>
                                                                                        <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                        <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                        <CommandGroup>
                                                                                            {users
                                                                                                .filter(user => !selectedGroup?.users.some(member => member._id === user._id))
                                                                                                .map((user) => (
                                                                                                    <CommandItem
                                                                                                        key={user._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedGroup(selectedGroup ? { ...selectedGroup, users: [...selectedGroup.users, user] } : null)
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
                                                            <Dialog open={isDeleteOpen && selectedGroup?._id === group._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedGroup(group)
                                                                } else {
                                                                    setSelectedGroup(null)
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
                                                                        <DialogTitle>Supprimer le groupe</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer ce groupe ? Cette action est irréversible.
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
                </AuthGuard>
            </SidebarProvider>
        </div>
    )
}
