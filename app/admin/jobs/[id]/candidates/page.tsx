'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, ArrowUpDown, Pencil, Trash2, MessageSquarePlus } from "lucide-react"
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
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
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
import { Pagination, PaginationData } from "@/components/ui/pagination"

interface Note {
    _id: string
    content: string
    createdBy?: {
        firstname: string
        lastname: string
    }
    createdAt: string
}

interface Contact {
    _id: string
    firstname: string
    lastname: string
    email: string
    phone: string
    linkedin: string
    city: string
    notes: string[]
    createdAt: string
    updatedAt: string
    __v: number
}

interface Candidate {
    _id: string
    contact: Contact
}

interface Application {
    _id: string
    jobId: string
    candidateId: {
        _id: string
        contact: string
        experienceLevel: string
        yearsOfExperience: number
        skills: string[]
    }
    status: ApplicationStatus
    createdAt: string
    updatedAt: string
    __v: number
    candidate: {
        _id: string
        contact: Contact
        experienceLevel: string
        yearsOfExperience: number
        skills: string[]
    }
}

interface Job {
    _id: string
    title: string
    description: string
    contractType: string
    location: string
    workMode: string
    experienceLevel: string
    requiredSkills: string[]
    applications: Application[]
    createdAt: string
    updatedAt: string
    __v: number
    status: string
}

interface JobResponse {
    data: Job
}

enum ApplicationStatus {
    IN_PROGRESS = 'IN_PROGRESS',
    ACCEPTED = 'ACCEPTED',
    REJECTED = 'REJECTED'
}

interface JobCandidatesPageProps {
    params: Promise<{ id: string }>
}

