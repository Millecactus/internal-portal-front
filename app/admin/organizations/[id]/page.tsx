'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { PERMISSIONS } from "@/lib/roles-utils"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { fetchAPI } from "@/lib/api-request-utils"
import { ExternalLink, Mail, Phone, MapPin, Calendar, Building2, Pencil, Trash2, Plus, UserMinus, FileText, Hash, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown } from "lucide-react"
import { Organization } from "@/types/organization"

interface OrganizationPageProps {
    params: Promise<{ id: string }>
}

export default function OrganizationPage({ params }: OrganizationPageProps) {
    const resolvedParams = React.use(params)
    const organizationId = resolvedParams.id

    const [organization, setOrganization] = React.useState<Organization | null>(null)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [editedOrganization, setEditedOrganization] = React.useState<Organization | null>(null)
    const [isAddContactOpen, setIsAddContactOpen] = React.useState(false)
    const [selectedContactId, setSelectedContactId] = React.useState('')
    const [availableContacts, setAvailableContacts] = React.useState<Array<{ _id: string, firstname: string, lastname: string, email: string }>>([])
    const [isContactSelectOpen, setIsContactSelectOpen] = React.useState(false)

    React.useEffect(() => {
        const fetchOrganization = async () => {
            try {
                const response = await fetchAPI(`/organization-admin/${organizationId}`)
                const data = await response.json()
                setOrganization(data)
            } catch (error) {
                console.error('Erreur lors de la récupération de l\'organisation:', error)
            }
        }

        fetchOrganization()
    }, [organizationId])

    React.useEffect(() => {
        const fetchAvailableContacts = async () => {
            try {
                const response = await fetchAPI('/contact-admin?limit=1000')
                const data = await response.json()
                // Filtrer les contacts qui ne sont pas déjà dans cette organisation
                const filteredContacts = data.data.filter((contact: any) =>
                    !organization?.contacts.some(orgContact => orgContact._id === contact._id)
                )
                setAvailableContacts(filteredContacts)
            } catch (error) {
                console.error('Erreur lors de la récupération des contacts:', error)
            }
        }

        if (isAddContactOpen) {
            fetchAvailableContacts()
        }
    }, [isAddContactOpen, organization])

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editedOrganization) return

        try {
            const response = await fetchAPI(`/organization-admin/${editedOrganization._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editedOrganization),
            })
            if (response.ok) {
                const data = await response.json()
                setOrganization(data)
                setIsEditOpen(false)
                setEditedOrganization(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'organisation:', error)
        }
    }

    const handleAddContact = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedContactId || !organization) return

        try {
            const response = await fetchAPI(`/organization-admin/${organization._id}/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ contactId: selectedContactId }),
            })
            if (response.ok) {
                // Recharger l'organisation pour avoir les contacts mis à jour
                const orgResponse = await fetchAPI(`/organization-admin/${organizationId}`)
                const orgData = await orgResponse.json()
                setOrganization(orgData)
                setIsAddContactOpen(false)
                setSelectedContactId('')
                setIsContactSelectOpen(false)
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout du contact:', error)
        }
    }

    const handleRemoveContact = async (contactId: string) => {
        if (!organization) return

        try {
            const response = await fetchAPI(`/organization-admin/${organization._id}/contacts/${contactId}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                // Recharger l'organisation pour avoir les contacts mis à jour
                const orgResponse = await fetchAPI(`/organization-admin/${organizationId}`)
                const orgData = await orgResponse.json()
                setOrganization(orgData)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du contact:', error)
        }
    }

    if (!organization) {
        return (
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ORGANIZATIONS_ACCESS]}>
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset>
                        <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="/admin/organizations">Gestion des organisations</BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href={`/admin/organizations/${organizationId}`}>Détail de l'organisation</BreadcrumbLink>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </header>
                        <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Chargement...</CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        )
    }

    return (
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ORGANIZATIONS_ACCESS]}>
            <SidebarProvider defaultOpen={true}>
                <AdminSidebar />
                <SidebarInset>
                    <header className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/admin/organizations">Gestion des organisations</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href={`/admin/organizations/${organizationId}`}>
                                        {organization.name}
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </header>

                    <div className="flex flex-1 gap-4 p-4 bg-background min-h-[calc(100vh-65px)] overflow-y-auto">
                        {/* Colonne de gauche - Informations de l'organisation */}
                        <div className="w-1/3 space-y-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <Building2 className="h-12 w-12 text-muted-foreground" />
                                            <div>
                                                <CardTitle className="text-xl">
                                                    {organization.name}
                                                </CardTitle>
                                            </div>
                                        </div>
                                        <Dialog open={isEditOpen} onOpenChange={(open) => {
                                            if (open) {
                                                setEditedOrganization(organization)
                                            } else {
                                                setEditedOrganization(null)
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
                                                            value={editedOrganization?.name || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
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
                                                            value={editedOrganization?.email || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                email: e.target.value
                                                            } : null)}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-phone">Téléphone</Label>
                                                        <Input
                                                            id="edit-phone"
                                                            value={editedOrganization?.phone || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                phone: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-website">Site web</Label>
                                                        <Input
                                                            id="edit-website"
                                                            value={editedOrganization?.website || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                website: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-address">Adresse</Label>
                                                        <Input
                                                            id="edit-address"
                                                            value={editedOrganization?.address || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                address: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-city">Ville</Label>
                                                            <Input
                                                                id="edit-city"
                                                                value={editedOrganization?.city || ''}
                                                                onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                    ...editedOrganization,
                                                                    city: e.target.value
                                                                } : null)}
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-postalCode">Code postal</Label>
                                                            <Input
                                                                id="edit-postalCode"
                                                                value={editedOrganization?.postalCode || ''}
                                                                onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                    ...editedOrganization,
                                                                    postalCode: e.target.value
                                                                } : null)}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-country">Pays</Label>
                                                        <Input
                                                            id="edit-country"
                                                            value={editedOrganization?.country || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                country: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-industry">Secteur d'activité</Label>
                                                        <Input
                                                            id="edit-industry"
                                                            value={editedOrganization?.industry || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                industry: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-siret">SIRET</Label>
                                                        <Input
                                                            id="edit-siret"
                                                            value={editedOrganization?.siret || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
                                                                siret: e.target.value
                                                            } : null)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="edit-description">Description</Label>
                                                        <Textarea
                                                            id="edit-description"
                                                            value={editedOrganization?.description || ''}
                                                            onChange={(e) => setEditedOrganization(editedOrganization ? {
                                                                ...editedOrganization,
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
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4 pt-2">
                                        {/* Informations de contact */}
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contact</h4>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                    <a href={`mailto:${organization.email}`} className="text-blue-600 hover:underline">
                                                        {organization.email}
                                                    </a>
                                                </div>
                                            </div>
                                            {organization.phone && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Téléphone</p>
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                                        <a href={`tel:${organization.phone}`} className="text-blue-600 hover:underline">
                                                            {organization.phone}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                            {organization.website && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Site web</p>
                                                    <div className="flex items-center gap-2">
                                                        <Globe className="h-4 w-4 text-muted-foreground" />
                                                        <a href={organization.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                                            {organization.website}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <Separator />

                                        {/* Adresse */}
                                        {(organization.address || organization.city || organization.country) && (
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Adresse</h4>
                                                {organization.address && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Adresse</p>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                                            <span>{organization.address}</span>
                                                        </div>
                                                    </div>
                                                )}
                                                {organization.city && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Ville</p>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                                            <span>{organization.city} {organization.postalCode && `- ${organization.postalCode}`}</span>
                                                        </div>
                                                    </div>
                                                )}
                                                {organization.country && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Pays</p>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                                            <span>{organization.country}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <Separator />

                                        {/* Informations professionnelles */}
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Informations professionnelles</h4>
                                            {organization.industry && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Secteur d'activité</p>
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="h-4 w-4 text-muted-foreground" />
                                                        <span>{organization.industry}</span>
                                                    </div>
                                                </div>
                                            )}
                                            {organization.siret && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">SIRET</p>
                                                    <div className="flex items-center gap-2">
                                                        <Hash className="h-4 w-4 text-muted-foreground" />
                                                        <span className="font-mono text-sm">{organization.siret}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {organization.description && (
                                            <>
                                                <Separator />
                                                <div className="space-y-3">
                                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Description</h4>
                                                    <div className="space-y-1">
                                                        <div className="text-sm leading-relaxed">
                                                            <span>{organization.description}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        <Separator />

                                        {/* Informations système */}
                                        <div className="space-y-3">
                                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Informations système</h4>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Date de création</p>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <span>{new Date(organization.createdAt).toLocaleDateString('fr-FR', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Dernière modification</p>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <span>{new Date(organization.updatedAt).toLocaleDateString('fr-FR', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Colonne de droite - Contacts */}
                        <div className="flex-1">
                            <Card className="h-full">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>Contacts ({organization.contacts.length})</CardTitle>
                                        <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" size="sm">
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Ajouter un contact
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Ajouter un contact</DialogTitle>
                                                    <DialogDescription>
                                                        Sélectionnez un contact à ajouter à cette organisation.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <form onSubmit={handleAddContact} className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="contact-select">Contact</Label>
                                                        <Popover open={isContactSelectOpen} onOpenChange={setIsContactSelectOpen}>
                                                            <PopoverTrigger asChild>
                                                                <Button
                                                                    variant="outline"
                                                                    role="combobox"
                                                                    aria-expanded={isContactSelectOpen}
                                                                    className="w-full justify-between"
                                                                >
                                                                    {selectedContactId
                                                                        ? availableContacts.find((contact) => contact._id === selectedContactId)?.firstname + " " + availableContacts.find((contact) => contact._id === selectedContactId)?.lastname + " - " + availableContacts.find((contact) => contact._id === selectedContactId)?.email
                                                                        : "Sélectionner un contact..."}
                                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-full p-0">
                                                                <Command>
                                                                    <CommandInput placeholder="Rechercher un contact..." />
                                                                    <CommandList>
                                                                        <CommandEmpty>Aucun contact trouvé.</CommandEmpty>
                                                                        <CommandGroup>
                                                                            {availableContacts.map((contact) => (
                                                                                <CommandItem
                                                                                    key={contact._id}
                                                                                    value={`${contact.firstname} ${contact.lastname} ${contact.email}`}
                                                                                    onSelect={() => {
                                                                                        setSelectedContactId(contact._id === selectedContactId ? "" : contact._id)
                                                                                        setIsContactSelectOpen(false)
                                                                                    }}
                                                                                >
                                                                                    <Check
                                                                                        className={`mr-2 h-4 w-4 ${selectedContactId === contact._id ? "opacity-100" : "opacity-0"
                                                                                            }`}
                                                                                    />
                                                                                    {contact.firstname} {contact.lastname} - {contact.email}
                                                                                </CommandItem>
                                                                            ))}
                                                                        </CommandGroup>
                                                                    </CommandList>
                                                                </Command>
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                    <div className="flex justify-end gap-2">
                                                        <Button type="button" variant="outline" onClick={() => {
                                                            setIsAddContactOpen(false)
                                                            setSelectedContactId('')
                                                            setIsContactSelectOpen(false)
                                                        }}>
                                                            Annuler
                                                        </Button>
                                                        <Button type="submit" disabled={!selectedContactId}>
                                                            Ajouter
                                                        </Button>
                                                    </div>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {organization.contacts.length === 0 ? (
                                        <div className="text-sm text-muted-foreground text-center py-8">
                                            Aucun contact associé à cette organisation
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {organization.contacts.map((contact) => (
                                                <div key={contact._id} className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex-1">
                                                            <div className="font-medium">
                                                                {contact.firstname} {contact.lastname}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {contact.email}
                                                            </div>
                                                            {contact.phone && (
                                                                <div className="text-sm text-muted-foreground">
                                                                    {contact.phone}
                                                                </div>
                                                            )}
                                                            {contact.city && (
                                                                <div className="text-sm text-muted-foreground">
                                                                    {contact.city}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => window.location.href = `/admin/contacts/${contact._id}`}
                                                        >
                                                            <ExternalLink className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-600 hover:text-red-700"
                                                            onClick={() => handleRemoveContact(contact._id)}
                                                        >
                                                            <UserMinus className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}
