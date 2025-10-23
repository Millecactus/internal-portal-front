'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, AlertTriangle, Eye, Filter, Check, ChevronsUpDown } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { AuthGuard } from "@/components/auth-guard"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { AssetAPI } from "@/lib/asset-api"
import { Asset, AssetStatus, AssetFilters } from "@/types/asset"
import { AssetNotes } from "@/components/asset-notes"

export default function MyAssetsPage() {
    const [assets, setAssets] = React.useState<Asset[]>([])
    const [isNotesOpen, setIsNotesOpen] = React.useState(false)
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
    const [statusFilters, setStatusFilters] = React.useState(['ORDERED', 'ACTIVE'])
    const [statusSelectOpen, setStatusSelectOpen] = React.useState(false)
    const [incidentDescription, setIncidentDescription] = React.useState('')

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
    }, [pagination.currentPage, pagination.itemsPerPage, filters, statusFilters])

    const fetchAssets = async () => {
        try {
            // Construire le filtre de statut
            const statusValue = statusFilters.length > 0 ? statusFilters.join(',') : 'all'

            const data = await AssetAPI.getAssets({
                ...filters,
                status: statusValue,
                assignedUser: 'me', // Utiliser 'me' pour filtrer par l'utilisateur connecté
                page: pagination.currentPage,
                limit: pagination.itemsPerPage
            })
            setAssets(data.data)
            setPagination(data.pagination)
        } catch (error) {
            console.error('Erreur lors de la récupération des assets:', error)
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

    const handleStatusToggle = (status: AssetStatus) => {
        setStatusFilters(prev => {
            if (prev.includes(status)) {
                return prev.filter(s => s !== status)
            } else {
                return [...prev, status]
            }
        })
        setPagination(prev => ({ ...prev, currentPage: 1 }))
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
            <SidebarProvider defaultOpen={false}>
                <AuthGuard>
                    <AppSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AppHeader
                            breadcrumbItems={[
                                { label: "Dashboard", href: "/dashboard" },
                                { label: "Mon matériel", href: "/my-assets" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Mon matériel</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-4 mb-4">
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                            <div className="relative">
                                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    placeholder="Rechercher..."
                                                    value={filters.search}
                                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
                                            <Popover open={statusSelectOpen} onOpenChange={setStatusSelectOpen}>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={statusSelectOpen}
                                                        className="w-full justify-between"
                                                    >
                                                        {statusFilters.length > 0
                                                            ? `${statusFilters.length} statut(s) sélectionné(s)`
                                                            : "Filtrer par statut"
                                                        }
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-full p-0">
                                                    <Command>
                                                        <CommandInput placeholder="Rechercher un statut..." />
                                                        <CommandEmpty>Aucun statut trouvé.</CommandEmpty>
                                                        <CommandGroup>
                                                            {Object.entries(statusLabels).map(([status, label]) => (
                                                                <CommandItem
                                                                    key={status}
                                                                    value={label}
                                                                    onSelect={() => handleStatusToggle(status as AssetStatus)}
                                                                    className="flex items-center space-x-2"
                                                                >
                                                                    <Checkbox
                                                                        checked={statusFilters.includes(status as AssetStatus)}
                                                                        onChange={() => { }}
                                                                    />
                                                                    <span>{label}</span>
                                                                    {statusFilters.includes(status as AssetStatus) && (
                                                                        <Check className="ml-auto h-4 w-4" />
                                                                    )}
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                            <Select
                                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                                onValueChange={(value) => {
                                                    const [sortBy, sortOrder] = value.split('-') as [string, 'asc' | 'desc']
                                                    setFilters(prev => ({ ...prev, sortBy, sortOrder }))
                                                }}
                                            >
                                                <SelectTrigger>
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
                                                <TableHead>Nom</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Statut</TableHead>
                                                <TableHead>Catégories</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {assets.map((asset) => (
                                                <TableRow key={asset._id}>
                                                    <TableCell className="font-medium">{asset.name}</TableCell>
                                                    <TableCell className="max-w-xs truncate">{asset.description}</TableCell>
                                                    <TableCell>
                                                        <Badge className={statusColors[asset.status]}>
                                                            {statusLabels[asset.status]}
                                                        </Badge>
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
                                                                title="Voir les notes"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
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
