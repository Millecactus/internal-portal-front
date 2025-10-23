'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, Eye, EyeOff } from "lucide-react"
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
import { Pagination, PaginationData } from "@/components/ui/pagination"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface Role {
    _id: string
    name: string
}

interface User {
    _id: string
    email: string
    backupEmail?: string
    firstname: string
    lastname: string
    roles?: Role[]
}

interface UserResponse {
    data: User[]
    pagination: PaginationData
}

interface RoleResponse {
    data: Role[]
    pagination: PaginationData
}

export default function AdminUsersPage() {
    const [users, setUsers] = React.useState<User[]>([])
    const [roles, setRoles] = React.useState<Role[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedUser, setSelectedUser] = React.useState<User | null>(null)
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
        sortBy: 'updatedAt' as 'updatedAt' | 'email' | 'name',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newUser, setNewUser] = React.useState({
        emailPrefix: '',
        emailDomain: '@programisto.fr',
        backupEmail: '',
        firstname: '',
        lastname: '',
        password: '',
        roles: [] as Role[]
    })
    const [showPassword, setShowPassword] = React.useState(false)

    const EMAIL_DOMAINS = [
        { value: '@programisto.fr', label: '@programisto.fr' },
        { value: '@ext.programisto.fr', label: '@ext.programisto.fr' },
        { value: '@groupe-clad.com', label: '@groupe-clad.com' }
    ]

    React.useEffect(() => {
        const fetchUsers = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/user-admin?${queryParams.toString()}`)
                const data: UserResponse = await response.json()
                setUsers(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des utilisateurs:', error)
            }
        }

        const fetchRoles = async () => {
            try {
                const response = await fetchAPI('/role-admin')
                const data: RoleResponse = await response.json()
                setRoles(data.data)
            } catch (error) {
                console.error('Erreur lors de la récupération des rôles:', error)
            }
        }

        fetchUsers()
        fetchRoles()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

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
            const response = await fetchAPI('/user-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...newUser,
                    email: newUser.emailPrefix + newUser.emailDomain
                }),
            })
            if (response.ok) {
                const createdUser = await response.json()
                const userToDisplay = {
                    _id: createdUser._id,
                    email: newUser.emailPrefix + newUser.emailDomain,
                    backupEmail: newUser.backupEmail,
                    firstname: newUser.firstname,
                    lastname: newUser.lastname,
                    roles: newUser.roles
                }
                setUsers([userToDisplay, ...users])
                setIsOpen(false)
                setNewUser({
                    emailPrefix: '',
                    emailDomain: '@programisto.fr',
                    backupEmail: '',
                    firstname: '',
                    lastname: '',
                    password: '',
                    roles: []
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de l\'utilisateur:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedUser) return

        try {
            const response = await fetchAPI(`/user-admin/${selectedUser._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedUser),
            })
            if (response.ok) {
                const data = await response.json()
                setUsers(users.map(user => user._id === data._id ? data : user))
                setIsEditOpen(false)
                setSelectedUser(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'utilisateur:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedUser) return

        try {
            const response = await fetchAPI(`/user-admin/${selectedUser._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setUsers(users.filter(user => user._id !== selectedUser._id))
                setIsDeleteOpen(false)
                setSelectedUser(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'utilisateur:', error)
        }
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_USERS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des utilisateurs", href: "/admin/users" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des utilisateurs</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvel utilisateur
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouvel utilisateur</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouvel utilisateur.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">Email</Label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            id="emailPrefix"
                                                            type="text"
                                                            value={newUser.emailPrefix}
                                                            onChange={(e) => setNewUser({ ...newUser, emailPrefix: e.target.value })}
                                                            required
                                                            placeholder="préfixe"
                                                            className="flex-1"
                                                        />
                                                        <Select
                                                            value={newUser.emailDomain}
                                                            onValueChange={(value) => setNewUser({ ...newUser, emailDomain: value })}
                                                        >
                                                            <SelectTrigger className="w-[200px]">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {EMAIL_DOMAINS.map((domain) => (
                                                                    <SelectItem key={domain.value} value={domain.value}>
                                                                        {domain.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="backupEmail">Email personnel</Label>
                                                    <Input
                                                        id="backupEmail"
                                                        type="email"
                                                        value={newUser.backupEmail}
                                                        onChange={(e) => setNewUser({ ...newUser, backupEmail: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="firstname">Prénom</Label>
                                                    <Input
                                                        id="firstname"
                                                        value={newUser.firstname}
                                                        onChange={(e) => setNewUser({ ...newUser, firstname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="lastname">Nom</Label>
                                                    <Input
                                                        id="lastname"
                                                        value={newUser.lastname}
                                                        onChange={(e) => setNewUser({ ...newUser, lastname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="password">Mot de passe</Label>
                                                    <div className="relative">
                                                        <Input
                                                            id="password"
                                                            type={showPassword ? "text" : "password"}
                                                            value={newUser.password}
                                                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                                            required
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                            onClick={() => setShowPassword(!showPassword)}
                                                        >
                                                            {showPassword ? (
                                                                <EyeOff className="h-4 w-4" />
                                                            ) : (
                                                                <Eye className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Rôles</Label>
                                                    <Select
                                                        value={newUser.roles.map(role => role._id).join(',')}
                                                        onValueChange={(value) => {
                                                            const selectedRoles = roles.filter(role => value.split(',').includes(role._id))
                                                            setNewUser({ ...newUser, roles: selectedRoles })
                                                        }}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner des rôles" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {roles.map((role) => (
                                                                <SelectItem key={role._id} value={role._id}>
                                                                    {role.name}
                                                                </SelectItem>
                                                            ))}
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
                                                    placeholder="Rechercher un utilisateur..."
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
                                                    <SelectItem value="email-asc">Email (A-Z)</SelectItem>
                                                    <SelectItem value="email-desc">Email (Z-A)</SelectItem>
                                                    <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Utilisateur</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Rôles</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {users.map((user) => (
                                                <TableRow key={user._id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Avatar>
                                                                <AvatarFallback>
                                                                    {(user.firstname + " " + user.lastname).charAt(0)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <span>{user.firstname} {user.lastname}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{user.email}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-2">
                                                            {user.roles?.map((role) => (
                                                                <Badge key={role._id} variant="secondary">
                                                                    {role.name}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Dialog open={isEditOpen && selectedUser?._id === user._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedUser(user)
                                                                } else {
                                                                    setSelectedUser(null)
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
                                                                        <DialogTitle>Modifier l'utilisateur</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations de l'utilisateur.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-email">Email</Label>
                                                                            <div className="flex gap-2">
                                                                                <Input
                                                                                    id="edit-emailPrefix"
                                                                                    type="text"
                                                                                    value={selectedUser ? selectedUser.email.split('@')[0] : ''}
                                                                                    onChange={(e) => {
                                                                                        if (selectedUser) {
                                                                                            const domain = '@' + selectedUser.email.split('@')[1]
                                                                                            setSelectedUser({
                                                                                                ...selectedUser,
                                                                                                email: e.target.value + domain
                                                                                            })
                                                                                        }
                                                                                    }}
                                                                                    required
                                                                                    placeholder="préfixe"
                                                                                    className="flex-1"
                                                                                />
                                                                                <Select
                                                                                    value={selectedUser ? '@' + selectedUser.email.split('@')[1] : '@programisto.fr'}
                                                                                    onValueChange={(value) => {
                                                                                        if (selectedUser) {
                                                                                            const prefix = selectedUser.email.split('@')[0]
                                                                                            setSelectedUser({
                                                                                                ...selectedUser,
                                                                                                email: prefix + value
                                                                                            })
                                                                                        }
                                                                                    }}
                                                                                >
                                                                                    <SelectTrigger className="w-[200px]">
                                                                                        <SelectValue />
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        {EMAIL_DOMAINS.map((domain) => (
                                                                                            <SelectItem key={domain.value} value={domain.value}>
                                                                                                {domain.label}
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                    </SelectContent>
                                                                                </Select>
                                                                            </div>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-backupEmail">Email personnel</Label>
                                                                            <Input
                                                                                id="edit-backupEmail"
                                                                                type="email"
                                                                                value={selectedUser?.backupEmail || ''}
                                                                                onChange={(e) => setSelectedUser(selectedUser ? { ...selectedUser, backupEmail: e.target.value } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-firstname">Prénom</Label>
                                                                            <Input
                                                                                id="edit-firstname"
                                                                                value={selectedUser?.firstname || ''}
                                                                                onChange={(e) => setSelectedUser(selectedUser ? { ...selectedUser, firstname: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-lastname">Nom</Label>
                                                                            <Input
                                                                                id="edit-lastname"
                                                                                value={selectedUser?.lastname || ''}
                                                                                onChange={(e) => setSelectedUser(selectedUser ? { ...selectedUser, lastname: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Rôles</Label>
                                                                            <Select
                                                                                value={selectedUser?.roles?.map(role => role._id).join(',') || ''}
                                                                                onValueChange={(value) => {
                                                                                    const selectedRoles = roles.filter(role => value.split(',').includes(role._id))
                                                                                    setSelectedUser(selectedUser ? { ...selectedUser, roles: selectedRoles } : null)
                                                                                }}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner des rôles" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    {roles.map((role) => (
                                                                                        <SelectItem key={role._id} value={role._id}>
                                                                                            {role.name}
                                                                                        </SelectItem>
                                                                                    ))}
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
                                                            <Dialog open={isDeleteOpen && selectedUser?._id === user._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedUser(user)
                                                                } else {
                                                                    setSelectedUser(null)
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
                                                                        <DialogTitle>Supprimer l'utilisateur</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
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