export default function JobCandidatesPage({ params }: JobCandidatesPageProps) {
    const resolvedParams = React.use(params)
    const jobId = resolvedParams.id

    const [job, setJob] = React.useState<Job | null>(null)
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedApplication, setSelectedApplication] = React.useState<Application | null>(null)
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
        status: 'all' as 'all' | ApplicationStatus,
        sortBy: 'updatedAt' as keyof Application,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newNote, setNewNote] = React.useState({
        content: ''
    })
    const [isNotesOpen, setIsNotesOpen] = React.useState(false)
    const [selectedNotes, setSelectedNotes] = React.useState<string[]>([])
    const [selectedContactId, setSelectedContactId] = React.useState<string | null>(null)
    const [notesData, setNotesData] = React.useState<{
        data: Note[]
        pagination: PaginationData
    } | null>(null)

    React.useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await fetchAPI(`/job-admin/${jobId}`)
                const data = await response.json()
                if (data) {
                    setJob(data)
                    setPagination({
                        ...pagination,
                        totalItems: data.applications?.length || 0,
                        totalPages: Math.ceil((data.applications?.length || 0) / pagination.itemsPerPage)
                    })
                }
            } catch (error) {
                console.error('Erreur lors de la récupération des candidatures:', error)
            }
        }

        fetchJob()
    }, [jobId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedApplication) return

        try {
            const response = await fetchAPI(`/job-admin/contacts/${selectedApplication.candidate.contact._id}/notes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    content: newNote.content
                }),
            })
            if (response.ok) {
                const data = await response.json()
                setJob(prev => {
                    if (!prev) return null
                    return {
                        ...prev,
                        applications: prev.applications.map(app => {
                            if (app._id === selectedApplication._id) {
                                return {
                                    ...app,
                                    candidate: {
                                        ...app.candidate,
                                        contact: {
                                            ...app.candidate.contact,
                                            notes: [...app.candidate.contact.notes, data._id]
                                        }
                                    }
                                }
                            }
                            return app
                        })
                    }
                })
                setIsOpen(false)
                setNewNote({ content: '' })
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout de la note:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedApplication) return

        try {
            const response = await fetchAPI(`/job-admin/${jobId}/applications/${selectedApplication._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedApplication),
            })
            if (response.ok) {
                const data = await response.json()
                setJob(prev => {
                    if (!prev) return null
                    return {
                        ...prev,
                        applications: prev.applications.map(app =>
                            app._id === data._id ? data : app
                        )
                    }
                })
                setIsEditOpen(false)
                setSelectedApplication(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la candidature:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedApplication) return

        try {
            const response = await fetchAPI(`/job-admin/${jobId}/applications/${selectedApplication._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setJob(prev => {
                    if (!prev) return null
                    return {
                        ...prev,
                        applications: prev.applications.filter(app => app._id !== selectedApplication._id)
                    }
                })
                setIsDeleteOpen(false)
                setSelectedApplication(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de la candidature:', error)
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
        handleFilterChange('status', value as 'all' | ApplicationStatus)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    const handleNotesClick = (noteIds: string[], contactId: string) => {
        setSelectedNotes(noteIds)
        setSelectedContactId(contactId)
        setIsNotesOpen(true)
        fetchNotes(contactId)
    }

    const fetchNotes = async (contactId: string, page: number = 1) => {
        try {
            const response = await fetchAPI(`/job-admin/contacts/${contactId}/notes?page=${page}&limit=10`)
            const data = await response.json()
            setNotesData(data)
        } catch (error) {
            console.error('Erreur lors de la récupération des notes:', error)
        }
    }

    const handleNotesPageChange = (newPage: number) => {
        if (selectedContactId) {
            fetchNotes(selectedContactId, newPage)
        }
    }

    const filteredApplications = React.useMemo(() => {
        if (!job || !job.applications) return []
        return job.applications
            .filter(application => {
                const matchesSearch = filters.search === '' ||
                    application.candidate.contact.firstname.toLowerCase().includes(filters.search.toLowerCase()) ||
                    application.candidate.contact.lastname.toLowerCase().includes(filters.search.toLowerCase()) ||
                    application.candidate.contact.email.toLowerCase().includes(filters.search.toLowerCase())

                const matchesStatus = filters.status === 'all' || application.status === filters.status

                return matchesSearch && matchesStatus
            })
            .sort((a, b) => {
                const aValue = a[filters.sortBy]
                const bValue = b[filters.sortBy]

                if (filters.sortOrder === 'asc') {
                    return aValue > bValue ? 1 : -1
                } else {
                    return aValue < bValue ? 1 : -1
                }
            })
    }, [job, filters])

    const getStatusLabel = (status: ApplicationStatus) => {
        switch (status) {
            case ApplicationStatus.IN_PROGRESS:
                return 'En cours'
            case ApplicationStatus.ACCEPTED:
                return 'Accepté'
            case ApplicationStatus.REJECTED:
                return 'Rejeté'
            default:
                return status
        }
    }

    if (!job) {
        return (
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_JOBS_ACCESS]}>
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
                                        <BreadcrumbLink href="/admin/jobs">Gestion des offres</BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href={`/admin/jobs/${jobId}/candidates`}>Candidatures</BreadcrumbLink>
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
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_JOBS_ACCESS]}>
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
                                    <BreadcrumbLink href="/admin/jobs">Gestion des offres</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href={`/admin/jobs/${jobId}/candidates`}>Candidatures</BreadcrumbLink>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                        <Card>
                            <CardHeader>
                                <CardTitle>Candidatures pour l'offre {job.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-4 mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Rechercher une candidature..."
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
                                                <SelectValue placeholder="Statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Tous les statuts</SelectItem>
                                                <SelectItem value={ApplicationStatus.IN_PROGRESS}>En cours</SelectItem>
                                                <SelectItem value={ApplicationStatus.ACCEPTED}>Accepté</SelectItem>
                                                <SelectItem value={ApplicationStatus.REJECTED}>Rejeté</SelectItem>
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
                                                <SelectItem value="candidate.contact.lastname-desc">Nom (Z-A)</SelectItem>
                                                <SelectItem value="candidate.contact.lastname-asc">Nom (A-Z)</SelectItem>
                                                <SelectItem value="candidate.contact.firstname-desc">Prénom (Z-A)</SelectItem>
                                                <SelectItem value="candidate.contact.firstname-asc">Prénom (A-Z)</SelectItem>
                                                <SelectItem value="candidate.contact.email-desc">Email (Z-A)</SelectItem>
                                                <SelectItem value="candidate.contact.email-asc">Email (A-Z)</SelectItem>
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
                                            <TableHead>Compétences</TableHead>
                                            <TableHead>Statut</TableHead>
                                            <TableHead>Notes</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredApplications.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-4">
                                                    Aucune candidature trouvée
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredApplications
                                                .slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage)
                                                .map((application) => (
                                                    <TableRow key={application._id}>
                                                        <TableCell className="font-medium">{application.candidate.contact.lastname}</TableCell>
                                                        <TableCell>{application.candidate.contact.firstname}</TableCell>
                                                        <TableCell>{application.candidate.contact.email}</TableCell>
                                                        <TableCell>{application.candidate.contact.phone}</TableCell>
                                                        <TableCell>
                                                            <div className="flex flex-wrap gap-1">
                                                                {application.candidate.skills.map((skill, index) => (
                                                                    <span key={index} className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                                                        {skill}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${application.status === ApplicationStatus.ACCEPTED ? 'bg-green-100 text-green-800' :
                                                                application.status === ApplicationStatus.REJECTED ? 'bg-red-100 text-red-800' :
                                                                    'bg-blue-100 text-blue-800'
                                                                }`}>
                                                                {getStatusLabel(application.status)}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="flex items-center gap-2"
                                                                onClick={() => handleNotesClick(application.candidate.contact.notes || [], application.candidate.contact._id)}
                                                            >
                                                                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                                                    {application.candidate.contact.notes?.length || 0}
                                                                </span>
                                                                Notes
                                                            </Button>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <Dialog open={isOpen && selectedApplication?._id === application._id} onOpenChange={(open) => {
                                                                    if (open) {
                                                                        setSelectedApplication(application)
                                                                    } else {
                                                                        setSelectedApplication(null)
                                                                    }
                                                                    setIsOpen(open)
                                                                }}>
                                                                    <DialogTrigger asChild>
                                                                        <Button variant="ghost" size="icon">
                                                                            <MessageSquarePlus className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <DialogContent>
                                                                        <DialogHeader>
                                                                            <DialogTitle>Ajouter une note</DialogTitle>
                                                                            <DialogDescription>
                                                                                Ajoutez une note pour cette candidature.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <form onSubmit={handleSubmit} className="space-y-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="content">Note</Label>
                                                                                <Textarea
                                                                                    id="content"
                                                                                    value={newNote.content}
                                                                                    onChange={(e) => setNewNote({ content: e.target.value })}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="flex justify-end gap-2">
                                                                                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                                                                                    Annuler
                                                                                </Button>
                                                                                <Button type="submit">
                                                                                    Ajouter
                                                                                </Button>
                                                                            </div>
                                                                        </form>
                                                                    </DialogContent>
                                                                </Dialog>
                                                                <Dialog open={isEditOpen && selectedApplication?._id === application._id} onOpenChange={(open) => {
                                                                    if (open) {
                                                                        setSelectedApplication(application)
                                                                    } else {
                                                                        setSelectedApplication(null)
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
                                                                            <DialogTitle>Modifier la candidature</DialogTitle>
                                                                            <DialogDescription>
                                                                                Modifiez les informations de cette candidature.
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <form onSubmit={handleEdit} className="space-y-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="lastname">Nom</Label>
                                                                                <Input
                                                                                    id="lastname"
                                                                                    value={selectedApplication?.candidate.contact.lastname || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                lastname: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="firstname">Prénom</Label>
                                                                                <Input
                                                                                    id="firstname"
                                                                                    value={selectedApplication?.candidate.contact.firstname || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                firstname: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="email">Email</Label>
                                                                                <Input
                                                                                    id="email"
                                                                                    type="email"
                                                                                    value={selectedApplication?.candidate.contact.email || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                email: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="phone">Téléphone</Label>
                                                                                <Input
                                                                                    id="phone"
                                                                                    value={selectedApplication?.candidate.contact.phone || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                phone: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="linkedin">LinkedIn</Label>
                                                                                <Input
                                                                                    id="linkedin"
                                                                                    value={selectedApplication?.candidate.contact.linkedin || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                linkedin: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="city">Ville</Label>
                                                                                <Input
                                                                                    id="city"
                                                                                    value={selectedApplication?.candidate.contact.city || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            contact: {
                                                                                                ...selectedApplication.candidate.contact,
                                                                                                city: e.target.value
                                                                                            }
                                                                                        }
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="skills">Compétences</Label>
                                                                                <Textarea
                                                                                    id="skills"
                                                                                    value={selectedApplication?.candidate.skills.join('\n') || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            skills: e.target.value.split('\n').filter(skill => skill.trim())
                                                                                        }
                                                                                    } : null)}
                                                                                    placeholder="Une compétence par ligne"
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="experienceLevel">Niveau d'expérience</Label>
                                                                                <Input
                                                                                    id="experienceLevel"
                                                                                    value={selectedApplication?.candidate.experienceLevel || ''}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            experienceLevel: e.target.value
                                                                                        }
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="yearsOfExperience">Années d'expérience</Label>
                                                                                <Input
                                                                                    id="yearsOfExperience"
                                                                                    type="number"
                                                                                    value={selectedApplication?.candidate.yearsOfExperience || 0}
                                                                                    onChange={(e) => setSelectedApplication(selectedApplication ? {
                                                                                        ...selectedApplication,
                                                                                        candidate: {
                                                                                            ...selectedApplication.candidate,
                                                                                            yearsOfExperience: parseInt(e.target.value)
                                                                                        }
                                                                                    } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="status">Statut</Label>
                                                                                <Select
                                                                                    value={selectedApplication?.status || ApplicationStatus.IN_PROGRESS}
                                                                                    onValueChange={(value) => setSelectedApplication(selectedApplication ? { ...selectedApplication, status: value as ApplicationStatus } : null)}
                                                                                >
                                                                                    <SelectTrigger>
                                                                                        <SelectValue placeholder="Sélectionner un statut" />
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        <SelectItem value={ApplicationStatus.IN_PROGRESS}>En cours</SelectItem>
                                                                                        <SelectItem value={ApplicationStatus.ACCEPTED}>Accepté</SelectItem>
                                                                                        <SelectItem value={ApplicationStatus.REJECTED}>Rejeté</SelectItem>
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
                                                                <Dialog open={isDeleteOpen && selectedApplication?._id === application._id} onOpenChange={(open: boolean) => {
                                                                    if (open) {
                                                                        setSelectedApplication(application)
                                                                    } else {
                                                                        setSelectedApplication(null)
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
                                                                            <DialogTitle>Supprimer la candidature</DialogTitle>
                                                                            <DialogDescription>
                                                                                Êtes-vous sûr de vouloir supprimer cette candidature ? Cette action est irréversible.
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
                                                ))
                                        )}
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
                <Dialog open={isNotesOpen} onOpenChange={setIsNotesOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Notes</DialogTitle>
                            <DialogDescription>
                                Liste des notes pour ce candidat.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            {!notesData ? (
                                <p className="text-sm text-gray-500">Chargement des notes...</p>
                            ) : notesData.data.length === 0 ? (
                                <p className="text-sm text-gray-500">Aucune note</p>
                            ) : (
                                <>
                                    <div className="space-y-4">
                                        {notesData.data.map((note) => (
                                            <div key={note._id} className="border border-border rounded-lg p-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium">
                                                        {note.createdBy?.firstname} {note.createdBy?.lastname}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {new Date(note.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600">{note.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {notesData.pagination.totalPages > 1 && (
                                        <div className="flex justify-center mt-4">
                                            <Pagination
                                                pagination={notesData.pagination}
                                                onPageChange={handleNotesPageChange}
                                                onItemsPerPageChange={() => { }}
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </SidebarProvider>
        </AuthGuard>
    )
} 