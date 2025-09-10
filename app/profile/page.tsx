'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, User, Phone, MessageSquare, Linkedin, Save, Upload } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { getUser } from '@/lib/utils'
import { FileUpload } from '@/components/ui/file-upload'
import { fetchAPI } from '@/lib/api-request-utils'
import { AppSidebar } from '@/components/app-sidebar'
import { ROLES, PERMISSIONS } from '@/lib/roles-utils'
import MD5 from 'crypto-js/md5'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'

interface UserProfile {
    firstname: string
    lastname: string
    email: string
    backupEmail?: string
    avatar: string
    profilePhoto?: string
    birthDate?: string
    phone?: string
    discordId?: string
    linkedin?: string
    roles?: string[]
    permissions?: string[]
}

// Fonction pour créer un hash MD5 (compatible avec le backend)
function simpleHash(str: string, salt: string): string {
    return MD5(str + salt).toString();
}

// Fonction pour recalculer les hashs des rôles et permissions avec un nouveau prénom
function recalculateHashes(user: any, newFirstname: string, originalUser: any) {
    console.log('=== DÉBUT DU RECALCUL DES HASHES ===');
    console.log('Utilisateur actuel:', user);
    console.log('Utilisateur original (avant modification):', originalUser);
    console.log('Nouveau prénom:', newFirstname);

    // Si on n'a pas de rôles/permissions, on ne peut rien faire
    if (!originalUser?.roles || !originalUser?.permissions) {
        console.log('ERREUR: Pas de rôles/permissions dans l\'utilisateur original');
        return user;
    }

    // Récupérer les rôles et permissions originaux (non hashés) depuis les données existantes
    const originalRoles: string[] = [];
    const originalPermissions: string[] = [];

    // Tester tous les rôles connus avec l'ancien prénom
    const allRoles = Object.values(ROLES);
    const allPermissions = Object.values(PERMISSIONS);

    console.log('Tous les rôles possibles:', allRoles);
    console.log('Toutes les permissions possibles:', allPermissions);

    // Si on a l'ancien prénom, on peut déduire les rôles originaux
    if (originalUser.firstname && originalUser.roles) {
        console.log('Recalcul des hashs - Ancien prénom:', originalUser.firstname);
        console.log('Recalcul des hashs - Rôles actuels:', originalUser.roles);
        for (const role of allRoles) {
            const oldHash = simpleHash(role, originalUser.firstname);
            console.log(`Test du rôle "${role}" avec prénom "${originalUser.firstname}" -> hash: ${oldHash}`);
            if (originalUser.roles.includes(oldHash)) {
                originalRoles.push(role);
                console.log(`✅ Rôle trouvé: ${role} (hash: ${oldHash})`);
            }
        }
    }

    // Si on a l'ancien prénom, on peut déduire les permissions originales
    if (originalUser.firstname && originalUser.permissions) {
        console.log('Recalcul des hashs - Permissions actuelles:', originalUser.permissions);
        for (const permission of allPermissions) {
            const oldHash = simpleHash(permission, originalUser.firstname);
            console.log(`Test de la permission "${permission}" avec prénom "${originalUser.firstname}" -> hash: ${oldHash}`);
            if (originalUser.permissions.includes(oldHash)) {
                originalPermissions.push(permission);
                console.log(`✅ Permission trouvée: ${permission} (hash: ${oldHash})`);
            }
        }
    }

    // Si on n'a trouvé aucun rôle/permission, on garde les anciens
    if (originalRoles.length === 0 && originalPermissions.length === 0) {
        console.log('⚠️ Aucun rôle/permission trouvé, conservation des anciens hashs');
        return {
            ...user,
            roles: originalUser.roles,
            permissions: originalUser.permissions
        };
    }

    // Recalculer les hashs avec le nouveau prénom
    const newRoles = originalRoles.map(role => simpleHash(role, newFirstname));
    const newPermissions = originalPermissions.map(permission => simpleHash(permission, newFirstname));

    console.log('Recalcul des hashs - Rôles originaux trouvés:', originalRoles);
    console.log('Recalcul des hashs - Permissions originales trouvées:', originalPermissions);
    console.log('Recalcul des hashs - Nouveaux hashs des rôles:', newRoles);
    console.log('Recalcul des hashs - Nouveaux hashs des permissions:', newPermissions);
    console.log('=== FIN DU RECALCUL DES HASHES ===');

    return {
        ...user,
        roles: newRoles,
        permissions: newPermissions
    };
}

