'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, X } from "lucide-react"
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
import { FileUpload } from "@/components/ui/file-upload"
import { EventImage } from "@/components/ui/event-image"
import { DateTimePicker } from "@/components/ui/datetime-picker"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Pagination, PaginationData } from "@/components/ui/pagination"
import Image from "next/image"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"

enum EventType {
    InPerson = 'InPerson',
    Online = 'Online'
}

interface Event {
    _id: string
    name: string
    description: string
    type: EventType
    location?: string
    date: Date
    link?: string
    maxParticipants: number
    registeredUsers: string[]
    imageFileId?: string
    imageUrl?: string // Fallback pour l'ancien modèle
}

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
    avatar?: string
}

interface EventResponse {
    data: Event[]
    pagination: PaginationData
}

export default function AdminEventsPage() {
    const [events, setEvents] = React.useState<Event[]>([])
    const [users, setUsers] = React.useState<User[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isAddParticipantsOpen, setIsAddParticipantsOpen] = React.useState(false)
    const [selectedEvent, setSelectedEvent] = React.useState<Event | null>(null)
    const [openUserSearch, setOpenUserSearch] = React.useState(false)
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
        type: 'all' as 'all' | EventType,
        sortBy: 'date' as keyof Event,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newEvent, setNewEvent] = React.useState({
        name: '',
        description: '',
        type: EventType.InPerson,
        location: '',
        date: new Date().toISOString().slice(0, 16),
        link: '',
        maxParticipants: 50,
        registeredUsers: [],
        imageFileId: ''
    })

    React.useEffect(() => {
        const fetchEvents = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.type !== 'all' && { type: filters.type }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/event-admin?${queryParams.toString()}`)
                const data: EventResponse = await response.json()
                setEvents(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des événements:', error)
            }
        }

        const fetchUsers = async () => {
            try {
                const response = await fetchAPI('/event-admin/autocomplete-users')
                const data = await response.json()
                setUsers(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des utilisateurs:', error)
            }
        }

        fetchEvents()
        fetchUsers()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            // La date est déjà en format local, on l'envoie directement
            // Le backend s'attend à recevoir une date en UTC
            const eventToCreate = {
                ...newEvent,
                date: new Date(newEvent.date)
            }

            const response = await fetchAPI('/event-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(eventToCreate),
            })
            if (response.ok) {
                const data = await response.json()
                setEvents([data, ...events])
                setIsOpen(false)
                setNewEvent({
                    name: '',
                    description: '',
                    type: EventType.InPerson,
                    location: '',
                    date: new Date().toISOString().slice(0, 16),
                    link: '',
                    maxParticipants: 50,
                    registeredUsers: [],
                    imageFileId: ''
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de l\'événement:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedEvent) return

        try {
            // La date est déjà en format local, on l'envoie directement
            const eventToUpdate = {
                ...selectedEvent,
                date: new Date(selectedEvent.date)
            }

            const response = await fetchAPI(`/event-admin/${selectedEvent._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(eventToUpdate),
            })
            if (response.ok) {
                const data = await response.json()
                setEvents(events.map(event => event._id === data._id ? data : event))
                setIsEditOpen(false)
                setSelectedEvent(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'événement:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedEvent) return

        try {
            const response = await fetchAPI(`/event-admin/${selectedEvent._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setEvents(events.filter(event => event._id !== selectedEvent._id))
                setIsDeleteOpen(false)
                setSelectedEvent(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'événement:', error)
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

    const handleTypeChange = (value: string) => {
        handleFilterChange('type', value as 'all' | EventType)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    const handleDateChange = (date: Date | undefined, isEdit: boolean = false) => {
        if (isEdit && selectedEvent && date) {
            setSelectedEvent({
                ...selectedEvent,
                date: date
            });
        } else if (date) {
            setNewEvent({
                ...newEvent,
                date: date.toISOString().slice(0, 16)
            });
        }
    }

    const handleMaxParticipantsChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
        const value = e.target.value ? parseInt(e.target.value) : 50;
        if (isEdit && selectedEvent) {
            setSelectedEvent({
                ...selectedEvent,
                maxParticipants: value
            });
        } else {
            setNewEvent({
                ...newEvent,
                maxParticipants: value
            });
        }
    }

    const handleAddParticipants = async (userId: string) => {
        if (!selectedEvent) return

        try {
            const response = await fetchAPI(`/event-admin/${selectedEvent._id}/participants`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userIds: [userId]
                }),
            })
            if (response.ok) {
                const data = await response.json()
                setEvents(events.map(event => event._id === data._id ? data : event))
                setSelectedEvent(data)
                setOpenUserSearch(false)
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout du participant:', error)
        }
    }

    const handleRemoveParticipants = async (userId: string) => {
        if (!selectedEvent) return

        try {
            const response = await fetchAPI(`/event-admin/${selectedEvent._id}/participants`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userIds: [userId]
                }),
            })
            if (response.ok) {
                const data = await response.json()
                setEvents(events.map(event => event._id === data._id ? data : event))
                setSelectedEvent(data)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du participant:', error)
        }
    }

    const filteredEvents = React.useMemo(() => {
        return events
            .filter(event => {
                const matchesSearch = filters.search === '' ||
                    event.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                    event.description.toLowerCase().includes(filters.search.toLowerCase()) ||
                    event.location?.toLowerCase().includes(filters.search.toLowerCase());

                const matchesType = filters.type === 'all' || event.type === filters.type;

                return matchesSearch && matchesType;
            })
            .sort((a, b) => {
                const aValue = a[filters.sortBy];
                const bValue = b[filters.sortBy];

                if (!aValue || !bValue) return 0;

                if (filters.sortOrder === 'asc') {
                    return aValue > bValue ? 1 : -1;
                } else {
                    return aValue < bValue ? 1 : -1;
                }
            });
    }, [events, filters]);

    const getTypeLabel = (type: EventType) => {
        switch (type) {
            case EventType.InPerson:
                return 'Présentiel'
            case EventType.Online:
                return 'En ligne'
            default:
                return type
        }
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_EVENTS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des événements", href: "/admin/events" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des événements</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvel événement
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouvel événement</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouvel événement.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="imageFileId">Image de l&apos;événement</Label>
                                                    <FileUpload
                                                        value={newEvent.imageFileId}
                                                        onChange={(fileId) => setNewEvent({ ...newEvent, imageFileId: fileId || '' })}
                                                        accept="image/*"
                                                        placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
                                                        entityName="event"
                                                        tenantId="default"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Nom</Label>
                                                    <Input
                                                        id="name"
                                                        value={newEvent.name}
                                                        onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newEvent.description}
                                                        onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="type">Type</Label>
                                                    <Select
                                                        value={newEvent.type}
                                                        onValueChange={(value) => setNewEvent({ ...newEvent, type: value as EventType })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={EventType.InPerson}>Présentiel</SelectItem>
                                                            <SelectItem value={EventType.Online}>En ligne</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="location">Lieu</Label>
                                                    <Input
                                                        id="location"
                                                        value={newEvent.location}
                                                        onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <DateTimePicker
                                                        label="Date et heure"
                                                        value={newEvent.date ? new Date(newEvent.date) : undefined}
                                                        onChange={(date) => handleDateChange(date)}
                                                        required
                                                        id="date"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="link">Lien</Label>
                                                    <Input
                                                        id="link"
                                                        value={newEvent.link}
                                                        onChange={(e) => setNewEvent({ ...newEvent, link: e.target.value })}
                                                        placeholder="https://example.com"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="maxParticipants">Nombre maximum de participants</Label>
                                                    <Input
                                                        id="maxParticipants"
                                                        type="number"
                                                        value={newEvent.maxParticipants}
                                                        onChange={(e) => handleMaxParticipantsChange(e)}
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
                                                    placeholder="Rechercher un événement..."
                                                    className="pl-8"
                                                    value={filters.search}
                                                    onChange={handleSearchChange}
                                                />
                                            </div>
                                            <Select
                                                value={filters.type}
                                                onValueChange={handleTypeChange}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Filtrer par type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les types</SelectItem>
                                                    <SelectItem value={EventType.InPerson}>Présentiel</SelectItem>
                                                    <SelectItem value={EventType.Online}>En ligne</SelectItem>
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
                                                    <SelectItem value="date-desc">Date (récent)</SelectItem>
                                                    <SelectItem value="date-asc">Date (ancien)</SelectItem>
                                                    <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="type-desc">Type (Z-A)</SelectItem>
                                                    <SelectItem value="type-asc">Type (A-Z)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Image</TableHead>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Lieu</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Participants</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredEvents
                                                .slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage)
                                                .map((event) => (
                                                    <TableRow key={event._id}>
                                                        <TableCell>
                                                            <EventImage
                                                                imageFileId={event.imageFileId}
                                                                imageUrl={event.imageUrl}
                                                                eventName={event.name}
                                                                width={40}
                                                                height={40}
                                                                className="rounded-md object-cover"
                                                            />
                                                        </TableCell>
                                                        <TableCell className="font-medium">{event.name}</TableCell>
                                                        <TableCell>{getTypeLabel(event.type)}</TableCell>
                                                        <TableCell>{event.location || '-'}</TableCell>
                                                        <TableCell>{new Date(event.date).toLocaleString('fr-FR', {
                                                            year: 'numeric',
                                                            month: 'numeric',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                            timeZone: 'Europe/Paris'
                                                        })}</TableCell>
                                                        <TableCell>{event.registeredUsers.length}{event.maxParticipants ? `/${event.maxParticipants}` : ''}</TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <Dialog open={isEditOpen && selectedEvent?._id === event._id} onOpenChange={(open) => {
                                                                    if (open) {
                                                                        setSelectedEvent(event)
                                                                    } else {
                                                                        setSelectedEvent(null)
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
                                                                            <DialogTitle>Modifier l&apos;événement</DialogTitle>
                                                                            <DialogDescription>
                                                                                Modifiez les informations de l&apos;événement.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <form onSubmit={handleEdit} className="space-y-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-imageFileId">Image de l&apos;événement</Label>
                                                                                <FileUpload
                                                                                    value={selectedEvent?.imageFileId}
                                                                                    onChange={(fileId) => setSelectedEvent(selectedEvent ? { ...selectedEvent, imageFileId: fileId || '' } : null)}
                                                                                    accept="image/*"
                                                                                    placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
                                                                                    entityName="event"
                                                                                    tenantId="default"
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-name">Nom</Label>
                                                                                <Input
                                                                                    id="edit-name"
                                                                                    value={selectedEvent?.name || ''}
                                                                                    onChange={(e) => setSelectedEvent(selectedEvent ? { ...selectedEvent, name: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-description">Description</Label>
                                                                                <Textarea
                                                                                    id="edit-description"
                                                                                    value={selectedEvent?.description || ''}
                                                                                    onChange={(e) => setSelectedEvent(selectedEvent ? { ...selectedEvent, description: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-type">Type</Label>
                                                                                <Select
                                                                                    value={selectedEvent?.type || EventType.InPerson}
                                                                                    onValueChange={(value) => setSelectedEvent(selectedEvent ? { ...selectedEvent, type: value as EventType } : null)}
                                                                                >
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Sélectionner un type" />
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        <SelectItem value={EventType.InPerson}>Présentiel</SelectItem>
                                                                                        <SelectItem value={EventType.Online}>En ligne</SelectItem>
                                                                                    </SelectContent>
                                                                                </Select>
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-location">Lieu</Label>
                                                                                <Input
                                                                                    id="edit-location"
                                                                                    value={selectedEvent?.location || ''}
                                                                                    onChange={(e) => setSelectedEvent(selectedEvent ? { ...selectedEvent, location: e.target.value } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <DateTimePicker
                                                                                    label="Date et heure"
                                                                                    value={selectedEvent?.date ? new Date(selectedEvent.date) : undefined}
                                                                                    onChange={(date) => handleDateChange(date, true)}
                                                                                    required
                                                                                    id="edit-date"
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-link">Lien</Label>
                                                                                <Input
                                                                                    id="edit-link"
                                                                                    value={selectedEvent?.link || ''}
                                                                                    onChange={(e) => setSelectedEvent(selectedEvent ? { ...selectedEvent, link: e.target.value } : null)}
                                                                                    placeholder="https://example.com"
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-maxParticipants">Nombre maximum de participants</Label>
                                                                                <Input
                                                                                    id="edit-maxParticipants"
                                                                                    type="number"
                                                                                    value={selectedEvent?.maxParticipants || 50}
                                                                                    onChange={(e) => handleMaxParticipantsChange(e, true)}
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
                                                                <Dialog open={isDeleteOpen && selectedEvent?._id === event._id} onOpenChange={(open: boolean) => {
                                                                    if (open) {
                                                                        setSelectedEvent(event)
                                                                    } else {
                                                                        setSelectedEvent(null)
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
                                                                            <DialogTitle>Supprimer l&apos;événement</DialogTitle>
                                                                            <DialogDescription>
                                                                                Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible.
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
                                                                <Dialog open={isAddParticipantsOpen && selectedEvent?._id === event._id} onOpenChange={(open) => {
                                                                    if (open) {
                                                                        setSelectedEvent(event)
                                                                    } else {
                                                                        setSelectedEvent(null)
                                                                    }
                                                                    setIsAddParticipantsOpen(open)
                                                                }}>
                                                                    <DialogTrigger asChild>
                                                                        <Button variant="ghost" size="icon">
                                                                            <Plus className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <DialogContent className="max-h-[90vh] overflow-y-auto">
                                                                        <DialogHeader>
                                                                            <DialogTitle>Gérer les participants</DialogTitle>
                                                                            <DialogDescription>
                                                                                Ajoutez ou retirez des participants de l&apos;événement.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <div className="space-y-4">
                                                                            <div className="space-y-2">
                                                                                <Label>Participants actuels</Label>
                                                                                <div className="flex flex-wrap gap-2 mb-2">
                                                                                    {selectedEvent?.registeredUsers.map((userId) => {
                                                                                        const user = users.find(u => u._id === userId)
                                                                                        if (!user) return null
                                                                                        return (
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
                                                                                                    onClick={() => handleRemoveParticipants(user._id)}
                                                                                                >
                                                                                                    <X className="h-3 w-3" />
                                                                                                </Button>
                                                                                            </div>
                                                                                        )
                                                                                    })}
                                                                                </div>
                                                                                <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                                                    <PopoverTrigger asChild>
                                                                                        <Button variant="outline" className="w-full justify-start">
                                                                                            <Plus className="mr-2 h-4 w-4" />
                                                                                            Sélectionner des participants
                                                                                        </Button>
                                                                                    </PopoverTrigger>
                                                                                    <PopoverContent className="w-[400px] p-0">
                                                                                        <Command>
                                                                                            <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                            <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                            <CommandGroup>
                                                                                                {users
                                                                                                    .filter(user => !selectedEvent?.registeredUsers.includes(user._id))
                                                                                                    .map((user) => (
                                                                                                        <CommandItem
                                                                                                            key={user._id}
                                                                                                            onSelect={() => handleAddParticipants(user._id)}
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
                                                                            <Button type="button" variant="outline" onClick={() => {
                                                                                setIsAddParticipantsOpen(false)
                                                                            }}>
                                                                                Fermer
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