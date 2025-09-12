'use client'

import * as React from "react"
import { use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    ArrowLeft,
    Calendar,
    DollarSign,
    Users,
    Clock,
    FileText,
    Target,
    TrendingUp,
    User,
    Building,
    Mail,
    Phone,
    MapPin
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
import { getProject, getProjectUsers, getProjectTasks, getProjectTaskStats } from "@/lib/project-api"
import { Project, ProjectUser, ProjectTask, ProjectStats } from "@/types/project"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface ProjectDetailPageProps {
    params: Promise<{
        id: string
    }>
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
    const { id } = use(params)
    const router = useRouter()
    const [project, setProject] = React.useState<Project | null>(null)
    const [projectUsers, setProjectUsers] = React.useState<ProjectUser[]>([])
    const [projectTasks, setProjectTasks] = React.useState<ProjectTask[]>([])
    const [projectStats, setProjectStats] = React.useState<ProjectStats | null>(null)
    const [loading, setLoading] = React.useState(true)

    React.useEffect(() => {
        const fetchProjectData = async () => {
            try {
                const [projectData, usersData, tasksData, statsData] = await Promise.all([
                    getProject(id),
                    getProjectUsers(id),
                    getProjectTasks(id, { limit: 100 }),
                    getProjectTaskStats(id)
                ])

                setProject(projectData)
                setProjectUsers(usersData)
                setProjectTasks(tasksData.tasks)
                setProjectStats(statsData)
            } catch (error) {
                console.error('Erreur lors de la récupération des données du projet:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProjectData()
    }, [id])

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

    const getTaskStatusBadge = (status: string) => {
        const statusConfig = {
            TODO: { label: 'À faire', variant: 'secondary' as const },
            IN_PROGRESS: { label: 'En cours', variant: 'default' as const },
            REVIEW: { label: 'En révision', variant: 'outline' as const },
            TESTING: { label: 'En test', variant: 'outline' as const },
            COMPLETED: { label: 'Terminé', variant: 'outline' as const },
            CANCELLED: { label: 'Annulé', variant: 'destructive' as const }
        }
        const config = statusConfig[status as keyof typeof statusConfig] || { label: status, variant: 'secondary' as const }
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const getPriorityBadge = (priority: string) => {
        const priorityConfig = {
            LOW: { label: 'Faible', variant: 'outline' as const },
            MEDIUM: { label: 'Moyenne', variant: 'secondary' as const },
            HIGH: { label: 'Élevée', variant: 'default' as const },
            CRITICAL: { label: 'Critique', variant: 'destructive' as const }
        }
        const config = priorityConfig[priority as keyof typeof priorityConfig] || { label: priority, variant: 'secondary' as const }
        return <Badge variant={config.variant}>{config.label}</Badge>
    }

    const getBillingTypeLabel = (type: string) => {
        return type === 'TIME_AND_MATERIALS' ? 'Temps et Matériaux' : 'Forfait'
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR')
    }

    const calculateProjectDuration = () => {
        if (!project) return null
        const start = new Date(project.startDate)
        const end = project.endDate ? new Date(project.endDate) : new Date()
        const diffTime = Math.abs(end.getTime() - start.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
    }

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
                                        <span className="font-medium">{project.title}</span>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </header>
                    <ProjectNavbar projectId={project._id} projectTitle={project.title} />
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-6">

                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Informations générales</CardTitle>
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <div className="text-sm text-muted-foreground">
                                                {project.description}
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    <div>
                                                        <div className="text-xs text-muted-foreground">Période</div>
                                                        <span className="text-sm">
                                                            {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'En cours'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4" />
                                                    <div>
                                                        <div className="text-xs text-muted-foreground">Durée</div>
                                                        <span className="text-sm">
                                                            {calculateProjectDuration()} jours
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Target className="h-4 w-4" />
                                                    <div>
                                                        <div className="text-xs text-muted-foreground">Type de facturation</div>
                                                        <span className="text-sm">
                                                            {getBillingTypeLabel(project.billingType)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Budget et avancement</CardTitle>
                                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium">Statut</span>
                                                {getStatusBadge(project.status)}
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium">Avancement</span>
                                                    <span className="text-sm">{project.progress}%</span>
                                                </div>
                                                <Progress value={project.progress} className="w-full" />
                                            </div>
                                            <div className="space-y-2">
                                                {project.fixedPrice && (
                                                    <div className="text-sm">
                                                        Prix forfaitaire: {project.fixedPrice.toLocaleString()} €
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Équipe</CardTitle>
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4" />
                                                <span className="text-sm">
                                                    {project.accountManager.firstname} {project.accountManager.lastname}
                                                </span>
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {projectUsers.length} membre(s) assigné(s)
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Client</CardTitle>
                                        <Building className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Building className="h-4 w-4" />
                                                <span className="font-medium">{project.client.name}</span>
                                            </div>
                                            {project.client.email && (
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4" />
                                                    <span className="text-sm">{project.client.email}</span>
                                                </div>
                                            )}
                                            {project.client.phone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4" />
                                                    <span className="text-sm">{project.client.phone}</span>
                                                </div>
                                            )}
                                            {project.client.address && (
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    <span className="text-sm">{project.client.address}</span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                {project.clientSponsor && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Sponsor client</CardTitle>
                                            <User className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4" />
                                                    <span className="font-medium">
                                                        {project.clientSponsor.firstname} {project.clientSponsor.lastname}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4" />
                                                    <span className="text-sm">{project.clientSponsor.email}</span>
                                                </div>
                                                {project.clientSponsor.phone && (
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4" />
                                                        <span className="text-sm">{project.clientSponsor.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </div>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}
