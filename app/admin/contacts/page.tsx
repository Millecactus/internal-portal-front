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

interface Contact {
    _id: string
    firstname: string
    lastname: string
    email: string
    phone: string
    linkedin: string
    city: string
    createdAt: string
    updatedAt: string
}

interface ContactResponse {
    data: Contact[]
    pagination: PaginationData
}

export default function AdminContactsPage() {
    const [contacts, setContacts] = React.useState<Contact[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedContact, setSelectedContact] = React.useState<Contact | null>(null)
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
        sortBy: 'updatedAt' as keyof Contact,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newContact, setNewContact] = React.useState({
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        linkedin: '',
        city: ''
    })

    React.useEffect(() => {
        const fetchContacts = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/contact-admin?${queryParams.toString()}`)
                const data: ContactResponse = await response.json()
                setContacts(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des contacts:', error)
            }
        }

        fetchContacts()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/contact-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newContact),
            })
            if (response.ok) {
                const data = await response.json()
                setContacts([data, ...contacts])
                setIsOpen(false)
                setNewContact({
                    firstname: '',
                    lastname: '',
                    email: '',
                    phone: '',
                    linkedin: '',
                    city: ''
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création du contact:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedContact) return

        try {
            const response = await fetchAPI(`/contact-admin/${selectedContact._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedContact),
            })
            if (response.ok) {
                const data = await response.json()
                setContacts(contacts.map(contact => contact._id === data._id ? data : contact))
                setIsEditOpen(false)
                setSelectedContact(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du contact:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedContact) return

        try {
            const response = await fetchAPI(`/contact-admin/${selectedContact._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setContacts(contacts.filter(contact => contact._id !== selectedContact._id))
                setIsDeleteOpen(false)
                setSelectedContact(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du contact:', error)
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
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_CONTACTS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des contacts", href: "/admin/contacts" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des contacts</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau contact
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau contact</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouveau contact.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="firstname">Prénom</Label>
                                                    <Input
                                                        id="firstname"
                                                        value={newContact.firstname}
                                                        onChange={(e) => setNewContact({ ...newContact, firstname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="lastname">Nom</Label>
                                                    <Input
                                                        id="lastname"
                                                        value={newContact.lastname}
                                                        onChange={(e) => setNewContact({ ...newContact, lastname: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">Email</Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={newContact.email}
                                                        onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="phone">Téléphone</Label>
                                                    <Input
                                                        id="phone"
                                                        value={newContact.phone}
                                                        onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="linkedin">LinkedIn</Label>
                                                    <Input
                                                        id="linkedin"
                                                        value={newContact.linkedin}
                                                        onChange={(e) => setNewContact({ ...newContact, linkedin: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="city">Ville</Label>
                                                    <Input
                                                        id="city"
                                                        value={newContact.city}
                                                        onChange={(e) => setNewContact({ ...newContact, city: e.target.value })}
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
                                                    placeholder="Rechercher un contact..."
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
                                                    <SelectItem value="lastname-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="lastname-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="firstname-desc">Prénom (Z-A)</SelectItem>
                                                    <SelectItem value="firstname-asc">Prénom (A-Z)</SelectItem>
                                                    <SelectItem value="email-desc">Email (Z-A)</SelectItem>
                                                    <SelectItem value="email-asc">Email (A-Z)</SelectItem>
                                                    <SelectItem value="city-desc">Ville (Z-A)</SelectItem>
                                                    <SelectItem value="city-asc">Ville (A-Z)</SelectItem>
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
                                                <TableHead>Ville</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {contacts.map((contact) => (
                                                <TableRow key={contact._id}>
                                                    <TableCell className="font-medium">{contact.lastname}</TableCell>
                                                    <TableCell>{contact.firstname}</TableCell>
                                                    <TableCell>{contact.email}</TableCell>
                                                    <TableCell>{contact.phone}</TableCell>
                                                    <TableCell>{contact.city}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => window.location.href = `/admin/contacts/${contact._id}`}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isEditOpen && selectedContact?._id === contact._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedContact(contact)
                                                                } else {
                                                                    setSelectedContact(null)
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
                                                                        <DialogTitle>Modifier le contact</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations du contact.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-firstname">Prénom</Label>
                                                                            <Input
                                                                                id="edit-firstname"
                                                                                value={selectedContact?.firstname || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    firstname: e.target.value
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-lastname">Nom</Label>
                                                                            <Input
                                                                                id="edit-lastname"
                                                                                value={selectedContact?.lastname || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    lastname: e.target.value
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-email">Email</Label>
                                                                            <Input
                                                                                id="edit-email"
                                                                                type="email"
                                                                                value={selectedContact?.email || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    email: e.target.value
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-phone">Téléphone</Label>
                                                                            <Input
                                                                                id="edit-phone"
                                                                                value={selectedContact?.phone || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    phone: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-linkedin">LinkedIn</Label>
                                                                            <Input
                                                                                id="edit-linkedin"
                                                                                value={selectedContact?.linkedin || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    linkedin: e.target.value
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-city">Ville</Label>
                                                                            <Input
                                                                                id="edit-city"
                                                                                value={selectedContact?.city || ''}
                                                                                onChange={(e) => setSelectedContact(selectedContact ? {
                                                                                    ...selectedContact,
                                                                                    city: e.target.value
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
                                                            <Dialog open={isDeleteOpen && selectedContact?._id === contact._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedContact(contact)
                                                                } else {
                                                                    setSelectedContact(null)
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
                                                                        <DialogTitle>Supprimer le contact</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer ce contact ? Cette action est irréversible.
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
