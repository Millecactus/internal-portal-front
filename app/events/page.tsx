'use client'

import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { fetchAPI } from "@/lib/api-request-utils"
import { useState, useEffect } from 'react'
import { EventImage } from "@/components/ui/event-image"
import { MapPin, Users, Clock, Tag } from 'lucide-react'
import Link from 'next/link'
import { AuthGuard } from "@/components/auth-guard"

interface Event {
    _id: string
    name: string
    description: string
    type: 'InPerson' | 'Online'
    location?: string
    date: string
    link?: string
    maxParticipants?: number
    registeredUsers: string[]
    imageFileId?: string
    imageUrl?: string // Fallback pour l'ancien modèle
}

const EVENT_TYPE_TRANSLATIONS = {
    'InPerson': 'Présentiel',
    'Online': 'En ligne'
} as const

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchEvents() {
            try {
                const response = await fetchAPI('/events')
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des événements')
                }
                const data = await response.json()
                setEvents(data)
            } catch (error) {
                console.error('Erreur:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    if (loading) {
        return (
            <div className="h-screen flex overflow-hidden">
                <SidebarProvider defaultOpen={false}>
                    <AppSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AppHeader currentPage="Événements" />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <div className="p-4 text-foreground">Chargement...</div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </div>
        )
    }

    return (
        <AuthGuard>
            <div className="h-screen flex overflow-hidden">
                <SidebarProvider defaultOpen={false}>
                    <AppSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AppHeader currentPage="Événements" />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <div className="p-6 bg-background">
                                <div className="mb-6">
                                    <h1 className="text-3xl font-bold mb-2">Tous les événements</h1>
                                    <p className="text-muted-foreground">
                                        Découvrez et participez aux événements de notre communauté
                                    </p>
                                </div>

                                {events.length === 0 ? (
                                    <div className="text-center py-12">
                                        <p className="text-muted-foreground text-lg">Aucun événement disponible</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {events.map((event) => {
                                            const eventDate = new Date(event.date)
                                            const isPast = eventDate < new Date()

                                            return (
                                                <Link
                                                    href={`/events/${event._id}`}
                                                    key={event._id}
                                                    className="block group"
                                                >
                                                    <div className="bg-card rounded-lg shadow border border-border overflow-hidden hover:shadow-lg transition-all duration-200 group-hover:scale-[1.02]">
                                                        <div className="relative w-full h-48 overflow-hidden">
                                                            <EventImage
                                                                imageFileId={event.imageFileId}
                                                                imageUrl={event.imageUrl}
                                                                eventName={event.name}
                                                                fill
                                                                className="object-cover group-hover:scale-105 transition-transform duration-200"
                                                            />
                                                            {isPast && (
                                                                <div className="absolute top-2 right-2 bg-muted/90 text-muted-foreground px-2 py-1 rounded text-xs font-medium">
                                                                    Terminé
                                                                </div>
                                                            )}
                                                            <div className="absolute top-2 left-2 bg-primary/90 text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                                                                {EVENT_TYPE_TRANSLATIONS[event.type]}
                                                            </div>
                                                        </div>

                                                        <div className="p-4 space-y-3">
                                                            <h3 className="text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                                                                {event.name}
                                                            </h3>

                                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                                {event.description}
                                                            </p>

                                                            <div className="space-y-2 text-sm">
                                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                                    <Clock className="h-4 w-4" />
                                                                    <span>
                                                                        {eventDate.toLocaleDateString('fr-FR', {
                                                                            day: 'numeric',
                                                                            month: 'long',
                                                                            year: 'numeric',
                                                                            hour: '2-digit',
                                                                            minute: '2-digit'
                                                                        })}
                                                                    </span>
                                                                </div>

                                                                {event.location && (
                                                                    <div className="flex items-center gap-2 text-muted-foreground">
                                                                        <MapPin className="h-4 w-4" />
                                                                        <span className="truncate">{event.location}</span>
                                                                    </div>
                                                                )}

                                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                                    <Users className="h-4 w-4" />
                                                                    <span>
                                                                        {event.registeredUsers.length}
                                                                        {event.maxParticipants && ` / ${event.maxParticipants}`}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Link>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </div>
        </AuthGuard>
    )
}
