'use client'

import { AdminHeader } from "@/components/admin-header"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { fetchAPI } from "@/lib/api-request-utils"
import { PERMISSIONS } from "@/lib/roles-utils"
import { ArrowUpDown, Check, Eye, Search, X } from "lucide-react"
import * as React from "react"

interface Contact {
    _id: string
    firstname: string
    lastname: string
    email: string
    phone: string
    linkedin: string
}

interface Candidate {
    _id: string
    contact: Contact
    experienceLevel: string
    yearsOfExperience: number
    skills: string[]
}

interface Job {
    _id: string
    title: string
    contractType: string
    location: string
    workMode: string
    experienceLevel: string
    requiredSkills: string[]
}

interface JobApplication {
    _id: string
    jobId: Job
    candidateId: Candidate
    status: JobApplicationStatus
    step: ApplicationStep
    createdAt: string
    updatedAt: string
    candidate: Candidate
    documents?: JobApplicationDocument[]
}

interface JobApplicationDocument {
    name: string
    url: string
}

interface JobApplicationResponse {
    data: JobApplication[]
    pagination: PaginationData
}

enum JobApplicationStatus {
    IN_PROGRESS = 'IN_PROGRESS',
    ACCEPTED = 'ACCEPTED',
    REJECTED = 'REJECTED'
}

enum ApplicationStep {
    TO_CONTACT = 'TO_CONTACT',
    PREQUALIFICATION_PLANNED = 'PREQUALIFICATION_PLANNED',
    PREQUALIFICATION_DONE = 'PREQUALIFICATION_DONE',
    TECHNICAL_INTERVIEW_PLANNED = 'TECHNICAL_INTERVIEW_PLANNED',
    TECHNICAL_INTERVIEW_DONE = 'TECHNICAL_INTERVIEW_DONE',
    MANAGER_INTERVIEW_PLANNED = 'MANAGER_INTERVIEW_PLANNED',
    MANAGER_INTERVIEW_DONE = 'MANAGER_INTERVIEW_DONE',
    OFFER_SENT = 'OFFER_SENT',
    OFFER_VALIDATED = 'OFFER_VALIDATED',
    PROFILE_ON_MISSION = 'PROFILE_ON_MISSION',
    FREELANCE_ON_MISSION = 'FREELANCE_ON_MISSION'
}

