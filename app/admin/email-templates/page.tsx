'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, X, Mail, ExternalLink } from "lucide-react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pagination, PaginationData } from "@/components/ui/pagination"
import { Search, Filter, ArrowUpDown } from "lucide-react"

interface EmailTemplate {
    _id: string
    name: string
    subject: string
    body: string
    category: string
    createdAt: string
    updatedAt: string
}

interface EmailTemplateResponse {
    data: EmailTemplate[]
    pagination: PaginationData
}

export default function AdminEmailTemplatesPage() {
    const [templates, setTemplates] = React.useState<EmailTemplate[]>([])
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedTemplate, setSelectedTemplate] = React.useState<EmailTemplate | null>(null)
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
        category: 'all' as 'all' | 'welcome' | 'notification' | 'reminder' | 'custom' | 'global',
        sortBy: 'updatedAt' as 'updatedAt' | 'createdAt' | 'name' | 'category',
        sortOrder: 'desc' as 'asc' | 'desc'
    })

    React.useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.category !== 'all' && { category: filters.category }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/mailTemplate?${queryParams.toString()}`)
                const data: EmailTemplateResponse = await response.json()
                setTemplates(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des templates:', error)
            }
        }

        fetchTemplates()
    }, [pagination.currentPage, pagination.itemsPerPage, filters])

    const handleDelete = async () => {
        if (!selectedTemplate) return

        try {
            const response = await fetchAPI(`/mailTemplate/${selectedTemplate._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setTemplates(templates.filter(template => template._id !== selectedTemplate._id))
                setIsDeleteOpen(false)
                setSelectedTemplate(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression du template:', error)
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

    const getCategoryLabel = (category: string) => {
        switch (category) {
            case 'welcome': return 'Bienvenue'
            case 'notification': return 'Notification'
            case 'reminder': return 'Rappel'
            case 'custom': return 'Personnalisé'
            case 'global': return 'Global'
            default: return category
        }
    }

    return (
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_MAIL_TEMPLATES_ACCESS]}>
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
                                    <BreadcrumbLink href="/admin/email-templates">Templates de mail</BreadcrumbLink>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Gestion des templates de mail</CardTitle>
                                <Button asChild>
                                    <a href="/admin/email-templates/new">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Nouveau template
                                    </a>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {/* Filtres */}
                                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                    <div className="flex-1">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                            <Input
                                                placeholder="Rechercher un template..."
                                                value={filters.search}
                                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Select
                                            value={filters.category}
                                            onValueChange={(value) => handleFilterChange('category', value)}
                                        >
                                            <SelectTrigger className="w-[150px]">
                                                <Filter className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="Catégorie" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Toutes les catégories</SelectItem>
                                                <SelectItem value="welcome">Bienvenue</SelectItem>
                                                <SelectItem value="notification">Notification</SelectItem>
                                                <SelectItem value="reminder">Rappel</SelectItem>
                                                <SelectItem value="custom">Personnalisé</SelectItem>
                                                <SelectItem value="global">Global</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={`${filters.sortBy}-${filters.sortOrder}`}
                                            onValueChange={(value) => {
                                                const [sortBy, sortOrder] = value.split('-')
                                                handleFilterChange('sortBy', sortBy)
                                                handleFilterChange('sortOrder', sortOrder)
                                            }}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <ArrowUpDown className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="Trier par" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="updatedAt-desc">Modifié récemment</SelectItem>
                                                <SelectItem value="updatedAt-asc">Modifié anciennement</SelectItem>
                                                <SelectItem value="createdAt-desc">Créé récemment</SelectItem>
                                                <SelectItem value="createdAt-asc">Créé anciennement</SelectItem>
                                                <SelectItem value="name-asc">Nom A-Z</SelectItem>
                                                <SelectItem value="name-desc">Nom Z-A</SelectItem>
                                                <SelectItem value="type-asc">Type A-Z</SelectItem>
                                                <SelectItem value="type-desc">Type Z-A</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Tableau */}
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nom</TableHead>
                                            <TableHead>Sujet</TableHead>
                                            <TableHead>Catégorie</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {templates.map((template) => (
                                            <TableRow key={template._id}>
                                                <TableCell className="font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                                        {template.name}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-xs truncate">
                                                    {template.subject}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {getCategoryLabel(template.category)}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button variant="ghost" size="icon" asChild>
                                                            <a href={`/admin/email-templates/${template._id}/edit`}>
                                                                <Pencil className="h-4 w-4" />
                                                            </a>
                                                        </Button>
                                                        <Dialog open={isDeleteOpen && selectedTemplate?._id === template._id} onOpenChange={(open) => {
                                                            if (open) {
                                                                setSelectedTemplate(template)
                                                            } else {
                                                                setSelectedTemplate(null)
                                                            }
                                                            setIsDeleteOpen(open)
                                                        }}>
                                                            <DialogTrigger asChild>
                                                                <Button variant="ghost" size="icon">
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </DialogTrigger>
                                                            <DialogContent>
                                                                <DialogHeader>
                                                                    <DialogTitle>Supprimer le template</DialogTitle>
                                                                    <DialogDescription>
                                                                        Êtes-vous sûr de vouloir supprimer le template "{template.name}" ? Cette action est irréversible.
                                                                    </DialogDescription>
                                                                </DialogHeader>
                                                                <DialogFooter>
                                                                    <Button type="button" variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                                                        Annuler
                                                                    </Button>
                                                                    <Button type="button" variant="destructive" onClick={handleDelete}>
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
    )
}
