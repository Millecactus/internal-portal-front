'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AssetAPI } from "@/lib/asset-api"
import { AssetNote } from "@/types/asset"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"

interface AssetNotesProps {
    assetId: string
    assetName: string
}

export function AssetNotes({ assetId, assetName }: AssetNotesProps) {
    const [notes, setNotes] = React.useState<AssetNote[]>([])
    const [newNote, setNewNote] = React.useState('')
    const [isLoading, setIsLoading] = React.useState(false)
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [pagination, setPagination] = React.useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
        hasNextPage: false,
        hasPreviousPage: false
    })

    React.useEffect(() => {
        fetchNotes()
    }, [assetId, pagination.currentPage])

    const fetchNotes = async () => {
        setIsLoading(true)
        try {
            const data = await AssetAPI.getAssetNotes(assetId, pagination.currentPage, pagination.itemsPerPage)
            setNotes(data.data)
            setPagination(data.pagination)
        } catch (error) {
            console.error('Erreur lors de la récupération des notes:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmitNote = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newNote.trim()) return

        setIsSubmitting(true)
        try {
            const newNoteData = await AssetAPI.addAssetNote(assetId, newNote.trim())
            setNotes([newNoteData, ...notes])
            setNewNote('')
        } catch (error) {
            console.error('Erreur lors de l\'ajout de la note:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, currentPage: newPage }))
    }

    const isIncident = (content: string) => content.startsWith('INCIDENT:')

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Notes pour {assetName}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmitNote} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-note">Ajouter une note</Label>
                            <Textarea
                                id="new-note"
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                                placeholder="Écrivez votre note..."
                                rows={3}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={!newNote.trim() || isSubmitting}>
                                {isSubmitting ? 'Ajout...' : 'Ajouter la note'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-4">
                        <p className="text-muted-foreground">Chargement des notes...</p>
                    </div>
                ) : notes.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground">Aucune note pour ce matériel</p>
                    </div>
                ) : (
                    notes.map((note) => (
                        <Card key={note._id} className={isIncident(note.content) ? "border-red-500/20 bg-red-500/10 dark:border-red-400/20 dark:bg-red-400/10" : ""}>
                            <CardContent className="pt-4">
                                <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback className="text-xs">
                                            {note.createdBy.firstname.charAt(0)}{note.createdBy.lastname.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">
                                                {note.createdBy.firstname} {note.createdBy.lastname}
                                            </span>
                                            {isIncident(note.content) && (
                                                <Badge variant="destructive" className="text-xs">
                                                    Incident
                                                </Badge>
                                            )}
                                            <span className="text-sm text-muted-foreground">
                                                {formatDistanceToNow(new Date(note.createdAt), {
                                                    addSuffix: true,
                                                    locale: fr
                                                })}
                                            </span>
                                        </div>
                                        <p className="text-sm whitespace-pre-wrap text-foreground">
                                            {note.content}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                        disabled={!pagination.hasPreviousPage}
                    >
                        Précédent
                    </Button>
                    <span className="flex items-center px-3 text-sm text-muted-foreground">
                        Page {pagination.currentPage} sur {pagination.totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                        disabled={!pagination.hasNextPage}
                    >
                        Suivant
                    </Button>
                </div>
            )}
        </div>
    )
}