export default function AdminJobApplicationsPage() {
    const [applications, setApplications] = React.useState<JobApplication[]>([])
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
        status: 'all' as 'all' | JobApplicationStatus,
        sortBy: 'updatedAt' as keyof JobApplication,
        sortOrder: 'desc' as 'asc' | 'desc'
    })

    React.useEffect(() => {
        const fetchApplications = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status !== 'all' && { status: filters.status }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/job-application-admin?${queryParams.toString()}`)
                const data: JobApplicationResponse = await response.json()
                setApplications(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des candidatures:', error)
            }
        }

        fetchApplications()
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

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFilterChange('search', e.target.value)
    }

    const handleStatusChange = (value: string) => {
        handleFilterChange('status', value as 'all' | JobApplicationStatus)
    }

    const handleSortByChange = (value: string) => {
        const [sortBy, sortOrder] = value.split('-') as [typeof filters.sortBy, typeof filters.sortOrder]
        setFilters(prev => ({ ...prev, sortBy, sortOrder }))
    }

    const handleStatusUpdate = async (applicationId: string, newStatus: JobApplicationStatus) => {
        try {
            const response = await fetchAPI(`/job-application-admin/${applicationId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            })
            if (response.ok) {
                setApplications(applications.map(app =>
                    app._id === applicationId ? { ...app, status: newStatus } : app
                ))
            }
        } catch (error) {
            console.error('Erreur lors de la mise à jour du statut:', error)
        }
    }

    const getStatusLabel = (status: JobApplicationStatus) => {
        switch (status) {
            case JobApplicationStatus.IN_PROGRESS:
                return 'En cours'
            case JobApplicationStatus.ACCEPTED:
                return 'Acceptée'
            case JobApplicationStatus.REJECTED:
                return 'Rejetée'
            default:
                return status
        }
    }

    const getStepLabel = (step: ApplicationStep) => {
        switch (step) {
            case ApplicationStep.TO_CONTACT:
                return 'À contacter'
            case ApplicationStep.PREQUALIFICATION_PLANNED:
                return 'Préqualification planifiée'
            case ApplicationStep.PREQUALIFICATION_DONE:
                return 'Préqualification effectuée'
            case ApplicationStep.TECHNICAL_INTERVIEW_PLANNED:
                return 'Entretien technique planifié'
            case ApplicationStep.TECHNICAL_INTERVIEW_DONE:
                return 'Entretien technique effectué'
            case ApplicationStep.MANAGER_INTERVIEW_PLANNED:
                return 'Entretien manager planifié'
            case ApplicationStep.MANAGER_INTERVIEW_DONE:
                return 'Entretien manager effectué'
            case ApplicationStep.OFFER_SENT:
                return 'Offre envoyée'
            case ApplicationStep.OFFER_VALIDATED:
                return 'Offre validée'
            case ApplicationStep.PROFILE_ON_MISSION:
                return 'Profil en mission'
            case ApplicationStep.FREELANCE_ON_MISSION:
                return 'Freelance en mission'
            default:
                return step
        }
    }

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

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_JOBAPPLICATIONS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des candidatures", href: "/admin/job-applications" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Pipeline des candidatures</CardTitle>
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
                                                    <SelectItem value={JobApplicationStatus.IN_PROGRESS}>En cours</SelectItem>
                                                    <SelectItem value={JobApplicationStatus.ACCEPTED}>Acceptée</SelectItem>
                                                    <SelectItem value={JobApplicationStatus.REJECTED}>Rejetée</SelectItem>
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
                                                    <SelectItem value="createdAt-desc">Date de candidature (récent)</SelectItem>
                                                    <SelectItem value="createdAt-asc">Date de candidature (ancien)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Candidat</TableHead>
                                                <TableHead>Offre</TableHead>
                                                <TableHead>Type de contrat</TableHead>
                                                <TableHead>Lieu</TableHead>
                                                <TableHead>Mode de travail</TableHead>
                                                <TableHead>Niveau d'expérience</TableHead>
                                                <TableHead>CV</TableHead>
                                                <TableHead>Étape</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {applications.map((application) => (
                                                <TableRow key={application._id}>
                                                    <TableCell>
                                                        <div className="font-medium">
                                                            {application.candidate.contact.firstname} {application.candidate.contact.lastname}
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {application.candidate.contact.email}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{application.jobId.title}</TableCell>
                                                    <TableCell>{application.jobId.contractType}</TableCell>
                                                    <TableCell>{application.jobId.location}</TableCell>
                                                    <TableCell>{application.jobId.workMode}</TableCell>
                                                    <TableCell>{application.jobId.experienceLevel}</TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={async () => {
                                                            const appData = await fetchJobApplication(application.candidate._id)

                                                            if (appData && appData.documents && appData.documents.length > 0) {
                                                                window.open(appData.documents[0].url, "_blank")
                                                            } else {
                                                                alert("Aucun CV téléchargé")
                                                            }
                                                            }}
                                                        >
                                                            Voir CV
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-800">
                                                            {getStepLabel(application.step)}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${application.status === JobApplicationStatus.ACCEPTED
                                                            ? 'bg-green-100 text-green-800'
                                                            : application.status === JobApplicationStatus.REJECTED
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {getStatusLabel(application.status)}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => window.location.href = `/admin/job-applications/${application._id}`}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            {application.status === JobApplicationStatus.IN_PROGRESS && (
                                                                <>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="text-green-600 hover:text-green-700"
                                                                        onClick={() => handleStatusUpdate(application._id, JobApplicationStatus.ACCEPTED)}
                                                                    >
                                                                        <Check className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="text-red-600 hover:text-red-700"
                                                                        onClick={() => handleStatusUpdate(application._id, JobApplicationStatus.REJECTED)}
                                                                    >
                                                                        <X className="h-4 w-4" />
                                                                    </Button>
                                                                </>
                                                            )}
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
