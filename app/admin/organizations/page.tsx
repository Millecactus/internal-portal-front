'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, Eye } from "lucide-react"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Pagination, PaginationData } from "@/components/ui/pagination"
import { Organization, OrganizationResponse } from "@/types/organization"

export default function AdminOrganizationsPage() {
    const [organizations, setOrganizations] = React.useState<Organization[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedOrganization, setSelectedOrganization] = React.useState<Organization | null>(null)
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
        city: 'all',
        industry: 'all',
        sortBy: 'updatedAt' as keyof Organization,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newOrganization, setNewOrganization] = React.useState({
        name: '',
        email: '',
        phone: '',
        website: '',
        address: '',
        city: '',
        postalCode: '',
        country: '',
        industry: '',
        siret: '',
        description: ''
    })

    React.useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.city !== 'all' && { city: filters.city }),
                    ...(filters.industry !== 'all' && { industry: filters.industry }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/organization-admin?${queryParams.toString()}`)
                const data: OrganizationResponse = await response.json()
                setOrganizations(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des organisations:', error)
            }
        }

        fetchOrganizations()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/organization-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newOrganization),
            })
            if (response.ok) {
                const data = await response.json()
                setOrganizations([data, ...organizations])
                setIsOpen(false)
                setNewOrganization({
                    name: '',
                    email: '',
                    phone: '',
                    website: '',
                    address: '',
                    city: '',
                    postalCode: '',
                    country: '',
                    industry: '',
                    siret: '',
                    description: ''
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de l\'organisation:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedOrganization) return

        try {
            const response = await fetchAPI(`/organization-admin/${selectedOrganization._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedOrganization),
            })
            if (response.ok) {
                const data = await response.json()
                setOrganizations(organizations.map(org => org._id === data._id ? data : org))
                setIsEditOpen(false)
                setSelectedOrganization(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'organisation:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedOrganization) return

        try {
            const response = await fetchAPI(`/organization-admin/${selectedOrganization._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setOrganizations(organizations.filter(org => org._id !== selectedOrganization._id))
                setIsDeleteOpen(false)
                setSelectedOrganization(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'organisation:', error)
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

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ORGANIZATIONS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des organisations", href: "/admin/organizations" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des organisations</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvelle organisation
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Créer une nouvelle organisation</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer une nouvelle organisation.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Nom de l'organisation</Label>
                                                    <Input
                                                        id="name"
                                                        value={newOrganization.name}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">Email</Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={newOrganization.email}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="phone">Téléphone</Label>
                                                    <Input
                                                        id="phone"
                                                        value={newOrganization.phone}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, phone: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="website">Site web</Label>
                                                    <Input
                                                        id="website"
                                                        value={newOrganization.website}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, website: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="address">Adresse</Label>
                                                    <Input
                                                        id="address"
                                                        value={newOrganization.address}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, address: e.target.value })}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="city">Ville</Label>
                                                        <Input
                                                            id="city"
                                                            value={newOrganization.city}
                                                            onChange={(e) => setNewOrganization({ ...newOrganization, city: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="postalCode">Code postal</Label>
                                                        <Input
                                                            id="postalCode"
                                                            value={newOrganization.postalCode}
                                                            onChange={(e) => setNewOrganization({ ...newOrganization, postalCode: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="country">Pays</Label>
                                                    <Input
                                                        id="country"
                                                        value={newOrganization.country}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, country: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="industry">Secteur d'activité</Label>
                                                    <Input
                                                        id="industry"
                                                        value={newOrganization.industry}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, industry: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="siret">SIRET</Label>
                                                    <Input
                                                        id="siret"
                                                        value={newOrganization.siret}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, siret: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <Input
                                                        id="description"
                                                        value={newOrganization.description}
                                                        onChange={(e) => setNewOrganization({ ...newOrganization, description: e.target.value })}
                                                    />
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
                                                    placeholder="Rechercher une organisation..."
                                                    className="pl-8"
                                                    value={filters.search}
                                                    onChange={handleSearchChange}
                                                />
                                            </div>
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
                                                    <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="email-desc">Email (Z-A)</SelectItem>
                                                    <SelectItem value="email-asc">Email (A-Z)</SelectItem>
                                                    <SelectItem value="city-desc">Ville (Z-A)</SelectItem>
                                                    <SelectItem value="city-asc">Ville (A-Z)</SelectItem>
                                                    <SelectItem value="industry-desc">Secteur (Z-A)</SelectItem>
                                                    <SelectItem value="industry-asc">Secteur (A-Z)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Téléphone</TableHead>
                                                <TableHead>Ville</TableHead>
                                                <TableHead>Secteur</TableHead>
                                                <TableHead>Contacts</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {organizations.map((organization) => (
                                                <TableRow key={organization._id}>
                                                    <TableCell className="font-medium">{organization.name}</TableCell>
                                                    <TableCell>{organization.email}</TableCell>
                                                    <TableCell>{organization.phone}</TableCell>
                                                    <TableCell>{organization.city}</TableCell>
                                                    <TableCell>{organization.industry}</TableCell>
                                                    <TableCell>{organization.contacts.length}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => window.location.href = `/admin/organizations/${organization._id}`}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isEditOpen && selectedOrganization?._id === organization._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedOrganization(organization)
                                                                } else {
                                                                    setSelectedOrganization(null)
                                                                }
                                                                setIsEditOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent className="max-h-[90vh] overflow-y-auto">
                                                                    <DialogHeader>
                                                                        <DialogTitle>Modifier l'organisation</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations de l'organisation.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-name">Nom de l'organisation</Label>
                                                                            <Input
                                                                                id="edit-name"
                                                                                value={selectedOrganization?.name || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    name: e.target.value
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-email">Email</Label>
                                                                            <Input
                                                                                id="edit-email"
                                                                                type="email"
                                                                                value={selectedOrganization?.email || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    email: e.target.value
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-phone">Téléphone</Label>
                                                                            <Input
                                                                                id="edit-phone"
                                                                                value={selectedOrganization?.phone || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    phone: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-website">Site web</Label>
                                                                            <Input
                                                                                id="edit-website"
                                                                                value={selectedOrganization?.website || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    website: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-address">Adresse</Label>
                                                                            <Input
                                                                                id="edit-address"
                                                                                value={selectedOrganization?.address || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    address: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="grid grid-cols-2 gap-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-city">Ville</Label>
                                                                                <Input
                                                                                    id="edit-city"
                                                                                    value={selectedOrganization?.city || ''}
                                                                                    onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                        ...selectedOrganization,
                                                                                        city: e.target.value
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-postalCode">Code postal</Label>
                                                                                <Input
                                                                                    id="edit-postalCode"
                                                                                    value={selectedOrganization?.postalCode || ''}
                                                                                    onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                        ...selectedOrganization,
                                                                                        postalCode: e.target.value
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-country">Pays</Label>
                                                                            <Input
                                                                                id="edit-country"
                                                                                value={selectedOrganization?.country || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    country: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-industry">Secteur d'activité</Label>
                                                                            <Input
                                                                                id="edit-industry"
                                                                                value={selectedOrganization?.industry || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    industry: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-siret">SIRET</Label>
                                                                            <Input
                                                                                id="edit-siret"
                                                                                value={selectedOrganization?.siret || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    siret: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-description">Description</Label>
                                                                            <Input
                                                                                id="edit-description"
                                                                                value={selectedOrganization?.description || ''}
                                                                                onChange={(e) => setSelectedOrganization(selectedOrganization ? {
                                                                                    ...selectedOrganization,
                                                                                    description: e.target.value
                                                                                } : null)}
                                                                            />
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
                                                            <Dialog open={isDeleteOpen && selectedOrganization?._id === organization._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedOrganization(organization)
                                                                } else {
                                                                    setSelectedOrganization(null)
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
                                                                        <DialogTitle>Supprimer l'organisation</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer cette organisation ? Cette action est irréversible.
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
