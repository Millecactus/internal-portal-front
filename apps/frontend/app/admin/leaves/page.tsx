'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, CheckCircle, X, Clock, AlertCircle, CheckSquare, Square, Download } from "lucide-react"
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
import { Pagination, PaginationData } from "@/components/ui/pagination"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { DatePicker } from "@/components/ui/date-picker"
import { LeaveDocuments } from "@/components/leave-documents"

enum LeaveType {
    PAID = 'PAID',
    RTT = 'RTT',
    EXCEPTIONAL = 'EXCEPTIONAL',
    UNPAID = 'UNPAID',
    SICK = 'SICK',
    NONE = 'NONE'
}

enum DayPeriod {
    MORNING = 'MORNING',
    AFTERNOON = 'AFTERNOON'
}

enum LeaveStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    CANCELLED = 'CANCELLED'
}

interface Leave {
    _id: string
    userId: string
    startDate: string
    startPeriod: DayPeriod
    endDate: string
    endPeriod: DayPeriod
    type: LeaveType
    status: LeaveStatus
    comment?: string
    approvedAt?: string
    rejectionReason?: string
    userFirstname: string
    userLastname: string
    userEmail: string
    documents?: string[]
    createdAt: string
    updatedAt: string
}

interface LeaveResponse {
    data: Leave[]
    pagination: PaginationData
}

const typeLabels = {
    [LeaveType.PAID]: "Congés payés",
    [LeaveType.RTT]: "RTT",
    [LeaveType.EXCEPTIONAL]: "Congés exceptionnels",
    [LeaveType.UNPAID]: "Congés sans solde",
    [LeaveType.SICK]: "Maladie",
    [LeaveType.NONE]: "Aucun congé disponible"
}

const statusLabels = {
    [LeaveStatus.PENDING]: {
        label: "En attente",
        icon: Clock,
        color: "text-yellow-500",
        variant: "secondary" as const,
        className: "bg-yellow-100 text-yellow-800 border-yellow-200"
    },
    [LeaveStatus.APPROVED]: {
        label: "Approuvé",
        icon: CheckCircle,
        color: "text-green-500",
        variant: "default" as const,
        className: "bg-green-100 text-green-800 border-green-200"
    },
    [LeaveStatus.REJECTED]: {
        label: "Rejeté",
        icon: X,
        color: "text-red-500",
        variant: "destructive" as const,
        className: "bg-red-100 text-red-800 border-red-200"
    },
    [LeaveStatus.CANCELLED]: {
        label: "Annulé",
        icon: AlertCircle,
        color: "text-gray-500",
        variant: "outline" as const,
        className: "bg-gray-100 text-gray-800 border-gray-200"
    }
}

const periodToTime = (date: string, period: DayPeriod): string => {
    const d = new Date(date)
    if (period === DayPeriod.MORNING) {
        d.setHours(9, 0, 0, 0)
    } else {
        d.setHours(17, 0, 0, 0)
    }
    return d.toISOString()
}

const timeToPeriod = (date: string): DayPeriod => {
    const d = new Date(date)
    return d.getHours() < 12 ? DayPeriod.MORNING : DayPeriod.AFTERNOON
}

