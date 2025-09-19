'use client'

import * as React from "react"
import { use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    Target,
    Calendar,
    Clock,
    User,
    Users,
    AlertCircle,
    CheckCircle,
    Circle,
    Play,
    Pause,
    X,
    Search,
    Filter,
    ArrowUpDown
} from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import { AuthGuard } from "@/components/auth-guard"
import { ProjectNavbar } from "@/components/project-navbar"
import { PERMISSIONS } from "@/lib/roles-utils"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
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
import {
    getProject,
    getProjectTasks,
    createProjectTask,
    updateProjectTask,
    deleteProjectTask,
    getProjectTaskTimeTracking,
    createProjectTaskTimeTracking,
    updateProjectTaskTimeTracking,
    deleteProjectTaskTimeTracking
} from "@/lib/project-api"
import { Project, ProjectTask, CreateProjectTaskData, UpdateProjectTaskData, ProjectTaskTimeTracking, CreateProjectTaskTimeTrackingData, UpdateProjectTaskTimeTrackingData } from "@/types/project"
import { fetchAPI } from "@/lib/api-request-utils"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface ProjectTasksPageProps {
    params: Promise<{
        id: string
    }>
}

export default function ProjectTasksPage({ params }: ProjectTasksPageProps) {
    const { id } = use(params)
    const router = useRouter()
    const [project, setProject] = React.useState<Project | null>(null)
    const [projectTasks, setProjectTasks] = React.useState<ProjectTask[]>([])
    const [users, setUsers] = React.useState<any[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isTimeTrackingOpen, setIsTimeTrackingOpen] = React.useState(false)
    const [selectedTask, setSelectedTask] = React.useState<ProjectTask | null>(null)
    const [loading, setLoading] = React.useState(true)
    const [filters, setFilters] = React.useState({
        search: '',
        status: 'all',
        priority: 'all',
        assignedTo: 'all',
        sortBy: 'startDate',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newTask, setNewTask] = React.useState<CreateProjectTaskData>({
        project: id,
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        estimatedHours: 0,
        assignedTo: '',
        contributors: [],
        tags: [],
        categories: [],
        priority: 'MEDIUM'
    })
    const [timeTrackingEntries, setTimeTrackingEntries] = React.useState<ProjectTaskTimeTracking[]>([])
    const [isTimeTrackingEditOpen, setIsTimeTrackingEditOpen] = React.useState(false)
    const [isTimeTrackingDeleteOpen, setIsTimeTrackingDeleteOpen] = React.useState(false)
    const [selectedTimeEntry, setSelectedTimeEntry] = React.useState<ProjectTaskTimeTracking | null>(null)
    const [newTimeEntry, setNewTimeEntry] = React.useState<CreateProjectTaskTimeTrackingData>({
        task: '',
        user: '',
        date: '',
        hours: 0,
        description: ''
    })
    const [timeTrackingError, setTimeTrackingError] = React.useState<string>('')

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
                const [projectData, tasksData] = await Promise.all([
                    getProject(id),
                    getProjectTasks(id, { limit: 1000 })
                ])

                setProject(projectData)
                setProjectTasks(tasksData.tasks)
            } catch (error) {
                console.error('Erreur lors de la récupération des données du projet:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProjectData()
        fetchUsers()
    }, [id])

    const handleCreateTask = async () => {
        try {
            await createProjectTask(newTask)
            setIsOpen(false)
            setNewTask({
                project: id,
                title: '',
                description: '',
                startDate: '',
                endDate: '',
                estimatedHours: 0,
                assignedTo: '',
                contributors: [],
                tags: [],
                categories: [],
                priority: 'MEDIUM'
            })
            // Recharger les données
            const tasksData = await getProjectTasks(id, { limit: 1000 })
            setProjectTasks(tasksData.tasks)
        } catch (error) {
            console.error('Erreur lors de la création de la tâche:', error)
        }
    }

    const handleUpdateTask = async () => {
        if (!selectedTask) return
        try {
            const updateData: UpdateProjectTaskData = {
                title: newTask.title,
                description: newTask.description,
                startDate: newTask.startDate,
                endDate: newTask.endDate,
                estimatedHours: newTask.estimatedHours,
                assignedTo: newTask.assignedTo,
                contributors: newTask.contributors,
                tags: newTask.tags,
                categories: newTask.categories,
                priority: newTask.priority
            }
            await updateProjectTask(selectedTask._id, updateData)
            setIsEditOpen(false)
            setSelectedTask(null)
            // Recharger les données
            const tasksData = await getProjectTasks(id, { limit: 1000 })
            setProjectTasks(tasksData.tasks)
        } catch (error) {
            console.error('Erreur lors de la mise à jour de la tâche:', error)
        }
    }

    const handleDeleteTask = async () => {
        if (!selectedTask) return
        try {
            await deleteProjectTask(selectedTask._id)
            setIsDeleteOpen(false)
            setSelectedTask(null)
            // Recharger les données
            const tasksData = await getProjectTasks(id, { limit: 1000 })
            setProjectTasks(tasksData.tasks)
        } catch (error) {
            console.error('Erreur lors de la suppression de la tâche:', error)
        }
    }

    const openEditDialog = (task: ProjectTask) => {
        setSelectedTask(task)
        setNewTask({
            project: id,
            title: task.title,
            description: task.description,
            startDate: task.startDate,
            endDate: task.endDate || '',
            estimatedHours: task.estimatedHours || 0,
            assignedTo: task.assignedTo?._id || '',
            contributors: task.contributors.map(c => c._id),
            tags: task.tags,
            categories: task.categories,
            priority: task.priority
        })
        setIsEditOpen(true)
    }

    // Fonctions pour le time tracking
    const openTimeTrackingDialog = async (task: ProjectTask) => {
        setSelectedTask(task)
        setTimeTrackingError('')
        setNewTimeEntry({
            task: task._id,
            user: '',
            date: new Date().toISOString().split('T')[0],
            hours: 0,
            description: ''
        })
        try {
            const timeEntries = await getProjectTaskTimeTracking(task._id, { limit: 1000 })
            setTimeTrackingEntries(timeEntries.timeEntries)
        } catch (error) {
            console.error('Erreur lors du chargement du time tracking:', error)
            setTimeTrackingEntries([])
        }
        setIsTimeTrackingOpen(true)
    }

    const handleCreateTimeEntry = async () => {
        try {
            setTimeTrackingError('')
            await createProjectTaskTimeTracking(newTimeEntry)
            // Recharger les données
            const timeEntries = await getProjectTaskTimeTracking(selectedTask!._id, { limit: 1000 })
            setTimeTrackingEntries(timeEntries.timeEntries)

            // Mettre à jour les heures réelles dans la liste des tâches
            const totalHours = timeEntries.timeEntries.reduce((sum, entry) => sum + entry.hours, 0)
            setProjectTasks(prevTasks =>
                prevTasks.map(task =>
                    task._id === selectedTask!._id
                        ? { ...task, actualHours: totalHours }
                        : task
                )
            )

            // Reset form
            setNewTimeEntry({
                task: selectedTask!._id,
                user: '',
                date: new Date().toISOString().split('T')[0],
                hours: 0,
                description: ''
            })
        } catch (error: any) {
            console.error('Erreur lors de la création de l\'entrée de temps:', error)
            // Extraire le message d'erreur de la réponse API
            const errorMessage = error?.response?.data?.message || error?.message || 'Une erreur est survenue lors de la création de l\'entrée de temps'
            setTimeTrackingError(errorMessage)
        }
    }

    const openTimeTrackingEditDialog = (timeEntry: ProjectTaskTimeTracking) => {
        setSelectedTimeEntry(timeEntry)
        setTimeTrackingError('')
        setNewTimeEntry({
            task: timeEntry.task._id,
            user: timeEntry.user._id,
            date: timeEntry.date,
            hours: timeEntry.hours,
            description: timeEntry.description || ''
        })
        setIsTimeTrackingEditOpen(true)
    }

    const handleUpdateTimeEntry = async () => {
        if (!selectedTimeEntry) return
        try {
            setTimeTrackingError('')
            const updateData: UpdateProjectTaskTimeTrackingData = {
                date: newTimeEntry.date,
                hours: newTimeEntry.hours,
                description: newTimeEntry.description
            }
            await updateProjectTaskTimeTracking(selectedTimeEntry._id, updateData)
            setIsTimeTrackingEditOpen(false)
            setSelectedTimeEntry(null)
            // Recharger les données
            const timeEntries = await getProjectTaskTimeTracking(selectedTask!._id, { limit: 1000 })
            setTimeTrackingEntries(timeEntries.timeEntries)

            // Mettre à jour les heures réelles dans la liste des tâches
            const totalHours = timeEntries.timeEntries.reduce((sum, entry) => sum + entry.hours, 0)
            setProjectTasks(prevTasks =>
                prevTasks.map(task =>
                    task._id === selectedTask!._id
                        ? { ...task, actualHours: totalHours }
                        : task
                )
            )
        } catch (error: any) {
            console.error('Erreur lors de la mise à jour de l\'entrée de temps:', error)
            // Extraire le message d'erreur de la réponse API
            const errorMessage = error?.response?.data?.message || error?.message || 'Une erreur est survenue lors de la mise à jour de l\'entrée de temps'
            setTimeTrackingError(errorMessage)
        }
    }

    const handleDeleteTimeEntry = async () => {
        if (!selectedTimeEntry) return
        try {
            setTimeTrackingError('')
            await deleteProjectTaskTimeTracking(selectedTimeEntry._id)
            setIsTimeTrackingDeleteOpen(false)
            setSelectedTimeEntry(null)
            // Recharger les données
            const timeEntries = await getProjectTaskTimeTracking(selectedTask!._id, { limit: 1000 })
            setTimeTrackingEntries(timeEntries.timeEntries)

            // Mettre à jour les heures réelles dans la liste des tâches
            const totalHours = timeEntries.timeEntries.reduce((sum, entry) => sum + entry.hours, 0)
            setProjectTasks(prevTasks =>
                prevTasks.map(task =>
                    task._id === selectedTask!._id
                        ? { ...task, actualHours: totalHours }
                        : task
                )
            )
        } catch (error: any) {
            console.error('Erreur lors de la suppression de l\'entrée de temps:', error)
            // Extraire le message d'erreur de la réponse API
            const errorMessage = error?.response?.data?.message || error?.message || 'Une erreur est survenue lors de la suppression de l\'entrée de temps'
            setTimeTrackingError(errorMessage)
        }
    }

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            TODO: { label: 'À faire', variant: 'secondary' as const, icon: Circle },
            IN_PROGRESS: { label: 'En cours', variant: 'default' as const, icon: Play },
            REVIEW: { label: 'En révision', variant: 'outline' as const, icon: Pause },
            TESTING: { label: 'En test', variant: 'outline' as const, icon: Pause },
            COMPLETED: { label: 'Terminé', variant: 'outline' as const, icon: CheckCircle },
            CANCELLED: { label: 'Annulé', variant: 'destructive' as const, icon: X }
        }
        const config = statusConfig[status as keyof typeof statusConfig] || { label: status, variant: 'secondary' as const, icon: Circle }
        const Icon = config.icon
        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                {config.label}
            </Badge>
        )
    }

    const getPriorityBadge = (priority: string) => {
        const priorityConfig = {
            LOW: { label: 'Faible', variant: 'outline' as const, icon: Circle },
            MEDIUM: { label: 'Moyenne', variant: 'secondary' as const, icon: Circle },
            HIGH: { label: 'Élevée', variant: 'default' as const, icon: AlertCircle },
            CRITICAL: { label: 'Critique', variant: 'destructive' as const, icon: AlertCircle }
        }
        const config = priorityConfig[priority as keyof typeof priorityConfig] || { label: priority, variant: 'secondary' as const, icon: Circle }
        const Icon = config.icon
        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                {config.label}
            </Badge>
        )
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR')
    }

    // Fonction pour gérer les changements de filtres
    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
    }

    // Filtrer et trier les tâches
    const filteredTasks = React.useMemo(() => {
        let filtered = projectTasks.filter(task => {
            // Filtre par recherche
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase()
                const title = task.title.toLowerCase()
                const description = task.description?.toLowerCase() || ''
                if (!title.includes(searchTerm) && !description.includes(searchTerm)) {
                    return false
                }
            }

            // Filtre par statut
            if (filters.status !== 'all' && task.status !== filters.status) return false

            // Filtre par priorité
            if (filters.priority !== 'all' && task.priority !== filters.priority) return false

            // Filtre par assigné à
            if (filters.assignedTo !== 'all' && task.assignedTo?._id !== filters.assignedTo) return false

            return true
        })

        // Tri
        filtered.sort((a, b) => {
            let aValue: any, bValue: any

            switch (filters.sortBy) {
                case 'title':
                    aValue = a.title.toLowerCase()
                    bValue = b.title.toLowerCase()
                    break
                case 'status':
                    aValue = a.status
                    bValue = b.status
                    break
                case 'priority':
                    aValue = a.priority
                    bValue = b.priority
                    break
                case 'startDate':
                    aValue = new Date(a.startDate)
                    bValue = new Date(b.startDate)
                    break
                case 'endDate':
                    aValue = new Date(a.endDate || '')
                    bValue = new Date(b.endDate || '')
                    break
                case 'estimatedHours':
                    aValue = a.estimatedHours || 0
                    bValue = b.estimatedHours || 0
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
    }, [projectTasks, filters])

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
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion des projets", href: "/admin/projects" },
                                { label: project.title, href: `/admin/projects/${project._id}` },
                                { label: "Tâches", href: `/admin/projects/${project._id}/tasks` }
                            ]}
                        />
                        <ProjectNavbar projectId={project._id} projectTitle={project.title} />
                        <div className="flex-1 overflow-auto p-4 pt-6 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>Tâches du projet</CardTitle>
                                        <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                            <DialogTrigger asChild>
                                                <Button>
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Nouvelle tâche
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl">
                                                <DialogHeader>
                                                    <DialogTitle>Créer une nouvelle tâche</DialogTitle>
                                                    <DialogDescription>
                                                        Ajoutez une nouvelle tâche au projet
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="grid gap-4 py-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="title">Titre *</Label>
                                                        <Input
                                                            id="title"
                                                            value={newTask.title}
                                                            onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="description">Description *</Label>
                                                        <Textarea
                                                            id="description"
                                                            value={newTask.description}
                                                            onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <DatePicker
                                                                label="Date de début"
                                                                required
                                                                value={newTask.startDate ? new Date(newTask.startDate) : undefined}
                                                                onChange={(date) => setNewTask(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                                placeholder="Date de début"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <DatePicker
                                                                label="Date de fin"
                                                                value={newTask.endDate ? new Date(newTask.endDate) : undefined}
                                                                onChange={(date) => setNewTask(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                                placeholder="Date de fin"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="estimatedHours">Heures estimées</Label>
                                                            <Input
                                                                id="estimatedHours"
                                                                type="number"
                                                                value={newTask.estimatedHours}
                                                                onChange={(e) => setNewTask(prev => ({ ...prev, estimatedHours: Number(e.target.value) }))}
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="priority">Priorité</Label>
                                                            <Select
                                                                value={newTask.priority}
                                                                onValueChange={(value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => setNewTask(prev => ({ ...prev, priority: value }))}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="LOW">Faible</SelectItem>
                                                                    <SelectItem value="MEDIUM">Moyenne</SelectItem>
                                                                    <SelectItem value="HIGH">Élevée</SelectItem>
                                                                    <SelectItem value="CRITICAL">Critique</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <SearchSelect
                                                            label="Assigné à"
                                                            options={users.map(user => ({
                                                                value: user._id,
                                                                label: `${user.firstname} ${user.lastname}`
                                                            }))}
                                                            value={newTask.assignedTo || ""}
                                                            onValueChange={(value) => setNewTask(prev => ({ ...prev, assignedTo: value }))}
                                                            placeholder="Sélectionner un utilisateur"
                                                            searchPlaceholder="Rechercher un utilisateur..."
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                                                        Annuler
                                                    </Button>
                                                    <Button onClick={handleCreateTask}>
                                                        Créer la tâche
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
                                                    placeholder="Rechercher une tâche..."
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
                                                    <SelectItem value="TODO">À faire</SelectItem>
                                                    <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                                                    <SelectItem value="REVIEW">En révision</SelectItem>
                                                    <SelectItem value="TESTING">En test</SelectItem>
                                                    <SelectItem value="COMPLETED">Terminé</SelectItem>
                                                    <SelectItem value="CANCELLED">Annulé</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={filters.priority}
                                                onValueChange={(value) => handleFilterChange('priority', value)}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Filtrer par priorité" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Toutes les priorités</SelectItem>
                                                    <SelectItem value="LOW">Faible</SelectItem>
                                                    <SelectItem value="MEDIUM">Moyenne</SelectItem>
                                                    <SelectItem value="HIGH">Élevée</SelectItem>
                                                    <SelectItem value="CRITICAL">Critique</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={filters.assignedTo}
                                                onValueChange={(value) => handleFilterChange('assignedTo', value)}
                                            >
                                                <SelectTrigger className="w-[180px]">
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Filtrer par assigné" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les utilisateurs</SelectItem>
                                                    {users.map((user) => (
                                                        <SelectItem key={user._id} value={user._id}>
                                                            {user.firstname} {user.lastname}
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
                                                    <SelectItem value="startDate-desc">Date de début (récent)</SelectItem>
                                                    <SelectItem value="startDate-asc">Date de début (ancien)</SelectItem>
                                                    <SelectItem value="endDate-desc">Date de fin (récent)</SelectItem>
                                                    <SelectItem value="endDate-asc">Date de fin (ancien)</SelectItem>
                                                    <SelectItem value="title-asc">Titre (A-Z)</SelectItem>
                                                    <SelectItem value="title-desc">Titre (Z-A)</SelectItem>
                                                    <SelectItem value="status-asc">Statut (A-Z)</SelectItem>
                                                    <SelectItem value="status-desc">Statut (Z-A)</SelectItem>
                                                    <SelectItem value="priority-asc">Priorité (A-Z)</SelectItem>
                                                    <SelectItem value="priority-desc">Priorité (Z-A)</SelectItem>
                                                    <SelectItem value="estimatedHours-desc">Heures estimées (élevé)</SelectItem>
                                                    <SelectItem value="estimatedHours-asc">Heures estimées (faible)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {filteredTasks.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <Target className="h-12 w-12 text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-medium mb-2">Aucune tâche trouvée</h3>
                                            <p className="text-muted-foreground text-center mb-4">
                                                {projectTasks.length === 0
                                                    ? "Commencez par créer des tâches pour ce projet."
                                                    : "Aucune tâche ne correspond aux filtres sélectionnés."
                                                }
                                            </p>
                                            {projectTasks.length === 0 && (
                                                <Button onClick={() => setIsOpen(true)}>
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Créer une tâche
                                                </Button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="grid gap-4">
                                            {filteredTasks.map((task) => (
                                                <Card key={task._id}>
                                                    <CardContent className="p-6">
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <h3 className="font-medium">{task.title}</h3>
                                                                    {getStatusBadge(task.status)}
                                                                    {getPriorityBadge(task.priority)}
                                                                </div>
                                                                <p className="text-sm text-muted-foreground mb-3">
                                                                    {task.description}
                                                                </p>
                                                                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                                                                    <div className="flex items-center gap-1">
                                                                        <Calendar className="h-4 w-4" />
                                                                        <span>
                                                                            {formatDate(task.startDate)} - {task.endDate ? formatDate(task.endDate) : 'En cours'}
                                                                        </span>
                                                                    </div>
                                                                    {task.estimatedHours && (
                                                                        <div className="flex items-center gap-1">
                                                                            <Clock className="h-4 w-4" />
                                                                            <span>Estimé: {task.estimatedHours}h</span>
                                                                        </div>
                                                                    )}
                                                                    <div className="flex items-center gap-1">
                                                                        <Clock className="h-4 w-4" />
                                                                        <span>Réel: {task.actualHours}h</span>
                                                                    </div>
                                                                    {task.assignedTo && (
                                                                        <div className="flex items-center gap-1">
                                                                            <User className="h-4 w-4" />
                                                                            <span>{task.assignedTo.firstname} {task.assignedTo.lastname}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex items-center gap-2">
                                                                    <Progress value={task.progress} className="w-16" />
                                                                    <span className="text-sm font-medium">{task.progress}%</span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => openTimeTrackingDialog(task)}
                                                                    >
                                                                        <Clock className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => openEditDialog(task)}
                                                                    >
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            setSelectedTask(task)
                                                                            setIsDeleteOpen(true)
                                                                        }}
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </SidebarInset>
                </SidebarProvider>

                {/* Dialog d'édition */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Modifier la tâche</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations de la tâche
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-title">Titre *</Label>
                                <Input
                                    id="edit-title"
                                    value={newTask.title}
                                    onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description *</Label>
                                <Textarea
                                    id="edit-description"
                                    value={newTask.description}
                                    onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <DatePicker
                                        label="Date de début"
                                        required
                                        value={newTask.startDate ? new Date(newTask.startDate) : undefined}
                                        onChange={(date) => setNewTask(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                        placeholder="Date de début"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <DatePicker
                                        label="Date de fin"
                                        value={newTask.endDate ? new Date(newTask.endDate) : undefined}
                                        onChange={(date) => setNewTask(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                        placeholder="Date de fin"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-estimatedHours">Heures estimées</Label>
                                    <Input
                                        id="edit-estimatedHours"
                                        type="number"
                                        value={newTask.estimatedHours}
                                        onChange={(e) => setNewTask(prev => ({ ...prev, estimatedHours: Number(e.target.value) }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-priority">Priorité</Label>
                                    <Select
                                        value={newTask.priority}
                                        onValueChange={(value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => setNewTask(prev => ({ ...prev, priority: value }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="LOW">Faible</SelectItem>
                                            <SelectItem value="MEDIUM">Moyenne</SelectItem>
                                            <SelectItem value="HIGH">Élevée</SelectItem>
                                            <SelectItem value="CRITICAL">Critique</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <SearchSelect
                                    label="Assigné à"
                                    options={users.map(user => ({
                                        value: user._id,
                                        label: `${user.firstname} ${user.lastname}`
                                    }))}
                                    value={newTask.assignedTo || ""}
                                    onValueChange={(value) => setNewTask(prev => ({ ...prev, assignedTo: value }))}
                                    placeholder="Sélectionner un utilisateur"
                                    searchPlaceholder="Rechercher un utilisateur..."
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleUpdateTask}>
                                Mettre à jour
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Supprimer la tâche</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer la tâche "{selectedTask?.title}" ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteTask}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog Time Tracking */}
                <Dialog open={isTimeTrackingOpen} onOpenChange={setIsTimeTrackingOpen}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>Time Tracking - {selectedTask?.title}</DialogTitle>
                            <DialogDescription>
                                Gérez les entrées de temps pour cette tâche
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6">
                            {/* Formulaire d'ajout */}
                            <div className="border rounded-lg p-4">
                                <h3 className="text-lg font-medium mb-4">Ajouter une entrée de temps</h3>
                                {timeTrackingError && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                                        <p className="text-sm text-red-600">{timeTrackingError}</p>
                                    </div>
                                )}
                                <div className="grid gap-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <SearchSelect
                                                label="Utilisateur"
                                                required
                                                options={users.map(user => ({
                                                    value: user._id,
                                                    label: `${user.firstname} ${user.lastname}`
                                                }))}
                                                value={newTimeEntry.user}
                                                onValueChange={(value) => setNewTimeEntry(prev => ({ ...prev, user: value }))}
                                                placeholder="Sélectionner un utilisateur"
                                                searchPlaceholder="Rechercher un utilisateur..."
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <DatePicker
                                                label="Date"
                                                required
                                                value={newTimeEntry.date ? new Date(newTimeEntry.date) : undefined}
                                                onChange={(date) => setNewTimeEntry(prev => ({ ...prev, date: date ? date.toISOString().split('T')[0] : '' }))}
                                                placeholder="Date"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="hours">Heures</Label>
                                            <Input
                                                id="hours"
                                                type="number"
                                                step="0.5"
                                                min="0"
                                                value={newTimeEntry.hours}
                                                onChange={(e) => setNewTimeEntry(prev => ({ ...prev, hours: Number(e.target.value) }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="description">Description</Label>
                                            <Input
                                                id="description"
                                                value={newTimeEntry.description}
                                                onChange={(e) => setNewTimeEntry(prev => ({ ...prev, description: e.target.value }))}
                                                placeholder="Description de l'activité..."
                                            />
                                        </div>
                                    </div>
                                    <Button onClick={handleCreateTimeEntry}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Ajouter l'entrée
                                    </Button>
                                </div>
                            </div>

                            {/* Liste des entrées */}
                            <div className="border rounded-lg p-4">
                                <h3 className="text-lg font-medium mb-4">Entrées de temps</h3>
                                {timeTrackingEntries.length === 0 ? (
                                    <p className="text-muted-foreground text-center py-4">Aucune entrée de temps</p>
                                ) : (
                                    <div className="space-y-2">
                                        {timeTrackingEntries.map((entry) => (
                                            <div key={entry._id} className="flex items-center justify-between p-3 border rounded-lg">
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        <p className="font-medium">{entry.user.firstname} {entry.user.lastname}</p>
                                                        <p className="text-sm text-muted-foreground">{formatDate(entry.date)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{entry.hours}h</p>
                                                        {entry.description && (
                                                            <p className="text-sm text-muted-foreground">{entry.description}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => openTimeTrackingEditDialog(entry)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedTimeEntry(entry)
                                                            setIsTimeTrackingDeleteOpen(true)
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Dialog d'édition Time Tracking */}
                <Dialog open={isTimeTrackingEditOpen} onOpenChange={setIsTimeTrackingEditOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Modifier l'entrée de temps</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations de l'entrée de temps
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            {timeTrackingError && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                    <p className="text-sm text-red-600">{timeTrackingError}</p>
                                </div>
                            )}
                            <div className="space-y-2">
                                <SearchSelect
                                    label="Utilisateur"
                                    required
                                    options={users.map(user => ({
                                        value: user._id,
                                        label: `${user.firstname} ${user.lastname}`
                                    }))}
                                    value={newTimeEntry.user}
                                    onValueChange={(value) => setNewTimeEntry(prev => ({ ...prev, user: value }))}
                                    placeholder="Sélectionner un utilisateur"
                                    searchPlaceholder="Rechercher un utilisateur..."
                                />
                            </div>
                            <div className="space-y-2">
                                <DatePicker
                                    label="Date"
                                    required
                                    value={newTimeEntry.date ? new Date(newTimeEntry.date) : undefined}
                                    onChange={(date) => setNewTimeEntry(prev => ({ ...prev, date: date ? date.toISOString().split('T')[0] : '' }))}
                                    placeholder="Date"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-hours">Heures</Label>
                                <Input
                                    id="edit-hours"
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={newTimeEntry.hours}
                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, hours: Number(e.target.value) }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description</Label>
                                <Input
                                    id="edit-description"
                                    value={newTimeEntry.description}
                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Description de l'activité..."
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsTimeTrackingEditOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleUpdateTimeEntry}>
                                Modifier
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression Time Tracking */}
                <Dialog open={isTimeTrackingDeleteOpen} onOpenChange={setIsTimeTrackingDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Supprimer l'entrée de temps</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer cette entrée de temps ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        {timeTrackingError && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-sm text-red-600">{timeTrackingError}</p>
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsTimeTrackingDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteTimeEntry}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </AuthGuard >
        </div >
    )
}