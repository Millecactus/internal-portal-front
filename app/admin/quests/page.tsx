'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, X, Check } from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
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
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Image from 'next/image'

interface User {
    _id: string
    firstname: string
    lastname: string
    email: string
    avatar?: string
}

interface Badge {
    _id: string
    name: string
    description: string
    imageUrl: string
}

interface Quest {
    _id: string
    name: string
    description: string
    startDate?: string
    endDate?: string
    xpReward: number
    badgeReward?: string
    status: 'draft' | 'open' | 'closed'
    lootboxHour?: number
}

export default function AdminQuestsPage() {
    const [quests, setQuests] = React.useState<Quest[]>([])
    const [badges, setBadges] = React.useState<Badge[]>([])
    const [users, setUsers] = React.useState<User[]>([])
    const [isOpen, setIsOpen] = React.useState(false)
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
    const [isCompleteOpen, setIsCompleteOpen] = React.useState(false)
    const [selectedQuest, setSelectedQuest] = React.useState<Quest | null>(null)
    const [selectedUsers, setSelectedUsers] = React.useState<User[]>([])
    const [newQuest, setNewQuest] = React.useState({
        name: '',
        description: '',
        status: 'open' as 'draft' | 'open' | 'closed',
        xpReward: 1,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        badgeReward: undefined as string | undefined
    })
    const [selectedBadge, setSelectedBadge] = React.useState<Badge | null>(null)
    const [openBadgeSearch, setOpenBadgeSearch] = React.useState(false)
    const [editBadgeSearch, setEditBadgeSearch] = React.useState(false)
    const [openUserSearch, setOpenUserSearch] = React.useState(false)

    React.useEffect(() => {
        const fetchQuests = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/quests')
                const data = await response.json()
                setQuests(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des quêtes:', error)
            }
        }

        const fetchBadges = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/badges')
                const data = await response.json()
                setBadges(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des badges:', error)
            }
        }

        const fetchUsers = async () => {
            try {
                const response = await fetchAPI('/levelling-admin/autocomplete-users')
                const data = await response.json()
                setUsers(data)
            } catch (error) {
                console.error('Erreur lors de la récupération des utilisateurs:', error)
            }
        }

        fetchQuests()
        fetchBadges()
        fetchUsers()
    }, [])

    React.useEffect(() => {
        if (selectedQuest?.badgeReward) {
            const badge = badges.find(b => b._id === selectedQuest.badgeReward)
            if (badge) {
                setSelectedBadge(badge)
            }
        } else {
            setSelectedBadge(null)
        }
    }, [selectedQuest, badges])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetchAPI('/levelling-admin/quests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newQuest),
            })
            if (response.ok) {
                const data = await response.json()
                setQuests([data, ...quests])
                setIsOpen(false)
                setNewQuest({
                    name: '',
                    description: '',
                    status: 'open',
                    xpReward: 1,
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0],
                    badgeReward: undefined
                })
            }
        } catch (error) {
            console.error('Erreur lors de la création de la quête:', error)
        }
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedQuest) return

        try {
            const response = await fetchAPI(`/levelling-admin/quests/${selectedQuest._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(selectedQuest),
            })
            if (response.ok) {
                const data = await response.json()
                setQuests(quests.map(quest => quest._id === data._id ? data : quest))
                setIsEditOpen(false)
                setSelectedQuest(null)
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la quête:', error)
        }
    }

    const handleDelete = async () => {
        if (!selectedQuest) return

        try {
            const response = await fetchAPI(`/levelling-admin/quests/${selectedQuest._id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                setQuests(quests.filter(quest => quest._id !== selectedQuest._id))
                setIsDeleteOpen(false)
                setSelectedQuest(null)
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de la quête:', error)
        }
    }

    const handleCompleteQuest = async () => {
        if (!selectedQuest) return

        try {
            const response = await fetchAPI('/levelling-admin/complete-quest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    questId: selectedQuest._id,
                    userIds: selectedUsers.map(user => user._id)
                }),
            })
            if (response.ok) {
                setIsCompleteOpen(false)
                setSelectedUsers([])
                setSelectedQuest(null)
            }
        } catch (error) {
            console.error('Erreur lors de la complétion de la quête:', error)
        }
    }

    return (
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
                                <BreadcrumbLink href="/admin/quests">Gestion des quêtes</BreadcrumbLink>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 bg-gray-50">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Gestion des quêtes</CardTitle>
                            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Nouvelle quête
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Créer une nouvelle quête</DialogTitle>
                                        <DialogDescription>
                                            Remplissez les informations pour créer une nouvelle quête.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nom</Label>
                                            <Input
                                                id="name"
                                                value={newQuest.name}
                                                onChange={(e) => setNewQuest({ ...newQuest, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="description">Description</Label>
                                            <Textarea
                                                id="description"
                                                value={newQuest.description}
                                                onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="xpReward">XP</Label>
                                            <Input
                                                id="xpReward"
                                                type="number"
                                                min={1}
                                                value={newQuest.xpReward}
                                                onChange={(e) => setNewQuest({ ...newQuest, xpReward: Math.max(1, parseInt(e.target.value) || 1) })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Badge</Label>
                                            {selectedBadge ? (
                                                <div className="flex items-center gap-2 p-2 border rounded-md">
                                                    <Image
                                                        src={selectedBadge.imageUrl || "/badge.png"}
                                                        alt={selectedBadge.name}
                                                        width={24}
                                                        height={24}
                                                        className="rounded-full object-cover"
                                                        unoptimized={!!selectedBadge.imageUrl}
                                                    />
                                                    <span className="flex-1">{selectedBadge.name}</span>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            setSelectedBadge(null)
                                                            setNewQuest({ ...newQuest, badgeReward: undefined })
                                                        }}
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Popover open={openBadgeSearch} onOpenChange={setOpenBadgeSearch}>
                                                    <PopoverTrigger asChild>
                                                        <Button variant="outline" className="w-full justify-start">
                                                            <Plus className="mr-2 h-4 w-4" />
                                                            Ajouter un badge
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-[400px] p-0">
                                                        <Command>
                                                            <CommandInput placeholder="Rechercher un badge..." />
                                                            <CommandEmpty>Aucun badge trouvé.</CommandEmpty>
                                                            <CommandGroup>
                                                                {badges.map((badge) => (
                                                                    <CommandItem
                                                                        key={badge._id}
                                                                        onSelect={() => {
                                                                            setSelectedBadge(badge)
                                                                            setNewQuest({ ...newQuest, badgeReward: badge._id })
                                                                            setOpenBadgeSearch(false)
                                                                        }}
                                                                    >
                                                                        <div className="flex items-center gap-2">
                                                                            <Image
                                                                                src={badge.imageUrl || "/badge.png"}
                                                                                alt={badge.name}
                                                                                width={24}
                                                                                height={24}
                                                                                className="rounded-full object-cover"
                                                                                unoptimized={!!badge.imageUrl}
                                                                            />
                                                                            <span>{badge.name}</span>
                                                                        </div>
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </Command>
                                                    </PopoverContent>
                                                </Popover>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="status">Statut</Label>
                                            <Select
                                                value={newQuest.status}
                                                onValueChange={(value) => setNewQuest({ ...newQuest, status: value as Quest['status'] })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionner un statut" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="draft">Brouillon</SelectItem>
                                                    <SelectItem value="open">Ouverte</SelectItem>
                                                    <SelectItem value="closed">Fermée</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="startDate">Date de début</Label>
                                            <Input
                                                id="startDate"
                                                type="date"
                                                value={newQuest.startDate}
                                                onChange={(e) => setNewQuest({ ...newQuest, startDate: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="endDate">Date de fin</Label>
                                            <Input
                                                id="endDate"
                                                type="date"
                                                value={newQuest.endDate}
                                                onChange={(e) => setNewQuest({ ...newQuest, endDate: e.target.value })}
                                            />
                                        </div>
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
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nom</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>XP</TableHead>
                                        <TableHead>Statut</TableHead>
                                        <TableHead>Date de début</TableHead>
                                        <TableHead>Date de fin</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {quests.map((quest) => (
                                        <TableRow key={quest._id}>
                                            <TableCell className="font-medium">{quest.name}</TableCell>
                                            <TableCell>{quest.description}</TableCell>
                                            <TableCell>{quest.xpReward}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${quest.status === "open" ? "bg-green-100 text-green-800" :
                                                    quest.status === "closed" ? "bg-red-100 text-red-800" :
                                                        "bg-yellow-100 text-yellow-800"
                                                    }`}>
                                                    {quest.status === "open" ? "Ouverte" :
                                                        quest.status === "closed" ? "Fermée" : "Brouillon"}
                                                </span>
                                            </TableCell>
                                            <TableCell>{quest.startDate ? new Date(quest.startDate).toLocaleDateString() : '-'}</TableCell>
                                            <TableCell>{quest.endDate ? new Date(quest.endDate).toLocaleDateString() : '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Dialog open={isEditOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                        if (open) {
                                                            setSelectedQuest(quest)
                                                        } else {
                                                            setSelectedQuest(null)
                                                        }
                                                        setIsEditOpen(open)
                                                    }}>
                                                        <DialogTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>Modifier la quête</DialogTitle>
                                                                <DialogDescription>
                                                                    Modifiez les informations de la quête.
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <form onSubmit={handleEdit} className="space-y-4">
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-name">Nom</Label>
                                                                    <Input
                                                                        id="edit-name"
                                                                        value={selectedQuest?.name || ''}
                                                                        onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, name: e.target.value } : null)}
                                                                        required
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-description">Description</Label>
                                                                    <Textarea
                                                                        id="edit-description"
                                                                        value={selectedQuest?.description || ''}
                                                                        onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, description: e.target.value } : null)}
                                                                        required
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-xpReward">XP</Label>
                                                                    <Input
                                                                        id="edit-xpReward"
                                                                        type="number"
                                                                        min={1}
                                                                        value={selectedQuest?.xpReward || 1}
                                                                        onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, xpReward: Math.max(1, parseInt(e.target.value) || 1) } : null)}
                                                                        required
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label>Badge</Label>
                                                                    {selectedBadge ? (
                                                                        <div className="flex items-center gap-2 p-2 border rounded-md">
                                                                            <Image
                                                                                src={selectedBadge.imageUrl || "/badge.png"}
                                                                                alt={selectedBadge.name}
                                                                                width={24}
                                                                                height={24}
                                                                                className="rounded-full object-cover"
                                                                                unoptimized={!!selectedBadge.imageUrl}
                                                                            />
                                                                            <span className="flex-1">{selectedBadge.name}</span>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                onClick={() => {
                                                                                    setSelectedBadge(null)
                                                                                    setSelectedQuest(selectedQuest ? { ...selectedQuest, badgeReward: undefined } : null)
                                                                                }}
                                                                            >
                                                                                <X className="h-4 w-4" />
                                                                            </Button>
                                                                        </div>
                                                                    ) : (
                                                                        <Popover open={editBadgeSearch} onOpenChange={setEditBadgeSearch}>
                                                                            <PopoverTrigger asChild>
                                                                                <Button variant="outline" className="w-full justify-start">
                                                                                    <Plus className="mr-2 h-4 w-4" />
                                                                                    Ajouter un badge
                                                                                </Button>
                                                                            </PopoverTrigger>
                                                                            <PopoverContent className="w-[400px] p-0">
                                                                                <Command>
                                                                                    <CommandInput placeholder="Rechercher un badge..." />
                                                                                    <CommandEmpty>Aucun badge trouvé.</CommandEmpty>
                                                                                    <CommandGroup>
                                                                                        {badges.map((badge) => (
                                                                                            <CommandItem
                                                                                                key={badge._id}
                                                                                                onSelect={() => {
                                                                                                    setSelectedBadge(badge)
                                                                                                    setSelectedQuest(selectedQuest ? { ...selectedQuest, badgeReward: badge._id } : null)
                                                                                                    setEditBadgeSearch(false)
                                                                                                }}
                                                                                            >
                                                                                                <div className="flex items-center gap-2">
                                                                                                    <Image
                                                                                                        src={badge.imageUrl || "/badge.png"}
                                                                                                        alt={badge.name}
                                                                                                        width={24}
                                                                                                        height={24}
                                                                                                        className="rounded-full object-cover"
                                                                                                        unoptimized={!!badge.imageUrl}
                                                                                                    />
                                                                                                    <span>{badge.name}</span>
                                                                                                </div>
                                                                                            </CommandItem>
                                                                                        ))}
                                                                                    </CommandGroup>
                                                                                </Command>
                                                                            </PopoverContent>
                                                                        </Popover>
                                                                    )}
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-status">Statut</Label>
                                                                    <Select
                                                                        value={selectedQuest?.status || 'open'}
                                                                        onValueChange={(value) => setSelectedQuest(selectedQuest ? { ...selectedQuest, status: value as Quest['status'] } : null)}
                                                                    >
                                                                        <SelectTrigger>
                                                                            <SelectValue placeholder="Sélectionner un statut" />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="draft">Brouillon</SelectItem>
                                                                            <SelectItem value="open">Ouverte</SelectItem>
                                                                            <SelectItem value="closed">Fermée</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-startDate">Date de début</Label>
                                                                    <Input
                                                                        id="edit-startDate"
                                                                        type="date"
                                                                        value={selectedQuest?.startDate ? new Date(selectedQuest.startDate).toISOString().split('T')[0] : ''}
                                                                        onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, startDate: e.target.value } : null)}
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="edit-endDate">Date de fin</Label>
                                                                    <Input
                                                                        id="edit-endDate"
                                                                        type="date"
                                                                        value={selectedQuest?.endDate ? new Date(selectedQuest.endDate).toISOString().split('T')[0] : ''}
                                                                        onChange={(e) => setSelectedQuest(selectedQuest ? { ...selectedQuest, endDate: e.target.value } : null)}
                                                                    />
                                                                </div>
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
                                                    <Dialog open={isDeleteOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                        if (open) {
                                                            setSelectedQuest(quest)
                                                        } else {
                                                            setSelectedQuest(null)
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
                                                                <DialogTitle>Supprimer la quête</DialogTitle>
                                                                <DialogDescription>
                                                                    Êtes-vous sûr de vouloir supprimer cette quête ? Cette action est irréversible.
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
                                                    <Dialog open={isCompleteOpen && selectedQuest?._id === quest._id} onOpenChange={(open) => {
                                                        if (open) {
                                                            setSelectedQuest(quest)
                                                        } else {
                                                            setSelectedQuest(null)
                                                            setSelectedUsers([])
                                                        }
                                                        setIsCompleteOpen(open)
                                                    }}>
                                                        <DialogTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <Check className="h-4 w-4" />
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>Compléter la quête</DialogTitle>
                                                                <DialogDescription>
                                                                    Sélectionnez les utilisateurs qui ont complété cette quête.
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <div className="space-y-4">
                                                                <div className="space-y-2">
                                                                    <Label>Utilisateurs</Label>
                                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                                        {selectedUsers.map((user) => (
                                                                            <div key={user._id} className="flex items-center gap-1 px-2 py-1 bg-secondary rounded-md">
                                                                                <Avatar className="h-4 w-4">
                                                                                    <AvatarImage src={user.avatar} />
                                                                                    <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                </Avatar>
                                                                                <span className="text-sm">{user.firstname + " " + user.lastname || user.email || 'Utilisateur'}</span>
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="icon"
                                                                                    className="h-4 w-4 ml-1"
                                                                                    onClick={() => setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))}
                                                                                >
                                                                                    <X className="h-3 w-3" />
                                                                                </Button>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                    <Popover open={openUserSearch} onOpenChange={setOpenUserSearch}>
                                                                        <PopoverTrigger asChild>
                                                                            <Button variant="outline" className="w-full justify-start">
                                                                                <Plus className="mr-2 h-4 w-4" />
                                                                                Ajouter un utilisateur
                                                                            </Button>
                                                                        </PopoverTrigger>
                                                                        <PopoverContent className="w-[400px] p-0">
                                                                            <Command>
                                                                                <CommandInput placeholder="Rechercher un utilisateur..." />
                                                                                <CommandEmpty>Aucun utilisateur trouvé.</CommandEmpty>
                                                                                <CommandGroup>
                                                                                    {users
                                                                                        .filter(user => !selectedUsers.some(selected => selected._id === user._id))
                                                                                        .map((user) => (
                                                                                            <CommandItem
                                                                                                key={user._id}
                                                                                                onSelect={() => {
                                                                                                    setSelectedUsers([...selectedUsers, user])
                                                                                                    setOpenUserSearch(false)
                                                                                                }}
                                                                                            >
                                                                                                <div className="flex items-center gap-2">
                                                                                                    <Avatar className="h-6 w-6">
                                                                                                        <AvatarImage src={user.avatar} />
                                                                                                        <AvatarFallback>{(user.firstname + " " + user.lastname || user.email || '?').charAt(0)}</AvatarFallback>
                                                                                                    </Avatar>
                                                                                                    <div className="flex flex-col">
                                                                                                        <span>{user.firstname + " " + user.lastname || 'Utilisateur'}</span>
                                                                                                        <span className="text-xs text-muted-foreground">{user.email || ''}</span>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </CommandItem>
                                                                                        ))}
                                                                                </CommandGroup>
                                                                            </Command>
                                                                        </PopoverContent>
                                                                    </Popover>
                                                                </div>
                                                            </div>
                                                            <DialogFooter>
                                                                <Button type="button" variant="outline" onClick={() => setIsCompleteOpen(false)}>
                                                                    Annuler
                                                                </Button>
                                                                <Button type="button" onClick={handleCompleteQuest} disabled={selectedUsers.length === 0}>
                                                                    Valider la quête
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
                        </CardContent>
                    </Card>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
} 