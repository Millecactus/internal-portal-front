'use client'

import * as React from "react"
import { use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    Clock,
    Calendar,
    User,
    FileText,
    TrendingUp,
    DollarSign
} from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import { AuthGuard } from "@/components/auth-guard"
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
import { Switch } from "@/components/ui/switch"
import {
    getProject,
    getProjectTask,
    getProjectTaskTimeTracking,
    createProjectTaskTimeTracking,
    updateProjectTaskTimeTracking,
    deleteProjectTaskTimeTracking,
    getProjectTaskTimeTrackingStats
} from "@/lib/project-api"
import {
    Project,
    ProjectTask,
    ProjectTaskTimeTracking,
    ProjectTaskTimeTrackingResponse,
    CreateProjectTaskTimeTrackingData,
    UpdateProjectTaskTimeTrackingData,
    ProjectTaskStats
} from "@/types/project"
import { fetchAPI } from "@/lib/api-request-utils"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface TimeTrackingPageProps {
    params: Promise<{
        id: string
        taskId: string
    }>
}

export default function TimeTrackingPage({ params }: TimeTrackingPageProps) {
    const { id, taskId } = use(params)
    const router = useRouter()
    const [project, setProject] = React.useState<Project | null>(null)
    const [task, setTask] = React.useState<ProjectTask | null>(null)
    const [timeEntries, setTimeEntries] = React.useState<ProjectTaskTimeTracking[]>([])
    const [timeStats, setTimeStats] = React.useState<ProjectTaskStats | null>(null)
    const [users, setUsers] = React.useState<any[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedTimeEntry, setSelectedTimeEntry] = React.useState<ProjectTaskTimeTracking | null>(null)
    const [loading, setLoading] = React.useState(true)
    const [filters, setFilters] = React.useState({
        userId: 'all',
        workType: 'all',
        startDate: '',
        endDate: ''
    })
    const [newTimeEntry, setNewTimeEntry] = React.useState<CreateProjectTaskTimeTrackingData>({
        task: taskId,
        user: '',
        date: '',
        hours: 0,
        description: '',
        workType: 'DEVELOPMENT',
        isBillable: true,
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
        const fetchData = async () => {
            try {
                const [projectData, taskData, timeEntriesData, statsData] = await Promise.all([
                    getProject(id),
                    getProjectTask(taskId),
                    getProjectTaskTimeTracking(taskId, { limit: 1000 }),
                    getProjectTaskTimeTrackingStats(taskId)
                ])

                setProject(projectData)
                setTask(taskData)
                setTimeEntries(timeEntriesData.timeEntries)
                setTimeStats(statsData)
            } catch (error) {
                console.error('Erreur lors de la récupération des données:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
        fetchUsers()
    }, [id, taskId])

    const handleCreateTimeEntry = async () => {
        try {
            await createProjectTaskTimeTracking(newTimeEntry)
            setIsOpen(false)
            setNewTimeEntry({
                task: taskId,
                user: '',
                date: '',
                hours: 0,
                description: '',
                workType: 'DEVELOPMENT',
                isBillable: true,
                notes: ''
            })
            // Recharger les données
            const [timeEntriesData, statsData] = await Promise.all([
                getProjectTaskTimeTracking(taskId, { limit: 1000 }),
                getProjectTaskTimeTrackingStats(taskId)
            ])
            setTimeEntries(timeEntriesData.timeEntries)
            setTimeStats(statsData)
        } catch (error) {
            console.error('Erreur lors de la création de l\'entrée de temps:', error)
        }
    }

    const handleUpdateTimeEntry = async () => {
        if (!selectedTimeEntry) return
        try {
            const updateData: UpdateProjectTaskTimeTrackingData = {
                date: newTimeEntry.date,
                hours: newTimeEntry.hours,
                description: newTimeEntry.description,
                workType: newTimeEntry.workType,
                isBillable: newTimeEntry.isBillable,
                notes: newTimeEntry.notes
            }
            await updateProjectTaskTimeTracking(selectedTimeEntry._id, updateData)
            setIsEditOpen(false)
            setSelectedTimeEntry(null)
            // Recharger les données
            const [timeEntriesData, statsData] = await Promise.all([
                getProjectTaskTimeTracking(taskId, { limit: 1000 }),
                getProjectTaskTimeTrackingStats(taskId)
            ])
            setTimeEntries(timeEntriesData.timeEntries)
            setTimeStats(statsData)
        } catch (error) {
            console.error('Erreur lors de la mise à jour de l\'entrée de temps:', error)
        }
    }

    const handleDeleteTimeEntry = async () => {
        if (!selectedTimeEntry) return
        try {
            await deleteProjectTaskTimeTracking(selectedTimeEntry._id)
            setIsDeleteOpen(false)
            setSelectedTimeEntry(null)
            // Recharger les données
            const [timeEntriesData, statsData] = await Promise.all([
                getProjectTaskTimeTracking(taskId, { limit: 1000 }),
                getProjectTaskTimeTrackingStats(taskId)
            ])
            setTimeEntries(timeEntriesData.timeEntries)
            setTimeStats(statsData)
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'entrée de temps:', error)
        }
    }

    const openEditDialog = (timeEntry: ProjectTaskTimeTracking) => {
        setSelectedTimeEntry(timeEntry)
        setNewTimeEntry({
            task: taskId,
            user: timeEntry.user._id,
            date: timeEntry.date,
            hours: timeEntry.hours,
            description: timeEntry.description || '',
            workType: timeEntry.workType,
            isBillable: timeEntry.isBillable,
            notes: timeEntry.notes || ''
        })
        setIsEditOpen(true)
    }

    const getWorkTypeBadge = (workType: string) => {
        const workTypeConfig = {
            DEVELOPMENT: { label: 'Développement', variant: 'default' as const },
            TESTING: { label: 'Test', variant: 'secondary' as const },
            REVIEW: { label: 'Révision', variant: 'outline' as const },
            MEETING: { label: 'Réunion', variant: 'outline' as const },
            DOCUMENTATION: { label: 'Documentation', variant: 'outline' as const },
            OTHER: { label: 'Autre', variant: 'secondary' as const }
        }
        const config = workTypeConfig[workType as keyof typeof workTypeConfig] || { label: workType, variant: 'secondary' as const }
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR')
    }

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('fr-FR')
    }

    // Filtrer les entrées de temps
    const filteredTimeEntries = timeEntries.filter(entry => {
        if (filters.userId !== 'all' && entry.user._id !== filters.userId) return false
        if (filters.workType !== 'all' && entry.workType !== filters.workType) return false
        if (filters.startDate && new Date(entry.date) < new Date(filters.startDate)) return false
        if (filters.endDate && new Date(entry.date) > new Date(filters.endDate)) return false
        return true
    })

    // Calculer les totaux
    const totalHours = filteredTimeEntries.reduce((sum, entry) => sum + entry.hours, 0)
    const totalBillableHours = filteredTimeEntries
        .filter(entry => entry.isBillable)
        .reduce((sum, entry) => sum + entry.hours, 0)

    if (loading) {
        return (
            <div className="h-screen flex overflow-hidden">
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                    <SidebarProvider>
                        <AdminSidebar />
                        <SidebarInset className="flex flex-col h-screen">
                            <div className="flex items-center justify-center h-64">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                                    <p className="mt-2">Chargement...</p>
                                </div>
                            </div>
                        </SidebarInset>
                    </SidebarProvider>
                </AuthGuard>
            </div>
        )
    }

    if (!project || !task) {
        return (
            <div className="h-screen flex overflow-hidden">
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
                    <SidebarProvider>
                        <AdminSidebar />
                        <SidebarInset className="flex flex-col h-screen">
                            <div className="flex items-center justify-center h-64">
                                <div className="text-center">
                                    <p className="text-lg">Projet ou tâche non trouvé</p>
                                    <Button asChild className="mt-4">
                                        <Link href="/admin/projects">Retour aux projets</Link>
                                    </Button>
                                </div>
                            </div>
                        </SidebarInset>
                    </SidebarProvider>
                </AuthGuard>
            </div>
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
                                { label: "Tâches", href: `/admin/projects/${project._id}/tasks` },
                                { label: "Suivi du temps", href: `/admin/projects/${project._id}/tasks/${taskId}/time-tracking` }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <div className="flex items-center gap-4">
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={`/admin/projects/${project._id}/tasks`}>
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Retour aux tâches
                                    </Link>
                                </Button>
                                <div className="flex-1">
                                    <h1 className="text-2xl font-bold">Suivi du temps</h1>
                                    <p className="text-muted-foreground">{task.title}</p>
                                </div>
                                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                    <DialogTrigger asChild>
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Ajouter du temps
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Ajouter une entrée de temps</DialogTitle>
                                            <DialogDescription>
                                                Enregistrez le temps passé sur cette tâche
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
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
                                            <div className="grid grid-cols-2 gap-4">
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
                                                    <Label htmlFor="hours">Heures *</Label>
                                                    <Input
                                                        id="hours"
                                                        type="number"
                                                        step="0.25"
                                                        min="0"
                                                        value={newTimeEntry.hours}
                                                        onChange={(e) => setNewTimeEntry(prev => ({ ...prev, hours: Number(e.target.value) }))}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="workType">Type de travail</Label>
                                                <Select
                                                    value={newTimeEntry.workType}
                                                    onValueChange={(value: 'DEVELOPMENT' | 'TESTING' | 'REVIEW' | 'MEETING' | 'DOCUMENTATION' | 'OTHER') => setNewTimeEntry(prev => ({ ...prev, workType: value }))}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="DEVELOPMENT">Développement</SelectItem>
                                                        <SelectItem value="TESTING">Test</SelectItem>
                                                        <SelectItem value="REVIEW">Révision</SelectItem>
                                                        <SelectItem value="MEETING">Réunion</SelectItem>
                                                        <SelectItem value="DOCUMENTATION">Documentation</SelectItem>
                                                        <SelectItem value="OTHER">Autre</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="description">Description</Label>
                                                <Textarea
                                                    id="description"
                                                    value={newTimeEntry.description}
                                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, description: e.target.value }))}
                                                    placeholder="Décrivez le travail effectué..."
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="notes">Notes</Label>
                                                <Textarea
                                                    id="notes"
                                                    value={newTimeEntry.notes}
                                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, notes: e.target.value }))}
                                                    placeholder="Notes additionnelles..."
                                                />
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Switch
                                                    id="isBillable"
                                                    checked={newTimeEntry.isBillable}
                                                    onCheckedChange={(checked) => setNewTimeEntry(prev => ({ ...prev, isBillable: checked }))}
                                                />
                                                <Label htmlFor="isBillable">Temps facturable</Label>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setIsOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button onClick={handleCreateTimeEntry}>
                                                Ajouter
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            {/* Statistiques */}
                            {timeStats && (
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total heures</CardTitle>
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{totalHours}</div>
                                            <p className="text-xs text-muted-foreground">heures enregistrées</p>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Heures facturables</CardTitle>
                                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{totalBillableHours}</div>
                                            <p className="text-xs text-muted-foreground">heures facturables</p>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Heures estimées</CardTitle>
                                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{timeStats.estimatedHours}</div>
                                            <p className="text-xs text-muted-foreground">heures estimées</p>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Écart</CardTitle>
                                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">
                                                {timeStats.estimatedHours > 0 ?
                                                    ((totalHours - timeStats.estimatedHours) / timeStats.estimatedHours * 100).toFixed(1) + '%' :
                                                    '-'
                                                }
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {totalHours > timeStats.estimatedHours ? 'Dépassement' : 'Sous-estimation'}
                                            </p>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* Filtres */}
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center gap-4">
                                        <Select
                                            value={filters.userId}
                                            onValueChange={(value) => setFilters(prev => ({ ...prev, userId: value }))}
                                        >
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Utilisateur" />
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
                                            value={filters.workType}
                                            onValueChange={(value) => setFilters(prev => ({ ...prev, workType: value }))}
                                        >
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Type de travail" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Tous les types</SelectItem>
                                                <SelectItem value="DEVELOPMENT">Développement</SelectItem>
                                                <SelectItem value="TESTING">Test</SelectItem>
                                                <SelectItem value="REVIEW">Révision</SelectItem>
                                                <SelectItem value="MEETING">Réunion</SelectItem>
                                                <SelectItem value="DOCUMENTATION">Documentation</SelectItem>
                                                <SelectItem value="OTHER">Autre</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <div className="flex items-center gap-2">
                                            <DatePicker
                                                label="Du"
                                                value={filters.startDate ? new Date(filters.startDate) : undefined}
                                                onChange={(date) => setFilters(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                placeholder="Du"
                                                className="w-40"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <DatePicker
                                                label="Au"
                                                value={filters.endDate ? new Date(filters.endDate) : undefined}
                                                onChange={(date) => setFilters(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                                                placeholder="Au"
                                                className="w-40"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Liste des entrées de temps */}
                            <div className="space-y-4">
                                {filteredTimeEntries.length === 0 ? (
                                    <Card>
                                        <CardContent className="flex flex-col items-center justify-center py-8">
                                            <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-medium mb-2">Aucune entrée de temps</h3>
                                            <p className="text-muted-foreground text-center mb-4">
                                                {timeEntries.length === 0
                                                    ? "Commencez par enregistrer du temps passé sur cette tâche."
                                                    : "Aucune entrée ne correspond aux filtres sélectionnés."
                                                }
                                            </p>
                                            {timeEntries.length === 0 && (
                                                <Button onClick={() => setIsOpen(true)}>
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Ajouter du temps
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                ) : (
                                    filteredTimeEntries.map((entry) => (
                                        <Card key={entry._id}>
                                            <CardContent className="p-6">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <h3 className="font-medium">
                                                                {entry.user.firstname} {entry.user.lastname}
                                                            </h3>
                                                            {getWorkTypeBadge(entry.workType)}
                                                            {entry.isBillable && (
                                                                <Badge variant="outline" className="text-green-600">
                                                                    Facturable
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        {entry.description && (
                                                            <p className="text-sm text-muted-foreground mb-2">
                                                                {entry.description}
                                                            </p>
                                                        )}
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-4 w-4" />
                                                                <span>{formatDate(entry.date)}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="h-4 w-4" />
                                                                <span>{entry.hours}h</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <FileText className="h-4 w-4" />
                                                                <span>{formatDateTime(entry.createdAt)}</span>
                                                            </div>
                                                        </div>
                                                        {entry.notes && (
                                                            <div className="mt-2 p-2 bg-muted rounded text-sm">
                                                                <strong>Notes:</strong> {entry.notes}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => openEditDialog(entry)}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                setSelectedTimeEntry(entry)
                                                                setIsDeleteOpen(true)
                                                            }}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>

                {/* Dialog d'édition */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Modifier l'entrée de temps</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations de l'entrée de temps
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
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
                                    <Label htmlFor="edit-hours">Heures *</Label>
                                    <Input
                                        id="edit-hours"
                                        type="number"
                                        step="0.25"
                                        min="0"
                                        value={newTimeEntry.hours}
                                        onChange={(e) => setNewTimeEntry(prev => ({ ...prev, hours: Number(e.target.value) }))}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-workType">Type de travail</Label>
                                <Select
                                    value={newTimeEntry.workType}
                                    onValueChange={(value: 'DEVELOPMENT' | 'TESTING' | 'REVIEW' | 'MEETING' | 'DOCUMENTATION' | 'OTHER') => setNewTimeEntry(prev => ({ ...prev, workType: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="DEVELOPMENT">Développement</SelectItem>
                                        <SelectItem value="TESTING">Test</SelectItem>
                                        <SelectItem value="REVIEW">Révision</SelectItem>
                                        <SelectItem value="MEETING">Réunion</SelectItem>
                                        <SelectItem value="DOCUMENTATION">Documentation</SelectItem>
                                        <SelectItem value="OTHER">Autre</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description</Label>
                                <Textarea
                                    id="edit-description"
                                    value={newTimeEntry.description}
                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Décrivez le travail effectué..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-notes">Notes</Label>
                                <Textarea
                                    id="edit-notes"
                                    value={newTimeEntry.notes}
                                    onChange={(e) => setNewTimeEntry(prev => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Notes additionnelles..."
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="edit-isBillable"
                                    checked={newTimeEntry.isBillable}
                                    onCheckedChange={(checked) => setNewTimeEntry(prev => ({ ...prev, isBillable: checked }))}
                                />
                                <Label htmlFor="edit-isBillable">Temps facturable</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleUpdateTimeEntry}>
                                Mettre à jour
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Supprimer l'entrée de temps</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer cette entrée de temps ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteTimeEntry}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </AuthGuard>
        </div>
    )
}
