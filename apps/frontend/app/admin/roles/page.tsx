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
import { Pagination, PaginationData } from "@/components/ui/pagination"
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
import { Badge } from "@/components/ui/badge"

interface Permission {
    _id: string
    name: string
    description?: string
}

interface Role {
    _id: string
    name: string
    permissions: Permission[]
}

interface RoleResponse {
    data: Role[]
    pagination: PaginationData
}

export default function AdminRolesPage() {
    const [roles, setRoles] = React.useState<Role[]>([])
    const [permissions, setPermissions] = React.useState<Permission[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isNewPermissionOpen, setIsNewPermissionOpen] = React.useState(false)
    const [selectedRole, setSelectedRole] = React.useState<Role | null>(null)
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
    const [newRole, setNewRole] = React.useState({
        name: '',
        permissions: [] as Permission[]
    })
    const [newPermission, setNewPermission] = React.useState({
        name: '',
        description: ''
    })
    const [openPermissionSearch, setOpenPermissionSearch] = React.useState(false)
    const [editPermissionSearch, setEditPermissionSearch] = React.useState(false)
    const [searchQuery, setSearchQuery] = React.useState("")
    const [editSearchQuery, setEditSearchQuery] = React.useState("")
    const [isLoadingPermissions, setIsLoadingPermissions] = React.useState(false)

    // Fonction pour récupérer les permissions avec recherche
    const fetchPermissions = React.useCallback(async (search: string = '', limit: number = 10) => {
        try {
            setIsLoadingPermissions(true)
            const queryParams = new URLSearchParams({
                limit: limit.toString(),
                ...(search && { search })
            })
            const response = await fetchAPI(`/role-admin/autocomplete-permissions?${queryParams.toString()}`)
            const data = await response.json()
            setPermissions(data)
        } catch (error) {
            console.error('Erreur lors de la récupération des permissions:', error)
        } finally {
            setIsLoadingPermissions(false)
        }
    }, [])

    React.useEffect(() => {
        const fetchRoles = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/role-admin?${queryParams.toString()}`)
                const data: RoleResponse = await response.json()
                setRoles(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des rôles:', error)
            }
        }

        fetchRoles()
        fetchPermissions()
    }, [pagination.currentPage, pagination.itemsPerPage, filters, fetchPermissions])

    // Charger les permissions initiales quand les popovers s'ouvrent
    React.useEffect(() => {
        if (openPermissionSearch || editPermissionSearch) {
            fetchPermissions('', 20) // Charger les 20 premières permissions
        }
    }, [openPermissionSearch, editPermissionSearch, fetchPermissions])

    // Debounce pour la recherche des permissions
    React.useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (openPermissionSearch || editPermissionSearch) {
                const currentSearch = openPermissionSearch ? searchQuery : editSearchQuery
                fetchPermissions(currentSearch, 20) // Augmenter la limite pour plus de résultats
            }
        }, 300) // 300ms de debounce

        return () => clearTimeout(timeoutId)
    }, [searchQuery, editSearchQuery, openPermissionSearch, editPermissionSearch, fetchPermissions])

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/role-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newRole),
            })
            if (response.ok) {
                const data = await response.json()
                setRoles([data, ...roles])
                setIsOpen(false)
                setNewRole({ name: '', permissions: [] })
            }
        } catch (error) {
            console.error('Erreur lors de la création du rôle:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedRole) return

        try {
            const response = await fetchAPI(`/role-admin/${selectedRole._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedRole),
            })
            if (response.ok) {
                const updatedRole = await response.json()
                const updatedRoleWithFullPermissions = {
                    ...updatedRole,
                    permissions: selectedRole.permissions
                }
                setRoles(roles.map(role =>
                    role._id === updatedRole._id ? updatedRoleWithFullPermissions : role
                ))
                setIsEditOpen(false)
                setSelectedRole(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du rôle:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedRole) return

        try {
            const response = await fetchAPI(`/role-admin/${selectedRole._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setRoles(roles.filter(role => role._id !== selectedRole._id))
                setIsDeleteOpen(false)
                setSelectedRole(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du rôle:', error)
        }
    }

    const handleNewPermissionSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/role-admin/permissions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newPermission),
            })
            if (response.ok) {
                const data = await response.json()
                setPermissions([...permissions, data])
                setIsNewPermissionOpen(false)
                setNewPermission({ name: '', description: '' })
            } else {
                const error = await response.json()
                alert(error.error || 'Erreur lors de la création de la permission')
            }
        } catch (error) {
            console.error('Erreur lors de la création de la permission:', error)
            alert('Erreur lors de la création de la permission')
        }
    }


    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ROLES_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des rôles", href: "/admin/roles" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des rôles</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau rôle
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau rôle</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouveau rôle.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Nom</Label>
                                                    <Input
                                                        id="name"
                                                        value={newRole.name}
                                                        onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Permissions</Label>
                                                    <Popover open={openPermissionSearch} onOpenChange={setOpenPermissionSearch}>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                role="combobox"
                                                                aria-expanded={openPermissionSearch}
                                                                className="w-full justify-between"
                                                            >
                                                                Ajouter une permission
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-full p-0">
                                                            <Command>
                                                                <CommandInput
                                                                    placeholder="Rechercher une permission..."
                                                                    value={searchQuery}
                                                                    onValueChange={setSearchQuery}
                                                                />
                                                                <CommandEmpty>
                                                                    {isLoadingPermissions ? "Recherche en cours..." : "Aucune permission trouvée."}
                                                                </CommandEmpty>
                                                                <CommandGroup>
                                                                    <CommandItem
                                                                        onSelect={() => {
                                                                            setIsNewPermissionOpen(true)
                                                                            setOpenPermissionSearch(false)
                                                                        }}
                                                                        className="text-primary"
                                                                    >
                                                                        <Plus className="mr-2 h-4 w-4" />
                                                                        Créer une nouvelle permission
                                                                    </CommandItem>
                                                                    {permissions.map((permission) => (
                                                                        <CommandItem
                                                                            key={permission._id}
                                                                            onSelect={() => {
                                                                                if (!newRole.permissions.some(p => p._id === permission._id)) {
                                                                                    setNewRole({
                                                                                        ...newRole,
                                                                                        permissions: [...newRole.permissions, permission]
                                                                                    })
                                                                                }
                                                                                setOpenPermissionSearch(false)
                                                                            }}
                                                                        >
                                                                            <div className="flex flex-col">
                                                                                <span>{permission.name}</span>
                                                                                {permission.description && (
                                                                                    <span className="text-xs text-muted-foreground">
                                                                                        {permission.description}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </CommandItem>
                                                                    ))}
                                                                </CommandGroup>
                                                            </Command>
                                                        </PopoverContent>
                                                    </Popover>
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        {newRole.permissions.map((permission) => (
                                                            <Badge
                                                                key={permission._id}
                                                                variant="secondary"
                                                                className="flex items-center gap-1"
                                                            >
                                                                {permission.name}
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-4 w-4"
                                                                    onClick={() => {
                                                                        setNewRole({
                                                                            ...newRole,
                                                                            permissions: newRole.permissions.filter(p => p._id !== permission._id)
                                                                        })
                                                                    }}
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                </Button>
                                                            </Badge>
                                                        ))}
                                                    </div>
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
                                                    placeholder="Rechercher un rôle..."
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
                                                <TableHead>Permissions</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {roles.map((role) => (
                                                <TableRow key={role._id}>
                                                    <TableCell className="font-medium">{role.name}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-2">
                                                            {role.permissions.map((permission) => (
                                                                <Badge key={permission._id} variant="secondary">
                                                                    {permission.name}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Dialog open={isEditOpen && selectedRole?._id === role._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedRole(role)
                                                                } else {
                                                                    setSelectedRole(null)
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
                                                                        <DialogTitle>Modifier le rôle</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations du rôle.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-name">Nom</Label>
                                                                            <Input
                                                                                id="edit-name"
                                                                                value={selectedRole?.name || ''}
                                                                                onChange={(e) => setSelectedRole(selectedRole ? { ...selectedRole, name: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Permissions</Label>
                                                                            <Popover open={editPermissionSearch} onOpenChange={setEditPermissionSearch}>
                                                                                <PopoverTrigger asChild>
                                                                                    <Button
                                                                                        variant="outline"
                                                                                        role="combobox"
                                                                                        aria-expanded={editPermissionSearch}
                                                                                        className="w-full justify-between"
                                                                                    >
                                                                                        Ajouter une permission
                                                                                    </Button>
                                                                                </PopoverTrigger>
                                                                                <PopoverContent className="w-full p-0">
                                                                                    <Command>
                                                                                        <CommandInput
                                                                                            placeholder="Rechercher une permission..."
                                                                                            value={editSearchQuery}
                                                                                            onValueChange={setEditSearchQuery}
                                                                                        />
                                                                                        <CommandEmpty>
                                                                                            {isLoadingPermissions ? "Recherche en cours..." : "Aucune permission trouvée."}
                                                                                        </CommandEmpty>
                                                                                        <CommandGroup>
                                                                                            <CommandItem
                                                                                                onSelect={() => {
                                                                                                    setIsNewPermissionOpen(true)
                                                                                                    setEditPermissionSearch(false)
                                                                                                }}
                                                                                                className="text-primary"
                                                                                            >
                                                                                                <Plus className="mr-2 h-4 w-4" />
                                                                                                Créer une nouvelle permission
                                                                                            </CommandItem>
                                                                                            {permissions.map((permission) => (
                                                                                                <CommandItem
                                                                                                    key={permission._id}
                                                                                                    onSelect={() => {
                                                                                                        if (selectedRole && !selectedRole.permissions.some(p => p._id === permission._id)) {
                                                                                                            setSelectedRole({
                                                                                                                ...selectedRole,
                                                                                                                permissions: [...selectedRole.permissions, permission]
                                                                                                            })
                                                                                                        }
                                                                                                        setEditPermissionSearch(false)
                                                                                                    }}
                                                                                                >
                                                                                                    <div className="flex flex-col">
                                                                                                        <span>{permission.name}</span>
                                                                                                        {permission.description && (
                                                                                                            <span className="text-xs text-muted-foreground">
                                                                                                                {permission.description}
                                                                                                            </span>
                                                                                                        )}
                                                                                                    </div>
                                                                                                </CommandItem>
                                                                                            ))}
                                                                                        </CommandGroup>
                                                                                    </Command>
                                                                                </PopoverContent>
                                                                            </Popover>
                                                                            <div className="flex flex-wrap gap-2 mt-2">
                                                                                {selectedRole?.permissions.map((permission) => (
                                                                                    <Badge
                                                                                        key={permission._id}
                                                                                        variant="secondary"
                                                                                        className="flex items-center gap-1"
                                                                                    >
                                                                                        {permission.name}
                                                                                        <Button
                                                                                            variant="ghost"
                                                                                            size="icon"
                                                                                            className="h-4 w-4"
                                                                                            onClick={() => {
                                                                                                if (selectedRole) {
                                                                                                    setSelectedRole({
                                                                                                        ...selectedRole,
                                                                                                        permissions: selectedRole.permissions.filter(p => p._id !== permission._id)
                                                                                                    })
                                                                                                }
                                                                                            }}
                                                                                        >
                                                                                            <Trash2 className="h-3 w-3" />
                                                                                        </Button>
                                                                                    </Badge>
                                                                                ))}
                                                                            </div>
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
                                                            <Dialog open={isDeleteOpen && selectedRole?._id === role._id} onOpenChange={(open: boolean) => {
                                                                if (open) {
                                                                    setSelectedRole(role)
                                                                } else {
                                                                    setSelectedRole(null)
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
                                                                        <DialogTitle>Supprimer le rôle</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer ce rôle ? Cette action est irréversible.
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
                            <Dialog open={isNewPermissionOpen} onOpenChange={setIsNewPermissionOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Nouvelle permission
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Créer une nouvelle permission</DialogTitle>
                                        <DialogDescription>
                                            Remplissez les informations pour créer une nouvelle permission.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={handleNewPermissionSubmit} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="permission-name">Nom</Label>
                                            <Input
                                                id="permission-name"
                                                value={newPermission.name}
                                                onChange={(e) => setNewPermission({ ...newPermission, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="permission-description">Description</Label>
                                            <Textarea
                                                id="permission-description"
                                                value={newPermission.description}
                                                onChange={(e) => setNewPermission({ ...newPermission, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <Button type="button" variant="outline" onClick={() => setIsNewPermissionOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button type="submit">
                                                Créer
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </SidebarInset>
                </AuthGuard>
            </SidebarProvider>
        </div>
    )
} 