export default function ProfilePage() {
    const router = useRouter()
    const pathname = usePathname()
    const [user, setUser] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [birthDate, setBirthDate] = useState<Date | undefined>(undefined)
    const [isCalendarOpen, setIsCalendarOpen] = useState(false)

    const loadUserData = () => {
        const currentUser = getUser()
        if (currentUser) {
            setUser(currentUser)
            if (currentUser.birthDate) {
                setBirthDate(new Date(currentUser.birthDate))
            }
        }
    }

    useEffect(() => {
        // Charger les données au montage
        loadUserData()

        // Écouter les mises à jour du profil utilisateur
        const handleUserProfileUpdate = (event: CustomEvent) => {
            const updatedUser = event.detail
            setUser(updatedUser)
            if (updatedUser.birthDate) {
                setBirthDate(new Date(updatedUser.birthDate))
            }
        }

        window.addEventListener('userProfileUpdated', handleUserProfileUpdate as EventListener)

        return () => {
            window.removeEventListener('userProfileUpdated', handleUserProfileUpdate as EventListener)
        }
    }, [])

    // Recharger les données à chaque fois que l'utilisateur navigue vers cette page
    useEffect(() => {
        if (pathname === '/profile') {
            loadUserData()
        }
    }, [pathname])

    const handleInputChange = (field: keyof UserProfile, value: string) => {
        if (user) {
            setUser({ ...user, [field]: value })
        }
    }

    const handleBirthDateChange = (date: Date | undefined) => {
        setBirthDate(date)
        if (user && date) {
            setUser({ ...user, birthDate: date.toISOString().split('T')[0] })
        }
    }

    const handleProfilePhotoChange = (fileId: string | null) => {
        if (user) {
            setUser({ ...user, profilePhoto: fileId || undefined })
        }
    }

    const handleSave = async () => {
        if (!user) return

        setIsSaving(true)
        try {
            const response = await fetchAPI('/user-internal/profile', {
                method: 'PUT',
                body: JSON.stringify({
                    firstname: user.firstname,
                    lastname: user.lastname,
                    backupEmail: user.backupEmail || '',
                    profilePhoto: user.profilePhoto || '',
                    birthDate: user.birthDate || '',
                    phone: user.phone || '',
                    discordId: user.discordId || '',
                    linkedin: user.linkedin || '',
                }),
            })

            if (response.ok) {
                const result = await response.json()

                const currentUser = getUser()

                // Mettre à jour le sessionStorage avec les nouvelles données
                // IMPORTANT: Recalculer les hashs des rôles et permissions si le prénom a changé
                let updatedUser = {
                    ...currentUser,
                    ...result.user,
                    // Préserver les rôles et permissions existants
                    roles: currentUser?.roles || result.user?.roles,
                    permissions: currentUser?.permissions || result.user?.permissions
                }

                // Si le prénom a changé, recalculer les hashs des rôles et permissions
                if (currentUser?.firstname !== result.user?.firstname && result.user?.firstname) {
                    updatedUser = recalculateHashes(updatedUser, result.user.firstname, currentUser)
                }

                sessionStorage.setItem('user', JSON.stringify(updatedUser))

                // Mettre à jour l'état local pour refléter les changements immédiatement
                setUser(prevUser => {
                    let newUser = {
                        ...prevUser,
                        ...result.user,
                        // Préserver les rôles et permissions existants
                        roles: prevUser?.roles || result.user?.roles,
                        permissions: prevUser?.permissions || result.user?.permissions
                    }

                    // Si le prénom a changé, recalculer les hashs des rôles et permissions
                    if (prevUser?.firstname !== result.user?.firstname && result.user?.firstname) {
                        newUser = recalculateHashes(newUser, result.user.firstname, prevUser)
                    }

                    return newUser
                })

                // Solution de secours : si on n'a pas de rôles/permissions, récupérer depuis l'API
                if (!updatedUser.roles || !updatedUser.permissions || updatedUser.roles.length === 0 || updatedUser.permissions.length === 0) {
                    try {
                        const profileResponse = await fetchAPI('/users/profile');
                        if (profileResponse.ok) {
                            const profileData = await profileResponse.json();
                            console.log('Données complètes récupérées depuis l\'API:', profileData);
                            updatedUser = {
                                ...updatedUser,
                                roles: profileData.roles || updatedUser.roles,
                                permissions: profileData.permissions || updatedUser.permissions
                            };
                            sessionStorage.setItem('user', JSON.stringify(updatedUser));
                        }
                    } catch (error) {
                        console.error('Erreur lors de la récupération des données complètes:', error);
                    }
                }

                // Déclencher un événement pour mettre à jour l'interface utilisateur
                console.log('Déclenchement de l\'événement userProfileUpdated avec:', updatedUser)
                console.log('Données complètes de l\'utilisateur (avec roles/permissions):', updatedUser)
                window.dispatchEvent(new CustomEvent('userProfileUpdated', {
                    detail: updatedUser
                }))

                // Petit délai pour laisser le temps à l'événement de se propager
                setTimeout(() => {
                    router.push('/dashboard')
                }, 100)
            } else {
                console.error('Erreur lors de la sauvegarde')
            }
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error)
        } finally {
            setIsSaving(false)
        }
    }

    if (!user) {
        return (
            <SidebarProvider defaultOpen={false}>
                <AppSidebar />
                <SidebarInset>
                    <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="#">Mon Profil</BreadcrumbLink>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                                <p className="mt-2 text-gray-600">Chargement...</p>
                            </div>
                        </div>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        )
    }

    return (
        <SidebarProvider defaultOpen={false}>
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem className="hidden md:block">
                                <BreadcrumbLink href="#">Mon Profil</BreadcrumbLink>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                    <div className="p-4 bg-card rounded-lg shadow flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h1 className="text-2xl font-bold">Mon Profil</h1>
                        </div>
                        <p className="text-muted-foreground">Gérez vos informations personnelles</p>
                    </div>

                    {/* Card dédiée pour la photo de profil */}
                    <div className="p-6 bg-card rounded-lg shadow">
                        <CardHeader className="px-0 pt-0 pb-4">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Upload className="h-5 w-5" />
                                Photo de profil
                            </CardTitle>
                            <CardDescription>
                                Personnalisez votre avatar
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <FileUpload
                                value={user.profilePhoto}
                                onChange={handleProfilePhotoChange}
                                accept="image/*"
                                maxSize={5 * 1024 * 1024} // 5MB
                                placeholder="Glissez-déposez une image ou cliquez pour sélectionner"
                                entityName="user-profile"
                                tenantId="default"
                            />
                        </CardContent>
                    </div>

                    {/* Layout responsive : 2 colonnes sur desktop, 1 colonne sur mobile */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                        {/* Card 1: Informations de base */}
                        <div className="p-6 bg-card rounded-lg shadow">
                            <CardHeader className="px-0 pt-0 pb-6">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <User className="h-5 w-5" />
                                    Informations de base
                                </CardTitle>
                                <CardDescription>
                                    Vos informations principales
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-0 space-y-6">
                                {/* Prénom et Nom */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstname">Prénom</Label>
                                        <Input
                                            id="firstname"
                                            value={user.firstname}
                                            onChange={(e) => handleInputChange('firstname', e.target.value)}
                                            placeholder="Votre prénom"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastname">Nom</Label>
                                        <Input
                                            id="lastname"
                                            value={user.lastname}
                                            onChange={(e) => handleInputChange('lastname', e.target.value)}
                                            placeholder="Votre nom"
                                        />
                                    </div>
                                </div>

                                {/* Email professionnel (lecture seule) */}
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email professionnel</Label>
                                    <Input
                                        id="email"
                                        value={user.email}
                                        disabled
                                        className="bg-muted"
                                    />
                                    <p className="text-sm text-muted-foreground">L'email professionnel ne peut pas être modifié</p>
                                </div>

                                {/* Email personnel (éditable) */}
                                <div className="space-y-2">
                                    <Label htmlFor="backupEmail">Email personnel</Label>
                                    <Input
                                        id="backupEmail"
                                        value={user.backupEmail || ''}
                                        onChange={(e) => handleInputChange('backupEmail', e.target.value)}
                                        placeholder="votre.email@gmail.com"
                                        type="email"
                                    />
                                </div>

                                {/* Date de naissance */}
                                <div className="space-y-2">
                                    <Label>Date de naissance</Label>
                                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !birthDate && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {birthDate ? format(birthDate, "PPP", { locale: fr }) : "Sélectionner une date"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={birthDate}
                                                onSelect={handleBirthDateChange}
                                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                                initialFocus
                                                captionLayout="dropdown"
                                                fromYear={1900}
                                                toYear={new Date().getFullYear()}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </CardContent>
                        </div>

                        {/* Card 2: Contact et réseaux */}
                        <div className="p-6 bg-card rounded-lg shadow">
                            <CardHeader className="px-0 pt-0 pb-6">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <Phone className="h-5 w-5" />
                                    Contact & Réseaux
                                </CardTitle>
                                <CardDescription>
                                    Vos informations de contact
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-0 space-y-6">
                                {/* Téléphone */}
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        Téléphone
                                    </Label>
                                    <Input
                                        id="phone"
                                        value={user.phone || ''}
                                        onChange={(e) => handleInputChange('phone', e.target.value)}
                                        placeholder="+33 1 23 45 67 89"
                                        type="tel"
                                    />
                                </div>

                                {/* Discord ID */}
                                <div className="space-y-2">
                                    <Label htmlFor="discordId" className="flex items-center gap-2">
                                        <MessageSquare className="h-4 w-4" />
                                        ID Discord
                                    </Label>
                                    <Input
                                        id="discordId"
                                        value={user.discordId || ''}
                                        onChange={(e) => handleInputChange('discordId', e.target.value)}
                                        placeholder="username#1234"
                                    />
                                </div>

                                {/* LinkedIn */}
                                <div className="space-y-2">
                                    <Label htmlFor="linkedin" className="flex items-center gap-2">
                                        <Linkedin className="h-4 w-4" />
                                        LinkedIn
                                    </Label>
                                    <Input
                                        id="linkedin"
                                        value={user.linkedin || ''}
                                        onChange={(e) => handleInputChange('linkedin', e.target.value)}
                                        placeholder="https://linkedin.com/in/votre-profil"
                                        type="url"
                                    />
                                </div>

                                {/* Espacement pour équilibrer avec la card de gauche */}
                                <div className="h-8"></div>
                            </CardContent>
                        </div>
                    </div>

                    {/* Boutons d'action - plus discrets et en bas */}
                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            variant="outline"
                            onClick={() => router.push('/dashboard')}
                            disabled={isSaving}
                        >
                            Annuler
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            <Save className="h-4 w-4 mr-2" />
                            {isSaving ? 'Sauvegarde...' : 'Sauvegarder'}
                        </Button>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
