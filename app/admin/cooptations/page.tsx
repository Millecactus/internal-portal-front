'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown } from "lucide-react"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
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

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
    avatar?: string
}

interface Cooptation {
    _id: string
    cooptationUserId: string
    lastname: string
    firstname: string
    email: string
    phone: string
    linkedinUrl: string
    note: string
    status: CooptationStatus
}

interface CooptationResponse {
    data: Cooptation[]
    pagination: PaginationData
}

enum CooptationStatus {
    Sent = 'Sent',
    Processing = 'Processing',
    KO = 'KO',
    Hired = 'Hired'
}

export default function AdminCooptationsPage() {
    const [cooptations, setCooptations] = React.useState<Cooptation[]>([])
    const [users, setUsers] = React.useState<User[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedCooptation, setSelectedCooptation] = React.useState<Cooptation | null>(null)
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
        status: 'all' as 'all' | CooptationStatus,
        sortBy: 'updatedAt' as keyof Cooptation,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [openUserSearch, setOpenUserSearch] = React.useState(false)
    const [editUserSearch, setEditUserSearch] = React.useState(false)
    const [newCooptation, setNewCooptation] = React.useState({
        cooptationUserId: '',
        lastname: '',
        firstname: '',
        email: '',
        phone: '',
        linkedinUrl: '',
        note: '',
        status: CooptationStatus.Sent
    })

    React.useEffect(() => {
        const fetchCooptations = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status !== 'all' && { status: filters.status }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/cooptation-admin?${queryParams.toString()}`)
                const data: CooptationResponse = await response.json()
                setCooptations(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des cooptations:', error)
            }
        }

        const fetchUsers = async () => {
            try {
                const response = await fetchAPI('/cooptation-admin/autocomplete-users')
                const data = await response.json()
                setUsers(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des utilisateurs:', error)
            }
        }

        fetchCooptations()
        fetchUsers()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/cooptation-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCooptation),
            })
            if (response.ok) {
                const data = await response.json()
                setCooptations([data, ...cooptations])
                setIsOpen(false)
                setNewCooptation({
                    cooptationUserId: '',
                    lastname: '',
                    firstname: '',
                    email: '',
                    phone: '',
                    linkedinUrl: '',
                    note: '',
                    status: CooptationStatus.Sent
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de la cooptation:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedCooptation) return

        try {
            const response = await fetchAPI(`/cooptation-admin/${selectedCooptation._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedCooptation),
            })
            if (response.ok) {
                const data = await response.json()
                setCooptations(cooptations.map(cooptation => cooptation._id === data._id ? data : cooptation))
                setIsEditOpen(false)
                setSelectedCooptation(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la cooptation:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedCooptation) return

        try {
            const response = await fetchAPI(`/cooptation-admin/${selectedCooptation._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setCooptations(cooptations.filter(cooptation => cooptation._id !== selectedCooptation._id))
                setIsDeleteOpen(false)
                setSelectedCooptation(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de la cooptation:', error)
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

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFilterChange('search', e.target.value)
    }

    const handleStatusChange = (value: string) => {
        handleFilterChange('status', value as 'all' | CooptationStatus)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    const filteredCooptations = React.useMemo(() => {
        return cooptations
            .filter(cooptation => {
                const matchesSearch = filters.search === '' ||
                    cooptation.firstname.toLowerCase().includes(filters.search.toLowerCase()) ||
                    cooptation.lastname.toLowerCase().includes(filters.search.toLowerCase()) ||
                    cooptation.email.toLowerCase().includes(filters.search.toLowerCase());

                const matchesStatus = filters.status === 'all' || cooptation.status === filters.status;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) => {
                const aValue = a[filters.sortBy];
                const bValue = b[filters.sortBy];

                if (filters.sortOrder === 'asc') {
                    return aValue > bValue ? 1 : -1;
                } else {
                    return aValue < bValue ? 1 : -1;
                }
            });
    }, [cooptations, filters]);

    const getStatusLabel = (status: CooptationStatus) => {
        switch (status) {
            case CooptationStatus.Sent:
                return 'Envoyé'
            case CooptationStatus.Processing:
                return 'En cours'
            case CooptationStatus.KO:
                return 'KO'
            case CooptationStatus.Hired:
                return 'Embauché'
            default:
                return status
        }
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_COOPTATIONS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des cooptations", href: "/admin/cooptations" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des cooptations</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvelle cooptation
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Créer une nouvelle cooptation</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer une nouvelle cooptation.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="cooptationUserId">Utilisateur cooptant</Label>
                                                    <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                role="combobox"
                                                                aria-expanded={openUserSearch}
                                                                className="w-full justify-between"
                                                            >
                                                                {newCooptation.cooptationUserId
                                                                    ? users.find((user) => user._id === newCooptation.cooptationUserId)?.firstname + ' ' + users.find((user) => user._id === newCooptation.cooptationUserId)?.lastname
                                                                    : "Sélectionner un utilisateur"}
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-full p-0">
                                                            <Command>
                                                                <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                <CommandGroup>
                                                                    {users.map((user) => (
                                                                        <CommandItem
                                                                            key={user._id}
                                                                            onSelect={() => {
                                                                                setNewCooptation({ ...newCooptation, cooptationUserId: user._id })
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
                                                    <Label htmlFor="lastname">Nom</Label>
                                                    <Input
                                                        id="lastname"
                                                        value={newCooptation.lastname}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, lastname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="firstname">Prénom</Label>
                                                    <Input
                                                        id="firstname"
                                                        value={newCooptation.firstname}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, firstname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">Email</Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={newCooptation.email}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="phone">Téléphone</Label>
                                                    <Input
                                                        id="phone"
                                                        value={newCooptation.phone}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, phone: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="linkedinUrl">URL LinkedIn</Label>
                                                    <Input
                                                        id="linkedinUrl"
                                                        value={newCooptation.linkedinUrl}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, linkedinUrl: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="note">Note</Label>
                                                    <Textarea
                                                        id="note"
                                                        value={newCooptation.note}
                                                        onChange={(e) => setNewCooptation({ ...newCooptation, note: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="status">Statut</Label>
                                                    <Select
                                                        value={newCooptation.status}
                                                        onValueChange={(value) => setNewCooptation({ ...newCooptation, status: value as CooptationStatus })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un statut" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={CooptationStatus.Sent}>Envoyé</SelectItem>
                                                            <SelectItem value={CooptationStatus.Processing}>En cours</SelectItem>
                                                            <SelectItem value={CooptationStatus.KO}>KO</SelectItem>
                                                            <SelectItem value={CooptationStatus.Hired}>Embauché</SelectItem>
                                                        </SelectContent>
                                                    </Select>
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
                                                    placeholder="Rechercher une cooptation..."
                                                    className="pl-8"
                                                    value={filters.search}
                                                    onChange={handleSearchChange}
                                                />
                                            </div>
                                            <Select
                                                value={filters.status}
                                                onValueChange={handleStatusChange}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Filtrer par statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                                    <SelectItem value={CooptationStatus.Sent}>Envoyé</SelectItem>
                                                    <SelectItem value={CooptationStatus.Processing}>En cours</SelectItem>
                                                    <SelectItem value={CooptationStatus.KO}>KO</SelectItem>
                                                    <SelectItem value={CooptationStatus.Hired}>Embauché</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                                onValueChange={handleSortByChange}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <ArrowUpDown className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Trier par" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="updatedAt-desc">Modifié le (récent)</SelectItem>
                                                    <SelectItem value="updatedAt-asc">Modifié le (ancien)</SelectItem>
                                                    <SelectItem value="lastname-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="lastname-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="firstname-desc">Prénom (Z-A)</SelectItem>
                                                    <SelectItem value="firstname-asc">Prénom (A-Z)</SelectItem>
                                                    <SelectItem value="email-desc">Email (Z-A)</SelectItem>
                                                    <SelectItem value="email-asc">Email (A-Z)</SelectItem>
                                                    <SelectItem value="status-desc">Statut (Z-A)</SelectItem>
                                                    <SelectItem value="status-asc">Statut (A-Z)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Prénom</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Téléphone</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredCooptations
                                                .slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage)
                                                .map((cooptation) => (
                                                    <TableRow key={cooptation._id}>
                                                        <TableCell className="font-medium">{cooptation.lastname}</TableCell>
                                                        <TableCell>{cooptation.firstname}</TableCell>
                                                        <TableCell>{cooptation.email}</TableCell>
                                                        <TableCell>{cooptation.phone}</TableCell>
                                                        <TableCell>{getStatusLabel(cooptation.status)}</TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <Dialog open={isEditOpen && selectedCooptation?._id === cooptation._id} onOpenChange={(open) => {
                                                                    if (open) {
                                                                        setSelectedCooptation(cooptation)
                                                                    } else {
                                                                        setSelectedCooptation(null)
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
                                                                            <DialogTitle>Modifier la cooptation</DialogTitle>
                                                                            <DialogDescription>
                                                                                Modifiez les informations de la cooptation.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <form onSubmit={handleEdit} className="space-y-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-cooptationUserId">Utilisateur cooptant</Label>
                                                                                <Popover open={editUserSearch} onOpenChange={setEditUserSearch}>
                                                                                    <PopoverTrigger asChild>
                                                                                        <Button
                                                                                            variant="outline"
                                                                                            role="combobox"
                                                                                            aria-expanded={editUserSearch}
                                                                                            className="w-full justify-between"
                                                                                        >
                                                                                            {selectedCooptation?.cooptationUserId
                                                                                                ? users.find((user) => user._id === selectedCooptation.cooptationUserId)?.firstname + ' ' + users.find((user) => user._id === selectedCooptation.cooptationUserId)?.lastname
                                                                                                : "Sélectionner un utilisateur"}
                                                                                        </Button>
                                                                                    </PopoverTrigger>
                                                                                    <PopoverContent className="w-full p-0">
                                                                                        <Command>
                                                                                            <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                            <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                            <CommandGroup>
                                                                                                {users.map((user) => (
                                                                                                    <CommandItem
                                                                                                        key={user._id}
                                                                                                        onSelect={() => {
                                                                                                            setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, cooptationUserId: user._id } : null)
                                                                                                            setEditUserSearch(false)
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
                                                                                <Label htmlFor="edit-lastname">Nom</Label>
                                                                                <Input
                                                                                    id="edit-lastname"
                                                                                    value={selectedCooptation?.lastname || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, lastname: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-firstname">Prénom</Label>
                                                                                <Input
                                                                                    id="edit-firstname"
                                                                                    value={selectedCooptation?.firstname || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, firstname: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-email">Email</Label>
                                                                                <Input
                                                                                    id="edit-email"
                                                                                    type="email"
                                                                                    value={selectedCooptation?.email || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, email: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-phone">Téléphone</Label>
                                                                                <Input
                                                                                    id="edit-phone"
                                                                                    value={selectedCooptation?.phone || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, phone: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-linkedinUrl">URL LinkedIn</Label>
                                                                                <Input
                                                                                    id="edit-linkedinUrl"
                                                                                    value={selectedCooptation?.linkedinUrl || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, linkedinUrl: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-note">Note</Label>
                                                                                <Textarea
                                                                                    id="edit-note"
                                                                                    value={selectedCooptation?.note || ''}
                                                                                    onChange={(e) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, note: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-status">Statut</Label>
                                                                                <Select
                                                                                    value={selectedCooptation?.status || CooptationStatus.Sent}
                                                                                    onValueChange={(value) => setSelectedCooptation(selectedCooptation ? { ...selectedCooptation, status: value as CooptationStatus } : null)}
                                                                                >
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Sélectionner un statut" />
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        <SelectItem value={CooptationStatus.Sent}>Envoyé</SelectItem>
                                                                                        <SelectItem value={CooptationStatus.Processing}>En cours</SelectItem>
                                                                                        <SelectItem value={CooptationStatus.KO}>KO</SelectItem>
                                                                                        <SelectItem value={CooptationStatus.Hired}>Embauché</SelectItem>
                                                                                    </SelectContent>
                                                                                </Select>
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
                                                                <Dialog open={isDeleteOpen && selectedCooptation?._id === cooptation._id} onOpenChange={(open: boolean) => {
                                                                    if (open) {
                                                                        setSelectedCooptation(cooptation)
                                                                    } else {
                                                                        setSelectedCooptation(null)
                                                                    }
                                                                    setIsDeleteOpen(open)
                                                                }}>
                                                                    <DialogTrigger asChild>
                                                                        <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700">
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <DialogContent>
                                                                        <DialogHeader>
                                                                            <DialogTitle>Supprimer la cooptation</DialogTitle>
                                                                            <DialogDescription>
                                                                                Êtes-vous sûr de vouloir supprimer cette cooptation ? Cette action est irréversible.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <DialogFooter>
                                                                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                                                                Annuler
                                                                            </Button>
                                                                            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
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