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
import Editor from "@monaco-editor/react"
import { ArrowUpDown, Eye, Pencil, Plus, Search, Trash2, Users } from "lucide-react"
import * as React from "react"

interface Job {
    _id: string
    title: string
    description: string
    location: string
    contractType: string
    workMode: string
    experienceLevel: string
    requiredSkills: string[]
    status: JobStatus
    applications: string[]
    minSalary?: number
    maxSalary?: number
    alternance: AlternanceType
    applicationsCount: {
        total: number
        [key: string]: number
    }
}

interface JobResponse {
    data: Job[]
    pagination: PaginationData
}

enum JobStatus {
    Draft = 'DRAFT',
    Published = 'PUBLISHED',
    Closed = 'CLOSED'
}

enum ContractType {
    CDI = 'CDI',
    CDD = 'CDD',
    FREELANCE = 'FREELANCE',
    INTERNSHIP = 'STAGE',
    ALTERNANCE = 'ALTERNANCE'
}

enum WorkMode {
    HYBRID = 'HYBRIDE',
    ON_SITE = 'PRESENTIEL',
    REMOTE = 'REMOTE'
}

enum ExperienceLevel {
    JUNIOR = 'JUNIOR',
    CONFIRMED = 'CONFIRMED',
    SENIOR = 'SENIOR'
}

enum AlternanceType {
    NONE = 'AUCUNE',
    POSSIBLE = 'POSSIBLE',
    REQUIRED = 'REQUISE'
}

