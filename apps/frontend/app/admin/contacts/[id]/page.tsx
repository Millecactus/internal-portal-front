'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import { AuthGuard } from "@/components/auth-guard"
import { PERMISSIONS } from "@/lib/roles-utils"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { fetchAPI } from "@/lib/api-request-utils"
import { ExternalLink, Mail, Phone, MapPin, Calendar, Briefcase, MessageSquare, UserCircle2, Pencil, Trash2, Building2, Plus, UserMinus } from "lucide-react"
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

enum ExperienceLevel {
    JUNIOR = 'JUNIOR',
    CONFIRMED = 'CONFIRMED',
    SENIOR = 'SENIOR'
}

interface Contact {
    _id: string
    firstname: string
    lastname: string
    email: string
    phone: string
    linkedin: string
    city: string
    organization?: {
        _id: string
        name: string
        email: string
        phone: string
        website: string
        address: string
        city: string
        postalCode: string
        country: string
        industry: string
        siret: string
        description: string
    }
    notes: Array<{
        _id: string
        content: string
        createdBy: {
            firstname: string
            lastname: string
        }
        createdAt: string
        updatedAt: string
    }>
    candidate?: {
        _id: string
        contact: string
        experienceLevel: ExperienceLevel
        yearsOfExperience: number
        skills: string[]
        createdAt: string
        updatedAt: string
        applications?: Array<{
            _id: string
            jobId: {
                _id: string
                title: string
                contractType: string
                workMode: string
                status: string
            }
            status: string
            createdAt: string
            updatedAt: string
        }>
    }
    createdAt: string
    updatedAt: string
}

interface ContactPageProps {
    params: Promise<{ id: string }>
}

