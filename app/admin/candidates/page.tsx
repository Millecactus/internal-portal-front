'use client'

import { AdminHeader } from "@/components/admin-header"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { fetchAPI } from "@/lib/api-request-utils"
import { PERMISSIONS } from "@/lib/roles-utils"
import { ArrowUpDown, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react"
import * as React from "react"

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

enum ExperienceLevel {
    JUNIOR = 'JUNIOR',
    CONFIRMED = 'CONFIRMED',
    SENIOR = 'SENIOR'
}

interface Candidate {
    _id: string
    contact: Contact
    experienceLevel: ExperienceLevel
    yearsOfExperience: number
    skills: string[]
    createdAt: string
    updatedAt: string
    
}

interface JobApplication {
    _id: string
    candidateId: Candidate
    jobId: {
        title: string
        contractType: string
        workMode: string
        experienceLevel: string
        requiredSkills: string[]
        location: string
        salaryRange: string
    }
    documents: { 
        name: string; 
        fileId: string;
        url: string }[]
}


interface CandidateResponse {
    data: Candidate[]
    pagination: PaginationData
}

export default function AdminCandidatesPage() {
    const [candidates, setCandidates] = React.useState<Candidate[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedCandidate, setSelectedCandidate] = React.useState<Candidate | null>(null)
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
        experienceLevel: 'all' as 'all' | ExperienceLevel,
        sortBy: 'updatedAt' as keyof Candidate,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newCandidate, setNewCandidate] = React.useState({
        contact: {
            firstname: '',
            lastname: '',
            email: '',
            phone: '',
            linkedin: '',
            city: ''
        },
        experienceLevel: ExperienceLevel.JUNIOR,
        yearsOfExperience: 0,
        skills: [] as string[]
    })

    React.useEffect(() => {
        const fetchCandidates = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.experienceLevel !== 'all' && { experienceLevel: filters.experienceLevel }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/candidate-admin?${queryParams.toString()}`)
                const data: CandidateResponse = await response.json()
                setCandidates(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des candidats:', error)
            }
        }

        fetchCandidates()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    // Récupération des candidatures d'un candidat
    const fetchJobApplication = async (candidateId: string): Promise<JobApplication | null> => {
        try {
            const response = await fetchAPI(`/job-application/by-candidate/${candidateId}`)
            if (!response.ok) throw new Error("Erreur lors de la récupération de la candidature")
            const data: JobApplication = await response.json()
            return data
        } catch (error) {
            console.error(error)
            return null
        }
    }

    // Récupération de l'URL du CV d'un candidat
    const fetchCVUrl = async (fileId: string): Promise<string | null> => {
        try {
            const response = await fetchAPI(`/edrm-storage/files/${fileId}/download-url`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ expiresIn: 3600 }) // 1 heure
            })
            if (!response.ok) throw new Error("Erreur lors de la récupération de l'URL")
            const data = await response.json()
            return data.data.downloadUrl
        } catch (error) {
            console.error('Erreur lors de la récupération du CV:', error)
            return null
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/candidate-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCandidate),
            })
            if (response.ok) {
                const data = await response.json()
                setCandidates([data, ...candidates])
                setIsOpen(false)
                setNewCandidate({
                    contact: {
                        firstname: '',
                        lastname: '',
                        email: '',
                        phone: '',
                        linkedin: '',
                        city: ''
                    },
                    experienceLevel: ExperienceLevel.JUNIOR,
                    yearsOfExperience: 0,
                    skills: []
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création du candidat:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedCandidate) return

        try {
            const response = await fetchAPI(`/candidate-admin/${selectedCandidate._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedCandidate),
            })
            if (response.ok) {
                const data = await response.json()
                setCandidates(candidates.map(candidate => candidate._id === data._id ? data : candidate))
                setIsEditOpen(false)
                setSelectedCandidate(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification du candidat:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedCandidate) return

        try {
            const response = await fetchAPI(`/candidate-admin/${selectedCandidate._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setCandidates(candidates.filter(candidate => candidate._id !== selectedCandidate._id))
                setIsDeleteOpen(false)
                setSelectedCandidate(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du candidat:', error)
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

    const handleExperienceLevelChange = (value: string) => {
        handleFilterChange('experienceLevel', value as 'all' | ExperienceLevel)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_CANDIDATES_ACCESS]}>
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des candidats", href: "/admin/candidates" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des candidats</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau candidat
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau candidat</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouveau candidat.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="firstname">Prénom</Label>
                                                    <Input
                                                        id="firstname"
                                                        value={newCandidate.contact.firstname}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, firstname: e.target.value }
                                                        })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="lastname">Nom</Label>
                                                    <Input
                                                        id="lastname"
                                                        value={newCandidate.contact.lastname}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, lastname: e.target.value }
                                                        })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email">Email</Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={newCandidate.contact.email}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, email: e.target.value }
                                                        })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="phone">Téléphone</Label>
                                                    <Input
                                                        id="phone"
                                                        value={newCandidate.contact.phone}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, phone: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="linkedin">LinkedIn</Label>
                                                    <Input
                                                        id="linkedin"
                                                        value={newCandidate.contact.linkedin}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, linkedin: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="city">Ville</Label>
                                                    <Input
                                                        id="city"
                                                        value={newCandidate.contact.city}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            contact: { ...newCandidate.contact, city: e.target.value }
                                                        })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="experienceLevel">Niveau d'expérience</Label>
                                                    <Select
                                                        value={newCandidate.experienceLevel}
                                                        onValueChange={(value) => setNewCandidate({
                                                            ...newCandidate,
                                                            experienceLevel: value as ExperienceLevel
                                                        })}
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
                                                    <Label htmlFor="yearsOfExperience">Années d'expérience</Label>
                                                    <Input
                                                        id="yearsOfExperience"
                                                        type="number"
                                                        value={newCandidate.yearsOfExperience}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            yearsOfExperience: parseInt(e.target.value)
                                                        })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="skills">Compétences</Label>
                                                    <Textarea
                                                        id="skills"
                                                        value={newCandidate.skills.join('\n')}
                                                        onChange={(e) => setNewCandidate({
                                                            ...newCandidate,
                                                            skills: e.target.value.split('\n').filter(skill => skill.trim())
                                                        })}
                                                        placeholder="Une compétence par ligne"
                                                        required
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
                                                    placeholder="Rechercher un candidat..."
                                                    className="pl-8"
                                                    value={filters.search}
                                                    onChange={handleSearchChange}
                                                />
                                            </div>
                                            <Select
                                                value={filters.experienceLevel}
                                                onValueChange={handleExperienceLevelChange}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Niveau d'expérience" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les niveaux</SelectItem>
                                                    <SelectItem value={ExperienceLevel.JUNIOR}>Junior</SelectItem>
                                                    <SelectItem value={ExperienceLevel.CONFIRMED}>Confirmé</SelectItem>
                                                    <SelectItem value={ExperienceLevel.SENIOR}>Senior</SelectItem>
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
                                                    <SelectItem value="contact.lastname-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="contact.lastname-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="contact.firstname-desc">Prénom (Z-A)</SelectItem>
                                                    <SelectItem value="contact.firstname-asc">Prénom (A-Z)</SelectItem>
                                                    <SelectItem value="contact.email-desc">Email (Z-A)</SelectItem>
                                                    <SelectItem value="contact.email-asc">Email (A-Z)</SelectItem>
                                                    <SelectItem value="experienceLevel-desc">Expérience (Z-A)</SelectItem>
                                                    <SelectItem value="experienceLevel-asc">Expérience (A-Z)</SelectItem>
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
                                                <TableHead>Expérience</TableHead>
                                                <TableHead>Compétences</TableHead>
                                                <TableHead>CV</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {candidates.map((candidate) => (
                                                <TableRow key={candidate._id}>
                                                    <TableCell className="font-medium">
                                                        {candidate.contact?.lastname}
                                                    </TableCell>
                                                    <TableCell>{candidate.contact?.firstname}</TableCell>
                                                    <TableCell>{candidate.contact?.email}</TableCell>
                                                    <TableCell>{candidate.contact?.phone}</TableCell>
                                                    <TableCell>{candidate.contact?.city}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{candidate.experienceLevel}</span>
                                                            <span className="text-xs text-muted-foreground">{candidate.yearsOfExperience} ans</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-1">
                                                            {candidate.skills.map((skill, index) => (
                                                                <span key={index} className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={async () => {
                                                                const application = await fetchJobApplication(candidate._id)
                                                                if (application && application.documents?.length > 0) {
                                                                    // Récupérer l'URL de téléchargement du premier document
                                                                    const cvUrl = await fetchCVUrl(application.documents[0].fileId)
                                                                    if (cvUrl) {
                                                                        window.open(cvUrl, "_blank")
                                                                    } else {
                                                                        alert("Erreur lors de la récupération du CV")
                                                                    }
                                                                } else {
                                                                    alert("Aucun CV téléchargé")
                                                                }
                                                            }}
                                                        >
                                                            Voir CV
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => window.location.href = `/admin/contacts/${candidate.contact._id}`}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isEditOpen && selectedCandidate?._id === candidate._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedCandidate(candidate)
                                                                } else {
                                                                    setSelectedCandidate(null)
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
                                                                        <DialogTitle>Modifier le candidat</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations du candidat.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-firstname">Prénom</Label>
                                                                            <Input
                                                                                id="edit-firstname"
                                                                                value={selectedCandidate?.contact.firstname || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, firstname: e.target.value }
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-lastname">Nom</Label>
                                                                            <Input
                                                                                id="edit-lastname"
                                                                                value={selectedCandidate?.contact.lastname || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, lastname: e.target.value }
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-email">Email</Label>
                                                                            <Input
                                                                                id="edit-email"
                                                                                type="email"
                                                                                value={selectedCandidate?.contact.email || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, email: e.target.value }
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-phone">Téléphone</Label>
                                                                            <Input
                                                                                id="edit-phone"
                                                                                value={selectedCandidate?.contact.phone || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, phone: e.target.value }
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-linkedin">LinkedIn</Label>
                                                                            <Input
                                                                                id="edit-linkedin"
                                                                                value={selectedCandidate?.contact.linkedin || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, linkedin: e.target.value }
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-city">Ville</Label>
                                                                            <Input
                                                                                id="edit-city"
                                                                                value={selectedCandidate?.contact.city || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    contact: { ...selectedCandidate.contact, city: e.target.value }
                                                                                } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-experienceLevel">Niveau d'expérience</Label>
                                                                            <Select
                                                                                value={selectedCandidate?.experienceLevel || ExperienceLevel.JUNIOR}
                                                                                onValueChange={(value) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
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
                                                                                value={selectedCandidate?.yearsOfExperience || 0}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    yearsOfExperience: parseInt(e.target.value)
                                                                                } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-skills">Compétences</Label>
                                                                            <Textarea
                                                                                id="edit-skills"
                                                                                value={selectedCandidate?.skills.join('\n') || ''}
                                                                                onChange={(e) => setSelectedCandidate(selectedCandidate ? {
                                                                                    ...selectedCandidate,
                                                                                    skills: e.target.value.split('\n').filter(skill => skill.trim())
                                                                                } : null)}
                                                                                placeholder="Une compétence par ligne"
                                                                                required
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
                                                            <Dialog open={isDeleteOpen && selectedCandidate?._id === candidate._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedCandidate(candidate)
                                                                } else {
                                                                    setSelectedCandidate(null)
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
                                                                        <DialogTitle>Supprimer le candidat</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer ce candidat ? Cette action est irréversible.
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
                </SidebarProvider>
            </AuthGuard>
        </div>
    )
}
