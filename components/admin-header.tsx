'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ChevronsUpDown,
    LogOut,
    Sun,
    Moon,
    User,
    Bell,
    Command,
    Home
} from 'lucide-react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProfileAvatar } from "@/components/ui/profile-avatar"
import { useTheme } from "@/components/theme-provider"
import { fetchAPI } from "@/lib/api-request-utils"
import { getUser } from "@/lib/utils"
import * as React from "react"

interface ProfileData {
    firstname: string;
    lastname: string;
    email: string;
}

interface Notification {
    id: string;
    title: string;
    message: string;
    createdAt: string;
    read: boolean;
    type?: string;
    priority?: number;
    entityName?: string;
    entityId?: string;
}

interface AdminHeaderProps {
    breadcrumbItems: Array<{
        label: string;
        href: string;
    }>;
}

export function AdminHeader({ breadcrumbItems }: AdminHeaderProps) {
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);

    const { theme, setTheme } = useTheme();
    const router = useRouter();

    // Récupération des données de profil - optimisé avec cache
    useEffect(() => {
        async function fetchProfileData() {
            try {
                setIsLoadingProfile(true);

                // D'abord, essayer d'utiliser les données en cache
                const cachedUser = getUser();
                if (cachedUser && cachedUser.firstname && cachedUser.lastname && cachedUser.email) {
                    setProfileData({
                        firstname: cachedUser.firstname,
                        lastname: cachedUser.lastname,
                        email: cachedUser.email
                    });
                    setIsLoadingProfile(false);

                    // Récupérer les données fraîches en arrière-plan
                    try {
                        const response = await fetchAPI('/users/profile');
                        if (response.ok) {
                            const data = await response.json();
                            setProfileData(data);
                        }
                    } catch (error) {
                        console.error('Erreur lors de la récupération des données de profil en arrière-plan:', error);
                    }
                    return;
                }

                // Si pas de cache, récupérer depuis l'API
                const response = await fetchAPI('/users/profile');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données de profil');
                }
                const data = await response.json();
                setProfileData(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des données de profil:', error);
            } finally {
                setIsLoadingProfile(false);
            }
        }

        fetchProfileData();
    }, []);

    // Récupération des notifications
    useEffect(() => {
        async function fetchNotifications() {
            try {
                setIsLoadingNotifications(true);

                // Récupérer l'ID utilisateur depuis l'API profile
                const profileResponse = await fetchAPI('/users/profile');
                if (!profileResponse.ok) {
                    console.error('Erreur lors de la récupération du profil utilisateur');
                    return;
                }

                const userData = await profileResponse.json();
                console.log('Données utilisateur récupérées:', userData);
                console.log('Propriétés disponibles:', userData ? Object.keys(userData) : 'null');

                if (!userData?.id) {
                    console.error('ID utilisateur non trouvé dans userData.id');
                    return;
                }

                console.log('Récupération des notifications pour l\'utilisateur:', userData.id);
                const response = await fetchAPI(`/edrm-notifications/user/${userData.id}?limit=10&sortBy=createdAt&sortOrder=desc`);
                console.log('Réponse API notifications:', response.status, response.ok);

                if (response.ok) {
                    const data = await response.json();
                    console.log('Données reçues:', data);
                    if (data.success && data.data && data.data.data) {
                        // Transformer les données de l'API vers le format attendu par le composant
                        const transformedNotifications = data.data.data.map((notification: any) => ({
                            id: notification.notificationId,
                            title: notification.title,
                            message: notification.message,
                            createdAt: notification.createdAt,
                            read: notification.targetUsers?.[0]?.status === 'READ',
                            type: notification.type,
                            priority: notification.priority,
                            entityName: notification.entityName,
                            entityId: notification.entityId
                        }));
                        console.log('Notifications transformées:', transformedNotifications);
                        setNotifications(transformedNotifications);
                    }
                } else {
                    console.error('Erreur lors de la récupération des notifications:', response.status);
                }
            } catch (error) {
                console.error('Erreur lors de la récupération des notifications:', error);
            } finally {
                setIsLoadingNotifications(false);
            }
        }

        fetchNotifications();
    }, []);

    // Fonction pour marquer une notification comme lue
    const markNotificationAsRead = async (notificationId: string) => {
        try {
            // Récupérer l'ID utilisateur depuis l'API profile
            const profileResponse = await fetchAPI('/users/profile');
            if (!profileResponse.ok) {
                console.error('Erreur lors de la récupération du profil utilisateur');
                return;
            }

            const userData = await profileResponse.json();
            if (!userData?.id) {
                console.error('ID utilisateur non trouvé');
                return;
            }

            const response = await fetchAPI(`/edrm-notifications/${notificationId}/read/${userData.id}`, {
                method: 'PUT'
            });

            if (response.ok) {
                // Mettre à jour l'état local
                setNotifications(prev =>
                    prev.map(notification =>
                        notification.id === notificationId
                            ? { ...notification, read: true }
                            : notification
                    )
                );
            } else {
                console.error('Erreur lors du marquage de la notification comme lue');
            }
        } catch (error) {
            console.error('Erreur lors du marquage de la notification comme lue:', error);
        }
    };

    // Fonction pour formater la date
    const formatNotificationTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

        if (diffInMinutes < 1) return 'À l\'instant';
        if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
        if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
        if (diffInMinutes < 10080) return `Il y a ${Math.floor(diffInMinutes / 1440)}j`;

        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <header className="sticky top-0 z-50 flex shrink-0 items-center gap-2 border-b bg-background p-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />

            <Breadcrumb className="flex-1">
                <BreadcrumbList>
                    {breadcrumbItems.map((item, index) => (
                        <React.Fragment key={index}>
                            <BreadcrumbItem className="hidden md:block">
                                <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
                            </BreadcrumbItem>
                            {index < breadcrumbItems.length - 1 && <BreadcrumbSeparator />}
                        </React.Fragment>
                    ))}
                </BreadcrumbList>
            </Breadcrumb>

            {/* Bouton Dashboard */}
            <div className="flex items-center">
                <Link href="/dashboard" target="_blank">
                    <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-accent transition-colors">
                        <Command className="h-5 w-5" />
                        <span className="hidden md:block text-sm font-medium">Dashboard</span>
                    </button>
                </Link>
            </div>

            {/* Système de notifications */}
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="relative flex items-center justify-center rounded-lg p-2 hover:bg-accent transition-colors">
                            <Bell className="h-5 w-5" />
                            {notifications.filter(n => !n.read).length > 0 && (
                                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
                                    {notifications.filter(n => !n.read).length}
                                </span>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-80 rounded-lg"
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-3 font-semibold">
                            Notifications
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="max-h-80 overflow-y-auto">
                            {isLoadingNotifications ? (
                                <div className="p-3 text-center text-muted-foreground">
                                    Chargement des notifications...
                                </div>
                            ) : (
                                <>
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-3 hover:bg-accent transition-colors cursor-pointer ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
                                            onClick={() => !notification.read && markNotificationAsRead(notification.id)}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notification.read ? 'bg-blue-500' : 'bg-transparent'}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                        {notification.title}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {formatNotificationTime(notification.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {notifications.length === 0 && (
                                        <div className="p-3 text-center text-muted-foreground">
                                            Aucune notification
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Profil utilisateur */}
            <div className="flex items-center">
                {isLoadingProfile ? (
                    // Skeleton pendant le chargement
                    <div className="flex items-center gap-2 rounded-lg p-2">
                        <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
                    </div>
                ) : profileData ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-accent transition-colors">
                                <ProfileAvatar
                                    user={{
                                        firstname: profileData.firstname,
                                        lastname: profileData.lastname,
                                        email: profileData.email,
                                        avatar: "/avatar.png"
                                    }}
                                    className="h-8 w-8 rounded-lg"
                                />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-56 rounded-lg"
                            align="end"
                            sideOffset={4}
                        >
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <ProfileAvatar
                                        user={{
                                            firstname: profileData.firstname,
                                            lastname: profileData.lastname,
                                            email: profileData.email,
                                            avatar: "/avatar.png"
                                        }}
                                        className="h-8 w-8 rounded-lg"
                                    />
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{profileData.firstname} {profileData.lastname}</span>
                                        <span className="truncate text-xs">{profileData.email}</span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                    {theme === "dark" ? <Moon className="h-4 w-4" /> : theme === "light" ? <Sun className="h-4 w-4" /> : <span className="h-4 w-4">💻</span>}
                                    <span>Thème</span>
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem onClick={() => setTheme("light")}>
                                        <Sun className="mr-2 h-4 w-4" />
                                        <span>Clair</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                                        <Moon className="mr-2 h-4 w-4" />
                                        <span>Sombre</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme("system")}>
                                        <span className="mr-2 h-4 w-4">💻</span>
                                        <span>Système</span>
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => router.push('/profile')}
                                className="cursor-pointer hover:cursor-pointer"
                            >
                                <User className="mr-2 h-4 w-4" />
                                Mon Profil
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => router.push('/logout')}
                                className="cursor-pointer hover:cursor-pointer"
                            >
                                <LogOut />
                                Log out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : null}
            </div>
        </header>
    );
}