export default function ContactPage({ params }: ContactPageProps) {
    const resolvedParams = React.use(params)
    const contactId = resolvedParams.id

    const [contact, setContact] = React.useState<Contact | null>(null)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [editedContact, setEditedContact] = React.useState<Contact | null>(null)
    const [isEditCandidateOpen, setIsEditCandidateOpen] = React.useState(false)
    const [editedCandidate, setEditedCandidate] = React.useState<Contact['candidate'] | null>(null)
    const [isAddNoteOpen, setIsAddNoteOpen] = React.useState(false)
    const [newNote, setNewNote] = React.useState('')
    const [isEditNoteOpen, setIsEditNoteOpen] = React.useState<boolean>(false)
    const [selectedNote, setSelectedNote] = React.useState<Contact['notes'][0] | null>(null)
    const [editedNoteContent, setEditedNoteContent] = React.useState('')
    const [isAddOrganizationOpen, setIsAddOrganizationOpen] = React.useState(false)
    const [selectedOrganizationId, setSelectedOrganizationId] = React.useState('')
    const [availableOrganizations, setAvailableOrganizations] = React.useState<Array<{ _id: string, name: string, email: string }>>([])
    const [isOrganizationSelectOpen, setIsOrganizationSelectOpen] = React.useState(false)

    React.useEffect(() => {
        const fetchContact = async () => {
            try {
                const response = await fetchAPI(`/contact-admin/${contactId}`)
                const data = await response.json()
                setContact(data)
            } catch (error) {
                console.error('Erreur lors de la récupération du contact:', error)
            }
        }

        fetchContact()
    }, [contactId])

    React.useEffect(() => {
        const fetchAvailableOrganizations = async () => {
            try {
                const response = await fetchAPI('/organization-admin?limit=1000')
                const data = await response.json()
                setAvailableOrganizations(data.data)
            } catch (error) {
                console.error('Erreur lors de la récupération des organisations:', error)
            }
        }

        if (isAddOrganizationOpen) {
            fetchAvailableOrganizations()
        }
    }, [isAddOrganizationOpen])

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editedContact) return

        try {
            const response = await fetchAPI(`/contact-admin/${editedContact._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editedContact),
            })
            if (response.ok) {
                const data = await response.json()
                setContact(data)
                setIsEditOpen(false)
                setEditedContact(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du contact:', error)
        }
    }

    const handleEditCandidate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editedCandidate || !contact?.candidate?._id) return

        try {
            const response = await fetchAPI(`/contact-admin/candidate/${contact.candidate._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editedCandidate),
            })
            if (response.ok) {
                const data = await response.json()
                setContact(prev => prev ? { ...prev, candidate: data } : null)
                setIsEditCandidateOpen(false)
                setEditedCandidate(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du candidat:', error)
        }
    }

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!contact) return

        try {
            const response = await fetchAPI(`/contact-admin/${contact._id}/notes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content: newNote }),
            })
            if (response.ok) {
                const data = await response.json()
                setContact(prev => prev ? {
                    ...prev,
                    notes: [...prev.notes, data]
                } : null)
                setIsAddNoteOpen(false)
                setNewNote('')
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout de la note:', error)
        }
    }

    const handleEditNote = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!contact || !selectedNote) return

        try {
            const response = await fetchAPI(`/contact-admin/${contact._id}/notes/${selectedNote._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content: editedNoteContent }),
            })
            if (response.ok) {
                const data = await response.json()
                setContact(prev => prev ? {
                    ...prev,
                    notes: prev.notes.map(note =>
                        note._id === selectedNote._id ? data : note
                    )
                } : null)
                setIsEditNoteOpen(false)
                setSelectedNote(null)
                setEditedNoteContent('')
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la note:', error)
        }
    }

    const handleDeleteNote = async (noteId: string) => {
        if (!contact) return

        try {
            const response = await fetchAPI(`/contact-admin/${contact._id}/notes/${noteId}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setContact(prev => prev ? {
                    ...prev,
                    notes: prev.notes.filter(note => note._id !== noteId)
                } : null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de la note:', error)
        }
    }

    const handleAddOrganization = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedOrganizationId || !contact) return

        try {
            const response = await fetchAPI(`/organization-admin/${selectedOrganizationId}/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ contactId: contact._id }),
            })
            if (response.ok) {
                // Recharger le contact pour avoir l'organisation mise à jour
                const contactResponse = await fetchAPI(`/contact-admin/${contactId}`)
                const contactData = await contactResponse.json()
                setContact(contactData)
                setIsAddOrganizationOpen(false)
                setSelectedOrganizationId('')
                setIsOrganizationSelectOpen(false)
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout de l\'organisation:', error)
        }
    }

    const handleRemoveOrganization = async () => {
        if (!contact?.organization) return

        try {
            const response = await fetchAPI(`/organization-admin/${contact.organization._id}/contacts/${contact._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                // Recharger le contact pour avoir l'organisation mise à jour
                const contactResponse = await fetchAPI(`/contact-admin/${contactId}`)
                const contactData = await contactResponse.json()
                setContact(contactData)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'organisation:', error)
        }
    }

    if (!contact) {
        return (
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_CONTACTS_ACCESS]}>
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset>
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des contacts", href: "/admin/contacts" },
                                { label: "Détail du contact", href: `/admin/contacts/${contactId}` }
                            ]}
                        />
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
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_CONTACTS_ACCESS]}>
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des contacts", href: "/admin/contacts" },
                                { label: `${contact.firstname} ${contact.lastname}`, href: `/admin/contacts/${contactId}` }
                            ]}
                        />

                        <div className="flex flex-1 gap-4 p-4 bg-background admin-sidebar-scrollbar">
                            {/* Colonne de gauche - Informations du contact */}
                            <div className="w-1/4 space-y-4">
                                <Card>
                                    <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <UserCircle2 className="h-12 w-12 text-muted-foreground" />
                                                <div>
                                                    <CardTitle className="text-xl">
                                                        {contact.firstname} {contact.lastname}
                                                    </CardTitle>
                                                </div>
                                            </div>
                                            <Dialog open={isEditOpen} onOpenChange={(open) => {
                                                if (open) {
                                                    setEditedContact(contact)
                                                } else {
                                                    setEditedContact(null)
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
                                                                value={editedContact?.firstname || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
                                                                    firstname: e.target.value
                                                                } : null)}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-lastname">Nom</Label>
                                                            <Input
                                                                id="edit-lastname"
                                                                value={editedContact?.lastname || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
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
                                                                value={editedContact?.email || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
                                                                    email: e.target.value
                                                                } : null)}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-phone">Téléphone</Label>
                                                            <Input
                                                                id="edit-phone"
                                                                value={editedContact?.phone || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
                                                                    phone: e.target.value
                                                                } : null)}
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-linkedin">LinkedIn</Label>
                                                            <Input
                                                                id="edit-linkedin"
                                                                value={editedContact?.linkedin || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
                                                                    linkedin: e.target.value
                                                                } : null)}
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="edit-city">Ville</Label>
                                                            <Input
                                                                id="edit-city"
                                                                value={editedContact?.city || ''}
                                                                onChange={(e) => setEditedContact(editedContact ? {
                                                                    ...editedContact,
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
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4 pt-2">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                    <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline">
                                                        {contact.email}
                                                    </a>
                                                </div>
                                            </div>
                                            {contact.phone && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Téléphone</p>
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                                        <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">
                                                            {contact.phone}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                            {contact.city && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Ville</p>
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                                        <span>{contact.city}</span>
                                                    </div>
                                                </div>
                                            )}
                                            {contact.linkedin && (
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Profil LinkedIn</p>
                                                    <div className="flex items-center gap-2">
                                                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                                        <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                                            Voir le profil
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                            <Separator className="my-2" />
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Date de création</p>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <span>{new Date(contact.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-muted-foreground">Dernière modification</p>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <span>{new Date(contact.updatedAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {contact.candidate && (
                                    <Card>
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <CardTitle>Informations candidat</CardTitle>
                                                <Dialog open={isEditCandidateOpen} onOpenChange={(open) => {
                                                    if (open) {
                                                        setEditedCandidate(contact.candidate)
                                                    } else {
                                                        setEditedCandidate(null)
                                                    }
                                                    setIsEditCandidateOpen(open)
                                                }}>
                                                    <DialogTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="max-h-[90vh] overflow-y-auto">
                                                        <DialogHeader>
                                                            <DialogTitle>Modifier les informations du candidat</DialogTitle>
                                                            <DialogDescription>
                                                                Modifiez les informations du candidat.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <form onSubmit={handleEditCandidate} className="space-y-4">
                                                            <div className="space-y-2">
                                                                <Label htmlFor="edit-experienceLevel">Niveau d'expérience</Label>
                                                                <Select
                                                                    value={editedCandidate?.experienceLevel || ExperienceLevel.JUNIOR}
                                                                    onValueChange={(value) => setEditedCandidate(editedCandidate ? {
                                                                        ...editedCandidate,
                                                                        experienceLevel: value as ExperienceLevel
                                                                    } : null)}
                                                                >
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Sélectionner un niveau d'expérience" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        <SelectItem value={ExperienceLevel.JUNIOR}>Junior</SelectItem>
                                                                        <SelectItem value={ExperienceLevel.CONFIRMED}>Confirmé</SelectItem>
                                                                        <SelectItem value={ExperienceLevel.SENIOR}>Senior</SelectItem>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <Label htmlFor="edit-yearsOfExperience">Années d'expérience</Label>
                                                                <Input
                                                                    id="edit-yearsOfExperience"
                                                                    type="number"
                                                                    value={editedCandidate?.yearsOfExperience || 0}
                                                                    onChange={(e) => setEditedCandidate(editedCandidate ? {
                                                                        ...editedCandidate,
                                                                        yearsOfExperience: parseInt(e.target.value)
                                                                    } : null)}
                                                                    required
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <Label htmlFor="edit-skills">Compétences</Label>
                                                                <Textarea
                                                                    id="edit-skills"
                                                                    value={editedCandidate?.skills.join('\n') || ''}
                                                                    onChange={(e) => setEditedCandidate(editedCandidate ? {
                                                                        ...editedCandidate,
                                                                        skills: e.target.value.split('\n').filter(skill => skill.trim())
                                                                    } : null)}
                                                                    placeholder="Une compétence par ligne"
                                                                    required
                                                                />
                                                            </div>
                                                            <div className="flex justify-end gap-2">
                                                                <Button type="button" variant="outline" onClick={() => setIsEditCandidateOpen(false)}>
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
                                            <div className="space-y-4">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Niveau d'expérience</p>
                                                    <div className="flex items-center gap-2">
                                                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                                                        <span>
                                                            {contact.candidate.experienceLevel === 'JUNIOR' ? 'Junior' :
                                                                contact.candidate.experienceLevel === 'CONFIRMED' ? 'Confirmé' : 'Senior'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Années d'expérience</p>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                                        <span>{contact.candidate.yearsOfExperience} ans</span>
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Compétences</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {contact.candidate.skills.map((skill, index) => (
                                                            <span
                                                                key={index}
                                                                className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
                                                            >
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <Separator className="my-2" />

                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-muted-foreground">Date d'inscription</p>
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                                        <span>{new Date(contact.candidate.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>

                            {/* Colonne du milieu - Communications */}
                            <div className="flex-1">
                                <Card className="h-full">
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle>Communications</CardTitle>
                                            <div className="flex gap-2">
                                                <Dialog open={isAddNoteOpen} onOpenChange={setIsAddNoteOpen}>
                                                    <DialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <MessageSquare className="mr-2 h-4 w-4" />
                                                            Ajouter une note
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader>
                                                            <DialogTitle>Ajouter une note</DialogTitle>
                                                            <DialogDescription>
                                                                Ajoutez une note à ce contact.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <form onSubmit={handleAddNote} className="space-y-4">
                                                            <div className="space-y-2">
                                                                <Label htmlFor="note-content">Contenu de la note</Label>
                                                                <Textarea
                                                                    id="note-content"
                                                                    value={newNote}
                                                                    onChange={(e) => setNewNote(e.target.value)}
                                                                    placeholder="Écrivez votre note ici..."
                                                                    className="min-h-[100px]"
                                                                    required
                                                                />
                                                            </div>
                                                            <div className="flex justify-end gap-2">
                                                                <Button type="button" variant="outline" onClick={() => setIsAddNoteOpen(false)}>
                                                                    Annuler
                                                                </Button>
                                                                <Button type="submit">
                                                                    Ajouter
                                                                </Button>
                                                            </div>
                                                        </form>
                                                    </DialogContent>
                                                </Dialog>
                                                <Button variant="outline" size="sm">
                                                    <Mail className="mr-2 h-4 w-4" />
                                                    Envoyer un email
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <Tabs defaultValue="all">
                                            <div className="flex justify-end mb-4">
                                                <TabsList>
                                                    <TabsTrigger value="all">Tout</TabsTrigger>
                                                    <TabsTrigger value="notes">Notes</TabsTrigger>
                                                    <TabsTrigger value="emails">Emails</TabsTrigger>
                                                </TabsList>
                                            </div>
                                            <TabsContent value="all" className="py-4">
                                                {contact.notes.length === 0 ? (
                                                    <div className="text-sm text-muted-foreground text-center py-8">
                                                        Aucune communication pour le moment
                                                    </div>
                                                ) : (
                                                    <div className="space-y-4">
                                                        {contact.notes.map((note) => (
                                                            <div key={note._id} className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
                                                                <MessageSquare className="h-5 w-5 text-muted-foreground mt-1" />
                                                                <div className="flex-1">
                                                                    <div className="flex items-center justify-between gap-2 mb-2">
                                                                        <div>
                                                                            <span className="font-medium text-sm">
                                                                                {note.createdBy.firstname} {note.createdBy.lastname}
                                                                            </span>
                                                                            <span className="text-xs text-muted-foreground ml-2">•</span>
                                                                            <span className="text-xs text-muted-foreground ml-2">
                                                                                {new Date(note.createdAt).toLocaleString('fr-FR', {
                                                                                    dateStyle: 'long',
                                                                                    timeStyle: 'short'
                                                                                })}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2">
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                onClick={() => {
                                                                                    setSelectedNote(note)
                                                                                    setEditedNoteContent(note.content)
                                                                                    setIsEditNoteOpen(true)
                                                                                }}
                                                                            >
                                                                                <Pencil className="h-4 w-4" />
                                                                            </Button>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="text-red-600 hover:text-red-700"
                                                                                onClick={() => handleDeleteNote(note._id)}
                                                                            >
                                                                                <Trash2 className="h-4 w-4" />
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-sm whitespace-pre-wrap">{note.content}</div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </TabsContent>
                                            <TabsContent value="notes" className="py-4">
                                                {contact.notes.length === 0 ? (
                                                    <div className="text-sm text-muted-foreground text-center py-8">
                                                        Aucune note pour le moment
                                                    </div>
                                                ) : (
                                                    <div className="space-y-4">
                                                        {contact.notes.map((note) => (
                                                            <div key={note._id} className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
                                                                <MessageSquare className="h-5 w-5 text-muted-foreground mt-1" />
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <span className="font-medium text-sm">
                                                                            {note.createdBy.firstname} {note.createdBy.lastname}
                                                                        </span>
                                                                        <span className="text-xs text-muted-foreground">•</span>
                                                                        <span className="text-xs text-muted-foreground">
                                                                            {new Date(note.createdAt).toLocaleString('fr-FR', {
                                                                                dateStyle: 'long',
                                                                                timeStyle: 'short'
                                                                            })}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-sm whitespace-pre-wrap">{note.content}</div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </TabsContent>
                                            <TabsContent value="emails" className="py-4">
                                                <div className="text-sm text-muted-foreground text-center py-8">
                                                    Aucun email pour le moment
                                                </div>
                                            </TabsContent>
                                        </Tabs>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Colonne de droite - Objets associés */}
                            <div className="w-1/4 space-y-4">
                                {/* Card Organisation */}
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle>Organisation</CardTitle>
                                            {!contact.organization && (
                                                <Dialog open={isAddOrganizationOpen} onOpenChange={setIsAddOrganizationOpen}>
                                                    <DialogTrigger asChild>
                                                        <Button variant="outline" size="sm">
                                                            <Plus className="mr-2 h-4 w-4" />
                                                            Associer
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader>
                                                            <DialogTitle>Associer une organisation</DialogTitle>
                                                            <DialogDescription>
                                                                Sélectionnez une organisation à associer à ce contact.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <form onSubmit={handleAddOrganization} className="space-y-4">
                                                            <div className="space-y-2">
                                                                <Label htmlFor="organization-select">Organisation</Label>
                                                                <Popover open={isOrganizationSelectOpen} onOpenChange={setIsOrganizationSelectOpen}>
                                                                    <PopoverTrigger asChild>
                                                                        <Button
                                                                            variant="outline"
                                                                            role="combobox"
                                                                            aria-expanded={isOrganizationSelectOpen}
                                                                            className="w-full justify-between"
                                                                        >
                                                                            {selectedOrganizationId
                                                                                ? availableOrganizations.find((org) => org._id === selectedOrganizationId)?.name
                                                                                : "Sélectionner une organisation..."}
                                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                                        </Button>
                                                                    </PopoverTrigger>
                                                                    <PopoverContent className="w-full p-0">
                                                                        <Command>
                                                                            <CommandInput placeholder="Rechercher une organisation..." />
                                                                            <CommandList>
                                                                                <CommandEmpty>Aucune organisation trouvée.</CommandEmpty>
                                                                                <CommandGroup>
                                                                                    {availableOrganizations.map((org) => (
                                                                                        <CommandItem
                                                                                            key={org._id}
                                                                                            value={`${org.name} ${org.email}`}
                                                                                            onSelect={() => {
                                                                                                setSelectedOrganizationId(org._id === selectedOrganizationId ? "" : org._id)
                                                                                                setIsOrganizationSelectOpen(false)
                                                                                            }}
                                                                                        >
                                                                                            <Check
                                                                                                className={`mr-2 h-4 w-4 ${selectedOrganizationId === org._id ? "opacity-100" : "opacity-0"
                                                                                                    }`}
                                                                                            />
                                                                                            {org.name}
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
                                                                    setIsAddOrganizationOpen(false)
                                                                    setSelectedOrganizationId('')
                                                                    setIsOrganizationSelectOpen(false)
                                                                }}>
                                                                    Annuler
                                                                </Button>
                                                                <Button type="submit" disabled={!selectedOrganizationId}>
                                                                    Associer
                                                                </Button>
                                                            </div>
                                                        </form>
                                                    </DialogContent>
                                                </Dialog>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        {contact.organization ? (
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <Building2 className="h-8 w-8 text-muted-foreground" />
                                                        <div>
                                                            <div className="font-medium">{contact.organization.name}</div>
                                                            <div className="text-sm text-muted-foreground">{contact.organization.email}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => window.location.href = `/admin/organizations/${contact.organization?._id}`}
                                                        >
                                                            <ExternalLink className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-600 hover:text-red-700"
                                                            onClick={handleRemoveOrganization}
                                                        >
                                                            <UserMinus className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                {contact.organization.phone && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Téléphone</p>
                                                        <div className="flex items-center gap-2">
                                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                                            <a href={`tel:${contact.organization.phone}`} className="text-blue-600 hover:underline">
                                                                {contact.organization.phone}
                                                            </a>
                                                        </div>
                                                    </div>
                                                )}
                                                {contact.organization.website && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Site web</p>
                                                        <div className="flex items-center gap-2">
                                                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                                            <a href={contact.organization.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                                                {contact.organization.website}
                                                            </a>
                                                        </div>
                                                    </div>
                                                )}
                                                {contact.organization.city && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Ville</p>
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                                            <span>{contact.organization.city} {contact.organization.postalCode}</span>
                                                        </div>
                                                    </div>
                                                )}
                                                {contact.organization.industry && (
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium text-muted-foreground">Secteur d'activité</p>
                                                        <div className="flex items-center gap-2">
                                                            <Building2 className="h-4 w-4 text-muted-foreground" />
                                                            <span>{contact.organization.industry}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-muted-foreground text-center py-8">
                                                Aucune organisation associée à ce contact
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {contact.candidate?.applications && contact.candidate.applications.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Candidatures ({contact.candidate.applications.length})</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {contact.candidate.applications.map((application) => (
                                                    <div key={application._id} className="flex flex-col space-y-2 p-4 rounded-lg border bg-card shadow-sm">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex-1">
                                                                <div className="font-medium">
                                                                    {application.jobId.title}
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                    <span>{application.jobId.contractType}</span>
                                                                    <span>•</span>
                                                                    <span>{application.jobId.workMode}</span>
                                                                </div>
                                                            </div>
                                                            <a
                                                                href={`/admin/jobs/${application.jobId._id}/candidates`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="shrink-0"
                                                            >
                                                                <Button variant="outline" size="sm">
                                                                    Voir l'offre
                                                                </Button>
                                                            </a>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${application.jobId.status === 'PUBLISHED'
                                                                ? 'bg-green-100 text-green-800'
                                                                : application.jobId.status === 'CLOSED'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {application.jobId.status === 'PUBLISHED' ? 'Publié' :
                                                                    application.jobId.status === 'CLOSED' ? 'Fermé' : 'Brouillon'}
                                                            </span>
                                                            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-800">
                                                                {application.status === 'IN_PROGRESS' ? 'En cours' :
                                                                    application.status === 'ACCEPTED' ? 'Accepté' :
                                                                        application.status === 'REJECTED' ? 'Refusé' : 'Nouveau'}
                                                            </span>
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            Candidature du {new Date(application.createdAt).toLocaleDateString('fr-FR', {
                                                                day: 'numeric',
                                                                month: 'long',
                                                                year: 'numeric'
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        </div>
    )
} 