'use client'

import React from 'react'
import { useState, useEffect } from 'react'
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
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Pencil, Mail, Clock, X, CheckCircle, Trash2 } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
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
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { fetchAPI } from "@/lib/api-request-utils"
import confetti from 'canvas-confetti'

enum CooptationStatus {
    Sent = 'Sent',
    Processing = 'Processing',
    KO = 'KO',
    Hired = 'Hired'
}

interface Cooptation {
    _id: string
    firstname: string
    lastname: string
    email: string
    phone: string
    linkedinUrl: string
    status: CooptationStatus
    note: string
}

const statusLabels = {
    [CooptationStatus.Sent]: {
        label: "Envoyé",
        icon: Mail,
        color: "text-blue-500"
    },
    [CooptationStatus.Processing]: {
        label: "Process en cours",
        icon: Clock,
        color: "text-yellow-500"
    },
    [CooptationStatus.KO]: {
        label: "Ko",
        icon: X,
        color: "text-red-500"
    },
    [CooptationStatus.Hired]: {
        label: "Validé",
        icon: CheckCircle,
        color: "text-green-500"
    }
}

export default function CooptationPage() {
    const [cooptations, setCooptations] = useState<Cooptation[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false)
    const [cooptationToDelete, setCooptationToDelete] = useState<Cooptation | null>(null)
    const [editingCooptation, setEditingCooptation] = useState<Cooptation | null>(null)
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        linkedinUrl: '',
        status: CooptationStatus.Sent,
        note: ''
    })

    useEffect(() => {
        fetchCooptations()
    }, [])

    const fetchCooptations = async () => {
        try {
            const response = await fetchAPI('/cooptation/')
            const data = await response.json()
            setCooptations(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Error fetching cooptations:', error)
            setCooptations([])
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const url = editingCooptation
                ? `/cooptation/${editingCooptation._id}`
                : `/cooptation/`

            const method = editingCooptation ? 'PUT' : 'POST'

            const dataToSend = editingCooptation
                ? { ...formData, status: editingCooptation.status }
                : { ...formData, status: CooptationStatus.Sent }

            const response = await fetchAPI(url, {
                method,
                body: JSON.stringify(dataToSend),
            })

            if (response.ok) {
                if (!editingCooptation) {
                    // Animation de confettis
                    confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 }
                    })

                    // Afficher la popin de succès
                    setIsSuccessDialogOpen(true)
                }

                fetchCooptations()
                setIsDialogOpen(false)
                resetForm()
            }
        } catch (error) {
            console.error('Error saving cooptation:', error)
        }
    }

    const resetForm = () => {
        setFormData({
            firstname: '',
            lastname: '',
            email: '',
            phone: '',
            linkedinUrl: '',
            status: CooptationStatus.Sent,
            note: ''
        })
        setEditingCooptation(null)
    }

    const handleEdit = (cooptation: Cooptation) => {
        setEditingCooptation(cooptation)
        setFormData({
            firstname: cooptation.firstname,
            lastname: cooptation.lastname,
            email: cooptation.email,
            phone: cooptation.phone,
            linkedinUrl: cooptation.linkedinUrl,
            status: cooptation.status,
            note: cooptation.note
        })
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: string) => {
        try {
            const response = await fetchAPI(`/cooptation/${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                fetchCooptations()
                setIsDeleteDialogOpen(false)
                setCooptationToDelete(null)
            }
        } catch (error) {
            console.error('Error deleting cooptation:', error)
        }
    }

    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "50px",
                } as React.CSSProperties
            }
        >
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem className="hidden md:block">
                                <BreadcrumbLink href="#">Cooptation</BreadcrumbLink>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 bg-gray-50">
                    <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h1 className="text-2xl font-bold">Cooptations</h1>
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={() => resetForm()}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Ajouter une cooptation
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>
                                            {editingCooptation ? 'Modifier une cooptation' : 'Ajouter une cooptation'}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="firstname">Prénom</Label>
                                                <Input
                                                    id="firstname"
                                                    value={formData.firstname}
                                                    onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="lastname">Nom</Label>
                                                <Input
                                                    id="lastname"
                                                    value={formData.lastname}
                                                    onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Téléphone</Label>
                                            <Input
                                                id="phone"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="linkedinUrl">URL LinkedIn</Label>
                                            <Input
                                                id="linkedinUrl"
                                                value={formData.linkedinUrl}
                                                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="note">Note</Label>
                                            <Textarea
                                                id="note"
                                                value={formData.note}
                                                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                                className="min-h-[100px]"
                                            />
                                        </div>
                                        <div className="flex justify-end space-x-2">
                                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button type="submit">
                                                {editingCooptation ? 'Modifier' : 'Ajouter'}
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Statut</TableHead>
                                        <TableHead>Nom</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Téléphone</TableHead>
                                        <TableHead>LinkedIn</TableHead>
                                        <TableHead>Note</TableHead>
                                        <TableHead className="w-[100px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {cooptations.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-4 text-gray-500">
                                                Aucune cooptation pour le moment. À toi de te lancer !
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        cooptations.map((cooptation) => (
                                            <TableRow key={cooptation._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {React.createElement(statusLabels[cooptation.status].icon, {
                                                            className: statusLabels[cooptation.status].color,
                                                            size: 16
                                                        })}
                                                        <span>{statusLabels[cooptation.status].label}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{cooptation.firstname} {cooptation.lastname}</TableCell>
                                                <TableCell>{cooptation.email}</TableCell>
                                                <TableCell>{cooptation.phone}</TableCell>
                                                <TableCell>
                                                    <a href={cooptation.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                                        LinkedIn
                                                    </a>
                                                </TableCell>
                                                <TableCell>{cooptation.note}</TableCell>
                                                <TableCell>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleEdit(cooptation)}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => {
                                                                setCooptationToDelete(cooptation)
                                                                setIsDeleteDialogOpen(true)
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
                    </div>
                </div>
            </SidebarInset>
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <p>Êtes-vous sûr de vouloir supprimer la cooptation de {cooptationToDelete?.firstname} {cooptationToDelete?.lastname} ?</p>
                        <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => {
                                setIsDeleteDialogOpen(false)
                                setCooptationToDelete(null)
                            }}>
                                Annuler
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => cooptationToDelete && handleDelete(cooptationToDelete._id)}
                            >
                                Supprimer
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
            <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-center">Merci pour ta cooptation ! 🎉</DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-center">
                        <Button onClick={() => setIsSuccessDialogOpen(false)}>
                            Fermer
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </SidebarProvider>
    )
} 