export default function AdminLeavesPage() {
    const [leaves, setLeaves] = React.useState<Leave[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [selectedLeave, setSelectedLeave] = React.useState<Leave | null>(null)

    // États pour la sélection en masse
    const [selectedLeaves, setSelectedLeaves] = React.useState<Set<string>>(new Set())
    const [isBatchDialogOpen, setIsBatchDialogOpen] = React.useState(false)
    const [batchAction, setBatchAction] = React.useState<'APPROVED' | 'REJECTED' | null>(null)
    const [batchRejectionReason, setBatchRejectionReason] = React.useState('')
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
        type: 'all',
        sortBy: 'createdAt' as 'createdAt' | 'startDate' | 'userFirstname',
        sortOrder: 'desc' as 'asc' | 'desc'
    })
    const [newLeave, setNewLeave] = React.useState({
        startDate: new Date(),
        startPeriod: DayPeriod.MORNING,
        endDate: new Date(),
        endPeriod: DayPeriod.AFTERNOON,
        type: LeaveType.PAID,
        comment: '',
        status: LeaveStatus.PENDING,
        userId: '',
        documents: [] as string[]
    })
    const [errorMessage, setErrorMessage] = React.useState<string>('')

    React.useEffect(() => {
        const fetchLeaves = async () => {
            try {
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status && filters.status !== 'all' && { status: filters.status }),
                    ...(filters.type && filters.type !== 'all' && { type: filters.type }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const response = await fetchAPI(`/leaves-admin?${queryParams.toString()}`)
                const data: LeaveResponse = await response.json()
                console.log('Leaves data:', data.data) // Debug: voir les statuts
                setLeaves(data.data)
                setPagination(data.pagination)
            } catch (error) {
                console.error('Erreur lors de la récupération des absences:', error)
            }
        }

        fetchLeaves()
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMessage('')

        // Validation des dates
        if (newLeave.endDate < newLeave.startDate) {
            setErrorMessage('La date de fin doit être égale ou postérieure à la date de début.')
            return
        }

        // Validation des périodes si les dates sont identiques
        if (newLeave.startDate.getTime() === newLeave.endDate.getTime()) {
            if (newLeave.startPeriod === DayPeriod.AFTERNOON && newLeave.endPeriod === DayPeriod.MORNING) {
                setErrorMessage('Si les dates de début et de fin sont identiques, la période de fin doit être égale ou postérieure à la période de début.')
                return
            }
        }

        try {
            const dataToSend = {
                ...newLeave,
                startDate: periodToTime(newLeave.startDate.toISOString().split('T')[0], newLeave.startPeriod),
                endDate: periodToTime(newLeave.endDate.toISOString().split('T')[0], newLeave.endPeriod)
            }

            const response = await fetchAPI('/leaves-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            })
            if (response.ok) {
                const data = await response.json()
                setLeaves([data, ...leaves])
                setIsOpen(false)
                setNewLeave({
                    startDate: new Date(),
                    startPeriod: DayPeriod.MORNING,
                    endDate: new Date(),
                    endPeriod: DayPeriod.AFTERNOON,
                    type: LeaveType.PAID,
                    comment: '',
                    status: LeaveStatus.PENDING,
                    userId: '',
                    documents: []
                })
                setErrorMessage('')
            }
        } catch (error) {
            console.error('Erreur lors de la création de l\'absence:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedLeave) return
        setErrorMessage('')

        try {
            const dataToSend = {
                ...selectedLeave,
                startDate: periodToTime(selectedLeave.startDate.split('T')[0], selectedLeave.startPeriod),
                endDate: periodToTime(selectedLeave.endDate.split('T')[0], selectedLeave.endPeriod)
            }

            const response = await fetchAPI(`/leaves-admin/${selectedLeave._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            })
            if (response.ok) {
                const data = await response.json()
                setLeaves(leaves.map(leave => leave._id === selectedLeave._id ? data : leave))
                setIsEditOpen(false)
                setSelectedLeave(null)
                setErrorMessage('')
            }
        } catch (error) {
            console.error('Erreur lors de la modification de l\'absence:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedLeave) return

        try {
            const response = await fetchAPI(`/leaves-admin/${selectedLeave._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setLeaves(leaves.filter(leave => leave._id !== selectedLeave._id))
                setIsDeleteOpen(false)
                setSelectedLeave(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'absence:', error)
        }
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const period = timeToPeriod(dateString)
        return `${date.toLocaleDateString('fr-FR')} ${period === DayPeriod.MORNING ? 'Matin' : 'Soir'}`
    }

    const resetForm = () => {
        setNewLeave({
            startDate: new Date(),
            startPeriod: DayPeriod.MORNING,
            endDate: new Date(),
            endPeriod: DayPeriod.AFTERNOON,
            type: LeaveType.PAID,
            comment: '',
            status: LeaveStatus.PENDING,
            userId: '',
            documents: []
        })
        setErrorMessage('')
    }

    // Fonctions pour la sélection en masse
    const isAllSelected = leaves.length > 0 && selectedLeaves.size === leaves.length
    const isIndeterminate = selectedLeaves.size > 0 && selectedLeaves.size < leaves.length

    const handleSelectAll = () => {
        if (isAllSelected) {
            setSelectedLeaves(new Set())
        } else {
            setSelectedLeaves(new Set(leaves.map(leave => leave._id)))
        }
    }

    const handleSelectLeave = (leaveId: string) => {
        const newSelected = new Set(selectedLeaves)
        if (newSelected.has(leaveId)) {
            newSelected.delete(leaveId)
        } else {
            newSelected.add(leaveId)
        }
        setSelectedLeaves(newSelected)
    }

    const handleBatchAction = (action: 'APPROVED' | 'REJECTED') => {
        setBatchAction(action)
        setBatchRejectionReason('')
        setIsBatchDialogOpen(true)
    }

    const handleBatchSubmit = async () => {
        if (!batchAction || selectedLeaves.size === 0) return

        if (batchAction === 'REJECTED' && !batchRejectionReason.trim()) {
            setErrorMessage('La raison du rejet est requise.')
            return
        }

        try {
            const response = await fetchAPI('/leaves-admin/batch-review', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    leaveIds: Array.from(selectedLeaves),
                    status: batchAction,
                    rejectionReason: batchAction === 'REJECTED' ? batchRejectionReason : undefined
                }),
            })

            if (response.ok) {
                const data = await response.json()
                console.log('Batch review result:', data)

                // Recharger les données pour avoir les statuts mis à jour
                const queryParams = new URLSearchParams({
                    page: pagination.currentPage.toString(),
                    limit: pagination.itemsPerPage.toString(),
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status && filters.status !== 'all' && { status: filters.status }),
                    ...(filters.type && filters.type !== 'all' && { type: filters.type }),
                    sortBy: filters.sortBy,
                    sortOrder: filters.sortOrder
                })

                const refreshResponse = await fetchAPI(`/leaves-admin?${queryParams.toString()}`)
                const refreshData: LeaveResponse = await refreshResponse.json()
                setLeaves(refreshData.data)
                setPagination(refreshData.pagination)

                // Réinitialiser la sélection
                setSelectedLeaves(new Set())
                setIsBatchDialogOpen(false)
                setBatchAction(null)
                setBatchRejectionReason('')
                setErrorMessage('')
            } else {
                const errorData = await response.json()
                setErrorMessage(errorData.error || 'Erreur lors de la validation en masse')
            }
        } catch (error) {
            console.error('Erreur lors de la validation en masse:', error)
            setErrorMessage('Erreur lors de la validation en masse')
        }
    }

    // Fonction pour télécharger un document
    const handleDownloadDocument = async (documentId: string, fileName?: string) => {
        try {
            const response = await fetchAPI(`/edrm-storage/files/${documentId}/download`);
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data.url) {
                    // Utiliser l'URL directe retournée par l'API
                    const a = document.createElement('a');
                    a.href = data.data.url;
                    a.download = data.data.filename || fileName || `justificatif_${documentId.slice(-8)}`;
                    a.target = '_blank';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                }
            }
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
        }
    }

    return (
        <AuthGuard requireAuth={true} requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
            <div className="h-screen flex overflow-hidden">
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Absences", href: "/admin/leaves" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <span>Gestion des absences</span>
                                        <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                            <DialogTrigger asChild>
                                                <Button onClick={resetForm}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Ajouter une absence
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl">
                                                <DialogHeader>
                                                    <DialogTitle>Ajouter une absence</DialogTitle>
                                                    <DialogDescription>
                                                        Créer une nouvelle demande d'absence pour un utilisateur.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <form onSubmit={handleSubmit} className="space-y-4">
                                                    {errorMessage && (
                                                        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                                            <p className="text-sm text-red-600">{errorMessage}</p>
                                                        </div>
                                                    )}
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <DatePicker
                                                                label="Date de début"
                                                                value={newLeave.startDate}
                                                                onChange={(date) => {
                                                                    if (date) {
                                                                        setNewLeave({ ...newLeave, startDate: date })
                                                                        setErrorMessage('')
                                                                        // Si la date de fin est antérieure à la nouvelle date de début, la mettre à jour
                                                                        if (newLeave.endDate < date) {
                                                                            setNewLeave(prev => ({ ...prev, startDate: date, endDate: date }))
                                                                        }
                                                                    }
                                                                }}
                                                                required
                                                                id="startDate"
                                                            />
                                                            <Select
                                                                value={newLeave.startPeriod}
                                                                onValueChange={(value) => setNewLeave({ ...newLeave, startPeriod: value as DayPeriod })}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Période" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                                    <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <DatePicker
                                                                label="Date de fin"
                                                                value={newLeave.endDate}
                                                                onChange={(date) => {
                                                                    if (date) {
                                                                        setNewLeave({ ...newLeave, endDate: date })
                                                                        setErrorMessage('')
                                                                    }
                                                                }}
                                                                required
                                                                id="endDate"
                                                            />
                                                            <Select
                                                                value={newLeave.endPeriod}
                                                                onValueChange={(value) => setNewLeave({ ...newLeave, endPeriod: value as DayPeriod })}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Période" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                                    <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="type">Type d'absence</Label>
                                                            <Select
                                                                value={newLeave.type}
                                                                onValueChange={(value) => setNewLeave({ ...newLeave, type: value as LeaveType })}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Sélectionner un type" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {Object.entries(typeLabels)
                                                                        .filter(([value]) => value !== LeaveType.NONE)
                                                                        .map(([value, label]) => (
                                                                            <SelectItem key={value} value={value}>
                                                                                {label}
                                                                            </SelectItem>
                                                                        ))}
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="status">Statut</Label>
                                                            <Select
                                                                value={newLeave.status}
                                                                onValueChange={(value) => setNewLeave({ ...newLeave, status: value as LeaveStatus })}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Sélectionner un statut" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {Object.entries(statusLabels).map(([value, config]) => (
                                                                        <SelectItem key={value} value={value}>
                                                                            {config.label}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="userId">Utilisateur</Label>
                                                        <Input
                                                            id="userId"
                                                            value={newLeave.userId}
                                                            onChange={(e) => setNewLeave({ ...newLeave, userId: e.target.value })}
                                                            placeholder="ID de l'utilisateur"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="comment">Commentaire</Label>
                                                        <Textarea
                                                            id="comment"
                                                            value={newLeave.comment}
                                                            onChange={(e) => setNewLeave({ ...newLeave, comment: e.target.value })}
                                                            className="min-h-[100px]"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Justificatifs d'absence</Label>
                                                        <LeaveDocuments
                                                            documents={newLeave.documents}
                                                            onChange={(documents) => setNewLeave({ ...newLeave, documents })}
                                                            maxDocuments={5}
                                                        />
                                                    </div>
                                                    <DialogFooter>
                                                        <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                                                            Annuler
                                                        </Button>
                                                        <Button type="submit">
                                                            Ajouter
                                                        </Button>
                                                    </DialogFooter>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-4">
                                        {/* Actions en masse */}
                                        {selectedLeaves.size > 0 && (
                                            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                                <span className="text-sm font-medium text-blue-800">
                                                    {selectedLeaves.size} congé(s) sélectionné(s)
                                                </span>
                                                <div className="flex gap-2 ml-auto">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleBatchAction('APPROVED')}
                                                        className="text-green-700 border-green-300 hover:bg-green-50 bg-green-50"
                                                    >
                                                        <CheckCircle className="mr-1 h-4 w-4" />
                                                        Approuver
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleBatchAction('REJECTED')}
                                                        className="text-red-600 border-red-200 hover:bg-red-50"
                                                    >
                                                        <X className="mr-1 h-4 w-4" />
                                                        Rejeter
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setSelectedLeaves(new Set())}
                                                    >
                                                        Annuler
                                                    </Button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Filtres */}
                                        <div className="flex flex-wrap gap-4">
                                            <div className="flex-1 min-w-[200px]">
                                                <div className="relative">
                                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        placeholder="Rechercher par nom, email..."
                                                        value={filters.search}
                                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                                        className="pl-8"
                                                    />
                                                </div>
                                            </div>
                                            <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value === 'all' ? '' : value)}>
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                                    {Object.entries(statusLabels).map(([value, config]) => (
                                                        <SelectItem key={value} value={value}>
                                                            {config.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select value={filters.type} onValueChange={(value) => handleFilterChange('type', value === 'all' ? '' : value)}>
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les types</SelectItem>
                                                    {Object.entries(typeLabels)
                                                        .filter(([value]) => value !== LeaveType.NONE)
                                                        .map(([value, label]) => (
                                                            <SelectItem key={value} value={value}>
                                                                {label}
                                                            </SelectItem>
                                                        ))}
                                                </SelectContent>
                                            </Select>
                                            <div className="flex gap-2">
                                                <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                                    <SelectTrigger className="w-[150px]">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="createdAt">Date de création</SelectItem>
                                                        <SelectItem value="startDate">Date de début</SelectItem>
                                                        <SelectItem value="userFirstname">Nom utilisateur</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                                                >
                                                    <ArrowUpDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Tableau */}
                                        <div className="rounded-md border">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="w-[50px]">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={handleSelectAll}
                                                                className="h-6 w-6"
                                                            >
                                                                {isAllSelected ? (
                                                                    <CheckSquare className="h-4 w-4" />
                                                                ) : isIndeterminate ? (
                                                                    <div className="h-4 w-4 border-2 border-primary rounded-sm bg-primary/20" />
                                                                ) : (
                                                                    <Square className="h-4 w-4" />
                                                                )}
                                                            </Button>
                                                        </TableHead>
                                                        <TableHead>Utilisateur</TableHead>
                                                        <TableHead>Statut</TableHead>
                                                        <TableHead>Date de début</TableHead>
                                                        <TableHead>Date de fin</TableHead>
                                                        <TableHead>Type</TableHead>
                                                        <TableHead>Commentaire</TableHead>
                                                        <TableHead>Justificatifs</TableHead>
                                                        <TableHead className="w-[100px]">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {leaves.length === 0 ? (
                                                        <TableRow>
                                                            <TableCell colSpan={9} className="text-center py-4 text-muted-foreground">
                                                                Aucune absence trouvée.
                                                            </TableCell>
                                                        </TableRow>
                                                    ) : (
                                                        leaves.map((leave) => (
                                                            <TableRow key={leave._id}>
                                                                <TableCell>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => handleSelectLeave(leave._id)}
                                                                        className="h-6 w-6"
                                                                    >
                                                                        {selectedLeaves.has(leave._id) ? (
                                                                            <CheckSquare className="h-4 w-4" />
                                                                        ) : (
                                                                            <Square className="h-4 w-4" />
                                                                        )}
                                                                    </Button>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div>
                                                                        <div className="font-medium">
                                                                            {leave.userFirstname} {leave.userLastname}
                                                                        </div>
                                                                        <div className="text-sm text-muted-foreground">
                                                                            {leave.userEmail}
                                                                        </div>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge
                                                                        variant={statusLabels[leave.status]?.variant || "secondary"}
                                                                        className={statusLabels[leave.status]?.className}
                                                                    >
                                                                        {statusLabels[leave.status] && React.createElement(statusLabels[leave.status].icon, {
                                                                            className: "mr-1 h-3 w-3"
                                                                        })}
                                                                        {statusLabels[leave.status]?.label || leave.status}
                                                                    </Badge>
                                                                </TableCell>
                                                                <TableCell>{formatDate(leave.startDate)}</TableCell>
                                                                <TableCell>{formatDate(leave.endDate)}</TableCell>
                                                                <TableCell>{typeLabels[leave.type] || leave.type}</TableCell>
                                                                <TableCell className="max-w-[200px] truncate">
                                                                    {leave.comment || '-'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {leave.documents && leave.documents.length > 0 ? (
                                                                        <div className="flex items-center gap-2">
                                                                            <Badge
                                                                                variant="secondary"
                                                                                className="cursor-pointer hover:bg-secondary/80 transition-colors"
                                                                                onClick={() => {
                                                                                    // Si un seul document, le télécharger directement
                                                                                    if (leave.documents && leave.documents.length === 1) {
                                                                                        handleDownloadDocument(leave.documents[0]);
                                                                                    }
                                                                                }}
                                                                            >
                                                                                {leave.documents.length} justificatif{leave.documents.length > 1 ? 's' : ''}
                                                                            </Badge>
                                                                            {leave.documents.length > 1 && (
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    onClick={() => {
                                                                                        // Télécharger tous les documents
                                                                                        leave.documents?.forEach((docId, index) => {
                                                                                            setTimeout(() => {
                                                                                                handleDownloadDocument(docId);
                                                                                            }, index * 500); // Délai pour éviter les conflits
                                                                                        });
                                                                                    }}
                                                                                    className="h-6 w-6 p-0"
                                                                                    title="Télécharger tous les justificatifs"
                                                                                >
                                                                                    <Download className="h-3 w-3" />
                                                                                </Button>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-muted-foreground">-</span>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="flex gap-2">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => {
                                                                                setSelectedLeave(leave)
                                                                                setIsEditOpen(true)
                                                                            }}
                                                                        >
                                                                            <Pencil className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => {
                                                                                setSelectedLeave(leave)
                                                                                setIsDeleteOpen(true)
                                                                            }}
                                                                        >
                                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                                        </Button>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* Pagination */}
                                        <Pagination
                                            pagination={pagination}
                                            onPageChange={handlePageChange}
                                            onItemsPerPageChange={handleItemsPerPageChange}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </SidebarInset>
                </SidebarProvider>

                {/* Dialog de modification */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Modifier l'absence</DialogTitle>
                            <DialogDescription>
                                Modifier les informations de cette demande d'absence.
                            </DialogDescription>
                        </DialogHeader>
                        {selectedLeave && (
                            <form onSubmit={handleEdit} className="space-y-4">
                                {errorMessage && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                        <p className="text-sm text-red-600">{errorMessage}</p>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <DatePicker
                                            label="Date de début"
                                            value={new Date(selectedLeave.startDate)}
                                            onChange={(date) => {
                                                if (date) {
                                                    setSelectedLeave({ ...selectedLeave, startDate: date.toISOString() })
                                                    setErrorMessage('')
                                                }
                                            }}
                                            required
                                            id="editStartDate"
                                        />
                                        <Select
                                            value={selectedLeave.startPeriod}
                                            onValueChange={(value) => setSelectedLeave({ ...selectedLeave, startPeriod: value as DayPeriod })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Période" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <DatePicker
                                            label="Date de fin"
                                            value={new Date(selectedLeave.endDate)}
                                            onChange={(date) => {
                                                if (date) {
                                                    setSelectedLeave({ ...selectedLeave, endDate: date.toISOString() })
                                                    setErrorMessage('')
                                                }
                                            }}
                                            required
                                            id="editEndDate"
                                        />
                                        <Select
                                            value={selectedLeave.endPeriod}
                                            onValueChange={(value) => setSelectedLeave({ ...selectedLeave, endPeriod: value as DayPeriod })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Période" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="editType">Type d'absence</Label>
                                        <Select
                                            value={selectedLeave.type}
                                            onValueChange={(value) => setSelectedLeave({ ...selectedLeave, type: value as LeaveType })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner un type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(typeLabels)
                                                    .filter(([value]) => value !== LeaveType.NONE)
                                                    .map(([value, label]) => (
                                                        <SelectItem key={value} value={value}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="editStatus">Statut</Label>
                                        <Select
                                            value={selectedLeave.status}
                                            onValueChange={(value) => setSelectedLeave({ ...selectedLeave, status: value as LeaveStatus })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner un statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(statusLabels).map(([value, config]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {config.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="editComment">Commentaire</Label>
                                    <Textarea
                                        id="editComment"
                                        value={selectedLeave.comment || ''}
                                        onChange={(e) => setSelectedLeave({ ...selectedLeave, comment: e.target.value })}
                                        className="min-h-[100px]"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Justificatifs d'absence</Label>
                                    <LeaveDocuments
                                        documents={selectedLeave.documents || []}
                                        onChange={(documents) => setSelectedLeave({ ...selectedLeave, documents })}
                                        maxDocuments={5}
                                    />
                                </div>
                                {selectedLeave.status === LeaveStatus.REJECTED && (
                                    <div className="space-y-2">
                                        <Label htmlFor="rejectionReason">Raison du rejet</Label>
                                        <Textarea
                                            id="rejectionReason"
                                            value={selectedLeave.rejectionReason || ''}
                                            onChange={(e) => setSelectedLeave({ ...selectedLeave, rejectionReason: e.target.value })}
                                            placeholder="Expliquer la raison du rejet..."
                                        />
                                    </div>
                                )}
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                                        Annuler
                                    </Button>
                                    <Button type="submit">
                                        Modifier
                                    </Button>
                                </DialogFooter>
                            </form>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Dialog de suppression */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirmer la suppression</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer cette absence ? Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                                Annuler
                            </Button>
                            <Button variant="destructive" onClick={handleDelete}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de validation en masse */}
                <Dialog open={isBatchDialogOpen} onOpenChange={setIsBatchDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {batchAction === 'APPROVED' ? 'Approuver les congés' : 'Rejeter les congés'}
                            </DialogTitle>
                            <DialogDescription>
                                {batchAction === 'APPROVED'
                                    ? `Vous êtes sur le point d'approuver ${selectedLeaves.size} congé(s). Cette action est irréversible.`
                                    : `Vous êtes sur le point de rejeter ${selectedLeaves.size} congé(s). Veuillez indiquer la raison du rejet.`
                                }
                            </DialogDescription>
                        </DialogHeader>
                        {errorMessage && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-sm text-red-600">{errorMessage}</p>
                            </div>
                        )}
                        {batchAction === 'REJECTED' && (
                            <div className="space-y-2">
                                <Label htmlFor="batchRejectionReason">Raison du rejet *</Label>
                                <Textarea
                                    id="batchRejectionReason"
                                    value={batchRejectionReason}
                                    onChange={(e) => setBatchRejectionReason(e.target.value)}
                                    placeholder="Expliquer la raison du rejet..."
                                    className="min-h-[100px]"
                                    required
                                />
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsBatchDialogOpen(false)}>
                                Annuler
                            </Button>
                            <Button
                                onClick={handleBatchSubmit}
                                variant={batchAction === 'REJECTED' ? 'destructive' : 'default'}
                            >
                                {batchAction === 'APPROVED' ? 'Approuver' : 'Rejeter'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AuthGuard>
    )
}
