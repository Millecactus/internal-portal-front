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
import { Plus, Pencil, Trash2, Clock, CheckCircle, X, AlertCircle } from "lucide-react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

enum LeaveType {
    PAID = 'PAID',
    RTT = 'RTT',
    EXCEPTIONAL = 'EXCEPTIONAL',
    UNPAID = 'UNPAID',
    SICK = 'SICK'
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
    startDate: string
    startPeriod: DayPeriod
    endDate: string
    endPeriod: DayPeriod
    type: LeaveType
    status: LeaveStatus
    comment?: string
    approvedAt?: string
    rejectionReason?: string
}

const typeLabels = {
    [LeaveType.PAID]: "Congés payés",
    [LeaveType.RTT]: "RTT",
    [LeaveType.EXCEPTIONAL]: "Congés exceptionnels",
    [LeaveType.UNPAID]: "Congés sans solde",
    [LeaveType.SICK]: "Maladie"
}

const statusLabels = {
    [LeaveStatus.PENDING]: {
        label: "En attente",
        icon: Clock,
        color: "text-yellow-500"
    },
    [LeaveStatus.APPROVED]: {
        label: "Approuvé",
        icon: CheckCircle,
        color: "text-green-500"
    },
    [LeaveStatus.REJECTED]: {
        label: "Rejeté",
        icon: X,
        color: "text-red-500"
    },
    [LeaveStatus.CANCELLED]: {
        label: "Annulé",
        icon: AlertCircle,
        color: "text-gray-500"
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

export default function LeavesPage() {
    const [leaves, setLeaves] = useState<Leave[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [leaveToDelete, setLeaveToDelete] = useState<Leave | null>(null)
    const [editingLeave, setEditingLeave] = useState<Leave | null>(null)
    const [formData, setFormData] = useState({
        startDate: new Date().toISOString().split('T')[0],
        startPeriod: DayPeriod.MORNING,
        endDate: new Date().toISOString().split('T')[0],
        endPeriod: DayPeriod.AFTERNOON,
        type: LeaveType.PAID,
        comment: '',
        status: LeaveStatus.PENDING
    })

    useEffect(() => {
        fetchLeaves()
    }, [])

    const fetchLeaves = async () => {
        try {
            const response = await fetchAPI('/leaves/')
            const data = await response.json()
            setLeaves(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Error fetching leaves:', error)
            setLeaves([])
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const url = editingLeave
                ? `/leaves/${editingLeave._id}`
                : '/leaves/'

            const method = editingLeave ? 'PUT' : 'POST'

            const dataToSend = {
                ...formData,
                startDate: periodToTime(formData.startDate, formData.startPeriod),
                endDate: periodToTime(formData.endDate, formData.endPeriod)
            }

            const response = await fetchAPI(url, {
                method,
                body: JSON.stringify(dataToSend),
            })

            if (response.ok) {
                fetchLeaves()
                setIsDialogOpen(false)
                resetForm()
            }
        } catch (error) {
            console.error('Error saving leave:', error)
        }
    }

    const resetForm = () => {
        setFormData({
            startDate: new Date().toISOString().split('T')[0],
            startPeriod: DayPeriod.MORNING,
            endDate: new Date().toISOString().split('T')[0],
            endPeriod: DayPeriod.AFTERNOON,
            type: LeaveType.PAID,
            comment: '',
            status: LeaveStatus.PENDING
        })
        setEditingLeave(null)
    }

    const handleEdit = (leave: Leave) => {
        setEditingLeave(leave)
        setFormData({
            startDate: leave.startDate.split('T')[0],
            startPeriod: timeToPeriod(leave.startDate),
            endDate: leave.endDate.split('T')[0],
            endPeriod: timeToPeriod(leave.endDate),
            type: leave.type,
            comment: leave.comment || '',
            status: leave.status
        })
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: string) => {
        try {
            const response = await fetchAPI(`/leaves/${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                fetchLeaves()
                setIsDeleteDialogOpen(false)
                setLeaveToDelete(null)
            }
        } catch (error) {
            console.error('Error deleting leave:', error)
        }
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const period = timeToPeriod(dateString)
        return `${date.toLocaleDateString('fr-FR')} ${period === DayPeriod.MORNING ? 'Matin' : 'Soir'}`
    }

    const groupLeavesByYear = (leaves: Leave[]) => {
        const grouped = leaves.reduce((acc, leave) => {
            const year = new Date(leave.startDate).getFullYear()
            if (!acc[year]) {
                acc[year] = []
            }
            acc[year].push(leave)
            return acc
        }, {} as Record<number, Leave[]>)

        // Trier les années par ordre décroissant
        return Object.entries(grouped)
            .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
            .map(([year, leaves]) => ({
                year: Number(year),
                leaves: leaves.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
            }))
    }

    const currentYear = new Date().getFullYear()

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
                                <BreadcrumbLink href="#">Absences</BreadcrumbLink>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 bg-gray-50">
                    <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h1 className="text-2xl font-bold">Gestion des absences</h1>
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={() => resetForm()}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Ajouter une absence
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>
                                            {editingLeave ? 'Modifier une absence' : 'Ajouter une absence'}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="startDate">Date de début</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="startDate"
                                                        type="date"
                                                        value={formData.startDate}
                                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                        required
                                                    />
                                                    <Select
                                                        value={formData.startPeriod}
                                                        onValueChange={(value) => setFormData({ ...formData, startPeriod: value as DayPeriod })}
                                                    >
                                                        <SelectTrigger className="w-[120px]">
                                                            <SelectValue placeholder="Période" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                            <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="endDate">Date de fin</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="endDate"
                                                        type="date"
                                                        value={formData.endDate}
                                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                        required
                                                    />
                                                    <Select
                                                        value={formData.endPeriod}
                                                        onValueChange={(value) => setFormData({ ...formData, endPeriod: value as DayPeriod })}
                                                    >
                                                        <SelectTrigger className="w-[120px]">
                                                            <SelectValue placeholder="Période" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={DayPeriod.MORNING}>Matin</SelectItem>
                                                            <SelectItem value={DayPeriod.AFTERNOON}>Soir</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="type">Type d'absence</Label>
                                            <Select
                                                value={formData.type}
                                                onValueChange={(value) => setFormData({ ...formData, type: value as LeaveType })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionner un type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(typeLabels).map(([value, label]) => (
                                                        <SelectItem key={value} value={value}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="comment">Commentaire</Label>
                                            <Textarea
                                                id="comment"
                                                value={formData.comment}
                                                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                                                className="min-h-[100px]"
                                            />
                                        </div>
                                        <div className="flex justify-end space-x-2">
                                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                Annuler
                                            </Button>
                                            <Button type="submit">
                                                {editingLeave ? 'Modifier' : 'Ajouter'}
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <Accordion type="single" collapsible defaultValue={currentYear.toString()}>
                            {groupLeavesByYear(leaves).map(({ year, leaves }) => (
                                <AccordionItem key={year} value={year.toString()}>
                                    <AccordionTrigger className="text-lg font-semibold">
                                        <div className="flex flex-col items-start">
                                            <span>{year}</span>
                                            <span className="text-sm font-normal text-gray-500 data-[state=closed]:block data-[state=open]:hidden">
                                                {leaves.length} {leaves.length === 1 ? 'demande d\'absence' : 'demandes d\'absence'}
                                            </span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="rounded-md border">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Statut</TableHead>
                                                        <TableHead>Date de début</TableHead>
                                                        <TableHead>Date de fin</TableHead>
                                                        <TableHead>Type</TableHead>
                                                        <TableHead>Commentaire</TableHead>
                                                        <TableHead>Date d'approbation</TableHead>
                                                        <TableHead>Raison du rejet</TableHead>
                                                        <TableHead className="w-[100px]">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {leaves.length === 0 ? (
                                                        <TableRow>
                                                            <TableCell colSpan={8} className="text-center py-4 text-gray-500">
                                                                Aucune absence enregistrée pour cette année.
                                                            </TableCell>
                                                        </TableRow>
                                                    ) : (
                                                        leaves.map((leave) => (
                                                            <TableRow key={leave._id}>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        {React.createElement(statusLabels[leave.status].icon, {
                                                                            className: statusLabels[leave.status].color,
                                                                            size: 16
                                                                        })}
                                                                        <span>{statusLabels[leave.status].label}</span>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>{formatDate(leave.startDate)}</TableCell>
                                                                <TableCell>{formatDate(leave.endDate)}</TableCell>
                                                                <TableCell>{typeLabels[leave.type]}</TableCell>
                                                                <TableCell>{leave.comment || '-'}</TableCell>
                                                                <TableCell>{leave.approvedAt ? formatDate(leave.approvedAt) : '-'}</TableCell>
                                                                <TableCell>{leave.rejectionReason || '-'}</TableCell>
                                                                <TableCell>
                                                                    <div className="flex gap-2">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleEdit(leave)}
                                                                        >
                                                                            <Pencil className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => {
                                                                                setLeaveToDelete(leave)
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
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </SidebarInset>
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <p>Êtes-vous sûr de vouloir supprimer cette absence ?</p>
                        <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => {
                                setIsDeleteDialogOpen(false)
                                setLeaveToDelete(null)
                            }}>
                                Annuler
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => leaveToDelete && handleDelete(leaveToDelete._id)}
                            >
                                Supprimer
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </SidebarProvider>
    )
} 