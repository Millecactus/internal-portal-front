'use client'

import * as React from "react"
import { use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
    Plus,
    Pencil,
    Trash2,
    User,
    Calendar,
    DollarSign,
    Percent,
    Target,
    Search,
    Filter,
    ArrowUpDown
} from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { ProjectNavbar } from "@/components/project-navbar"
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
    getProject,
    getProjectUsers,
    assignUserToProject,
    updateProjectUser,
    removeUserFromProject
} from "@/lib/project-api"
import { Project, ProjectUser, CreateProjectUserData, UpdateProjectUserData } from "@/types/project"
import { fetchAPI } from "@/lib/api-request-utils"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface ProjectUsersPageProps {
    params: Promise<{
        id: string
    }>
}

export default function ProjectUsersPage({ params }: ProjectUsersPageProps) {
    const { id } = use(params)
    const router = useRouter()
    const [project, setProject] = React.useState<Project | null>(null)
    const [projectUsers, setProjectUsers] = React.useState<ProjectUser[]>([])
    const [users, setUsers] = React.useState<any[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedProjectUser, setSelectedProjectUser] = React.useState<ProjectUser | null>(null)
    const [loading, setLoading] = React.useState(true)
    const [filters, setFilters] = React.useState({
        search: '',
        status: 'all',
        role: 'all',
        sortBy: 'startDate',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newProjectUser, setNewProjectUser] = React.useState<CreateProjectUserData>({
        user: '',
        dailyRate: 0,
        startDate: '',
        endDate: '',
        role: '',
        allocation: 100,
        notes: ''
    })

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

    React.useEffect(() => {
        const fetchProjectData = async () => {
            try {
                const [projectData, usersData] = await Promise.all([
                    getProject(id),
                    getProjectUsers(id)
                ])

                setProject(projectData)
                setProjectUsers(usersData)
            } catch (error) {
                console.error('Erreur lors de la récupération des données du projet:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProjectData()
        fetchUsers()
    }, [id])

    const handleAssignUser = async () => {
        try {
            await assignUserToProject(id, newProjectUser)
            setIsOpen(false)
            setNewProjectUser({
                user: '',
                dailyRate: 0,
                startDate: '',
                endDate: '',
                role: '',
                allocation: 100,
                notes: ''
            })
            // Recharger les données
            const usersData = await getProjectUsers(id)
            setProjectUsers(usersData)
        } catch (error) {
            console.error('Erreur lors de l\'assignation de l\'utilisateur:', error)
        }
    }

    const handleUpdateProjectUser = async () => {
        if (!selectedProjectUser) return
        try {
            const updateData: UpdateProjectUserData = {
                dailyRate: newProjectUser.dailyRate,
                endDate: newProjectUser.endDate,
                role: newProjectUser.role,
                allocation: newProjectUser.allocation,
                notes: newProjectUser.notes
            }
            await updateProjectUser(id, selectedProjectUser._id, updateData)
            setIsEditOpen(false)
            setSelectedProjectUser(null)
            // Recharger les données
            const usersData = await getProjectUsers(id)
            setProjectUsers(usersData)
        } catch (error) {
            console.error('Erreur lors de la mise à jour de l\'utilisateur:', error)
        }
    }

    const handleRemoveUser = async () => {
        if (!selectedProjectUser) return
        try {
            await removeUserFromProject(id, selectedProjectUser._id)
            setIsDeleteOpen(false)
            setSelectedProjectUser(null)
            // Recharger les données
            const usersData = await getProjectUsers(id)
            setProjectUsers(usersData)
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'utilisateur:', error)
        }
    }

    const openEditDialog = (projectUser: ProjectUser) => {
        setSelectedProjectUser(projectUser)
        setNewProjectUser({
            user: projectUser.user._id,
            dailyRate: projectUser.dailyRate,
            startDate: projectUser.startDate,
            endDate: projectUser.endDate || '',
            role: projectUser.role || '',
            allocation: projectUser.allocation,
            notes: projectUser.notes || ''
        })
        setIsEditOpen(true)
    }

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            ACTIVE: { label: 'Actif', variant: 'default' as const },
            INACTIVE: { label: 'Inactif', variant: 'secondary' as const },
            COMPLETED: { label: 'Terminé', variant: 'outline' as const }
        }
        const config = statusConfig[status as keyof typeof statusConfig] || { label: status, variant: 'secondary' as const }
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR')
    }

    // Fonction pour gérer les changements de filtres
    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
    }

    // Filtrer et trier les utilisateurs du projet
    const filteredProjectUsers = React.useMemo(() => {
        let filtered = projectUsers.filter(projectUser => {
            // Filtre par recherche
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase()
                const userName = `${projectUser.user.firstname} ${projectUser.user.lastname}`.toLowerCase()
                const role = projectUser.role?.toLowerCase() || ''
                if (!userName.includes(searchTerm) && !role.includes(searchTerm)) {
                    return false
                }
            }

            // Filtre par statut
            if (filters.status !== 'all' && projectUser.status !== filters.status) {
                return false
            }

            // Filtre par rôle
            if (filters.role !== 'all' && projectUser.role !== filters.role) {
                return false
            }

            return true
        })

        // Tri
        filtered.sort((a, b) => {
            let aValue: any, bValue: any

            switch (filters.sortBy) {
                case 'name':
                    aValue = `${a.user.firstname} ${a.user.lastname}`.toLowerCase()
                    bValue = `${b.user.firstname} ${b.user.lastname}`.toLowerCase()
                    break
                case 'role':
                    aValue = a.role || ''
                    bValue = b.role || ''
                    break
                case 'startDate':
                    aValue = new Date(a.startDate)
                    bValue = new Date(b.startDate)
                    break
                case 'dailyRate':
                    aValue = a.dailyRate
                    bValue = b.dailyRate
                    break
                default:
                    aValue = new Date(a.startDate)
                    bValue = new Date(b.startDate)
            }

            if (filters.sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1
            } else {
                return aValue < bValue ? 1 : -1
            }
        })

        return filtered
    }, [projectUsers, filters])

    // Filtrer les utilisateurs déjà assignés
    const availableUsers = users.filter(user =>
        !projectUsers.some(pu => pu.user._id === user._id)
    )

    if (loading) {
        return (
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset>
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                                <p className="mt-2">Chargement...</p>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        )
    }

    if (!project) {
        return (
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset>
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <p className="text-lg">Projet non trouvé</p>
                                <Button asChild className="mt-4">
                                    <Link href="/admin/projects">Retour aux projets</Link>
                                </Button>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        )
    }

    return (
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
            <SidebarProvider>
                <AdminSidebar />
                <SidebarInset>
                    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                        <div className="flex items-center gap-2 px-4">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="/admin">
                                            Admin
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/admin/projects">
                                            Projets
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href={`/admin/projects/${project._id}`}>
                                            {project.title}
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        <span className="font-medium">Équipe</span>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </header>
                    <ProjectNavbar projectId={project._id} projectTitle={project.title} />
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Équipe du projet</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Assigner un utilisateur
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-md">
                                            <DialogHeader>
                                                <DialogTitle>Assigner un utilisateur au projet</DialogTitle>
                                                <DialogDescription>
                                                    Ajoutez un nouvel utilisateur à l'équipe du projet
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="space-y-2">
                                                    <SearchSelect
                                                        label="Utilisateur"
                                                        required
                                                        options={availableUsers.map(user => ({
                                                            value: user._id,
                                                            label: `${user.firstname} ${user.lastname}`
                                                        }))}
                                                        value={newProjectUser.user}
                                                        onValueChange={(value) => setNewProjectUser(prev => ({ ...prev, user: value }))}
                                                        placeholder="Sélectionner un utilisateur"
                                                        searchPlaceholder="Rechercher un utilisateur..."
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="dailyRate">TJM (€) *</Label>
                                                        <Input
                                                            id="dailyRate"
                                                            type="number"
                                                            value={newProjectUser.dailyRate}
                                                            onChange={(e) => setNewProjectUser(prev => ({ ...prev, dailyRate: Number(e.target.value) }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="allocation">Allocation (%)</Label>
                                                        <Input
                                                            id="allocation"
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            value={newProjectUser.allocation}
                                                            onChange={(e) => setNewProjectUser(prev => ({ ...prev, allocation: Number(e.target.value) }))}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <DatePicker
                                                            label="Date de début"
                                                            required
                                                            value={newProjectUser.startDate ? new Date(newProjectUser.startDate) : undefined}
                                                            onChange={(date) => setNewProjectUser(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                            placeholder="Date de début"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <DatePicker
                                                            label="Date de fin"
                                                            value={newProjectUser.endDate ? new Date(newProjectUser.endDate) : undefined}
                                                            onChange={(date) => setNewProjectUser(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                            placeholder="Date de fin"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="role">Rôle</Label>
                                                    <Input
                                                        id="role"
                                                        value={newProjectUser.role}
                                                        onChange={(e) => setNewProjectUser(prev => ({ ...prev, role: e.target.value }))}
                                                        placeholder="Ex: Développeur, Chef de projet..."
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="notes">Notes</Label>
                                                    <Textarea
                                                        id="notes"
                                                        value={newProjectUser.notes}
                                                        onChange={(e) => setNewProjectUser(prev => ({ ...prev, notes: e.target.value }))}
                                                        placeholder="Notes additionnelles..."
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setIsOpen(false)}>
                                                    Annuler
                                                </Button>
                                                <Button onClick={handleAssignUser}>
                                                    Assigner
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-4 mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Rechercher un utilisateur..."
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
                                                <SelectItem value="ACTIVE">Actif</SelectItem>
                                                <SelectItem value="INACTIVE">Inactif</SelectItem>
                                                <SelectItem value="COMPLETED">Terminé</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={filters.role}
                                            onValueChange={(value) => handleFilterChange('role', value)}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <Filter className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="Filtrer par rôle" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Tous les rôles</SelectItem>
                                                <SelectItem value="Développeur">Développeur</SelectItem>
                                                <SelectItem value="Chef de projet">Chef de projet</SelectItem>
                                                <SelectItem value="Designer">Designer</SelectItem>
                                                <SelectItem value="Consultant">Consultant</SelectItem>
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
                                                <SelectItem value="startDate-desc">Date de début (récent)</SelectItem>
                                                <SelectItem value="startDate-asc">Date de début (ancien)</SelectItem>
                                                <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                <SelectItem value="role-asc">Rôle (A-Z)</SelectItem>
                                                <SelectItem value="role-desc">Rôle (Z-A)</SelectItem>
                                                <SelectItem value="dailyRate-desc">TJM (élevé)</SelectItem>
                                                <SelectItem value="dailyRate-asc">TJM (faible)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                {filteredProjectUsers.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-8">
                                        <User className="h-12 w-12 text-muted-foreground mb-4" />
                                        <h3 className="text-lg font-medium mb-2">Aucun utilisateur assigné</h3>
                                        <p className="text-muted-foreground text-center mb-4">
                                            Commencez par assigner des utilisateurs à ce projet pour constituer l'équipe.
                                        </p>
                                        <Button onClick={() => setIsOpen(true)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Assigner un utilisateur
                                        </Button>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Utilisateur</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Rôle</TableHead>
                                                <TableHead>TJM</TableHead>
                                                <TableHead>Allocation</TableHead>
                                                <TableHead>Période</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredProjectUsers.map((projectUser) => (
                                                <TableRow key={projectUser._id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4" />
                                                            <span className="font-medium">
                                                                {projectUser.user.firstname} {projectUser.user.lastname}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {getStatusBadge(projectUser.status)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {projectUser.role ? (
                                                            <Badge variant="outline">{projectUser.role}</Badge>
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                                            <span>{projectUser.dailyRate} €</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Percent className="h-4 w-4 text-muted-foreground" />
                                                            <span>{projectUser.allocation}%</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                                            <div>
                                                                <div className="text-sm">{formatDate(projectUser.startDate)}</div>
                                                                {projectUser.endDate && (
                                                                    <div className="text-sm text-muted-foreground">
                                                                        au {formatDate(projectUser.endDate)}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => openEditDialog(projectUser)}
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedProjectUser(projectUser)
                                                                    setIsDeleteOpen(true)
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </SidebarInset>

                {/* Dialog d'édition */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Modifier l'assignation</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations de l'utilisateur dans le projet
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-dailyRate">TJM (€)</Label>
                                    <Input
                                        id="edit-dailyRate"
                                        type="number"
                                        value={newProjectUser.dailyRate}
                                        onChange={(e) => setNewProjectUser(prev => ({ ...prev, dailyRate: Number(e.target.value) }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-allocation">Allocation (%)</Label>
                                    <Input
                                        id="edit-allocation"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={newProjectUser.allocation}
                                        onChange={(e) => setNewProjectUser(prev => ({ ...prev, allocation: Number(e.target.value) }))}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <DatePicker
                                    label="Date de fin"
                                    value={newProjectUser.endDate ? new Date(newProjectUser.endDate) : undefined}
                                    onChange={(date) => setNewProjectUser(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                    placeholder="Date de fin"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-role">Rôle</Label>
                                <Input
                                    id="edit-role"
                                    value={newProjectUser.role}
                                    onChange={(e) => setNewProjectUser(prev => ({ ...prev, role: e.target.value }))}
                                    placeholder="Ex: Développeur, Chef de projet..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-notes">Notes</Label>
                                <Textarea
                                    id="edit-notes"
                                    value={newProjectUser.notes}
                                    onChange={(e) => setNewProjectUser(prev => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Notes additionnelles..."
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleUpdateProjectUser}>
                                Mettre à jour
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Retirer l'utilisateur du projet</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir retirer {selectedProjectUser?.user.firstname} {selectedProjectUser?.user.lastname} du projet ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleRemoveUser}>
                                Retirer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </SidebarProvider>
        </AuthGuard>
    )
}
