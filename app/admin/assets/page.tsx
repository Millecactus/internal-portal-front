'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Search, ArrowUpDown, Eye, AlertTriangle, UserPlus, UserMinus, Package } from "lucide-react"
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
import { Pagination, PaginationData } from "@/components/ui/pagination"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { AssetAPI } from "@/lib/asset-api"
import { Asset, AssetStatus, AssetFormData, AssetFilters } from "@/types/asset"
import { SimpleUserSelect } from "@/components/ui/simple-user-select"
import { AssetNotes } from "@/components/asset-notes"
import { CategorySelect } from "@/components/ui/category-select"
import { UserFilterSelect } from "@/components/ui/user-filter-select"
import { FileUpload } from "@/components/ui/file-upload"
import { ContractDocuments } from "@/components/contract-documents"
import { fetchAPI } from "@/lib/api-request-utils"

// Composant pour afficher l'image avec l'URL réelle d'edrm-storage
function AssetImage({ fileId, assetName }: { fileId: string; assetName: string }) {
    const [imageSrc, setImageSrc] = React.useState<string | null>(null)
    const [isLoading, setIsLoading] = React.useState(true)
    const [hasError, setHasError] = React.useState(false)

    // Fonction pour récupérer l'URL de l'image depuis l'API
    const fetchImageUrl = async (fileId: string) => {
        try {
            setIsLoading(true)
            setHasError(false)
            const response = await fetchAPI(`/edrm-storage/files/${fileId}/download`)
            if (response.ok) {
                const data = await response.json()
                if (data.success && data.data.url) {
                    setImageSrc(data.data.url)
                    return
                }
            }
            // Si l'API échoue, on marque l'erreur
            setHasError(true)
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'URL de l\'image:', error)
            setHasError(true)
        } finally {
            setIsLoading(false)
        }
    }

    React.useEffect(() => {
        if (fileId) {
            fetchImageUrl(fileId)
        }
    }, [fileId])

    // Si on a une image à afficher
    if (imageSrc) {
        return (
            <img
                src={imageSrc}
                alt={assetName}
                className="w-12 h-12 object-cover rounded-md"
                onError={() => {
                    console.error('Image failed to load:', fileId, 'for asset:', assetName)
                    setHasError(true)
                }}
            />
        )
    }

    // Si on est en train de charger
    if (isLoading) {
        return (
            <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            </div>
        )
    }

    // Si on a une erreur ou pas d'image
    return (
        <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center">
            <Package className="h-6 w-6 text-muted-foreground" />
        </div>
    )
}

