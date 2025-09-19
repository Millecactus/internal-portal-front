'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, Eye, Filter } from "lucide-react"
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
import { DatePicker } from "@/components/ui/date-picker"
import { SearchSelect } from "@/components/ui/search-select"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Pagination, PaginationData } from "@/components/ui/pagination"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getProjects, deleteProject, createProject, updateProject } from "@/lib/project-api"
import { Project, ProjectResponse, CreateProjectData, UpdateProjectData } from "@/types/project"
import { OrganizationAPI } from "@/lib/organization-api"
import { Organization } from "@/types/organization"
import { fetchAPI } from "@/lib/api-request-utils"
import { useRouter } from "next/navigation"

export default function AdminProjectsPage() {
    const router = useRouter()
    const [projects, setProjects] = React.useState<Project[]>([])
    const [organizations, setOrganizations] = React.useState<Organization[]>([])
    const [users, setUsers] = React.useState<any[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedProject, setSelectedProject] = React.useState<Project | null>(null)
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
        status: 'all',
        client: 'all',
        sortBy: 'updatedAt' as string,
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newProject, setNewProject] = React.useState<CreateProjectData>({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        accountManager: '',
        client: '',
        clientSponsor: '',
        categories: [],
        tags: [],
        pnl: '',
        team: '',
        billingType: 'TIME_AND_MATERIALS',
        fixedPrice: 0
    })
    const [loading, setLoading] = React.useState(false)

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, currentPage: newPage }))
    }

    const handleItemsPerPageChange = (value: string) => {
        setPagination(prev => ({
            ...prev,
            itemsPerPage: parseInt(value),
            currentPage: 1 // Reset to first page when changing items per page
        }))
    }

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
        setPagination(prev => ({ ...prev, currentPage: 1 }))
    }

    // Fonction pour récupérer les utilisateurs
    const fetchUsers = async () => {
        try {
            const response = await fetchAPI('/user-admin?limit=1000')
            const data = await response.json()
            setUsers(data.data || [])
        } catch (error) {
            console.error('Erreur lors de la récupération des utilisateurs:', error)
        }
    }

    // Fonction pour récupérer les organisations
    const fetchOrganizations = async () => {
        try {
            const response = await fetchAPI('/organization-admin?limit=1000')
            const data = await response.json()
            setOrganizations(data.data || [])
        } catch (error) {
            console.error('Erreur lors de la récupération des organisations:', error)
        }
    }

    React.useEffect(() => {
        fetchUsers()
        fetchOrganizations()
    }, [])

    React.useEffect(() => {
        const fetchProjectsData = async () => {
            setLoading(true)
            try {
                const data = await getProjects({
                    page: pagination.currentPage,
                    limit: pagination.itemsPerPage,
                    search: filters.search || undefined,
                    status: filters.status !== 'all' ? filters.status : undefined,
                    client: filters.client !== 'all' ? filters.client : undefined,
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                setProjects(data.projects)
                setPagination(prev => ({
                    ...prev,
                    currentPage: data.pagination.currentPage,
                    totalPages: data.pagination.totalPages,
                    totalItems: data.pagination.totalItems,
                    hasNextPage: data.pagination.currentPage < data.pagination.totalPages,
                    hasPreviousPage: data.pagination.currentPage > 1
                }))
            } catch (error) {
                console.error('Erreur lors de la récupération des projets:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProjectsData()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleCreateProject = async () => {
        try {
            await createProject(newProject)
            setIsOpen(false)
            setNewProject({
                title: '',
                description: '',
                startDate: '',
                endDate: '',
                accountManager: '',
                client: '',
                clientSponsor: '',
                categories: [],
                tags: [],
                pnl: '',
                team: '',
                billingType: 'TIME_AND_MATERIALS',
                fixedPrice: 0
            })
            // Recharger les données
            window.location.reload()
        } catch (error) {
            console.error('Erreur lors de la création du projet:', error)
        }
    }

    const handleUpdateProject = async () => {
        if (!selectedProject) return
        try {
            const updateData: UpdateProjectData = {
                title: newProject.title,
                description: newProject.description,
                startDate: newProject.startDate,
                endDate: newProject.endDate,
                accountManager: newProject.accountManager,
                client: newProject.client,
                clientSponsor: newProject.clientSponsor,
                categories: newProject.categories,
                tags: newProject.tags,
                pnl: newProject.pnl,
                team: newProject.team,
                billingType: newProject.billingType,
                fixedPrice: newProject.fixedPrice
            }
            await updateProject(selectedProject._id, updateData)
            setIsEditOpen(false)
            setSelectedProject(null)
            // Recharger les données
            window.location.reload()
        } catch (error) {
            console.error('Erreur lors de la mise à jour du projet:', error)
        }
    }

    const handleDeleteProject = async () => {
        if (!selectedProject) return
        try {
            await deleteProject(selectedProject._id)
            setIsDeleteOpen(false)
            setSelectedProject(null)
            // Recharger les données
            window.location.reload()
        } catch (error) {
            console.error('Erreur lors de la suppression du projet:', error)
        }
    }

    const openEditDialog = (project: Project) => {
        setSelectedProject(project)
        setNewProject({
            title: project.title,
            description: project.description,
            startDate: project.startDate,
            endDate: project.endDate || '',
            accountManager: project.accountManager._id,
            client: project.client._id === 'internal' ? 'internal' : project.client._id,
            clientSponsor: project.clientSponsor?._id || '',
            categories: project.categories,
            tags: project.tags,
            pnl: project.pnl || '',
            team: project.team || '',
            billingType: project.billingType,
            fixedPrice: project.fixedPrice || 0
        })
        setIsEditOpen(true)
    }

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            PLANNING: { label: 'Planification', variant: 'secondary' as const },
            IN_PROGRESS: { label: 'En cours', variant: 'default' as const },
            ON_HOLD: { label: 'En attente', variant: 'destructive' as const },
            COMPLETED: { label: 'Terminé', variant: 'outline' as const },
            CANCELLED: { label: 'Annulé', variant: 'destructive' as const }
        }
        const config = statusConfig[status as keyof typeof statusConfig] || { label: status, variant: 'secondary' as const }
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const getBillingTypeLabel = (type: string) => {
        return type === 'TIME_AND_MATERIALS' ? 'Temps passé' : 'Prix Forfaitaire'
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des projets", href: "/admin/projects" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion des Projets</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau Projet
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau projet</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations du projet
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="title">Titre *</Label>
                                                        <Input
                                                            id="title"
                                                            value={newProject.title}
                                                            onChange={(e) => setNewProject(prev => ({ ...prev, title: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <DatePicker
                                                            label="Date de début"
                                                            required
                                                            value={newProject.startDate ? new Date(newProject.startDate) : undefined}
                                                            onChange={(date) => setNewProject(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                            placeholder="Date de début"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description *</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newProject.description}
                                                        onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <DatePicker
                                                            label="Date de fin"
                                                            value={newProject.endDate ? new Date(newProject.endDate) : undefined}
                                                            onChange={(date) => setNewProject(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                            placeholder="Date de fin"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="billingType">Type de facturation</Label>
                                                        <Select
                                                            value={newProject.billingType}
                                                            onValueChange={(value: 'TIME_AND_MATERIALS' | 'FIXED_PRICE') => setNewProject(prev => ({ ...prev, billingType: value }))}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="TIME_AND_MATERIALS">Temps passé</SelectItem>
                                                                <SelectItem value="FIXED_PRICE">Prix Forfaitaire</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <SearchSelect
                                                            label="Account Manager"
                                                            required
                                                            options={users.map(user => ({
                                                                value: user._id,
                                                                label: `${user.firstname} ${user.lastname}`
                                                            }))}
                                                            value={newProject.accountManager}
                                                            onValueChange={(value) => setNewProject(prev => ({ ...prev, accountManager: value }))}
                                                            placeholder="Sélectionner un account manager"
                                                            searchPlaceholder="Rechercher un account manager..."
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <SearchSelect
                                                            label="Client"
                                                            required
                                                            options={[
                                                                { value: 'internal', label: 'Projet interne' },
                                                                ...organizations.map(org => ({
                                                                    value: org._id,
                                                                    label: org.name
                                                                }))
                                                            ]}
                                                            value={newProject.client}
                                                            onValueChange={(value) => setNewProject(prev => ({ ...prev, client: value }))}
                                                            placeholder="Sélectionner un client"
                                                            searchPlaceholder="Rechercher un client..."
                                                        />
                                                    </div>
                                                </div>
                                                {newProject.billingType === 'FIXED_PRICE' && (
                                                    <div className="space-y-2">
                                                        <Label htmlFor="fixedPrice">Prix forfaitaire (€)</Label>
                                                        <Input
                                                            id="fixedPrice"
                                                            type="number"
                                                            value={newProject.fixedPrice}
                                                            onChange={(e) => setNewProject(prev => ({ ...prev, fixedPrice: Number(e.target.value) }))}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setIsOpen(false)}>
                                                    Annuler
                                                </Button>
                                                <Button onClick={handleCreateProject}>
                                                    Créer le projet
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-4 mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="relative flex-1">
                                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    placeholder="Rechercher un projet..."
                                                    value={filters.search}
                                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
                                            <Select
                                                value={filters.status}
                                                onValueChange={(value) => handleFilterChange('status', value)}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Filtrer par statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                                    <SelectItem value="PLANNING">Planification</SelectItem>
                                                    <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                                                    <SelectItem value="ON_HOLD">En attente</SelectItem>
                                                    <SelectItem value="COMPLETED">Terminé</SelectItem>
                                                    <SelectItem value="CANCELLED">Annulé</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={filters.client}
                                                onValueChange={(value) => handleFilterChange('client', value)}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Filtrer par client" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les clients</SelectItem>
                                                    {organizations.map((org) => (
                                                        <SelectItem key={org._id} value={org._id}>
                                                            {org.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                                onValueChange={(value) => {
                                                    const [sortBy, sortOrder] = value.split('-')
                                                    setFilters(prev => ({ ...prev, sortBy, sortOrder: sortOrder as 'asc' | 'desc' }))
                                                }}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <ArrowUpDown className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Trier par" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="updatedAt-desc">Modifié le (récent)</SelectItem>
                                                    <SelectItem value="updatedAt-asc">Modifié le (ancien)</SelectItem>
                                                    <SelectItem value="createdAt-desc">Créé le (récent)</SelectItem>
                                                    <SelectItem value="createdAt-asc">Créé le (ancien)</SelectItem>
                                                    <SelectItem value="title-asc">Titre (A-Z)</SelectItem>
                                                    <SelectItem value="title-desc">Titre (Z-A)</SelectItem>
                                                    <SelectItem value="startDate-desc">Date de début (récent)</SelectItem>
                                                    <SelectItem value="startDate-asc">Date de début (ancien)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Titre</TableHead>
                                                <TableHead>Client</TableHead>
                                                <TableHead>Account Manager</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Progression</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Prix</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {loading ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="text-center py-8">
                                                        Chargement...
                                                    </TableCell>
                                                </TableRow>
                                            ) : projects.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="text-center py-8">
                                                        Aucun projet trouvé
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                projects.map((project) => (
                                                    <TableRow key={project._id}>
                                                        <TableCell className="font-medium">
                                                            <div>
                                                                <div className="font-medium">{project.title}</div>
                                                                <div className="text-sm text-muted-foreground truncate max-w-xs">
                                                                    {project.description}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {project.client._id === 'internal' ? 'Projet interne' : project.client.name}
                                                        </TableCell>
                                                        <TableCell>
                                                            {project.accountManager.firstname} {project.accountManager.lastname}
                                                        </TableCell>
                                                        <TableCell>{getStatusBadge(project.status)}</TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Progress value={project.progress} className="w-16" />
                                                                <span className="text-sm">{project.progress}%</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>{getBillingTypeLabel(project.billingType)}</TableCell>
                                                        <TableCell>
                                                            {project.billingType === 'FIXED_PRICE' && project.fixedPrice
                                                                ? `${project.fixedPrice.toLocaleString()} €`
                                                                : '-'}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => router.push(`/admin/projects/${project._id}`)}
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => openEditDialog(project)}
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setSelectedProject(project)
                                                                        setIsDeleteOpen(true)
                                                                    }}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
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
                </SidebarProvider>

                {/* Dialog d'édition */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Modifier le projet</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations du projet
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-title">Titre *</Label>
                                    <Input
                                        id="edit-title"
                                        value={newProject.title}
                                        onChange={(e) => setNewProject(prev => ({ ...prev, title: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <DatePicker
                                        label="Date de début"
                                        required
                                        value={newProject.startDate ? new Date(newProject.startDate) : undefined}
                                        onChange={(date) => setNewProject(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                        placeholder="Date de début"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description *</Label>
                                <Textarea
                                    id="edit-description"
                                    value={newProject.description}
                                    onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <DatePicker
                                        label="Date de fin"
                                        value={newProject.endDate ? new Date(newProject.endDate) : undefined}
                                        onChange={(date) => setNewProject(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                        placeholder="Date de fin"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-billingType">Type de facturation</Label>
                                    <Select
                                        value={newProject.billingType}
                                        onValueChange={(value: 'TIME_AND_MATERIALS' | 'FIXED_PRICE') => setNewProject(prev => ({ ...prev, billingType: value }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="TIME_AND_MATERIALS">Temps passé</SelectItem>
                                            <SelectItem value="FIXED_PRICE">Prix Forfaitaire</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <SearchSelect
                                        label="Account Manager"
                                        required
                                        options={users.map(user => ({
                                            value: user._id,
                                            label: `${user.firstname} ${user.lastname}`
                                        }))}
                                        value={newProject.accountManager}
                                        onValueChange={(value) => setNewProject(prev => ({ ...prev, accountManager: value }))}
                                        placeholder="Sélectionner un account manager"
                                        searchPlaceholder="Rechercher un account manager..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <SearchSelect
                                        label="Client"
                                        required
                                        options={[
                                            { value: 'internal', label: 'Projet interne' },
                                            ...organizations.map(org => ({
                                                value: org._id,
                                                label: org.name
                                            }))
                                        ]}
                                        value={newProject.client}
                                        onValueChange={(value) => setNewProject(prev => ({ ...prev, client: value }))}
                                        placeholder="Sélectionner un client"
                                        searchPlaceholder="Rechercher un client..."
                                    />
                                </div>
                            </div>
                            {newProject.billingType === 'FIXED_PRICE' && (
                                <div className="space-y-2">
                                    <Label htmlFor="edit-fixedPrice">Prix forfaitaire (€)</Label>
                                    <Input
                                        id="edit-fixedPrice"
                                        type="number"
                                        value={newProject.fixedPrice}
                                        onChange={(e) => setNewProject(prev => ({ ...prev, fixedPrice: Number(e.target.value) }))}
                                    />
                                </div>
                            )}
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleUpdateProject}>
                                Mettre à jour
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Supprimer le projet</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer le projet "{selectedProject?.title}" ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteProject}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </AuthGuard >
        </div>
    )
}