export default function AdminJobsPage() {
    const [jobs, setJobs] = React.useState<Job[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedJob, setSelectedJob] = React.useState<Job | null>(null)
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
        status: 'all' as 'all' | JobStatus,
        sortBy: 'updatedAt' as keyof Job,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newJob, setNewJob] = React.useState({
        title: '',
        description: '',
        location: 'Bordeaux',
        contractType: ContractType.CDI,
        workMode: WorkMode.HYBRID,
        experienceLevel: ExperienceLevel.JUNIOR,
        requiredSkills: [] as string[],
        status: JobStatus.Draft,
        minSalary: undefined as number | undefined,
        maxSalary: undefined as number | undefined,
        alternance: AlternanceType.NONE
    })

    React.useEffect(() => {
        const fetchJobs = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status !== 'all' && { status: filters.status }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/job-admin?${queryParams.toString()}`)
                const data: JobResponse = await response.json()
                setJobs(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des offres:', error)
            }
        }

        fetchJobs()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/job-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newJob),
            })
            if (response.ok) {
                const data = await response.json()
                setJobs([data, ...jobs])
                setIsOpen(false)
                setNewJob({
                    title: '',
                    description: '',
                    location: 'Bordeaux',
                    contractType: ContractType.CDI,
                    workMode: WorkMode.HYBRID,
                    experienceLevel: ExperienceLevel.JUNIOR,
                    requiredSkills: [],
                    status: JobStatus.Draft,
                    minSalary: undefined,
                    maxSalary: undefined,
                    alternance: AlternanceType.NONE
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de l\'offre:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedJob) return

        try {
            const response = await fetchAPI(`/job-admin/${selectedJob._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedJob),
            })
            if (response.ok) {
                const data = await response.json()
                setJobs(jobs.map(job => job._id === data._id ? data : job))
                setIsEditOpen(false)
                setSelectedJob(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'offre:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedJob) return

        try {
            const response = await fetchAPI(`/job-admin/${selectedJob._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setJobs(jobs.filter(job => job._id !== selectedJob._id))
                setIsDeleteOpen(false)
                setSelectedJob(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'offre:', error)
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
        handleFilterChange('status', value as 'all' | JobStatus)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    const formatEnum = (value: string) => {
        return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
    }

    const getStatusLabel = (status: JobStatus) => {
        switch (status) {
            case JobStatus.Draft:
                return 'Brouillon'
            case JobStatus.Published:
                return 'Publié'
            case JobStatus.Closed:
                return 'Fermé'
            default:
                return status
        }
    }

    const getAlternanceLabel = (alternance: AlternanceType) => {
        switch (alternance) {
            case AlternanceType.NONE:
                return 'Aucune'
            case AlternanceType.POSSIBLE:
                return 'Possible'
            case AlternanceType.REQUIRED:
                return 'Requis'
            default:
                return alternance
        }
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_JOBS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des offres", href: "/admin/jobs" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des offres d'emploi</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouvelle offre
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-h-[90vh] max-w-[90vw] w-[1200px] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Créer une nouvelle offre</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer une nouvelle offre d'emploi.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="title">Titre</Label>
                                                    <Input
                                                        id="title"
                                                        value={newJob.title}
                                                        onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <div className="border border-border rounded-md overflow-hidden">
                                                        <Editor
                                                            height="400px"
                                                            language="html"
                                                            value={newJob.description}
                                                            onChange={(value) => setNewJob({ ...newJob, description: value || '' })}
                                                            options={{
                                                                minimap: { enabled: false },
                                                                fontSize: 14,
                                                                lineNumbers: 'off',
                                                                roundedSelection: false,
                                                                scrollBeyondLastLine: false,
                                                                automaticLayout: true,
                                                                wordWrap: 'on',
                                                                theme: 'vs-light',
                                                                suggestOnTriggerCharacters: true,
                                                                quickSuggestions: true,
                                                                acceptSuggestionOnEnter: 'on',
                                                                tabCompletion: 'on',
                                                                wordBasedSuggestions: 'currentDocument',
                                                                parameterHints: {
                                                                    enabled: true
                                                                },
                                                                suggest: {
                                                                    showKeywords: true,
                                                                    showSnippets: true,
                                                                    showClasses: true,
                                                                    showFunctions: true,
                                                                    showVariables: true,
                                                                    showConstants: true,
                                                                    showEnums: true,
                                                                    showEnumMembers: true,
                                                                    showColors: true,
                                                                    showFiles: true,
                                                                    showReferences: true,
                                                                    showFolders: true,
                                                                    showTypeParameters: true,
                                                                    showWords: true,
                                                                    showUsers: true,
                                                                    showIssues: true
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Éditeur HTML avec autocomplétion et coloration syntaxique. Utilisez Ctrl+Space pour l'autocomplétion.
                                                    </p>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="location">Lieu</Label>
                                                    <Input
                                                        id="location"
                                                        value={newJob.location}
                                                        onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="contractType">Type de contrat</Label>
                                                    <Select
                                                        value={newJob.contractType}
                                                        onValueChange={(value) => setNewJob({ ...newJob, contractType: value as ContractType })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un type de contrat" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={ContractType.CDI}>CDI</SelectItem>
                                                            <SelectItem value={ContractType.CDD}>CDD</SelectItem>
                                                            <SelectItem value={ContractType.INTERNSHIP}>Stage</SelectItem>
                                                            <SelectItem value={ContractType.FREELANCE}>Freelance</SelectItem>
                                                            <SelectItem value={ContractType.ALTERNANCE}>Alternance</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="workMode">Mode de travail</Label>
                                                    <Select
                                                        value={newJob.workMode}
                                                        onValueChange={(value) => setNewJob({ ...newJob, workMode: value as WorkMode })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un mode de travail" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={WorkMode.ON_SITE}>Présentiel</SelectItem>
                                                            <SelectItem value={WorkMode.REMOTE}>À distance</SelectItem>
                                                            <SelectItem value={WorkMode.HYBRID}>Hybride</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="experienceLevel">Niveau d'expérience</Label>
                                                    <Select
                                                        value={newJob.experienceLevel}
                                                        onValueChange={(value) => setNewJob({ ...newJob, experienceLevel: value as ExperienceLevel })}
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
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="minSalary">Salaire minimum (€)</Label>
                                                        <Input
                                                            id="minSalary"
                                                            type="number"
                                                            min="0"
                                                            value={newJob.minSalary || ''}
                                                            onChange={(e) => setNewJob({ ...newJob, minSalary: e.target.value ? parseInt(e.target.value) : undefined })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="maxSalary">Salaire maximum (€)</Label>
                                                        <Input
                                                            id="maxSalary"
                                                            type="number"
                                                            min="0"
                                                            value={newJob.maxSalary || ''}
                                                            onChange={(e) => setNewJob({ ...newJob, maxSalary: e.target.value ? parseInt(e.target.value) : undefined })}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="requiredSkills">Compétences requises</Label>
                                                    <Textarea
                                                        id="requiredSkills"
                                                        value={newJob.requiredSkills.join('\n')}
                                                        onChange={(e) => setNewJob({ ...newJob, requiredSkills: e.target.value.split('\n').filter(skill => skill.trim()) })}
                                                        placeholder="Une compétence par ligne"
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="status">Statut</Label>
                                                    <Select
                                                        value={newJob.status}
                                                        onValueChange={(value) => setNewJob({ ...newJob, status: value as JobStatus })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner un statut" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={JobStatus.Draft}>Brouillon</SelectItem>
                                                            <SelectItem value={JobStatus.Published}>Publié</SelectItem>
                                                            <SelectItem value={JobStatus.Closed}>Fermé</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="alternance">Alternance</Label>
                                                    <Select
                                                        value={newJob.alternance}
                                                        onValueChange={(value) => setNewJob({ ...newJob, alternance: value as AlternanceType })}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionner le type d'alternance" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={AlternanceType.NONE}>Aucune</SelectItem>
                                                            <SelectItem value={AlternanceType.POSSIBLE}>Possible</SelectItem>
                                                            <SelectItem value={AlternanceType.REQUIRED}>Requis</SelectItem>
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
                                                    placeholder="Rechercher une offre..."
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
                                                    <SelectItem value={JobStatus.Draft}>Brouillon</SelectItem>
                                                    <SelectItem value={JobStatus.Published}>Publié</SelectItem>
                                                    <SelectItem value={JobStatus.Closed}>Fermé</SelectItem>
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
                                                    <SelectItem value="title-desc">Titre (Z-A)</SelectItem>
                                                    <SelectItem value="title-asc">Titre (A-Z)</SelectItem>
                                                    <SelectItem value="location-desc">Lieu (Z-A)</SelectItem>
                                                    <SelectItem value="location-asc">Lieu (A-Z)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Titre</TableHead>
                                                <TableHead>Lieu</TableHead>
                                                <TableHead>Type de contrat</TableHead>
                                                <TableHead>Mode de travail</TableHead>
                                                <TableHead>Niveau d'expérience</TableHead>
                                                <TableHead>Alternance</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Candidats</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {jobs.map((job) => (
                                                <TableRow key={job._id}>
                                                    <TableCell className="font-medium">{job.title}</TableCell>
                                                    <TableCell>{job.location}</TableCell>
                                                    <TableCell>{formatEnum(job.contractType)}</TableCell>
                                                    <TableCell>{formatEnum(job.workMode)}</TableCell>
                                                    <TableCell>{formatEnum(job.experienceLevel)}</TableCell>
                                                    <TableCell>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                            job.alternance === AlternanceType.REQUIRED
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : job.alternance === AlternanceType.POSSIBLE
                                                                    ? 'bg-yellow-100 text-yellow-800'
                                                                    : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {getAlternanceLabel(job.alternance)}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${job.status === 'PUBLISHED'
                                                            ? 'bg-green-100 text-green-800'
                                                            : job.status === 'CLOSED'
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {getStatusLabel(job.status)}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="flex items-center gap-2"
                                                            onClick={() => window.location.href = `/admin/jobs/${job._id}/candidates`}
                                                        >
                                                            <Users className="h-4 w-4" />
                                                            {job.applicationsCount?.total || 0}
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => window.location.href = `/admin/jobs/${job._id}/candidates`}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isEditOpen && selectedJob?._id === job._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedJob(job)
                                                                } else {
                                                                    setSelectedJob(null)
                                                                }
                                                                setIsEditOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent className="max-h-[90vh] max-w-[90vw] w-[1200px] overflow-y-auto">
                                                                    <DialogHeader>
                                                                        <DialogTitle>Modifier l'offre</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations de l'offre d'emploi.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-title">Titre</Label>
                                                                            <Input
                                                                                id="edit-title"
                                                                                value={selectedJob?.title || ''}
                                                                                onChange={(e) => setSelectedJob(selectedJob ? { ...selectedJob, title: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-description">Description</Label>
                                                                            <div className="border border-border rounded-md overflow-hidden">
                                                                                <Editor
                                                                                    height="400px"
                                                                                    language="html"
                                                                                    value={selectedJob?.description || ''}
                                                                                    onChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, description: value || '' } : null)}
                                                                                    options={{
                                                                                        minimap: { enabled: false },
                                                                                        fontSize: 14,
                                                                                        lineNumbers: 'off',
                                                                                        roundedSelection: false,
                                                                                        scrollBeyondLastLine: false,
                                                                                        automaticLayout: true,
                                                                                        wordWrap: 'on',
                                                                                        theme: 'vs-light',
                                                                                        suggestOnTriggerCharacters: true,
                                                                                        quickSuggestions: true,
                                                                                        acceptSuggestionOnEnter: 'on',
                                                                                        tabCompletion: 'on',
                                                                                        wordBasedSuggestions: 'currentDocument',
                                                                                        parameterHints: {
                                                                                            enabled: true
                                                                                        },
                                                                                        suggest: {
                                                                                            showKeywords: true,
                                                                                            showSnippets: true,
                                                                                            showClasses: true,
                                                                                            showFunctions: true,
                                                                                            showVariables: true,
                                                                                            showConstants: true,
                                                                                            showEnums: true,
                                                                                            showEnumMembers: true,
                                                                                            showColors: true,
                                                                                            showFiles: true,
                                                                                            showReferences: true,
                                                                                            showFolders: true,
                                                                                            showTypeParameters: true,
                                                                                            showWords: true,
                                                                                            showUsers: true,
                                                                                            showIssues: true
                                                                                        }
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                            <p className="text-sm text-muted-foreground">
                                                                                Éditeur HTML avec autocomplétion et coloration syntaxique. Utilisez Ctrl+Space pour l'autocomplétion.
                                                                            </p>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-location">Lieu</Label>
                                                                            <Input
                                                                                id="edit-location"
                                                                                value={selectedJob?.location || ''}
                                                                                onChange={(e) => setSelectedJob(selectedJob ? { ...selectedJob, location: e.target.value } : null)}
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-contractType">Type de contrat</Label>
                                                                            <Select
                                                                                value={selectedJob?.contractType || ContractType.CDI}
                                                                                onValueChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, contractType: value as ContractType } : null)}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner un type de contrat" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value={ContractType.CDI}>CDI</SelectItem>
                                                                                    <SelectItem value={ContractType.CDD}>CDD</SelectItem>
                                                                                    <SelectItem value={ContractType.INTERNSHIP}>Stage</SelectItem>
                                                                                    <SelectItem value={ContractType.FREELANCE}>Freelance</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-workMode">Mode de travail</Label>
                                                                            <Select
                                                                                value={selectedJob?.workMode || WorkMode.HYBRID}
                                                                                onValueChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, workMode: value as WorkMode } : null)}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner un mode de travail" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value={WorkMode.ON_SITE}>Présentiel</SelectItem>
                                                                                    <SelectItem value={WorkMode.REMOTE}>À distance</SelectItem>
                                                                                    <SelectItem value={WorkMode.HYBRID}>Hybride</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-experienceLevel">Niveau d'expérience</Label>
                                                                            <Select
                                                                                value={selectedJob?.experienceLevel || ExperienceLevel.JUNIOR}
                                                                                onValueChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, experienceLevel: value as ExperienceLevel } : null)}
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
                                                                        <div className="grid grid-cols-2 gap-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-minSalary">Salaire minimum (€)</Label>
                                                                                <Input
                                                                                    id="edit-minSalary"
                                                                                    type="number"
                                                                                    min="0"
                                                                                    value={selectedJob?.minSalary || ''}
                                                                                    onChange={(e) => setSelectedJob(selectedJob ? { ...selectedJob, minSalary: e.target.value ? parseInt(e.target.value) : undefined } : null)}
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-maxSalary">Salaire maximum (€)</Label>
                                                                                <Input
                                                                                    id="edit-maxSalary"
                                                                                    type="number"
                                                                                    min="0"
                                                                                    value={selectedJob?.maxSalary || ''}
                                                                                    onChange={(e) => setSelectedJob(selectedJob ? { ...selectedJob, maxSalary: e.target.value ? parseInt(e.target.value) : undefined } : null)}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-requiredSkills">Compétences requises</Label>
                                                                            <Textarea
                                                                                id="edit-requiredSkills"
                                                                                value={selectedJob?.requiredSkills.join('\n') || ''}
                                                                                onChange={(e) => setSelectedJob(selectedJob ? { ...selectedJob, requiredSkills: e.target.value.split('\n').filter(skill => skill.trim()) } : null)}
                                                                                placeholder="Une compétence par ligne"
                                                                                required
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-status">Statut</Label>
                                                                            <Select
                                                                                value={selectedJob?.status || JobStatus.Draft}
                                                                                onValueChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, status: value as JobStatus } : null)}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner un statut" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value={JobStatus.Draft}>Brouillon</SelectItem>
                                                                                    <SelectItem value={JobStatus.Published}>Publié</SelectItem>
                                                                                    <SelectItem value={JobStatus.Closed}>Fermé</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-alternance">Alternance</Label>
                                                                            <Select
                                                                                value={selectedJob?.alternance || AlternanceType.NONE}
                                                                                onValueChange={(value) => setSelectedJob(selectedJob ? { ...selectedJob, alternance: value as AlternanceType } : null)}
                                                                            >
                                                                                <SelectTrigger>
                                                                                    <SelectValue placeholder="Sélectionner le type d'alternance" />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    <SelectItem value={AlternanceType.NONE}>Aucune</SelectItem>
                                                                                    <SelectItem value={AlternanceType.POSSIBLE}>Possible</SelectItem>
                                                                                    <SelectItem value={AlternanceType.REQUIRED}>Requis</SelectItem>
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
                                                            <Dialog open={isDeleteOpen && selectedJob?._id === job._id} onOpenChange={(open: boolean) => {
                                                                if (open) {
                                                                    setSelectedJob(job)
                                                                } else {
                                                                    setSelectedJob(null)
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
                                                                        <DialogTitle>Supprimer l'offre</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer cette offre ? Cette action est irréversible.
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