export default function AdminAssetsPage() {
    const [assets, setAssets] = React.useState<Asset[]>([])
    const [categories, setCategories] = React.useState<string[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isNotesOpen, setIsNotesOpen] = React.useState(false)
    const [isAssignOpen, setIsAssignOpen] = React.useState(false)
    const [isIncidentOpen, setIsIncidentOpen] = React.useState(false)
    const [selectedAsset, setSelectedAsset] = React.useState<Asset | null>(null)
    const [pagination, setPagination] = React.useState<PaginationData>({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 50,
        hasNextPage: false,
        hasPreviousPage: false
    })
    const [filters, setFilters] = React.useState<AssetFilters>({
        search: '',
        status: 'all',
        category: 'all',
        assignedUser: 'all',
        sortBy: 'updatedAt',
        sortOrder: 'desc'
    })
    const [selectedUserIds, setSelectedUserIds] = React.useState<string[]>([])
    const [newAsset, setNewAsset] = React.useState<AssetFormData>({
        name: '',
        description: '',
        serialNumber: '',
        status: AssetStatus.ORDERED,
        categories: [],
        assignedUser: undefined,
        image: undefined,
        documents: []
    })
    const [incidentDescription, setIncidentDescription] = React.useState('')
    const [selectedUser, setSelectedUser] = React.useState<string>('')

    const statusLabels = {
        [AssetStatus.ORDERED]: 'Commandé',
        [AssetStatus.ACTIVE]: 'Actif',
        [AssetStatus.ARCHIVED]: 'Archivé',
        [AssetStatus.INCIDENT]: 'Incident'
    }

    const statusColors = {
        [AssetStatus.ORDERED]: 'bg-blue-100 text-blue-800',
        [AssetStatus.ACTIVE]: 'bg-green-100 text-green-800',
        [AssetStatus.ARCHIVED]: 'bg-gray-100 text-gray-800',
        [AssetStatus.INCIDENT]: 'bg-red-100 text-red-800'
    }

    React.useEffect(() => {
        fetchAssets()
        fetchCategories()
    }, [pagination.currentPage, pagination.itemsPerPage, filters, selectedUserIds])

    // Charger les catégories au montage du composant
    React.useEffect(() => {
        fetchCategories()
    }, [])

    const fetchAssets = async () => {
        try {
            const data = await AssetAPI.getAssets({
                ...filters,
                assignedUser: selectedUserIds.length > 0 ? selectedUserIds.join(',') : 'all',
                page: pagination.currentPage,
                limit: pagination.itemsPerPage
            })
            setAssets(data.data)
            setPagination(data.pagination)
        } catch (error) {
            console.error('Erreur lors de la récupération des assets:', error)
        }
    }

    const fetchCategories = async () => {
        try {
            const data = await AssetAPI.getCategories()
            setCategories(data.categories)
        } catch (error) {
            console.error('Erreur lors de la récupération des catégories:', error)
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

    const handleFilterChange = (key: keyof AssetFilters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
        setPagination(prev => ({ ...prev, currentPage: 1 }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const createdAsset = await AssetAPI.createAsset(newAsset)
            // Recharger la liste pour s'assurer que toutes les données sont à jour
            await fetchAssets()
            setIsOpen(false)
            setNewAsset({
                name: '',
                description: '',
                serialNumber: '',
                status: AssetStatus.ORDERED,
                categories: [],
                assignedUser: undefined
            })
        } catch (error) {
            console.error('Erreur lors de la création de l\'asset:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedAsset) return

        try {
            const updateData: Partial<AssetFormData> = {
                name: selectedAsset.name,
                description: selectedAsset.description,
                serialNumber: selectedAsset.serialNumber,
                status: selectedAsset.status,
                categories: selectedAsset.categories,
                assignedUser: selectedAsset.assignedUser?._id,
                image: selectedAsset.image,
                documents: selectedAsset.documents
            }
            const updatedAsset = await AssetAPI.updateAsset(selectedAsset._id, updateData)
            setAssets(assets.map(asset => asset._id === updatedAsset._id ? updatedAsset : asset))
            setIsEditOpen(false)
            setSelectedAsset(null)
        } catch (error) {
            console.error('Erreur lors de la modification de l\'asset:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedAsset) return

        try {
            await AssetAPI.deleteAsset(selectedAsset._id)
            setAssets(assets.filter(asset => asset._id !== selectedAsset._id))
            setIsDeleteOpen(false)
            setSelectedAsset(null)
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'asset:', error)
        }
    }

    const handleAssign = async () => {
        if (!selectedAsset || !selectedUser) return

        try {
            const updatedAsset = await AssetAPI.assignAsset(selectedAsset._id, selectedUser)
            setAssets(assets.map(asset => asset._id === updatedAsset._id ? updatedAsset : asset))
            setIsAssignOpen(false)
            setSelectedAsset(null)
            setSelectedUser('')
        } catch (error) {
            console.error('Erreur lors de l\'affectation de l\'asset:', error)
        }
    }

    const handleUnassign = async () => {
        if (!selectedAsset) return

        try {
            const updatedAsset = await AssetAPI.unassignAsset(selectedAsset._id)
            setAssets(assets.map(asset => asset._id === updatedAsset._id ? updatedAsset : asset))
            setSelectedAsset(null)
        } catch (error) {
            console.error('Erreur lors du retrait de l\'affectation:', error)
        }
    }

    const handleIncident = async () => {
        if (!selectedAsset || !incidentDescription) return

        try {
            const updatedAsset = await AssetAPI.reportIncident(selectedAsset._id, incidentDescription)
            setAssets(assets.map(asset => asset._id === updatedAsset._id ? updatedAsset : asset))
            setIsIncidentOpen(false)
            setSelectedAsset(null)
            setIncidentDescription('')
        } catch (error) {
            console.error('Erreur lors de la déclaration d\'incident:', error)
        }
    }


    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ASSETS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Gestion du matériel", href: "/admin/assets" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Gestion du matériel</CardTitle>
                                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Nouveau matériel
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                            <DialogHeader>
                                                <DialogTitle>Créer un nouveau matériel</DialogTitle>
                                                <DialogDescription>
                                                    Remplissez les informations pour créer un nouveau matériel.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="name">Nom *</Label>
                                                        <Input
                                                            id="name"
                                                            value={newAsset.name}
                                                            onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="serialNumber">Numéro de série</Label>
                                                        <Input
                                                            id="serialNumber"
                                                            value={newAsset.serialNumber}
                                                            onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="description">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newAsset.description}
                                                        onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Image d'illustration</Label>
                                                    <FileUpload
                                                        value={newAsset.image}
                                                        onChange={(fileId) => setNewAsset({ ...newAsset, image: fileId || undefined })}
                                                        accept="image/*"
                                                        placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
                                                        entityName="asset"
                                                        tenantId="default"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Documents (factures, garanties, etc.)</Label>
                                                    <ContractDocuments
                                                        documents={newAsset.documents || []}
                                                        onChange={(documents) => setNewAsset({ ...newAsset, documents })}
                                                        maxDocuments={10}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="status">Statut</Label>
                                                        <Select
                                                            value={newAsset.status}
                                                            onValueChange={(value) => setNewAsset({ ...newAsset, status: value as AssetStatus })}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {Object.entries(statusLabels).map(([value, label]) => (
                                                                    <SelectItem key={value} value={value}>
                                                                        {label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="assignedUser">Utilisateur assigné</Label>
                                                        <SimpleUserSelect
                                                            value={newAsset.assignedUser}
                                                            onValueChange={(value) => setNewAsset({ ...newAsset, assignedUser: value })}
                                                            placeholder="Sélectionner un utilisateur"
                                                        />
                                                    </div>
                                                </div>
                                                <CategorySelect
                                                    label="Catégories"
                                                    value={newAsset.categories}
                                                    onChange={(categories) => setNewAsset({ ...newAsset, categories })}
                                                    availableCategories={categories}
                                                    onAddCategory={(category) => {
                                                        if (!categories.includes(category)) {
                                                            setCategories([...categories, category].sort())
                                                        }
                                                    }}
                                                />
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
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                                            <div className="relative">
                                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    placeholder="Rechercher..."
                                                    value={filters.search}
                                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
                                            <Select
                                                value={filters.status}
                                                onValueChange={(value) => handleFilterChange('status', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                                    {Object.entries(statusLabels).map(([value, label]) => (
                                                        <SelectItem key={value} value={value}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select
                                                value={filters.category}
                                                onValueChange={(value) => handleFilterChange('category', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Catégorie" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Toutes les catégories</SelectItem>
                                                    {categories.map((category) => (
                                                        <SelectItem key={category} value={category}>
                                                            {category}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <UserFilterSelect
                                                value={selectedUserIds}
                                                onChange={setSelectedUserIds}
                                                placeholder="Filtrer par utilisateur"
                                            />
                                            <Select
                                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                                onValueChange={(value) => {
                                                    const [sortBy, sortOrder] = value.split('-') as [string, 'asc' | 'desc']
                                                    setFilters(prev => ({ ...prev, sortBy, sortOrder }))
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <ArrowUpDown className="mr-2 h-4 w-4" />
                                                    <SelectValue placeholder="Trier par" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="updatedAt-desc">Modifié le (récent)</SelectItem>
                                                    <SelectItem value="updatedAt-asc">Modifié le (ancien)</SelectItem>
                                                    <SelectItem value="name-asc">Nom (A-Z)</SelectItem>
                                                    <SelectItem value="name-desc">Nom (Z-A)</SelectItem>
                                                    <SelectItem value="status-asc">Statut (A-Z)</SelectItem>
                                                    <SelectItem value="status-desc">Statut (Z-A)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Image</TableHead>
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Utilisateur</TableHead>
                                                <TableHead>Catégories</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {assets.map((asset) => (
                                                <TableRow key={asset._id}>
                                                    <TableCell>
                                                        {asset.image ? (
                                                            <AssetImage fileId={asset.image} assetName={asset.name} />
                                                        ) : (
                                                            <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center">
                                                                <Package className="h-6 w-6 text-muted-foreground" />
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-medium">{asset.name}</TableCell>
                                                    <TableCell className="max-w-xs truncate">{asset.description}</TableCell>
                                                    <TableCell>
                                                        <Badge className={statusColors[asset.status]}>
                                                            {statusLabels[asset.status]}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {asset.assignedUser ? (
                                                            <span>{asset.assignedUser.firstname} {asset.assignedUser.lastname}</span>
                                                        ) : (
                                                            <span className="text-muted-foreground">Non assigné</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-wrap gap-1">
                                                            {asset.categories.slice(0, 2).map((category) => (
                                                                <Badge key={category} variant="secondary" className="text-xs">
                                                                    {category}
                                                                </Badge>
                                                            ))}
                                                            {asset.categories.length > 2 && (
                                                                <Badge variant="secondary" className="text-xs">
                                                                    +{asset.categories.length - 2}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => {
                                                                    setSelectedAsset(asset)
                                                                    setIsNotesOpen(true)
                                                                }}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isEditOpen && selectedAsset?._id === asset._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedAsset(asset)
                                                                } else {
                                                                    setSelectedAsset(null)
                                                                }
                                                                setIsEditOpen(open)
                                                            }}>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon">
                                                                        <Pencil className="h-4 w-4" />
                                                                    </Button>
                                                                </DialogTrigger>
                                                                <DialogContent className="max-w-2xl">
                                                                    <DialogHeader>
                                                                        <DialogTitle>Modifier le matériel</DialogTitle>
                                                                        <DialogDescription>
                                                                            Modifiez les informations du matériel.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <form onSubmit={handleEdit} className="space-y-4">
                                                                        <div className="grid grid-cols-2 gap-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-name">Nom *</Label>
                                                                                <Input
                                                                                    id="edit-name"
                                                                                    value={selectedAsset?.name || ''}
                                                                                    onChange={(e) => setSelectedAsset(selectedAsset ? { ...selectedAsset, name: e.target.value } : null)}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-serialNumber">Numéro de série</Label>
                                                                                <Input
                                                                                    id="edit-serialNumber"
                                                                                    value={selectedAsset?.serialNumber || ''}
                                                                                    onChange={(e) => setSelectedAsset(selectedAsset ? { ...selectedAsset, serialNumber: e.target.value } : null)}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor="edit-description">Description</Label>
                                                                            <Textarea
                                                                                id="edit-description"
                                                                                value={selectedAsset?.description || ''}
                                                                                onChange={(e) => setSelectedAsset(selectedAsset ? { ...selectedAsset, description: e.target.value } : null)}
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Image d'illustration</Label>
                                                                            <FileUpload
                                                                                value={selectedAsset?.image}
                                                                                onChange={(fileId) => setSelectedAsset(selectedAsset ? { ...selectedAsset, image: fileId || undefined } : null)}
                                                                                accept="image/*"
                                                                                placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
                                                                                entityName="asset"
                                                                                tenantId="default"
                                                                            />
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <Label>Documents (factures, garanties, etc.)</Label>
                                                                            <ContractDocuments
                                                                                documents={selectedAsset?.documents || []}
                                                                                onChange={(documents) => setSelectedAsset(selectedAsset ? { ...selectedAsset, documents } : null)}
                                                                                maxDocuments={10}
                                                                            />
                                                                        </div>
                                                                        <div className="grid grid-cols-2 gap-4">
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-status">Statut</Label>
                                                                                <Select
                                                                                    value={selectedAsset?.status || AssetStatus.ORDERED}
                                                                                    onValueChange={(value) => setSelectedAsset(selectedAsset ? { ...selectedAsset, status: value as AssetStatus } : null)}
                                                                                >
                                                                                    <SelectTrigger>
                                                                                        <SelectValue />
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        {Object.entries(statusLabels).map(([value, label]) => (
                                                                                            <SelectItem key={value} value={value}>
                                                                                                {label}
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                    </SelectContent>
                                                                                </Select>
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                <Label htmlFor="edit-assignedUser">Utilisateur assigné</Label>
                                                                                <SimpleUserSelect
                                                                                    value={selectedAsset?.assignedUser?._id}
                                                                                    onValueChange={(value) => {
                                                                                        if (selectedAsset) {
                                                                                            const updatedAsset = { ...selectedAsset }
                                                                                            if (value) {
                                                                                                // Trouver l'utilisateur dans la liste pour récupérer ses infos complètes
                                                                                                // Pour l'instant, on garde juste l'ID et on laisse l'API gérer
                                                                                                updatedAsset.assignedUser = { _id: value, firstname: '', lastname: '', email: '' } as any
                                                                                            } else {
                                                                                                updatedAsset.assignedUser = undefined
                                                                                            }
                                                                                            setSelectedAsset(updatedAsset)
                                                                                        }
                                                                                    }}
                                                                                    placeholder="Sélectionner un utilisateur"
                                                                                    preselectedUser={selectedAsset?.assignedUser}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                        <CategorySelect
                                                                            label="Catégories"
                                                                            value={selectedAsset?.categories || []}
                                                                            onChange={(categories) => setSelectedAsset(selectedAsset ? { ...selectedAsset, categories } : null)}
                                                                            availableCategories={categories}
                                                                            onAddCategory={(category) => {
                                                                                if (!categories.includes(category)) {
                                                                                    setCategories([...categories, category].sort())
                                                                                }
                                                                            }}
                                                                        />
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
                                                            {asset.assignedUser ? (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => {
                                                                        setSelectedAsset(asset)
                                                                        handleUnassign()
                                                                    }}
                                                                    title="Retirer l'affectation"
                                                                >
                                                                    <UserMinus className="h-4 w-4" />
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => {
                                                                        setSelectedAsset(asset)
                                                                        setIsAssignOpen(true)
                                                                    }}
                                                                    title="Assigner"
                                                                >
                                                                    <UserPlus className="h-4 w-4" />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => {
                                                                    setSelectedAsset(asset)
                                                                    setIsIncidentOpen(true)
                                                                }}
                                                                title="Déclarer un incident"
                                                            >
                                                                <AlertTriangle className="h-4 w-4" />
                                                            </Button>
                                                            <Dialog open={isDeleteOpen && selectedAsset?._id === asset._id} onOpenChange={(open) => {
                                                                if (open) {
                                                                    setSelectedAsset(asset)
                                                                } else {
                                                                    setSelectedAsset(null)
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
                                                                        <DialogTitle>Supprimer le matériel</DialogTitle>
                                                                        <DialogDescription>
                                                                            Êtes-vous sûr de vouloir supprimer ce matériel ? Cette action est irréversible.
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

                            {/* Dialog pour afficher les notes */}
                            <Dialog open={isNotesOpen} onOpenChange={setIsNotesOpen}>
                                <DialogContent className="max-w-4xl">
                                    <DialogHeader>
                                        <DialogTitle>Notes du matériel</DialogTitle>
                                        <DialogDescription>
                                            Historique des notes et incidents pour {selectedAsset?.name}
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="max-h-96 overflow-y-auto">
                                        {selectedAsset && (
                                            <AssetNotes
                                                assetId={selectedAsset._id}
                                                assetName={selectedAsset.name}
                                            />
                                        )}
                                    </div>
                                </DialogContent>
                            </Dialog>

                            {/* Dialog pour assigner un utilisateur */}
                            <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Assigner le matériel</DialogTitle>
                                        <DialogDescription>
                                            Sélectionnez l'utilisateur à qui assigner ce matériel.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Utilisateur</Label>
                                            <SimpleUserSelect
                                                value={selectedUser}
                                                onValueChange={(value) => setSelectedUser(value || '')}
                                                placeholder="Sélectionner un utilisateur"
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button onClick={handleAssign} disabled={!selectedUser}>
                                                Assigner
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            {/* Dialog pour déclarer un incident */}
                            <Dialog open={isIncidentOpen} onOpenChange={setIsIncidentOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Déclarer un incident</DialogTitle>
                                        <DialogDescription>
                                            Décrivez l'incident survenu avec ce matériel.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="incident-description">Description de l'incident</Label>
                                            <Textarea
                                                id="incident-description"
                                                value={incidentDescription}
                                                onChange={(e) => setIncidentDescription(e.target.value)}
                                                placeholder="Décrivez l'incident..."
                                                required
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" onClick={() => setIsIncidentOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button onClick={handleIncident} disabled={!incidentDescription.trim()}>
                                                Déclarer l'incident
                                            </Button>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </SidebarInset>
                </AuthGuard>
            </SidebarProvider>
        </div>
    )
}
